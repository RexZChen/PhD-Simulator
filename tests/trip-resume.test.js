import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { loadSave,SAVE_KEY,validRun } from '../src/engine/save.js';
import { entryText } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { consequence } from '../src/ui/chapter.js';

function restore(s) {
  const raw=JSON.stringify({run:s});
  const {run,error}=loadSave({getItem:key=>key===SAVE_KEY?raw:null});
  assert.equal(error,null);
  assert.ok(validRun(run));
  assert.equal(run.rng,s.rng);
  assert.equal(run.player.stats.money,s.player.stats.money);
  assert.equal(run.history.length,s.history.length);
  return run;
}

test('the opening event queue goes straight to booking for a Japanese passport in Singapore',()=>{
  const s=readUntil(24,'boarding');
  assert.equal(s.month,17);
  assert.equal(s.trip.cityId,'singapore');
  assert.equal(s.event,null);
  const ready=restore(s);
  assert.equal(ready.trip.need,undefined);
  assert.deepEqual(scene(ready).options.map(o=>o.id),['fly','video']);
  const landed=pick(restore(ready),'fly');
  const home=pick(landed,'learn');
  assert.equal(home.trip,null);
  assert.deepEqual(home.journey.trips.map(t=>[t.cityId,t.month]),[['singapore',17]]);
  assert.ok(validRun(home));
});

test('a queued interruption neither swallows a paid flight nor charges for it twice',()=>{
  const s=readUntil(320,'trip');
  assert.equal(s.month,41);
  assert.equal(s.trip.cityId,'philadelphia');
  assert.ok(s.trip.yours>0);
  const booked=restore(s);
  assert.deepEqual(booked.trip,s.trip);
  const home=pick(booked,'learn');
  assert.equal(home.trip,null);
  assert.deepEqual(home.journey.trips.map(t=>t.cityId),['philadelphia']);
  assert.deepEqual(home.citiesVisited,['philadelphia']);
  assert.ok(validRun(home));

  // Recreate the bad event return pointer used in older saves.
  const stuck={...s,stage:'plan',eventReturn:'plan'};
  const repaired=restore(stuck);
  assert.equal(scene(repaired).kind,'trip');
  assert.deepEqual(repaired.trip,s.trip);
  const queued=restore({...stuck,stage:'event',event:'cs_preprint'});
  assert.equal(queued.event,'cs_preprint');
  assert.equal(queued.stage,'event');
  assert.equal(dispatch(queued,{type:'CHOICE',id:'post'}).stage,'trip');

  // Do not fly to last year's conference or remove a later live booking.
  const expired=restore({...stuck,month:s.month+12});
  assert.equal(expired.stage,'plan');
  assert.equal(expired.trip,null);
  assert.deepEqual(expired.citiesVisited,s.citiesVisited);
  const active=dispatch(s,{type:'TRIP_DAY',id:'sessions'});
  assert.equal(active.trip.day,1);
  const resumed=restore(active);
  assert.equal(resumed.stage,'trip');
  assert.deepEqual(resumed.trip,active.trip);
});

test('a visa refusal and its receipt agree about who gives the remote talk in both languages',()=>{
  const s=readUntil(103,'visa');
  const remote=pick(s,'normal');
  const p=remote.journey.pages.at(-1);
  assert.equal(remote.visaCase.outcome,'denied');
  assert.equal(remote.lastTrip.grade,'remote');
  assert.equal(remote.trip,null);
  try {
    for(const [lang,link,talk] of [['en',/video link/,/You present/],['zh',/视频链接/,/你.*视频作报告/]]) {
      setAppLanguage(lang);
      assert.match(consequence(remote,p),link);
      assert.match(entryText(remote,remote.history[p.start+1]),talk);
    }
  } finally {setAppLanguage('en');}
});
