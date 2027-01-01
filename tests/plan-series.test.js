import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick, scene } from './reader-helpers.js';
import { dayOfWeek, lockedAt, monthFor, periodOf, plans, planAt, planToken, today, validAgenda } from '../src/data/agenda.js';
import { activityWho, setPlan, repeatPlan, blockReason, forecast, useTime } from '../src/engine/agenda.js';
import { fillWeeks, recentPlan, repeatPreview, seriesPreview, seriesToken, undoWeeks } from '../src/engine/plan-series.js';
import { createProject } from '../src/engine/paper.js';
import { activeProject } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { allWeeks, prediction, taskName } from '../src/ui/weekly.js';

const september=readUntil(1,'lab1');
const october=pick(september,'check');
const book=(s,week,day,slot,id)=>setPlan(s,{week,day,slot,id,turn:planToken(s)});
const request=(s,item)=>({...item,turn:seriesToken(s,seriesPreview(s,item))});
const reload=s=>{
  const copy=JSON.parse(JSON.stringify(s));
  assert.ok(validRun(copy));
  return copy;
};

test('fill carries a Friday across months, skips the PI and preserves independently booked weeks on undo',()=>{
  const planned=book(book(september,0,1,1,'study'),2,15,2,'break');
  const before=structuredClone(planned);
  const item=planAt(planned,0);
  const proposed=seriesPreview(planned,item);
  // Sep 22 is the fourth Friday. The fifth Friday still belongs to that
  // simulation week. The following month has no such fallback.
  assert.equal(lockedAt(planned,3,22,1),'advisor');
  assert.equal(lockedAt(planned,7,27,1),'advisor');
  assert.deepEqual(proposed.map(a=>[a.week,a.day]),[[1,8],[3,29],[4,6],[5,13],[6,20]]);
  assert.ok(proposed.every(a=>a.slot===1 && dayOfWeek(planned,monthFor(a.week),a.day)===5));
  const order=request(planned,item);
  const {run,added}=fillWeeks(planned,order);
  assert.deepEqual(added,proposed);
  assert.deepEqual(planned,before);
  assert.equal(run.rng,planned.rng);
  assert.deepEqual(run.history,planned.history);
  assert.deepEqual(run.journey.pages,planned.journey.pages);
  assert.throws(()=>fillWeeks(run,order));
  assert.deepEqual(planAt(run,2),planAt(planned,2));
  assert.equal(planAt(run,7),undefined);
  const token=seriesToken(run,added);
  assert.deepEqual(undoWeeks(reload(run),token,added),reload(planned));
  const another=book(reload(run),5,14,2,'friend');
  assert.equal(another.journey.agenda.length,run.journey.agenda.length+1);
  assert.equal(planAt(another,5,13,1).id,'study');
  assert.throws(()=>undoWeeks(another,token,added));
  const edited=book(reload(run),5,13,1,'friend');
  assert.equal(edited.journey.agenda.length,run.journey.agenda.length);
  assert.throws(()=>undoWeeks(edited,token,added));
  assert.equal(planAt(edited,5).id,'friend');
  assert.equal(planAt(edited,1).id,'study');
});

test('a completed block can be reused from the next month without editing its receipt',()=>{
  const s=reload(pick(book(september,0,1,1,'study'),'check'));
  const original=recentPlan(s);
  assert.equal(original.result,'done');
  assert.equal(original.week,0);
  const {run,added}=fillWeeks(s,request(s,original));
  assert.deepEqual(added.map(b=>b.week),[4,5,6,8,9,10]);
  assert.deepEqual(run.history,s.history);
  assert.deepEqual(planAt(run,0),original);
  assert.deepEqual(undoWeeks(run,seriesToken(run,added),added),s);
});

test('a paid outing previews only affordable dates and charges nothing at booking',()=>{
  const s=book(september,0,1,2,'coffee');
  s.player.stats.money=17;
  s.debt=2;
  const item=planAt(s,0);
  const copies=seriesPreview(s,item);
  assert.deepEqual(copies.map(a=>a.week),[1,2]);
  assert.deepEqual(repeatPreview(s,item),copies);
  assert.match(allWeeks(s,item),/Sep 8, 15 · \$10 total/);
  const repeated=repeatPlan(s,{...item,turn:planToken(s)});
  assert.deepEqual(repeated.added,copies);
  const {run,added}=fillWeeks(s,request(s,item));
  assert.deepEqual(added,copies);
  assert.deepEqual(plans(run),plans(repeated.run));
  assert.equal(run.player.stats.money,17);
  assert.deepEqual(undoWeeks(run,seriesToken(run,added),added),s);
  useTime(run,1,0);
  assert.equal(run.player.stats.money,12);
});

test('letters keep their addressee even if another professor becomes the closest contact',()=>{
  const s=readUntil(1,s=>s.phase==='playing' && s.contacts?.filter(c=>c.status==='active' && !c.advisorId).length>1 &&
    !lockedAt(s,periodOf(s),today(s),2));
  const week=periodOf(s);
  const run=book(s,week,today(s),2,'exchange');
  const item=planAt(run,week),name=taskName(run,item);
  const other=run.contacts.find(c=>c.id!==item.ref && c.status==='active' && !c.advisorId);
  other.regard=100;
  assert.equal(activityWho(run,{id:'exchange'}).id,other.id);
  const batch=fillWeeks(run,request(run,item));
  assert.ok(batch.added.length>0);
  assert.ok(plans(batch.run).every(a=>a.ref===item.ref && taskName(batch.run,a)===name));
  const changed=reload(batch.run);
  planAt(changed,batch.added[0].week).ref=other.id;
  assert.throws(()=>undoWeeks(changed,seriesToken(changed,batch.added),batch.added));
  run.contacts=run.contacts.filter(c=>c.id!==item.ref);
  assert.deepEqual(seriesPreview(run,item),[]);
});

test('repeating a reproduction or a crunch keeps the intended manuscript even after a project switch',()=>{
  for(const id of ['crunch','reproduce']) {
    const s=book(october,4,1,2,id);
    const item=planAt(s,4),paper=activeProject(s);
    createProject(s,{kind:'side'});
    assert.notEqual(activeProject(s).id,paper.id);
    const {run,added}=fillWeeks(s,request(s,item));
    assert.ok(added.length>0);
    assert.ok(plans(run).every(a=>a.project===paper.id));
    assert.deepEqual(undoWeeks(run,seriesToken(run,added),added),s);
    paper.status='Advisor Review';
    assert.deepEqual(seriesPreview(s,item),[]);
  }
});

test('an actual last-minute summons is frozen and a lost block is never a new template',()=>{
  const jan=book(readUntil(1,'friday1'),20,7,2,'break');
  const interrupted=reload(readUntil(jan,'advisor_now',{friday1:'0',term0:'reading'}));
  assert.equal(scene(interrupted).key,'advisor_now');
  const task=planAt(interrupted,20);
  assert.equal(lockedAt(interrupted,20,7,2),'summons');
  assert.equal(prediction(interrupted,task),'');
  assert.deepEqual(seriesPreview(interrupted,task),[]);
  assert.throws(()=>fillWeeks(interrupted,request(interrupted,task)));
  assert.throws(()=>book(interrupted,20,7,2,'clear'));
  const lost=reload(pick(interrupted,'go'));
  assert.equal(planAt(lost,20).result,'lost');
  assert.equal(recentPlan(lost),undefined);
  assert.deepEqual(seriesPreview(lost,planAt(lost,20)),[]);
});

test('crunch requires a manuscript and reserves alternating weeks even across a month boundary',()=>{
  assert.throws(()=>book(september,0,1,2,'crunch'));
  const source=book(october,4,1,2,'crunch');
  const paper=activeProject(source);
  const {run,added}=fillWeeks(source,request(source,planAt(source,4)));
  assert.deepEqual(added.map(a=>[a.week,a.day]),[[6,15],[8,5],[10,19]]);
  assert.deepEqual(plans(run).map(a=>a.week),[4,6,8,10]);
  assert.ok(plans(run).every(a=>a.project===paper.id && a.rules===1));
  assert.equal(blockReason(run,{week:7,id:'crunch'}),'streak');
  assert.throws(()=>book(run,7,23,2,'crunch'));
  const edge=book(october,7,22,2,'crunch');
  assert.equal(blockReason(edge,{week:8,id:'crunch'}),'streak');
  const damaged=reload(run);
  planAt(damaged,6).project='missing';
  assert.equal(validAgenda(damaged),false);
  const done=reload(readUntil(pick(reload(run),'class'),s=>plans(s).every(a=>a.result)));
  assert.ok(plans(done).every(a=>a.result==='done'));
  assert.equal(new Set(plans(done).map(a=>a.note)).size,4);
});

test('both costs and both manuscript gains match the forecast and settle only once',()=>{
  const s=book(october,4,1,2,'crunch');
  const task=planAt(s,4),before=structuredClone(s);
  const quote=forecast(s,task);
  assert.deepEqual(quote,{energy:-16,health:-7,progress:14,draft:4,stress:10});
  const html=prediction(s,task);
  assert.match(html,/Research.*?↑.*Draft.*?↑.*Health.*?↓.*Energy.*?↓.*Hope.*?→.*Advisor.*?→/);
  assert.deepEqual(s,before);
  useTime(s,.2,0);
  assert.equal(task.result,'done');
  for(const key of ['energy','health']) assert.equal(s.player.stats[key]-before.player.stats[key],quote[key]);
  for(const key of ['progress','draft']) assert.equal(activeProject(s)[key]-activeProject(before)[key],quote[key]);
  assert.equal(s.player.hidden.stress-before.player.hidden.stress,quote.stress);
  assert.equal(prediction(s,task),'');
  const settled=structuredClone(s);
  useTime(s,.2,0);
  assert.deepEqual(s,settled);
});

test('a crunch block cannot migrate to a new manuscript or run through exhaustion',()=>{
  for(const reason of ['paper','energy','health']) {
    const s=book(october,4,1,2,'crunch');
    const task=planAt(s,4);
    if(reason==='paper') {
      activeProject(s).status='Advisor Review';
      createProject(s,{kind:'side'});
      assert.notEqual(activeProject(s).id,task.project);
    } else s.player.stats[reason]=reason==='health'?39:15;
    assert.equal(blockReason(s,task),reason);
    assert.deepEqual(forecast(s,task),{});
    assert.match(prediction(s,task),/rest if unchanged/);
    const before=structuredClone(s.projects),energy=s.player.stats.energy;
    useTime(s,1,0);
    assert.deepEqual([task.result,task.reason],['rest',reason]);
    assert.deepEqual(s.projects,before);
    assert.ok(s.player.stats.energy>energy);
    assert.ok(validAgenda(s));
  }
});

test('a saved pre-upgrade night still costs health and the remaining energy, unlike a fresh proposal',()=>{
  const night={week:0,day:1,slot:2,id:'paper'};
  const old=setPlan(september,{...night,page:september.journey.pages.length,
    turn:planToken(september),replay:true});
  old.player.stats.energy=4;
  const s=reload(old),item=planAt(s,0);
  assert.equal(item.rules,undefined);
  assert.equal(blockReason(s,item),'energy');
  assert.deepEqual(forecast(s,night),{});
  assert.throws(()=>book(s,0,1,2,'paper'));
  const quoted=forecast(s,item),health=s.player.stats.health;
  assert.equal(quoted.health,-2);
  assert.equal(quoted.energy,-4);
  assert.match(prediction(s,item),/Health.*?↓.*Energy.*?↓/);
  useTime(s,1,0);
  assert.equal(item.result,'done');
  assert.equal(s.player.stats.health,health+quoted.health);
  assert.equal(s.player.stats.energy,4+quoted.energy);
});

test('hands-on choices pause normal reading only, and the saved page keeps that choice',()=>{
  const manual=reload(pick(september,'check',{handsOn:true}));
  assert.equal(scene(manual).kind,'interval');
  assert.equal(manual.journey.pages.at(-1).handsOn,true);
  assert.equal(scene(october).kind,'course');
  const fast=reload(pick(september,'check',{pace:'quick',handsOn:true}));
  assert.notEqual(scene(fast).kind,'interval');
  assert.equal(fast.journey.pages.at(-1).handsOn,undefined);
});
