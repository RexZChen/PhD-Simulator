import { errandStats } from '../data/errands.js';
import { shortLabel } from '../data/calendar.js';
import { sealedPaper } from '../data/story.js';
import { monthlyBudget } from '../engine/life.js';
import { payrollIncident } from '../engine/payroll-delay.js';
import { totalMonths } from '../data/horizon.js';
import { esc,money } from './helpers.js';
import { tr } from './reader-text.js';

const signed=n=>(n>0?'+':'')+money(n).replace('-','−');
const optional=['premium','other','remit','interest','support','fees','visa','refund','repaid'];

// The card payment moves cash to debt already on the books. Only the new
// interest changes the monthly margin. Tax is already included in net.
function totals(s,b) {
  if(!b || !Number.isInteger(b.month) || b.month<0 || b.month>=totalMonths(s) ||
      ![b.stipend,b.net,b.rent,b.food].every(Number.isFinite)) return;
  const bill={...b,tax:b.tax??b.stipend-b.net};
  for(const key of optional) bill[key]??=0;
  if(!['tax',...optional].every(k=>Number.isFinite(bill[k]))) return;
  bill.regular=bill.net+bill.support-bill.rent-bill.food-bill.premium-bill.other-bill.remit-bill.interest;
  bill.margin=bill.regular+bill.refund-bill.fees-bill.visa;
  return bill;
}

function posted(s) {
  // A new lease or budget chosen mid-month only affects the next payslip.
  // Some older files retained the last slip on the activity report.
  const saved=Array.isArray(s.report?.ledgers)?s.report.ledgers:[];
  return [s.ledger,s.report?.ledger,...saved].map(b=>totals(s,b))
    .filter(b=>b && b.month<=s.month).sort((a,b)=>b.month-a.month)[0];
}

function estimate(s) {
  if(s.phase!=='playing' || s.milestones?.graduated || s.pendingRelocation || s.month+1>=totalMonths(s) ||
     (s.journey && (!Array.isArray(s.journey.pages) || s.journey.pages.at(-1)?.ref==='waiting' || s.journey.vote)) ||
     !s.flags || !s.housing || !s.player?.profile || ![s.program.stipend,s.program.rent].every(Number.isFinite)) return;
  return totals(s,monthlyBudget({...s,month:s.month+1}));
}

function context(s,paid,next) {
  if(!paid && s.month===0) {
    const moving=s.history?.find(h=>h?.phase==='playing' && h.month===0 && Number.isFinite(h.i18n?.v?.moving))?.i18n.v.moving;
    return moving?tr(`Moving cost ${money(moving)}. The boxes got here before payroll.`,
      `搬家花了 ${money(moving)}。纸箱到了，第一笔工资还没到。`):
      tr('Your first paycheck still hasn’t shown up.','第一张工资条还没来。');
  }
  const internship=s.internship;
  if(next?.interning || (paid && internship && paid.month>=internship.start && paid.month<=internship.end))
    return tr('Your internship salary replaces the stipend.','实习期间只领实习工资，学校暂停发津贴。');
  if(next?.summerGap) return tr('Summer TA gap. You get 40% of your usual stipend.','暑期没排满助教工作，基础津贴只发四成。');
  if(next && s.flags.fundingGap && !next.transferCovered)
    return tr('You lose 30% of your base stipend while funding is on hold.','经费缺口让基础津贴少了三成。');
  if(paid?.refund || next?.refund)
    return tr('April tax refund. You’re getting some of the withheld money back.','四月那笔退税，来自工资条上每个月预扣的钱。');
  if(paid?.fees || next?.fees)
    return tr('The waiver says “tuition.” The bill says “fees.”','减免通知上写的是「学费」。账单上写的是「杂费」。');
  const b=next||paid;
  if(b.net>0 && b.rent>=.4*b.net) {
    const share=Math.round(b.rent/b.net*100);
    return tr(`Rent takes ${share}% of take-home pay.`,`到手工资里，${share}% 交给了房东。`);
  }
  return '';
}

function card(s,paid) {
  const notes=[];
  if(s.debt>0 && Number.isFinite(s.debt))
    notes.push(tr('Still on the card ','信用卡还欠 ')+money(s.debt));
  if(paid?.repaid)
    notes.push(tr(`${money(paid.repaid)} paid down the card. Only interest is a new expense.`,
      `月底还了 ${money(paid.repaid)} 卡债。这是还旧账，本月支出只算利息。`));
  else if(s.debt>0) notes.push(tr('If you’re short, you use your savings before charging the card.','现金不够付账时，差额记在卡上。'));
  return notes.join(' · ');
}

// Both the wallet and the academic file can open this without generating
// a payroll entry, paying a bill, or exposing a sealed decision.
export function monthlyStatement(s) {
  if(!s?.program || !Number.isInteger(s.month) || s.month<0 || sealedPaper(s) ||
      !['playing','epilogue','ending'].includes(s.phase)) return '';
  const paid=posted(s),next=estimate(s);
  if(!paid && !next) return '';
  const cols=[paid,next].filter(Boolean);
  const head=next||paid;
  const caption=next?tr('Next month after bills · est.','下月预计结余'):tr('Last statement · after bills','最近一期账单结余');
  const columns=cols.map(b=>`<th scope="col">${esc(shortLabel(b.month,s))}
    <small>${b===next?tr('Estimate','预计'):tr('Posted','已结算')}</small></th>`).join('');
  const row=(key,label,style='charge',sub=false)=>{
    if(!sub && !cols.some(b=>b[key])) return '';
    const amounts=cols.map(b=>{
      const n=b[key];
      const text=style==='pay'?money(n):signed(style==='charge' && n?-n:n);
      return `<td${key==='margin'?tone(n):''}>${esc(text)}</td>`;
    }).join('');
    return `<tr${sub?' class="j-ms-sum"':''}><th scope="row">${esc(label)}</th>${amounts}</tr>`;
  };
  const extra=cols.some(b=>b.fees || b.visa || b.refund);
  const held=payrollIncident(s)?.outstanding;
  const orders=errandStats(s,s.month);
  const notes=[context(s,paid,next),card(s,paid),
    orders.count>0 && tr(
      `DashBox already charged you ${money(orders.paid)} this month, including ${money(orders.tips)} in tips.`,
      `本月 DashBox 已扣 ${money(orders.paid)}，其中小费 ${money(orders.tips)}。`),
    held>0 && Number.isFinite(held) && tr(`Payroll still owes you ${money(held)}.`,`还有 ${money(held)} 没到账。等于你借了学校一笔钱，免息。`),
    next && tr('Estimate based on current pay and bills. One-time purchases are separate.','按现有安排估算，临时花销另计。')];
  return `<details class="j-ms">
    <summary><span>${caption}</span><b${tone(head.margin)}>${esc(signed(head.margin))}</b></summary>
    <table aria-label="${tr('Pay and bills in US dollars','工资与账单，单位美元')}">
      <thead><tr><th scope="col">${tr('Pay & bills','工资与账单')}</th>${columns}</tr></thead>
      <tbody>
      ${row('stipend',tr('Gross pay','税前收入'),'pay')}
      ${row('tax',tr('Withheld','预扣税'))}
      ${row('net',tr('Net pay','税后工资'),'pay',true)}
      ${row('support',tr('Hardship aid','困难补助'),'credit')}
      ${row('rent',tr('Rent','房租'))}
      ${row('food',tr('Food','伙食'))}
      ${row('premium',tr('Insurance','保险'))}
      ${row('other',tr('Transit & other','交通杂支'))}
      ${row('remit',tr('Family','汇给家里'))}
      ${row('interest',tr('Card interest','信用卡利息'))}
      ${extra?row('regular',tr('After regular bills','扣完日常开销后'),'credit',true):''}
      ${row('fees',tr('Term fees','学期杂费'))}
      ${row('visa',tr('Visa fees','签证费'))}
      ${row('refund',tr('Tax refund','退税'),'credit')}
      ${row('margin',tr('After bills','月度结余'),'credit',true)}
      </tbody>
    </table>
    ${notes.filter(Boolean).map(line=>`<p>${esc(line)}</p>`).join('')}
  </details>`;
}

const tone=n=>n<0?' class="j-ms-low"':n>0?' class="j-ms-up"':'';
