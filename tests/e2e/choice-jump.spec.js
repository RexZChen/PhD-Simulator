import { test, expect } from '@playwright/test';
import { firstPaper } from '../proof-path.js';
import { readUntil, scene } from '../reader-helpers.js';
import { newJourney } from '../../src/engine/journey.js';
import { prepareRun } from '../../src/engine/game.js';
import { drawApplicant } from '../../src/engine/state.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:320,height:568}});
const save=page=>page.evaluate(()=>localStorage.getItem('phdsim.academic-os.v2'));
const jump=page=>page.locator('.j-jump-slot button');
const options=page=>page.locator('.j-copy > .j-choices');
const open=async(page,s,lang)=>{
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await page.locator('[data-action=journey-start]').tap();
  await expect(page.locator('[data-scene="'+scene(s).kind+'"]')).toBeVisible();
};

for(const lang of ['en','zh']) test('short screens can reveal all replies without making a choice in '+lang,async({page})=>{
  const {s}=firstPaper(3).proof;
  await open(page,s,lang);
  const before=await save(page);
  await expect(jump(page)).toBeInViewport({ratio:1});
  await expect(jump(page)).toContainText(lang==='en'?'3 choices':'3 个选项');
  const bounds=await page.locator('.j-bar,.j-jump-slot button,.j-hud').evaluateAll(nodes=>
    nodes.map(x=>x.getBoundingClientRect().toJSON()));
  expect(bounds[1].top).toBeGreaterThanOrEqual(bounds[0].bottom);
  expect(bounds[1].bottom).toBeLessThanOrEqual(bounds[2].top);
  await jump(page).tap();
  await expect(options(page)).toBeInViewport({ratio:.99});
  await expect(options(page).locator('button').first()).toBeFocused();
  expect(await save(page)).toBe(before);
  await page.setViewportSize({width:540,height:1300});
  await expect(jump(page)).toBeHidden();
  await page.setViewportSize({width:320,height:568});
  await expect(jump(page)).toBeVisible();
  expect(await save(page)).toBe(before);
});

for(const lang of ['en','zh']) test('a new message and the choice shortcut have separate touch targets in '+lang,async({page})=>{
  const firstLunch=readUntil(newJourney(prepareRun(drawApplicant(11))),'friday');
  await open(page,firstLunch,lang);
  const tour=page.locator('.j-phone-tour');
  await expect(tour).toBeInViewport({ratio:1});
  await expect(jump(page)).toBeInViewport({ratio:1});
  const message=await tour.boundingBox(),shortcut=await jump(page).boundingBox();
  expect(message.x+message.width).toBeLessThan(shortcut.x);
  await tour.tap({trial:true});
  const before=await save(page);
  await jump(page).tap();
  await expect(options(page)).toBeInViewport({ratio:.99});
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await save(page)).toBe(before);
});

for(const lang of ['en','zh']) test('the first course keeps both the advisor hint and the choice link readable in '+lang,async({page})=>{
  const course=readUntil(newJourney(prepareRun(drawApplicant(11))),'course');
  await open(page,course,lang);
  const hint=page.locator('.j-stat-guide');
  const bar=page.locator('.j-bar');
  for(const [width,size] of [[320,15],[360,15],[320,22]]) {
    await page.setViewportSize({width,height:568});
    await page.evaluate(px=>document.documentElement.style.setProperty('--base-font',px+'px'),size);
    await expect(hint).toBeInViewport({ratio:1});
    await expect(jump(page)).toBeInViewport({ratio:1});
    const bubble=await hint.boundingBox(),shortcut=await jump(page).boundingBox(),menu=await bar.boundingBox();
    expect(shortcut.x+shortcut.width).toBeLessThan(bubble.x);
    expect(bubble.y).toBeGreaterThanOrEqual(menu.y+menu.height);
    expect(bubble.x+bubble.width).toBeLessThanOrEqual(width);
    expect(shortcut.y).toBeGreaterThanOrEqual(menu.y+menu.height);
    expect(shortcut.y+shortcut.height).toBeLessThanOrEqual((await page.locator('.j-hud').boundingBox()).y);
    const clipped=await page.locator('.j-date,.j-shortcut,.j-stat>span:first-child').evaluateAll(nodes=>
      nodes.filter(n=>n.scrollWidth>n.clientWidth+1 || n.scrollHeight>n.clientHeight+1).map(n=>n.textContent));
    expect(clipped).toEqual([]);
  }
  await hint.tap();
  await expect(page.locator('.j-stat-pop')).toHaveAttribute('data-stat','advisor');
  await page.keyboard.press('Escape');
  await jump(page).tap();
  await expect(options(page)).toBeInViewport({ratio:.99});
});

test('the shortcut does not compete with the interview clock',async({page})=>{
  const s=readUntil(newJourney(prepareRun(drawApplicant(4))),'interview');
  await open(page,s,'zh');
  await expect(page.locator('[data-interview-clock=ask]')).toBeVisible();
  await expect(jump(page)).toHaveCount(0);
});
