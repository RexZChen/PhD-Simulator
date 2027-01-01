import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, readUntil, scene, start } from './reader-helpers.js';
import { prelimRecord, recordScope } from '../src/data/objectives.js';
import { oralStyle } from '../src/data/oral.js';
import { createProject } from '../src/engine/paper.js';
import { prelimScene, playPrelim } from '../src/engine/prelim.js';
import { fileCheck } from '../src/engine/rites.js';
import { validRun } from '../src/engine/save.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { needsSignature } from '../src/ui/journey.js';
import { oralQuestion, minutes } from '../src/ui/oral-script.js';
import { oralOpening } from '../src/ui/oral-view.js';
import { examView } from '../src/ui/rite-scenes.js';
import { prelimView } from '../src/ui/prelim.js';
import { paintExamFilm } from '../src/ui/exam-film.js';

await loadLanguage('zh');
const student=readUntil(start(1,'quick'),'lab1');

function file(month=12,status='missing') {
  const s=structuredClone(student);
  Object.assign(s.journey,{objectives:true,highlights:true,replayable:false});
  s.month=month;
  s.coursework=100;
  const draft=createProject(s);
  if(status!=='missing') {
    const [state,outcome]={accepted:['Accepted','Accept'],review:['Submitted','Under review'],rejected:['Rejected','Reject']}[status];
    draft.status=state;
    s.counts.accepted=Number(status==='accepted');
    draft.submissionHistory.push({venue:'TestConf',outcome,month:12,reviewers:[]});
  }
  if(month>=20) {
    Object.assign(s,{stage:'milestone',milestoneKind:'prelim'});
    s.milestones.prelimMonth=month;
  }
  return s;
}

function take(s,choice) {
  const m=prelimScene(s);
  const p={kind:m.kind,key:m.key,choice,month:s.month};
  playPrelim(s,p,m);
  s.journey.pages.push(p);
  return p;
}

test('the first meeting can move both the transcript and a draft, never the submission record',()=>{
  const s=file();
  s.coursework=44;
  const draft=s.projects.at(-1),before=prelimRecord(s);
  assert.equal(before.eligible,false);
  const meeting=prelimScene(s);
  assert.equal(meeting.key,'firstYear');
  const snapshot=structuredClone(s);
  assert.throws(()=>playPrelim(s,{key:meeting.key,choice:'pass'},meeting));
  assert.deepEqual(s,snapshot);
  const p=take(s,'both');
  assert.ok(draft.progress>0 && draft.draft>0);
  assert.equal(draft.status,'Drafting');
  assert.ok(s.coursework>44 && prelimRecord(s).gpa>before.gpa);
  assert.equal(prelimRecord(s).submitted,false);
  assert.equal(prelimScene(s),undefined);
  assert.throws(()=>playPrelim(s,p,meeting));
  assert.equal(s.rng,snapshot.rng);
  delete snapshot.journey.objectives;
  assert.equal(prelimScene(snapshot),undefined);
  s.month=18;
  assert.equal(fileCheck(s),undefined);
  assert.equal(prelimScene(s).key,'missing');
});

test('missing evidence defers without spending an attempt, resets a batched report and checks both gates again',()=>{
  const s=file(20);
  s.report={monthsCovered:3,advanceMonths:3};
  assert.equal(scene(s).key,'deferral');
  assert.equal(take(s,'draft').nextExam,23);
  assert.equal(s.report.advanceMonths,1);
  assert.equal(s.stage,'report');
  assert.equal(s.milestoneKind,null);
  assert.equal(s.milestones.prelimAttempts,0);
  assert.equal(prelimRecord(s).submitted,false);
  Object.assign(s,{month:23,stage:'milestone',milestoneKind:'prelim'});
  const d=s.projects.at(-1);
  d.status='Submitted';
  d.submissionHistory.push({outcome:'Under review',month:22});
  s.coursework=55;
  assert.equal(scene(s).key,'deferral');
  assert.equal(take(s,'course').nextExam,25);
  assert.ok(s.coursework>55);
  assert.equal(s.milestones.prelimAttempts,0);
  Object.assign(s,{month:25,stage:'milestone',milestoneKind:'prelim',coursework:100});
  assert.equal(scene(s).kind,'exam');
  s.journey.vote='prelim';
  assert.equal(prelimScene(s),undefined);
});

test('a late file has a bounded extension and a signed exit tied to earned credits',()=>{
  for(const [coursework,id] of [[55,'master'],[54,'fail']]) {
    const s=file(33);
    s.coursework=coursework;
    assert.equal(take(s,'course').nextExam,34);
    Object.assign(s,{month:34,stage:'milestone',milestoneKind:'prelim',coursework});
    const m=prelimScene(s);
    assert.equal(m.key,'fileClosed');
    assert.deepEqual(m.options.map(o=>o.id),[id]);
    assert.ok(needsSignature(m,id));
    take(s,id);
    assert.equal(s.ending.id,id);
    assert.equal(s.phase,'ending');
    assert.equal(s.milestones.prelimAttempts,0);
  }
});

test('a group reply follows the actual toughest review, never a sealed or absent comment',()=>{
  const s=file(18,'rejected');
  const d=s.projects.at(-1),paper=d.submissionHistory[0];
  s.story.mail={open:false,letters:[{id:d.id,attempt:1}]};
  assert.equal(prelimScene(s),undefined);
  s.story.mail.open=true;
  const desk=prelimView(s,prelimScene(s));
  assert.match(desk.body,/No comments/);
  assert.doesNotMatch(desk.body,/Reviewer \d/);
  paper.reviewers=[{score:6,concern:'theory'},{score:2,concern:'repro'}];
  const m=prelimScene(s);
  assert.equal(m.info.lens,'repro');
  assert.match(prelimView(s,m).body,/TestConf.*Reviewer 2.*reproducibility/);
  const before=prelimRecord(s).support;
  const prep=take(s,'model');
  assert.ok(prelimRecord(s).support>before);
  assert.equal(prep.result,'repro');
  assert.equal(prep.ref,d.id);
  assert.equal(paper.outcome,'Reject');
  assert.equal(prelimScene(s),undefined);
  assert.match(oralQuestion(s,'prelim').line,/my machine/);
  assert.match(oralQuestion(s,'prelim','b').line,/we agree/i);
});

test('the film marks the manuscript, the chair has the final word, and both languages keep every reply playable',()=>{
  const colors={accepted:'#216d62',review:'#bb2545',rejected:'#324887'};
  try {
    for(const status of Object.keys(colors)) {
      const s=file(20,status);
      const before=structuredClone(s);
      const strokes=[];
      const noop=()=>{};
      paintExamFilm({n:()=>0,r:noop,box:noop,grad:noop,light:noop,oval:noop,line:(...args)=>strokes.push(args[4])},
        s,'prelim',1,noop);
      assert.ok(strokes.includes(colors[status]));
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const view=examView(s,'prelim');
        const intro=oralOpening(s,{kind:'exam',key:'prelim'},view,{},'May','');
        assert.match(intro,{accepted:/Paper accepted|论文已录用/,review:/Pressure interview|压力面/,rejected:/Group rebuttal|全组一起改审稿回复/}[status]);
        let prefixes=[''];
        for(let i=0;i<3;i++) {
          for(const prefix of prefixes) {
            const q=oralQuestion(s,'prelim',prefix);
            assert.ok(q.line && Object.values(q.replies).every(Boolean));
            assert.equal(q.seat,[0,2,1][i]);
          }
          prefixes=prefixes.flatMap(a=>Object.keys(oralStyle).map(x=>a+x));
        }
      }
      assert.deepEqual(s,before);
      const advisor=score=>{
        Object.assign(s.relationship,{trust:score,satisfaction:score,conflict:0});
        return oralQuestion(s,'prelim','bh').line;
      };
      assert.notEqual(advisor(100),advisor(0));
    }
  } finally {setAppLanguage('en');}
});

test('the live exam and a later journal agree after a decision and a change of advisor support',()=>{
  const fresh=start(1,'quick');
  Object.assign(fresh.journey,{objectives:true,highlights:true});
  const s=readUntil(fresh,(_,m)=>m.kind==='exam' && m.key==='prelim');
  const answers='hbr';
  const lines=[...answers].map((id,i)=>{
    const q=oralQuestion(s,'prelim',answers.slice(0,i));
    return {line:q.line,reply:q.replies[id]};
  });
  const result=pick(s,'bold',{answers});
  assert.ok(validRun(result));
  const exam=result.journey.pages.at(-1);
  assert.match(exam.result,/(accepted|review|rejected),(backs|neutral|cold)$/);
  result.counts.accepted=result.counts.accepted?0:1;
  result.relationship.trust=0;
  result.relationship.satisfaction=0;
  assert.deepEqual(minutes(result,exam),lines);
});

test('qual questions follow the signed plan and a fourth study comes back at the defense',()=>{
  const s=file();
  s.counts.accepted=3;
  for(const [choice,word] of Object.entries({test:/counterexample/,bridge:/skip a step/,field:/prototype/})) {
    s.journey.pages.push({kind:'proposalTalk',key:'plan',choice});
    assert.match(oralQuestion(s,'proposal').line,word);
    for(const prefix of Object.keys(oralStyle)) assert.match(oralQuestion(s,'proposal',prefix).line,/fourth|4\?/);
  }
  const compact=structuredClone(s);
  recordScope(compact,'balanced','bb');
  assert.equal(compact.milestones.scope.need,3);
  assert.match(oralQuestion(compact,'defense','b').line,/Three studies/);
  recordScope(s,'bold','rr');
  assert.equal(s.milestones.scope.need,4);
  assert.match(oralQuestion(s,'defense','b').line,/fourth paper we added at your proposal/);
});
