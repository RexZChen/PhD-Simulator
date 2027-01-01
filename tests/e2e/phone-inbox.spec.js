import { test, expect } from '@playwright/test';
import { readUntil } from '../reader-helpers.js';
import { openFeed } from './feed-helper.js';

test.use({isMobile:true,hasTouch:true});
const button=(page,key,id)=>page.locator(`[data-action="journey-${key}"]${id?'[data-id="'+id+'"]':''}`);
const read=page=>page.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);
async function open(page,s,lang) {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await button(page,'start').tap();
  await openFeed(page,button(page,'inbox'));
}

test('the inbox previews the cost, replies in place and retains the story on a short screen',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=readUntil(1,'course');
  await open(page,s,'en');
  const lead=page.locator('.j-feed-card[open]');
  await expect(lead).toHaveAttribute('data-service','outlook');
  const report=button(page,'respond','piano');
  await expect(report).toBeInViewport({ratio:1});
  await expect(report).toContainText('Stress −3');
  await report.tap();
  await expect(lead.locator('.j-feed-response')).toBeFocused();
  await expect(lead.locator('.j-feed-receipt')).toBeInViewport();
  await expect(report).toHaveCount(0);
  await button(page,'close').tap();
  await expect(button(page,'inbox').locator('b')).toHaveText('1');
  const next=await read(page);
  expect(next.player.hidden.stress).toBe(Math.max(0,s.player.hidden.stress-3));
  expect(next.journey.pages).toEqual(s.journey.pages);
  expect(next.rng).toEqual(s.rng);
});

test('one DM leads back to the same person in the planner, with no automatic booking',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const s=readUntil(1,'friday');
  await open(page,s,'zh');
  const lead=page.locator('.j-feed-card[open]');
  await expect(lead).toHaveAttribute('data-service','slack');
  const message=lead.locator('.j-feed-ask');
  await expect(message).toBeInViewport({ratio:1});
  const question=await message.locator('small').innerText();
  await message.tap();
  await expect(page.locator('.j-feed-ask')).toHaveCount(0);
  await expect(lead.locator('.j-feed-reply p').first()).toHaveText(question);
  const peer=(await read(page)).journey.phone.threads.at(-1).peer;
  await button(page,'close').tap();
  await expect(button(page,'inbox')).toContainText('钢琴');
  await openFeed(page,button(page,'inbox'));
  await expect(lead).toHaveAttribute('data-service','outlook');
  await expect(button(page,'respond','piano')).toBeVisible();
  await page.locator('.j-feed-card[data-service=slack]>summary').tap();
  await expect(lead).toHaveAttribute('data-service','slack');
  await lead.locator('.j-feed-coffee').tap();
  const task=button(page,'schedule','coffee');
  await expect(task).toHaveAttribute('data-ref',peer);
  const draft=await read(page);
  expect(draft.journey.agenda||[]).toEqual([]);
  expect(draft.rng).toBe(s.rng);
  await task.tap();
  expect((await read(page)).journey.agenda.at(-1)).toMatchObject({id:'coffee',ref:peer});
});
