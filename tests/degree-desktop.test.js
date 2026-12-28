import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { requirement } from '../src/data/degree.js';
import { createProject, createThesis } from '../src/engine/paper.js';
import { dispatch } from '../src/engine/game.js';
import { defensePetition, defensePaperGap } from '../src/engine/thesis.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { enterStory, storyDispatch } from '../src/engine/story.js';
import { writeSlot, readSlot } from '../src/engine/save.js';
import { milestoneDialog } from '../src/ui/scenes.js';
import { managerNextStep, readinessWidget } from '../src/ui/apps/manager.js';
import { portalApp } from '../src/ui/apps/portal.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function file(month=64, accepted=4) {
  const s=candidate();
  Object.assign(s,{month,week:0,coursework:75,projects:[],requests:[],crunch:null,grad:{settled:true,targetYear:5,targetMonth:57}});
  Object.assign(s.milestones,{proposalMonth:36,plannedDefense:57,defenseMonth:null});
  Object.assign(s.relationship,{dependency:5,trust:90,satisfaction:90});
  Object.assign(s.advisor,{ambition:80,caring:75});
  Object.assign(s.player.stats,{health:94,hope:86,energy:85});
  s.program={...s.program,difficulty:68,structure:'exam'};
  Object.assign(s.counts,{accepted,collabPapers:8});
  Object.assign(createProject(s,{kind:'prior'}),{prior:true,status:'Accepted'});
  for(let i=0;i<accepted;i++) createProject(s).status='Accepted';
  createThesis(s).status='Ready';
  return s;
}
const schedule=s=>dispatch(s,{type:'SCHEDULE_DEFENSE'});
function atHearing(s){
  const draft=structuredClone(s);
  Object.assign(draft,{stage:'report',report:{monthsCovered:1},month:s.milestones.defenseMonth,week:0,event:null,eventQueue:[]});
  return dispatch(draft,{type:'DISMISS_REPORT'});
}
const answer=(s,id)=>dispatch(s,{type:'MILESTONE',id});

function reload(s) {
  const values = new Map(), storage = { getItem:k=>values.get(k), setItem:(k,v)=>values.set(k,v) };
  assert.equal(writeSlot(storage,1,s),null);
  const loaded=readSlot(storage,1);
  assert.ok(loaded);
  return loaded;
}

test('the same lead-paper minimum holds on switching, even with prior papers, collaborations and an advisor signature',()=>{
  const s=enterJourney(file(63));
  s.flags.defenseCleared=true;
  s.relationship.dependency=95;
  assert.equal(s.degreeEdition,21);
  assert.equal(defensePaperGap(s),1);
  leaveJourney(s);
  for(const copy of [s,reload(s)]) {
    assert.equal(defensePaperGap(copy),1);
    assert.throws(()=>schedule(copy),/1 more accepted lead paper/);
    assert.match(managerNextStep(copy).cta,/data-action="start-project"/);
    const draft=dispatch(copy,{type:'START_PROJECT'});
    assert.doesNotMatch(managerNextStep(draft)?.cta||'',/data-id="thesis"/);
    assert.match(managerNextStep(draft).cta,/data-action="(plan|continue)"/);
    draft.projects.at(-1).status='Ready';
    draft.activeProjectId='thesis';
    assert.match(managerNextStep(draft).cta,/data-action="select-project"/);
    draft.activeProjectId=draft.projects.at(-1).id;
    assert.match(managerNextStep(draft).cta,/openregret/);
  }
  assert.equal(s.milestones.defenseMonth,null);
});

test('both the school and the lab can require six, but a seventh is optional and visitors still defend at home',()=>{
  const s=file(55,5);
  assert.equal(requirement(s,'defense').desired,6);
  assert.ok(schedule(s).milestones.defenseMonth);
  s.program.difficulty=80;
  assert.throws(()=>schedule(s),/accepted lead paper/);
  s.program.difficulty=68;
  s.advisor.ambition=90;
  assert.throws(()=>schedule(s),/accepted lead paper/);
  s.counts.accepted++;
  createProject(s).status='Accepted';
  assert.equal(requirement(s,'defense').desired,7);
  s.pendingRelocation={moveMonth:56};
  assert.throws(()=>schedule(s),/new registrar/);
  s.pendingRelocation.visitor=true;
  const hearing=atHearing(schedule(s));
  assert.equal(defensePetition(hearing),undefined);
  assert.throws(()=>answer(hearing,'extend'),/approach/);
  assert.equal(answer(hearing,'honest').minigame,'viva');
});

test('a late reservation shows the shortfall, then offers the identical bilingual petition without an exam',()=>{
  const s=file();
  const booking=schedule(s);
  const heard=atHearing(booking);
  assert.equal(heard.month,66);
  assert.match(managerNextStep(s).cta,/schedule-defense/);
  assert.match(managerNextStep(s).detail,/1 more accepted lead paper/);
  const before=structuredClone(heard);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      assert.match(portalApp(s),lang==='en'?/School minimum 5, lab minimum 5/:/学院要求 5 篇，课题组要求 5 篇/);
      assert.match(readinessWidget(booking),/4\/5/);
      assert.match(readinessWidget(booking),lang==='en'?/extra paper is optional/:/不影响答辩资格/);
      const html=milestoneDialog(heard,'skip-live-exam');
      assert.match(html,lang==='en'?/4-month extension/:/延期 4 个月/);
      assert.match(html,/data-id="master"/);
      assert.doesNotMatch(html,/data-id="balanced"|skip-live-exam|undefined|NaN/);
    }
  } finally { setAppLanguage('en'); }
  assert.deepEqual(heard,before);
  const extended=answer(reload(heard),'extend');
  assert.equal(extended.month,67);
  assert.equal(extended.milestones.defenseMonth,70);
  assert.equal(extended.milestones.defenseAttempts,0);
  assert.equal(extended.milestones.defensePetitionUsed,true);
  const exit=answer(heard,'master');
  assert.equal(exit.ending.id,'master');
  assert.ok(exit.ending.pairs);
});

test('a changed requirement after booking triggers one shared extension, including switches before month 69',()=>{
  const booked=schedule(file(54,5));
  booked.advisor.ambition=90;
  const heard=atHearing(booked);
  assert.equal(heard.month,60);
  const desk=reload(answer(heard,'extend'));
  const reader=choosePage(enterJourney(structuredClone(heard)),'extend');
  assert.equal(reader.milestones.defenseMonth,65);
  assert.equal(desk.milestones.defenseMonth,65);
  const afterDesk=journeyMoment(enterJourney(atHearing(desk)));
  assert.equal(afterDesk.kind,'petition');
  assert.deepEqual(afterDesk.options.map(o=>o.id),['master']);
  leaveJourney(reader);
  const afterReader=atHearing(reload(reader));
  assert.deepEqual(defensePetition(afterReader).options.map(o=>o.id),['master']);
  assert.throws(()=>answer(afterReader,'extend'));
  assert.equal(answer(afterReader,'master').ending.id,'master');
  // Another acceptance closes the gap and restores the actual exam.
  afterReader.counts.accepted++;
  createProject(afterReader).status='Accepted';
  assert.equal(answer(afterReader,'balanced').minigame,'viva');
});

test('skipping the room or resuming a stale viva cannot bypass the publication audit or the credit limit',()=>{
  const heard=atHearing(schedule(file()));
  const fast=storyDispatch(enterStory(heard),{type:'STORY',id:'exam',value:'balanced'});
  assert.equal(fast.milestones.defenseMonth,70);
  assert.equal(fast.milestones.defenseAttempts,0);
  const late=atHearing(fast);
  late.coursework=54;
  late.milestones.defenseAttempts=1;
  assert.deepEqual(defensePetition(late).options.map(o=>o.id),['fail']);
  assert.throws(()=>answer(late,'master'));
  assert.equal(answer(late,'fail').ending.id,'fail');
  Object.assign(late,{stage:'minigame',minigame:'viva',viva:{kind:'defense',strategy:'bold'}});
  const result=dispatch(reload(late),{type:'VIVA',tally:{land:6,composure:99}});
  assert.equal(result.ending.id,'fail');
  assert.equal(result.milestones.defenseAttempts,1);
  assert.equal(result.viva,null);
  assert.ok(!result.thesis && !result.achievements.includes('doctor'));
});

test('a signed defense leads to deposit even after a later change, and unmarked saves retain the original desktop contract',()=>{
  const viva=answer(atHearing(schedule(file(63,5))),'honest');
  viva.rng=7;
  const signed=reload(dispatch(viva,{type:'VIVA',tally:{land:6,composure:99}}));
  signed.advisor.ambition=90;
  assert.equal(signed.milestones.defense,'pass');
  assert.equal(defensePaperGap(signed),0);
  assert.equal(defensePetition(signed),undefined);
  assert.match(managerNextStep(signed).cta,/data-action="revise"/);
  const legacy=file(56,0);
  delete legacy.degreeEdition;
  const loaded=reload(legacy);
  assert.equal(loaded.degreeEdition,undefined);
  assert.equal(defensePaperGap(loaded),0);
  assert.equal(answer(atHearing(schedule(loaded)),'bold').minigame,'viva');
  assert.equal(defensePaperGap(enterJourney(loaded)),3);
});
