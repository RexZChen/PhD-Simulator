import { test,expect } from '@playwright/test';
import { readUntil,scene } from '../reader-helpers.js';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';
import { newJourney } from '../../src/engine/journey.js';
import { openFeed } from './feed-helper.js';

const button=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id?'[data-id="'+id+'"]':''}`);
const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {lastDecision}=await import('/src/data/journey.js');
  const {run,meta,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {pace:run.journey.pace,pages:run.journey.pages.length,stamps:meta.paperStamps,
    headwear:meta.settings.headwear,handMail:meta.settings.handMail,prior:run.journey.starterStamps,
    last:lastDecision(run),cash:run.player.stats.money};
});

async function visit(page,key,lang,stamps=0) {
  const s=readUntil(newJourney(prepareRun(drawApplicant(key==='paper'?4:1)),{},stamps),key);
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const {stampIds}=await import('/src/data/album.js');
    const meta=emptyMeta();
    meta.paperStamps=stampIds.slice(0,s.journey.starterStamps||0);
    Object.assign(meta.settings,{lang,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await button(page,'start').click();
  await expect(page.locator(`[data-scene="${scene(s).kind}"]`)).toBeVisible();
  return s;
}
async function fits(page) {
  expect(await page.locator('.reader,.j-sheet-body').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1))).toBe(true);
}

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
test('new draw · quick admission, real shortcuts and contextual speaker colours',async({page})=>{
  await page.clock.setFixedTime(new Date(2**32*413+1));
  await page.goto('/');
  await button(page,'start').tap();
  await expect(button(page,'pace')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.j-copy[data-voice=friend]')).toBeVisible();
  const friend=await page.locator('.j-sender').evaluate(el=>getComputedStyle(el).color);
  for(const id of ['question','skip','record','specific','rec-0','topic']) await button(page,'choose',id).tap();
  await button(page,'auto-apply').tap();
  await expect(page.locator('[data-scene=letters]')).toBeVisible();
  await button(page,'choose','all').tap();
  await button(page,'choose').first().tap();
  await expect(page.locator('[data-scene=friday]')).toBeVisible();
  await expect(page.locator('.j-vitals')).toContainText('投稿 0/1');
  await expect(page.locator('.j-tools button:enabled')).toHaveCount(3);
  for(const name of ['agenda','wallet','inbox']) {
    await expect(button(page,name)).toBeInViewport({ratio:1});
    if(name==='inbox') await openFeed(page,button(page,name));
    else await button(page,name).tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    await button(page,'close').tap();
  }
  await button(page,'choose','0').tap();
  await expect(page.locator('.j-copy[data-voice=advisor]')).toBeVisible();
  expect(await page.locator('.j-sender').evaluate(el=>getComputedStyle(el).color)).not.toBe(friend);
  await expect(page.locator('.j-choices .ink-cost').first()).toBeVisible();
  await expect(page.locator('.j-choices .ink-friend').first()).toBeVisible();
  await page.locator('.j-receipt').tap();
  const sender=page.locator('.j-journal [data-voice=friend] .j-sender').first();
  await expect(sender).toBeVisible();
  expect(await sender.evaluate(el=>getComputedStyle(el).color)).toBe(friend);
  await fits(page);
});

test('advisor deal · negotiate, open the dated notes, then reload the same signed progress',async({page})=>{
  const s=await visit(page,'deal','zh');
  const n=scene(s).info.bid-1;
  const {round,need}=scene(s).info;
  await expect(page.locator('.j-vitals')).toContainText('开题后');
  await expect(button(page,'choose','cut')).toContainText(n+' 篇');
  await button(page,'choose','cut').tap();
  await button(page,'skip').tap();
  await expect(page.locator('.j-deal')).toContainText(n+' 篇录用 + '+(need-n)+' 篇在投');
  await expect(page.locator('.j-vitals')).toContainText('/'+need);
  await page.locator('.j-deal').tap();
  await page.locator('.j-minutes summary').tap();
  await expect(page.locator('.j-minutes li')).toHaveCount(round);
  await fits(page);
  await page.reload();
  await button(page,'start').tap();
  await expect(page.locator('.j-vitals')).toContainText('/'+need);
  expect((await read(page)).last).toMatchObject({kind:'defenseTalk',choice:'cut',value:n,result:'signed'});
});

test('paper mail · opt into opening every decision, try a hat, and take only the unlocked perks to a fresh draw',async({page})=>{
  await visit(page,'paper','zh');
  const prefs=page.locator('.j-open-mail input');
  await expect(prefs).not.toBeChecked();
  const before=await read(page);
  expect(before.stamps).toHaveLength(0);
  await page.locator('.j-stamp-target').tap();
  await expect(page.locator('.j-stamp-grid .inked')).toHaveCount(0);
  await button(page,'close').tap();
  await prefs.check();
  expect((await read(page)).pages).toBe(before.pages);
  await button(page,'choose','open').tap();
  await expect(page.locator('.j-decision')).toContainText('集邮册 +');
  await page.locator('.j-decision').tap();
  const saved=await read(page);
  expect(saved).toMatchObject({handMail:true,pace:'quick',last:{handMail:true}});
  expect(saved.stamps.length).toBeGreaterThanOrEqual(3);
  await expect(page.locator('.j-stamp-grid .inked')).toHaveCount(saved.stamps.length);
  await expect(page.locator('.j-personal')).toContainText('单局录用');
  await button(page,'stamp','comeback').tap();
  await expect(page.locator('.j-stamp-info')).toContainText('被拒');
  await button(page,'wear','sprout').tap();
  await expect(button(page,'wear','sprout')).toHaveAttribute('aria-pressed','true');
  await expect(button(page,'wear','cosmos')).toBeDisabled();
  await fits(page);
  await button(page,'close').tap();
  await page.reload();
  await page.locator('.j-cover-album').tap();
  await expect(page.locator('.j-personal')).toContainText('最长连中');
  await button(page,'close').tap();
  await button(page,'start').tap();
  expect((await read(page)).headwear).toBe('sprout');
  await expect(page.locator('.j-new-post')).toHaveCount(0);
  await button(page,'menu').tap();
  await button(page,'new').tap();
  await button(page,'confirm').tap();
  expect(await read(page)).toMatchObject({pages:0,stamps:saved.stamps,prior:saved.stamps.length});
});

test('the first meal voucher is shown and redeemed with no debit on a small screen',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await visit(page,'friday','en',3);
  const state=await read(page);
  await expect(button(page,'wallet')).toContainText('Free');
  await button(page,'wallet').tap();
  await expect(button(page,'buy','bowl')).toHaveText('Free');
  await button(page,'buy','bowl').tap();
  await expect(page.locator('.j-pocket-ticket')).toContainText('Voucher');
  expect((await read(page)).cash).toBe(state.cash);
  await fits(page);
});

test('a completed life suggests a remaining stamp and links to the corresponding album page',async({page})=>{
  const s=readUntil(newJourney(prepareRun(drawApplicant(1))),'end');
  await page.goto('/');
  await page.evaluate(async s=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'zh',sound:false});
    const saved=saveRun(localStorage,s,meta);
    if(saved.error) throw Error(saved.error);
  },s);
  await page.reload();
  await button(page,'last').tap();
  await page.locator('.b-skip').tap();
  const goal=page.locator('.j-next-life');
  await expect(goal).toContainText('下局冲');
  const id=await goal.getAttribute('data-id');
  await fits(page);
  await goal.tap();
  await expect(button(page,'stamp',id)).toHaveAttribute('aria-pressed','true');
  await expect(button(page,'stamp',id)).toHaveClass('uninked');
  await expect(page.locator('.j-personal')).toBeVisible();
  await button(page,'close').tap();
  await expect(goal).toBeVisible();
});
