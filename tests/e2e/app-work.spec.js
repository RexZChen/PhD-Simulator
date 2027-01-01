import { test, expect } from '@playwright/test';
import { newJourney } from '../../src/engine/journey.js';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';
import { readUntil, pick, scene } from '../reader-helpers.js';
import { storyAt } from '../../src/data/phone-stories.js';
import { efforts } from '../../src/data/portals.js';
import { appListings } from '../../src/engine/app-work.js';
import { indexedPatent } from '../../src/ui/patent-index.js';
import { firstPaper } from '../proof-path.js';
import { openFeed } from './feed-helper.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:320,height:568},reducedMotion:'reduce'});
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
const tap=(page,action)=>page.locator('[data-action="journey-'+action+'"]').tap();
const launch=(page,app)=>page.locator('.j-app-dock [data-service="'+app+'"]').tap();
const dialog=page=>page.locator('.j-phone-app [role=dialog]');

let target;
test.beforeAll(()=>{target=readUntil(1,'target');});

async function open(page,lang,state=target,feed=true) {
  await page.goto('/');
  await page.evaluate(async({state,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,state,meta);
    if(result.error) throw Error(result.error);
  },{state,lang});
  await page.reload();
  await tap(page,'start');
  if(feed) await openFeed(page);
}

test('a filing leads to the pitched paper and its private cards, without leaking the notebook to Scholar',async({page})=>{
  const first=readUntil(newJourney(prepareRun(drawApplicant(7))),'labLoop');
  const signed=pick(first,'check',{paperWork:true,pitch:'0002',pitchPapers:true});
  const s=readUntil(signed,(run,m)=>indexedPatent(run) && m.kind==='trip');
  const source=s.patent.project.id;
  expect(s.projects.find(p=>p.id===source).pitch).toBe('0002');
  await open(page,'zh',s);
  const before=await saved(page);
  await launch(page,'scholar');
  const app=dialog(page);
  await expect(app.locator('.pitch-notebook')).toHaveCount(0);
  const patent=app.locator('.pa-patent');
  await expect(patent.locator('summary')).toContainText('检测午后逆光下机械臂抓取失误');
  await expect(patent.locator('summary')).not.toContainText('四点准摔');
  await patent.locator('summary').tap();
  await patent.locator('.pa-route[data-record="'+source+'"]').tap();
  const paper=app.locator('.pa-article[open]:not(.pa-patent)');
  await expect(paper.locator('summary')).toContainText('四点准摔');
  await paper.locator('.pa-route[data-service=openreview]').tap();
  await expect(app.locator('.pa-record[open] summary').first()).toContainText('四点准摔');
  await app.locator('.pa-tabs [data-id=private]').tap();
  const note=app.locator('.pa-group').filter({hasText:'四点准摔'}).first();
  if(!(await note.evaluate(n=>n.open))) await note.locator('summary').first().tap();
  await expect(note.locator('.pitch-notebook span')).toHaveText(['机械臂','午后逆光','慢动作分析']);
  expect(await app.evaluate(n=>n.scrollWidth<=n.clientWidth)).toBe(true);
  expect(await saved(page)).toEqual(before);
});

test('book a seminar from Scholar and answer the Slack follow-up without leaving this chapter',async({page})=>{
  await open(page,'zh');
  await launch(page,'scholar');
  const app=dialog(page);
  const book=app.locator('[data-kind="book"][data-id="seminar"]');
  const {week,day,slot}=await book.evaluate(el=>({...el.dataset}));
  await book.tap();
  await expect(app.locator('.pa-result')).toBeFocused();
  await expect(book).toHaveCount(0);
  const booked=await saved(page);
  expect(booked.journey.agenda.at(-1)).toMatchObject({id:'seminar',week:+week,day:+day,slot:+slot});
  expect(booked.player.stats.energy).toBe(target.player.stats.energy);
  await tap(page,'phone-back');
  await launch(page,'slack');
  const arc=storyAt(target,'slack'), option=arc.choices[1];
  const reply=app.locator('.pa-callback [data-id="'+option.id+'"]');
  await expect(reply).toContainText(option.label[1]);
  await reply.tap();
  await expect(reply).toHaveCount(0);
  await expect(app.locator('.j-feed-response')).toContainText(option.note[1]);
  await expect(page.locator('.j-feed-receipt')).toContainText(option.note[1]);
  await tap(page,'phone-back');
  await expect(page.locator('.j-feed')).not.toContainText(option.note[1]);
  const after=await saved(page);
  expect(after.journey.phone.followups).toMatchObject([{service:'slack',key:arc.key,id:option.id,pick:1}]);
  expect(after.journey.pages).toEqual(target.journey.pages);
  expect(after.journey.agenda).toEqual(booked.journey.agenda);
});

test('filter job postings, apply once and make the live faculty-search decision from LockedIn',async({page})=>{
  await open(page,'en');
  await launch(page,'linkedin');
  const app=dialog(page);
  const listing=appListings(target).find(a=>!a.gate.blocked && !a.sponsorBlocked);
  await app.locator('.pa-tabs [data-id="jobs"]').tap();
  const search=app.getByRole('searchbox');
  await search.fill('no matching employer anywhere');
  await expect(app.locator('.pa-zero')).toBeVisible();
  await expect(app.locator('.pa-listing:visible')).toHaveCount(0);
  await search.fill(listing.name.toUpperCase());
  await expect(app.locator('.pa-zero')).toBeHidden();
  const send=app.locator('[data-kind="apply"][data-id="'+listing.id+'"]');
  await send.tap();
  await expect(app.locator('.pa-result')).toContainText(listing.name);
  await expect(send).toHaveCount(0);
  const before=await saved(page);
  expect(before.player.stats.energy).toBe(target.player.stats.energy-efforts.standard.energy);
  expect(before.jobs.apps.at(-1)).toMatchObject({employerId:listing.id,stage:'submitted'});
  expect(before.journey.phone.applications).toMatchObject([{employer:listing.id}]);
  expect(before.journey.pages).toEqual(target.journey.pages);

  await app.locator('.pa-tabs [data-id="feed"]').tap();
  const {kind,token,options}=scene(target), choice=options[0].id;
  const live=app.locator('.pa-live [data-action="journey-app-choose"][data-id="'+choice+'"]');
  await expect(live).toHaveAttribute('data-turn',token);
  await live.tap();
  await expect(app).toHaveCount(0);
  const after=await saved(page);
  expect(after.journey.pages).toHaveLength(before.journey.pages.length+1);
  expect(after.journey.pages.findLast(p=>p.kind!=='campus')).toMatchObject({kind,choice});
  expect(after.journey.phone.applications).toEqual(before.journey.phone.applications);
});
test.describe('parallel job searches on the smallest phone',()=>{
  let plan,call,market,exit;
  test.beforeAll(()=>{
    plan=readUntil(newJourney(prepareRun(drawApplicant(12))),'searchPlan');
    call=readUntil(plan,'labCall');
    market=readUntil(call,'job');
    exit=readUntil(pick(market,'pd-research'),'pdSign');
  });
  const button=(page,id)=>page.locator('[data-action="journey-choose"][data-id="'+id+'"]');
  async function jobs(page) {
    await launch(page,'linkedin');
    const app=dialog(page);
    await app.locator('.pa-tabs [data-id="jobs"]').tap();
    return app;
  }
  async function fits(page) {
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThan(2);
    await expect(page.locator('body')).not.toContainText(/undefined|NaN/);
  }

  test('Scholar patent, funding term and in-story employer list survive reload',async({page})=>{
    await open(page,'zh',plan);
    await launch(page,'scholar');
    const patent=dialog(page).locator('.pa-patent');
    await patent.locator('summary').tap();
    await expect(patent).toContainText('授权');
    await fits(page);
    const source=plan.patent.project.id;
    await patent.locator('.pa-route[data-record="'+source+'"]').tap();
    const article=dialog(page).locator('.pa-article[open]:not(.pa-patent)');
    await expect(article.locator('summary')).toBeFocused();
    await article.locator('.pa-route[data-service=openreview]').tap();
    const reports=dialog(page).locator('.pa-record[open]');
    await expect(reports.locator('summary')).toBeFocused();
    await expect(reports.locator('.pa-attempt').first()).toBeVisible();
    await reports.locator('.pa-route[data-service=scholar][data-record="'+source+'"]').tap();
    await article.locator('.pa-route[data-record=patent]').tap();
    await expect(patent.locator('summary')).toBeFocused();
    expect((await saved(page)).journey.pages).toEqual(plan.journey.pages);
    await page.reload();
    await tap(page,'start');
    await button(page,'all').tap();
    await button(page,'pd-research').tap();
    await expect(page.locator('[data-scene=companyList]')).toBeVisible();
    await openFeed(page);
    const app=await jobs(page);
    await expect(app.locator('.pa-job')).toContainText('24 个月');
    await expect(app.locator('[data-kind=apply]')).toHaveCount(0);
    const choices=app.locator('.pa-live [data-action=journey-app-choose]');
    await expect(choices).toHaveCount(4);
    await choices.first().tap();
    await expect(app).toHaveCount(0);
    expect((await saved(page)).jobs.searches).toMatchObject([
      {term:24,employerId:'pd-research',stage:'interview'},{stage:'interview'}]);
    await fits(page);
  });

  test('a PI interview changes the tracker, then the job board closes at graduation',async({page})=>{
    await open(page,'en',call);
    const app=await jobs(page);
    await expect(app.locator('.pa-job')).toHaveCount(3);
    await expect(app.locator('.pa-tracker')).toContainText('Interview now');
    await expect(app.locator('.pa-live')).toContainText(scene(call).info.lead.label[0]);
    await app.locator('.pa-live [data-id=aim]').tap();
    await expect.poll(async()=>(await saved(page)).jobs.searches[0].stage).toBe('offer');
    await open(page,'en',market);
    const atGraduation=await jobs(page);
    await expect(atGraduation).not.toContainText('Recruiting opens');
    await expect(atGraduation.locator('.pa-listing')).toHaveCount(0);
    await expect(atGraduation.locator('.pa-job[data-job-state=offer]')).toHaveCount(market.jobs.market.length);
    await fits(page);
  });

  test('one letter extends two offers from the jobs tab, without losing either employer',async({page})=>{
    const dated=readUntil(newJourney(prepareRun(drawApplicant(1))),'startDate');
    const {info}=scene(dated);
    await open(page,'en',dated);
    const live=(await jobs(page)).locator('.pa-live');
    await expect(live).toContainText(info.others[0].orgName);
    for(const id of ['extend','keep','withdraw']) {
      await expect(live.locator('[data-id="'+id+'"]')).toContainText(info.orgName);
    }
    await fits(page);
    await live.locator('[data-id=extendAll]').tap();
    await expect(dialog(page)).toHaveCount(0);
    const after=await saved(page);
    expect(after.journey.pages.findLast(p=>p.kind!=='campus')).toMatchObject({kind:'startDate',choice:'extendAll'});
    for(const original of [info,...info.others]) {
      const current=[after.jobs.regional,...after.jobs.searches].find(a=>a?.employerId===original.employerId);
      expect(current.extended).toBe(true);
      expect(current.startBy).toBeGreaterThan(original.startBy);
    }
    await fits(page);
  });

  test('the short postdoc remembers the first contract and lets the player sign in industry',async({page})=>{
    await open(page,'zh',exit,false);
    await expect(page.locator('.j-prose')).toContainText('早八组会');
    await page.locator('.j-fold > summary').filter({hasText:'LockedIn'}).tap();
    await expect(page.locator('.j-search-history .pa-job[data-job-state=accepted]')).toContainText('24 个月');
    await fits(page);
    const employer=scene(exit).info.firm;
    await button(page,employer).tap();
    await expect.poll(async()=>(await saved(page)).jobs.taken.employerId).toBe(employer);
    const after=await saved(page);
    expect(after.jobs.postdoc.first.employerId).toBe('pd-research');
    expect(after.journey.pages.filter(p=>p.kind.startsWith('pd')).map(p=>p.kind)).toEqual(['pdProject','pdSign']);
  });
});

test('revise the right submission from OpenRegret and return to the same draft',async({page})=>{
  let state=firstPaper(3).paper.next;
  for(let n=0;n<12 && scene(state).kind!=='proof';n++) {
    const pickable=scene(state).options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail);
    state=pick(state,pickable.id,{paperWork:true});
  }
  const {kind,key,info,options}=scene(state);
  expect(kind).toBe('proof');
  expect(info.submissionHistory).toHaveLength(1);
  await open(page,'en',state);
  await launch(page,'openreview');
  const live=dialog(page).locator('.pa-live');
  await expect(live).toContainText('Draft for submission 2');
  await expect(live).toContainText(info.title);
  await expect(live.locator('[data-action=journey-app-choose]')).toHaveCount(3);
  const choice=options[1].id;
  await live.locator('[data-id="'+choice+'"]').tap();
  await expect(dialog(page)).toHaveCount(0);
  // Compare both routes at the next question, after any ensuing scenes.
  const skip=page.locator('[data-action=journey-skip]');
  if(await skip.count()) {
    await skip.tap();
    await expect(skip).toHaveCount(0);
  }
  const changed=await saved(page);
  expect(changed.journey.pages.findLast(p=>p.kind!=='campus')).toMatchObject({kind,key,choice,ref:info.id,value:2});
  expect(changed.projects).toEqual(pick(state,choice,{paperWork:true}).projects);
});

test('the timeline opens the chosen submission attempt and the actual exam day, without advancing',async({page})=>{
  let s=firstPaper(3).paper.next;
  for(let turn=0;turn<40 && !(s.month===19 && scene(s).kind==='submit');turn++) {
    const option=scene(s).options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail);
    s=pick(s,option.id,{paperWork:true});
  }
  expect(s.month).toBe(19);
  await open(page,'en',s,false);
  const before=await saved(page);
  await tap(page,'timeline');
  const sheet=page.locator('.d-sheet');
  for(const [kind,no] of [['sent',1],['again',2]]) {
    const link=sheet.locator(`[data-kind="${kind}"] .d-jump[data-attempt="${no}"]`).last();
    await link.tap();
    const paper=dialog(page).locator('.pa-record[open]');
    await expect(paper).toBeVisible();
    const focus=paper.locator(`.pa-attempt[data-attempt="${no}"]`);
    await expect(focus).toBeFocused();
    await expect(focus).toBeInViewport();
    await expect(focus).toContainText('Submission #'+no);
    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
  }
  const exam=sheet.locator('.d-next [data-kind=prelim] .d-jump');
  const day=await exam.getAttribute('data-day');
  await exam.tap();
  await expect(page.locator('.cal-mode [data-view=day]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.j-month h3')).toContainText(day);
  await expect(page.locator('.j-sheet-body')).toContainText('Prelim');
  await tap(page,'close');
  expect(await saved(page)).toEqual(before);
});
