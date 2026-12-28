import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { focusOptions } from '../src/engine/time.js';
import { templateById,choiceUnavailable } from '../src/engine/events.js';
import { enterJourney,journeyMoment,choosePage,leaveJourney,pendingTransition } from '../src/engine/journey.js';
import { currentBeat } from '../src/engine/epilogue.js';
import { validRun } from '../src/engine/save.js';
import { careerScene } from '../src/engine/careers.js';
import { canRefer } from '../src/data/placements.js';
import { pushbacks } from '../src/data/minigames.js';
import { talkSlots } from '../src/data/conference.js';
import { candidate } from './timeline-fixtures.js';

const first=scene=>scene.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || scene.options[0];
function reach(kind,seed=52,choices={}) {
  let s=enterJourney(prepareRun(drawApplicant(seed)),'story');
  for(let turn=0;turn<115 && s.phase!=='ending';turn++) {
    const m=journeyMoment(s);
    if(m.kind===kind || m.key===kind) return s;
    s=choosePage(s,choices[m.kind] || first(m).id);
  }
  assert.fail('Missing '+kind);
}

function restOnDesktop(s) {
  for(let step=0;step<50;step++) {
    if(s.stage==='report') return dispatch(s,{type:'DISMISS_REPORT'});
    if(s.stage==='plan') {
      const focus=focusOptions(s).find(f=>!f.disabled && ['rest','sleep'].includes(f.id));
      assert.ok(focus);
      s=dispatch(dispatch(s,{type:'PLAN',id:focus.id}),{type:'CONTINUE'});
      continue;
    }
    if(s.stage==='pushback') {
      const reply=pushbacks.find(p=>p.id===s.pushback.id).options[0];
      s=dispatch(s,{type:'PUSHBACK',id:reply.id});
      continue;
    }
    if(s.stage==='summons') {
      s=dispatch(s,{type:'SUMMONS',id:'late'});
      continue;
    }
    if(s.stage==='trip') {
      const trip=s.trip;
      if(trip.phase==='visa') s=dispatch(s,{type:'TRIP_VISA',id:trip.cleared?'fly':'normal'});
      else if(trip.day===trip.talkDay && !trip.talkDone)
        s=dispatch(s,{type:'TRIP_TALK',tally:{hits:3,hype:0,misses:talkSlots.length-3}});
      else if(trip.qa && !trip.qaDone) s=dispatch(s,{type:'TRIP_QA',id:'timeout'});
      else s=dispatch(s,{type:'TRIP_DAY',id:'sessions'});
      continue;
    }
    const choices=templateById[s.event].choices.filter(c=>!choiceUnavailable(s,c));
    const safe=choices.find(c=>!c.ending && !c.endingOnFail) || choices[0];
    s=dispatch(s,{type:'CHOICE',id:safe.id});
  }
  assert.fail('Missing monthly report');
}

test('switching to the desktop before booking cannot erase a six-month extension with the same PI',()=>{
  const s=reach('life_ongoing_hobby_return',39,{retention:'stay'});
  const agreement=s.journey.pages.find(p=>p.kind==='retention');
  assert.equal(agreement.ref,s.advisor.id);
  assert.equal(agreement.value,6);
  assert.equal(pendingTransition(s),false);
  const reader=choosePage(s,'join');
  assert.equal(reader.milestones.defenseMonth,66);
  leaveJourney(s);
  let desk=restOnDesktop(dispatch(s,{type:'CHOICE',id:'join'}));
  while(desk.month<54) desk=restOnDesktop(desk);
  assert.equal(desk.advisor.id,agreement.ref);
  const booked=dispatch(desk,{type:'SCHEDULE_DEFENSE'});
  assert.equal(booked.milestones.defenseMonth,reader.milestones.defenseMonth);
  assert.ok(validRun(enterJourney(booked)));
});

function deposit(s) {
  for(let i=0;s.stage==='plan' && i<3;i++) s=dispatch(s,{type:'DEPOSIT'});
  assert.equal(s.stage,'commencement');
  assert.ok(validRun(s));
  return s;
}

test('a regional job survives the negotiation deadline but not a missed start date on the desktop',()=>{
  let s=reach('deposit');
  const {employerId,deadlineMonth,startBy}=s.jobs.regional;
  assert.ok(s.month>deadlineMonth && s.month<startBy);
  assert.equal(pendingTransition(s),false);
  leaveJourney(s);
  while(s.month<startBy) s=restOnDesktop(s);
  assert.equal(s.jobs.regional.stage,'offer');
  const onTime=deposit(s);
  assert.ok(onTime.jobs.market.some(o=>o.employerId===employerId));
  const late=restOnDesktop(s);
  assert.equal(late.month,startBy+1);
  assert.equal(late.jobs.regional.stage,'expired');
  const desk=deposit(late);
  assert.ok(!desk.jobs.market.some(o=>o.employerId===employerId));
  assert.throws(()=>dispatch(desk,{type:'TAKE_OFFER',id:employerId}));
  const reader=enterJourney(JSON.parse(JSON.stringify(desk)));
  assert.ok(!journeyMoment(reader).options.some(o=>o.id===employerId));
  // An older bookmark may already be past the date without another monthly tick.
  const old=structuredClone(s);
  old.jobs.regional.startBy=old.month-1;
  assert.ok(validRun(old));
  assert.ok(!deposit(old).jobs.market.some(o=>o.employerId===employerId));
});

test('declining the offers protects the outside path until the follow-up choice has an ending',()=>{
  const jobs=reach('job');
  assert.equal(pendingTransition(jobs),false);
  assert.ok(jobs.jobs.market.some(o=>o.referred));
  const declined=choosePage(jobs,'elsewhere');
  assert.equal(journeyMoment(declined).kind,'otherLife');
  assert.ok(pendingTransition(declined));
  let s=choosePage(declined,'pivot');
  for(let i=0;i<12 && !s.jobs.nextLife;i++) {
    assert.ok(validRun(s));
    assert.ok(pendingTransition(JSON.parse(JSON.stringify(s))));
    s=choosePage(s,first(journeyMoment(s)).id);
  }
  assert.ok(s.jobs.nextLife);
  assert.equal(pendingTransition(s),false);
  leaveJourney(s);
  for(let i=0;i<12 && s.phase==='epilogue';i++)
    s=dispatch(s,{type:'EPILOGUE',id:currentBeat(s).choices[0].id});
  assert.equal(s.ending.id,'phd_pivot_'+s.jobs.nextLife);
  assert.equal(s.jobs.taken.kind,'outside');
  assert.ok(validRun(s));
});

test('a live faculty application stays in the reader until the search committee replies',()=>{
  let s=reach('target');
  s=choosePage(s,first(journeyMoment(s)).id);
  const stages=new Set();
  for(let turn=0;turn<12 && s.jobs.faculty.stage!=='offered';turn++) {
    stages.add(s.jobs.faculty.stage);
    assert.ok(pendingTransition(JSON.parse(JSON.stringify(s))));
    s=choosePage(s,first(journeyMoment(s)).id);
  }
  for(const stage of ['sent','zoom','campus']) assert.ok(stages.has(stage));
  assert.equal(s.jobs.faculty.stage,'offered');
  assert.equal(pendingTransition(s),false);
  assert.ok(validRun(s));
});

test('a legacy faculty search skips new region and referral promises but can show an actual offer',()=>{
  const old=candidate(18);
  old.month=52;
  old.advisor.connections=90;
  Object.assign(old.relationship,{trust:85,satisfaction:85});
  old.jobs.track='tenure_track';
  old.jobs.apps=[{id:'app-coalport_state-49',employerId:'coalport_state',month:49,stage:'offer',
    track:'tenure_track',deadlineMonth:53,name:'Coalport State',
    history:[{stage:'submitted',month:49},{stage:'offer',month:52}]}];
  assert.ok(!old.journey && validRun(old));
  let s=enterJourney(JSON.parse(JSON.stringify(old)));
  assert.ok(canRefer(s));
  for(const stage of ['submitted','rejected','ghosted','withdrawn']) {
    const other=structuredClone(s);
    other.jobs.apps[0].stage=stage;
    assert.equal(careerScene(other),undefined);
  }
  assert.equal(careerScene(s).kind,'clock');
  for(let turn=0;turn<10 && journeyMoment(s).kind!=='clock';turn++) {
    const m=journeyMoment(s);
    assert.ok(!['region','referral','target'].includes(m.kind));
    s=choosePage(s,first(m).id);
  }
  assert.equal(journeyMoment(s).kind,'clock');
  s=choosePage(s,'show');
  assert.equal(s.journey.pages.find(p=>p.kind==='clock').ref,'coalport_state');
  assert.equal(s.jobs.apps.length,1);
  assert.ok(!s.jobs.regional && !s.jobs.faculty && validRun(s));
});

test('a PI refusal stays open and declining the disputed job also works after a legacy calendar detour',()=>{
  const pending=reach('refusal',35);
  const {employerId,deadlineMonth,startBy}=pending.jobs.regional;
  assert.ok(pendingTransition(pending));
  assert.equal(choosePage(pending,'leave').jobs.regional.stage,'withdrawn');
  // Older saves allowed a switch while the reply to the PI was still pending.
  let s=JSON.parse(JSON.stringify(pending));
  leaveJourney(s);
  while(s.month<=deadlineMonth) s=restOnDesktop(s);
  assert.ok(s.month<startBy && validRun(s));
  s=enterJourney(s);
  for(let turn=0;turn<10 && journeyMoment(s).kind!=='refusal';turn++)
    s=choosePage(s,first(journeyMoment(s)).id);
  assert.equal(journeyMoment(s).kind,'refusal');
  assert.ok(pendingTransition(s));
  assert.equal(s.jobs.regional.stage,'offer');
  const closed=structuredClone(s);
  closed.jobs.regional.stage='withdrawn';
  assert.notEqual(journeyMoment(closed).kind,'refusal');
  s=choosePage(s,'leave');
  assert.equal(s.jobs.regional.stage,'withdrawn');
  for(let turn=0;turn<70 && s.phase!=='ending';turn++) {
    const m=journeyMoment(s);
    if(m.kind==='job') assert.ok(!m.options.some(o=>o.id===employerId));
    s=choosePage(s,first(m).id);
  }
  assert.equal(s.phase,'ending');
  assert.notEqual(s.jobs.taken?.employerId,employerId);
  assert.ok(validRun(s));
});
