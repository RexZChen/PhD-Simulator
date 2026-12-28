import test from 'node:test';
import assert from 'node:assert/strict';
import { past, requirement } from '../src/data/degree.js';
import { createRun, drawApplicant, entryText } from '../src/engine/state.js';
import { dispatch, prepareRun } from '../src/engine/game.js';
import { createProject, createThesis, processPapers } from '../src/engine/paper.js';
import { storyBeat } from '../src/engine/story.js';
import { promiseScene, signatureScene, playPromise } from '../src/engine/promises.js';
import { requirementScene } from '../src/engine/terms.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';

function candidate(month=54) {
  let s=createRun(842,{background:'masters',topic:'ml'});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=enterJourney(dispatch(s,{type:'ENROLL',id:a.id}));
  Object.assign(s,{month,stage:'plan',event:null,eventQueue:[],scheduled:[],requests:[],projects:[]});
  Object.assign(s.milestones,{prelim:'pass',proposal:'pass',proposalMonth:36,plannedDefense:57});
  s.story.choices=[0,0,0,0,0];
  s.grad={settled:true,targetYear:5,targetMonth:57};
  s.program={...s.program,difficulty:68,structure:'project'};
  s.advisor.ambition=90;
  s.relationship.dependency=12;
  s.counts.accepted=5;
  s.counts.collabPapers=8;
  for(let i=0;i<5;i++) createProject(s).status='Accepted';
  return s;
}

const schedule=s=>dispatch(s,{type:'SCHEDULE_DEFENSE'});

test('the program minimum is binding in the reader, even with an approved draft and an agreed target',()=>{
  const s=candidate();
  const paper=createProject(s);
  Object.assign(paper,{status:'Submitted',timeline:{decision:60}});
  createThesis(s).status='Ready';
  s.relationship.dependency=90;
  assert.notEqual(storyBeat(s)?.id,'schedule-defense');
  assert.equal(signatureScene(s),undefined);
  assert.throws(()=>schedule(s),/1 more accepted lead paper/);
  assert.equal(s.milestones.defenseMonth,null);
  assert.equal(s.milestones.plannedDefense,57);
  const legacy=structuredClone(s);
  leaveJourney(legacy);
  legacy.relationship.dependency=10;
  assert.throws(()=>schedule(legacy),/1 more accepted lead paper/);
  delete legacy.degreeEdition; // Pre-2.1 desktop saves still use their original agreement.
  legacy.counts.accepted=3;
  assert.ok(schedule(legacy).milestones.defenseMonth);
  paper.status='Accepted';
  s.counts.accepted++;
  assert.equal(requirement(s,'defense').desired,7);
  assert.equal(storyBeat(s).id,'schedule-defense');
  assert.equal(signatureScene(s).kind,'signature');
  s.flags.defenseCleared=true;
  assert.equal(schedule(s).milestones.defenseMonth,57);
  s.month=60;
  assert.equal(schedule(s).milestones.defenseMonth,62);
  assert.equal(s.milestones.plannedDefense,57);
});

test('minutes quote the actual program minimum even when the student has already exceeded it',()=>{
  const s=candidate(40);
  s.counts.accepted=7;
  s.counts.taSemesters=0;
  assert.equal(promiseScene(s).info.need,6);
  const page={kind:'minutes',choice:'copy'};
  playPromise(s,page);
  assert.equal(page.value,6);
});

test('the old registrar cannot book during a permanent transfer, but visitors still defend at home',()=>{
  const s=candidate(49);
  Object.assign(s.program,{difficulty:65,structure:'exam'});
  s.advisor.ambition=74;
  assert.equal(requirement(s,'defense').need,5);
  s.relationship.dependency=90;
  s.pendingRelocation={moveMonth:50};
  assert.notEqual(storyBeat(s)?.id,'start-thesis');
  createThesis(s).status='Ready';
  assert.notEqual(storyBeat(s)?.id,'schedule-defense');
  assert.equal(signatureScene(s),undefined);
  assert.throws(()=>schedule(s),/new registrar/);
  s.pendingRelocation.visitor=true;
  assert.equal(storyBeat(s).id,'schedule-defense');
  assert.equal(signatureScene(s).kind,'signature');
  s.flags.defenseCleared=true;
  assert.equal(schedule(s).milestones.defenseMonth,57);
});

test('reserve the main-project slot until enough manuscripts exist, then finish a draft while waiting',()=>{
  const s=candidate(46);
  const prior=createProject(s,{kind:'prior'});
  Object.assign(prior,{prior:true,status:'Accepted',draft:100,progress:100});
  Object.assign(createProject(s),{status:'Abandoned',draft:92,progress:95});
  assert.equal(storyBeat(s).id,'start-project');
  const paper=createProject(s);
  Object.assign(paper,{status:'Drafting',draft:56,progress:70});
  assert.equal(storyBeat(s).id,'start-thesis');
  createThesis(s).status='Ready';
  assert.equal(storyBeat(s).project.id,paper.id);
  assert.equal(storyBeat(s).id,'select-project');
  assert.equal(s.counts.accepted,5);
  assert.equal(storyBeat(candidate(54)).id,'start-thesis');
});

test('the last funding year has a real petition even without the missing acceptance',()=>{
  const s=candidate(63);
  createThesis(s).status='Ready';
  Object.assign(s.relationship,{trust:90,satisfaction:90});
  s.coursework=80;
  assert.notEqual(storyBeat(s)?.id,'schedule-defense');
  s.month=64;
  assert.equal(storyBeat(s).id,'schedule-defense');
  assert.equal(signatureScene(s),undefined);
  const hearing=schedule(s);
  hearing.month=hearing.milestones.defenseMonth;
  assert.equal(hearing.month,66);
  hearing.milestoneKind='defense';
  const petition=requirementScene(hearing);
  assert.equal(petition.kind,'petition');
  assert.deepEqual(petition.options.map(o=>o.id),['extend','master']);
  assert.equal(petition.info.months,4);
  assert.equal(hearing.counts.accepted,5);
});

const prefer={course:'office',joint:'paper',portfolio:'peer',package:'delay',rupture:'file',
  mediation:'release',fund:'apply',direction:'academic',referral:'call',successor:'campus',
  departure:'visitor',key:'open',signature:'record',region:'canada',minutes:'copy'};

function readUntil(seed,stop) {
  let s=enterJourney(prepareRun(drawApplicant(seed)));
  for(let i=0;i<140 && s.phase!=='ending';i++) {
    const m=journeyMoment(s);
    if(stop(s,m)) return s;
    const answer=m.options.find(o=>o.id===prefer[m.kind]) ||
      m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,answer.id);
    assert.ok(validRun(s),`unreadable bookmark in seed ${seed} after ${m.kind}`);
  }
  assert.fail('Stop not reached for seed '+seed);
}

// Start with an actual file, reviewers and signed minutes before recruitment.
// Isolate the same final paper from the unrelated job-market random stream.
const underReview=p=>['Rebuttal','Submitted'].includes(p.status) && p.reviewers?.length;
for(const seed of [4,7]) test('only an acceptance releases the room request, seed '+seed,()=>{
  const before=readUntil(seed,s=>past(s,'minutes') && s.counts.accepted===requirement(s,'defense').need-1 &&
    s.projects.some(underReview));
  assert.equal(past(before,'minutes').value,requirement(before,'defense').need);
  for(const decision of [54,60]) {
    const s=structuredClone(before);
    const paper=s.projects.find(underReview);
    s.projects=s.projects.filter(p=>p===paper || p.status==='Accepted');
    Object.assign(s,{month:54,week:0,stage:'plan',event:null,requests:[],rng:7});
    Object.assign(paper,{status:'Submitted',afterRebuttal:true,phaseOneDone:true});
    Object.assign(paper.timeline,{decision,conference:decision+4});
    s.milestones.plannedDefense=57;
    s.relationship.dependency=80;
    createThesis(s).status='Ready';
    for(;s.month<decision;s.month++) {
      processPapers(s);
      assert.equal(signatureScene(s),undefined);
      assert.notEqual(storyBeat(s)?.id,'schedule-defense');
      assert.throws(()=>schedule(s),/accepted lead paper/);
      assert.equal(s.milestones.plannedDefense,57);
    }
    processPapers(s);
    assert.equal(paper.status,'Accepted');
    assert.equal(storyBeat(s).id,'schedule-defense');
    assert.equal(signatureScene(s).info.file,'record');
    const p={kind:'signature',choice:'record'};
    playPromise(s,p);
    s.journey.pages.push(p);
    assert.equal(schedule(s).milestones.defenseMonth,decision===54?57:62);
  }
});

test('after transfer the old minutes remain intact and the active receipt explains the new minimum',()=>{
  const s=readUntil(25,s=>s.relocationHistory?.some(r=>r.status==='completed'));
  assert.equal(past(s,'minutes').value,6);
  assert.equal(requirement(s,'defense').need,5);
  const note=s.history[s.journey.pages.at(-1).aside];
  assert.match(entryText(s,note),/5 accepted lead papers.*6/);
  assert.match(note.i18n.pair[1],/5 篇.*原校是 6 篇/);
  const raised=readUntil(26,s=>s.relocationHistory?.some(r=>r.status==='completed'));
  assert.equal(past(raised,'minutes').value,5);
  assert.equal(requirement(raised,'defense').need,6);
  assert.match(entryText(raised,raised.history[raised.journey.pages.at(-1).aside]),/6 accepted lead papers.*5/);
});
