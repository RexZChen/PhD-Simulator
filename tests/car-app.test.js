import test from 'node:test';
import assert from 'node:assert/strict';
import { planToken,weekFor } from '../src/data/agenda.js';
import { carMonthly,carPrice } from '../src/data/transport.js';
import { setPlan } from '../src/engine/agenda.js';
import { progressCampus } from '../src/engine/campus.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { playSetback } from '../src/engine/setbacks.js';
import { drawApplicant } from '../src/engine/state.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { carView,hasCar } from '../src/ui/car-app.js';
import { readUntil,pick } from './reader-helpers.js';

const text=s=>carView(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const cinema={cinema:true,paperWork:true};
const offer=readUntil(newJourney(prepareRun(drawApplicant(1))),'ride');
const owner=pick(offer,'buy',cinema);
const legacy='firstyear_life_bus_schedule';

test('a purchase unlocks the garage, but a lift, rental, future purchase and bus pass do not',()=>{
  const passenger={...offer,journey:{pages:[{kind:'setback',key:'car',choice:'nearby',month:offer.month}]}};
  for(const s of [null,offer,passenger,pick(offer,'rent',cinema),pick(offer,'bus',cinema),
    {...owner,month:offer.month-1},{month:2,history:[{i18n:{ev:legacy,ch:'read'}}]}]) {
    assert.equal(hasCar(s),false);
    assert.equal(carView(s),'');
  }
  assert.equal(hasCar(owner),true);
  assert.equal(hasCar({...owner,program:{id:'newyikes'},relocationHistory:[
    {status:'completed',resolvedMonth:owner.month+1}]}),true);
});

test('the purchase receipt, first monthly bill and service log follow real campus transactions',()=>{
  const snapshot=structuredClone(owner);
  assert.equal(offer.player.stats.money-owner.player.stats.money,carPrice);
  assert.equal(owner.ledger.other,offer.ledger.other);
  assert.match(text(owner),/Purchase \$1,400 Total spent \$1,400 Upkeep \$0/);
  assert.match(text(owner),/Monthly costs \$165 Gas \$60 Parking \$30 Insurance \$75 Estimated split/);
  assert.match(text(owner),/Billed · 0 × \$165 \$0/);
  assert.match(text(owner),/Used hatchback \$1,100 Registration & fees \$300/);
  assert.match(carView(owner),/data-id="agenda" data-suggestion="carcare"/);

  const scheduled=setPlan(owner,{turn:planToken(owner),week:weekFor(owner.month,1),day:1,slot:2,id:'carcare'});
  assert.match(text(scheduled),/Next visit .*No charge yet/);
  assert.doesNotMatch(carView(scheduled),/data-suggestion="carcare"/);
  const during=progressCampus(scheduled,{day:1,minute:1259});
  assert.match(text(during),/Service & repairs \$0 .*No charge yet/);
  assert.match(text(during),/In progress/);
  assert.doesNotMatch(carView(during),/Next visit|data-suggestion="carcare"/);
  const completed=progressCampus(during,{day:1,minute:1260});
  assert.equal(owner.player.stats.money-completed.player.stats.money,12);
  assert.match(text(completed),/Total spent \$1,412 Upkeep \$12/);
  assert.match(text(completed),/Car care · 1 × \$12 \$12/);
  assert.match(carView(completed),/data-id="agenda" data-suggestion="carcare"/);
  assert.doesNotMatch(text(completed),/No charge yet/);
  const reloaded=JSON.parse(JSON.stringify(completed));
  assert.ok(validRun(reloaded));
  assert.equal(carView(completed),carView(reloaded));
  const next=pick(reloaded,'go',cinema);
  assert.equal(next.ledger.other-owner.ledger.other,carMonthly);
  assert.match(text(next),/Total spent \$1,577 Upkeep \$177/);
  const later=readUntil(next,s=>s.month>=owner.month+3);
  assert.match(text(later),/Billed · 3 × \$165 \$495/);
  assert.match(text(later),/Total spent \$1,907 Upkeep \$507/);
  assert.deepEqual(owner,snapshot);
});

test('the old bus event is a one-off purchase, even if both history and transcript remember it',()=>{
  const history=[{month:3,i18n:{ev:legacy,ch:'car'}}];
  const pages=[{kind:'event',key:legacy,choice:'car',month:3}];
  for(const records of [{history},{journey:{pages}},{history,journey:{pages}}]) {
    const s={month:22,...records};
    assert.equal(hasCar(s),true);
    assert.match(text(s),/Total spent \$1,400 Upkeep \$0/);
    assert.match(text(s),/Monthly costs \$0/);
    assert.doesNotMatch(text(s),/Estimated split|\$165/);
  }
  const undated={month:22,history:[{i18n:{ev:legacy,ch:'car'}}]};
  assert.equal(hasCar(undated),true);
  assert.doesNotMatch(text(undated),/NaN|undefined|Est\. commute/);
});

test('paid and free roadside assistance match the actual charges, including borrowed cash',()=>{
  for(const choice of ['nearby','wait']) {
    const s=structuredClone(owner);
    s.player.stats.money=2;
    const before=s.player.stats.money-s.debt;
    const p={kind:'setback',key:'car',choice,month:s.month};
    playSetback(s,p);
    s.journey.pages.push(p);
    assert.equal(before-(s.player.stats.money-s.debt),choice==='nearby'?38:0);
    assert.match(text(s),choice==='nearby'?/Roadside help \$38/:/Roadside help \$0/);
    assert.match(text(s),choice==='nearby'?/Total spent \$1,438/:/Total spent \$1,400/);
  }
  const s=structuredClone(owner);
  s.journey.pages.unshift({kind:'setback',key:'car',choice:'nearby',month:1});
  assert.match(text(s),/Roadside help \$0/);
});

test('only completed care appears, including shortened sessions and excluding replaced appointments',()=>{
  const s=structuredClone(owner);
  const block=(day,result)=>({id:'carcare',bySlot:true,day,slot:2,week:weekFor(s.month,day),result});
  s.journey.agenda=[block(1,'short'),block(2,'rest'),block(3,'lost'),block(4),{...block(4),id:'clear'}];
  assert.match(text(s),/Car care · 1 × \$12 \$12/);
  assert.doesNotMatch(text(s),/Next visit/);
});

test('the odometer estimates weekdays using the live date, local transit and housing, in both languages',()=>{
  const s=structuredClone(owner);
  assert.match(text(s),/Est\. commute 000000 mi/);
  // Sunday April 1 to Tuesday April 3, 2029, excluding today.
  s.journey.live.day=3;
  assert.match(text(s),/Est\. commute 000014 mi/);
  s.housing.commute=2;
  assert.match(text(s),/Est\. commute 000022 mi/);
  s.program.id='newyikes';
  assert.match(text(s),/Est\. commute 000012 mi/);
  const saved=structuredClone(s);
  try {
    setAppLanguage('zh');
    const html=carView(s);
    assert.match(text(s),/估算通勤里程 000012 英里/);
    assert.match(text(s),/油费 \$60 停车 \$30 保险 \$75 分项为估算/);
    assert.match(html,/data-action="journey-extra-link" data-id="wallet"/);
    assert.match(html,/data-action="journey-extra-link" data-id="agenda"/);
    assert.match(html,/<details class="car-service">/);
    assert.doesNotMatch(html,/NaN|undefined|<img|https?:\/\//);
    assert.deepEqual(s,saved);
  } finally { setAppLanguage('en'); }
});
