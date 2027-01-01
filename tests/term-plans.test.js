import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick } from './reader-helpers.js';
import { weekFor,monthFor,plans,planAt,planToken,validAgenda,dayOfWeek,canPlan } from '../src/data/agenda.js';
import { isTeachingTerm } from '../src/data/calendar.js';
import { routineFor,daysOff,sameWindow } from '../src/data/term-plans.js';
import { setPlan,movePlan } from '../src/engine/agenda.js';
import { routineSources,startRoutine,changeRoutine,stopRoutine,previewRoutines,routineToken,rollRoutines } from '../src/engine/routines.js';
import { trialStorage } from '../src/dev/chapters.js';
import { saveRun,loadSave,validRun,emptyMeta } from '../src/engine/save.js';
import { forks,rewind } from '../src/ui/rewind.js';
import { agenda } from '../src/ui/agenda.js';

const september=readUntil(1,'lab1');
const request=(month,day,slot,id)=>({week:weekFor(month,day),day,slot,id});
const book=(s,...args)=>setPlan(s,{...request(...args),turn:planToken(s)});
const get=(s,m,d,t)=>planAt(s,weekFor(m,d),d,t);
const repeat=(s,every,month=0,day=1,slot)=>startRoutine(s,{month,day,every,slot,turn:routineToken(s)});
const edit=(s,...args)=>changeRoutine(s,{...request(...args),turn:planToken(s)});
function reload(s) {
  const box=trialStorage();
  assert.ok(validRun(s));
  assert.ifError(saveRun(box,s,emptyMeta()).error);
  const {run,error}=loadSave(box);
  assert.ifError(error);
  assert.deepEqual(run.journey.agenda,s.journey.agenda);
  assert.deepEqual(run.journey.routines,s.journey.routines);
  return run;
}

test('weekly uses all five civil Fridays, skips a one-on-one and never overwrites a manual plan',()=>{
  let s=book(book(book(september,0,1,1,'study'),0,2,2,'friend'),0,15,1,'jobs');
  const before=structuredClone(s);
  const result=repeat(s,'week');
  assert.deepEqual(before,s);
  const {run,added,skipped}=result;
  assert.equal(result.count,2);
  assert.deepEqual(added.filter(a=>a.slot===1).map(a=>a.day),[8,29,6,13,20]);
  assert.deepEqual(skipped.map(a=>[a.day,a.reason]),[[15,'busy'],[22,'advisor'],[27,'advisor']]);
  assert.equal(get(run,0,15,1).id,'jobs');
  assert.equal(get(run,0,29,1).rule,0);
  assert.equal(get(run,0,30,2).rule,1);
  assert.equal(run.rng,s.rng);
  assert.ok(agenda(run,{calendar:{month:0,day:1,view:'week',terms:true}}).includes('One-on-one'));
  assert.equal(routineSources(run,{every:'week',month:0,day:1}).length,0);
  assert.throws(()=>startRoutine(run,{month:0,day:1,every:'day',turn:routineToken(s)}));
  assert.deepEqual(previewRoutines(run).skipped,skipped);
  assert.deepEqual(added,plans(reload(run)).filter(a=>a.rule!=null));
});

test('one date, a whole week or a whole month can repeat. Never project to a shorter month or through a university break',()=>{
  const example=book(book(september,0,7,0,'friend'),0,1,2,'study');
  const {run}=repeat(example,'day');
  assert.ok(plans(run).every(a=>a.slot===2 || a.day===7));
  assert.equal(get(run,0,4,2),undefined);
  assert.ok(get(run,0,2,2));
  assert.deepEqual(daysOff(run,2),new Set([23,24,25,26]));
  assert.equal(daysOff(run,3),null);
  assert.equal(daysOff(run,6).size,7);
  for(const m of [8,9,10,11]) assert.equal(daysOff(run,m),null);
  const oct=book(book(pick(september,'check'),1,31,2,'break'),1,12,1,'study');
  const {run:monthly}=repeat(oct,'month',1);
  assert.equal(get(monthly,2,12,1).id,'study');
  assert.equal(get(monthly,2,30,2),undefined);
  assert.equal(get(monthly,2,31,2),undefined);
  assert.equal(sameWindow(september,request(0,30,2),1,1,'week'),false);
  assert.equal(sameWindow(september,request(2,1,2),1,31,'week'),true);
  const m=readUntil(reload(monthly),s=>s.month>=5);
  assert.equal(get(m,3,12,1),undefined);
  assert.equal(get(m,4,31,2).id,'break');
  assert.equal(get(m,5,28,2),undefined);
  assert.ok(get(m,4,31,2).result);
  reload(m);
});

test('exceptions survive a second fill, a move, a later edit and a reload. Stop leaves one-offs alone',()=>{
  let s=repeat(book(september,0,1,2,'paper'),'week').run;
  s=book(s,0,8,2,'clear');
  s=book(s,0,15,2,'jobs');
  s=movePlan(s,{...request(0,22,2),toWeek:3,toDay:22,toSlot:0,turn:planToken(s)});
  rollRoutines(s);
  assert.equal(get(s,0,8,2),undefined);
  assert.equal(get(s,0,22,2),undefined);
  assert.equal(get(s,0,22,0).id,'paper');
  s=edit(reload(s),0,29,2,'break');
  assert.equal(get(s,0,1,2).id,'paper');
  assert.equal(get(s,0,15,2).id,'jobs');
  assert.equal(get(s,0,29,2).id,'break');
  assert.equal(get(s,1,6,2).id,'break');
  assert.equal(routineFor(s,get(s,1,6,2)),1);
  const later=pick(reload(s),'check');
  assert.equal(get(later,0,22,0).result,'done');
  const end=edit(later,1,13,2,'clear');
  assert.ok(get(end,1,6,2));
  assert.equal(get(end,1,13,2),undefined);
  assert.equal(get(end,2,3,2),undefined);
  assert.throws(()=>stopRoutine(end,{turn:routineToken(end),rule:1}));
  assert.ok(validAgenda(reload(end)));
  const stop=stopRoutine(s,{turn:routineToken(s),rule:1});
  assert.equal(get(stop,0,29,2).id,'break');
  assert.equal(get(stop,1,6,2),undefined);
  assert.equal(get(stop,0,15,2).id,'jobs');
});

test('recurring outings reserve cash once, not imaginary future stipends. Malformed rules fail closed',()=>{
  const s=structuredClone(september);
  s.player.stats.money=55;
  s.debt=0;
  const {run,added,skipped}=repeat(book(s,0,1,2,'groceries'),'week');
  assert.equal(added.length,2);
  assert.equal(run.player.stats.money,55);
  assert.ok(skipped.some(a=>a.reason==='money'));
  for(const patch of [{day:32},{slot:4},{every:'minute'},{id:'missing'},{ref:'somebody'},
    {source:99},{page:-1},{until:12},{ended:1}]) {
    const fake=structuredClone(run);
    Object.assign(fake.journey.routines[0],patch);
    assert.ok(!validAgenda(fake),JSON.stringify(patch));
  }
  const fake=structuredClone(run);
  fake.journey.agenda.at(-1).rule=88;
  assert.equal(validRun(fake),false);
  const next=pick(reload(run),'check');
  assert.ok(plans(next).filter(a=>a.week<4).every(a=>a.result==='done'));
});

test('a calendar keeps working after summer and a rewind restores only the term rules known at the fork',()=>{
  const first=repeat(book(september,0,1,2,'break'),'week').run;
  const oct=pick(reload(first),'check');
  const changed=edit(oct,1,13,2,'friend');
  const second=readUntil(changed,s=>s.month>=13 && canPlan(s));
  const auto=plans(second).filter(a=>a.rule!=null);
  assert.ok(auto.every(a=>isTeachingTerm(monthFor(a.week)) && dayOfWeek(second,monthFor(a.week),a.day)===5));
  assert.ok(auto.some(a=>a.week>=48 && a.id==='friend' && a.result==='done'));
  const stopped=stopRoutine(second,{turn:routineToken(second),rule:1});
  const end=readUntil(reload(stopped),'end');
  const choices=forks(end);
  for(const index of [choices.find(i=>i>first.journey.pages.length && i<second.journey.pages.length),choices[1]]) {
    assert.ok(index);
    const gen=rewind(end,42,index);
    let frame=gen.next();
    while(!frame.done) frame=gen.next();
    const restored=reload(frame.value);
    assert.equal(restored.journey.routines[1].ended,index<second.journey.pages.length?undefined:second.journey.pages.length);
    assert.deepEqual(restored.journey.agenda.filter(a=>a.result==='done').map(a=>a.note),
      end.journey.agenda.filter(a=>a.result==='done' && a.note<restored.history.length).map(a=>a.note));
  }
});
