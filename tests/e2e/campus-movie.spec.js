import { test,expect } from '@playwright/test';
import { newJourney,journeyMoment,choosePage } from '../../src/engine/journey.js';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';
import { readUntil } from '../reader-helpers.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
test.describe.configure({timeout:60_000});

const action=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id==null?'':`[data-id="${id}"]`}`);
const hold=p=>p.locator('.v-controls [data-action=journey-hold]');
const resume=async p=>{
  await p.reload();
  await action(p,'start').tap();
};
const view=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {plans}=await import('/src/data/agenda.js');
  const {journeyMoment}=await import('/src/engine/journey.js');
  const {run:s,error,meta}=loadSave(localStorage);
  if(error) throw Error(error);
  const moment=journeyMoment(s);
  return {rng:s.rng,month:s.month,cash:s.player.stats.money,day:s.journey.live,
    pages:s.journey.pages.length,key:moment.key,options:moment.options.map(o=>o.id),
    orders:s.journey.purchases?.length||0,rate:meta.settings.daySpeed,
    slots:plans(s).map(a=>[a.day,a.slot,a.id,a.result||'pending'])};
});
const errors=[];
test.beforeEach(({page})=>{
  errors.length=0;
  page.on('pageerror',e=>errors.push(e.message));
});
test.afterEach(()=>expect(errors).toEqual([]));

async function open(page,{lang='zh',speed,live=false,seed=1}={}) {
  const opening=newJourney(prepareRun(drawApplicant(seed)));
  const lab=readUntil(opening,m=>journeyMoment(m).key==='lab1');
  const s=live?choosePage(lab,'check',{paperWork:true,cinema:true}):lab;
  await page.goto('/');
  await page.evaluate(async({s,lang,speed})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false});
    if(speed!=null) meta.settings.daySpeed=speed;
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang,speed});
  await resume(page);
  await expect(page.locator(live?'.v-camera':'[data-key=lab1]')).toBeVisible();
}

async function fits(page) {
  expect(await page.locator('.v-stage').evaluate(stage=>{
    const selectors='.v-camera,.v-controls,.v-subtitles,.v-scene-head,.j-tools,.j-hud,.j-bar';
    const rows=[...stage.querySelectorAll(selectors)].map(x=>[x.className,x.getBoundingClientRect()]);
    return rows.filter(([name,r])=>r.top<-.5 || r.bottom>innerHeight+.5 || r.left<-.5 || r.right>innerWidth+.5 ||
      !r.height || rows.some(([other,o])=>name!==other && Math.min(r.right,o.right)>Math.max(r.left,o.left)+2 &&
        Math.min(r.bottom,o.bottom)>Math.max(r.top,o.top)+2)).map(([k,r])=>[k,r.toJSON()]);
  })).toEqual([]);
}

// Mobile Safari can clip a fixed child to its scrolling parent while resizing
// the toolbar. Exercise a viewport shorter than the layout, even on desktop CI.
for(const live of [false,true]) test('the phone dock stays inside the visible '+(live?'film':'decision'),async({page})=>{
  await page.setViewportSize({width:393,height:710});
  await open(page,{seed:2,speed:1,live});
  if(live) await hold(page).tap();
  else await expect(action(page,'choose')).toHaveCount(4);
  const before=await view(page);
  const dock=page.locator('.j-tools');
  const check=async(bottom,inset=0)=>{
    await expect.poll(()=>dock.evaluate((nav,inset)=>{
      const edge=el=>Math.round(el.getBoundingClientRect().bottom);
      const targets=Array.from(nav.querySelectorAll('.j-shortcut'),link=>{
        const r=link.getBoundingClientRect();
        return r.height>=44 && r.bottom<=edge(nav)-inset+1 &&
          link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      });
      return {page:edge(nav.closest('.reader')),dock:edge(nav),targets};
    },inset)).toEqual({page:bottom,dock:bottom,targets:[true,true,true]});
  };
  await check(710);
  await page.setViewportSize({width:393,height:775});
  await check(775);
  const toolbar=await page.addStyleTag({content:
    '.reader.j-life.v-campus { max-height:calc(100dvh - 65px); clip-path:inset(0); --v-safe:34px; }'});
  await check(710,34);
  await page.setViewportSize({width:320,height:568});
  await page.locator('.v-scroll').evaluate(el=>{el.scrollTop=el.scrollHeight;});
  await check(503,34);
  if(!live) await expect(action(page,'choose').last()).toBeInViewport({ratio:.99});
  await toolbar.evaluate(node=>node.remove());
  await page.setViewportSize({width:852,height:338});
  await expect(dock).toBeInViewport({ratio:.99});
  await page.setViewportSize({width:393,height:710});
  await check(710);
  await dock.locator('[data-action=journey-inbox]').tap();
  await page.locator('.f-fold').tap();
  await check(710);
  expect(await view(page)).toEqual(before);
});

test('the first screening waits while planning, paying, messaging and examining a stat',async({page})=>{
  await open(page,{speed:1});
  await action(page,'choose','check').tap();
  const camera=page.locator('.v-camera canvas');
  await expect(camera).toHaveAttribute('data-movie','study');
  await action(page,'agenda').tap();
  const before=await view(page);
  await page.locator('.cal-mode [data-view=day]').tap();
  for(const [slot,id] of [[0,'shift'],[2,'study']]) {
    await page.locator(`.j-times [data-slot="${slot}"]`).tap();
    await action(page,'schedule',id).tap();
    await expect(page.locator('.j-set')).toBeVisible();
  }
  await action(page,'tool','wallet').tap();
  await action(page,'buy','bowl').tap();
  await expect(page.locator('.j-pocket-ticket').first()).toBeVisible();
  await action(page,'tool','feed').tap();
  await expect(page.locator('.j-app-dock')).toBeVisible();
  const paid=await view(page);
  expect(paid).toMatchObject({cash:before.cash-14,orders:1,day:before.day,pages:before.pages,
    slots:[[1,0,'shift','pending'],[1,2,'study','pending']]});
  await action(page,'close').tap();
  await expect(camera).toHaveAttribute('data-activity','bowl');
  await expect(page.locator('.v-gains')).toContainText('−$14');
  await hold(page).tap();
  await expect(hold(page)).toHaveAttribute('aria-pressed','true');
  await action(page,'stat','health').first().tap();
  await expect(page.locator('.j-stat-pop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-stat-pop')).toHaveCount(0);
  expect(await view(page)).toEqual(paid);
  await action(page,'clock',4).tap();
  await hold(page).tap();
  await expect(camera).toHaveAttribute('data-activity','shift',{timeout:10_000});
  await hold(page).tap();
  await expect(hold(page)).toHaveAttribute('aria-pressed','true');
  const atWork=await view(page);
  expect(atWork.cash).toBe(paid.cash);
  expect(atWork.day.minute).toBeGreaterThanOrEqual(600);
  expect(atWork.day.minute).toBeLessThan(720);
  await action(page,'clock',1).tap();
  await resume(page);
  await expect(camera).toHaveAttribute('data-activity','shift');
  await expect(page.locator('.v-gains')).toContainText('+$44',{timeout:12_000});
  await expect(camera).toHaveAttribute('data-sequence','result');
  expect(await view(page)).toMatchObject({cash:paid.cash+44,day:{day:1,minute:720},rate:1,
    slots:[[1,0,'shift','done'],[1,2,'study','pending']]});
  await action(page,'skip').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  const after=await view(page);
  expect(after.slots).toEqual([[1,0,'shift','done'],[1,2,'study','done']]);
  expect(after.month).toBe(1);
  await action(page,'campus').tap();
  await expect(page.locator('.v-pending')).toBeVisible();
  await page.locator('.v-pending').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  expect(await view(page)).toEqual(after);
});

test('default playback runs without taps and stops at the same undecided course as fast-forward',async({page})=>{
  await open(page);
  await action(page,'choose','check').tap();
  await expect(page.locator('.v-camera')).toBeVisible();
  await expect(page.locator('.v-controls [aria-pressed=true]')).toHaveAttribute('data-id','2');
  await action(page,'clock',4).tap();
  const clock=page.locator('.v-scene-head time');
  const start=await clock.textContent();
  await expect(clock).not.toHaveText(start);
  await expect(page.locator('[data-key=course]')).toBeVisible({timeout:19_000});
  const watched=await view(page);
  await expect(page.locator('.v-camera')).toHaveCount(0);
  await expect(page.locator('.j-choices button').first()).toBeVisible();
  await open(page,{speed:4});
  await action(page,'choose','check').tap();
  await action(page,'skip').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  expect(await view(page)).toEqual(watched);
});

for(const lang of ['en','zh']) test('film, subtitles, stats and all controls fit · '+lang,async({page})=>{
  await open(page,{lang,speed:1,live:true});
  await page.locator('.v-camera').tap();
  await expect(hold(page)).toHaveAttribute('aria-pressed','true');
  for(const [width,height] of [[390,844],[375,667],[320,568],[568,320],[844,390],[768,1024],[1280,720]]) {
    await page.setViewportSize({width,height});
    await expect(page.locator('.j-tools .j-shortcut')).toHaveCount(3);
    await fits(page);
  }
  await page.keyboard.press('Space');
  await expect(hold(page)).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-key=course]')).toBeVisible();
});


test('the degree timeline keeps the current minute and every submission, without inventing a qual',async({page})=>{
  await open(page,{speed:1});
  const path=action(page,'timeline');
  await expect(path).toHaveAttribute('data-years','5');
  await expect(path).toHaveAttribute('data-year','1');
  await expect(path.locator('.d-pin[data-kind=prelim][data-future]')).toHaveCount(1);
  await expect(path.locator('.d-pin[data-kind=proposal]')).toHaveCount(0);
  const fraction=()=>path.locator('.d-rail').evaluate(el=>parseFloat(el.style.getPropertyValue('--d-now')));
  const start=await fraction();
  await action(page,'choose','check').tap();
  const clock=page.locator('.v-scene-head time');
  await expect(clock).not.toContainText('08:00');
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-sheet')).toBeVisible();
  const paused=await view(page);
  expect(paused.day.minute).toBeGreaterThan(480);
  await page.keyboard.press('Escape');
  await path.tap();
  const active=await view(page);
  expect(active.day.minute).toBeGreaterThanOrEqual(paused.day.minute);
  const list=page.locator('.d-sheet');
  await expect(list.locator('li[data-kind=prelim]')).toContainText('预考');
  await expect(list.locator('li[data-kind=start]')).toContainText('入学');
  await expect(list.locator('li[data-kind=sent]')).toHaveCount(0);
  await page.waitForTimeout(600);
  expect(await view(page)).toEqual(active);
  await action(page,'close').tap();
  expect(await fraction()).toBeGreaterThan(start);
  await action(page,'skip').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  expect(await fraction()).toBeGreaterThanOrEqual(100/60-.001);
  const waiting=await view(page);
  await path.tap();
  await list.locator('.d-open').tap();
  await expect(page.locator('.j-journal')).toBeVisible();
  await action(page,'close').tap();
  expect(await view(page)).toEqual(waiting);
});

test('quiet playback and always-skip are independent preferences',async({page})=>{
  await open(page);
  await action(page,'menu').first().tap();
  await page.locator('.j-options>summary').tap();
  await page.locator('[data-comfort=quiet]').check();
  await action(page,'close').tap();
  await action(page,'choose','check').tap();
  await expect(page.locator('.v-camera')).toBeVisible();
  await action(page,'menu').first().tap();
  await action(page,'clock',0).tap();
  await expect(page.locator('.v-skip-note')).toBeVisible();
  await action(page,'close').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  await resume(page);
  expect((await view(page)).rate).toEqual(0);
});

test('a meal and a reply during the same pause play in order at the same minute',async({page})=>{
  await open(page,{speed:1,live:true});
  await hold(page).tap();
  const frozen=await view(page);
  const camera=page.locator('.v-camera canvas');
  const before=await camera.getAttribute('data-movie');
  await action(page,'wallet').tap();
  await action(page,'buy','bowl').tap();
  await action(page,'tool','feed').tap();
  await page.locator('.j-feed-card[data-service=outlook]').tap();
  await action(page,'respond','piano').tap();
  await expect(page.locator('.j-feed-receipt').first()).toBeVisible();
  await action(page,'close').tap();
  await expect(hold(page)).toHaveAttribute('aria-pressed','true');
  await expect(camera).toHaveAttribute('data-activity','bowl');
  await expect(page.locator('.v-gains')).toContainText('−$14');
  const paid=await view(page);
  expect(paid).toMatchObject({cash:frozen.cash-14,day:frozen.day,orders:1,pages:frozen.pages});
  await hold(page).tap();
  await expect(camera).toHaveAttribute('data-sequence','action',{timeout:14000});
  await hold(page).tap();
  await expect(page.locator('.v-gains')).toContainText('压力');
  expect(await view(page)).toEqual(paid);
  await hold(page).tap();
  await expect(camera).toHaveAttribute('data-sequence','focus',{timeout:13000});
  await expect(camera).toHaveAttribute('data-movie',before);
  expect(await view(page)).toEqual(paid);
  await action(page,'skip').tap();
  await expect(page.locator('[data-key=course]')).toBeVisible();
  expect((await view(page)).orders).toBe(1);
});
