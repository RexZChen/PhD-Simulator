import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick,scene } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { outlook } from '../src/ui/phone-network.js';
import { respond } from '../src/ui/phone.js';
import { assessments,studyAhead,validClasses } from '../src/data/course-load.js';
import { choiceCue } from '../src/ui/choice-cues.js';
import { prelimRecord,courseworkTarget } from '../src/data/objectives.js';
import { rewind } from '../src/ui/rewind.js';

const course=readUntil(newJourney(prepareRun(drawApplicant(1))),'course');
const first=readUntil(pick(course,'class'),'classwork');
const midterm=readUntil(pick(first,'repair'),'classwork');

test('prior coursework selects the assignment. Trading marks for lab time posts the exact forecast',()=>{
  for(const [id,key] of [['class','proof'],['pair','machine'],['office','critique']]) {
    const s=readUntil(pick(course,id),'classwork');
    const page=scene(s);
    assert.equal(page.key,key);
    assert.ok(page.info.costs.partial.grade<page.info.costs.repair.grade);
    assert.ok(page.info.costs.partial.effects.energy>page.info.costs.repair.effects.energy);
    for(const choice of ['repair','extension','partial']) {
      const after=pick(s,choice);
      const mark=assessments(after)[0];
      assert.equal(mark.grade,page.info.costs[choice].grade);
      assert.equal(mark.mark,page.info.costs[choice].mark);
      assert.ok(validRun(after));
      mark.mark+=1;
      assert.equal(validClasses(after),false);
    }
  }
});

test('quick play skips optional spring work but will not forgive an incomplete or erase an open assignment',()=>{
  assert.equal(scene(midterm).key,'secondFall');
  assert.equal(assessments(midterm).length,1);
  const due=readUntil(pick(first,'extension'),'classwork');
  assert.equal(scene(due).key,'springLab');
  assert.ok(scene(due).info.due);
  const optional=readUntil(pick(first,'repair',{pace:'story'}),'classwork');
  assert.equal(scene(optional).key,'springLab');
  assert.equal(scene(optional).info.due,false);
  for(const id of ['exchange','demo','rebuild']) {
    const quick=pick(optional,id,{pace:'quick'});
    assert.equal(quick.journey.pace,'quick');
    assert.equal(assessments(quick).at(-1).choice,id);
    assert.ok(validRun(quick));
  }
  const lab=readUntil(pick(due,'exchange'),'classwork');
  assert.equal(scene(lab).key,'secondFall');
  assert.equal(scene(lab).info.ready,true);
  assert.equal(assessments(pick(lab,'study')).length,3);
});

test('replying to the classmate changes the costs and grade of the live midterm. Rewind recovers the marked paper',()=>{
  assert.equal(outlook(midterm).action.id,'pastExam');
  const data={turn:scene(midterm).token,service:'outlook',id:'pastExam'};
  const ready=respond(midterm,data);
  assert.ok(validRun(ready));
  assert.equal(ready.player.stats.energy,midterm.player.stats.energy-3);
  assert.equal(studyAhead(ready),true);
  assert.equal(scene(ready).info.ready,true);
  assert.equal(outlook(ready).action,undefined);
  assert.throws(()=>respond(ready,data));
  const before=scene(midterm).info.costs,after=scene(ready).info.costs;
  assert.equal(after.lab.mark-before.lab.mark,8);
  assert.equal(after.study.effects.energy-before.study.effects.energy,5);
  assert.equal(after.study.effects.stress-before.study.effects.stress,-5);
  assert.ok(after.lab.grade>before.lab.grade);
  const branch=pick(ready,'lab');
  assert.ok(assessments(branch).at(-1).prepared);
  assert.equal(studyAhead(branch),false);
  const ended=readUntil(branch,'end');
  const replay=rewind(ended,0,ready.journey.pages.length);
  let frame;
  do frame=replay.next();while(!frame.done);
  assert.ok(scene(frame.value).info.ready);
  assert.deepEqual(scene(frame.value).info.costs,after);
});

test('a transcript below 3.50 still blocks the prelim when a draft has been sent',()=>{
  const s=structuredClone(midterm);
  s.coursework=48;
  const before=prelimRecord(s);
  const after=prelimRecord(pick(s,'lab'));
  assert.ok(after.gpa<3.5);
  assert.equal(after.eligible,false);
  assert.ok(after.gpa<before.gpa);
});
test('course reminders follow this program, practice papers and the displayed GPA forecast',()=>{
  const near=structuredClone(course);
  near.coursework=courseworkTarget(near)-1;
  assert.equal(choiceCue(near,scene(course)).id,'class');
  near.coursework++;
  assert.notEqual(choiceCue(near,scene(course))?.text,'Credits still short');
  const ready=respond(midterm,{turn:scene(midterm).token,service:'outlook',id:'pastExam'});
  const exam=scene(ready);
  for(const cost of Object.values(exam.info.costs)) cost.grade=3.50;
  assert.equal(choiceCue(ready,exam).id,'study');
  exam.info.costs.lab.grade=3.49;
  assert.equal(choiceCue(ready,exam).id,'lab');
  assert.equal(choiceCue(ready,exam).reason,'now');
});
