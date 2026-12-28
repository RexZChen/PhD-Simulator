import test from 'node:test';
import assert from 'node:assert/strict';
import { setAppLanguage } from '../src/i18n/apply.js';
import { activeProject, createRun, entryText } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { clearTarget, createProject, createThesis, setTarget } from '../src/engine/paper.js';
import { eligible, openNext, templateById } from '../src/engine/events.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { nextMeetingTarget, recordDeadlineMeeting, submissionPromise } from '../src/engine/deadline-meeting.js';
import { openVenues } from '../src/engine/story.js';
import { validRun } from '../src/engine/save.js';

function meeting(month=18,topic='ml',venue='neuripsy') {
  let s=createRun(4242,{topic});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=dispatch(s,{type:'ENROLL',id:a.id});
  enterJourney(s);
  Object.assign(s,{month,week:0,stage:'event',event:'meet_deadline',eventQueue:[],
    eventReturn:'plan',requests:[],needsBegin:false});
  s.story.lastFriday=month;
  s.story.choices=[1];
  s.advisor.ambition=75;
  s.coursework=100;
  s.milestones.prelim='pass';
  s.player.stats.energy=95;
  s.player.stats.confidence=60;
  const p=createProject(s);
  Object.assign(p,{status:'Ready',progress:85,draft:91});
  setTarget(s,p,venue);
  s.rng=0;
  return s;
}

function answer(before,choice) {
  const page={kind:'event',key:before.event,choice,start:before.history.length};
  const s=dispatch(before,{type:'CHOICE',id:choice});
  const rng=s.rng;
  recordDeadlineMeeting(before,s,page);
  assert.equal(s.rng,rng);
  s.journey.pages.push(page);
  return {s,page,p:activeProject(s)};
}

test('the three answers reach the actual submission, through interruptions and reloads',()=>{
  const before=meeting();
  const id=before.activeProjectId;
  for(const [choice,month,venue] of [['sprint',20,'neuripsy'],['next',22,'aaaight'],['workshop',18,'workshop']]) {
    let s=choosePage(before,choice);
    const page=s.journey.pages.at(-1);
    assert.deepEqual([page.ref,page.value],[id,1]);
    assert.ok(validRun(s));
    s=JSON.parse(JSON.stringify(s));
    const paper=()=>s.projects.find(x=>x.id===id);
    for(let i=0;i<25 && !paper().submissionHistory.length && !s.ending;i++) {
      const m=journeyMoment(s);
      // Honour the agreement if an explicit venue or a holiday is offered.
      const option=m.options.find(x=>x.id===venue) || m.options.find(x=>x.id==='work') || m.options[0];
      s=choosePage(s,option.id);
    }
    const filed=paper().submissionHistory[0];
    assert.deepEqual([filed?.month,filed?.venueId],[month,venue],choice);
    assert.equal(s.counts.deadlinesMissed,0);
    assert.equal(submissionPromise(s,paper()),undefined);
    assert.ok(validRun(s));
  }
  assert.equal(activeProject(before).submissionHistory.length,0);
});

test('a successful delay skips even the original month, but only for the agreed attempt',()=>{
  const before=meeting();
  before.flags.secondCycle=true;
  const draft=activeProject(before);
  draft.submissionHistory.push({outcome:'Reject'});
  const copy=structuredClone(before);
  assert.equal(nextMeetingTarget(before).at,22);
  assert.deepEqual(before,copy,'preview must be pure');
  const {s,p,page}=answer(before,'next');
  assert.equal(page.value,2);
  assert.deepEqual([p.targetVenueId,p.targetMonth],['aaaight',22]);
  assert.match(entryText(s,s.history[page.note]),/AAAIght.*Jul 2031/);
  try {
    setAppLanguage('zh');
    assert.match(entryText(s,s.history[page.note]),/AAAIght.*2031 年 7 月/);
  } finally {setAppLanguage('en');}
  s.month=20;
  const other=createProject(s,{kind:'side'});
  assert.deepEqual(openVenues(s,p),[]);
  assert.ok(openVenues(s,other).some(v=>v.id==='neuripsy'));
  s.month=22;
  assert.ok(openVenues(s,p).some(v=>v.id==='aaaight'));
  p.submissionHistory.push({outcome:'Reject'});
  assert.equal(submissionPromise(s,p),undefined);
});

test('a refused postponement cannot overwrite an existing agreement or reuse an earlier success',()=>{
  const before=meeting();
  before.rng=4;
  const prior={kind:'event',key:'meet_deadline',choice:'sprint',ref:before.activeProjectId,value:1};
  before.journey.pages.push(prior);
  before.history.push({i18n:{ev:'meet_deadline',ch:'next',r:'success'}});
  const {s,p,page}=answer(before,'next');
  assert.equal(page.ref,undefined);
  assert.equal(page.value,undefined);
  assert.deepEqual([p.targetVenueId,p.targetMonth],['neuripsy',20]);
  assert.deepEqual(submissionPromise(s,p),prior);
  assert.match(entryText(s,s.history[page.note]),/NeurIPSy.*May 2030/);
});

test('a late sprint preserves this deadline and a workshop replaces only one submission',()=>{
  const before=meeting(20);
  before.week=3;
  const sprint=answer(before,'sprint');
  assert.deepEqual([sprint.p.targetMonth,sprint.p.targetVenueId],[20,'neuripsy']);
  const {s,p,page}=answer(before,'workshop');
  assert.equal(p.targetMonth,null);
  assert.equal(s.flags.workshopFirst,undefined);
  assert.equal(submissionPromise(s,p),page);
  p.wizardStep=1;
  assert.equal(submissionPromise(s,p),undefined);
  p.wizardStep=0;
  p.submissionHistory.push({outcome:'Reject'});
  assert.equal(submissionPromise(s,p),undefined);
});

test('routine replies respect the agreement but can reschedule a genuinely missed date',()=>{
  for(const choice of ['workshop','next']) {
    const {s,p}=answer(meeting(),choice);
    Object.assign(s,{event:'tenure_push',stage:'event',pushback:null});
    Object.assign(p,{status:'Drafting',draft:35});
    assert.equal(eligible(s,templateById.meet_plan_paper),false);
    const reply=dispatch(s,{type:'CHOICE',id:'commit'});
    assert.equal(activeProject(reply).targetMonth,p.targetMonth);
    if(choice==='next') {
      s.month=p.targetMonth+1;
      clearTarget(s,p);
      s.event='missed_deadline';
      assert.ok(activeProject(dispatch(s,{type:'CHOICE',id:'own'})).targetMonth>=s.month);
    }
  }
});

test('a pending v2.2 dissertation deadline is repaired only for one unambiguous paper',()=>{
  const before=meeting(61,'theory','stock');
  const paper=activeProject(before);
  Object.assign(paper,{targetVenue:null,targetVenueId:null,targetMonth:null,status:'Advisor Review'});
  const thesis=createThesis(before);
  setTarget(before,thesis,'stock');
  assert.equal(eligible(before,templateById.meet_deadline),false);
  for(const choice of ['sprint','next','workshop']) {
    const {s,page}=answer(before,choice);
    assert.equal(page.ref,paper.id);
    assert.equal(activeProject(s).targetVenueId,null);
    assert.equal(s.projects.find(x=>x.id===paper.id).targetMonth,
      {sprint:62,next:67,workshop:null}[choice]);
  }
  createProject(before,{kind:'side'});
  before.activeProjectId=thesis.id;
  const ambiguous=answer(before,'sprint');
  assert.equal(ambiguous.page.ref,undefined);
  assert.ok(ambiguous.s.projects.every(p=>!p.targetVenueId));
  before.eventQueue=['meet_deadline'];
  openNext(before);
  assert.equal(before.event,null,'a newly queued stale scene is dropped');
});

test('new meeting targets exclude the dissertation, while old replays and desktop still use their original actions',()=>{
  const s=meeting();
  createThesis(s);
  s.event='meet_plan_paper';
  Object.assign(activeProject(s),{progress:50,draft:20});
  assert.equal(eligible(s,templateById.meet_plan_paper),false);
  assert.equal(answer(s,'solid').p.targetMonth,null);
  for(const state of [{reconstructing:true},{active:false}]) {
    const legacy=structuredClone(s);
    Object.assign(legacy.journey,state);
    assert.equal(eligible(legacy,templateById.meet_plan_paper),true);
    assert.ok(Number.isInteger(answer(legacy,'solid').p.targetMonth));
  }
  const old=meeting();
  old.journey.reconstructing=true;
  const workshop=answer(old,'workshop');
  assert.equal(workshop.s.flags.workshopFirst,true);
  assert.equal(workshop.p.targetVenueId,'neuripsy');
  assert.equal(workshop.page.ref,undefined);
  assert.equal(workshop.page.note,undefined);
  assert.ok(openVenues(workshop.s,workshop.p).length);
});

test('no promise past funding or into a non-existent round',()=>{
  const theory=meeting(70,'theory','sodastream');
  assert.equal(nextMeetingTarget(theory),undefined);
  assert.deepEqual(journeyMoment(theory).options.map(o=>o.id),['sprint','workshop']);
  const ml=meeting(70,'ml','aaaight');
  const {v,at}=nextMeetingTarget(ml);
  assert.deepEqual([v.id,at],['tmlrgh',71]);
});
