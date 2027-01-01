import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick,scene,start } from './reader-helpers.js';
import { purchase,spendable,canShop,shelf,validPurchases } from '../src/engine/pocket.js';
import { activeProject,entryText } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { pocket } from '../src/ui/student-store.js';
import { shortcuts } from '../src/ui/daily.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const buy=(s,id)=>purchase(s,{turn:scene(s).token,id});
const first=()=>readUntil(1,'friday');
const quote=(s,id)=>shelf(s).items.find(o=>o.item.id===id);
const ids=s=>scene(s).options.map(o=>o.id);

test('the card balance is reserved and an exact-cash meal never increases debt',()=>{
  const s=first();
  s.player.stats.money=55;
  s.debt=42;
  assert.equal(spendable(s),13);
  // A $12 ALDI basket is still affordable in South Bend.
  assert.equal(canShop(s),true);
  assert.equal(spendable(buy(s,'basket-aldi')),1);
  assert.equal(quote(s,'bowl').reason,'funds');
  assert.match(pocket(s),/data-id="bowl"[^>]*disabled/);
  assert.throws(()=>buy(s,'bowl'));
  s.debt=99;
  assert.equal(spendable(s),0);
  assert.equal(canShop(s),false);
  assert.throws(()=>buy(s,'basket-aldi'));
  s.debt=41;
  assert.equal(canShop(s),true);
  const old=structuredClone(s);
  const n=buy(s,'bowl');
  assert.deepEqual(s,old);
  assert.equal(n.debt,s.debt);
  assert.equal(spendable(n),0);
  assert.equal(n.history.length,s.history.length+1);
  assert.equal(n.player.stats.energy,s.player.stats.energy+8);
  assert.equal(n.player.stats.health,s.player.stats.health+2);
  assert.deepEqual(n.journey.purchases,[{page:s.journey.pages.length,month:s.month,note:s.history.length,id:'bowl',price:14}]);
  for(const key of ['day','dayIndex','month','week','turnBite','rng','stage','phase']) assert.equal(n[key],s[key]);
  assert.equal(scene(n).token,scene(s).token);
  assert.deepEqual(ids(n),ids(s));
  assert.ok(validRun(n));
  assert.ok(validRun(pick(n,ids(n)[0])));
});

test('one receipt per month, per-item cooldown, stale taps and forged prices',()=>{
  const s=first(),n=buy(s,'bowl');
  assert.equal(canShop(n),false);
  assert.throws(()=>buy(n,'bowl'));
  assert.throws(()=>buy(n,'wash'));
  assert.throws(()=>buy(s,'__proto__'));
  const next=readUntil(n,'course');
  assert.equal(quote(next,'bowl').reason,'later');
  assert.throws(()=>buy(next,'bowl'));
  assert.throws(()=>purchase(next,{turn:scene(s).token,id:'wash'}));
  const later=readUntil(next,'term');
  assert.equal(quote(later,'bowl').reason,'');
  const again=buy(later,'bowl');
  assert.ok(validPurchases(again));
  assert.notDeepEqual(again.history.at(-1).i18n.pair,n.history.at(-1).i18n.pair);
  for(const patch of [{id:'wash'},{price:0},{page:-1},{note:0},{month:0}]) {
    const bad=structuredClone(again);
    Object.assign(bad.journey.purchases[1],patch);
    assert.equal(validPurchases(bad),false);
  }
  const bad=structuredClone(again);
  bad.journey.purchases[0].page++;
  assert.equal(validPurchases(bad),false);
  bad.journey.purchases=[...again.journey.purchases,again.journey.purchases.at(-1)];
  assert.equal(validPurchases(bad),false);
  assert.equal(validPurchases({}),true);
});

test('paid orders leave a read-only receipt and history even after closing time, except during sealed mail',()=>{
  const firstMeal=buy(first(),'bowl');
  const paid=buy(readUntil(firstMeal,'term'),'bowl');
  const wallet=s=>shortcuts(s,scene(s),{},{}).match(/data-action="journey-wallet"[^>]+>/)?.[0];
  assert.match(wallet(paid),/Paid/);
  assert.doesNotMatch(wallet(paid),/disabled/);
  const closed={...paid,leaveWeeks:1};
  assert.equal(shelf(closed),undefined);
  const html=pocket(closed);
  assert.match(html,/Previous receipts/);
  assert.equal(html.match(/class="j-pocket-ticket"/g).length,2);
  assert.doesNotMatch(html,/journey-buy/);
  const letter=readUntil(1,'paper');
  letter.journey.purchases=[{...paid.journey.purchases.at(-1),month:letter.month}];
  assert.match(wallet(letter),/disabled/);
  assert.doesNotMatch(wallet(letter),/Paid/);
  assert.doesNotMatch(pocket(letter),/j-pocket-ticket/);
});

test('the receipt quotes real capped effects and only recovers time already lost',()=>{
  const s=first();
  s.turnBite=.07;
  s.player.stats.energy=99;
  s.player.hidden.stress=2;
  const n=buy(s,'wash');
  assert.equal(n.player.stats.energy,100);
  assert.equal(n.player.hidden.stress,0);
  assert.equal(n.turnBite,0);
  assert.equal(n.history.at(-1).i18n.pair.length,2);
  const old=structuredClone(n);
  try {
    setAppLanguage('zh');
    assert.match(entryText(n,n.history.at(-1)),/精力 \+1 · 压力 −2 · 找回时间 7%/);
    assert.match(pocket(n),/已付款/);
    setAppLanguage('en');
    assert.match(pocket(n),/Time back 7%/);
    assert.match(pocket(n),/Wash, dry/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(n,old);
  s.turnBite=.28;
  assert.ok(Math.abs(buy(s,'wash').turnBite-.18)<1e-8);
  s.turnBite=0;
  assert.equal(buy(s,'wash').turnBite,0);
  s.player.stats.energy=100;
  s.player.hidden.stress=0;
  assert.equal(quote(s,'wash').reason,'full');
  assert.throws(()=>buy(s,'wash'));
});

test('unopened letters, crises and graduation never become shopping hints',()=>{
  assert.equal(canShop(start(1)),false);
  const paper=readUntil(1,'paper'),changed=structuredClone(paper);
  changed.counts.accepted=99;
  changed.player.stats.money=123456;
  assert.equal(pocket(changed),pocket(paper));
  assert.equal(canShop(paper),false);
  assert.equal(shelf(paper),undefined);
  assert.throws(()=>buy(paper,'bowl'));
  const s=first();
  for(const patch of [{stage:'crisis'},{crisis:{resolved:false}},{milestones:{graduated:true}},
    {leaveWeeks:1},{phase:'ending'},{journey:{...s.journey,active:false}}]) {
    assert.equal(canShop({...s,...patch}),false);
  }
});

test('a purchase cannot remove a reply to the invitation still on the screen',()=>{
  const s=readUntil(1,'buddy');
  s.player.stats.energy=3;
  assert.deepEqual(ids(s),['yes','later']);
  assert.equal(quote(s,'pool').reason,'busy');
  assert.throws(()=>buy(s,'pool'));
  assert.deepEqual(ids(buy(s,'bowl')),ids(s));
});

test('extra compute goes to the current manuscript and mock interviews improve actual preparation',()=>{
  const s=readUntil(1,'course');
  const n=buy(s,'compute');
  assert.equal(activeProject(n).progress,activeProject(s).progress+10);
  assert.equal(activeProject(n).evidence,activeProject(s).evidence+4);
  assert.equal(n.player.stats.energy,s.player.stats.energy-4);
  assert.throws(()=>buy(s,'mock'));
  const later=readUntil(1,(state)=>canShop(state) && quote(state,'mock')?.reason==='');
  const m=buy(later,'mock');
  assert.equal(m.player.skills.communication,later.player.skills.communication+4);
  assert.equal(m.career,later.career+6);
  assert.ok(validRun(m));
});

test('keepsakes unlock through the lab and publication history and stay on later receipts',()=>{
  const s=first();
  assert.throws(()=>buy(s,'pin'));
  assert.throws(()=>buy(s,'print'));
  const pin=buy(readUntil(s,'course'),'pin');
  const later=readUntil(pin,state=>canShop(state) && quote(state,'print')?.reason==='');
  assert.throws(()=>buy(later,'pin'));
  const kept=buy(later,'print');
  assert.match(pocket(kept),/Red dot pin/);
  assert.match(pocket(kept),/Two bound reprints/);
  assert.match(pocket(kept),/Previous receipts/);
  assert.ok(validRun(JSON.parse(JSON.stringify(kept))));
});

test('the noodle shop still knows a regular long after the early stories run out',()=>{
  let s=first();
  for(let i=0;i<6;i++) {
    const before=readUntil(s,v=>v.month>=(i===5?36:0) && canShop(v) && quote(v,'bowl')?.reason==='');
    s=buy(before,'bowl');
    if(i===4) {
      assert.match(s.history.at(-1).i18n.pair[1],/老样子/);
      assert.equal(s.player.stats.energy,Math.min(100,before.player.stats.energy+5));
    }
    if(i>0) assert.ok(s.month>=s.journey.purchases[i-1].month+3);
  }
  assert.equal(s.journey.purchases.length,6);
  assert.ok(validRun(s));
});
