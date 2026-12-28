import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene } from './reader-helpers.js';
import { blockLimits,blockReason,forecast,setPlan,repeatPlan,useTime } from '../src/engine/agenda.js';
import { activities,firstDay,periodOf,planAt,plans,planToken,validAgenda } from '../src/data/agenda.js';
import { connection } from '../src/data/degree.js';
import { activeProject,entryText } from '../src/engine/state.js';
import { emptyMeta,saveRun,loadSave,validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage } from '../src/i18n/index.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';

const early=()=>readUntil(1,'course');
const block=(s,id,week=periodOf(s),slot=2)=>({id,week,day:firstDay(week),slot});
const book=(s,id,week,slot)=>setPlan(s,{...block(s,id,week,slot),turn:planToken(s)});
const item=s=>planAt(s,periodOf(s));
function reload(s) {
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  return loadSave(storage).run;
}

test('all common previews run the actual extra activity without touching a turn, transcript or random stream',()=>{
  const s=early(),before=structuredClone(s);
  for(const id of activities) {
    const b=block(s,id);
    const preview=forecast(s,b);
    assert.deepEqual(forecast(s,b),preview);
    assert.deepEqual(s,before);
    const run=book(s,id);
    assert.equal(run.rng,s.rng);
    assert.deepEqual(scene(run),scene(s));
    useTime(run,1,0);
    assert.equal(item(run).result,'done');
    const tally={};
    for(const [a,z] of [[s.player.stats,run.player.stats],[s.player.hidden,run.player.hidden],
      [s.player.skills,run.player.skills],[activeProject(s),activeProject(run)]]) {
      for(const k in a) if(typeof a[k]==='number' && a[k]!==z[k]) tally[k]=z[k]-a[k];
    }
    for(const k of ['coursework','readiness','career']) if(s[k]!==run[k]) tally[k]=run[k]-s[k];
    if(connection(s)!==connection(run)) tally.advisor=connection(run)-connection(s);
    for(const [i,p] of run.peers.entries()) if(p.bond!==s.peers[i].bond) tally.bond=p.bond-s.peers[i].bond;
    assert.deepEqual(preview,tally,id);
    assert.equal(run.rng,s.rng);
    assert.ok(validRun(run));
  }
});

test('a crunch trades health and energy for work on one editable manuscript, respecting caps and the thesis',()=>{
  const blank=readUntil(1,'friday');
  assert.equal(blockReason(blank,block(blank,'crunch')),'paper');
  assert.throws(()=>book(blank,'crunch'));
  const s=early(),p=activeProject(s);
  const quote=()=>forecast(s,block(s,'crunch'));
  const cost={energy:-16,health:-7,stress:10};
  assert.deepEqual(quote(),{...cost,progress:14,draft:4});
  for(const status of ['Submitted','Rebuttal','Ready','Advisor Review','Accepted','Rejected','Abandoned']) {
    p.status=status;
    assert.deepEqual(quote(),{});
    assert.throws(()=>book(s,'crunch'));
  }
  Object.assign(p,{status:'Drafting',progress:50,draft:25});
  assert.deepEqual(quote(),{...cost,progress:5,draft:16});
  Object.assign(p,{progress:98,draft:99});
  assert.deepEqual(quote(),{...cost,progress:2,draft:1});
  Object.assign(p,{progress:100,draft:100});
  assert.deepEqual(quote(),{});
  Object.assign(p,{kind:'thesis',draft:71,progress:72});
  assert.deepEqual(quote(),{...cost,draft:16});
  p.prior=true;
  assert.deepEqual(quote(),{});
});

test('below each threshold only affordable work is offered, and resting and meeting a friend always remain possible',()=>{
  const s=early();
  for(const id of ['crunch','study','jobs','paper','practice']) for(const slot of [0,2]) {
    const b=block(s,id,periodOf(s),slot);
    const {energy,health}=blockLimits(id,slot);
    Object.assign(s.player.stats,{health:health-1,energy});
    assert.equal(blockReason(s,b),'health');
    assert.throws(()=>book(s,id,b.week,slot));
    Object.assign(s.player.stats,{health,energy:energy-1});
    assert.equal(blockReason(s,b),'energy');
    assert.throws(()=>book(s,id,b.week,slot));
    s.player.stats.energy=energy;
    assert.equal(blockReason(s,b),'');
    assert.equal(item(book(s,id,b.week,slot)).id,id);
  }
  const inBed=book(s,'paper',periodOf(s),0);
  Object.assign(inBed.player.stats,{health:0,energy:0});
  assert.equal(item(book(inBed,'clear',periodOf(s),0)),undefined);
  for(const id of ['friend','break']) assert.equal(item(book(inBed,id)).id,id);
});

test('two crunches cannot touch, even across a month boundary. Copies skip impossible weeks and can be undone',()=>{
  const s=early(),w=periodOf(s);
  const first=book(s,'crunch');
  const repeat=(state,undo)=>repeatPlan(state,{...item(first),turn:planToken(state)},undo);
  const {run,added}=repeat(first);
  assert.deepEqual(added.map(a=>a.week),[w+2]);
  assert.deepEqual(repeat(run,added).run,first);
  assert.deepEqual(forecast(run,block(run,'crunch',w+2)),{energy:-16,health:-7,stress:10,progress:7,draft:2});
  const boundary=book(s,'crunch',w+4);
  assert.equal(blockReason(boundary,block(s,'crunch',w+3)),'streak');
  assert.throws(()=>book(boundary,'crunch',w+3));
  const cancelled=book(boundary,'clear',w+4);
  assert.ok(book(cancelled,'crunch',w+3));
  useTime(first,1,0);
  assert.throws(()=>book(first,'crunch',w+1));
  assert.throws(()=>book(first,'clear'));
});

test('a later shortfall converts strenuous plans to one break, preserving the original instruction and receipt',()=>{
  const s=early();
  for(const [id,reason] of [['crunch','health'],['paper','energy'],['study','health'],['practice','energy'],['jobs','energy']]) {
    const planned=book(s,id);
    planned.player.stats[reason]=1;
    const rest=book(planned,'break'),before=structuredClone(activeProject(planned));
    useTime(rest,1,0);
    useTime(planned,1,0);
    const a=item(planned);
    assert.deepEqual([a.id,a.result,a.reason],[id,'rest',reason]);
    assert.deepEqual(planned.player,rest.player);
    assert.deepEqual(activeProject(planned),before);
    assert.equal(planned.coursework,s.coursework);
    assert.equal(planned.career,s.career);
    assert.equal(connection(planned),connection(s));
    const saved=reload(planned);
    useTime(saved,1,0);
    assert.equal(saved.history.length,planned.history.length);
    assert.deepEqual(saved.player,planned.player);
    assert.deepEqual(item(saved),a);
    assert.equal(forecast(planned,block(planned,'break',a.week+1)).health,2);
  }
});

test('a missed slot, leave and a PI interruption never pay for the same work a second time',()=>{
  const s=early();
  const skipped=book(s,'crunch'),week=periodOf(skipped);
  skipped.week++;
  useTime(skipped,1,0);
  assert.equal(planAt(skipped,week).reason,'expired');
  assert.deepEqual(skipped.player,s.player);
  assert.ok(validRun(skipped));
  const leave=book(s,'crunch');
  leave.player.stats.health=1;
  useTime(leave,1,1);
  assert.equal(item(leave).result,'leave');
  assert.equal(leave.player.stats.health,1);
  const busy=book(s,'crunch');
  busy.summons={from:'advisor',answered:true,move:'go',keep:.2,block:{week,day:1,slot:2}};
  useTime(busy,1,0);
  assert.equal(item(busy).result,'lost');
  assert.equal(busy.player.stats.energy,s.player.stats.energy);
  assert.deepEqual(busy.projects,s.projects);
});

test('pre-upgrade bookings keep their original price on rewind, but replacement uses current rules',()=>{
  const s=early(),page=s.journey.pages.length;
  const legacy={...block(s,'study'),page};
  s.player.stats.energy=0;
  const old=setPlan(s,{...legacy,turn:planToken(s),replay:true});
  assert.deepEqual(item(old),legacy);
  assert.throws(()=>book(old,'study'));
  assert.equal(item(book(old,'clear')),undefined);
  const moved=book(old,'friend');
  assert.equal(item(moved).rules,1);
  const saved=reload(old);
  useTime(saved,1,0);
  assert.equal(item(saved).result,'done');
  assert.equal(saved.coursework,s.coursework+4);
  const recent=setPlan(s,{...legacy,rules:1,turn:planToken(s),replay:true});
  useTime(recent,1,0);
  assert.equal(item(recent).result,'rest');
  assert.equal(recent.coursework,s.coursework);
});

test('a real submission can overtake a scheduled sprint, and both outcomes survive the yearbook rewind',async()=>{
  await loadLanguage('zh');
  for(const route of ['course','shop']) {
    const s=readUntil(1,route),week=periodOf(s)+(route==='shop'?7:0);
    const booked=book(s,'crunch',week);
    const finished=readUntil(reload(booked),run=>!!planAt(run,week).result);
    const a=planAt(finished,week),note=finished.history[a.note];
    assert.equal(a.project,activeProject(s).id);
    assert.equal(a.result,route==='shop'?'rest':'done');
    if(route==='shop') {
      assert.equal(a.reason,'paper');
      assert.equal(finished.projects.find(p=>p.id===a.project).status,'Advisor Review');
    }
    try {
      setAppLanguage('zh');
      assert.match(entryText(finished,note),route==='shop'?/强制休息/:/实验 \+14/);
    } finally {setAppLanguage('en');}
    assert.match(entryText(finished,note),route==='shop'?/Unplanned rest/:/Experiments \+14/);
    const end=reload(readUntil(finished,'end'));
    assert.ok(forkIndex(end)>finished.journey.pages.length);
    const it=rewind(end);
    let step;
    do step=it.next(); while(!step.done);
    assert.deepEqual(plans(step.value),plans(finished));
    assert.ok(validRun(step.value));
    for(const bad of [{project:'imaginary'},{rules:undefined},{rules:2},{reason:'imaginary'}]) {
      const copy=structuredClone(finished);
      Object.assign(planAt(copy,week),bad);
      assert.equal(validAgenda(copy),false);
    }
  }
});
