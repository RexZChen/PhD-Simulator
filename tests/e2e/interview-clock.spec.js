import { test,expect } from '@playwright/test';
import { newJourney } from '../../src/engine/journey.js';
import { prepareRun } from '../../src/engine/game.js';
import { drawApplicant } from '../../src/engine/state.js';
import { readUntil,scene,start } from '../reader-helpers.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const action=(page,key)=>page.locator('[data-action="journey-'+key+'"]');
const answers=page=>action(page,'choose');
const toggle=page=>action(page,'interview-clock');
const clock=page=>page.locator('[data-interview-clock]');
const readout=page=>clock(page).getByRole('timer');
const seconds=async page=>Number.parseInt(await readout(page).textContent(),10);
const saved=page=>page.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);
const prep=()=>readUntil(newJourney(prepareRun(drawApplicant(11))),'interviewPrep');

async function resume(page,s,settings={}) {
  await page.clock.install();
  await page.goto('/');
  await page.evaluate(async({s,settings})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'en',sound:false,...settings});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,settings});
  await page.reload();
  await action(page,'start').tap();
}

test('prep is untimed and discloses the limit, then a missed reply advances exactly one question',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=prep();
  await resume(page,s,{lang:'zh'});
  const header=clock(page);
  const progress=page.locator('.j-call-progress');
  await expect(progress).toContainText('第 1 所 · 初面');
  await expect(progress).toContainText('让猫代答');
  await expect(progress).not.toContainText('4 / 6');
  await expect(header).toHaveAttribute('data-interview-clock','prep');
  await expect(header).toContainText('共 '+scene(s).info.q.total+' 问');
  await expect(header).toContainText('30 秒');
  await expect(toggle(page)).toHaveAttribute('aria-checked','true');
  await expect(readout(page)).toHaveCount(0);
  await page.clock.fastForward(61000);
  expect((await saved(page)).journey.pages).toEqual(s.journey.pages);
  await answers(page).first().tap();
  await expect(header).toHaveAttribute('data-interview-clock','ask');
  await expect(answers(page)).toHaveCount(3);
  await expect(page.locator('[data-id=timeout]')).toHaveCount(0);
  expect(await header.evaluate(node=>node.scrollWidth<=node.clientWidth+1 &&
    node.closest('.reader').scrollWidth<=window.innerWidth+1)).toBe(true);
  await expect(answers(page).last()).toBeInViewport({ratio:.98});
  await page.clock.fastForward(15000);
  expect(await seconds(page)).toBeLessThanOrEqual(15);
  expect(await header.locator('.j-call-track').evaluate(el=>
    el.firstElementChild.getBoundingClientRect().width/el.clientWidth)).toBeLessThan(.56);
  await page.clock.fastForward(16000);
  await expect(header).toContainText('2/');
  const after=await saved(page);
  expect(after.journey.pages).toHaveLength(s.journey.pages.length+2);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'interview',choice:'timeout'});
  expect(await seconds(page)).toBeGreaterThan(24);
});

test('the same question retains its remaining time across sheets, tab changes and the timer toggle',async({page})=>{
  const s=prep();
  await resume(page,s);
  await answers(page).first().tap();
  await page.clock.fastForward(8000);
  const old=await seconds(page);
  await action(page,'menu').tap();
  await page.clock.fastForward(59000);
  await action(page,'close').tap();
  expect(await seconds(page)).toBeGreaterThanOrEqual(old-2);
  expect(await seconds(page)).toBeLessThanOrEqual(old);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.fastForward(50000);
  await page.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const resumed=await seconds(page);
  expect(resumed).toBeGreaterThanOrEqual(old-3);
  await action(page,'pace').tap();
  expect(await seconds(page)).toBeLessThanOrEqual(resumed);
  await toggle(page).focus();
  await page.keyboard.press('Space');
  await expect(readout(page)).toHaveText('Untimed');
  await page.clock.fastForward(50000);
  expect((await saved(page)).journey.pages).toHaveLength(s.journey.pages.length+1);
  await toggle(page).tap();
  expect(await seconds(page)).toBeLessThanOrEqual(resumed);
  expect(await seconds(page)).toBeGreaterThanOrEqual(resumed-2);
  const answer=answers(page).first();
  const id=await answer.getAttribute('data-id');
  await answer.evaluate(node=>{node.click();node.click();});
  await expect(clock(page)).toContainText('Q2/');
  const after=await saved(page);
  expect(after.journey.pages).toHaveLength(s.journey.pages.length+2);
  expect(after.journey.pages.at(-1).choice).toBe(id);
});

test('turning the clock off before a call persists across a reload',async({page})=>{
  await resume(page,prep());
  await toggle(page).tap();
  await expect(toggle(page)).toHaveAttribute('aria-checked','false');
  await answers(page).first().tap();
  await expect(readout(page)).toHaveText('Untimed');
  const before=await saved(page);
  await page.reload();
  await action(page,'start').tap();
  await expect(readout(page)).toHaveText('Untimed');
  await page.clock.fastForward(65000);
  expect(await saved(page)).toEqual(before);
});

test('a callback warns about the shorter round before starting either timer',async({page})=>{
  const second=readUntil(newJourney(prepareRun(drawApplicant(6))),'returnCall');
  await resume(page,second,{quiet:true});
  await expect(clock(page)).toContainText('Round 2 · 2 questions');
  await expect(page.locator('.j-call-progress')).toContainText('School 1 · Callback');
  await expect(clock(page)).toContainText('25s');
  await page.clock.fastForward(61000);
  await expect(readout(page)).toHaveCount(0);
  await answers(page).first().tap();
  await expect(clock(page)).toContainText('Round 2 · Q1/2');
  await page.clock.fastForward(21000);
  await expect(clock(page)).toHaveClass(/j-call-low/);
  await page.clock.fastForward(5000);
  await expect(clock(page)).toContainText('Round 2 · Q2/2');
  expect((await saved(page)).journey.pages.at(-1)).toMatchObject({choice:'timeout',round:2});
});

test('one compact handoff finishes all calls and leaves the sealed mail waiting',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const first=readUntil(newJourney(prepareRun(drawApplicant(4))),'interviewPrep');
  await resume(page,first);
  await answers(page).first().tap();
  const progress=page.locator('.j-call-progress');
  await expect(progress).toContainText('School 1/2 · First call');
  const delegate=action(page,'auto-apply');
  await expect(delegate).toHaveAccessibleName('Cat takes over the remaining interviews');
  expect(await delegate.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  expect(await progress.evaluate(el=>el.scrollWidth<=el.clientWidth+1 &&
    el.querySelector('span').getBoundingClientRect().height<24)).toBe(true);
  await delegate.tap();
  await expect(page.locator('[data-scene=letters]')).toBeVisible();
  await expect(clock(page)).toHaveCount(0);
  const before=await saved(page);
  await page.clock.fastForward(61000);
  expect(await saved(page)).toEqual(before);
});

for(const option of ['selfPaced','untimedChoices','oralUntimed']) {
  test(option+' also disables the interview limit',async({page})=>{
    const s=prep();
    await resume(page,s,{[option]:true});
    await expect(toggle(page)).toHaveAttribute('aria-checked','false');
    await answers(page).first().tap();
    await expect(readout(page)).toHaveText('Untimed');
    await page.clock.fastForward(61000);
    expect((await saved(page)).journey.pages).toHaveLength(s.journey.pages.length+1);
  });
}

test('an existing interview without the new story marker has no clock',async({page})=>{
  const legacy=readUntil(start(1,'quick'),'interview');
  await resume(page,legacy);
  await expect(page.locator('[data-scene=interview]')).toBeVisible();
  await expect(clock(page)).toHaveCount(0);
  await page.clock.fastForward(61000);
  expect((await saved(page)).journey.pages).toEqual(legacy.journey.pages);
});
