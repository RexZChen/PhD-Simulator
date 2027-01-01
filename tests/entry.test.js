import test from 'node:test';
import assert from 'node:assert/strict';
import { cities } from '../src/data/conference.js';
import { origins } from '../src/data/tradition.js';
import { entryRule,visaNeed,visaFee,canExpedite,schengen,passportOf } from '../src/data/entry.js';
import { bookingReady,stampRisk,resolveVisa,applyForVisa } from '../src/engine/trip.js';
import { validRun,loadSave,saveRun,emptyMeta } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { chapterView } from '../src/ui/chapter.js';
import { readUntil,pick,scene } from './reader-helpers.js';

const student=(origin,month=14)=>({month,player:{profile:{international:origin!=='us',origin}},program:{id:'mitt'},flags:{}});
const rule=(p,c,m)=>entryRule(student(p,m),cities[c]);
const cityList=Object.values(cities);
test('each passport x conference destination has one explicit entry path. No outcomes depend on UI language or religion',()=>{
  const countries=[...new Set(cityList.map(c=>c.country))];
  assert.equal(countries.length,26);
  assert.equal(schengen.size,11);
  for(const p of origins) for(const m of [5,36]) for(const country of countries) {
    const s=student(p,m);
    const saved=structuredClone(s);
    const city=cityList.find(c=>c.country===country);
    const r=entryRule(s,city);
    assert.deepEqual(s,saved);
    s.player.profile.tradition='solo';s.player.name='Different student';
    assert.deepEqual(entryRule(s,city),r);
    if(country==='USA') assert.equal(r.reason,'domestic');
    else if(p==='other') assert.equal(r.reason,'check');
    else if(r.reason==='check') assert.equal(p+'-'+country,'cn-Brazil');
    if(r.need) {
      assert(!r.code);
      assert(Number.isInteger(visaFee(r.need)));
      assert(r.need.weeks>0 && r.need.risk>0 && r.need.risk<1);
    } else {
      assert.equal(visaNeed(s,city),null);
      assert.equal(canExpedite(r.need),false);
    }
    if(schengen.has(country)) assert.equal(!!r.need,['cn','in','ng'].includes(p));
  }
});

test('home, visa exemption, online registration, separate permits and conference visas are different',()=>{
  for(const [passport,dest] of [['jp','tokyo'],['ca','toronto'],['de','munich'],['mx','mexicocity'],['br','rio'],
    ['uk','glasgow'],['kr','seoul']]) assert.equal(rule(passport,dest).reason,'home');
  for(const [passport,dest] of [['jp','paris'],['cn','singapore'],['kr','vienna'],['mx','tokyo'],
    ['de','dublin'],['uk','lisbon'],['br','seoul'],['ca','hongkong']]) assert(!rule(passport,dest).need);
  assert.equal(rule('br','seoul').code,'kETA');
  assert.equal(rule('in','hongkong').code,'par');
  assert.equal(rule('cn','hongkong').need.kind,'hongkong');
  assert.equal(rule('cn','taipei').need.kind,'taiwan');
  assert.equal(rule('in','taipei').code,'tac');
  assert.equal(rule('us','rio').need.kind,'brazil');
  assert.equal(rule('de','sydney').need.kind,'evisitor');
  assert.equal(rule('kr','sydney').need.kind,'aueta');
  assert.equal(rule('ca','london').code,'ukETA');
  assert.equal(rule('uk','bangkok').need.kind,'conference');
  assert.equal(rule('ng','singapore').need.kind,'evisa');
  assert.equal(rule('in','paris').need.kind,'schengen');
  assert.equal(rule('jp','addis').need.kind,'conference');
  assert.equal(stampRisk(student('ca',40)),0);
  assert(stampRisk(student('jp',40))>0);
  assert.equal(passportOf({player:{profile:{international:true}}}),'other');
});

test('US visa concessions in the model require a valid stamp. An existing Canadian eTA can outlive it',()=>{
  for(const key of ['mx','br']) {
    assert.equal(rule(key,'vancouver',8).code,'caETA');
    assert.equal(rule(key,'vancouver',36).need.kind,'canada');
    const s=student(key,36);
    s.travelPermits={caETA:60};
    assert.equal(entryRule(s,cities.vancouver).reuse,true);
    s.month=60;
    assert.equal(entryRule(s,cities.vancouver).need.kind,'canada');
    s.flags.stampRenewed=true;
    assert.equal(entryRule(s,cities.vancouver).code,'caETA');
    s.flags.stampHeld=true;
    assert.equal(entryRule(s,cities.vancouver).need.kind,'canada');
  }
  assert.equal(rule('cn','mexicocity',7).reason,'usVisa');
  assert.ok(rule('cn','mexicocity',40).need);
  assert.ok(rule('in','toronto',12).need);
  const s=student('cn',14);s.program={id:'northquay',country:'CA'};
  assert.equal(entryRule(s,cities.vancouver).reason,'domestic');
  assert.ok(entryRule(s,cities.mexicocity).need);
});

test('a saved waiver or eTA goes straight to booking. Remote, reload and repeat visits cannot charge twice',()=>{
  const old=readUntil(10,'visa');
  const box=trialStorage();
  const gate=structuredClone(old);
  gate.player.profile.origin='br';gate.trip.cityId='toronto';
  // This looks like a pre-map save. The old application was never paid.
  assert(gate.trip.need);
  assert.equal(bookingReady(gate),true);
  assert.equal(scene(gate).kind,'boarding');
  assert.deepEqual(scene(gate).options.map(o=>o.id),['fly','video']);
  const initial=gate.player.stats.money;
  const before=structuredClone(gate);
  assert.equal(applyForVisa(gate,'toronto','normal'),'exempt');
  assert.deepEqual(gate,before);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      assert.match(chapterView(gate,scene(gate)).body,/eTA/);
    }
  } finally {setAppLanguage('en');}
  const remote=pick(gate,'video');
  assert.equal(remote.travelPermits,undefined);
  assert.equal(remote.citiesVisited?.length||0,0);
  const next=pick(gate,'fly');
  assert.equal(next.player.stats.money,initial-next.trip.yours-5);
  assert.equal(next.travelPermits.caETA,gate.month+60);
  assert.equal(next.visaCase.outcome,'exempt');
  assert(validRun(next));
  assert.ifError(saveRun(box,next,emptyMeta()).error);
  assert.deepEqual(loadSave(box).run.travelPermits,next.travelPermits);
  const reuse=structuredClone(gate);
  reuse.travelPermits=next.travelPermits;
  resolveVisa(reuse,'fly');
  assert.equal(initial-reuse.player.stats.money,reuse.trip.yours);
  const wrong=structuredClone(gate);
  wrong.travelPermits={caETA:1000};
  assert(!validRun(wrong));
});
