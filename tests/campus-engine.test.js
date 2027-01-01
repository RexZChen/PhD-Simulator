import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene } from './reader-helpers.js';
import { drawApplicant } from '../src/engine/state.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { newJourney,choosePage,pendingTransition } from '../src/engine/journey.js';
import { beginCampus,progressCampus } from '../src/engine/campus.js';
import { setPlan,movePlan } from '../src/engine/agenda.js';
import { emptyMeta,saveRun,loadSave,validRun,writeSlot,readSlot } from '../src/engine/save.js';
import { classMeetings } from '../src/data/timetable.js';
import { studyAhead } from '../src/data/course-load.js';
import { planAt,plans,planToken,lockedAt,periodStart,periodEnd,today } from '../src/data/agenda.js';

const settings={cinema:true,paperWork:true};
const pick=(s,id)=>choosePage(s,id,settings);
const book=(s,week,day,slot,id)=>setPlan(s,{turn:planToken(s),week,day,slot,id});
const advance=(s,day,minute)=>progressCampus(s,{day,minute});
const lab=readUntil(newJourney(prepareRun(drawApplicant(1))),'lab1');

function reload(s) {
  const data=new Map();
  const disk={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.ok(validRun(s));
  assert.equal(saveRun(disk,s,emptyMeta()).error,null);
  const loaded=loadSave(disk);
  assert.equal(loaded.error,null);
  assert.deepEqual(loaded.run.journey.live,s.journey.live);
  assert.deepEqual(loaded.run.journey.agenda,s.journey.agenda);
  assert.equal(loaded.run.focus,s.focus);
  return loaded.run;
}

test('a started shift is frozen, pays only at noon and leaves today’s later periods editable',()=>{
  const s=pick(book(lab,0,1,0,'shift'),'check');
  assert.equal(scene(s).kind,'campus');
  assert.deepEqual(scene(s).options.map(o=>o.id),['go']);
  assert.ok(pendingTransition(s));
  assert.deepEqual(s.journey.live,{day:1,minute:480});
  const initial=s.player.stats.money;
  assert.equal(initial,lab.player.stats.money);
  assert.equal(lockedAt(advance(s,1,599),0,1,0),'');
  const working=advance(s,1,600);
  assert.equal(lockedAt(working,0,1,0),'past');
  assert.throws(()=>book(working,0,1,0,'clear'));
  assert.throws(()=>movePlan(working,{turn:planToken(working),week:0,day:1,slot:0,toWeek:0,toDay:2,toSlot:0}));
  const before=reload(advance(working,1,719));
  assert.equal(planAt(before,0,1,0).result,undefined);
  assert.equal(before.player.stats.money,initial);
  const paid=reload(advance(before,1,720));
  assert.equal(paid.player.stats.money,initial+44);
  assert.equal(planAt(paid,0,1,0).result,'done');
  assert.equal(planAt(paid,0,1,0).note,s.history.length);
  assert.equal(advance(paid,1,720),paid);
  assert.equal(advance(paid,1,721).player.stats.money,initial+44);
  assert.throws(()=>book(paid,0,1,0,'study'));
  const scheduled=book(book(paid,0,1,1,'friend'),0,1,2,'study');
  assert.equal(lockedAt(advance(scheduled,1,839),0,1,1),'');
  assert.equal(lockedAt(advance(scheduled,1,840),0,1,1),'past');
  const afternoon=advance(scheduled,1,960);
  assert.deepEqual(plans(afternoon).map(a=>a.result),['done','done',undefined]);
  assert.equal(studyAhead(afternoon),false);
  assert.equal(lockedAt(advance(afternoon,1,1140),0,1,2),'past');
  assert.equal(studyAhead(advance(afternoon,1,1259)),false);
  const evening=advance(afternoon,1,1260);
  assert.ok(studyAhead(evening));
  assert.deepEqual(plans(evening).map(a=>a.note),[0,1,2].map(n=>n+s.history.length));
  assert.deepEqual(classMeetings(evening),classMeetings(s));
  assert.equal(evening.rng,s.rng);
  assert.equal(scene(evening).token,scene(s).token);
  assert.equal(before.player.stats.money,initial);
});

test('watching, skipping and the ordinary monthly turn agree on work, stipend and next month’s reservations',()=>{
  let month=lab;
  // Book out of order, including a date whose day number repeats next month.
  for(const args of [[4,1,0,'practice'],[3,30,2,'jobs'],[0,1,2,'study'],[0,1,1,'friend'],[0,1,0,'shift']])
    month=book(month,...args);
  // Use the same on-disk input in all branches (JSON omits undefined fields).
  month=reload(month);
  const first=pick(month,'check');
  const partial=reload(advance(first,1,960));
  const last=reload(advance(partial,30,1320));
  assert.equal(today(last),30);
  assert.equal(periodStart(last),1);
  assert.equal(periodEnd(last),30);
  assert.equal(last.ledger,undefined);
  assert.equal(last.player.stats.money,first.player.stats.money+44);
  assert.deepEqual([last.month,last.week,last.dayIndex,last.rng],[0,0,0,first.rng]);
  assert.deepEqual(plans(last).map(a=>a.result),['done','done','done','done',undefined]);
  assert.equal(planAt(last,4,1,0).note,undefined);
  assert.equal(lockedAt(last,4,1,0),'');
  const baseline=choosePage(month,'check',{paperWork:true});
  assert.equal(scene(baseline).kind,'course');
  const {journey,...expected}=baseline;
  for(const [prior,watched] of [[first,0],[partial,2],[last,4]]) {
    const {journey:record,...result}=pick(prior,'go');
    assert.deepEqual(result,expected);
    assert.equal(record.live,undefined);
    assert.equal(record.pages.at(-1).elapsed,4);
    assert.equal(record.agenda.filter(a=>a.liveAt!==undefined).length,watched);
    assert.equal(record.agenda.filter(a=>a.result==='done').length,4);
    assert.equal(result.ledger.month,1);
    assert.equal(result.player.stats.money,last.player.stats.money+387);
    assert.equal(result.coursework,last.coursework+15);
  }
  assert.equal(journey.agenda.filter(a=>a.result==='done').length,4);
});

test('the first week of leave stays off the timetable after the film moves past it',()=>{
  const planned=book(book(lab,0,1,0,'shift'),1,8,2,'study');
  planned.leaveWeeks=1;
  const start=pick(planned,'go');
  assert.equal(lockedAt(start,0,1,0),'leave');
  const lessons=classMeetings(start);
  assert.ok(classMeetings(lab).some(c=>c.day<8));
  assert.ok(lessons.length && lessons.every(c=>c.day>=8));
  const back=reload(advance(start,8,480));
  assert.equal(planAt(back,0,1,0).result,'leave');
  assert.equal(back.player.stats.money,start.player.stats.money);
  assert.equal(lockedAt(back,0,1,0),'past');
  assert.deepEqual(classMeetings(back),lessons);
  const studied=advance(back,8,1260);
  assert.equal(planAt(studied,1,8,2).result,'done');
  assert.equal(studied.coursework,start.coursework+4);
  assert.equal(pick(studied,'go').leaveWeeks,0);
});

test('the PI owns the accepted time until the interruption settles, while declining releases it',()=>{
  const fall=readUntil(1,'friday1');
  const meeting=readUntil(book(fall,20,7,2,'break'),'meeting');
  assert.equal(scene(meeting).key,'advisor_now');
  const yes=reload(pick(meeting,'go'));
  assert.equal(lockedAt(yes,20,7,2),'summons');
  assert.throws(()=>book(yes,20,7,2,'clear'));
  assert.throws(()=>book(yes,20,7,2,'jobs'));
  assert.throws(()=>movePlan(yes,{turn:planToken(yes),week:20,day:7,slot:2,toWeek:20,toDay:7,toSlot:1}));
  const earlier=advance(book(yes,20,7,1,'friend'),7,960);
  assert.deepEqual(plans(earlier).map(a=>a.result),['done',undefined]);
  const late=reload(advance(earlier,7,1260));
  assert.deepEqual(plans(late).map(a=>a.result),['done','lost']);
  assert.deepEqual(plans(pick(late,'go')).map(a=>a.result),['done','lost']);
  const no=pick(meeting,'decline');
  assert.equal(lockedAt(no,20,7,2),'');
  assert.equal(planAt(advance(no,7,1260),20,7,2).result,'done');
  assert.ok(yes.relationship.trust>no.relationship.trust);
});

test('the second shift rechecks energy at execution and cannot pay a second wage after a reload',()=>{
  const start=pick(book(book(lab,0,1,0,'shift'),0,1,2,'shift'),'check');
  start.player.stats.energy=6;
  const noon=reload(advance(start,1,720));
  assert.equal(noon.player.stats.energy,0);
  const evening=reload(advance(noon,1,1260));
  assert.equal(planAt(evening,0,1,2).reason,'energy');
  assert.deepEqual(plans(evening).map(a=>a.result),['done','rest']);
  assert.equal(evening.player.stats.money,start.player.stats.money+44);
  const skipped=pick(start,'go');
  const watched=pick(evening,'go');
  assert.deepEqual(watched.player,skipped.player);
  assert.deepEqual(watched.history,skipped.history);
  assert.equal(watched.rng,skipped.rng);
});

test('three manual saves and the autosave resume their own moments, even after a storage quota retry',()=>{
  const first=pick(book(book(lab,0,1,0,'shift'),0,1,2,'study'),'check');
  const moments=[advance(first,1,719),advance(first,1,720),advance(first,1,1260)];
  let raw,quota=Infinity,retries=0;
  const disk={
    getItem:()=>raw,
    setItem(_,text) {
      if(text.length>quota) {
        retries++;
        throw Object.assign(new Error('Full'),{name:'QuotaExceededError'});
      }
      raw=text;
    },
  };
  assert.equal(saveRun(disk,first,emptyMeta()).error,null);
  quota=raw.length*3.5;
  for(const [i,s] of moments.entries()) assert.equal(writeSlot(disk,i+1,s),null);
  assert.ok(retries>0);
  const loaded=loadSave(disk);
  assert.equal(loaded.error,null);
  assert.deepEqual(loaded.run.journey.live,first.journey.live);
  assert.equal(loaded.run.player.stats.money,first.player.stats.money);
  const target=pick(first,'go');
  for(const [i,s] of moments.entries()) {
    const restored=readSlot(disk,i+1);
    assert.deepEqual(restored.journey.live,s.journey.live);
    assert.deepEqual(plans(restored),plans(s));
    assert.equal(restored.player.stats.money,s.player.stats.money);
    const next=pick(restored,'go');
    assert.equal(next.coursework,target.coursework);
    assert.deepEqual(next.player.stats,target.player.stats);
    assert.deepEqual(next.ledger,target.ledger);
  }
});

test('an otherwise quiet season opens only the current month for intervention',()=>{
  const s=book(pick(lab,'check'),4,1,0,'shift');
  delete s.journey.live;
  s.tempo='season';
  s.report.monthsCovered=3;
  beginCampus(s);
  assert.equal(s.tempo,'month');
  assert.equal(s.report.monthsCovered,1);
  const skipped=pick(s,'go');
  assert.equal(scene(skipped).kind,'course');
  assert.equal(skipped.month,1);
  assert.equal(planAt(skipped,4,1,0).result,undefined);
  assert.equal(skipped.player.stats.money,s.player.stats.money+387);
});

test('a health crisis interrupts the next month before the next shift can pay out',()=>{
  const first=book(book(lab,0,1,0,'shift'),4,1,0,'shift');
  const noon=advance(pick(first,'check'),1,720);
  noon.player.stats.health=1;
  const crisis=reload(pick(noon,'go'));
  assert.equal(scene(crisis).kind,'crisis');
  assert.equal(crisis.crisis.resolved,false);
  assert.equal(crisis.journey.live,undefined);
  assert.deepEqual(plans(crisis).map(a=>a.result),['done',undefined]);
  assert.equal(crisis.player.stats.money,noon.player.stats.money+387);
  assert.throws(()=>advance(crisis,1,720));
});

test('week and deadline-day films stop on the last civil date of that turn',()=>{
  for(const [tempo,dayIndex,start,end] of [['week',0,8,14],['day',0,8,9],['day',1,10,10]]) {
    const s=pick(lab,'check');
    Object.assign(s,{tempo,week:1,dayIndex});
    beginCampus(s);
    assert.deepEqual(s.journey.live,{day:start,minute:480});
    assert.equal(periodEnd(s),end);
    const later=tempo==='week'?2:1;
    const plansMade=book(book(s,1,end,2,'study'),later,end+1,2,'study');
    const done=reload(advance(plansMade,end,1320));
    assert.deepEqual(plans(done).map(a=>a.result),['done',undefined]);
    assert.equal(done.coursework,s.coursework+4);
    assert.equal(done.week,1);
    assert.equal(done.dayIndex,dayIndex);
    assert.throws(()=>advance(done,end+1,480));
  }
});

test('only a forward clock on an active film can settle a receipt or survive save validation',()=>{
  const s=pick(book(lab,0,1,0,'shift'),'check');
  const paid=advance(s,1,720);
  const later=advance(paid,2,480);
  // Stale desktop controls cannot reset the paid checkpoint, change the
  // chosen focus, or commit the month without completing the campus page.
  for(const action of [{type:'PLAN',id:'rest'},{type:'CONTINUE'},{type:'CONTINUE',cinema:true}])
    assert.throws(()=>dispatch(paid,action));
  assert.equal(paid.focus,'coursework');
  assert.deepEqual(paid.journey.live,{day:1,minute:720});
  assert.equal(paid.player.stats.money,s.player.stats.money+44);
  assert.throws(()=>advance(lab,1,720));
  assert.throws(()=>advance(paid,1,719));
  assert.throws(()=>advance(later,1,1320));
  assert.throws(()=>advance(pick(paid,'go'),1,720));
  for(const [day,minute] of [[0,720],[1,479],[1,1321],[31,480],[1.5,720],[2,480.5]]) {
    assert.throws(()=>advance(s,day,minute));
    const broken=structuredClone(s);
    broken.journey.live={day,minute};
    assert.equal(validRun(broken),false);
  }
  for(const [state,minute] of [[s,720],[paid,719]]) {
    const broken=structuredClone(state);
    broken.journey.live.minute=minute;
    assert.equal(validRun(broken),false);
  }
  for(const change of [{stage:'crisis'},{event:'illness'},{pushback:{id:'busy'}},{focus:null},{week:4}]) {
    const interrupted={...s,...change};
    assert.equal(validRun(interrupted),false);
    assert.throws(()=>advance(interrupted,1,720));
  }
  assert.equal(planAt(s,0,1,0).result,undefined);
  assert.equal(later.player.stats.money,s.player.stats.money+44);
});
