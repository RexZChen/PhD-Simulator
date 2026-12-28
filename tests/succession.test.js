import test from 'node:test';
import assert from 'node:assert/strict';
import { appointment } from '../src/data/appointments.js';
import { readings } from '../src/data/degree.js';
import {
  createRun, activeLabmates, activePeers, chatBody, entryText, lastName,
} from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { playSuccession, successionScene } from '../src/engine/succession.js';
import { playTerm } from '../src/engine/terms.js';
import { createProject } from '../src/engine/paper.js';
import {
  advisorPing, generateRequests, monthlyMeetings, newAdvisor, onSabbatical, updateAdvisorMode,
} from '../src/engine/advisor.js';
import { transferSupportActive, processRelocation } from '../src/engine/relocation.js';
import { handoverSupportActive } from '../src/engine/supervision.js';
import { availableWriters } from '../src/engine/letters.js';
import { archivedMessage } from '../src/engine/slack.js';
import { validRun, emptyMeta } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { journeyScreen } from '../src/ui/journey.js';
import { chapterView, consequence } from '../src/ui/chapter.js';

// Fix the campus, first advisor and roster so unrelated admissions changes
// cannot change which supervision scenario this test exercises.
function student(month=14,stage='mid_career') {
  let s=createRun(4242);
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=enterJourney(dispatch(s,{type:'ENROLL',id:a.id}));
  s.month=month;
  s.mutators=[];
  s.player.profile.international=false;
  s.player.profile.household='solo';
  s.stage='plan';
  s.event=null;
  s.eventQueue=[];
  s.advisor.stage=stage;
  createProject(s);
  chooseAppointment(s,p=>!p.change && !p.sabbatical);
  return s;
}

function chooseAppointment(s,test) {
  for(let seed=1;seed<50000;seed++) {
    s.seed=seed;
    const plan=appointment(s);
    if(test(plan)) return plan;
  }
  assert.fail('No matching appointment');
}

function mark(s,kind,choice,key=kind) {
  const page={kind,choice,key,phase:s.phase,month:s.month,again:false,before:readings(s),
    start:s.history.length,auto:0};
  if(kind==='course') playTerm(s,page);
  else if(kind==='fund') page.result='won';
  else if(kind==='term') page.value=0;
  else playSuccession(s,page);
  page.end=page.direct=s.history.length;
  s.journey.pages.push(page);
  assert.ok(validRun(s));
  return page;
}

const ids=m=>m.options.map(o=>o.id);
function answer(s,choice) {
  const before=structuredClone(s);
  const m=successionScene(s);
  assert.ok(m && ids(m).includes(choice),choice);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const view=chapterView(s,m);
      assert.ok(view.title && view.body && view.art);
      for(const id of ids(m)) assert.ok(view.labels[id],id);
      assert.doesNotMatch(JSON.stringify(view),/undefined|NaN|\{\w+\}/);
    }
  } finally { setAppLanguage('en'); }
  assert.deepEqual(s,before);
  const page=mark(s,m.kind,choice,m.key);
  assert.ok(consequence(s,page));
  return page;
}

function requestRelease(s) {
  Object.assign(s.relationship,{trust:12,satisfaction:16,conflict:55});
  assert.equal(successionScene(s).kind,'rupture');
  answer(s,'file');
  assert.equal(successionScene(s).kind,'mediation');
  answer(s,'release');
  assert.equal(successionScene(s).kind,'successor');
}

test('a fellowship and a single bad week do not provide a way to reroll advisors',()=>{
  const s=student(8);
  mark(s,'fund','apply');
  s.relationship.trust=18;
  s.relationship.satisfaction=9;
  assert.equal(successionScene(s),undefined);
  mark(s,'term','reading');
  s.month=11;
  assert.equal(successionScene(s),undefined);
  s.month=12;
  assert.equal(successionScene(s).kind,'rupture');
  const id=s.advisor.id;
  s.advisor.toxicity=24;
  answer(s,'file');
  assert.equal(s.advisor.id,id);
  assert.equal(answer(s,'terms').result,'settled');
  assert.equal(successionScene(s),undefined);
  assert.equal(s.advisor.id,id);
});

test('same-school reassignment uses the actual professor or classmate. Outside conferences cannot replace them',()=>{
  for(const choice of ['class','office','pair']) {
    const s=student(2);
    const course=mark(s,'course',choice);
    const prior=s.advisor.id, old=s.labmates.map(m=>m.id);
    s.month=16;
    requestRelease(s);
    const opts=successionScene(s);
    if(choice==='class') {
      assert.deepEqual(ids(opts),['rotation','teach']);
      answer(s,'rotation');
    } else {
      const c=s.contacts.find(c=>c.id===course.ref);
      assert.equal(c.schoolId,s.program.id);
      assert.equal(opts.info.lead.by,c.name);
      answer(s,'intro');
      assert.equal(s.advisor.id,c.labId);
      assert.ok(s.relationship.trust>40);
      if(choice==='office') assert.equal(c.status,'advisor');
      if(choice==='pair') assert.ok(activeLabmates(s).some(m=>m.name===c.name));
    }
    assert.notEqual(s.advisor.id,prior);
    assert.equal(s.formerAdvisors.at(-1).id,prior);
    assert.ok(activeLabmates(s).length>=2);
    assert.ok(activeLabmates(s).every(m=>!old.includes(m.id)));
    assert.ok(!s.committee.includes('Prof. '+s.advisor.name));
    assert.deepEqual(availableWriters(s).filter(w=>w.kind==='advisor').map(w=>w.advisorId),[s.advisor.id]);
  }
});

test('a senior student has an institutional lifeline even without an introduction',()=>{
  const s=student(42);
  s.milestones.prelim='pass';
  s.milestones.proposal='pass';
  s.probation={since:41,until:45,acceptedAt:0};
  const original=structuredClone(s.milestones);
  requestRelease(s);
  assert.ok(ids(successionScene(s)).includes('chair'));
  answer(s,'chair');
  assert.ok(s.flags.committeeBacking);
  assert.deepEqual(s.milestones,original);
  assert.equal(successionScene(s),undefined);
});

test('a funded retirement handover keeps the group together with a real three-month guarantee',()=>{
  const s=student(45,'late');
  chooseAppointment(s,p=>p.change==='retired' && !p.sabbatical);
  const old=s.advisor.id,team=structuredClone(activeLabmates(s));
  answer(s,'handover');
  assert.notEqual(s.advisor.id,old);
  assert.equal(s.formerAdvisors.at(-1).retiredMonth,45);
  assert.equal(s.supervision.advisorId,s.advisor.id);
  assert.equal(s.supervision.mentor.id,old);
  assert.deepEqual(activeLabmates(s),team);
  assert.equal(successionScene(s),undefined);
  for(let i=0;i<5;i++) {
    s.month=45+i;
    assert.equal(handoverSupportActive(s),i>0&&i<4);
  }
});

test('an emeritus reader remains distinct from the primary supervisor and their letter',()=>{
  const s=student(45,'late');
  chooseAppointment(s,p=>p.change==='retired' && !p.sabbatical);
  Object.assign(s.relationship,{trust:90,satisfaction:90});
  s.rng=1;
  const old=s.advisor.id;
  answer(s,'reader');
  const transfer=answer(s,'chair');
  assert.equal(s.supervision.kind,'coadvised');
  const writers=availableWriters(s).filter(w=>w.kind==='advisor');
  assert.deepEqual(writers.map(w=>w.advisorId),[s.advisor.id,old]);
  assert.match(consequence(s,transfer),/former advisor/);
});

test('sabbatical removes meetings, prompts at the wrong hour and expires on the calendar',()=>{
  const s=student(12);
  s.mutators=['sabbatical'];
  answer(s,'reader');
  const before=s.chatMessages.length;
  assert.ok(onSabbatical(s));
  assert.equal(s.flags.remoteAdvisor,true);
  for(let i=0;i<5;i++) {
    generateRequests(s,4,{});
    advisorPing(s);
    const month=monthlyMeetings(s,{});
    assert.equal(month.held,0);
    assert.equal(month.meetingTemplate,null);
  }
  assert.equal(s.chatMessages.length,before);
  s.month+=2;
  assert.equal(successionScene(s).kind,'timezone');
  answer(s,'forward');
  assert.match(chatBody(s,s.chatMessages.at(-1)),/ten minutes/);
  assert.equal(successionScene(s),undefined);
  s.month=18;
  updateAdvisorMode(s);
  assert.equal(onSabbatical(s),false);
  assert.ok(!s.flags.remoteAdvisor);
  assert.ok(!successionScene(s));
});

test('a tenure vote is stable on redraw. A denial gives twelve months, then a different supervisor',()=>{
  const s=student(35,'pre_tenure');
  s.mutators=['tenure'];
  chooseAppointment(s,p=>p.change==='tenure' && p.exitsAcademia);
  s.advisor.prestige=45;
  s.rng=1;
  const old=s.advisor.id;
  assert.equal(successionScene(s).info.outcome,'denied');
  const before=structuredClone(s);
  const html=panel=>journeyScreen(s,{screen:'game',readerPanel:panel},emptyMeta(),[]);
  assert.equal(journeyMoment(s).key,'tenure');
  assert.match(html(),/Tenure denied/);
  assert.doesNotMatch(html('journal'),/undefined|NaN|\{\w+\}/);
  assert.deepEqual(s,before);
  const booked=choosePage(s,'contact');
  assert.equal(booked.advisorTenure.outcome,'denied');
  assert.equal(booked.advisorTenure.response,'contact');
  assert.equal(booked.advisorTenure.departureMonth,47);
  answer(s,'contact');
  s.month=46;
  assert.equal(successionScene(s),undefined);
  s.month=47;
  answer(s,'lastRead');
  assert.equal(successionScene(s).info.lead.kind,'reader');
  answer(s,'intro');
  assert.notEqual(s.advisor.id,old);
  assert.equal(s.advisorTenure,undefined);
  assert.equal(s.flags.tenureDenied,undefined);
  assert.equal(s.advisorTenureHistory.length,1);
  assert.equal(s.advisorTenureHistory[0].advisorId,old);
  assert.equal(s.advisorTenureHistory[0].status,'resolved');
  assert.equal(successionScene(s),undefined);
});

test('tenure granted, or a switch before a denial expires, cannot trigger an old notice for a new PI',()=>{
  for(const outcome of ['granted','denied']) {
    const s=student(34,'pre_tenure');
    s.mutators=['tenure'];
    chooseAppointment(s,p=>p.change==='tenure');
    s.advisor.prestige=55;
    s.rng=outcome==='granted'?7:1;
    assert.equal(successionScene(s).info.outcome,outcome);
    answer(s,outcome==='granted'?'rest':'paper');
    if(outcome==='denied') newAdvisor(s,'reassigned');
    else assert.equal(s.advisor.stage,'mid_career');
    s.month=47;
    assert.equal(successionScene(s),undefined);
  }
});

test('the rare loss leaves no live message or recommendation from a deceased advisor',()=>{
  const s=student(45);
  chooseAppointment(s,p=>p.change==='deceased' && !p.sabbatical);
  const old=s.advisor;
  const message=s.chatMessages.find(m=>m.channel==='advisor' && m.sender===old.name);
  answer(s,'lab');
  answer(s,'chair');
  assert.equal(s.formerAdvisors.at(-1).reason,'deceased');
  assert.ok(archivedMessage(s,message));
  assert.ok(!availableWriters(s).some(w=>w.advisorId===old.id));
  const recent=s.journey.pages.at(-1);
  assert.match(entryText(s,s.history[recent.note]),new RegExp(lastName(s.advisor.name)));
});

test('a portable fellowship pays for an independent move only when supervision fails',()=>{
  const s=student(20);
  mark(s,'fund','apply');
  assert.equal(successionScene(s),undefined);
  requestRelease(s);
  const campus=s.program.id,old=s.advisor.id;
  const formerPeers=activePeers(s).map(p=>p.id),formerLab=activeLabmates(s).map(p=>p.id);
  const net=s.player.stats.money-(s.debt||0);
  answer(s,'campus');
  assert.ok(s.pendingRelocation.independent);
  assert.ok(!processRelocation(s));
  assert.equal(s.player.stats.money-(s.debt||0),net-1600);
  s.month++;
  assert.equal(processRelocation(s),true);
  assert.notEqual(s.program.id,campus);
  assert.notEqual(s.advisor.id,old);
  assert.ok(transferSupportActive(s));
  assert.ok(activeLabmates(s).length>=2 && activeLabmates(s).every(p=>!formerLab.includes(p.id)));
  assert.ok(activePeers(s).length && activePeers(s).every(p=>!formerPeers.includes(p.id)));
  assert.equal(s.flags.movedWithAdvisor,undefined);
  assert.equal(successionScene(s),undefined);
  assert.ok(validRun(s));
});

test('a Canadian invitation supports transfer, a visiting appointment with home defense, or a local successor',()=>{
  const origin=student(45);
  chooseAppointment(origin,p=>p.change==='move' && p.abroad && !p.admissionsClosed && p.willing<.15);
  const school=origin.program,advisor=origin.advisor;
  for(const choice of ['follow','visitor','stay']) {
    const s=structuredClone(origin);
    const m=successionScene(s);
    assert.deepEqual(ids(m),['follow','stay','visitor']);
    assert.equal(m.info.quote.cost,2600);
    answer(s,choice);
    if(choice==='stay') {
      answer(s,'chair');
      assert.equal(s.program.id,school.id);
      assert.notEqual(s.advisor.id,advisor.id);
      assert.ok(!s.flags.remoteAdvisor);
      continue;
    }
    s.month++;
    processRelocation(s);
    assert.equal(s.program.country,'CA');
    assert.equal(s.advisor.id,advisor.id);
    assert.equal(s.advisor.schoolId,s.program.id);
    assert.equal(s.flags.movedWithAdvisor,true);
    assert.ok(transferSupportActive(s));
    if(choice==='visitor') {
      assert.equal(s.program.name,school.name);
      assert.equal(s.program.visiting.homeId,school.id);
      assert.equal(s.program.structure,school.structure);
      s.month=54;
      s.milestones.defenseMonth=56;
      assert.equal(successionScene(s).key,'return');
      answer(s,'book');
      assert.equal(s.program.visiting.flight,'direct');
      assert.equal(successionScene(s),undefined);
    } else {
      assert.equal(s.program.name,m.info.quote.schoolName);
      assert.equal(s.program.visiting,undefined);
    }
  }
});

test('an advisor’s invitation does not outrank a school with no transfer seats',()=>{
  const s=student(31);
  chooseAppointment(s,p=>p.change==='move' && p.month<=30 && p.admissionsClosed && p.willing<.3);
  const unavailable=successionScene(s);
  assert.ok(unavailable.info.invited);
  assert.deepEqual(ids(unavailable),['stay','minutes']);
  answer(s,'minutes');
  assert.equal(successionScene(s).kind,'successor');
});

test('a fellowship move cannot send a student back to the departing PI’s new campus',()=>{
  const s=student(31);
  mark(s,'fund','apply');
  chooseAppointment(s,p=>p.change==='move' && p.month<=30 && !p.abroad);
  const destination=successionScene(s).info.quote.schoolId;
  answer(s,'stay');
  const quoted=successionScene(s).info.quote.schoolId;
  assert.notEqual(quoted,destination);
  answer(s,'campus');
  assert.equal(s.pendingRelocation.schoolId,quoted);
  s.month++;
  processRelocation(s);
  assert.equal(s.program.id,quoted);
});
