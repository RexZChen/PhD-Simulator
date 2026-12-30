import { test, expect } from '@playwright/test';
import { readUntil, scene } from '../reader-helpers.js';

test.use({isMobile:true,hasTouch:true});
const start=page=>page.locator('[data-action="journey-start"]').tap();

async function openLetter(page,s,lang,quiet=false) {
  await page.goto('/');
  await page.evaluate(async({s,lang,quiet})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang,quiet});
  await page.reload();
  await start(page);
  const card=page.locator('.j-decision');
  await expect(card).toHaveCount(0);
  await page.locator('[data-action="journey-choose"][data-id="open"]').tap();
  await expect(card).toBeInViewport({ratio:1});
  await expect(card).toHaveAttribute('aria-haspopup','dialog');
  for(const {file} of scene(s).info) await expect(card).toContainText(file.venue);
  return card;
}

test('the stamp appears once on opening a letter and immediately opens the paper album',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  const s=readUntil(1,'paper');
  const card=await openLetter(page,s,'zh');
  await expect(card).toHaveAttribute('data-tone','mint');
  await expect(card).toContainText('录用');
  await expect(card.locator('.dp-slip')).toHaveCSS('animation-name','dp-pop');
  await card.tap();
  const dialog=page.getByRole('dialog',{name:'论文集邮册'});
  await expect(dialog).toContainText(scene(s).info[0].file.venue);
  await dialog.locator('[data-action="journey-close"]').tap();
  await expect(card.locator('.dp-slip')).toHaveCSS('animation-name','none');
  await page.reload();
  await start(page);
  await expect(card).toBeVisible();
  await expect(card.locator('.dp-slip')).toHaveCSS('animation-name','none');
});

for(const mode of ['quiet','reduce']) {
  test('a mixed packet fits a narrow screen without moving in '+mode+' mode',async({page})=>{
    await page.setViewportSize({width:320,height:568});
    await page.emulateMedia({reducedMotion:mode==='reduce'?'reduce':'no-preference'});
    const s=readUntil(9,(_,m)=>m.kind==='paper' && m.info.length>1);
    const card=await openLetter(page,s,'en',mode==='quiet');
    await expect(card).toHaveAttribute('data-tone','mixed');
    await expect(card).toContainText('1 accepted · 1 rejected');
    await expect(card.locator('.dp-slip')).toHaveCSS('animation-name','none');
    expect(await card.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
  });
}
