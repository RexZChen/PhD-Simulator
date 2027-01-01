import { test,expect } from '@playwright/test';
import { newJourney } from '../../src/engine/journey.js';
import { prepareRun } from '../../src/engine/game.js';
import { drawApplicant } from '../../src/engine/state.js';
import { footprint } from '../../src/data/footprint.js';
import { SAVE_KEY } from '../../src/engine/save.js';
import { readUntil,pick,scene } from '../reader-helpers.js';
import { firstPaper } from '../proof-path.js';
import { opening } from '../app-shelf-helpers.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
test.describe.configure({timeout:90_000});
const button=(page,key)=>page.locator('[data-action="journey-'+key+'"]').first();
const choice=(page,id)=>page.locator('[data-action="journey-choose"][data-id="'+id+'"]').first();
const reel=(page,id)=>page.locator('dialog.reel[open] [data-reel="'+id+'"]');
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).run,SAVE_KEY);
const realStudent=()=>newJourney(prepareRun(drawApplicant(10)));
const errors=[];
test.beforeEach(({page})=>{
  errors.length=0;
  page.on('pageerror',e=>errors.push(e.message));
});
test.afterEach(()=>expect(errors).toEqual([]));

async function setup(page,s,settings={}) {
  await page.goto('/');
  if(s) {
    await page.evaluate(async({s,settings})=>{
      const {saveRun,emptyMeta}=await import('/src/engine/save.js');
      const meta=emptyMeta();
      Object.assign(meta.settings,{lang:'zh',quiet:false,sound:false,daySpeed:1,...settings});
      const {error}=saveRun(localStorage,s,meta);
      if(error) throw Error(error);
    },{s,settings});
    await page.reload();
  }
  await button(page,s?.phase==='ending'?'last':'start').tap();
}
async function freeze(page) {
  const ms=2**32*413+298;
  await page.clock.install({time:new Date(ms)});
  await page.clock.pauseAt(new Date(ms+2000));
}
async function fits(dialog) {
  expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await dialog.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeLessThanOrEqual(1);
}
test('a new life prints five facts in order. Catching up, rereading and reloading do not redraw it',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await freeze(page);
  await setup(page);
  const photo=page.locator('dialog.reel-photo');
  const before=await saved(page);
  await expect(photo).toHaveAttribute('data-revealed','1');
  await fits(photo);
  await page.clock.runFor(1790);
  await expect(photo).toHaveAttribute('data-revealed','2');
  await reel(page,'pause').tap();
  await page.clock.runFor(2030);
  await expect(photo).toHaveAttribute('data-revealed','2');
  for(const n of [3,4,5]) {
    await reel(page,'advance').tap();
    await expect(photo).toHaveAttribute('data-revealed',String(n));
  }
  await fits(photo);
  await expect(photo.locator('.id-rows .id-read')).toHaveCount(4);
  await reel(page,'advance').tap();
  await expect(photo).toHaveCount(0);
  await button(page,'bio').tap();
  await expect(photo).toHaveAttribute('data-revealed','5');
  await page.keyboard.press('Escape');
  await expect(photo).toHaveCount(0);
  await page.reload();
  await button(page,'start').tap();
  await expect(button(page,'bio')).toBeVisible();
  await expect(photo).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
});

test('the CV gets an animated paw print without blocking the next decision',async({page})=>{
  const s=readUntil(opening(),'cv');
  await freeze(page);
  await setup(page,s);
  const chosen=scene(s).options[0];
  await choice(page,chosen.id).tap();
  await expect(page.locator('.cut-in[data-cut="stamp"]')).toBeAttached();
  await page.clock.runFor(485);
  const next=pick(s,chosen.id);
  await choice(page,scene(next).options[0].id).tap();
  await expect(page.locator('.cut-in')).toHaveCount(0);
  expect((await saved(page)).journey.pages.at(-1).kind).toBe('statement');
});

test('a real flight takes off, lights its city and lands once without advancing the conference',async({page})=>{
  await freeze(page);
  const s=readUntil(realStudent(),'boarding');
  await setup(page,s);
  await choice(page,'fly').tap();
  const pass=page.locator('dialog.reel-flight');
  await expect(pass).toHaveAttribute('data-flight','takeoff');
  const atGate=await saved(page);
  expect(atGate.citiesVisited.at(-1)).toBe('barcelona');
  await fits(pass);
  await expect(pass.locator('.air-cities')).toContainText('巴塞罗那');
  const sound=pass.locator('[data-action=journey-mute]');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed','true');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed','false');
  await reel(page,'hold').tap();
  await page.clock.runFor(2040);
  await expect(pass).toHaveAttribute('data-flight','takeoff');
  await reel(page,'hold').tap();
  await page.clock.runFor(2440);
  await expect(pass).toHaveAttribute('data-flight','map');
  await page.clock.runFor(2710);
  await expect(pass).toHaveAttribute('data-flight','arrived');
  await expect(pass.locator('.air-stamp')).toBeVisible();
  await expect(pass.locator('.air-sub')).toContainText('点亮 · 欧洲');
  await page.clock.runFor(960);
  await expect(pass).toHaveCount(0);
  expect(await saved(page)).toEqual(atGate);
  await expect(button(page,'mute')).toHaveAttribute('aria-pressed','false');
  await page.reload();
  await button(page,'start').tap();
  await expect(pass).toHaveCount(0);
  expect((await saved(page)).citiesVisited).toEqual(atGate.citiesVisited);
});

test('international homecoming earns a home pin. Closing and replaying it in the wallet costs nothing',async({page})=>{
  await freeze(page);
  const s=readUntil(realStudent(),'holiday');
  await setup(page,s,{daySpeed:0});
  await choice(page,'short').tap();
  const dialog=page.locator('dialog.reel-flight');
  await expect(dialog).toHaveAttribute('data-route','home');
  await expect(dialog.locator('.air-cities')).toContainText('印度 · 家');
  await page.clock.runFor(4950);
  await expect(dialog.locator('.air-stamp')).toHaveText('到家了');
  const after=await saved(page);
  expect(footprint(after).routes.filter(r=>r.kind==='home')).toHaveLength(1);
  await reel(page,'close').tap();
  await button(page,'inbox').tap();
  await page.locator('.f-launch[data-service=trip]').tap();
  await page.locator('.xa-routes summary').tap();
  await page.locator('.xa-hop[data-leg="home"]').tap();
  await expect(dialog).toHaveAttribute('data-route','home');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.xa-hop[data-leg="home"]')).toBeFocused();
  const ticket=page.locator('.xa-home');
  await expect(ticket).toContainText('凌晨三点');
  const written=page.waitForEvent('download');
  await ticket.locator('button').tap();
  const file=await written;
  expect(file.suggestedFilename()).toBe('phd-home-1.png');
  expect(await file.failure()).toBeNull();
  expect(await saved(page)).toEqual(after);
});

test('the yearbook flies the whole itinerary, including the trip home, in order',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const end=readUntil(realStudent(),'end'),f=footprint(end);
  await freeze(page);
  await setup(page,end,{lang:'en'});
  for(let i=0;i<12 && !await page.locator('[data-sheet=atlas]').count();i++) await page.locator('.b-next').tap();
  await button(page,'atlas').tap();
  await page.locator('.xa-fly').tap();
  const pass=page.locator('dialog.reel-flight');
  for(const [index,route] of f.routes.entries()) {
    await expect(pass).toHaveAttribute('data-route',route.kind);
    await expect(pass).toHaveAttribute('data-index',String(index));
    await fits(pass);
    if(route.kind==='home') await expect(pass.locator('.air-cities')).toContainText('India · Home');
    await reel(page,'next').tap();
  }
  await expect(pass).toHaveCount(0);
  await expect(page.locator('.xa-ticket')).toHaveCount(f.trips.length);
  await expect(page.locator('.xa-home')).toHaveCount(1);
  expect(footprint(await saved(page))).toEqual(f);
});

test('reduced motion keeps the same stamps and opens a still postcard on request',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const s=readUntil(realStudent(),'holiday');
  await setup(page,s,{daySpeed:0,lang:'en',textSize:4});
  await choice(page,'visit').tap();
  await expect(page.locator('[data-scene=holiday]')).toHaveCount(0);
  await expect(page.locator('dialog.reel,.cut-in')).toHaveCount(0);
  await button(page,'inbox').tap();
  await page.locator('.f-launch[data-service=trip]').tap();
  await page.locator('.xa-routes summary').tap();
  await page.locator('.xa-hop[data-leg=home]').tap();
  const pass=page.locator('dialog.reel-flight');
  await expect(pass).toHaveAttribute('data-flight','map');
  await reel(page,'hold').tap();
  await expect(pass).toHaveAttribute('data-flight','arrived');
  await reel(page,'close').tap();
  const first=page.locator('.xa-hop[data-leg=trip]').first();
  await expect(first).toContainText('Apr 2030 · CHIll');
  await first.tap();
  await expect(pass.locator('.air-sub')).toContainText('New stamp · Europe');
  await expect(pass.locator('.air-stamp')).toBeVisible();
  for(const [width,height] of [[320,568],[568,320]]) {
    await page.setViewportSize({width,height});
    await fits(pass);
    const label=await pass.locator('.air-sub').boundingBox();
    const stamp=await pass.locator('.air-stamp').boundingBox();
    expect(stamp.x).toBeGreaterThan(label.x+label.width);
    const film=await pass.locator('.air-reel').boundingBox();
    const ticket=await pass.locator('.air-pass').boundingBox();
    if(width>height) expect(film.x+film.width).toBeLessThanOrEqual(ticket.x+1);
  }
  await reel(page,'close').tap();
});

test('a partial rub is private and reloadable. A full swipe reveals the existing decision exactly once',async({page,browserName})=>{
  const {s}=firstPaper().paper;
  await freeze(page);
  await setup(page,s);
  const savedBefore=await saved(page);
  const face=page.locator('.sc-face');
  await expect(face).toBeVisible();
  await page.clock.runFor(550);
  const rub=async portion=>{
    const rect=await face.boundingBox();
    const x=rect.x+.1*rect.width,y=rect.y+rect.height*.5;
    if(browserName==='chromium') {
      const session=await page.context().newCDPSession(page);
      const send=(type,k)=>session.send('Input.dispatchTouchEvent',{
        type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(x+rect.width*k),y:Math.round(y)}],
      });
      try {
        await send('touchStart',0);
        for(let i=1;i<=8;i++) await send('touchMove',portion*i/8);
        await send('touchEnd',portion);
      } finally {await session.detach();}
      return;
    }
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+rect.width*portion,y,{steps:10});
    await page.mouse.up();
  };
  await rub(.18);
  await expect(page.locator('.sc-touched')).toHaveCount(1);
  await expect(page.locator('.sc-done,.cut-in')).toHaveCount(0);
  await expect(page.locator('.sc-announce')).toBeEmpty();
  await page.setViewportSize({width:667,height:375});
  await expect(page.locator('.sc-touched')).toBeInViewport();
  await page.setViewportSize({width:390,height:844});
  expect(await saved(page)).toEqual(savedBefore);
  await page.reload();
  await button(page,'start').tap();
  await expect(page.locator('.sc-touched')).toHaveCount(0);
  await page.clock.runFor(550);
  await rub(.78);
  const verdict=scene(s).info[0].file.outcome;
  const yes=!verdict.endsWith('Reject');
  await expect(page.locator('.sc-done')).toHaveAttribute('data-hit',yes?'yes':'no');
  await expect(page.locator('.cut-in')).toBeAttached();
  await expect(page.locator('.sc-announce')).not.toBeEmpty();
  // Resuming after a long gap between animation frames must not swallow a result.
  await page.clock.fastForward(18_000);
  await page.clock.runFor(420);
  await expect(face).toBeVisible();
  expect(await saved(page)).toEqual(savedBefore);
  await page.clock.runFor(1010);
  await expect(face).toHaveCount(0);
  await expect(page.locator('.j-decision')).toBeVisible();
  const after=await saved(page);
  const opened=after.journey.pages.slice(savedBefore.journey.pages.length).filter(x=>x.kind==='paper');
  expect(opened).toHaveLength(1);
  expect(opened[0][yes?'accepted':'rejected']).toBe(1);
  expect(after.projects.find(p=>p.id===opened[0].ref).submissionHistory[opened[0].value-1].outcome).toBe(verdict);
});

test('back-to-back letters stay separate and share a single receipt, via touch then keyboard',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=readUntil(9,(_,m)=>m.kind==='paper' && m.info.length===2);
  await freeze(page);
  await setup(page,s,{lang:'en'});
  const before=await saved(page);
  const face=page.locator('.sc-face');
  const strip=page.locator('.sc-slip');
  await expect(strip).not.toContainText(/Award|Reject|Accepted/);
  await expect(strip).toBeInViewport({ratio:1});
  await page.clock.runFor(560);
  for(let i=0;i<3 && !await page.locator('.sc-done').count();i++) await face.tap();
  await expect(strip).toHaveAttribute('data-hit','no');
  await expect(strip).toContainText('Rejected');
  await page.clock.runFor(1310);
  await expect(strip).toHaveAttribute('data-ticket','2');
  await expect(strip).not.toHaveAttribute('data-hit',/yes|no/);
  expect(await saved(page)).toEqual(before);
  await face.press('Enter');
  await expect(strip).toHaveAttribute('data-hit','yes');
  await expect(strip).toContainText('Award nomination');
  await strip.getByRole('button',{name:'Continue'}).tap();
  await expect(page.locator('.j-decision')).toBeVisible();
  const after=await saved(page);
  expect(after.journey.pages.filter(p=>p.kind==='paper')).toHaveLength(1+before.journey.pages.filter(p=>p.kind==='paper').length);
  expect(after.journey.pages.findLast(p=>p.kind==='paper')).toMatchObject({accepted:1,rejected:1});
});

test('classic story mail shares the scratch interaction without exposing the inbox first',async({page})=>{
  const {s}=firstPaper().paper;
  await page.goto('/?classic=1');
  await page.evaluate(async s=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const {leaveJourney}=await import('/src/engine/journey.js');
    leaveJourney(s);
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'en',sound:false,quiet:true});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },s);
  await page.reload();
  await page.locator('.boot').tap();
  await page.locator('[data-action=story-start]').first().tap();
  const face=page.locator('.paper-packet .sc-face');
  await expect(face).toBeVisible();
  await expect(page.locator('.paper-packet')).not.toContainText(/Accepted|Rejected/);
  await face.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.paper-receipt')).toBeVisible();
  await expect(page.locator('.paper-packet,.cut-in')).toHaveCount(0);
  expect((await saved(page)).story.mail?.read).not.toBe(false);
});

test('a bowl bought between screenings appears once when you put the wallet away',async({page})=>{
  const s=readUntil(realStudent(),'lab1');
  await freeze(page);
  await setup(page,s);
  await button(page,'wallet').tap();
  await page.locator('[data-action=journey-buy][data-id=bowl]').tap();
  const paid=await saved(page);
  expect(paid.player.stats.money).toBe(s.player.stats.money-14);
  await button(page,'close').tap();
  await expect(page.locator('.cut-in[data-cut=bowl]')).toBeAttached();
  await page.clock.runFor(1750);
  await expect(page.locator('.cut-in')).toHaveCount(0);
  await button(page,'wallet').tap();
  await button(page,'close').tap();
  await expect(page.locator('.cut-in')).toHaveCount(0);
  expect(await saved(page)).toEqual(paid);
});

test('a ticket from New York freezes on either real airport name and replays the same codes',async({page})=>{
  const s=readUntil(newJourney(prepareRun(drawApplicant(31))),'boarding',{offer:'newyikes'});
  expect(s.program.id).toBe('newyikes');
  await freeze(page);
  await setup(page,s,{lang:'en',textSize:4});
  await choice(page,'fly').tap();
  const pass=page.locator('dialog.reel-flight');
  const start=reel(page,'departure'),end=reel(page,'arrival');
  await expect(start.locator('b')).toHaveText('LGA');
  await expect(end.locator('b')).toHaveText('YYZ');
  await expect(start).toHaveAccessibleName(/LaGuardia/);
  const state=await saved(page);
  await start.tap();
  await page.clock.runFor(2800);
  await expect(pass).toHaveAttribute('data-flight','takeoff');
  await expect(pass.locator('.air-detail')).toContainText('LaGuardia');
  await end.tap();
  await expect(pass.locator('.air-detail')).toContainText('Toronto Pearson');
  await expect(start).toHaveAttribute('aria-expanded','false');
  await expect(end).toHaveAttribute('aria-expanded','true');
  await end.tap();
  await expect(pass.locator('.air-detail')).toBeHidden();
  await page.clock.runFor(2110);
  await expect(pass).toHaveAttribute('data-flight','map');
  await fits(pass);
  await reel(page,'close').tap();
  expect(await saved(page)).toEqual(state);
  // A later receipt can have a different date from the outgoing decision.
  const final=readUntil(state,'end');
  await setup(page,final,{lang:'zh'});
  for(let i=0;i<12 && !await page.locator('[data-sheet=atlas]').count();i++) await page.locator('.b-next').tap();
  await button(page,'atlas').tap();
  await expect(page.locator('.xa-ticket').last()).toContainText('LGA → YYZ');
  await page.locator('.xa-routes summary').tap();
  const leg=page.locator('.xa-hop[data-leg=trip]').first();
  await expect(leg).toContainText('LGA → YYZ');
  await leg.tap();
  await expect(start.locator('b')).toHaveText('LGA');
  await expect(end.locator('b')).toHaveText('YYZ');
  await start.tap();
  await expect(pass.locator('.air-detail')).toContainText('拉瓜迪亚');
});

test('the longer English details do not move Next or push it below a short phone screen',async({page})=>{
  await page.setViewportSize({width:568,height:320});
  await freeze(page);
  const run=newJourney(prepareRun(drawApplicant(226)));
  await setup(page,run,{lang:'en',textSize:4});
  await button(page,'bio').tap();
  const dialog=page.locator('dialog.reel-photo');
  const details=dialog.locator('.id-rows dd');
  await expect(details.first()).toContainText('South Korea');
  await fits(dialog);
  await reel(page,'pause').tap();
  await expect(details.first()).toBeHidden();
  const pos=await reel(page,'advance').boundingBox();
  for(let i=0;i<4;i++) {
    await reel(page,'advance').tap();
    await expect(details.nth(i)).toBeVisible();
    await fits(dialog);
    const changed=await reel(page,'advance').boundingBox();
    expect(Math.abs(changed.y-pos.y)).toBeLessThan(2);
  }
});

test('a Boston student gets a city shuttle and a postcard when a conference is in town',async({page})=>{
  const s=readUntil(newJourney(prepareRun(drawApplicant(26))),'patentDecision',{offer:'mitt',departure:'follow'});
  expect(s.program.id).toBe('harvarsity');
  await freeze(page);
  await setup(page,s);
  await choice(page,'frame').tap();
  await button(page,'skip').tap();
  const pass=page.getByRole('dialog',{name:'同城接驳'});
  await expect(pass).toBeVisible();
  await expect(pass.locator('.air-top')).toContainText('CAMPUS BUS');
  await expect(pass.locator('.air-code b').first()).toBeHidden();
  await expect(pass.locator('.air-cities')).toContainText('波士顿');
  await page.clock.runFor(4980);
  await expect(pass).toHaveAttribute('data-flight','arrived');
  await expect(pass.locator('.air-sub')).toContainText('到站');
  const log=footprint(await saved(page),{inProgress:true});
  expect(log.routes.at(-1)).toMatchObject({kind:'trip',shuttle:true,departure:null,arrival:null});
  await fits(pass);
});
