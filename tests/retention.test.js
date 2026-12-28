import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, drawApplicant } from '../src/engine/state.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { createThesis } from '../src/engine/paper.js';
import { retentionScene, playRetention, retentionSettled, retentionDelay } from '../src/engine/retention.js';
import { retentionView } from '../src/ui/retention-scenes.js';
import { signatureScene } from '../src/engine/promises.js';
import { availableWriters } from '../src/engine/letters.js';
import { past } from '../src/data/degree.js';
import { validRun } from '../src/engine/save.js';

function candidate(role='reader') {
  let s=createRun(3,{background:'masters',topic:'ml'});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=enterJourney(dispatch(s,{type:'ENROLL',id:a.id}));
  Object.assign(s,{month:38,stage:'plan',event:null,eventQueue:[],scheduled:[],requests:[]});
  Object.assign(s.milestones,{prelim:'pass',proposal:'pass',proposalMonth:35});
  s.program={...s.program,difficulty:68,structure:'project'};
  Object.assign(s.advisor,{archetype:'warlord',ambition:90,caring:22,management:70,toxicity:80,funding:90});
  Object.assign(s.relationship,{trust:80,satisfaction:74,dependency:80});
  s.counts.accepted=6; // The school requires five, this PI requires six.
  if(role) s.journey.pages.push({kind:'committee',choice:role,month:24,ref:s.committee[0]});
  s.rng=1;
  return s;
}

function choose(state,choice) {
  const s=structuredClone(state);
  const p={kind:'retention',choice,month:s.month};
  playRetention(s,p);
  s.journey.pages.push(p);
  assert.equal(retentionScene(s),undefined);
  assert.equal(signatureScene(s),undefined);
  return s;
}

function book(s) {
  s.month=54;
  s.milestones.plannedDefense=57;
  createThesis(s).status='Ready';
  return dispatch(s,{type:'SCHEDULE_DEFENSE'});
}

test('retention is a stable, one-time request from a funded PI after the program minimum',()=>{
  const s=candidate();
  const old=structuredClone(s);
  const m=retentionScene(s);
  assert.equal(m.kind,'retention');
  assert.equal(m.info.need,6);
  assert.equal(retentionView(s,m).art,'office');
  assert.deepEqual(retentionScene(s),m);
  assert.deepEqual(s,old);
  for(const block of [
    x=>x.month=35, x=>x.month=56, x=>x.milestones.proposal='conditional',
    x=>x.counts.accepted=5, x=>x.advisor.funding=35, x=>x.advisor.caring=95,
    x=>x.flags.fundingGap=true, x=>x.pendingRelocation={moveMonth:39},
    x=>x.leaveWeeks=1, x=>x.raLost={until:47}, x=>x.milestones.defenseMonth=54,
    x=>x.journey.pages.push({kind:'signature'}), leaveJourney,
  ]) {
    const x=structuredClone(s);
    block(x);
    assert.equal(retentionScene(x),undefined,String(block));
  }
  s.month=54;
  assert.equal(retentionScene(s).kind,'retention');
});

test('a bookmark from before the new cohort still uses its four-paper minimum',()=>{
  const s=candidate();
  delete s.degreeEdition;
  s.counts.accepted=3;
  assert.equal(retentionScene(s),undefined);
  s.counts.accepted=4;
  assert.equal(retentionScene(s).info.need,4);
});

test('the same PI cannot demand both an extra term and another signature',()=>{
  const s=candidate();
  assert.equal(signatureScene(s).kind,'signature');
  const held=choose(s,'stay');
  assert.equal(retentionDelay(held),6);
  const booked=book(held);
  assert.equal(booked.milestones.plannedDefense,57);
  assert.equal(booked.milestones.defenseMonth,63);
  assert.equal(booked.event,null);
  held.advisor={...held.advisor,id:'new-supervisor'};
  assert.equal(retentionSettled(held),false);
  assert.equal(retentionDelay(held),0);
  assert.equal(signatureScene(held).kind,'signature');
  const classic=choose(s,'stay');
  leaveJourney(classic);
  assert.equal(retentionDelay(classic),6);
  const stillHeld=book(classic);
  assert.equal(stillHeld.event,null);
  assert.equal(stillHeld.milestones.defenseMonth,booked.milestones.defenseMonth);
});

test('a budget argument belongs to the PI whose grant the student helped win',()=>{
  const s=candidate();
  s.advisor.funding=59;
  const grant={kind:'fund',choice:'help',ref:s.advisor.id,result:'won'};
  s.journey.pages.push(grant);
  assert.match(retentionView(s,retentionScene(s)).body,/grant you helped win/);
  grant.ref='former-pi';
  assert.equal(retentionScene(s),undefined);
  grant.ref=s.advisor.id;
  grant.choice='apply';
  assert.equal(retentionScene(s),undefined);
});

test('written handover terms reduce a real delay, a former PI’s private mail does not',()=>{
  const s=candidate(null);
  assert.equal(book(choose(s,'handover')).milestones.defenseMonth,60);
  s.journey.pages.push({kind:'minutes',choice:'mail',ref:'old',result:'confirmed'});
  assert.equal(retentionScene(s).info.signed,false);
  s.journey.pages.at(-1).ref=s.advisor.id;
  assert.equal(book(choose(s,'handover')).milestones.defenseMonth,58);
  s.journey.pages.at(-1).choice='copy';
  assert.equal(book(choose(s,'handover')).milestones.defenseMonth,58);
});

test('the same vote changes with the committee relationship and leaves filed letters intact',()=>{
  const first=candidate('reader');
  const advisorId=first.advisor.id;
  first.letters={asked:[{kind:'advisor',advisorId,id:'w-advisor-'+advisorId,status:'yes',quality:92}],closed:true};
  first.jobs.apps=[{stage:'offer',employerId:'test',letters:{quality:92}}];
  const yes=choose(first,'chair');
  assert.equal(past(yes,'retention').result,'changed');
  assert.equal(yes.flags.independentChair,first.committee[0]);
  assert.equal(yes.advisor.id,advisorId);
  assert.equal(yes.flags.withheldBy,advisorId);
  assert.deepEqual(yes.letters,first.letters);
  assert.deepEqual(yes.jobs.apps,first.jobs.apps);
  assert.equal(yes.milestones.defenseMonth,null);
  assert.equal(yes.milestones.plannedDefense,57);
  assert.equal(book(yes).milestones.defenseMonth,57);
  const no=choose(candidate('star'),'chair');
  assert.equal(past(no,'retention').result,'declined');
  assert.equal(no.flags.independentChair,undefined);
  assert.equal(no.flags.withheldBy,advisorId);
  assert.ok(!availableWriters(no).some(w=>w.advisorId===advisorId));
  assert.equal(book(no).milestones.defenseMonth,63);
});

test('a known collaborator on the committee can help even on a bookmark without a committee choice',()=>{
  const s=candidate(null);
  s.contacts=[{name:s.committee[2].slice(6),kind:'prof',status:'active',regard:75,done:1}];
  const chair=retentionScene(s).info.chair;
  assert.equal(chair.tie,'ally');
  assert.equal(choose(s,'chair').flags.independentChair,s.committee[2]);
  s.committee=[];
  assert.ok(!retentionScene(s).options.some(o=>o.id==='chair'));
  assert.throws(()=>playRetention(s,{choice:'chair'}));
});

const priorities={course:'office',joint:'paper',portfolio:'peer',package:'delay',rupture:'file',
  mediation:'release',fund:'apply',direction:'academic',referral:'call',successor:'campus',
  departure:'visitor',key:'open',signature:'record',region:'canada',minutes:'copy',committee:'reader'};
function read(s,stop) {
  for(let i=0;i<130 && s.phase!=='ending';i++) {
    const m=journeyMoment(s);
    if(m.kind===stop) return s;
    const o=m.options.find(o=>o.id===(m.key==='job_market'?'postdoc':priorities[m.kind])) ||
      m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,o.id);
  }
  return s;
}

test('one live bookmark yields three dates and the delayed student loses the postdoc offer',()=>{
  const before=read(enterJourney(prepareRun(drawApplicant(3))),'retention');
  assert.equal(journeyMoment(before).kind,'retention');
  for(const [choice,date] of [['chair',57],['handover',58],['stay',63]]) {
    const next=choosePage(before,choice);
    assert.ok(validRun(next));
    const s=read(next);
    assert.equal(s.thesis?.defendedMonth,date);
    assert.equal(past(s,'signature'),undefined);
    assert.equal(s.jobs.regional?.kind,'postdoc');
    assert.equal(s.thesis.depositMonth>s.jobs.regional.startBy,choice==='stay');
    assert.equal(s.jobs.regional?.stage,choice==='stay'?'expired':'offer');
  }
});
