import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick,start } from './reader-helpers.js';
import { setPlan,movePlan,useTime,repeatPlan } from '../src/engine/agenda.js';
import {
  dayOfWeek,weekFor,firstDay,lastDay,nowTick,tickFor,today,lockedAt,
  planAt,plans,planToken,blockValue,breakHealth,interruptedTask,canPlan,validAgenda,hearing,weeklyCopies,
  periodOf,lastMonth,
} from '../src/data/agenda.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { entryText } from '../src/engine/state.js';
import { purchase } from '../src/engine/pocket.js';
import { respond } from '../src/ui/phone.js';
import { agenda,selectDay,planSummary } from '../src/ui/agenda.js';
import { chapterView } from '../src/ui/chapter.js';
import { validRun,loadSave,saveRun,emptyMeta } from '../src/engine/save.js';
import { recordOf } from '../src/data/yearbook.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';
import { enterJourney,leaveJourney } from '../src/engine/journey.js';
import { dispatch } from '../src/engine/game.js';
import { choiceUnavailable,templateById } from '../src/engine/events.js';
import { pushbacks } from '../src/data/minigames.js';

const book=(s,week,day,slot,id,turn=planToken(s))=>setPlan(s,{turn,week,day,slot,id});
const reload=s=>{
  const storage=new Map();
  const local={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  assert.equal(saveRun(local,s,emptyMeta()).error,null);
  const loaded=loadSave(local);
  assert.equal(loaded.error,null);
  return loaded.run;
};

test('the calendar follows the cohort, real weekdays, leap dates and five working ticks in each period',()=>{
  const s=readUntil(1,'friday');
  assert.equal(dayOfWeek(s,0,1),5);
  assert.equal(lastDay(s,3),30);
  assert.equal(lastDay(s,4*41+3),29);
  assert.equal(lockedAt(s,0,6,0),'lab');
  assert.equal(lockedAt(s,3,22,1),'advisor');
  assert.equal(lockedAt(s,2,15,1),'');
  const exam=hearing(s,s.milestones.prelimMonth);
  assert.equal(exam.kind,'prelim');
  const week=weekFor(s.milestones.prelimMonth,exam.day);
  assert.equal(lockedAt(s,week,exam.day,1),'prelim');
  assert.equal(lockedAt(s,week,exam.day,2),'');
  s.flags.secondCycle=true;
  assert.equal(dayOfWeek(s,0,1),6);
  assert.equal(lastDay(s,4*41+3),28);
  for(const month of [0,5,7,41]) for(let w=0;w<4;w++) for(let i=0;i<5;i++) {
    Object.assign(s,{month,week:w,dayIndex:i});
    const day=today(s),period=weekFor(month,day);
    assert.equal(period,month*4+w);
    assert.equal(tickFor(s,period,day),nowTick(s));
    if(i>0) assert.equal(lockedAt(s,period,day-1,2),'past');
  }
});

test('calendar separates tentative review months from timed invitations and retires a submitted rebuttal',()=>{
  const s=readUntil(1,'friday4');
  const todo=agenda(s,{calendarList:true});
  assert.match(todo,/Sep 2031.*Paper 02 · SODAstream · Reviews.*Oct 2031.*SODAstream · Decision/);
  assert.doesNotMatch(agenda(s,{}),/SODAstream/);
  const next=agenda(s,{calendar:{month:36,day:1}});
  assert.match(next,/Paper 02 · SODAstream · Reviews/);
  assert.doesNotMatch(next,/SODAstream · Decision/);
  const review=readUntil(s,'review');
  assert.equal(lockedAt(review,144,1,1),'');
  try {
    setAppLanguage('zh');
    assert.match(agenda(review,{}),/稿件 02 · SODAstream · 返评/);
    const replied=pick(review,'careful');
    const after=agenda(replied,{calendarList:true});
    assert.doesNotMatch(after,/SODAstream · 返评/);
    assert.match(after,/SODAstream · 出结果/);
  } finally {setAppLanguage('en');}
});

test('adding or removing a second booking preserves the first until an explicit move',()=>{
  const s=readUntil(1,'labLoop');
  const first=book(s,0,1,1,'study');
  assert.equal(s.journey.agenda,undefined);
  assert.equal(first.rng,s.rng);
  assert.deepEqual(scene(first),scene(s));
  assert.deepEqual(first.player,s.player);
  assert.throws(()=>book(first,0,2,2,'break',planToken(s)));
  for(const args of [[0,6,0,'study'],[3,22,1,'friend'],[2,23,1,'study'],[3,31,1,'study'],
    [0,7,3,'paper'],[8,1,0,'study'],[-1,27,0,'study'],[0,1,1,'unknown'],[0,5,2,'clear']])
    assert.throws(()=>book(first,...args));
  const other=book(first,0,7,2,'break');
  assert.equal(other.journey.agenda.length,2);
  assert.deepEqual(plans(other,0).map(a=>a.id),['study','break']);
  assert.equal(planAt(other,0).id,'break');
  assert.deepEqual(selectDay(other,0,7),{month:0,day:7,slot:2});
  const removed=book(other,0,7,2,'clear');
  assert.deepEqual(removed,first);
  const moved=movePlan(removed,{turn:planToken(removed),week:0,day:1,slot:1,toWeek:0,toDay:7,toSlot:2});
  assert.equal(moved.journey.agenda.length,1);
  assert.equal(planAt(moved,0,7,2).id,'study');
  assert.equal(moved.rng,s.rng);
  assert.deepEqual(scene(moved),scene(s));
  const clear=book(moved,0,7,2,'clear');
  assert.deepEqual(plans(clear),[]);
  assert.deepEqual(clear.journey.agenda,[]);
  const future=book(clear,5,8,1,'jobs');
  const next=pick(reload(future),'check');
  assert.equal(next.month,1);
  assert.equal(planAt(next,5).result,undefined);
  const cancelled=book(next,5,8,1,'clear');
  assert.deepEqual(plans(reload(cancelled)),[]);
  assert.throws(()=>book(cancelled,0,1,1,'study'));
});

test('one-tap repeats keep the weekday and time, skip occupied slots and meetings, and undo only their copies',()=>{
  const first=book(readUntil(1,'labLoop'),0,1,1,'study');
  const source=planAt(first,0);
  const repeat=s=>repeatPlan(s,{...source,turn:planToken(s)});
  const undo=(s,added)=>repeatPlan(s,{...source,turn:planToken(s)},added);
  assert.equal(lockedAt(first,3,22,1),'advisor');
  assert.deepEqual(weeklyCopies(first,source).map(c=>c.day),[8,15]);
  const {run,added}=repeat(first);
  assert.deepEqual(plans(run).map(c=>c.day),[1,8,15]);
  assert.deepEqual(undo(run,added).run,first);
  assert.throws(()=>repeat(run));
  assert.throws(()=>undo(book(run,1,8,1,'paper'),added));
  const scheduled=book(first,1,10,0,'friend');
  const copy=repeat(scheduled);
  assert.deepEqual(copy.added.map(c=>c.day),[8,15]);
  assert.deepEqual(planAt(copy.run,1,10,0),planAt(scheduled,1,10,0));
  assert.deepEqual(undo(copy.run,copy.added).run,scheduled);
  const overlap=book(scheduled,1,8,1,'paper');
  const skip=repeat(overlap);
  assert.deepEqual(skip.added.map(c=>c.day),[15]);
  assert.deepEqual(undo(skip.run,skip.added).run,overlap);
  const student=pick(reload(run),'check');
  const normal=pick(reload(first),'check');
  assert.equal(student.coursework,normal.coursework+3);
  assert.equal(recordOf(student).keptHours,6);
  assert.ok(plans(student).every(a=>a.result==='done'));
});

test('the real first month applies the scheduled two hours once. Its calendar is bilingual',()=>{
  const s=readUntil(1,'labLoop');
  const month=(id,slot=0)=>pick(book(s,0,1,slot,id),'check');
  const free=pick(s,'check'),study=month('study'),paper=month('paper',2),rest=month('break'),job=month('jobs');
  assert.equal(study.coursework,free.coursework+4);
  assert.equal(paper.projects.at(-1).progress,free.projects.at(-1).progress+4);
  assert.ok(paper.player.stats.health<free.player.stats.health);
  assert.equal(rest.player.stats.health,free.player.stats.health+4);
  assert.equal(job.career,free.career+3);
  assert.equal(study.journey.pages.at(-1).elapsed,4);
  assert.equal(planAt(study,0).result,'done');
  const loaded=reload(study);
  assert.deepEqual(loaded.journey.agenda,study.journey.agenda);
  assert.throws(()=>book(loaded,0,1,0,'clear'));
  assert.match(agenda(loaded,{}),/j-digest[\s\S]*Coursework \+4/);
  setAppLanguage('zh');
  try {
    assert.match(planSummary(loaded),/复习功课.*已完成/);
    assert.match(agenda(loaded,{}),/课程 \+4/);
  } finally {setAppLanguage('en');}
  const note=loaded.history[planAt(loaded,0).note];
  assert.match(entryText(loaded,note),/Coursework \+4/);
});

test('one calendar period has five simulation ticks. Leave and a moved meeting cannot give duplicate credit',()=>{
  let s=readUntil(7,'friday');
  s=book(s,0,1,1,'friend');
  assert.equal(lockedAt(s,0,1,1),'');
  s.cadence.oneOnOne='weekly';
  assert.equal(lockedAt(s,0,1,1),'advisor');
  assert.match(agenda(s,{}),/Conflict/);
  assert.throws(()=>book(s,0,1,1,'study'));
  const r=book(s,0,7,2,'study');
  assert.equal(planAt(r,0).id,'study');
  useTime(s,1,0);
  assert.equal(planAt(s,0).result,'moved');
  const start=r.coursework;
  useTime(r,.8,0);
  assert.equal(planAt(r,0).result,undefined);
  r.dayIndex=4;
  useTime(r,.2,0);
  assert.equal(planAt(r,0).result,'done');
  useTime(r,.2,0);
  assert.equal(r.coursework,start+4);
  let t=readUntil(1,'friday');
  for(let week=0;week<5;week++) t=book(t,week,firstDay(week),2,'study');
  assert.deepEqual([0,1,2,3,4].map(w=>blockValue(t,w,'study')),[4,2,1,1,4]);
  t.leaveWeeks=1;
  assert.equal(lockedAt(t,0,1,1),'leave');
  assert.throws(()=>book(t,0,3,1,'practice'));
  const before=t.coursework;
  useTime(t,4,1);
  assert.deepEqual(plans(t).map(a=>a.result),['leave','done','done','done',undefined]);
  assert.equal(t.coursework,before+7);
});

function clash(pace='story') {
  const fall=readUntil(start(1,pace),'friday1');
  return readUntil(book(fall,20,7,2,'break'),'meeting');
}
test('real advisor clash has a fixed time, a visible consequence and a price for declining, even on fast reading',()=>{
  for(const pace of ['story','quick']) {
    const s=reload(clash(pace));
    const a=interruptedTask(s);
    assert.equal(a.id,'break');
    assert.equal(lockedAt(s,20,7,2),'summons');
    assert.match(chapterView(s,scene(s)).body,/19:00.*Time off/);
    const ui=agenda(s,{});
    assert.match(ui,/Locked by the organizer/);
    assert.match(ui,/data-day="7" data-slot="2"[^>]+disabled/);
    assert.doesNotMatch(ui,/data-action="journey-schedule"/);
    assert.throws(()=>book(s,20,7,2,'clear'));
    const earlier=book(s,20,1,0,'jobs');
    assert.equal(planAt(earlier,20,1,0).id,'jobs');
    assert.deepEqual(interruptedTask(earlier),a);
    assert.equal(lockedAt(earlier,20,7,2),'summons');
    assert.throws(()=>book(earlier,20,7,2,'clear'));
    const go=pick(s,'go'),no=pick(s,'decline');
    assert.equal(planAt(go,20).result,'lost');
    assert.equal(planAt(no,20).result,'done');
    assert.ok(go.relationship.trust>no.relationship.trust);
    assert.ok(no.player.stats.health>go.player.stats.health);
    assert.match(agenda(go,{}),/j-digest is-lost/);
    assert.equal(recordOf(go).lost,1);
    assert.equal(recordOf(no).keptHours,2);
    assert.ok(validRun(go) && validRun(no));
    assert.deepEqual(s.summons.block,{week:20,day:7,slot:2});
  }
});

test('a late calendar edit cannot redirect an existing summons from the desktop',()=>{
  const initial=clash();
  leaveJourney(initial);
  delete initial.journey.agenda;
  delete initial.summons.block;
  const s=enterJourney(initial);
  assert.equal(lockedAt(s,20,1,1),'summons');
  const edited=book(s,20,7,2,'friend');
  assert.equal(lockedAt(edited,20,1,1),'summons');
  assert.equal(lockedAt(edited,20,7,2),'');
  assert.equal(interruptedTask(edited),undefined);
  assert.equal(scene(edited).token,scene(s).token);
});

test('a conference books the week once, including a return to the same calendar page from an older save',()=>{
  let s=readUntil(1,'nextPaper');
  s=readUntil(book(s,56,1,2,'break'),'trip');
  assert.equal(planAt(s,56).result,'trip');
  const logSize=s.history.filter(x=>x.text.includes('home time zone')).length;
  delete s.journey.awayWeek;
  const home=pick(reload(s),'learn');
  assert.equal(home.month,14);
  assert.equal(home.week,0);
  assert.equal(lockedAt(home,56,1,2),'trip');
  assert.throws(()=>book(home,56,2,2,'study'));
  assert.doesNotMatch(agenda(home,{}),/data-action="journey-schedule"|Scheduled · Time off/);
  assert.equal(home.history.filter(x=>x.text.includes('home time zone')).length,logSize);
  assert.equal(planAt(book(home,57,9,2,'study'),57).id,'study');
});

test('the calendar keeps room for later months while the desktop advances without turning reader pages',()=>{
  let s=readUntil(7,'friday');
  leaveJourney(s);
  delete s.journey;
  s=enterJourney(s);
  for(let w=0;w<8;w++) s=book(s,w,firstDay(w),2,'friend');
  assert.equal(s.journey.pages.length,0);
  leaveJourney(s);
  s=dispatch(s,{type:'PLAN',id:'rest'});
  s=dispatch(s,{type:'CONTINUE'});
  for(let i=0;i<20 && s.month===0;i++) {
    if(s.stage==='report') s=dispatch(s,{type:'DISMISS_REPORT'});
    else if(s.stage==='pushback') s=dispatch(s,{type:'PUSHBACK',id:pushbacks.find(p=>p.id===s.pushback.id).options[0].id});
    else if(s.stage==='event') {
      const option=templateById[s.event].choices.find(c=>!c.ending && !choiceUnavailable(s,c));
      s=dispatch(s,{type:'CHOICE',id:option.id});
    } else assert.fail(s.stage);
  }
  assert.equal(s.month,1);
  s=enterJourney(reload(s));
  const next=book(s,8,1,2,'break');
  assert.equal(plans(next).length,9);
  assert.equal(plans(next).filter(x=>x.result).length,4);
  assert.ok(validRun(next));
});

test('an unopened decision blocks planning. Invalid timestamps and borrowed receipts cannot pass as completed work',()=>{
  const sealed=readUntil(1,'paper');
  assert.equal(canPlan(sealed),false);
  assert.equal(agenda(sealed,{}),'');
  assert.throws(()=>book(sealed,sealed.month*4+3,28,2,'break'));
  let s=readUntil(1,'labLoop');
  s=purchase(s,{id:'bowl',turn:scene(s).token});
  s=pick(book(book(s,0,1,0,'study'),1,8,0,'study'),'check');
  assert.ok(validRun(s));
  const invalid=edit=>{
    const f=structuredClone(s);
    edit(f.journey.agenda[0],f);
    assert.equal(validAgenda(f),false);
    assert.equal(validRun(f),false);
  };
  invalid(a=>a.slot=7);
  invalid(a=>a.day=22);
  invalid(a=>a.note=-1);
  invalid(a=>a.note=s.journey.agenda[1].note);
  invalid(a=>a.note=s.journey.purchases[0].note);
  invalid(a=>{ delete a.result; delete a.note; });
  invalid(a=>a.result='imagined');
  invalid((a,f)=>f.summons={from:'advisor',block:{week:-1,day:41,slot:0}});
  invalid((a,f)=>f.journey.agenda.push({...a}));
});

test('one click in the yearbook reconstructs a phone reply, a receipt and a cross-page calendar cancellation',()=>{
  let s=readUntil(1,'friday');
  s=book(s,1,10,2,'friend');
  s=purchase(s,{id:'bowl',turn:scene(s).token});
  s=respond(s,{service:'outlook',id:'piano',turn:scene(s).token});
  s=readUntil(s,'labLoop');
  s=book(book(s,0,1,0,'study'),1,10,2,'clear');
  const end=reload(readUntil(s,'end'));
  assert.ok(forkIndex(end)>s.journey.pages.length);
  const it=rewind(end);
  let next;
  do next=it.next(); while(!next.done);
  const back=next.value;
  assert.equal(back.journey.pages.length,forkIndex(end));
  assert.deepEqual(end.journey.agenda,back.journey.agenda);
  assert.deepEqual(end.journey.purchases,back.journey.purchases);
  assert.deepEqual(end.journey.phone.actions,back.journey.phone.actions);
  assert.equal(plans(back).length,1);
  assert.equal(planAt(back,0).result,'done');
  assert.ok(validRun(back));
});

test('a late-night term limits recovery, even when the same schedule is opened on the desktop',()=>{
  let s=pick(readUntil(1,'term'),'sprint');
  const w=periodOf(s);
  assert.equal(w%4,0);
  assert.equal(breakHealth(s,w),2);
  assert.match(agenda(s,{calendar:selectDay(s)}),/Crunch · health \+2/);
  const a=book(s,w,1,2,'break');
  s=repeatPlan(a,{...planAt(a,w),turn:planToken(a)}).run;
  assert.deepEqual(plans(s).map(x=>breakHealth(s,x.week)),[2,1,0,0]);
  leaveJourney(s);
  const before=s.player.stats.health;
  useTime(s,4,0);
  assert.equal(s.player.stats.health,before+3);
  assert.equal(new Set(plans(s).map(x=>entryText(s,s.history[x.note]))).size,4);
  assert.equal(breakHealth(s,(s.month+12)*4),4);
});

test('one evening still in the calendar comes back in the yearbook without earning work credit',()=>{
  let s=readUntil(1,(_,m)=>m.key==='defense' && m.kind==='exam');
  assert.equal(s.week,4);
  assert.doesNotMatch(agenda(s,{}),/aria-current="date"/);
  assert.match(agenda(s,{}),/Planning starts in/);
  const w=lastMonth(s)*4+3;
  s=readUntil(book(s,w,lastDay(s,w),2,'break'),'end');
  assert.equal(planAt(s,w).result,'closed');
  assert.equal(recordOf(s).keptHours,0);
  const time=()=>bookPages(s).find(card=>card.kind==='time');
  assert.match(time().body,/Feb 28, 19:00.*delete the end time/);
  try {
    setAppLanguage('zh');
    assert.match(time().body,/2 月 28 日.*19:00.*结束时间/);
  } finally {setAppLanguage('en');}
});
