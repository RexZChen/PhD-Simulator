import { test, expect } from '@playwright/test';
import { newJourney } from '../../src/engine/journey.js';
import { prepareRun } from '../../src/engine/game.js';
import { drawApplicant } from '../../src/engine/state.js';
import { readUntil } from '../reader-helpers.js';
import { lastDecision } from '../../src/data/journey.js';
import { pitchTitle } from '../../src/data/topic-cards.js';

test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
const action=(p,name)=>p.locator('[data-action="journey-'+name+'"]');
const pitch=(p,mode,id)=>p.locator('[data-action=pitch][data-mode="'+mode+'"]'+(id==null?'':'[data-id="'+id+'"]'));
const tap=(p,m,i)=>pitch(p,m,i).tap();
const lab=seed=>readUntil(newJourney(prepareRun(drawApplicant(seed))),'labLoop');
const resume=async page=>{
  await page.reload();
  await action(page,'start').tap();
  await expect(page.locator('.j-copy[data-scene=labLoop]')).toBeVisible();
};
const open=async(page,seed,settings={})=>{
  await page.goto('/');
  await page.evaluate(async({state,settings})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'zh',quiet:true,sound:false},settings);
    const result=saveRun(localStorage,state,meta);
    if(result.error) throw Error(result.error);
  },{state:lab(seed),settings});
  await resume(page);
};
const fits=async page=>{
  const offscreen=await page.locator('.pitch-board').evaluate(b=>{
    const {left,right}=b.getBoundingClientRect();
    return [...b.querySelectorAll('button,h3,.pitch-paper span')].filter(n=>{
      const r=n.getBoundingClientRect();
      return r.left<left || r.right>right || (n.tagName==='BUTTON' && r.height<43.9);
    }).map(n=>n.textContent);
  });
  expect(offscreen).toEqual([]);
};

test('a short phone can swap just one word, rephrase twice and sign, without advancing the week',async({page})=>{
  await open(page,7);
  const a=await saved(page);
  await page.locator('.j-jump-slot button').tap();
  await expect(pitch(page,'open')).toBeInViewport({ratio:.99});
  await tap(page,'open');
  await expect(page.getByRole('dialog')).toBeFocused();
  await expect(page.locator('.reader')).toHaveAttribute('inert','');
  for(const name of ['机械臂','午后逆光','慢动作分析']) {
    await expect(pitch(page,'pick')).toHaveCount(3);
    await expect(pitch(page,'pick',0)).toContainText(name);
    await expect(pitch(page,'pick').last()).toBeInViewport({ratio:.99});
    await fits(page);
    await tap(page,'pick',0);
  }
  const cover=page.locator('.pitch-paper h3');
  await expect(cover).toHaveText(pitchTitle('robotics','0000')[1]);
  await expect(page.getByRole('timer')).toHaveCount(0);
  await tap(page,'swap',1);
  await expect(pitch(page,'swap')).toHaveCount(2);
  await expect(page.getByRole('switch')).toHaveAttribute('aria-checked','false');
  await tap(page,'deal');
  await tap(page,'pick',3);
  await tap(page,'style',1);
  await expect(cover).toHaveText(pitchTitle('robotics','0301')[1]);
  await tap(page,'style',2);
  await expect(cover).toHaveText(pitchTitle('robotics','0302')[1]);
  await fits(page);
  await tap(page,'sign');
  await expect(page.locator('.pitch-pin')).toContainText(pitchTitle('robotics','0302')[1]);
  const b=await saved(page);
  expect([b.rng,b.month,b.week,b.projects,b.journey.pages.length]).toEqual([a.rng,a.month,a.week,a.projects,a.journey.pages.length]);
  await resume(page);
  await expect(page.locator('.pitch-pin')).toContainText(pitchTitle('robotics','0302')[1]);
  await expect(page.locator('[data-comfort=pitchPapers]')).toBeChecked();
  await page.locator('[data-action=journey-choose][data-id=check]').tap();
  await expect(page.locator('.pitch-invite')).toHaveCount(0);
  const c=await saved(page);
  expect(c.topicDesk).toBeUndefined();
  expect(c.projects.at(-1)).toMatchObject({pitch:'0302',title:pitchTitle('robotics','0302')[0]});
  expect(lastDecision(c)).toMatchObject({kind:'labLoop',pitch:'0302',pitchPapers:true});
});

test('one visible 20-second budget, optional pause, and a timeout that never signs a paper',async({page})=>{
  await page.clock.install();
  await open(page,4,{lang:'en'});
  await tap(page,'open');
  await page.clock.fastForward(6000);
  await page.keyboard.press('2');
  const first=(await saved(page)).topicDesk;
  expect(first.words).toMatch(/^[1-3]--$/);
  expect(first.left).toBeLessThanOrEqual(14000);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.fastForward(40000);
  await expect(pitch(page,'pick')).toHaveCount(3);
  await page.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await tap(page,'clock');
  await page.clock.fastForward(30000);
  await expect(page.getByRole('timer')).toHaveText('Untimed');
  await tap(page,'clock');
  await page.clock.fastForward(15000);
  await expect(page.locator('.pitch-hint')).toContainText('Time’s up');
  const after=(await saved(page)).topicDesk;
  expect(after.words[0]).toBe(first.words[0]);
  expect(after.filled).toBe('time');
  expect(after.signed).toBeUndefined();
  await page.clock.fastForward(60000);
  await expect(page.locator('.pitch-board')).toBeVisible();
  await expect(page.locator('.pitch-paper h3')).toHaveText(pitchTitle('nlp',after.words+'0')[0]);
  await page.keyboard.press('Escape');
  await expect(pitch(page,'open')).toContainText('Finish my title');
  await expect(page.locator('.pitch-pin')).toHaveCount(0);
  await resume(page);
  await tap(page,'open');
  await expect(pitch(page,'sign')).toBeVisible();
  await tap(page,'sign');
  await tap(page,'drop');
  expect((await saved(page)).topicDesk).toBeUndefined();
});

test('large English text and an unfinished untimed hand survive closing and resuming',async({page})=>{
  await open(page,1,{lang:'en',textSize:4});
  await tap(page,'open');
  await expect(page.getByRole('timer')).toHaveText('Untimed');
  await fits(page);
  await tap(page,'pick',0);
  await tap(page,'pick',0);
  await tap(page,'close');
  await resume(page);
  await expect(pitch(page,'open')).toContainText('2/3');
  await tap(page,'open');
  await expect(page.locator('.pitch-slots')).toContainText('Graph Coloring Rules');
  if(!await pitch(page,'pick',3).count()) await tap(page,'deal');
  await tap(page,'pick',3);
  await tap(page,'style',1);
  await expect(page.locator('.pitch-paper h3')).toHaveText(pitchTitle('theory','0031')[0]);
  await fits(page);
  await tap(page,'sign');
  await page.locator('[data-comfort=pitchPapers]').uncheck();
  await page.locator('[data-action=journey-choose][data-id=rush]').tap();
  await expect(page.locator('.pitch-invite')).toHaveCount(0);
  expect(lastDecision(await saved(page)).pitchPapers).toBeUndefined();
});

test('advisor suggestion takes one tap, remains optional and does not sign a different manuscript on reload',async({page})=>{
  await open(page,9);
  await tap(page,'suggest');
  await expect(page.locator('.pitch-board')).toHaveCount(0);
  await expect(page.locator('.pitch-pin')).toContainText(pitchTitle('ml','0000')[1]);
  await tap(page,'open');
  await tap(page,'style',2);
  await tap(page,'close');
  await resume(page);
  await expect(page.locator('.pitch-pin')).toContainText(pitchTitle('ml','0000')[1]);
  await tap(page,'open');
  await expect(page.locator('.pitch-paper h3')).toHaveText(pitchTitle('ml','0002')[1]);
  await tap(page,'sign');
  await expect(page.locator('.pitch-pin')).toContainText(pitchTitle('ml','0002')[1]);
  await tap(page,'drop');
  await expect(page.locator('.pitch-invite')).toContainText('导师代拟');
});

test('the advanced manager can also draft, sign and start the same manuscript',async({page})=>{
  await page.setViewportSize({width:1280,height:840});
  await open(page,3,{lang:'en'});
  await action(page,'menu').tap();
  await action(page,'classic').tap();
  await expect(page.locator('.pitch-desktop')).toBeVisible();
  await tap(page,'open');
  await page.keyboard.press('1');
  await page.keyboard.press('1');
  await page.keyboard.press('1');
  await fits(page);
  await tap(page,'style',2);
  await tap(page,'sign');
  const title=pitchTitle('systems','0002')[0];
  await expect(page.locator('.pitch-desktop')).toContainText(title);
  await page.locator('[data-action=start-project]').first().tap();
  await expect(page.locator('.project-row').last()).toContainText(title);
  const s=await saved(page);
  expect(s.projects.at(-1).pitch).toBe('0002');
  expect(s.topicDesk).toBeUndefined();
});
