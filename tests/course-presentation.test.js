import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick,scene } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { chapterView } from '../src/ui/chapter.js';
import { goalTrack } from '../src/ui/reader-progress.js';
import { gpaEstimate } from '../src/ui/course-load.js';
import { assessments,studyAhead } from '../src/data/course-load.js';
import { prelimRecord } from '../src/data/objectives.js';
import { classMeetings,courseTitle } from '../src/data/timetable.js';
import { invitationTime,periodOf,planToken } from '../src/data/agenda.js';
import { setPlan,useTime } from '../src/engine/agenda.js';
import { classScene } from '../src/engine/course-load.js';

const start=pace=>readUntil(newJourney(prepareRun(drawApplicant(1)),{readerPace:pace}),'friday');
const sections=[
  ['class','proof',['Tue/Thu 08:30','周二、四 08:30']],
  ['pair','machine',['Tue/Thu 16:30','周二、四 16:30']],
  ['office','critique',['Thu 16:30','周四 16:30']],
];

for(const pace of ['quick','story']) test(pace+' course choices, calendar and exams share names in both languages',t=>{
  t.after(()=>setAppLanguage('en'));
  const firstDay=start(pace);
  const course=readUntil(firstDay,'course');
  for(const [id,key,times] of sections) {
    const enrolled=pick(course,id);
    const meeting=classMeetings(enrolled,course.month).find(row=>row.course===key);
    const final=readUntil(enrolled,'classwork');
    const marked=pick(final,'repair');
    const next=readUntil(marked,'classwork');
    assert.equal(scene(final).key,key);
    assert.equal(scene(next).key,pace==='quick'?'secondFall':'springLab');
    const runs=[firstDay,course,final,marked,next];
    const snapshots=structuredClone(runs);
    for(const [i,lang] of ['en','zh'].entries()) {
      setAppLanguage(lang);
      const [label,hint]=chapterView(course,scene(course)).labels[id];
      assert.ok(label.includes(meeting.title[i]));
      assert.ok(hint.startsWith(times[i]) && times[i].endsWith(meeting.start));
      assert.ok(chapterView(final,scene(final)).kicker.includes(meeting.title[i]));
      assert.ok(chapterView(next,scene(next)).kicker.includes(courseTitle(scene(next).key)[i]));
      const estimate=['Est. GPA','预估 GPA'][i];
      assert.ok(gpaEstimate(firstDay).tip.includes(['Plan','花时间'][i]));
      for(const s of [firstDay,course,final]) {
        assert.ok(goalTrack(s,scene(s)).includes(estimate+' '+prelimRecord(s).gpa.toFixed(2)));
      }
      assert.equal(gpaEstimate(marked),undefined);
      assert.ok(!goalTrack(marked,scene(marked)).includes(estimate));
    }
    assert.deepEqual(runs,snapshots);
    assert.equal(assessments(marked)[0].grade,scene(final).info.costs.repair.grade);
    assert.ok(validRun(marked));
  }
});

test('only new per-slot bookings credit study after a brief interruption',()=>{
  const course=readUntil(start('quick'),'course');
  const final=readUntil(pick(course,'class'),'classwork');
  const midterm=readUntil(pick(final,'repair'),'classwork');
  function study(legacy,keep,result) {
    const s=setPlan(midterm,{turn:planToken(midterm),week:periodOf(midterm),day:1,slot:2,id:'study',
      ...(legacy?{page:midterm.journey.pages.length,rules:1,replay:true}:{})});
    assert.equal(s.journey.agenda.at(-1).bySlot===true,!legacy);
    assert.ok(validRun(s));
    if(keep) s.summons={answered:true,move:'late',keep,from:'advisor',block:invitationTime(s)};
    useTime(s,1,0);
    assert.equal(s.journey.agenda.at(-1).result,result);
    const prepared=result==='done' || !legacy && result==='short';
    const grade=classScene(s).info.costs.lab.grade;
    const marked=pick(s,'lab');
    assert.equal(studyAhead(s),prepared);
    assert.equal(assessments(marked).at(-1).prepared,prepared);
    assert.equal(assessments(marked).at(-1).grade,grade);
    assert.ok(validRun(marked));
    return grade;
  }
  for(const legacy of [true,false]) {
    const done=study(legacy,null,'done');
    const lost=study(legacy,.58,'lost');
    assert.ok(done>lost);
    assert.equal(study(legacy,.811,'short'),legacy?lost:done);
  }
});
