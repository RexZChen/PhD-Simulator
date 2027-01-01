import test from 'node:test';
import assert from 'node:assert/strict';
import { planToken } from '../src/data/agenda.js';
import { setPlan } from '../src/engine/agenda.js';
import { purchase, shelf, spendable } from '../src/engine/pocket.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { shiftDay } from '../src/ui/agenda.js';
import { pocket } from '../src/ui/student-store.js';
import { readUntil, scene } from './reader-helpers.js';

test.afterEach(()=>setAppLanguage('en'));
const first=()=>readUntil(1,'friday');
const buy=(s,id)=>purchase(s,{id,turn:scene(s).token});

test('each price uses the actual quote and previews spendable cash after debt or a voucher',()=>{
  const s=first();
  s.player.stats.money=55;
  s.debt=41;
  for(const stamps of [0,3]) {
    s.journey.starterStamps=stamps;
    const before=structuredClone(s);
    const html=pocket(s);
    for(const {item,reason} of shelf(s).items) {
      const row=html.split('<li ').find(line=>line.includes(`data-id="${item.id}"`));
      assert.ok(row);
      assert.ok(row.includes(item.price?'>$'+item.price+'</button>':'>Free</button>'));
      if(reason==='funds') {
        assert.match(row,/disabled/);
        assert.ok(row.includes('Short by $'+(item.price-spendable(s))));
      } else {
        const paid=buy(s,item.id);
        assert.ok(row.includes('$'+spendable(paid)+' left'));
        assert.equal(paid.debt,s.debt);
      }
    }
    assert.deepEqual(s,before);
  }
});

test('a campus shift is offered when broke but an unworked shift cannot pay for dinner',()=>{
  setAppLanguage('zh');
  const s=first();
  s.player.stats.money=0;
  const before=structuredClone(s);
  assert.match(pocket(s),/排个校内班.*\+\$44/);
  assert.match(pocket(s),/完成后到账/);
  assert.match(pocket(s),/还差 \$14/);
  const next=setPlan(s,{...shiftDay(s),turn:planToken(s),id:'shift'});
  assert.match(pocket(next),/已排 1 班 · 工资未到账/);
  assert.match(pocket(next),/data-id="bowl"[^>]*disabled/);
  assert.equal(spendable(next),0);
  assert.throws(()=>buy(next,'bowl'));
  assert.deepEqual(s,before);
  for(const [key,value,reason] of [['energy',5,'精力恢复到 6'],['health',19,'健康恢复到 20']]) {
    const weak=structuredClone(next);
    weak.player.stats[key]=value;
    assert.equal(shiftDay(weak),undefined);
    assert.match(pocket(weak),/data-action="journey-earn"[^>]*disabled/);
    assert.ok(pocket(weak).includes(reason));
  }
});

test('the receipt is read-only and old purchases survive a closed shop, except behind a sealed letter',()=>{
  const s=buy(first(),'bowl');
  const paid=pocket(s);
  assert.match(paid,/j-pocket-ticket/);
  assert.match(paid,/journey-earn/);
  assert.doesNotMatch(paid,/journey-buy/);
  assert.throws(()=>buy(s,'wash'));
  const next=readUntil(s,'course');
  const closed=pocket({...next,leaveWeeks:1});
  assert.match(closed,/Previous receipts/);
  assert.match(closed,/Noodles with an egg/);
  assert.doesNotMatch(closed,/journey-buy/);
  const letter=readUntil(1,'paper');
  letter.journey.purchases=s.journey.purchases;
  assert.doesNotMatch(pocket(letter),/journey-(buy|earn)|j-pocket-(ticket|balance)/);
});
