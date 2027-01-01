import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { readUntil, pick } from './reader-helpers.js';
import { hearing } from '../src/data/agenda.js';
import { degreeEvents, degreeProgress, degreeSheet, degreeLine } from '../src/ui/degree-line.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const fresh=()=>newJourney(prepareRun(drawApplicant(1)));
const lab=readUntil(fresh(),'lab1');

test('five years at enrollment, one new segment at each September beyond that',()=>{
  assert.deepEqual(degreeEvents(fresh()),[]);
  for(let m=0;m<96;m++) {
    const s={...lab,month:m};
    const p=degreeProgress(s);
    assert.equal(p.year,Math.floor(m/12)+1);
    assert.equal(p.years,Math.max(p.year,5));
    const a=degreeProgress(s,{day:7,minute:480}),b=degreeProgress(s,{day:7,minute:900});
    assert.ok(0<=p.fraction && p.fraction<a.fraction && a.fraction<b.fraction && b.fraction<1);
    if(m%12===0 || m===59) {
      const line=degreeLine(s);
      assert.match(line,new RegExp('data-years="'+p.years+'" data-year="'+p.year+'"'));
      assert.equal((line.match(/class="d-plus"/g)||[]).length,2*(p.years-5));
    }
  }
  const dec=degreeProgress({...lab,week:4,month:3});
  assert.equal(dec.at,3+30/31);
  assert.equal(degreeProgress({...lab,week:4,month:17}).at,17+27/28);
  assert.equal(degreeProgress({...lab,week:4,month:41}).at,41+28/29);
});

test('one real prelim on the horizon, not an unbooked proposal or a guessed defense',()=>{
  const s=structuredClone(lab);
  const old=structuredClone(s);
  const prep=degreeEvents(s).filter(e=>e.planned);
  assert.equal(prep.length,1);
  assert.equal(prep[0].kind,'prelim');
  assert.equal(prep[0].day,hearing(s,prep[0].month).day);
  assert.deepEqual(old,s);
  const next=pick(s,'check',{cinema:true});
  assert.ok(degreeProgress(next).at>degreeProgress(s).at);
  const live=structuredClone(next);
  degreeLine(next);
  degreeSheet(next);
  assert.deepEqual(live,next);
  s.milestones.prelim='pass';
  s.milestones.proposalMonth=35;
  assert.ok(!degreeEvents(s).some(e=>e.kind==='proposal'));
});

test('a submitted manuscript, a rejection, a resubmission and a sealed result have separate identities',()=>{
  const s=structuredClone(lab);
  s.month=9;
  const project={kind:'main',id:88,title:'A < B',status:'Accepted',submissionHistory:[
    {month:2,venue:'A',outcome:'Desk Reject',decided:3},
    {month:7,venue:'B',outcome:'Accept',decided:9}]};
  s.projects=[project];
  s.story.mail={letters:[{id:88,attempt:2}]};
  const get=()=>degreeEvents(s).filter(e=>e.no).map(e=>[e.kind,e.month,e.attempt]);
  assert.deepEqual(get(),[['sent',2,1],['reject',3,1],['again',7,2]]);
  const line=degreeLine(s), sheet=degreeSheet(s);
  assert.ok(!line.includes('data-kind="win"') && !sheet.includes('data-kind="win"'));
  project.submissionHistory[1].outcome='Reject';
  project.status='Rejected';
  assert.equal(degreeLine(s),line);
  assert.equal(degreeSheet(s),sheet);
  project.submissionHistory[1].outcome='Accept';
  project.status='Accepted';
  s.story.mail.open=true;
  assert.deepEqual(get().at(-1),['win',9,2]);
  assert.match(line,/data-receipt="again\.7\.01\.2"/);
  assert.match(degreeLine(s),/data-receipt="win\.9\.01\.2"/);
  assert.match(degreeSheet(s),/A &lt; B/);
});

test('a lab target is not a submission and moving it removes the old marker',()=>{
  const s=structuredClone(lab);
  const p={kind:'main',id:200,title:'Draft',status:'Idea',targetMonth:2,targetVenue:'Campus Workshop',submissionHistory:[]};
  s.projects=[p];
  assert.deepEqual(degreeEvents(s).filter(e=>e.no).map(e=>[e.kind,e.month,e.planned]),[['target',2,true]]);
  p.targetMonth=4;
  assert.deepEqual(degreeEvents(s).filter(e=>e.no).map(e=>e.month),[4]);
  p.targetMonth=null;
  assert.ok(!degreeEvents(s).some(e=>e.no));
});

test('the ballot is part of the defense, retakes are distinct, and the same events localize without replay',()=>{
  const s=structuredClone(lab);
  Object.assign(s.milestones,{prelim:'pass',proposal:'pass',defense:'pass'});
  s.month=62;
  s.journey.pages.push(
    {kind:'exam',key:'prelim',value:1,month:20,ref:'retake'},
    {kind:'exam',key:'prelim',value:2,month:22,ref:'pass'},
    {kind:'exam',key:'proposal',value:1,month:38,ref:'pass'},
    {kind:'exam',key:'defense',value:1,month:62,ref:'waiting'},
    {kind:'corridor',month:62,ref:'pass'});
  s.thesis={defendedMonth:62,dueMonth:64};
  assert.deepEqual(degreeEvents(s).filter(e=>e.result).map(e=>[e.kind,e.result]),
    [['prelim','retake'],['prelim','pass'],['proposal','pass'],['defense','pass']]);
  assert.ok(degreeEvents(s).some(e=>e.kind==='deposit' && e.planned));
  const before=structuredClone(s);
  try {
    setAppLanguage('zh');
    assert.match(degreeSheet(s),/博六/);
    assert.match(degreeLine(s),/答辩/);
    setAppLanguage('en');
    assert.match(degreeSheet(s),/Year 6/);
    assert.match(degreeLine(s),/Defense/);
    assert.deepEqual(before,s);
  } finally {setAppLanguage('en');}
});

test('returning from desktop restores booked exam history without inventing a vote',()=>{
  const s=structuredClone(lab);
  Object.assign(s.milestones,{prelim:'pass',prelimMonth:20,proposal:'pass',proposalMonth:44,scope:{month:42},defenseMonth:61});
  s.month=46;
  const exams=()=>degreeEvents(s).filter(e=>e.result || e.planned).map(e=>[e.kind,e.month,e.result]);
  assert.deepEqual(exams(),[['prelim',20,'pass'],['proposal',42,'pass'],['defense',61,undefined]]);
  s.journey.pages.push({kind:'exam',key:'prelim',month:20,value:1,ref:'conditional'});
  assert.deepEqual(exams()[0],['prelim',20,'conditional']);
  delete s.milestones.scope;
  assert.equal(exams()[1][1],44);
  s.milestones.proposal='conditional';
  assert.equal(exams().length,1);
});

test('a conditional prelim and a proposal that needs another talk have different labels',()=>{
  const s=structuredClone(lab);
  s.month=39;
  s.journey.pages.push({kind:'exam',key:'prelim',month:20,value:1,ref:'conditional'},
    {kind:'exam',key:'proposal',month:38,value:1,ref:'conditional'});
  try {
    setAppLanguage('zh');
    assert.match(degreeSheet(s),/有条件通过/);
    assert.match(degreeSheet(s),/修改后重讲/);
    setAppLanguage('en');
    assert.match(degreeSheet(s),/Conditional pass/);
    assert.match(degreeSheet(s),/Revise and re-present/);
  } finally {setAppLanguage('en');}
});

test('an earlier flag in the same submission month no longer promises a future date',()=>{
  const s=structuredClone(lab);
  s.projects=[{kind:'main',id:33,title:'A',status:'Drafting',targetMonth:0,targetVenueId:'chill',submissionHistory:[]}];
  const flag=()=>degreeEvents(s).find(e=>e.no);
  assert.equal(flag().kind,'deadline');
  assert.equal(flag().day,12);
  Object.assign(s,{week:3,dayIndex:1});
  assert.equal(flag().kind,'target');
  assert.equal(flag().day,null);
  assert.equal(flag().month,0);
});

test('filled receipts survive an adjacent planned submission and a legacy acceptance uses the decision month',()=>{
  const s=structuredClone(lab);
  s.month=11;
  s.projects=[
    {kind:'main',id:4,status:'Submitted',timeline:{decision:12},submissionHistory:[{month:10,venue:'A'}]},
    {kind:'main',id:6,status:'Drafting',targetMonth:11,targetVenue:'B',submissionHistory:[]},
    {kind:'main',id:7,status:'Accepted',timeline:{decision:8},submissionHistory:[{month:4,venue:'C',outcome:'Accept'}]},
  ];
  s.journey.pages.push({kind:'labLoop',month:5,decisions:[{id:7,attempt:1}]});
  assert.equal(degreeEvents(s).find(e=>e.kind==='win').month,8);
  assert.match(degreeLine(s),/data-kind="sent"[^>]*Submitted #01/);
  assert.match(degreeLine(s),/data-kind="target"[^>]*data-future/);
});
