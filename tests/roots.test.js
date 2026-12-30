import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick,scene } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { tableKeys,tables,tableTerms,firstTable,tableGuest,replyToTable,validTable } from '../src/data/roots.js';
import { dinnerFriend,holidayPlan } from '../src/engine/roots.js';
import { tableMemory,tableView } from '../src/ui/roots.js';
import { outlook } from '../src/ui/phone-network.js';
import { respond } from '../src/ui/phone.js';
import { rewind } from '../src/ui/rewind.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

await loadLanguage('zh');
const first=seed=>readUntil(newJourney(prepareRun(drawApplicant(seed))),'roots');
const invitation=first(5);

test('eight personal traditions each have their own prop, choices and charge. Friendship belongs to the guest',()=>{
  const keys=new Set();
  for(const seed of [1,2,3,5,6,9,11,16]) {
    const s=first(seed),m=scene(s);
    keys.add(m.key);
    assert.deepEqual(m.options.map(o=>o.id),['share','send','save']);
    const {info:{friend,cost}}=m;
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const view=JSON.stringify(tableView(s,m));
      assert.ok(view.includes('keepsake-'+m.key));
      assert.doesNotMatch(view,/\{friend\}|undefined|NaN/);
    }
    const next=pick(s,'share');
    assert.ok(validRun(next));
    assert.equal(firstTable(next).paid,cost);
    assert.equal(cost,tables[m.key].cost);
    assert.equal(tableGuest(next),friend.id);
    assert.ok(dinnerFriend(next).bond>friend.bond || friend.bond===100);
    const alone=pick(s,'save');
    assert.equal(tableGuest(alone),undefined);
    assert.equal(firstTable(alone).paid,undefined);
    assert.ok(validRun(alone));
    firstTable(alone).paid=20;
    assert.equal(validTable(alone),false);
  }
  assert.deepEqual(keys,new Set(tableKeys));
  setAppLanguage('en');
});

test('if cash is short, the extra shift replaces the whole cost instead of causing a surprise debt',()=>{
  const s=structuredClone(invitation);
  s.player.stats.money=2;
  const terms=tableTerms(s,scene(s).info);
  assert.deepEqual([terms.shift,terms.price,terms.share.energy],[true,0,-10]);
  const after=pick(s,'share');
  assert.equal(firstTable(after).paid,0);
  assert.ok(validRun(after));
});

test('a guest shares the later trip. Sending a note or answering the follow-up unlocks a video visit',()=>{
  const shared=pick(invitation,'share');
  const copy=pick(invitation,'send');
  const solo=pick(invitation,'save');
  assert.equal(holidayPlan(shared).ride,holidayPlan(shared).local?14:60);
  assert.ok(holidayPlan(shared).cost<holidayPlan(solo).cost);
  assert.equal(holidayPlan(solo).remote,false);
  assert.equal(holidayPlan(copy).remote,true);
  assert.equal(outlook(shared).action.id,'keepsake');
  const data={service:'outlook',id:'keepsake',turn:scene(shared).token};
  const replied=respond(shared,data);
  assert.ok(validRun(replied));
  assert.ok(replyToTable(replied));
  assert.throws(()=>respond(replied,data));
  const later=readUntil(replied,'holiday');
  assert.ok(scene(later).options.some(o=>o.id==='video'));
  const online=pick(later,'video');
  assert.ok(validRun(online));
  assert.ok(!online.journey.returning);
  for(const [index,lang] of ['en','zh'].entries()) {
    setAppLanguage(lang);
    assert.equal(tableMemory(online).body,tables[firstTable(replied).key].screen[index]);
  }
  setAppLanguage('en');
  const replay=rewind(readUntil(online,'end'),0,later.journey.pages.length);
  let frame;
  do frame=replay.next();while(!frame.done);
  assert.deepEqual(replyToTable(frame.value),replyToTable(replied));
  assert.ok(holidayPlan(frame.value).remote);
  assert.equal(scene(frame.value).kind,'holiday');
});
