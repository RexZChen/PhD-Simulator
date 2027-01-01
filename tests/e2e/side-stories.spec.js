import { test, expect } from '@playwright/test';
import { readUntil, scene } from '../reader-helpers.js';
import { newJourney } from '../../src/engine/journey.js';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

for(const [seed,lang,art,chapter,choice,word,count] of [
  [1,'zh','nightTape','tapeStop','bell','叮叮',3],
  [2,'en','paperBot','botFold','boots','silver shoes',4],
]) test(art+' responds to a tap without advancing, then leaves one translated journal entry',async({page})=>{
  const state=readUntil(newJourney(prepareRun(drawApplicant(seed)),{handsOn:count===4}),'sideStory');
  expect(scene(state).key).toBe(chapter);
  const start=page.locator('[data-action="journey-start"]');
  await page.goto('/');
  await page.evaluate(async({state,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const {error}=saveRun(localStorage,state,meta);
    if(error) throw Error(error);
  },{state,lang});
  await page.reload();
  await start.tap();
  const picture=page.locator('.j-picture');
  await expect(picture).toHaveAttribute('data-paint',art);
  const frame=()=>picture.locator('canvas').last().evaluate(c=>c.toDataURL());
  const before=await frame();
  await picture.tap();
  await expect.poll(async()=>before!==await frame()).toBe(true);
  await expect(page.locator('[data-scene="sideStory"]')).toHaveAttribute('data-key',chapter);
  const choose=page.locator('[data-action="journey-choose"]');
  await expect(choose).toHaveCount(3);
  await expect(choose.last()).toBeInViewport({ratio:1});
  await page.locator('[data-action="journey-choose"][data-id="'+choice+'"]').tap();
  await expect(page.locator('[data-scene="sideStory"]')).toHaveCount(0);
  await page.reload();
  await start.tap();
  await page.locator('[data-action="journey-journal"]:visible').first().tap();
  const notes=page.locator('.j-side-story');
  await expect(notes.locator('summary')).toContainText('1 / '+count);
  await notes.locator('summary').tap();
  await expect(notes.locator('li')).toHaveCount(1);
  await expect(notes).toContainText(word);
});
