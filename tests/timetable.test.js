import test from 'node:test';
import assert from 'node:assert/strict';
import { pick,readUntil } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { dayOfWeek,hearing,lockedAt,planToken,slots,weekFor } from '../src/data/agenda.js';
import { holidays,isTeachingTerm } from '../src/data/calendar.js';
import { classMeetings,courseSummary } from '../src/data/timetable.js';
import { setPlan,useTime } from '../src/engine/agenda.js';

const registration=readUntil(newJourney(prepareRun(drawApplicant(1))),'course');
const student=pick(registration,'class');
const courses=(s,month)=>new Set(classMeetings(s,month).map(c=>c.course));

test('the first fall follows the student’s field and real course choice, with no retroactive enrollment',()=>{
  const before=structuredClone(registration);
  for(const [choice,section] of [['class','proof'],['pair','machine'],['office','critique']]) {
    const s=pick(registration,choice);
    assert.ok(courses(s,0).has(s.player.profile.topic));
    assert.deepEqual(classMeetings(s,0),classMeetings(registration,0));
    assert.ok(!courses(registration,1).has(section));
    assert.ok(courses(s,1).has(section));
    assert.ok(courses(s,2).has(section));
    assert.ok(!courses(s,4).has(section));
  }
  assert.deepEqual(registration,before);
});

test('both cohorts observe real weekdays, holidays and breaks without using a planning block',()=>{
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  for(const secondCycle of [false,true]) {
    const s=structuredClone(student);
    s.flags.secondCycle=secondCycle;
    const baseline=structuredClone(s);
    for(let m=0;m<24;m++) {
      const classes=classMeetings(s,m);
      assert.equal(classes.length>0,isTeachingTerm(m));
      assert.equal(new Set(classes.map(c=>c.id)).size,classes.length);
      for(const [i,c] of classes.entries()) {
        assert.equal(c.month,m);
        assert.ok(![0,6].includes(dayOfWeek(s,m,c.day)));
        assert.ok(holidays(m,s).every(h=>h.day!==c.day));
        if(m%12===6) assert.ok(c.day<11 || c.day>17);
        if(m%12===2) assert.notEqual(c.day,holidays(m,s)[0].day+1);
        assert.equal(minutes(c.end)-minutes(c.start),75);
        assert.ok(slots.every(t=>minutes(t)+120<=minutes(c.start) || minutes(t)>=minutes(c.end)));
        const prev=classes[i-1];
        if(prev) assert.ok(prev.day<c.day || prev.day===c.day && prev.end<=c.start);
        for(const field of ['title','short','detail','room']) {
          assert.equal(c[field].length,2);
          assert.ok(c[field].every(label=>label.length));
        }
      }
    }
    assert.deepEqual(s,baseline);
  }
});

test('switching languages and reopening the calendar preserve rooms and dates',()=>{
  const months=[0,2,4,6,12,17,18];
  const read=()=>months.map(m=>[classMeetings(student,m),courseSummary(student,m)]);
  const en=read();
  try {
    setAppLanguage('zh');
    assert.deepEqual(read(),en);
  } finally { setAppLanguage('en'); }
  classMeetings(student,0)[0].title[1]='Changed in a calendar view';
  assert.deepEqual(read(),en);
});

test('load varies by program and tapers before the prelim. No required lectures after year two',()=>{
  const lighter=structuredClone(student);
  lighter.program.structure='project';
  assert.ok(courses(student,1).size>courses(lighter,1).size);
  assert.notDeepEqual(courseSummary(student,1),courseSummary(lighter,1));
  assert.ok(courses(student,4).has('springLab'));
  assert.ok(courses(student,12).has('secondFall'));
  assert.ok(courses(student,16).has('oral'));
  assert.ok(courses(student,16).size<courses(student,4).size);
  assert.match(courseSummary(student,3)[0],/Finals/);
  assert.match(courseSummary(student,10)[1],/暑假/);
  assert.deepEqual(classMeetings(student,24),[]);
  assert.equal(courseSummary(student,24),undefined);
  lighter.milestones.prelim='conditional';
  assert.deepEqual(classMeetings(lighter,16),[]);
  lighter.milestones.prelim='pass';
  assert.deepEqual(classMeetings(lighter,16),[]);
  lighter.month=20;
  assert.ok(courses(lighter,16).has('oral'));
  assert.equal(courseSummary(lighter),undefined);
});

test('leave, trips and the booked exam date displace classes. A pending visa does not',()=>{
  const s=structuredClone(student);
  const weeks=()=>classMeetings(s).map(c=>weekFor(c.month,c.day));
  const first=weeks()[0];
  s.leaveWeeks=1;
  assert.ok(weeks().every(w=>w>first));
  s.leaveWeeks=0;
  s.trip={phase:'visa'};
  assert.ok(weeks().includes(first));
  s.trip.phase='flight';
  assert.ok(!weeks().includes(first));
  s.trip=null;
  s.journey.awayWeek=first;
  assert.ok(!weeks().includes(first));
  const m=2;
  const old=classMeetings(s,m);
  s.milestones.prelimMonth=m;
  const exam=hearing(s,m);
  assert.ok(old.some(c=>c.day===exam.day));
  assert.ok(!classMeetings(s,m).some(c=>c.day===exam.day));
});

test('a calendar study block and an actual incomplete change the relevant course details',()=>{
  const c=classMeetings(student).find(c=>c.course==='proof');
  const week=weekFor(c.month,c.day),slot=2;
  assert.equal(lockedAt(student,week,c.day,slot),'');
  const s=setPlan(student,{turn:planToken(student),week,day:c.day,slot,id:'study'});
  assert.deepEqual(classMeetings(s),classMeetings(student));
  useTime(s,1,0);
  assert.ok(s.coursework>student.coursework);
  assert.match(classMeetings(s).find(row=>row.course==='proof').detail[0],/Study notes ready/);
  const first=readUntil(student,'classwork');
  const springDetail=choice=>classMeetings(pick(first,choice),4).find(c=>c.course==='springLab').detail[1];
  assert.match(springDetail('extension'),/补交/);
  assert.doesNotMatch(springDetail('repair'),/补交/);
});
