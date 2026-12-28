import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil } from './reader-helpers.js';
import { monthlyBudget,monthlyLedger } from '../src/engine/life.js';
import { monthlyStatement } from '../src/ui/monthly-statement.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage } from '../src/i18n/index.js';
import { shortLabel } from '../src/data/calendar.js';
import { money } from '../src/ui/helpers.js';

const first=()=>readUntil(1,'course');
const balance=s=>s.player.stats.money-s.debt;
function amounts(html,name) {
  const row=html.split('<th scope="row">'+name+'</th>')[1]?.split('</tr>')[0]||'';
  return [...row.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(([,value])=>
    Number(value.replace('−','-').replace(/[$,]/g,'')));
}
function checkNext(s) {
  const original=structuredClone(s),html=monthlyStatement(s);
  assert.deepEqual(s,original);
  const next=structuredClone(s);
  next.month++;
  const before=balance(next);
  const bill=monthlyLedger(next);
  assert.equal(amounts(html,'After bills').at(-1),balance(next)-before);
  assert.equal(amounts(html,'Gross pay').at(-1),bill.stipend);
  assert.equal(amounts(html,'Net pay').at(-1),bill.net);
  assert.doesNotMatch(html,/undefined|NaN|Infinity|\{\w+\}/);
  return {bill,html};
}

test('the first statement starts with a real moving receipt and the next payday, without inventing a September check',()=>{
  assert.equal(monthlyStatement(start(1)),'');
  const s=readUntil(1,'friday');
  const moving=s.history.find(h=>h.i18n?.v?.moving).i18n.v.moving;
  const {html}=checkNext(s);
  assert.ok(html.includes(money(moving)));
  assert.ok(html.includes(shortLabel(1,s)));
  assert.doesNotMatch(html,/Posted|<details[^>]* open/);
  assert.equal(amounts(html,'Gross pay').length,1);
});

test('a mid-month change affects the estimate but cannot rewrite a posted check or its older report copy',async()=>{
  await loadLanguage('zh');
  const s=first(),posted=structuredClone(s.ledger);
  s.housing.rentDelta+=250;
  s.flags.dog=true;
  s.program.stipend+=150;
  const {bill,html}=checkNext(s);
  assert.deepEqual(amounts(html,'Rent'),[-posted.rent,-bill.rent]);
  assert.deepEqual(amounts(html,'Food'),[-posted.food,-bill.food]);
  assert.deepEqual(amounts(html,'Gross pay'),[posted.stipend,bill.stipend]);
  assert.deepEqual(amounts(html,'Withheld'),[-posted.tax,-bill.tax]);
  const old=structuredClone(s);
  old.report.ledger=posted;
  delete old.ledger;
  assert.equal(monthlyStatement(old),html);
  try {
    setAppLanguage('zh');
    const zh=monthlyStatement(s);
    assert.match(zh,/工资与账单[\s\S]*已结算[\s\S]*预计/);
    assert.deepEqual(amounts(zh,'月度结余'),amounts(html,'After bills'));
    assert.deepEqual(amounts(zh,'房租'),[-posted.rent,-bill.rent]);
  } finally {setAppLanguage('en');}
});

test('one-off term fees and April refunds explain the difference from an ordinary month',()=>{
  const s=first();
  s.player.profile.international=true;
  s.month=3;
  monthlyLedger(s);
  const jan=checkNext(s);
  assert.equal(jan.bill.fees,980);
  assert.deepEqual(amounts(jan.html,'Term fees'),[0,-980]);
  assert.equal(amounts(jan.html,'After bills')[1],amounts(jan.html,'After regular bills')[1]-980);
  s.month=6;
  s.withheld=2700;
  monthlyLedger(s);
  const april=checkNext(s);
  assert.ok(april.bill.refund>0);
  assert.deepEqual(amounts(april.html,'Tax refund'),[0,april.bill.refund]);
  assert.deepEqual(amounts(april.html,'Visa fees'),[0,-510]);
  assert.equal(amounts(april.html,'After bills')[1],
    amounts(april.html,'After regular bills')[1]+april.bill.refund-april.bill.visa);
});

test('interest is a cost and a card payment is a transfer. Hardship support and deductions follow the real ledger',()=>{
  const s=first();
  s.debt=1720;
  s.player.stats.money=6000;
  const before=balance(s),slip=monthlyLedger(s);
  assert.ok(slip.repaid>0 && slip.interest>0);
  s.flags.hardship=true;
  s.flags.remitting=true;
  const {bill,html}=checkNext(s);
  assert.equal(amounts(html,'After bills')[0],balance(s)-before);
  assert.deepEqual(amounts(html,'Card interest'),[-slip.interest,0]);
  assert.ok(html.includes(money(slip.repaid)+' paid down the card'));
  assert.deepEqual(amounts(html,'Hardship aid'),[0,bill.support]);
  assert.deepEqual(amounts(html,'Family'),[0,-bill.remit]);
  assert.equal(bill.interest,0);
});

test('payroll can still owe money. A confirmed summer salary replaces the TA gap without guessing the repayment date',()=>{
  const s=first();
  s.month=20;
  s.ta=true;
  s.payrollDelay={month:s.month,dueWeek:84,amount:1200,outstanding:1200,status:'withheld'};
  monthlyLedger(s);
  const gap=checkNext(s);
  assert.match(gap.html,/Summer TA gap/);
  assert.match(gap.html,/Payroll still owes you \$1,200/);
  s.internship={start:21,end:23,salary:7500};
  const salary=checkNext(s);
  assert.match(salary.html,/salary replaces the stipend/);
  assert.doesNotMatch(salary.html,/Summer TA gap/);
  assert.equal(salary.bill.stipend,7500);
  assert.ok(salary.bill.net>gap.bill.net);
  assert.deepEqual(amounts(salary.html,'Gross pay'),[s.ledger.stipend,7500]);
});

test('a household arrangement appears inside food or family charges exactly once',()=>{
  const s=first();
  const quote=()=>monthlyBudget({...s,month:s.month+1});
  const usual=quote();
  s.journey.pages.push({kind:'payday',key:'paycheck',month:s.month,choice:'pool'});
  const pooled=checkNext(s);
  assert.ok(pooled.bill.food<usual.food);
  assert.equal(amounts(pooled.html,'Food')[1],-pooled.bill.food);
  s.journey.pages.at(-1).choice='advance';
  s.journey.pages.push({kind:'payday',key:'repayment',month:s.month,choice:'installments'});
  const repaying=checkNext(s);
  assert.ok(repaying.bill.remit>usual.remit);
  assert.equal(amounts(repaying.html,'Family')[1],-repaying.bill.remit);
});

test('no spoilers, speculative paychecks after an ending or invalid old figures',()=>{
  assert.equal(monthlyStatement(null),'');
  assert.equal(monthlyStatement(readUntil(1,'paper')),'');
  const pending=first();
  pending.pendingRelocation={};
  assert.doesNotMatch(monthlyStatement(pending),/Estimate/);
  const ended=readUntil(1,'end'),last=monthlyStatement(ended);
  assert.match(last,/Posted/);
  assert.doesNotMatch(last,/Estimate/);
  const legacy={program:{},month:1,phase:'playing',ledger:{...pending.ledger,tax:undefined}};
  assert.ok(monthlyStatement(legacy).includes(money(pending.ledger.tax)));
  legacy.ledger.net=NaN;
  assert.equal(monthlyStatement(legacy),'');
});
