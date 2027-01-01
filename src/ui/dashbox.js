import { calendarOf,SHORT } from '../data/calendar.js';
import { firstDay,monthFor,today,weekFor } from '../data/agenda.js';
import { totalMonths } from '../data/horizon.js';
import { townOf } from '../data/campus-towns.js';
import { canDrive,hasMiniTote,storeVisits,toteVisit } from '../data/grocers.js';
import { cartOf,couriers,destinations,errandTab,errandStats,isRide,transit } from '../data/errands.js';
import { deliveryStory,errandStatus,timeStory } from '../data/errand-stories.js';
import { errandMenu } from '../engine/errands.js';
import { sceneFor,spendable } from '../engine/pocket.js';
import { menuArt } from './dash-menu-art.js';
import { appMark } from './app-marks.js';
import { foundStamps } from './album.js';
import { labNote } from './buddy-post.js';
import { local,tr } from './reader-text.js';
import { money,esc } from './helpers.js';

export function dashShortcut(s,agenda=false) {
  if(!townOf(s) || !sceneFor(s)) return '';
  const menu=canDrive(s)?tr('Meals & groceries','外卖 · 送菜'):tr('Meals, groceries & rides','外卖 · 送菜 · 打车');
  return `<button type="button" class="dash-go" data-action="journey-dash" data-id="${agenda===true?'grocery':'meal'}" aria-haspopup="dialog">
    ${appMark('dash')}<span><b>${tr('No time?','没空出门？')}</b><small>${agenda==='full'?tr('Order now. Keep all plans.','现在叫配送，日程照旧'):agenda?tr('Order now. Keep this slot.','现在下单，不占这个时段'):menu}</small></span>
    <i>DashBox ›</i></button>`;
}
const glyphs={bites:'UB',dawdle:'DD',zoom:'aZ',bro:'U↗'};
const minutes=n=>n+tr(' min',' 分钟');
const where=o=>{
  const city=townOf({program:{id:o.school}});
  return tr(city.city,city.zh);
};
const stamp=(s,o)=>{
  const {year,month}=calendarOf(o.month,s);
  const hhmm=[Math.floor(o.minute/60),o.minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  return tr(SHORT[month-1]+' '+o.day+', '+year,year+'年'+month+'月'+o.day+'日')+' · '+hhmm;
};
const badge=o=>`<i aria-hidden="true" class="dash-icon dash-${o.via}">${glyphs[o.via]}</i>`;
const direct=o=>local(transit[o.mode])+(!isRide(o)||o.store?tr(' round trip','往返'):'')+tr(' · ','约 ')+minutes(o.direct);
export function dashStatus(o) {
  return local(errandStatus[o.result==='ok' && isRide(o)?'arrived':o.result]);
}
function name(s,o) {
  const item=cartOf(s,o);
  if(isRide(o)) return o.store?item.name+tr(' · round trip',' · 往返'):local(destinations[o.place]);
  return item.name||local(couriers[o.via]);
}
function row(s,a) {
  const {quote:o,reason,id,turn}=a;
  const ride=isRide(o),cart=cartOf(s,o);
  const title=name(s,o);
  const sub=o.store?local(cart.food)+' · '+cart.meals+tr(' meals',' 顿'):
    o.place==='clinic'?tr('Includes $15 copay','含 $15 门诊自付额'):
    o.place==='lab'?tr('Save energy on the commute','路上少消耗体力'):
    o.via==='bites'?tr('Priority delivery','优先送这单'):tr('Shared delivery','和附近的人拼单');
  const price=ride?'$'+o.total+'–'+o.max:'$'+o.total;
  const action=reason==='funds'?tr('Short on cash','余额不足'):reason?tr('After scene','剧情后再试'):
    ride?tr('Book ride','叫车'):tr('Order','下单');
  const lead=ride?tr('Est. ','预计 '):tr('ETA ','预计 ');
  const info=ride?direct(o):o.store?
    tr('Pickup $'+o.base+' · '+minutes(o.direct),'自取 $'+o.base+' · '+minutes(o.direct)):
    tr('Fees + tip','加价和小费')+' $'+(o.total-o.base);
  const icon=o.store?`<i class="dash-icon" style="background:${cart.ink}" aria-hidden="true">${cart.sign}</i>`:badge(o);
  return `<li>${icon}<div><b>${esc(title)}</b><small>${esc(sub)}</small></div>
    <button type="button" data-action="journey-order" data-id="${esc(id)}" data-turn="${esc(turn)}" ${reason?'disabled':''}
      aria-label="${esc([action,title,sub,price,lead+minutes(o.eta),info].join(' · '))}">${price}<small>${action}</small></button>
    <div><em>${lead}${minutes(o.eta)}</em><small>${esc(info)}</small></div></li>`;
}
function history(s) {
  const items=s.journey.errands||[];
  if(!items.length) return `<p>${tr('Nothing ordered yet.','还没下过单。')}</p>`;
  const {extra:total,tips,slower}=errandStats(s);
  return `<div class="dash-fact"><b>${tr('Paid to save time','为了省时间多花了')} ${money(total)}</b>
    <small>${tr('That includes '+money(tips)+' in tips. Going yourself was faster '+slower+' times.',
      '光小费就给了 '+money(tips)+'。有 '+slower+' 次还不如自己去快。')}</small></div>
    <ol class="dash-past">${items.map((o,i)=>`<li><button type="button" data-action="journey-dash-log" data-id="${i}">
      ${badge(o)}<span><b>${esc(name(s,o))} · ${dashStatus(o)}</b><small>${esc(stamp(s,o))}</small></span>
      <strong>$${o.total} ›</strong></button></li>`).reverse().join('')}</ol>`;
}
// A delivery uses the same slot whether the student ordered lunch or
// groceries. Show the real order even on the opposite tab. A game month
// has four weeks, so the final week can include days 29–31.
function usedSlot(s,o,index,all) {
  const ride=isRide(o),meal=o.place==='meal';
  const next=weekFor(o.month,o.day)+1;
  const {month}=calendarOf(monthFor(next),s);
  const day=firstDay(next);
  const when=tr(SHORT[month-1]+' '+day,month+'月'+day+'日');
  const label=ride?tr('This week’s ride','本周打车'):tr('This week’s delivery','本周配送');
  const item=meal?local(cartOf(s,o).food):name(s,o);
  const free=next>=totalMonths(s)*4?'':ride?
    tr('Next ride from '+when,when+' 起可以再打车'):
    tr('Next delivery from '+when,when+' 起可以再叫配送');
  const other=all.find(a=>!a.reason && isRide(a.quote)!==ride);
  const alt=other && errandTab(other.quote);
  return `<div class="dash-empty">
    <div class="dash-fact dash-dish">
      ${menuArt(errandTab(o),meal?cartOf(s,o).food[0]:'')}
      <small>${label} · ${esc(dashStatus(o))}</small>
      <b>${esc(item)}</b>
      <em>${minutes(o.minutes)} · ${money(o.total)}</em>
    </div>
    <p>${esc(local(timeStory(o)))}</p>
    <div class="dash-until"><b>${free}</b><small>${tr('One delivery and one ride each week.','每周可叫一次配送、打一次车。')}</small></div>
    <div class="dash-actions">
      <button type="button" data-action="journey-dash-log" data-id="${index}">${tr('See receipt','看这一单')} ›</button>
      ${alt?`<button type="button" data-action="journey-dash-tab" data-id="${alt}">${alt==='ride'?tr('See rides','看车费'):alt==='meal'?tr('See meals','看外卖'):tr('See groceries','看送菜')}</button>`:''}
    </div>
  </div>`;
}

function menu(s,ui) {
  const past=s.journey.errands||[],all=errandMenu(s),day=today(s),car=canDrive(s);
  const tabs={meal:tr('Meals','外卖'),grocery:tr('Groceries','送菜'),...(!car && {ride:tr('Ride','打车')}),past:tr('Orders','订单')};
  const key=!all.length?'past':Object.hasOwn(tabs,ui.dashTab)?ui.dashTab:'meal';
  const actions=all.filter(a=>errandTab(a.quote)===key);
  const head=actions[0]?.quote;
  const blocked=head && actions[0].reason==='used';
  const i=blocked?past.findLastIndex(o=>weekFor(o.month,o.day)===weekFor(s.month,day) && isRide(o)===isRide(head)):-1;
  const food=key==='meal',ride=key==='ride';
  const description=ride?tr('Price range includes tips, even on a detour.','已预留小费和绕路费，最高不超过右侧报价。'):
    food?tr('Same lunch, two delivery speeds.','同一份饭，选谁来送？'):tr('Brought to your door. No in-store stamps.','送到家，不算到店打卡。');
  const highlight=!head?'':food?local(cartOf(s,head).food)+' · $'+head.base:local(couriers[head.via]);
  const budget=tr('Available ','可花 ')+money(spendable(s));
  const top=`<div class="dash-place"><b>⌖ ${esc(where({school:s.program.id}))}</b><span>${esc(budget)}</span></div>
    <div class="dash-tabs" role="group" aria-label="${tr('Services','服务')}">${Object.entries(tabs).map(([id,label])=>
      `<button type="button" data-action="journey-dash-tab" data-id="${id}" aria-pressed="${id===key}" ${!all.length && id!=='past'?'disabled':''}>${label}</button>`).join('')}</div>`;
  if(key==='past') return top+(!all.length?`<p>${tr('Finish this scene before ordering.','先处理眼前的事，稍后再下单。')}</p>`:'')+history(s);
  if(i>=0) return top+usedSlot(s,past[i],i,all);
  return top+`<div class="dash-fact dash-dish">${menuArt(key,food?cartOf(s,head).food[0]:'')}<b>${esc(highlight)}</b><small>${description}</small>
    ${food?`<em>${direct(head)}</em>`:''}</div>
    <ul class="dash-list">${actions.map(a=>row(s,a)).join('')}</ul>
    <p class="dash-rules">${ride?tr('One ride per week. Set aside the high end of the quote.','每周可叫一次车，余额得够付最高价。'):
      tr('One delivery per week. Fees and tips included.','每周可送一单。价格已含平台加价和小费。')}
      ${tr('Delays can cut into your next task.','耽误太久会影响下一段工作。')}</p>`;
}

function bill(s,o,index,ui) {
  const ride=isRide(o),item=cartOf(s,o),via=local(couriers[o.via]);
  const who=ride?local(destinations[o.place]):local(item.food);
  const base=o.place==='clinic'?tr('Copay','挂号费'):o.store?item.name:tr('Menu price','店内价');
  const charges=[[base,o.base],[ride?tr('Fare','车费'):tr('Delivery & fees','配送和服务费'),o.service],
    [ride?tr('Detour','绕路'):tr('Markup','加价'),o.extra],[tr('Tip','小费'),o.tip]];
  const note=s.journey.phone?.pings?.find(a=>a.note===o.note);
  const first=index===0 && (ui.dashFirst || s.journey.errands.length===1);
  const tote=o.place==='market' && o.store==='trader' && hasMiniTote(s) && storeVisits(s,'trader',o.note)===toteVisit-1;
  const gain=o.focus?(o.focus>0?'+':'−')+Math.abs(o.focus)+'%':tr('unchanged','没变');
  const title=dashStatus(o);
  const labels={stress:tr('Stress','压力'),energy:tr('Energy','精力'),
    health:tr('Health','健康'),communication:tr('Communication','沟通')};
  const changes=Object.entries(o.impact).filter(([,n])=>n).map(([k,n])=>
    `<span class="${k==='stress'?n>0?'cost':'benefit':n>0?'benefit':'cost'}">${labels[k]} ${n>0?'+':''}${n}</span>`);
  return `<article class="dash-slip" tabindex="-1" data-outcome="${o.result}">
    <div class="dash-head">${badge(o)}<span><b>${esc(via)}</b><small>${esc(where(o))} · ${esc(stamp(s,o))}</small></span><i>#${String(index+1).padStart(3,'0')}${first?`<span class="dash-setup">${tr('In Apps ✓','已加到消息 ✓')}</span>`:''}</i></div>
    <canvas width="360" height="112" data-errand="${o.via}" aria-hidden="true"></canvas>
    <section class="dash-story">
      <h3>${title}<span>${esc(who)}</span></h3>
      <p>${esc(local(deliveryStory(o)))}</p>
      ${tote?`<p>★ ${tr('The cashier hands you a Trader Jokes mini tote.','收银员递给你一个 Trader Jokes 迷你帆布袋。')}</p>`:''}
      <div class="dash-timing"><div><small>${tr('Estimate','预计')}</small><b>${minutes(o.eta)}</b></div>
        <div><small>${o.result==='lost'?tr('Waited','白等'):tr('Actual','实际')}</small><b>${minutes(o.minutes)}</b></div>
        <div><small>${tr('Next task','下段效率')}</small><b>${gain}</b></div></div>
      <strong>${esc(local(timeStory(o)))}</strong>
    </section>
    <details class="dash-charges"><summary>
      <span>${tr('Paid','实付')} <b>$${o.total}</b></span>
      <small>${tr('Tip','小费')} $${o.tip} · ${tr('Breakdown','看明细')}</small>
    </summary><dl>${charges.filter(([,v])=>v).map(([label,v])=>`<div><dt>${esc(label)}</dt><dd>$${v}</dd></div>`).join('')}
      </dl>
      <div class="dash-impact">${changes.join('')||tr('No change to your stats','这次状态没变')}</div>
    </details>
    ${labNote(s,note)}
    <div class="dash-end"><button type="button" data-action="journey-dash-tab" data-id="past">${tr('All orders','全部订单')}</button>
      <button type="button" data-action="journey-close">${tr('Back to campus','回到校园')}<span class="dash-return" aria-hidden="true"> →</span></button></div>
    ${ui.dashPost===o.note && o.page===s.journey.pages.length?foundStamps(ui.newLife):''}
    ${first?`<small class="dash-installed">${tr('DashBox is now in your Apps menu.','以后点「消息」就能找到 DashBox。')}</small>`:''}
  </article>`;
}
export function dashView(s,ui) {
  const i=ui.dashIndex,o=Number.isInteger(i) && s.journey.errands?.[i];
  return `<div class="dash-page">${ui.readerError?`<p role="alert">${esc(ui.readerError)}</p>`:''}${o?bill(s,o,i,ui):menu(s,ui)}</div>`;
}
