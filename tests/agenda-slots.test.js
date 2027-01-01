import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick } from './reader-helpers.js';
import { planAt, plans, planToken, firstDay, validAgenda, blockValue, monthVersion } from '../src/data/agenda.js';
import { studyAhead } from '../src/data/course-load.js';
import { movePlan, setPlan, blockReason, forecast, repeatPlan, useTime } from '../src/engine/agenda.js';
import { repeatPreview, seriesToken } from '../src/engine/plan-series.js';
import { presetMenu, applyPreset, presetState } from '../src/engine/agenda-presets.js';
import { applyAppTask, appSlots } from '../src/engine/app-work.js';
import { createProject } from '../src/engine/paper.js';
import { activeProject } from '../src/engine/state.js';
import { enterJourney, leaveJourney } from '../src/engine/journey.js';
import { validRun, emptyMeta, loadSave, saveRun } from '../src/engine/save.js';
import { forkIndex, rewind } from '../src/ui/rewind.js';

const start=readUntil(1,'friday');
const book=(s,week,day,slot,id,extra={})=>setPlan(s,{turn:planToken(s),week,day,slot,id,...extra});
const move=(s,week,day,slot,toWeek,toDay,toSlot)=>movePlan(s,{turn:planToken(s),week,day,slot,toWeek,toDay,toSlot});
function reload(s) {
  const data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  const loaded=loadSave(storage);
  assert.equal(loaded.error,null);
  return loaded.run;
}

test('three bookings on one date settle in clock order and a later booking survives the first tick',()=>{
  let s=book(start,0,1,2,'study');
  s=book(book(s,0,7,2,'friend'),0,1,1,'jobs');
  s=reload(book(s,0,1,0,'study'));
  const day=plans(s,0,1);
  assert.deepEqual(day.map(a=>a.slot),[0,1,2]);
  assert.deepEqual(day.map(a=>blockValue(s,0,a.id,4,1,a.slot)),[4,2,1]);
  assert.equal(forecast(s,day[1]).career,2);
  assert.equal(forecast(s,day[2]).coursework,1);
  const before=s.history.length;
  assert.equal(studyAhead(s),false);
  useTime(s,.2,0);
  assert.equal(studyAhead(s),true);
  assert.equal(s.coursework,start.coursework+5);
  assert.equal(s.career,start.career+2);
  assert.deepEqual(day.map(a=>a.note),[before,before+1,before+2]);
  assert.equal(planAt(s,0,7,2).result,undefined);
  assert.throws(()=>book(s,0,1,0,'clear'));
  const changed=book(reload(s),0,7,2,'break');
  assert.deepEqual(plans(changed,0,1),day);
  useTime(changed,1,0);
  assert.equal(planAt(changed,0,7,2).note,before+3);
  assert.equal(changed.coursework,s.coursework);
  assert.equal(changed.history.length,before+4);
  assert.ok(validRun(changed));
});

test('moving an appointment is atomic, releases only its own hold and keeps the selected peer or manuscript',()=>{
  const ref=start.peers[1].id;
  const s=book(book(start,0,1,0,'coffee',{ref}),0,1,2,'friend');
  s.player.stats.money=5;
  const before=structuredClone(s);
  for(const target of [[0,1,0],[0,1,2],[0,6,0],[8,1,0],[0,8,2]]) {
    assert.throws(()=>move(s,0,1,0,...target));
    assert.deepEqual(s,before);
  }
  assert.throws(()=>book(s,0,1,1,'coffee'));
  const moved=move(s,0,1,0,0,1,1);
  assert.equal(planAt(moved,0,1,0),undefined);
  assert.equal(planAt(moved,0,1,1).ref,ref);
  assert.deepEqual(planAt(moved,0,1,2),planAt(s,0,1,2));
  assert.equal(moved.player.stats.money,5);
  assert.deepEqual(s,before);
  const work=book(readUntil(1,'course'),4,1,2,'crunch');
  const project=activeProject(work).id;
  createProject(work,{kind:'side'});
  assert.notEqual(activeProject(work).id,project);
  const busy=book(work,4,1,0,'break');
  assert.throws(()=>book(busy,4,2,2,'crunch'));
  assert.throws(()=>book(busy,5,8,2,'crunch'));
  const rescheduled=move(busy,4,1,2,5,8,2);
  assert.equal(planAt(rescheduled,5,8,2).project,project);
  assert.equal(planAt(rescheduled,4,1,0).id,'break');
});

test('same-day spending is reserved across repeats and paid in chronological order after a shortfall',()=>{
  let s=book(start,0,1,2,'coffee');
  s=book(book(s,1,10,2,'friend'),1,8,0,'laundry');
  s.player.stats.money=14;
  const source=planAt(s,0,1,2);
  const {run,added}=repeatPlan(s,{...source,turn:planToken(s)});
  assert.deepEqual(added,repeatPreview(s,source));
  assert.deepEqual(added.map(a=>a.day),[8]);
  assert.deepEqual(repeatPlan(run,{...source,turn:planToken(run)},added).run,s);
  assert.equal(blockReason(run,{id:'laundry',week:1,day:8,slot:1}),'money');
  assert.equal(blockReason(run,{id:'laundry',week:1,day:8,slot:2}),'');
  run.player.stats.money=9;
  useTime(run,2,0);
  assert.deepEqual(plans(run).map(a=>a.result),['done','done','rest','done']);
  assert.equal(planAt(run,1,8,2).reason,'money');
  assert.equal(run.player.stats.money,0);
  assert.deepEqual(plans(reload(run)),plans(run));
});

test('a busy week discounts the first workshop but only real repeats lose the skill credit',()=>{
  const s=book(book(book(start,0,1,0,'friend'),0,1,1,'writing'),0,2,2,'writing');
  const first=planAt(s,0,1,1),second=planAt(s,0,2,2);
  assert.equal(forecast(s,first).writing,2);
  assert.equal(forecast(s,second).writing,undefined);
  useTime(s,1,0);
  assert.equal(s.player.skills.writing,start.player.skills.writing+2);
  assert.equal(first.result,'done');
  assert.equal(second.result,'done');
});

test('an app can offer a free time in a full spread of weeks without displacing another appointment',()=>{
  const base=structuredClone(start);
  leaveJourney(base);
  delete base.journey;
  let s=enterJourney(base);
  assert.equal(s.journey.pages.length,0);
  for(let w=0;w<8;w++) s=book(s,w,firstDay(w),2,'friend');
  s=book(s,0,1,1,'jobs');
  const coffee=appSlots(s,'slack').find(a=>a.id==='coffee');
  assert.equal(coffee.week,0);
  assert.equal(planAt(s,0,coffee.day,coffee.slot),undefined);
  const request={...coffee,kind:'book',service:'slack'};
  const booked=reload(applyAppTask(s,request));
  assert.equal(plans(booked).length,10);
  assert.equal(planAt(booked,0,coffee.day,coffee.slot).ref,coffee.ref);
  for(const a of plans(s)) assert.deepEqual(planAt(booked,a.week,a.day,a.slot),a);
  assert.throws(()=>applyAppTask(booked,request));
  const duplicate=structuredClone(booked);
  duplicate.journey.agenda.push({...planAt(booked,0,1,2),id:'paper'});
  assert.equal(validAgenda(duplicate),false);
  for(const bySlot of [undefined,false,1]) {
    const invalid=structuredClone(booked);
    invalid.journey.agenda.at(-1).bySlot=bySlot;
    assert.equal(validRun(invalid),false);
  }
});

test('month presets preserve all existing slots and reject undo after an edit hidden behind a later booking',()=>{
  const base=book(book(start,0,1,0,'friend'),0,1,2,'study');
  const choice=presetMenu(base).options.find(o=>o.id==='rest');
  const {run,preset}=applyPreset(base,choice);
  assert.deepEqual(preset.added.map(a=>a.week),[1,2,3]);
  assert.deepEqual(plans(run,0),plans(base));
  const saved=reload(run);
  assert.deepEqual(presetState(saved),preset);
  const undo={id:'undo',turn:seriesToken(saved,preset.added)};
  assert.deepEqual(applyPreset(saved,undo,preset).run,reload(base));
  const changed=book(saved,0,1,0,'jobs');
  assert.equal(planToken(changed),planToken(run));
  assert.notEqual(monthVersion(changed,0),monthVersion(run,0));
  assert.throws(()=>applyPreset(changed,undo,preset));
  assert.equal(planAt(changed,0,1,2).id,'study');
});

test('legacy moves stay superseded through modern edits, save reload and a yearbook rewind',()=>{
  const legacy=(s,day,slot,id)=>book(s,0,day,slot,id,{replay:true,page:s.journey.pages.length,rules:1});
  let s=readUntil(legacy(start,1,0,'study'),'labLoop');
  s=reload(legacy(s,4,2,'friend'));
  assert.equal(s.journey.agenda.length,2);
  assert.equal(planAt(s,0,1,0),undefined);
  assert.equal(planAt(s,0,4,2).id,'friend');
  s=book(s,0,4,1,'study');
  s=move(s,0,4,2,0,4,0);
  s=book(s,0,4,2,'jobs');
  s=reload(book(s,0,4,2,'clear'));
  assert.deepEqual(plans(s).map(a=>a.id),['friend','study']);
  assert.equal(planAt(s,0,1,0),undefined);
  assert.equal(planAt(s,0,4,2),undefined);
  const done=pick(s,'check');
  assert.deepEqual(plans(done).map(a=>a.result),['done','done']);
  const end=reload(readUntil(done,'end'));
  assert.ok(forkIndex(end)>s.journey.pages.length);
  const it=rewind(end);
  let step;
  do step=it.next(); while(!step.done);
  const back=step.value;
  assert.ok(validRun(back));
  assert.deepEqual(back.journey.agenda,done.journey.agenda);
  for(const a of plans(done)) assert.deepEqual(back.history[a.note],done.history[a.note]);
});
