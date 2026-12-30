import { test,expect } from '@playwright/test';
import { newJourney } from '../../src/engine/journey.js';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';
import { readUntil } from '../reader-helpers.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
const action=(page,key,id)=>page.locator('[data-action="journey-'+key+'"]'+(id?'[data-id="'+id+'"]':''));
const saved=page=>page.evaluate(async()=>{
  const {run,meta}=(await import('/src/engine/save.js')).loadSave(localStorage);
  return {pages:run.journey.pages,rng:run.rng,stamps:meta.paperStamps};
});

async function letter(page,seed,lang) {
  const s=readUntil(newJourney(prepareRun(drawApplicant(seed))),'paper');
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await action(page,'start').tap();
  await expect(page.locator('.j-stamp-near,.j-decision')).toHaveCount(0);
  await action(page,'choose','open').tap();
  await expect(page.locator('.j-decision')).toBeVisible();
}

test('a rejection names the real comeback route, keeping revision available in the story',async({page})=>{
  await letter(page,1,'zh');
  const note=page.locator('.j-stamp-near');
  await expect(page.locator('.j-decision')).toContainText('被拒');
  await expect(note).toBeInViewport({ratio:1});
  await expect(note).toHaveAttribute('data-stamp','comeback');
  await expect(note).toContainText('这篇改到录用');
  await expect(action(page,'choose','revise')).toBeInViewport({ratio:1});
  const before=await saved(page);
  expect(before.stamps).not.toContain('comeback');
  await page.locator('.j-decision').tap();
  const target=action(page,'stamp','comeback');
  await expect(target).toHaveClass(/uninked j-nearby/);
  await expect(action(page,'stamp','reject')).toHaveAttribute('aria-pressed','true');
  await action(page,'close').tap();
  await note.tap();
  await expect(target).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.j-stamp-route')).toContainText('稿件 01');
  await action(page,'close').tap();
  expect(await saved(page)).toEqual(before);
  await action(page,'choose','revise').tap();
  await expect(note).toHaveCount(0);
});

test('a first win shows the remaining venue without treating it as a degree requirement',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await letter(page,11,'en');
  const note=page.locator('.j-stamp-near');
  await expect(page.locator('.j-decision')).toContainText('Accepted');
  await expect(note).toContainText('On tour 1/2');
  await expect(note).toContainText('another venue');
  await expect(page.locator('.j-goal')).not.toContainText('On tour');
  expect(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const before=await saved(page);
  await note.tap();
  await expect(action(page,'stamp','tour')).toContainText('1/2');
  await expect(action(page,'stamp','tour')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.j-stamp-route')).toContainText('1/2');
  expect(await saved(page)).toEqual(before);
});
