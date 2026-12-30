import { test, expect } from '@playwright/test';
import { readUntil, pick, start } from '../reader-helpers.js';
import { defenseRecord } from '../../src/data/objectives.js';

test.use({isMobile:true,hasTouch:true});

function student(seed=1) {
  const s=start(seed,'quick');
  Object.assign(s.journey,{highlights:true,objectives:true});
  return s;
}

async function resume(page,s,lang) {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await page.locator('[data-action="journey-start"]').tap();
  const goal=page.locator('.j-goal');
  await expect(goal).toBeInViewport({ratio:1});
  await expect(goal).not.toContainText('/ ?');
  expect(await goal.evaluate(node=>[node,...node.querySelectorAll('span,b')]
    .every(el=>!el.clientWidth || el.scrollWidth<=el.clientWidth+1))).toBe(true);
  return goal;
}

test('the 320px tracker links to the current requirements and the advisor’s explanation',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=readUntil(student(),'friday');
  const goal=await resume(page,s,'en');
  await expect(goal).toContainText('Sent 0/1');
  await expect(goal).toContainText('GPA');
  await expect(goal).toContainText('3.5');
  await goal.tap();
  const record=page.locator('.j-objectives[data-objective="prelim"]');
  await expect(record).toContainText('GPA ≥ 3.5');
  await expect(record.locator('blockquote b')).toContainText('Prof.');
  await expect(record).toBeInViewport({ratio:1});
});

test('the qual resets the display and a negotiated review fills a different segment',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  // With this cohort the first negotiation happens before any new acceptance.
  const ask=readUntil(student(2),(_,m)=>m.kind==='proposalTalk' && m.key==='ask');
  await expect(await resume(page,ask,'zh')).toContainText('一作录用 3/3');
  const deal=readUntil(ask,(_,m)=>m.kind==='defenseTalk' && m.key==='deal');
  const open=await resume(page,deal,'zh');
  await expect(open).toContainText('标准待谈');
  await expect(open).toContainText('开题后 0/3');
  const credited=readUntil(pick(deal,'cut'),(s,m)=>m.kind!=='paper' && defenseRecord(s).credited>0);
  const goal=await resume(page,credited,'zh');
  await expect(goal).toContainText('在审抵');
  await expect(goal.locator('.j-track .credit')).toHaveCount(defenseRecord(credited).credited);
  await goal.tap();
  const record=page.locator('.j-objectives[data-objective="defense"]');
  await expect(record).toContainText('新进度从零算起');
  await expect(record).toContainText('计入');
});
