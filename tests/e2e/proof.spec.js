import { test,expect } from '@playwright/test';
import { firstPaper } from '../proof-path.js';
test.describe.configure({timeout:60000});
test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const go=(page,id)=>page.locator('[data-action="journey-choose"][data-id="'+id+'"]');
const reel=page=>page.locator('[data-paper-film]');
const read=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
async function setup(page,s,lang='zh') {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:false,sound:false});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang});
  await page.reload();
  await page.locator('[data-action=journey-start]').tap();
}
async function clip(page,kind) {
  const film=reel(page);
  await expect(film).toHaveAttribute('data-paper-film',kind);
  await expect(film.locator('canvas')).toBeVisible();
  expect(await film.evaluate(x=>x.scrollWidth<=x.clientWidth)).toBe(true);
  await film.locator('.pf-hold').tap();
  await expect(film.locator('.pf-hold')).toHaveText('继续');
  await film.locator('.pf-skip').tap();
  await expect(film).toHaveCount(0);
}

test('one manuscript from the edit to real scores, an unsent reply, verdict and journal',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const {proof,submit,review,paper}=firstPaper();
  await setup(page,proof.s);
  await expect(page.locator('.pf-manuscript')).toContainText('动笔至今');
  await go(page,proof.id).tap();
  await clip(page,'proof');
  await page.locator('[data-action=journey-skip]').tap();
  await go(page,submit.id).tap();
  await page.locator('[data-action=journey-skip]').tap();
  await clip(page,'reviews');
  const box=page.locator('.pf-reviews');
  const tabs=box.locator('.pf-scores button');
  const before=await read(page);
  expect(before.rng).toEqual(review.s.rng);
  await expect(tabs).toHaveCount(review.scene.info.reviewers.length);
  for(const [i,r] of review.scene.info.reviewers.entries()){
    await tabs.nth(i).tap();
    await expect(box.locator('section:visible')).toContainText(r.score+'/10');
  }
  const soften=box.locator('[data-action=journey-soften]');
  await soften.tap();
  await expect(box).toContainText('会不会还是有点冲');
  await soften.tap();
  await expect(box).toContainText('我到底在为什么道歉');
  expect(await read(page)).toEqual(before);
  await go(page,'careful').tap();
  await expect(reel(page)).toContainText('删掉的那句');
  await expect(reel(page)).toContainText('已发送');
  await expect(reel(page)).toContainText('给您添麻烦了');
  expect((await read(page)).journey.pages.at(-1).replyEdits).toBe(2);
  await page.keyboard.press('Escape');
  await expect(reel(page)).toHaveCount(0);
  await page.reload();
  await page.locator('[data-action=journey-start]').tap();
  await expect(reel(page)).toHaveCount(0);
  await page.locator('[data-action=journey-menu]').first().tap();
  await page.locator('[role=dialog] [data-action=journey-journal]').first().tap();
  await page.locator('[data-clip=reply]').first().tap();
  await clip(page,'reply');
  await page.setViewportSize({width:320,height:568});
  await setup(page,paper.s);
  await expect(page.locator('.j-decision')).toHaveCount(0);
  const marker=page.locator('.v-degree [data-receipt]');
  await expect(marker).toHaveAttribute('data-receipt',/^response\./);
  await go(page,'open').tap();
  await expect(reel(page)).toHaveAttribute('data-paper-film','result');
  await expect(reel(page)).toHaveAttribute('data-beat',paper.next.journey.pages.at(-1).accepted?'yes':'no');
  await expect(reel(page)).toHaveCount(0,{timeout:8500});
  await expect(marker).toHaveAttribute('data-receipt',paper.next.journey.pages.at(-1).accepted?/^win\./:/^reject\./);
  await expect(page.locator('.j-decision')).toBeVisible();
  expect(errors).toEqual([]);
});

test('motion reduction leaves an instant verdict and a static replay',async({page})=>{
  const {paper}=firstPaper();
  await page.emulateMedia({reducedMotion:'reduce'});
  await setup(page,paper.s,'en');
  await go(page,'open').tap();
  await expect(reel(page)).toHaveCount(0);
  await expect(page.locator('.j-decision')).toBeVisible();
  const marker=page.locator('.v-degree [data-receipt]');
  expect(await marker.evaluate(node=>node.getAnimations().length)).toBe(0);
  await page.locator('[data-action=journey-menu]').first().tap();
  await page.locator('[role=dialog] [data-action=journey-journal]').first().tap();
  await page.locator('[data-clip=result]').first().tap();
  await expect(reel(page)).toHaveAttribute('data-beat',paper.next.journey.pages.at(-1).accepted?'yes':'no');
  await expect(reel(page).locator('.pf-hold')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(reel(page)).toHaveCount(0);
});

test('always skipping campus days keeps the edit film and the next review film',async({page})=>{
  const {proof,submit}=firstPaper();
  await setup(page,proof.s);
  await page.locator('[data-action=journey-menu]').first().tap();
  await page.locator('[data-action=journey-clock][data-id="0"]').tap();
  await page.locator('[data-action=journey-close]').tap();
  await go(page,proof.id).tap();
  await clip(page,'proof');
  await expect(page.locator('.v-camera')).toHaveCount(0);
  await go(page,submit.id).tap();
  await clip(page,'reviews');
  await expect(page.locator('.pf-reviews')).toBeVisible();
  expect((await read(page)).journey.pages.at(-1).kind).toBe('campus');
});
