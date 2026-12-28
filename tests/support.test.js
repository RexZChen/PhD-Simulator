import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, start, scene, pick } from './reader-helpers.js';
import { enterJourney, leaveJourney } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { monthlyBudget, monthlyLedger } from '../src/engine/life.js';
import { supportScene } from '../src/engine/support.js';
import { householdPlan, homePage, friendPage, sharedHistory, projectFriend } from '../src/data/household.js';
import { householdReceipt, supportView } from '../src/ui/support-scenes.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage } from '../src/i18n/index.js';

const options=m=>m.options.map(o=>o.id);
const peer=(s,id)=>s.peers.find(p=>p.id===id);

// A choice can carry the reader several weeks forward. The recorded impact
// is immediate, whereas each monthly ledger includes that month's transfers.
function receipt(s,key,choice) {
  const page=homePage(s,key);
  assert.equal(page.choice,choice);
  assert.ok(validRun(s));
  assert.equal(s.history[page.note].i18n.pair.length,2);
  return page;
}

test('the first pay stub reflects family means, existing commitments and cash after card debt',()=>{
  for(const [seed,family,unique] of [[1,'ordinary',['advance']],[2,'tight',['send','shift']],[7,'business',['company']]]) {
    const s=readUntil(seed,'paycheck');
    const m=scene(s);
    assert.equal(m.info.family,family);
    assert.deepEqual(options(m),['hold',...unique,'pool']);
    const view=supportView(s,m);
    for(const id of options(m)) assert.ok(view.labels[id]?.[0]);
    const held=pick(s,'hold');
    assert.equal(receipt(held,'paycheck','hold').result,family);
    assert.equal(householdReceipt(held),'');
    s.player.stats.money=100;
    s.debt=41;
    assert.ok(!options(scene(s)).includes('pool'));
    assert.throws(()=>pick(s,'pool'));
    s.debt=40;
    assert.ok(options(scene(s)).includes('pool'));
    if(family==='tight') {
      s.flags.remitting=true;
      assert.deepEqual(options(scene(s)),['hold','shift','pool']);
    }
  }
});

test('the sofa advance can be paid, forgiven, or repaid in exactly eight installments across a desktop visit',()=>{
  const opening=readUntil(1,'paycheck');
  const borrowed=pick(opening,'advance');
  const loan=receipt(borrowed,'paycheck','advance');
  assert.equal(loan.impact.money,760);
  assert.equal(borrowed.player.stats.money-pick(opening,'hold').player.stats.money,760);
  assert.equal(borrowed.debt,0);
  assert.match(householdReceipt(borrowed),/\$760/);
  const due=readUntil(borrowed,'repayment',{spare:'key'});
  assert.ok(due.month>=loan.month+9);
  assert.equal(due.spend.sent,0);
  assert.equal(receipt(pick(due,'repay'),'repayment','repay').impact.money,-760);
  const gift=pick(due,'honest');
  assert.equal(receipt(gift,'repayment','honest').impact.hope,-4);
  assert.equal(householdPlan(gift).balance,0);
  assert.equal(householdReceipt(gift),'');
  const short=structuredClone(due);
  short.player.stats.money=800;
  short.debt=41;
  assert.deepEqual(options(scene(short)),['installments','honest']);
  assert.throws(()=>pick(short,'repay'));

  const split=pick(due,'installments');
  const p=receipt(split,'repayment','installments');
  assert.match(householdReceipt(split),/\$95/);
  const classic=structuredClone(split);
  leaveJourney(classic);
  for(let i=0;i<=9;i++) {
    classic.month=p.month+i;
    assert.equal(monthlyBudget(classic).remit,i>=1 && i<=8?95:0);
    assert.equal(householdPlan(classic).balance,95*Math.min(8,9-i));
  }
  assert.equal(householdReceipt(enterJourney(classic)),'');
  const settled=readUntil(split,s=>s.month>p.month+8);
  assert.equal(settled.spend.sent,760);
  assert.equal(householdReceipt(settled),'');
  assert.equal(settled.journey.pages.filter(x=>x.key==='repayment').length,1);
});

test('working orientation costs sleep now and sending money home costs five later paychecks',()=>{
  const a=readUntil(2,'paycheck');
  const shift=receipt(pick(a,'shift'),'paycheck','shift');
  assert.equal(shift.impact.money,280);
  assert.equal(shift.impact.health,-3);
  assert.equal(shift.impact.energy,-12);
  const sent=pick(a,'send');
  const p=receipt(sent,'paycheck','send');
  assert.equal(p.impact?.money,undefined);
  assert.match(householdReceipt(sent),/\$75/);
  const wire=readUntil(sent,'wire');
  assert.ok(wire.month>=p.month+6);
  assert.equal(wire.spend.sent,5*75);
  assert.equal(monthlyBudget(wire).remit,0);
  assert.equal(householdReceipt(wire),'');
  assert.equal(receipt(pick(wire,'ticket'),'wire','ticket').impact.money,150);
  assert.equal(receipt(pick(wire,'keep'),'wire','keep').impact.money,undefined);
});

test('family business support comes back as tech support, with either a time or a cash cost',()=>{
  const paid=pick(readUntil(7,'paycheck'),'company');
  const p=receipt(paid,'paycheck','company');
  assert.equal(p.impact.money,2200);
  assert.match(householdReceipt(paid),/shop/);
  const bill=readUntil(paid,'invoice');
  assert.ok(bill.month>=p.month+9);
  const repaired=pick(bill,'fix');
  assert.equal(receipt(repaired,'invoice','fix').impact.energy,-11);
  assert.equal(repaired.player.skills.coding,bill.player.skills.coding+3);
  const hired=pick(bill,'boundary');
  assert.equal(receipt(hired,'invoice','boundary').impact.money,-180);
  for(const s of [repaired,hired]) assert.equal(householdReceipt(s),'');
});

test('joining the grocery pool costs $60 once, then reduces each of ten real food bills by $36',()=>{
  const a=readUntil(1,'paycheck');
  const s=pick(a,'pool');
  const p=receipt(s,'paycheck','pool');
  assert.equal(p.impact.money,-60);
  assert.equal(p.ref,scene(a).info.who.id);
  const alone=pick(a,'hold');
  assert.equal(peer(s,p.ref).bond-peer(alone,p.ref).bond,8);
  assert.equal(s.player.stats.money-alone.player.stats.money,-60+36);
  // Start at the original pay stub, before the next month was simulated.
  const baseline=structuredClone(a), pooled=structuredClone(a);
  pooled.journey.pages.push(p);
  assert.equal(householdPlan(pooled).saved,0);
  for(let i=1;i<=11;i++) {
    baseline.month=pooled.month=a.month+i;
    const full=monthlyLedger(baseline),shared=monthlyLedger(pooled);
    assert.equal(full.food-shared.food,i<=10?36:0);
    assert.equal(pooled.player.stats.money-baseline.player.stats.money,36*Math.min(i,10));
  }
  assert.equal(householdReceipt(pooled),'');
});

test('the freezer, spare key, soup and last bus belong to the same person even in quick reading',async()=>{
  const a=readUntil(start(1,'quick'),'paycheck');
  const pooled=pick(a,'pool');
  const id=homePage(pooled,'paycheck').ref;
  assert.equal(sharedHistory(pooled,id),'pool');
  const spare=readUntil(pooled,'spare');
  const who=scene(spare).info.who;
  assert.equal(who.id,id);
  assert.match(supportView(spare,scene(spare)).body,/freezer/i);
  const before=who.bond;
  const keys=pick(spare,'key');
  assert.equal(who.bond,before);
  assert.equal(friendPage(keys,'spare').value,before+13);
  assert.equal(sharedHistory(keys,id),'boxes');
  const soup=readUntil(keys,'soup');
  assert.equal(scene(soup).info.who.id,id);
  assert.ok(soup.month>=spare.month+6);
  assert.match(supportView(soup,scene(soup)).body,/key/i);
  await loadLanguage('zh');
  setAppLanguage('zh');
  try {
    assert.match(supportView(soup,scene(soup)).body,/钥匙/);
    assert.match(householdReceipt(pooled),/拼单买菜.*\$36/);
  } finally {setAppLanguage('en');}
  const bus=readUntil(pick(soup,'invite'),'lastBus');
  assert.equal(scene(bus).info.who.id,id);
  assert.ok(supportView(bus,scene(bus)).kicker.includes(who.name));
  const finished=pick(bus,'listen');
  assert.ok(validRun(finished));
  assert.deepEqual(finished.journey.pages.filter(p=>p.kind==='circle').map(p=>[p.key,p.ref,p.result]),
    [['spare',id,'neighbor'],['soup',id,'friend'],['lastBus',id,'close']]);
});

test('when the key holder leaves, a different active student cannot take over their invitation',()=>{
  const spare=readUntil(1,'spare');
  const busy=readUntil(pick(spare,'busy'),'soup');
  assert.deepEqual(options(scene(busy)),['trade','later']);
  const soup=readUntil(pick(spare,'key'),'soup');
  const {id,name}=scene(soup).info.who;
  peer(soup,id).status='graduated';
  assert.ok(soup.peers.some(w=>w.id!==id && w.status==='active'));
  assert.equal(scene(soup).key,'away');
  assert.equal(scene(soup).info.who.name,name);
  assert.ok(!options(scene(soup)).includes('invite'));
  const written=pick(soup,'write');
  assert.equal(friendPage(written,'away').ref,id);
  assert.ok(validRun(written));
  soup.journey.pace='quick';
  assert.equal(supportScene(soup),undefined);
});

test('overdraft relief draws on an existing friendship and the favor resurfaces on the bus',()=>{
  const s=readUntil(7,'overdraft',{paycheck:'company',spare:'key',soup:'invite'});
  const who=projectFriend(s);
  assert.equal(who.id,friendPage(s,'spare').ref);
  assert.deepEqual(options(scene(s)),['carry','grant','demo']);
  const grant=pick(s,'grant');
  assert.equal(receipt(grant,'overdraft','grant').impact.money,900);
  assert.ok(grant.flags.emergencyGrant);
  const help=pick(s,'demo');
  const p=receipt(help,'overdraft','demo');
  assert.equal(p.ref,who.id);
  assert.equal(p.impact.money,480);
  const bus=readUntil(help,'lastBus');
  assert.equal(scene(bus).info.who.id,who.id);
  assert.match(supportView(bus,scene(bus)).body,/your turn/);
  for(const w of s.peers) w.status='graduated';
  assert.deepEqual(options(scene(s)),['carry','grant','grade']);
  assert.equal(receipt(pick(s,'grade'),'overdraft','grade').impact.money,320);
});

test('legacy replay invents no obligations and a late resume still has access to emergency aid',()=>{
  const old=readUntil(1,'paycheck');
  delete old.journey.interactiveFrom;
  assert.ok(validRun(old));
  assert.equal(supportScene(old),undefined);
  old.journey.reconstructing=true;
  const later=readUntilLegacy(old);
  assert.equal(householdReceipt(later),'');
  assert.equal(householdPlan(later).balance,0);
  assert.equal(later.journey.pages.some(p=>['payday','circle'].includes(p.kind)),false);
  later.player.stats.money=100;
  later.debt=500;
  assert.equal(supportScene(later),undefined);
  delete later.journey.reconstructing;
  assert.ok(validRun(later));
  later.journey.interactiveFrom=later.journey.pages.length;
  assert.equal(supportScene(later).key,'overdraft');
  later.leaveWeeks=1;
  assert.equal(supportScene(later),undefined);
});

// Replay markers exist in memory only, so the public readUntil helper
// (which checks each bookmark for saveability) cannot drive this prefix.
function readUntilLegacy(s) {
  for(let i=0;i<60;i++) {
    if(s.month>=16 && s.stage==='plan' && !s.crunch && !s.pendingTrip) return s;
    const m=scene(s);
    const option=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=pick(s,option.id);
  }
  assert.fail('Legacy replay did not reach a regular work month');
}
