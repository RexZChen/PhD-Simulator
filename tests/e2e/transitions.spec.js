import { test, expect } from '@playwright/test';
import { readUntil, scene, start } from '../reader-helpers.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'no-preference'});

function student(stop,seed=1) {
  const s=start(seed,'quick');
  Object.assign(s.journey,{objectives:true,highlights:true});
  return readUntil(s,stop);
}
const button=(page,key,id)=>page.locator('[data-action="journey-'+key+'"]'+(id?'[data-id="'+id+'"]':''));
const decision=(page,s)=>button(page,'choose',scene(s).options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail).id);
const savedRun=page=>page.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);

async function resume(page,s,lang='en',quiet=false) {
  await page.goto('/');
  await page.evaluate(async({s,lang,quiet})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang,quiet});
  await page.reload();
  await button(page,'start').tap();
  await expect(page.locator('.j-film')).toHaveCount(0);
}

test('the campus arrival is skippable on a small phone without advancing a choice or opening a menu',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=student('offer');
  await resume(page,s);
  await decision(page,s).tap();
  const spot=page.locator('.j-picture');
  await expect(spot.locator('[data-film=arrival] canvas')).toBeVisible();
  await expect(spot.locator('.j-caption')).toContainText('Next stop · South Bend, IN');
  await expect(button(page,'menu')).toBeInViewport({ratio:1});
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-film,.modal')).toHaveCount(0);
  await expect(spot).not.toHaveAttribute('aria-label',/Skip film/);
  const after=await savedRun(page);
  expect(after.journey.pages).toHaveLength(s.journey.pages.length+1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-film,.modal')).toHaveCount(0);
});

test('the proposal film draws the agreed work, and tapping the picture skips it',async({page})=>{
  const s=student((_,m)=>m.kind==='exam' && m.key==='proposal');
  await resume(page,s,'zh');
  await decision(page,s).tap();
  const spot=page.locator('.v-camera');
  await expect(spot.locator('[data-film=plan] canvas')).toBeVisible();
  await expect(page.locator('.v-now')).toContainText('已暂停');
  await expect(spot.locator('.j-caption')).toContainText('三项');
  await spot.tap();
  await expect(page.locator('.j-film,.modal')).toHaveCount(0);
  await expect(page.locator('.v-now')).toContainText('进行中');
  const after=await savedRun(page);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'exam',ref:'pass',target:3});
});

test('the first acceptance gets its own beat after opening and ends without a tap',async({page})=>{
  const s=student('paper',11);
  await resume(page,s);
  await button(page,'choose','open').tap();
  await expect(page.locator('.j-decision')).toBeVisible();
  await expect(page.locator('.j-film')).toHaveCount(0);
  await button(page,'choose').first().tap();
  await expect(page.locator('[data-film=night] canvas')).toBeVisible();
  await expect(page.locator('.j-film')).toHaveCount(0);
  expect((await savedRun(page)).journey.pages).toHaveLength(s.journey.pages.length+2);
});

for (const mode of ['quiet','reduce']) test(mode+' leaves a still gallery available without auto-playing or changing the save',async({page})=>{
  if(mode==='reduce') await page.emulateMedia({reducedMotion:'reduce'});
  const s=student('offer');
  await resume(page,s,'zh',mode==='quiet');
  await decision(page,s).tap();
  await expect(page.locator('[data-scene=friday]')).toBeVisible();
  await expect(page.locator('.j-film')).toHaveCount(0);
  const before=await savedRun(page);
  await button(page,'menu').tap();
  await page.getByRole('dialog').locator('[data-action=journey-journal]').tap();
  await page.locator('.j-reels summary').tap();
  const reel=button(page,'film','arrival');
  await reel.tap();
  const slot=page.locator('.j-projection');
  await expect(slot).toBeInViewport({ratio:1});
  await expect(slot).toHaveAttribute('aria-label',/收起/);
  await expect(slot.locator('canvas')).toBeVisible();
  await expect(reel).toHaveAttribute('aria-pressed','true');
  await slot.tap();
  await expect(slot).not.toBeVisible();
  await reel.tap();
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-film,.modal')).toHaveCount(0);
  expect(await savedRun(page)).toEqual(before);
});
