import { oralQuestion } from '../src/ui/oral-script.js';
import { random } from '../src/engine/probability.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { previewRun, stops, trialStorage } from '../src/dev/chapters.js';
import { longRun, totalMonths, lastMonth } from '../src/data/horizon.js';
import { meeting } from '../src/data/last-year.js';
import { defenseRecord } from '../src/data/objectives.js';
import { requirement } from '../src/data/degree.js';
import { newJourney, leaveJourney } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { eligible, templateById } from '../src/engine/events.js';
import { agendaAtDesk, discussAtDesk } from '../src/engine/defense-talk.js';
import { enrollmentUpdate, lastYearScene } from '../src/engine/last-year.js';
import { defenseScheduleUnavailable } from '../src/engine/thesis.js';
import { seasonEligible } from '../src/engine/time.js';
import { validRun, emptyMeta, loadSave, saveRun } from '../src/engine/save.js';
import { rewind } from '../src/ui/rewind.js';
import { chapterView, chapterDate } from '../src/ui/chapter.js';
import { timelinePanel } from '../src/ui/apps/manager.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { pick, readUntil, scene } from './reader-helpers.js';

function resume(s) {
  const local=trialStorage();
  assert.ok(validRun(s));
  assert.ifError(saveRun(local,s,emptyMeta()).error);
  const {run,error}=loadSave(local);
  assert.ifError(error);
  assert.equal(scene(run).token,scene(s).token);
  return run;
}

const renewal=previewRun(stops.find(([id])=>id==='renewal'));
const push=readUntil(pick(renewal,'teach'),(s,m)=>m.kind==='lastYear' && m.key==='push');

test('an actual sixth-year renewal survives a seventh year and its last month stops even Quick',()=>{
  assert.equal(renewal.month,71);
  assert.equal(lastMonth(renewal),95);
  assert.equal(lastYearScene(renewal).key,'renew');
  assert.equal(eligible(renewal,templateById.perpetual),false);
  assert.equal(push.month,83);
  assert.equal(meeting(push,'renew').choice,'teach');
  assert.ok(push.achievements.includes('furniture'));
  assert.equal(scene(resume(push)).key,'push');
  assert.equal(requirement(push).date,95);
  assert.equal(seasonEligible({...push,month:82}),false);
  assert.equal(seasonEligible({...push,month:91}),false);
  const earlier=newJourney(prepareRun(drawApplicant(22)));
  delete earlier.journey.extraYear;
  const previous=readUntil(earlier,'end');
  assert.ok(previous.month<=72);
  assert.ok(!previous.journey.pages.some(p=>p.kind==='lastYear'));
  assert.equal(totalMonths(previous),72);
  assert.equal(lastYearScene(previous),undefined);
  assert.ok(validRun(previous));
  assert.ok(!validRun({...previous,phase:'playing',month:72}));
  assert.equal(lastYearScene({...push,month:82}),undefined);
});

test('one life, two replies. An appendix changes the defense ledger and never creates an acceptance',()=>{
  const counts=structuredClone(push.counts);
  const draft=resume(pick(push,'bind'));
  assert.equal(scene(draft).key,'appendix');
  assert.equal(draft.month,84);
  assert.ok(defenseScheduleUnavailable(draft));
  assert.equal(defenseRecord(draft).have,3);
  const before=draft.counts.accepted;
  const bound=pick(draft,'limits');
  assert.match(oralQuestion(bound,'defense','b').line,/failed runs/);
  const scripts=pick(draft,'replicate');
  assert.match(oralQuestion(scripts,'defense','b').line,/script/);
  assert.ok(validRun(bound));
  assert.equal(bound.counts.accepted,before);
  const g=defenseRecord(bound);
  assert.deepEqual([g.have,g.need,g.accepted,g.chapters],[4,4,3,1]);
  assert.equal(bound.milestones.defenseMonth,85);
  assert.equal(bound.milestones.graduated,false);
  const sunday=readUntil(bound,'sunday');
  assert.match(chapterView(sunday,scene(sunday)).body,/turn in my keycard/);
  const end=readUntil(sunday,'end');
  assert.ok(end.thesis.deposited);
  assert.equal(end.milestones.defendedWith.chapters,1);
  assert.match(end.ending.id,/^phd_/);
  const at=end.journey.pages.indexOf(meeting(end,'push'));
  const replay=rewind(end,0,at);
  let step;
  do step=replay.next(); while(!step.done);
  const back=step.value;
  assert.ok(longRun(back));
  assert.equal(scene(back).token,scene(push).token);
  assert.equal(back.rng,push.rng);
  assert.deepEqual(back.counts,counts);
  const paper=pick(back,'publish');
  assert.ok(!defenseRecord(paper).bound);
  assert.ok(defenseScheduleUnavailable(paper));
  const other=readUntil(paper,'bell');
  assert.equal(other.month,92);
  assert.equal(other.milestones.defendedWith.accepted,4);
  assert.equal(meeting(other,'appendix'),undefined);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const view=chapterView(other,scene(other));
    assert.match(view.kicker,/4 months|4 个月/);
    assert.match(chapterDate(draft),/Year 8|博八/);
    assert.match(chapterDate(push),/Year 7|博七/);
    assert.doesNotMatch(JSON.stringify(view),/undefined|NaN/);
  }
  setAppLanguage('en');
  assert.ok(readUntil(resume(other),'end').thesis.deposited);
  const forged=structuredClone(end);
  meeting(forged,'push').choice='publish';
  assert.ok(!validRun(forged));
  const corrupt=structuredClone(end);
  corrupt.milestones.defendedWith.chapters++;
  assert.ok(!validRun(corrupt));
});

test('a PI chases students with no new papers, no qual, a complete file or revisions still to do',()=>{
  for(const accepted of [0,4]) {
    const file=structuredClone(push);
    file.counts.accepted=file.milestones.scope.baseline+accepted;
    assert.equal(scene(file).key,'push');
    assert.equal(scene(file).info.g.have,accepted);
  }
  const behind=structuredClone(push);
  Object.assign(behind.milestones,{proposal:null,proposalMonth:null});
  behind.counts.accepted=0;
  assert.equal(lastYearScene(behind).key,'push');
  assert.equal(lastYearScene(behind).info.g.kind,'proposal');
  const passed=structuredClone(push);
  passed.thesis={done:0,needed:3,dueMonth:85};
  assert.deepEqual(lastYearScene(passed).options.map(o=>o.id),['edit','rest']);
  assert.ok(!lastYearScene({...passed,thesis:{...passed.thesis,deposited:true}}));
});

test('the same advisor meeting appears on the full desktop and can only be answered once',()=>{
  const desk=structuredClone(push);
  leaveJourney(desk);
  assert.equal(agendaAtDesk(desk).key,'push');
  enrollmentUpdate(desk);
  assert.equal(desk.inbox[0].action,'dashboard');
  assert.match(timelinePanel(desk),/Seven years/);
  const action={kind:'lastYear',key:'push',id:'bind'};
  discussAtDesk(desk,action);
  assert.throws(()=>discussAtDesk(desk,action));
  assert.ok(validRun(desk));
  assert.equal(agendaAtDesk(desk)?.key,undefined);
  desk.month=84;
  assert.equal(agendaAtDesk(desk).key,'appendix');
  discussAtDesk(desk,{...action,key:'appendix',id:'replicate'});
  assert.equal(defenseRecord(desk).chapters,1);
  assert.ok(validRun(desk));
});

test('an unsigned desktop file gets a last meeting before the last room. A failed defense cannot book year nine',()=>{
  let s=structuredClone(push);
  Object.assign(s,{month:95,stage:'report',report:{monthsCovered:1}});
  // Simulate the missing conversation and shift the later DM references
  // with their pages. The loader correctly rejects a message from the future.
  const unsigned=s.journey.pages.findIndex(p=>p.kind==='defenseTalk' && p.result==='signed');
  assert.ok(unsigned>=0);
  s.journey.pages.splice(unsigned,1);
  for(const post of s.journey.phone.pings??[]) if(post.page>unsigned) post.page--;
  s.counts.accepted=s.milestones.scope.baseline+s.milestones.scope.need;
  assert.ok(validRun(s));
  s=pick(pick(s,'publish'),'rest');
  assert.equal(scene(s).key,'deal');
  s=pick(s,'agree');
  assert.equal(scene(s).options[0].id,'room');
  s=pick(s,'room');
  assert.equal(scene(s).key,'defense');
  const pass=pick(s,'balanced');
  assert.ok(validRun(pass));
  assert.equal(pass.milestones.graduated,true);
  let seed=0;
  while(random({rng:seed})<.997) seed++;
  const fail=pick({...s,rng:seed},'balanced');
  assert.equal(fail.month,95);
  assert.equal(fail.ending.id,'abd');
  assert.match(fail.ending.text,/no dates left/);
  assert.ok(validRun(fail));
});
