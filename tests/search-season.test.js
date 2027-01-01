import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney,pendingTransition } from '../src/engine/journey.js';
import { generateOffers,startEpilogue,offerView } from '../src/engine/epilogue.js';
import { employers } from '../src/engine/market.js';
import { endingCopy } from '../src/ui/ending-copy.js';
import { validRun } from '../src/engine/save.js';
import { searchLanes,timelyOffers } from '../src/data/placements.js';
import { postdocLeads } from '../src/engine/postdoc-search.js';
import { returnOdds } from '../src/engine/postdoc-career.js';
import { patentCredit } from '../src/data/patent-credit.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { choiceCue } from '../src/ui/choice-cues.js';
import { phonePage } from '../src/ui/phone.js';
import { chapterView,historyTitle } from '../src/ui/chapter.js';
import { rewind } from '../src/ui/rewind.js';
import { pick,readUntil,scene } from './reader-helpers.js';

const fresh=seed=>newJourney(prepareRun(drawApplicant(seed)));
const serialized=s=>{
  const copy=JSON.parse(JSON.stringify(s));
  assert.ok(validRun(copy));
  return copy;
};
const view=s=>{
  const before=structuredClone(s);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const m=scene(s), v=chapterView(s,m);
    assert.ok(v.title && v.body && historyTitle(s,m));
    for(const o of m.options) assert.ok(v.labels[o.id],m.kind+' / '+o.id);
    assert.doesNotMatch(JSON.stringify(v),/undefined|NaN/);
    const html=phonePage(s,{phoneFocus:'linkedin',phoneTab:'jobs'});
    assert.doesNotMatch(html,/undefined|NaN/);
    if(s.stage==='plan') assert.ok(html.includes('journey-app-choose'),m.kind);
  }
  setAppLanguage('en');
  assert.deepEqual(s,before);
};
await loadLanguage('zh');
const first=readUntil(fresh(12),'searchPlan');

test('priority is separate from application scope, and every live opening is bilingual',()=>{
  view(first);
  assert.deepEqual(searchLanes(pick(first,'focus')),['faculty']);
  assert.deepEqual(searchLanes(pick(first,'postdoc')),['faculty','postdoc']);
  assert.deepEqual(searchLanes(pick(first,'industry')),['faculty','industry']);
  const list=pick(first,'all');
  assert.deepEqual(searchLanes(list),['faculty','postdoc','industry']);
  assert.equal(scene(list).kind,'labList');
  view(list);
  assert.equal(scene(list).info.leads.length,3);
  assert.equal(new Set(scene(list).info.leads.map(l=>l.org)).size,3);
  const firms=pick(list,'pd-research');
  assert.equal(scene(firms).kind,'companyList');
  assert.equal(pendingTransition(firms),true);
  assert.doesNotMatch(phonePage(firms,{phoneFocus:'linkedin',phoneTab:'jobs'}),/data-kind="apply"/);
  view(firms);
  const calls=readUntil(firms,'labCall');
  assert.equal(calls.jobs.searches.length,2);
  assert.ok(calls.jobs.searches.every(a=>a.stage==='interview'));
  assert.ok(calls.jobs.faculty);
  view(calls);
  const withdrawn=pick(calls,'withdraw');
  assert.equal(withdrawn.jobs.searches[0].stage,'withdrawn');
  assert.equal(withdrawn.jobs.searches[1].stage,'interview');
  view(readUntil(withdrawn,'companyCall'));
  const redo=readUntil(withdrawn,'labList');
  assert.equal(scene(redo).info.retry.stage,'withdrawn');
  assert.ok(scene(redo).options.every(o=>o.id!=='pd-research'));
  assert.ok(redo.jobs.searches.some(a=>a.track!=='postdoc' && a.stage!=='interview'));
  assert.equal(readUntil(pick(redo,'skip'),'job').jobs.searches.filter(a=>a.track==='postdoc').length,1);
});

test('PI interview rewards accepted papers and proposal experience even without a grant',()=>{
  const ready=pick(first,'postdoc');
  const fit=s=>postdocLeads(s)[0].answers[0].odds;
  ready.counts.accepted=1;
  ready.funding={records:[],helped:0};
  const base=fit(ready);
  ready.counts.accepted=5;
  assert.ok(fit(ready)>base);
  const published=fit(ready);
  ready.funding.helped=1;
  assert.ok(fit(ready)>published);
  assert.equal(choiceCue(ready,scene(ready)).id,'pd-research');
  const call=readUntil(pick(ready,'pd-research'),'labCall');
  assert.equal(choiceCue(call,scene(call)).id,'aim');
  const offered=pick(call,'aim');
  assert.equal(offered.jobs.searches[0].stage,'offer');
  assert.ok(timelyOffers(offered).some(o=>o.term===24));
});

test('a TT vote, funded postdoc and industry offer coexist through deposit, reload and rewind',()=>{
  const s=serialized(readUntil(fresh(25),'job'));
  view(s);
  const roles=scene(s).options.filter(o=>o.detail).map(o=>o.detail.kind);
  assert.deepEqual(roles,['tenure_track','postdoc','industry_research']);
  for(const opt of scene(s).options.filter(o=>o.detail)){
    const after=serialized(pick(s,opt.id));
    assert.equal(after.jobs.chosen,opt.detail.kind);
    assert.equal(after.jobs.taken.employerId,opt.id);
    assert.equal(after.jobs.taken.salary,opt.detail.salary);
  }
  const end=readUntil(s,'end');
  const g=rewind(end,0,s.journey.pages.length);
  let frame;
  do frame=g.next(); while(!frame.done);
  assert.equal(scene(frame.value).kind,'job');
  assert.deepEqual(frame.value.jobs.searches,s.jobs.searches);
});

test('a missed faculty shortlist still leaves another funded lab to interview with',()=>{
  const no=readUntil(fresh(1),'shortlist',{searchPlan:'focus'});
  assert.ok(scene(no).options.some(o=>o.id==='labs'));
  const next=pick(no,'labs');
  assert.equal(scene(next).kind,'labList');
  const interview=readUntil(next,'labCall');
  assert.equal(interview.jobs.faculty.stage,'passed');
  const call=scene(interview);
  assert.equal(call.info.lead.id,'pd-research');
  const clean=serialized(interview);
  clean.jobs.searches[0].employerId='other';
  assert.equal(validRun(clean),false);
});
test('a postdoc takes exactly two decisions and keeps both career options open',()=>{
  const market=readUntil(first,'job');
  const slot=scene(market).options.find(o=>o.detail?.kind==='postdoc');
  assert.equal(market.patent?.stage,'granted');
  assert.equal(slot.detail.term,24);
  const position=readUntil(pick(market,slot.id),'pdProject');
  view(position);
  assert.equal(pendingTransition(position),true);
  const before=position.counts.accepted;
  const choice=serialized(readUntil(pick(position,'publish'),'pdSign'));
  assert.equal(scene(choice).info.when,2);
  assert.equal(choice.counts.accepted,before);
  assert.ok(scene(choice).info.papers>before);
  view(choice);
  assert.match(chapterView(choice,scene(choice)).body,/8 a\.m\. meeting/);
  for(const [project,callback] of [['team',/Figure 3/],['demo',/lifetime support/]]) {
    const exit=readUntil(pick(position,project),'pdSign');
    assert.match(chapterView(exit,scene(exit)).body,callback);
  }
  const fewer=structuredClone(choice);
  fewer.counts.accepted=1;
  assert.ok(returnOdds(choice,'faculty')>returnOdds(fewer,'faculty'));
  const pending=structuredClone(choice);
  pending.patent.stage='responded';
  const unavailable=structuredClone(choice);
  unavailable.patent.stage='abandoned';
  assert.ok(returnOdds(choice,'industry')>returnOdds(pending,'industry'));
  assert.ok(returnOdds(pending,'industry')>returnOdds(unavailable,'industry'));
  assert.equal(patentCredit(unavailable),0);
  const results=scene(choice).info.offers;
  assert.equal(results.length,2);
  for(const a of results) {
    const end=serialized(readUntil(pick(choice,a.employerId),'end'));
    assert.equal(end.ending.id,'phd_'+a.kind);
    assert.deepEqual(end.journey.pages.map(p=>p.kind).filter(k=>k.startsWith('pd')),['pdProject','pdSign']);
    assert.equal(end.jobs.postdoc.first.employerId,slot.id);
    assert.equal(end.jobs.taken.employerId,a.employerId);
    assert.ok(endingCopy(end).text.includes(end.jobs.postdoc.first.name));
    assert.ok(endingCopy(end).text.includes(a.name));
    const broken=structuredClone(end);
    broken.jobs.postdoc.months=12;
    assert.equal(validRun(broken),false);
    const forged=structuredClone(end);
    forged.jobs.postdoc.offers[0].employerId='other';
    assert.equal(validRun(forged),false);
    assert.equal(end.epilogue.done.filter(b=>b.id==='career_postdoc').length,1);
    const replay=rewind(end,0,choice.journey.pages.length);
    let r;
    do r=replay.next();while(!r.done);
    assert.deepEqual(scene(r.value).info.offers,results);
  }
});

test('one and three year contracts use their own end dates and each expires at most once',()=>{
  const market=readUntil(first,'job');
  for(const term of [12,36]) {
    const alternate=structuredClone(market);
    const job=alternate.jobs.market.find(o=>o.kind==='postdoc');
    job.term=term;
    const project=readUntil(pick(alternate,job.employerId),'pdProject');
    assert.equal(scene(project).info.when,1);
    const next=readUntil(pick(project,'demo'),'pdSign');
    assert.equal(scene(next).info.when,term/12);
    const done=readUntil(next,'end');
    assert.equal(done.jobs.postdoc.months,term);
    assert.equal(done.epilogue.done.find(d=>d.id==='career_postdoc').year,term/12);
  }
});
test('choosing to apply after booking the defense still opens all three search lanes',()=>{
  const late=serialized(readUntil(fresh(19),'searchPlan',{direction:'academic',job_market:'later',job_market_late:'faculty'}));
  assert.ok(late.milestones.defenseMonth!=null);
  const job=serialized(readUntil(pick(late,'all'),'job'));
  assert.ok(['passed','offered'].includes(job.jobs.faculty.stage));
  assert.ok(job.jobs.searches.some(a=>a.track==='postdoc' && a.stage==='offer'));
  assert.ok(job.jobs.searches.some(a=>a.track!=='postdoc' && a.stage!=='interview'));
  assert.doesNotMatch(phonePage(job,{phoneFocus:'linkedin',phoneTab:'jobs'}),/Recruiting opens|Jobs for you/);
});

test('a fifth earned offer is still selectable and a board postdoc has a contract without a region',()=>{
  const s=fresh(25);
  const school=employers.filter(e=>e.track==='tenure_track').slice(0,4);
  const abroad=employers.find(e=>e.id==='pd_abroad');
  assert.equal(school.length,4);
  s.jobs.apps=[...school,abroad].map(e=>({employerId:e.id,track:e.track,stage:'offer'}));
  const result=generateOffers(s,{});
  assert.equal(result.length,5);
  assert.equal(result[4].employerId,'pd_abroad');
  for(const [employerId,term] of Object.entries({pd_same_lab:24,pd_industry:24,pd_abroad:24,pd_fellowship:36})) {
    const offer={kind:'postdoc',employerId};
    assert.equal(offerView(s,offer).term,term);
    assert.equal(offer.term,undefined);
  }
  startEpilogue(s,abroad.id);
  assert.equal(s.jobs.taken.employerId,abroad.id);
  assert.equal(s.jobs.taken.term,24);
});

test('a fellowship and helping a PI with a grant get distinct application cues',()=>{
  const list=pick(first,'postdoc');
  list.funding={records:[{kind:'fellowship'}],helped:0};
  list.journey.pages=list.journey.pages.filter(p=>p.kind!=='fund');
  assert.match(chapterView(list,scene(list)).body,/funding you won/);
  assert.deepEqual(postdocLeads(list)[0].answers[0].cue,['You won funding','你拿到过资助']);
  list.funding.helped=1;
  assert.match(chapterView(list,scene(list)).body,/helped write/);
});
test('passing a start date expires only that offer and leaves the new employer on the contract',()=>{
  const job=serialized(readUntil(fresh(29),'job',{direction:'academic',job_market:'faculty',searchPlan:'all',startDate:'keep'}));
  const rows=job.jobs.searches,expired=rows.filter(a=>a.stage==='expired');
  assert.equal(expired.length,2);
  assert.ok(expired.every(a=>a.resolved>a.startBy && !job.jobs.market.some(o=>o.employerId===a.employerId)));
  assert.equal(rows.filter(a=>a.stage==='offer').length,2);
  const old=structuredClone(job);
  old.jobs.searches[0].resolved=old.jobs.searches[0].startBy;
  assert.equal(validRun(old),false);
  const contract=pick(job,job.jobs.market.find(o=>o.kind==='postdoc').employerId);
  assert.ok(!expired.some(a=>a.employerId===contract.jobs.taken.employerId));
});
test('remaining open to careers does not default to skipping recruitment, and a promised postdoc survives',()=>{
  const question=readUntil(fresh(1),'job_market',{direction:'open'});
  const m=scene(question);
  assert.equal(m.options.at(-1).id,'blank');
  assert.ok(m.options.some(o=>o.id==='later'));
  const skip=pick(question,'blank');
  assert.ok(skip.jobs.noSearch);
  assert.ok(!skip.scheduled.some(e=>e.id==='job_market_late'));
  skip.flags.postdocOffered=true;
  const offers=generateOffers(skip,{});
  assert.deepEqual(offers.map(a=>a.employerId),['pd_same_lab']);
  assert.equal(offerView(skip,offers[0]).term,24);
});
