import { readFile } from 'node:fs/promises';
import { personName } from '../../src/i18n/people.js';
import { test, expect } from './offline-fixture.js';
import { openFeed } from '../e2e/feed-helper.js';
import { orderErrand,errandMenu } from '../../src/engine/errands.js';
import { publicYearbook } from '../../src/ui/yearbook-pdf.js';
import { readUntil,pick } from '../reader-helpers.js';
import { sixApps } from '../app-shelf-helpers.js';
import { trialStorage } from '../../src/dev/chapters.js';
import { exportBackup } from '../../src/engine/backup.js';
import { emptyMeta } from '../../src/engine/save.js';

const action=(p,name,id)=>p.locator(`[data-action="${name}"]${id?'[data-id="'+id+'"]':''}`);
const tap=(p,name,id)=>action(p,name,id).first().tap();
const scene=(p,kind)=>expect(p.locator(`[data-scene="${kind}"]`)).toBeVisible();

async function choose(p,id) {
  const button=action(p,'journey-choose',id).first();
  const turn=await button.getAttribute('data-turn');
  await button.tap();
  await expect(p.locator(`[data-turn="${turn}"]`)).toHaveCount(0);
  await expect(p.locator('.j-alert,.boot,.desktop')).toHaveCount(0);
}

// Read the installed app's own autosave. All writes below are real taps or a
// user-selected file, so these checks also work on the published Pages URL.
async function bookmark(page,slot) {
  return page.evaluate(slot=>{
    const data=JSON.parse(localStorage.getItem('phdsim.academic-os.v2'));
    const s=slot?data.slots[slot]:data.run;
    return {
      seed:s.seed,name:s.player.name,phase:s.phase,month:s.month,week:s.week,rng:s.rng,
      program:s.program?.id,advisor:s.advisor?.id,route:s.story.route,pace:s.journey.pace,coursework:s.coursework,
      pages:s.journey.pages,phone:s.journey.phone,
      decisions:s.applications.map(a=>[a.schoolId,a.status,a.funding]),
      opened:s.applications.filter(a=>a.opened).map(a=>a.schoolId),
    };
  },slot);
}

async function install(page,baseURL) {
  const errors=[];
  const context=page.context();
  context.on('weberror',e=>errors.push(e.error().message));
  context.on('request',req=>{
    if(/^https?:/.test(req.url()) && (req.method()!=='GET'||!req.url().startsWith(baseURL)))
      errors.push(req.method()+' '+req.url());
  });
  // Only the blind draw depends on the wall clock. Leave timers running.
  await page.clock.setFixedTime(new Date(2**32*413+1));
  await page.goto('./');
  await expect(page.locator('.reader.j-home')).toBeVisible();
  await expect(action(page,'journey-start')).toContainText('Draw a life');
  await tap(page,'journey-menu');
  await expect(page.locator('[data-connection]')).toHaveText('Offline ready',{timeout:30000});
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  await tap(page,'journey-close');
  return errors;
}

async function relaunch(page,path) {
  const context=page.context();
  await page.close();
  const next=await context.newPage();
  const response=await next.goto(path);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(next.locator('.j-intro')).toBeVisible();
  await expect(next.locator('.boot,.desktop,.j-alert')).toHaveCount(0);
  return next;
}

async function fileApplications(page,hold=false) {
  await tap(page,'journey-start');
  await page.locator('dialog.reel-photo [data-reel=close]').tap();
  await scene(page,'motivation');
  await choose(page,'question');
  await scene(page,'temper');
  await choose(page,'rerun');
  await scene(page,'temper');
  await choose(page,'correction');
  await scene(page,'cv');
  await choose(page,'record');
  await scene(page,'statement');
  await choose(page,'specific');
  await scene(page,'writer');
  await choose(page,'rec-0');
  await scene(page,'route');
  await expect(action(page,'journey-auto-apply')).toHaveCount(0);
  await choose(page,'topic');
  await scene(page,'filing');
  await expect(page.locator('.j-folder-list li.complete')).toHaveCount(4);
  await expect(action(page,'journey-auto-apply')).toBeVisible();
  if(!hold) await choose(page,'send');
}

async function apply(page) {
  await fileApplications(page);
  for(let turn=0;turn<48;turn++) {
    const kind=await page.locator('[data-scene]').getAttribute('data-scene');
    if(!['interviewPrep','interview','reuse'].includes(kind)) break;
    await choose(page);
  }
  await scene(page,'letters');
}

async function saves(page) {
  await tap(page,'journey-menu');
  await tap(page,'saves');
  await expect(page.locator('.dialog.saves')).toBeVisible();
}

async function labChat(page) {
  await openFeed(page,action(page,'journey-inbox').first());
  const card=page.locator('.j-feed-card[data-service="slack"]');
  await expect(card).toContainText('LabChat');
  if(await card.getAttribute('open')===null) await card.locator('summary').tap();
  return card;
}

test('the first desktop visit can happen after the phone has gone offline',async({page,baseURL,disconnect})=>{
  const requests=[];
  page.on('request',request=>{
    if(/\/assets\/desktop-[^/]+\.(js|css)$/.test(request.url())) requests.push(request.url());
  });
  const errors=await install(page,baseURL);
  await apply(page);
  const file=await bookmark(page);
  // The worker has stored both, but the story has parsed neither.
  expect(requests).toEqual([]);
  await disconnect();
  await tap(page,'journey-menu');
  await tap(page,'journey-classic');
  await expect(page.locator('.desktop')).toBeVisible();
  await expect(page).toHaveURL(/classic=1/);
  expect(requests).toContainEqual(expect.stringMatching(/\.js$/));
  expect(requests).toContainEqual(expect.stringMatching(/\.css$/));
  await expect(page.locator('.workspace-nav')).toBeVisible();
  await tap(page,'menu','file');
  await tap(page,'journey-reader');
  await scene(page,'letters');
  expect(await bookmark(page)).toEqual(file);
  expect(errors).toEqual([]);
});

test('the installed reader opens cold, switches language and resumes a partly opened admissions file offline',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    const launch=await page.evaluate(async()=>{
      const link=document.querySelector('link[rel=manifest]').href;
      const manifest=await (await fetch(link)).json();
      return {url:new URL(manifest.start_url,link).href,scope:new URL(manifest.scope,link).href,
        worker:(await navigator.serviceWorker.ready).scope};
    });
    expect(launch).toEqual({url:baseURL,scope:baseURL,worker:baseURL});
    await disconnect();
    const first=await relaunch(page,launch.url);
    await tap(first,'language','zh');
    await expect(first.locator('html')).toHaveAttribute('lang','zh-CN');
    await expect(action(first,'journey-start')).toContainText('抽一份人生');
    await apply(first);
    const sealed=await bookmark(first);
    expect(sealed.seed).toBe(1);
    expect(sealed.decisions).toHaveLength(6);
    expect(sealed.opened).toEqual([]);
    expect(sealed.pace).toBe('quick');
    await expect(action(first,'journey-pace')).toHaveAttribute('aria-pressed','true');
    await tap(first,'journey-pace');
    await expect(action(first,'journey-pace')).toHaveAttribute('aria-pressed','false');
    await tap(first,'journey-pace');
    await choose(first,'one');
    await scene(first,'letters');
    const one=await bookmark(first);
    expect(one.opened).toHaveLength(1);
    expect(one.decisions).toEqual(sealed.decisions);
    expect(one.pace).toBe('quick');
    const question=await first.locator('.j-prose').innerText();

    const next=await relaunch(first,'./index.html?launch=home');
    await expect(next.locator('.j-intro')).toContainText(personName(one.name,'zh'));
    await expect(action(next,'journey-start')).toContainText('继续这段人生');
    await tap(next,'journey-start');
    await scene(next,'letters');
    await expect(action(next,'journey-pace')).toHaveAttribute('aria-pressed','true');
    await expect(next.locator('.j-prose')).toHaveText(question);
    expect(await bookmark(next)).toEqual(one);
    await choose(next,'all');
    await scene(next,'offer');
    const opened=await bookmark(next);
    expect(opened.opened).toHaveLength(6);
    expect(opened.decisions).toEqual(sealed.decisions);
    await choose(next);
    await scene(next,'friday');
    await expect(next.locator('.j-picture canvas').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

test('an offline backup restores the pending Friday, its on-device LabChat reply and an independent save slot',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await apply(page);
    await choose(page,'all');
    await scene(page,'offer');
    await choose(page);
    await scene(page,'friday');
    await disconnect();
    const before=await bookmark(page);
    await saves(page);
    await tap(page,'slot-save','1');
    expect(await bookmark(page,1)).toEqual(before);
    await tap(page,'saves-close');
    await tap(page,'journey-close');

    const card=await labChat(page);
    await card.locator('[data-action=journey-respond][data-id=ask]').tap();
    const reply=await card.locator('.j-feed-reply').innerText();
    expect(reply.trim().length).toBeGreaterThan(15);
    await tap(page,'journey-close');
    const sent=await bookmark(page);
    expect(sent.phone.threads).toHaveLength(1);
    expect(sent.phone.threads[0].service).toBe('slack');
    expect({...sent,phone:before.phone}).toEqual(before);

    await saves(page);
    const pending=page.waitForEvent('download');
    await tap(page,'backup-export');
    const download=await pending;
    const file={name:download.suggestedFilename(),mimeType:'application/json',buffer:await readFile(await download.path())};
    await tap(page,'slot-load','1');
    await scene(page,'friday');
    expect(await bookmark(page)).toEqual(before);
    await choose(page,'0');
    const branch=await bookmark(page);
    expect(branch.pages).toHaveLength(before.pages.length+1);

    await saves(page);
    await page.locator('#backup-file').setInputFiles(file);
    await expect(page.locator('.backup-preview')).toContainText(sent.name);
    await tap(page,'backup-cancel');
    expect(await bookmark(page)).toEqual(branch);
    await page.locator('#backup-file').setInputFiles(file);
    const restored=page.waitForEvent('response',r=>r.request().isNavigationRequest());
    await tap(page,'backup-restore');
    expect((await restored).fromServiceWorker()).toBe(true);
    await expect(page.locator('.j-intro')).toContainText(sent.name);
    await tap(page,'journey-start');
    await scene(page,'friday');
    expect(await bookmark(page)).toEqual(sent);
    expect(await bookmark(page,1)).toEqual(before);
    const restoredCard=await labChat(page);
    await expect(restoredCard.locator('.j-feed-reply')).toHaveText(reply);
    await expect(restoredCard.locator('[data-id=ask]')).toHaveCount(0);
    await tap(page,'journey-close');
    await choose(page,'1');
    expect((await bookmark(page)).pages.at(-1)).toMatchObject({kind:'friday',choice:'1'});
    expect(errors).toEqual([]);
  });
test('half a pitch survives an offline cold start and signs the same study without an extra week',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await apply(page);
    await choose(page,'all');
    await choose(page);
    await scene(page,'friday');
    await tap(page,'journey-pace');
    await choose(page,'0');
    await scene(page,'buddy');
    await choose(page,'yes');
    await scene(page,'labLoop');
    const before=await bookmark(page);
    const card=(p,mode,id)=>p.locator('[data-action=pitch][data-mode="'+mode+'"]'+(id==null?'':'[data-id="'+id+'"]'));
    await card(page,'open').tap();
    await card(page,'clock').tap();
    await card(page,'pick',0).tap();
    await disconnect();
    const next=await relaunch(page,baseURL);
    await tap(next,'journey-start');
    await scene(next,'labLoop');
    await expect(card(next,'open')).toContainText('1/3');
    await card(next,'open').tap();
    await expect(next.getByRole('timer')).toHaveText('Untimed');
    await expect(next.locator('.pitch-slots')).toContainText('Graph Coloring Rules');
    await card(next,'pick',0).tap();
    await card(next,'pick',0).tap();
    await card(next,'style',1).tap();
    const title=await next.locator('.pitch-paper h3').textContent();
    await card(next,'sign').tap();
    await expect(next.locator('.pitch-pin')).toContainText(title);
    expect(await bookmark(next)).toEqual(before);
    await choose(next,'check');
    const draft=await next.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
    const pageEntry=draft.journey.pages.at(-1);
    expect(pageEntry).toMatchObject({kind:'labLoop',pitch:'0001'});
    expect(draft.projects.find(p=>p.id===pageEntry.ref)).toMatchObject({title,pitch:'0001'});
    expect(errors).toEqual([]);
  });

async function restoreOffline(page,disconnect,run) {
  const meta=emptyMeta();
  Object.assign(meta.settings,{lang:'en',sound:false});
  const {text,error}=exportBackup(trialStorage(),run,meta);
  expect(error).toBeNull();
  await disconnect();
  await saves(page);
  await page.locator('#backup-file').setInputFiles({
    name:'student.json',mimeType:'application/json',buffer:Buffer.from(text),
  });
  await expect(page.locator('.backup-preview')).toContainText(run.player.name);
  const restored=page.waitForEvent('response',r=>r.request().isNavigationRequest());
  await tap(page,'backup-restore');
  expect((await restored).fromServiceWorker()).toBe(true);
  await tap(page,run.phase==='ending'?'journey-last':'journey-start');
}

test('the first trip home unlocks a ticket and survives closing the installed app midflight',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    const run=readUntil(10,'holiday');
    expect(run.journey.trips||[]).toHaveLength(0);
    await restoreOffline(page,disconnect,run);
    await tap(page,'journey-inbox');
    await expect(page.locator('.f-stage')).toBeVisible();
    await expect(page.locator('.f-launch[data-service=trip]')).toHaveCount(0);
    await page.locator('.f-fold').tap();
    await expect(page.locator('.f-stage')).toHaveCount(0);
    await choose(page,'short');
    const flight=page.locator('dialog.reel-flight');
    await expect(flight).toHaveAttribute('data-route','home');
    await flight.locator('[data-reel=hold]').tap();
    const arrived=await bookmark(page);
    const next=await relaunch(page,'./');
    await tap(next,'journey-start');
    await expect(next.locator('dialog.reel')).toHaveCount(0);
    await tap(next,'journey-inbox');
    await next.locator('.f-launch[data-service=trip]').tap();
    await expect(next.locator('.xa-home')).toContainText('India');
    await expect(next.locator('.xa-home')).toContainText('3 a.m.');
    await expect(next.locator('.xa-atlas')).toContainText('Home visit');
    await next.locator('.xa-fly').tap();
    await expect(next.locator('dialog.reel-flight .air-cities')).toContainText('India');
    await next.locator('[data-reel=close]').tap();
    expect(await bookmark(next)).toEqual(arrived);
    expect(errors).toEqual([]);
  });

test('an offline letter can be scratched after a cold launch, with a single receipt after the next one',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await restoreOffline(page,disconnect,readUntil(10,'paper'));
    await scene(page,'paper');
    await page.locator('.sc-face').tap();
    await expect(page.locator('.sc-touched')).toBeVisible();
    const unopened=await bookmark(page);
    const next=await relaunch(page,'./');
    await tap(next,'journey-start');
    expect(await bookmark(next)).toEqual(unopened);
    await expect(next.locator('.sc-announce')).toBeEmpty();
    await next.locator('.sc-face').press('Enter');
    await expect(next.locator('.j-decision')).toBeVisible();
    const opened=await bookmark(next);
    expect(opened.pages.slice(unopened.pages.length).filter(p=>p.kind==='paper')).toHaveLength(1);
    const last=await relaunch(next,'./');
    await tap(last,'journey-start');
    expect(await bookmark(last)).toEqual(opened);
    expect(errors).toEqual([]);
  });

test('an offline restore derives the six personal apps from one life and reopens its tickets and reviews',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await restoreOffline(page,disconnect,sixApps());
    const before=await bookmark(page);
    await tap(page,'journey-inbox');
    await expect(page.locator('.f-extras button')).toHaveCount(6);
    await page.locator('.f-launch[data-service=trip]').tap();
    const card=page.locator('.xa-ticket').first();
    await expect(card).toContainText('Seattle');
    expect(await card.locator('canvas').evaluate(c=>c.toDataURL().length)).toBeGreaterThan(8000);
    await tap(page,'journey-phone-back');
    await page.locator('.f-launch[data-service=bin]').tap();
    await page.locator('.xa-jump[data-record=project-1][data-attempt="2"]').tap();
    await expect(page.locator('.pa-record[open] [data-attempt="2"]')).toBeInViewport();
    await tap(page,'journey-close');
    const again=await relaunch(page,'./');
    await tap(again,'journey-start');
    await tap(again,'journey-inbox');
    await expect(again.locator('.f-extras button')).toHaveCount(6);
    expect(await bookmark(again)).toEqual(before);
    expect(errors).toEqual([]);
  });

test('a calendar, one meal and a weekly repeat survive a cold offline launch',async({page,baseURL,disconnect})=>{
  const errors=await install(page,baseURL);
  await apply(page);
  await choose(page,'all');
  await choose(page);
  await scene(page,'friday');
  await tap(page,'journey-pace');
  await expect(action(page,'journey-pace')).toHaveAttribute('aria-pressed','false');
  await choose(page,'0');
  await scene(page,'buddy');
  await choose(page,'yes');
  await scene(page,'labLoop');
  await disconnect();
  const before=await bookmark(page);
  await expect(page.locator('[data-objective="prelim"] .j-vitals')).toContainText('Sent 0/1');
  await expect(page.locator('.j-vitals')).toContainText(/GPA \d\.\d\d < 3\.5/);
  await tap(page,'journey-agenda');
  await tap(page,'journey-today');
  await page.locator('.j-times button[data-slot="1"]').tap();
  await tap(page,'journey-schedule','study');
  await tap(page,'journey-repeat');
  await expect(page.locator('.j-day.own')).toHaveCount(3);
  await tap(page,'journey-close');
  await tap(page,'journey-wallet');
  await tap(page,'journey-buy','bowl');
  await expect(page.locator('.j-pocket-ticket')).toContainText('14');
  const next=await relaunch(page,'./');
  await tap(next,'journey-start');
  await scene(next,'labLoop');
  expect(await bookmark(next)).toEqual(before);
  await tap(next,'journey-wallet');
  await expect(next.locator('.j-pocket-ticket')).toContainText('14');
  await expect(action(next,'journey-buy')).toHaveCount(0);
  await tap(next,'journey-close');
  await tap(next,'journey-agenda');
  await tap(next,'journey-agenda-switch');
  await expect(next.locator('.j-pending')).toHaveCount(3);
  await tap(next,'journey-close');
  await choose(next,'check');
  await expect(next.locator('.v-camera canvas')).toBeVisible();
  await tap(next,'journey-timeline');
  await expect(next.locator('.d-sheet li[data-kind=prelim]')).toBeVisible();
  const clock=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run.journey.live);
  const stamp=await clock(next);
  expect(stamp.day).toBeGreaterThanOrEqual(1);
  const again=await relaunch(next,'./');
  expect(await clock(again)).toEqual(stamp);
  await tap(again,'journey-start');
  await expect(again.locator('.v-camera canvas')).toBeVisible();
  await tap(again,'journey-skip');
  await scene(again,'course');
  await expect(again.locator('.j-receipt')).toContainText('3/3 done');
  await expect(again.locator('.j-mission')).toContainText('Choose your courses');
  expect((await bookmark(again)).coursework).toBe(22);
  await tap(again,'journey-agenda');
  await tap(again,'journey-agenda-switch');
  await expect(again.locator('.j-archive[data-result="done"]')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('Room 214 works offline, including an unfinished sitting and a translated transcript',async({page,baseURL,disconnect})=>{
  const errors=await install(page,baseURL);
  await apply(page);
  await tap(page,'journey-pace');
  await expect(action(page,'journey-pace')).toHaveAttribute('aria-pressed','false');
  await disconnect();
  for(let turn=0;turn<60 && !(await page.locator('[data-oral=prelim]').count());turn++) {
    await choose(page);
    const skip=action(page,'journey-skip');
    if(await skip.count()) {
      await skip.tap();
      await expect(skip).toHaveCount(0);
    }
  }
  await expect(page.locator('[data-oral=prelim]')).toBeVisible();
  const before=await bookmark(page);
  await tap(page,'oral-pace');
  await tap(page,'oral-start');
  await tap(page,'oral-answer','h');
  // The submitted paper was accepted. The chair asks about credit instead of attacking the claim.
  await expect(page.locator('#j-title')).toContainText('Who else should I thank?');
  expect(await bookmark(page)).toEqual(before);
  const next=await relaunch(page,'./');
  await tap(next,'journey-start');
  await expect(next.locator('[data-oral=prelim]')).toBeVisible();
  await tap(next,'oral-start');
  await expect(next.locator('.o-free')).toBeVisible();
  for(const id of ['h','b','b']) await tap(next,'oral-answer',id);
  await expect(next.locator('[data-oral]')).toHaveCount(0);
  const after=await bookmark(next);
  expect(after.pages).toHaveLength(before.pages.length+1);
  expect(after.pages.at(-1)).toMatchObject({kind:'exam',key:'prelim',answers:'hbb',ref:'pass'});
  await tap(next,'journey-menu');
  await tap(next,'language','zh');
  await expect(next.locator('html')).toHaveAttribute('lang','zh-CN');
  await next.locator('.j-sheet-body [data-action="journey-journal"]').tap();
  await next.locator('.o-minutes summary').tap();
  await expect(next.locator('.o-minutes blockquote')).toHaveCount(3);
  await expect(next.locator('.o-seal')).toContainText('通过');
  expect(await bookmark(next)).toEqual(after);
  expect(errors).toEqual([]);
});

test('the offline score needs no network and the speaker remembers a silent launch',async({page,baseURL,disconnect})=>{
  const errors=await install(page,baseURL);
  await tap(page,'journey-mute');
  await tap(page,'journey-start');
  await scene(page,'motivation');
  const before=await bookmark(page);
  await disconnect();
  await page.context().addInitScript(()=>{
    const create=AudioContext.prototype.createBufferSource;
    window.bars=0;
    AudioContext.prototype.createBufferSource=function(...args) {
      const node=create.apply(this,args);
      const start=node.start;
      node.start=function(...args) {
        if(node.buffer?.duration>1 && node.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)) window.bars++;
        return start.apply(node,args);
      };
      return node;
    };
  });
  const next=await relaunch(page,'./');
  await expect(action(next,'journey-mute')).toHaveAttribute('aria-pressed','false');
  await tap(next,'journey-start');
  await scene(next,'motivation');
  expect(await next.evaluate(()=>window.bars)).toBe(0);
  await tap(next,'journey-mute');
  await expect.poll(()=>next.evaluate(()=>window.bars)).toBeGreaterThan(1);
  await tap(next,'journey-menu');
  await next.locator('.j-options summary').tap();
  await next.locator('[data-comfort=effects]').uncheck();
  await expect(next.locator('[data-comfort=music]')).toBeChecked();
  await tap(next,'journey-close');
  expect(await bookmark(next)).toEqual(before);
  expect(errors).toEqual([]);
});

test('a cold offline launch keeps the interview follow-up, prior answer and sealed decisions',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await fileApplications(page);
    await scene(page,'interviewPrep');
    await choose(page,'slides');
    await scene(page,'interview');
    await choose(page,'spread');
    const before=await bookmark(page);
    expect(before.pages.at(-1).choice).toBe('spread');
    const question=await page.locator('.j-prose').innerText();
    const answers=await action(page,'journey-choose').allInnerTexts();
    expect(answers).toHaveLength(3);
    await disconnect();
    const next=await relaunch(page,baseURL);
    await tap(next,'journey-start');
    await scene(next,'interview');
    await expect(next.locator('.j-prose')).toHaveText(question);
    await expect(action(next,'journey-choose')).toHaveText(answers,{useInnerText:true});
    expect(await bookmark(next)).toEqual(before);
    await choose(next,'control');
    await choose(next,'mentors');
    await scene(next,'letters');
    const sealed=await bookmark(next);
    expect(sealed.pages.slice(-3).map(p=>p.choice)).toEqual(['spread','control','mentors']);
    expect(sealed.decisions).toHaveLength(6);
    expect(sealed.opened).toEqual([]);
    expect(errors).toEqual([]);
  });

test('the offline school map lets an applicant visit Alaska and file a Hawaiian dream school after a cold start',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    await disconnect();
    await fileApplications(page,true);
    const before=await bookmark(page);
    await page.locator('.usa-open').tap();
    const map=page.locator('dialog.school-atlas');
    await map.locator('button[data-area=alaska]').tap();
    await map.locator('[data-site=fairbanks] [data-do=look]').tap();
    await map.locator('[data-site=fairbanks] [data-do=seasons]').tap();
    const tour=page.locator('.reel-town');
    await tour.locator('[data-reel=summer]').tap();
    await expect(tour.locator('.town-daylight')).toContainText('+1 day');
    await tour.locator('[data-reel=close]').tap();
    await map.locator('[data-do=back]').tap();
    await map.locator('button[data-area=hawaii]').tap();
    const row=map.locator('[data-site=hilo]');
    await row.locator('[data-do=add]').tap();
    await map.locator('[data-replace]').first().tap();
    await row.locator('[data-do=dream]').tap();
    await expect(row.locator('[data-do=dream]')).toHaveAttribute('aria-pressed','true');
    const edited=await bookmark(page);
    expect(edited.pages.at(-1).schoolPlan.dream).toBe('hilo');
    expect(edited.rng).toBe(before.rng);
    const next=await relaunch(page,'./');
    await tap(next,'journey-start');
    await scene(next,'filing');
    expect(await bookmark(next)).toEqual(edited);
    await expect(next.locator('button[data-mode=dream][data-school=hilo]')).toHaveAttribute('aria-pressed','true');
    await tap(next,'journey-auto-apply');
    await scene(next,'letters');
    expect((await bookmark(next)).decisions.map(a=>a[0])).toContain('hilo');
    expect(errors).toEqual([]);
  });

test('an offline grocery receipt and weekly term bookings persist separately and stop without a second charge',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    const run=readUntil(1,'lab1');
    await restoreOffline(page,disconnect,run);
    const cart=p=>p.evaluate(()=>{
      const {player,journey:j}=JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run;
      return {cash:player.stats.money,orders:j.purchases,bookings:j.agenda.filter(a=>a.store),rules:j.routines};
    });
    await tap(page,'journey-wallet');
    await page.locator('.grocery-list summary').tap();
    await tap(page,'journey-market','basket-trader');
    await expect(page.locator('.j-pocket-ticket')).toContainText('Trader Jokes');
    await tap(page,'journey-close');
    await tap(page,'journey-agenda');
    await page.locator('.cal-mode [data-view=week]').tap();
    await page.locator('.cal-week [data-day="2"][data-slot="1"]').tap();
    await tap(page,'journey-category','life');
    await page.locator('.grocery-list summary').tap();
    await page.locator('[data-action=journey-schedule][data-store=trader]').tap();
    await page.locator('.term-scope [data-id=week]').tap();
    const order=await cart(page);
    expect(order.cash).toBe(run.player.stats.money-19);
    expect(order.orders).toHaveLength(1);
    expect(order.rules[0]).toMatchObject({store:'trader',every:'week'});
    expect(order.bookings.length).toBeGreaterThan(4);
    const next=await relaunch(page,'./');
    await tap(next,'journey-start');
    expect(await cart(next)).toEqual(order);
    await tap(next,'journey-agenda');
    await tap(next,'journey-routine-list');
    await expect(next.locator('.term-list')).toContainText('Trader Jokes');
    await tap(next,'journey-routine-stop');
    const stopped=await cart(next);
    expect(stopped.cash).toBe(order.cash);
    expect(stopped.orders).toEqual(order.orders);
    expect(stopped.bookings).toHaveLength(1);
    expect(stopped.bookings[0]).toMatchObject({day:2,slot:1,store:'trader'});
    expect(errors).toEqual([]);
  });

test('an offline approval skips the visitor visa and the price of a second Canadian eTA',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    const run=readUntil(10,'visa');
    run.player.profile.origin='br';
    run.trip.cityId='toronto';
    run.travelPermits={caETA:run.month+25};
    await restoreOffline(page,disconnect,run);
    await scene(page,'boarding');
    await expect(page.locator('.j-copy')).toContainText('eTA');
    await expect(action(page,'journey-choose','rush')).toHaveCount(0);
    const next=await relaunch(page,'./');
    await tap(next,'journey-start');
    await scene(next,'boarding');
    await choose(next,'fly');
    const paid=await next.evaluate(()=>{
      const s=JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run;
      return {permits:s.travelPermits,money:s.player.stats.money,cost:s.trip?.yours};
    });
    expect(paid.permits).toEqual(run.travelPermits);
    expect(paid.money).toBe(run.player.stats.money-paid.cost);
    expect(errors).toEqual([]);
  });

test('a cold offline launch lets a graduate download the entire PDF with the new stamps',
  async({page,baseURL,disconnect})=>{
    const errors=await install(page,baseURL);
    const inLab=pick(readUntil(1,'lab1'),'check',{cinema:true,paperWork:true});
    const paid=orderErrand(inLab,errandMenu(inLab).find(a=>a.id==='zoom.grocery.trader'));
    const run=readUntil(paid,'end');
    await restoreOffline(page,disconnect,run);
    await expect(action(page,'keep-pdf')).toBeVisible();
    const before=await bookmark(page);
    const cold=await relaunch(page,baseURL);
    await tap(cold,'journey-last');
    await tap(cold,'journey-menu');
    await tap(cold,'journey-album');
    await tap(cold,'journey-stamp-group','delivery');
    await tap(cold,'journey-stamp','emptyPorch');
    await tap(cold,'journey-seal');
    await cold.locator('.j-overlay [data-action=journey-close]').tap();
    const wait=cold.waitForEvent('download');
    await tap(cold,'keep-pdf');
    const file=await wait;
    expect(file.suggestedFilename()).toBe('phd-simulator-yearbook-en.pdf');
    const raw=(await readFile(await file.path())).toString('latin1');
    expect(raw.startsWith('%PDF-1.7')).toBe(true);
    expect(raw.match(/\/Type \/Page /g)).toHaveLength(publicYearbook(run).pages.length);
    expect(raw).toContain('/ToUnicode ');
    expect(await bookmark(cold)).toEqual(before);
    expect(errors).toEqual([]);
  });
