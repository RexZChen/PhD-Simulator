import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, readUntil, scene, start } from './reader-helpers.js';
import { hearing } from '../src/data/agenda.js';
import { shortLabel } from '../src/data/calendar.js';
import { proposalRecord } from '../src/data/objectives.js';
import { dispatch } from '../src/engine/game.js';
import { auditScene, hearingScene } from '../src/engine/intervention.js';
import { enterJourney, leaveJourney } from '../src/engine/journey.js';
import { createProject } from '../src/engine/paper.js';
import { outlines, playProposal, proposalScene } from '../src/engine/proposal.js';
import { emptyMeta, loadSave, saveRun, validRun } from '../src/engine/save.js';
import { entryText } from '../src/engine/state.js';
import { canDecideThesis, milestoneOf, thesisFloor } from '../src/engine/time.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { proposalTitle, proposalView } from '../src/ui/proposal.js';
import { rewind } from '../src/ui/rewind.js';

// Hold the rest of the lab constant to test both halves of the invitation.
function file(have=3,month=30) {
  const s=readUntil(start(1,'quick'),'lab1');
  Object.assign(s.journey,{objectives:true,highlights:true,replayable:false});
  Object.assign(s.milestones,{prelim:'pass',prelimGrade:3.72,proposalMonth:null});
  s.month=month;
  s.counts.accepted=have;
  return s;
}

function answer(s,choice) {
  const next=proposalScene(s);
  const p={kind:next.kind,key:next.key,choice,month:s.month,week:s.week,phase:s.phase,
    start:s.history.length,auto:0,again:!!s.flags.secondCycle};
  playProposal(s,p,next);
  p.direct=p.end=s.history.length;
  s.journey.pages.push(p);
  return p;
}

test('qualifying stays off the calendar until a third visible acceptance and a signed plan',()=>{
  const s=file(2);
  s.counts.collabPapers=8;
  assert.equal(proposalScene(s),undefined);
  assert.equal(milestoneOf(s),null);
  assert.equal(canDecideThesis(s),false);
  assert.equal(thesisFloor(s),null);
  const d=createProject(s);
  d.status='Accepted';
  d.submissionHistory.push({outcome:'Accept'});
  s.counts.accepted++;
  s.story.mail={open:false,letters:[{id:d.id,attempt:1}]};
  assert.equal(proposalRecord(s).have,2);
  assert.equal(proposalScene(s),undefined);
  s.story.mail.open=true;
  const request=proposalScene(s);
  assert.equal(request.key,'ask');
  assert.equal(proposalScene({...s,event:'union_meeting'}),undefined);
  assert.equal(proposalScene({...s,milestones:{...s.milestones,prelim:'retake'}}),undefined);
  const prior=structuredClone(s);
  assert.throws(()=>playProposal(s,{key:'ask',choice:'invent'},request));
  assert.deepEqual(s,prior);
  const invite=answer(s,'slot');
  assert.equal(invite.value,31);
  assert.throws(()=>playProposal(s,invite,request));
  assert.equal(proposalRecord(s).booked,false);
  assert.equal(milestoneOf(s),null);
  assert.equal(hearing(s,31),undefined);
  s.tempo='season';
  const plan=answer(s,'test');
  assert.equal(plan.result,'signed');
  assert.equal(proposalRecord(s).booked,true);
  assert.equal(milestoneOf(s).month,31);
  assert.equal(hearing(s,31).kind,'proposal');
  assert.notEqual(s.tempo,'season');
  assert.equal(proposalScene(s),undefined);
  assert.equal(s.counts.accepted,3);
  assert.equal(s.milestones.scope,undefined);
  assert.equal(s.milestones.proposal,null);
  assert.equal(s.rng,prior.rng);
});

test('three meeting dates, three chapter plans and bilingual records survive an interrupted conversation',()=>{
  const s=file(3,27);
  const original=structuredClone(s);
  const invitation=proposalScene(s);
  assert.deepEqual(Object.values(invitation.info.dates).sort(),[28,29,30]);
  assert.equal(invitation.options.length,3);
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  for(const {id} of invitation.options) {
    const branch=structuredClone(s);
    const p=answer(branch,id);
    assert.equal(saveRun(storage,branch,emptyMeta()).error,null);
    const loaded=loadSave(storage).run;
    const plans=proposalScene(loaded);
    assert.equal(plans.key,'plan');
    assert.equal(plans.info.date,p.value);
    for(const {id:choice} of plans.options) {
      const signed=structuredClone(loaded);
      const plan=answer(signed,choice);
      assert.equal(signed.thesisIdea.kind,outlines[choice].kind);
      assert.ok(validRun(signed));
      try {
        for(const [i,lang] of ['en','zh'].entries()) {
          setAppLanguage(lang);
          const when=shortLabel(p.value,s);
          const stage=proposalView(s,invitation);
          const screen=proposalView(loaded,plans);
          assert.equal(stage.title,proposalTitle(p));
          assert.ok(stage.labels[id][1].includes(when));
          assert.ok(screen.body.includes(when));
          const names=outlines[choice].chapters[i];
          assert.equal(names.split(' · ').length,3);
          assert.ok(screen.labels[choice][1].includes(names));
          assert.ok(entryText(signed,signed.history[plan.note]).includes(names));
        }
      } finally {setAppLanguage('en');}
    }
  }
  assert.deepEqual(s,original);
});

test('a late clinic offers real help once, leaves peer review alone and never fabricates an acceptance',()=>{
  const s=file(2,34);
  const draft=createProject(s);
  const submitted=createProject(s,{kind:'side'});
  submitted.status='Submitted';
  const snapshot=structuredClone(submitted);
  const next=proposalScene(s);
  assert.equal(next.key,'clinic');
  assert.equal(next.info.draft,draft.id);
  for(const {id} of next.options) {
    const copy=structuredClone(s);
    answer(copy,id);
    assert.ok(copy.projects.find(p=>p.id===draft.id).progress>draft.progress);
    assert.deepEqual(copy.projects.find(p=>p.id===submitted.id),snapshot);
    assert.equal(copy.counts.accepted,2);
    assert.equal(proposalScene(copy),undefined);
    assert.equal(milestoneOf(copy),null);
    copy.counts.accepted++;
    assert.equal(proposalScene(copy).key,'ask');
  }
  draft.status='Advisor Review';
  const archive=structuredClone(s.projects);
  assert.equal(proposalScene(s).info.draft,undefined);
  answer(s,'mock');
  assert.deepEqual(s.projects,archive);
  s.month=69;
  assert.equal(auditScene(s),undefined);
  s.month=71;
  s.stage='report';
  const end=hearingScene(s);
  assert.equal(end.key,'proposal');
  assert.ok(end.options.every(o=>o.id!=='room'));
});

test('late invitations and a changed advisor cannot send the exam into the past or replace a retake',()=>{
  const s=file(3,44);
  const held=answer(s,'rehearse');
  assert.equal(held.value,45);
  s.month=46;
  s.advisor=s.advisors.find(a=>a.id!==held.ref);
  const revised=proposalScene(s);
  assert.ok(revised.info.moved && revised.info.changed);
  const signed=answer(s,'field');
  assert.equal(signed.value,47);
  assert.equal(signed.ref,s.advisor.id);
  assert.equal(thesisFloor(s),55);
  Object.assign(s.milestones,{proposal:'conditional',proposalMonth:61});
  assert.equal(milestoneOf(s).month,61);
  assert.equal(thesisFloor(s),63);
  assert.equal(proposalScene(s),undefined);
  const last=file(3,71);
  answer(last,'slot');
  answer(last,'test');
  assert.equal(milestoneOf(last).month,71);
  assert.equal(last.crunch.kind,'proposal');
});

test('switching to the desktop and back keeps a single invitation and one date',()=>{
  const s=file(3,30);
  const act=(key,id)=>({type:'DEFENSE_TALK',kind:'proposalTalk',key,id});
  leaveJourney(s);
  assert.throws(()=>dispatch(s,act('plan','test')));
  const asked=dispatch(s,act('ask','chair'));
  assert.throws(()=>dispatch(asked,act('ask','rehearse')));
  assert.equal(milestoneOf(asked),null);
  const signed=dispatch(asked,act('plan','test'));
  assert.ok(validRun(signed));
  assert.throws(()=>dispatch(signed,act('plan','bridge')));
  const back=enterJourney(signed);
  assert.equal(proposalScene(back),undefined);
  assert.equal(milestoneOf(back).month,32);
  assert.equal(back.journey.pages.filter(p=>p.kind==='proposalTalk').length,2);
});

test('a yearbook replay keeps the original applications, advisor invitation and exam date',()=>{
  const first=start(1,'quick');
  Object.assign(first.journey,{objectives:true,highlights:true});
  first.milestones.proposalMonth=null;
  const ending=readUntil(first,'end');
  const at=ending.journey.pages.findIndex(p=>p.kind==='exam' && p.key==='proposal');
  assert.ok(at>0);
  const flow=rewind(ending,0,at);
  let step;
  do step=flow.next(); while(!step.done);
  const back=step.value;
  assert.deepEqual(back.journey.pages,ending.journey.pages.slice(0,at));
  assert.equal(scene(back).kind,'exam');
  const signed=back.journey.pages.find(p=>p.kind==='proposalTalk' && p.result==='signed');
  assert.equal(back.milestones.proposalMonth,signed.value);
  assert.equal(back.month,signed.value);
});

test('the legacy thesis afternoon still sets the original date, and an eligible reader can reach the new exam',()=>{
  const old=file();
  delete old.journey.objectives;
  old.milestones.proposalMonth=44;
  assert.equal(canDecideThesis(old),true);
  assert.equal(milestoneOf(old).month,44);
  assert.equal(thesisFloor(old),52);
  assert.equal(proposalScene(old),undefined);
  const asked=readUntil(file(3,34),'proposalTalk');
  const plan=pick(asked,'slot');
  assert.equal(scene(plan).key,'plan');
  assert.equal(milestoneOf(plan),null);
  const agreed=pick(plan,'bridge');
  const room=readUntil(agreed,(s,m)=>m.kind==='exam' && m.key==='proposal');
  assert.equal(room.month,35);
  assert.equal(room.milestones.proposalAttempts,0);
  assert.equal(room.journey.pages.some(p=>p.key==='thesis_decide'),false);
  assert.equal(room.journey.pages.filter(p=>p.kind==='proposalTalk').length,2);
});
