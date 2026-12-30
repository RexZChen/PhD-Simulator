import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick, scene } from './reader-helpers.js';
import { lockedAt, periodOf, plans, planAt, planToken, validAgenda } from '../src/data/agenda.js';
import { presetMenu, applyPreset, presetState } from '../src/engine/agenda-presets.js';
import { blockReason, setPlan, useTime } from '../src/engine/agenda.js';
import { seriesToken } from '../src/engine/plan-series.js';
import { loadSave, saveRun, emptyMeta, validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { agenda } from '../src/ui/agenda.js';
import { forkIndex, rewind } from '../src/ui/rewind.js';

const option=(s,id,preset)=>presetMenu(s,preset).options.find(o=>o.id===id);
const plan=(s,id,preset)=>applyPreset(s,option(s,id,preset),preset);
const undo=({run,preset})=>applyPreset(run,{id:'undo',turn:seriesToken(run,preset.added)},preset).run;
const reload=s=>{
  const cache=new Map();
  const storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  const loaded=loadSave(storage);
  assert.equal(loaded.error,null);
  return loaded.run;
};

test('quick plans show real activities and charges in either language, without mutating the run or its RNG',()=>{
  const s=readUntil(1,'lab1'),before=structuredClone(s);
  const menu=presetMenu(s);
  assert.equal(menu.options.length,4);
  const ui=agenda(s,{});
  assert.match(ui,/Stay enrolled/);
  assert.match(ui,/\+\$44/);
  assert.match(ui,/−\$5/);
  try {
    setAppLanguage('zh');
    assert.match(agenda(s,{}),/保住学籍[\s\S]*给饭卡续命[\s\S]*重返人类社会/);
    assert.deepEqual(presetMenu(s),menu);
  } finally {setAppLanguage('en');}
  const seen=new Set();
  for(let mix=0;mix<6;mix++) {
    const state=applyPreset(s,{id:'shuffle',turn:planToken(s)},{mix});
    assert.equal(state.run,s);
    const fresh=presetMenu(s,state.preset);
    seen.add(fresh.options.map(o=>o.turn).join('/'));
    for(const o of fresh.options) {
      assert.equal(o.blocks.length,4);
      assert.equal(new Set(o.blocks.map(b=>b.id)).size,4);
      assert.ok(o.blocks.every(b=>!lockedAt(s,b.week,b.day,b.slot) && !blockReason(s,b)));
    }
  }
  assert.equal(seen.size,6);
  assert.deepEqual(s,before);
});

test('one tap skips occupied weeks, booked hours and leave. Undo keeps earlier choices and rejects later edits',()=>{
  const base=readUntil(1,'lab1');
  base.leaveWeeks=1;
  const s=setPlan(base,{week:1,day:8,slot:0,id:'nap',turn:planToken(base)});
  const today=plan(s,'study');
  assert.equal(today.preset.added.length,2);
  assert.deepEqual(plans(today.run).map(a=>a.week),[1,2,3]);
  assert.deepEqual(planAt(today.run,1),planAt(s,1));
  assert.equal(planAt(today.run,3).day,22);
  assert.notEqual(planAt(today.run,3).slot,1);
  assert.equal(today.run.rng,s.rng);
  assert.deepEqual(scene(today.run),scene(s));
  assert.deepEqual(undo(today),s);
  const changed=setPlan(today.run,{week:2,day:15,slot:2,id:'break',turn:planToken(today.run)});
  assert.throws(()=>undo({...today,run:changed}));
  assert.throws(()=>applyPreset(changed,option(s,'study')));
  assert.deepEqual(planAt(changed,1),planAt(s,1));
  assert.equal(presetMenu(changed).options.length,0);
  assert.throws(()=>applyPreset(s,{id:'__proto__',turn:planToken(s)}));
  assert.throws(()=>applyPreset(s,{id:'previous',turn:planToken(s)}));
  const sealed=readUntil(1,'paper');
  assert.equal(presetMenu(sealed).options.length,0);
  assert.throws(()=>applyPreset(sealed,option(s,'study')));
});

test('the most recent batch in each month survives reopening, inspecting a day and reloading',()=>{
  const s=readUntil(1,'lab1');
  const first=plan(s,'study');
  const next=plan(first.run,'rest',{month:1,mix:2});
  const run=reload(next.run);
  assert.deepEqual(presetState(run),next.preset);
  const back=applyPreset(run,{id:'back',turn:planToken(run)},{month:1,day:1});
  assert.deepEqual(back.preset,next.preset);
  assert.deepEqual(presetState(run,{month:0}),first.preset);
  assert.deepEqual(undo(back),reload(first.run));
  const current=undo({run,preset:first.preset});
  assert.deepEqual(plans(current),next.preset.added);
  assert.deepEqual(presetState(current),next.preset);
  const legacy=structuredClone(run);
  delete legacy.journey.presetUndo;
  assert.equal(presetState(reload(legacy)).added,undefined);
  assert.throws(()=>undo({run:legacy,preset:next.preset}));
  assert.equal(presetState(pick(run,'check')).added,undefined);
});

test('changing a pre-existing booking invalidates that month even if the agenda length is unchanged',()=>{
  const base=readUntil(1,'lab1');
  const book=(s,id)=>setPlan(s,{week:1,day:8,slot:0,id,turn:planToken(s)});
  const {run,preset}=plan(book(base,'nap'),'study');
  assert.deepEqual(presetState(book(run,'nap')),preset);
  const edited=book(run,'break');
  assert.equal(planToken(edited),planToken(run));
  assert.equal(presetState(edited).added,undefined);
  assert.doesNotMatch(agenda(edited,{calendar:{preset}}),/data-id="undo"/);
  assert.throws(()=>undo({run:edited,preset}));
  assert.equal(presetState(book(edited,'nap')).added,undefined);
});

test('estimates account for energy, family dates and outstanding costs, then settle once in the calendar',()=>{
  const s=readUntil(2,'lab1');
  const next=applyPreset(s,{id:'next',turn:planToken(s)}).preset;
  assert.equal(next.month,1);
  const social=option(s,'social',next);
  assert.equal(social.blocks[0].id,'moon');
  assert.ok(!option(s,'social').blocks.some(a=>a.id==='moon'));
  const paid=plan(s,'social',next);
  assert.equal(planAt(paid.run,4).id,'moon');
  assert.equal(paid.run.player.stats.money,s.player.stats.money);
  assert.deepEqual(plans(undo(paid)),plans(s));
  const limit=structuredClone(s);
  limit.player.stats.money=7;
  limit.debt=3;
  const held=setPlan(limit,{id:'laundry',turn:planToken(limit),week:2,day:15,slot:2});
  assert.ok(!option(held,'social',next).changes.money);
  const empty=structuredClone(s);
  Object.assign(empty.player.stats,{money:0,energy:0,health:0});
  assert.equal(presetMenu(empty).options[0].id,'rest');
  assert.ok(!option(empty,'cash'));
  assert.ok(!option(empty,'study'));
  for(const initial of [empty,s]) for(const o of presetMenu(initial).options) {
    const {run}=applyPreset(initial,o);
    assert.ok(validAgenda(run) && validRun(run));
    assert.deepEqual(plans(reload(run)),plans(run));
    assert.deepEqual(run.player,initial.player);
    useTime(run,4,0);
    assert.ok(plans(run).every(a=>a.result==='done'));
    assert.equal(run.player.stats.money,initial.player.stats.money+(o.changes.money||0));
    const once=structuredClone(run);
    useTime(run,4,0);
    assert.deepEqual(run,once);
  }
});

test('a mixed month is stored as ordinary editable blocks and survives a yearbook rewind',()=>{
  const s=readUntil(1,'lab1');
  const {run}=plan(s,'social');
  const coffee=plans(run).find(a=>a.id==='coffee');
  assert.ok(coffee.ref);
  const next=pick(reload(run),'check');
  assert.equal(periodOf(next),4);
  assert.equal(planAt(next,coffee.week).ref,coffee.ref);
  assert.ok(plans(next).every(a=>a.result==='done'));
  const end=reload(readUntil(next,'end'));
  assert.ok(forkIndex(end)>next.journey.pages.length);
  const replay=rewind(end);
  let page;
  do page=replay.next(); while(!page.done);
  assert.deepEqual(plans(page.value),plans(end));
});
