import { test,expect } from '@playwright/test';
import { opening,sixApps,sevenApps } from '../app-shelf-helpers.js';
import { readUntil,pick } from '../reader-helpers.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
test.describe.configure({timeout:90_000});
const errors=[];
test.beforeEach(({page})=>{
  errors.length=0;
  page.on('pageerror',e=>errors.push(e.message));
});
test.afterEach(()=>expect(errors).toEqual([]));

const control=(p,id)=>p.locator(`[data-action="journey-${id}"]`).first();
const icon=(p,id)=>p.locator(`.f-launch[data-service="${id}"]`);
const fan=p=>p.locator('.f-stage');
const back=p=>control(p,'phone-back').tap();
const inbox=p=>control(p,'inbox').tap();
const close=p=>p.locator('.j-phone-app,.j-sheet').locator('[data-action=journey-close]').first().tap();
async function open(page,s,lang='zh',textSize=1) {
  await page.goto('/');
  await page.evaluate(async({s,lang,textSize})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false,textSize});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang,textSize});
  await page.reload();
  await control(page,'start').tap();
  await expect(page.locator('[data-dock-anchor]')).toBeVisible();
}

const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {plans}=await import('/src/data/agenda.js');
  const {run:s}=loadSave(localStorage);
  return {rng:s.rng,month:s.month,cash:s.player.stats.money,day:s.journey.live,
    pages:s.journey.pages.length,orders:s.journey.purchases?.length||0,phone:s.journey.phone,
    boosts:s.journey.boosts?.length||0,slots:plans(s).map(a=>[a.day,a.slot,a.id,a.result||'pending'])};
});

test('the notification button fans out and folds at the same point, without reading a letter or advancing',async({page})=>{
  const lab=readUntil(opening(),'lab1');
  await open(page,lab);
  const state=await read(page);
  const anchor=page.locator('[data-dock-anchor]');
  const rect=await anchor.boundingBox();
  await inbox(page);
  await expect(fan(page)).toBeVisible();
  await expect(fan(page).locator('.f-launch')).toHaveCount(5);
  await expect(fan(page).locator('.f-extras')).toHaveCount(0);
  const fold=page.locator('.f-fold');
  await expect(fold).toHaveAttribute('aria-expanded','true');
  const location=await fold.boundingBox();
  for(const k of ['x','y','width','height']) expect(Math.abs(location[k]-rect[k])).toBeLessThan(3);
  await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
  await expect(fan(page)).toHaveCount(0);
  await expect(anchor).toBeFocused();
  await inbox(page);
  await page.keyboard.press('Home');
  await expect(icon(page,'outlook')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(icon(page,'slack')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.locator('.j-phone-app[data-service=openreview] .pa-preview')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(icon(page,'openreview')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(fan(page)).toHaveCount(0);
  await inbox(page);
  await page.touchscreen.tap(22,140);
  await expect(fan(page)).toHaveCount(0);
  expect(await read(page)).toEqual(state);
});

test('buying a car quietly flags the new icon once and reopening the app never bills twice',async({page})=>{
  const s=readUntil(opening(),'ride');
  await open(page,s);
  await inbox(page);
  await expect(icon(page,'car')).toHaveCount(0);
  await inbox(page);
  await page.locator('[data-action=journey-choose][data-id=buy]').tap();
  const badge=page.locator('[data-dock-anchor] small');
  await expect(badge).toContainText('新增 · 爱车');
  await inbox(page);
  const state=await read(page);
  await expect(icon(page,'car').locator('.f-new')).toHaveCount(1);
  const added=page.locator('.f-notice');
  await expect(added).toHaveAttribute('data-service','car');
  await expect(added).toContainText('新应用');
  await added.tap();
  await expect(page.locator('.car-panel')).toContainText('$165');
  await back(page);
  await expect(icon(page,'car').locator('.f-new')).toHaveCount(0);
  await icon(page,'car').tap();
  expect(await read(page)).toEqual(state);
});

test('all twelve apps stay reachable on rotation, small screens and a wide reader',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await open(page,sevenApps(),'en',3);
  await inbox(page);
  await expect(fan(page).locator('.f-launch')).toHaveCount(12);
  for(const [width,height] of [[320,568],[568,320],[844,390],[360,780],[390,844],[1280,800]]) {
    await page.setViewportSize({width,height});
    await expect.poll(()=>fan(page).evaluate(host=>{
      const buttons=[...host.querySelectorAll('button')];
      const rects=buttons.map(b=>b.getBoundingClientRect());
      const problems=[];
      for(const [i,b] of buttons.entries()) {
        const {x,y,width:w,height:h}=rects[i];
        const id=b.dataset.service||b.dataset.action;
        if(w<43 || h<43 || x<-.5 || y<-.5 || x+w>innerWidth+1 || y+h>innerHeight+1 ||
          b.scrollWidth>b.clientWidth+2 || b.scrollHeight>b.clientHeight+2 ||
          document.elementFromPoint(x+w/2,y+h/2)?.closest('button')!==b) problems.push(id);
        for(const r of rects.slice(0,i)) {
          if(Math.min(r.right,x+w)-Math.max(r.left,x)>2 && Math.min(r.bottom,y+h)-Math.max(r.top,y)>2)
            problems.push(id+' overlap');
        }
      }
      return problems;
    })).toEqual([]);
  }
  expect(await fan(page).evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  await page.setViewportSize({width:320,height:568});
  for(const id of ['openreview','car','pet','life','trip','bin','dash','patent']) {
    await icon(page,id).tap();
    const sheet=page.locator(`.j-phone-app[data-service="${id}"]`);
    await expect(sheet).toBeVisible();
    expect(await sheet.locator('.j-sheet-body').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThan(2);
    expect(await sheet.locator('#pa-heading').evaluate(el=>el.scrollHeight/parseFloat(getComputedStyle(el).fontSize))).toBeLessThan(1.95);
    if(id==='trip') expect(await sheet.locator('.xa-counts span').evaluateAll(nodes=>
      nodes.every(el=>el.scrollWidth<=el.clientWidth+1))).toBe(true);
    await back(page);
    await expect(icon(page,id)).toBeFocused();
  }
  await inbox(page);
  await expect(fan(page)).toHaveCount(0);
});

test('the second rejection opens that exact report, the patent opens its own entry, and tickets download',async({page})=>{
  const s=sixApps();
  await open(page,s);
  const state=await read(page);
  await inbox(page);
  await icon(page,'bin').tap();
  await expect(page.locator('.xa-tally')).toContainText('改投后录用 · 2');
  const link=page.locator('.xa-jump[data-record=project-1][data-attempt="2"]');
  await link.tap();
  const report=page.locator('.pa-record[open] [data-attempt="2"]');
  await expect(report).toBeInViewport();
  await expect(report).toBeFocused();
  await expect(report).toContainText(s.projects[0].submissionHistory[1].venue);
  await back(page);
  await expect(link).toBeFocused();
  await back(page);
  await icon(page,'patent').tap();
  await page.locator('.xa-jump').tap();
  await expect(page.locator('.pa-patent[data-linked-record][open]')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('.xa-ip')).toBeVisible();
  await back(page);
  await icon(page,'trip').tap();
  await expect(page.locator('.xa-ticket')).toHaveCount(2);
  const first=page.locator('.xa-ticket').first();
  await expect(first).toContainText('西雅图');
  await expect(first).toContainText('$655');
  const written=page.waitForEvent('download');
  await first.locator('button').tap();
  const file=await written;
  expect(file.suggestedFilename()).toBe('phd-seattle-2.png');
  expect(await file.failure()).toBeNull();
  const bytes=[];
  for await (const chunk of await file.createReadStream()) bytes.push(chunk);
  const png=Buffer.concat(bytes);
  expect(png.toString('ascii',1,4)).toBe('PNG');
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1152,876]);
  await close(page);
  await expect(fan(page)).toHaveCount(0);
  expect(await read(page)).toEqual(state);
});

test('playing with the pet is free, while calendar bookings require a separate confirmation and coexist',async({page})=>{
  await open(page,sixApps());
  const state=await read(page);
  await inbox(page);
  await icon(page,'pet').tap();
  const bubble=page.locator('.pt-speech');
  const before=await bubble.innerText();
  const present=page.locator('[data-touch=draft]');
  await present.tap();
  await expect(bubble).not.toHaveText(before);
  const line=await bubble.innerText();
  await present.tap();
  await expect(bubble).not.toHaveText(line);
  await page.locator('.pt-plan').tap();
  await expect(page.locator('.j-task.cal-suggest[data-id=pet]')).toBeInViewport();
  expect(await read(page)).toEqual(state);
  await page.locator('.j-task.cal-suggest').tap();
  await close(page);
  const one=await read(page);
  expect(one.slots).toEqual([...state.slots,[1,1,'pet','pending']]);
  await inbox(page);
  await icon(page,'car').tap();
  await page.locator('[data-suggestion=carcare]').tap();
  const maintenance=page.locator('.j-task.cal-suggest[data-id=carcare]');
  await expect(maintenance).toHaveAttribute('data-day','1');
  await expect(maintenance).toHaveAttribute('data-slot','2');
  await maintenance.tap();
  await close(page);
  const two=await read(page);
  expect(two.slots).toEqual([...one.slots,[1,2,'carcare','pending']]);
  await inbox(page);
  await icon(page,'pet').tap();
  await expect(page.locator('.pt-plans')).toContainText('14:00');
  await page.locator('.pt-plan').tap();
  await expect(page.locator('.j-set')).toContainText('陪宠物玩');
  expect(await read(page)).toEqual(two);
});

test('life.exe hands off to the requested stat, real shop and free calendar slot',async({page})=>{
  const s=sixApps();
  s.player.stats.health=38;
  await open(page,s,'en');
  const state=await read(page);
  for(const stat of ['health','energy','stress']) {
    await inbox(page);
    await icon(page,'life').tap();
    await page.locator(`.lx-meter[data-id=${stat}]`).tap();
    await expect(page.locator(`.j-stat-pop[data-stat=${stat}]`)).toBeVisible();
    await page.locator('.j-stat-dismiss').tap();
    if(await page.locator('.j-file').isVisible()) await close(page);
  }
  for(let i=0;i<2;i++) {
    await inbox(page);
    await icon(page,'life').tap();
    const pick=page.locator('.lx-link[data-id=health]');
    const name=await pick.locator('span').innerText();
    await pick.tap();
    await expect(page.locator('.j-stat-do').first()).toContainText(name);
    await page.locator('.j-stat-dismiss').tap();
  }
  await inbox(page);
  await icon(page,'life').tap();
  const shop=page.locator('.lx-link[data-id=wallet]');
  const item=await shop.getAttribute('data-suggestion');
  await shop.tap();
  await expect(page.locator(`.j-pocket-tag[data-id=${item}]`)).toBeInViewport();
  await close(page);
  await inbox(page);
  await icon(page,'life').tap();
  await page.locator('.lx-link[data-id=agenda]').tap();
  await expect(page.locator('.j-task.cal-suggest[data-id=break]')).toBeInViewport();
  expect(await read(page)).toEqual(state);
});

test('the fold button can be tapped again during a film without losing a manual pause',async({page})=>{
  const s=pick(readUntil(opening(),'lab1'),'check',{paperWork:true,cinema:true});
  await open(page,s);
  const hold=page.locator('.v-controls [data-action=journey-hold]');
  await hold.tap();
  await expect(hold).toHaveAttribute('aria-pressed','true');
  await inbox(page);
  const state=await read(page);
  await icon(page,'slack').tap();
  await back(page);
  await inbox(page);
  await expect(hold).toHaveAttribute('aria-pressed','true');
  expect(await read(page)).toEqual(state);
})
