import { blockBudget,busLoad,carPrice,carMonthly } from '../data/transport.js';
import { canPlan,extraActivities,firstDay,monthFor,plans,today,slots } from '../data/agenda.js';
import { calendarOf,daysIn,firstWeekday,shortLabel,SHORT } from '../data/calendar.js';
import { tr } from './reader-text.js';
import { icon } from './icons.js';
import { activeSlot,inProgress } from './calendar-views.js';

const dollars=n=>'$'+n.toLocaleString('en-US');
const busEvent='firstyear_life_bus_schedule';
const servicePrice=extraActivities.carcare.price;
const registration=300; // The purchase receipt in playBlock.

function purchase(s) {
  if(!s) return;
  const pages=s.journey?.pages;
  if(blockBudget(s).mode==='buy') return pages.findLast(p=>p.kind==='ride');
  // The original bus event bought the car outright. Its transcript and its
  // history entry are two records of one transaction, never two purchases.
  const due=p=>p.month==null || p.month<=s.month;
  return pages?.find(p=>p.kind==='event' && p.key===busEvent && p.choice==='car' && due(p)) ||
    s.history?.find(h=>h.i18n?.ev===busEvent && h.i18n.ch==='car' && due(h));
}

export function hasCar(s) { return !!purchase(s); }

// Only completed care and the owner's own breakdown belong to this car.
// A friend can get stranded in exactly the same scene before you buy yours.
function expenses(s,bought) {
  const recurring=bought.kind==='ride', pages=s.journey?.pages||[];
  const lastBill=Math.min(s.month,s.ledger?.month??s.month);
  const bills=recurring && Number.isInteger(bought.month)?Math.max(0,lastBill-bought.month):0;
  const care=plans(s).filter(a=>a.id==='carcare');
  const visits=care.filter(a=>a.result==='done' || a.result==='short');
  const index=pages.indexOf(bought);
  const jump=pages.find((p,i)=>p.kind==='setback' && p.key==='car' && p.month<=s.month &&
    (index>=0?i>index:bought.month!=null && p.month>=bought.month));
  // Older pages lack impact. "nearby" has always billed $38 in playSetback.
  const roadside=jump?.choice==='nearby'?Math.abs(jump.impact?.money??38):0;
  const service=visits.length*servicePrice+roadside;
  const running=service+bills*carMonthly;
  return {recurring,bills,visits,next:care.find(a=>!a.result),jump,roadside,service,running,total:carPrice+running};
}

// No GPS or odometer in a save. Count elapsed weekdays from the start of
// the purchase week. Re-estimate the whole route if the student moves.
function commute(s,bought) {
  if(!Number.isInteger(bought.month)) return;
  const oneWay=Math.max(1,[2,4,7][busLoad(s.program?.id)]+Math.round(2*(s.housing?.commute||0)));
  const start=bought.week===4?daysIn(bought.month,s):firstDay(bought.week||0);
  const end=s.week>=4?daysIn(s.month,s)+1:today({...s,week:s.week||0});
  let days=0;
  for(let m=bought.month;m<=s.month;m++) {
    const first=m===bought.month?start:1;
    const stop=m===s.month?end:daysIn(m,s)+1;
    const offset=firstWeekday(m,s);
    for(let d=first;d<stop;d++) {
      const weekday=(offset+d-1)%7;
      if(weekday>=1 && weekday<=5) days++;
    }
  }
  return {oneWay,days,miles:days*2*oneWay};
}

// The parking lot, campus clock and hatchback share one 216 × 78 pixel grid.
function wheel(x) {
  return `<g transform="translate(${x} 59)">
    <path fill="#101620" d="M-5-10h10v2h3v3h2V5H8v3H5v2H-5V8h-3V5h-2V-5h2v-3h3z"/>
    <path fill="#677587" d="M-3-7h6v1h2v2h2v8H5v2H3v1h-6V6h-2V4h-2v-8h2v-2h2z"/>
    <path fill="#d9e3de" d="M-4-5h8v2h2v6H4v2h-8V3h-2v-6h2z"/>
    <path fill="#293340" d="M-1-5h2v3h-2zM-1 2h2v3h-2zM-5-1h3v2h-3zM2-1h3v2H2z"/>
    <path fill="#ffb774" d="M-1-1h2v2h-2z"/>
  </g>`;
}

function lot() {
  return `<svg class="car-lot" aria-hidden="true" viewBox="0 0 216 78" shape-rendering="crispEdges">
    <path fill="#505478" d="M0 0h216v78H0z"/>
    <path fill="#82628a" d="M0 8h216v8H0z"/>
    <path fill="#b6748b" d="M0 16h216v10H0z"/>
    <path fill="#f69775" d="M0 25h216v20H0z"/>
    <path fill="#ffc48b" d="M0 31h216v11H0z"/>
    <path fill="#ffd7a0" d="M9 15h13v-2h6v2h5v2H9zM111 12h12v-2h9v2h9v1h-30zM151 22h23v2h-23z"/>
    <path fill="#fff5c3" d="M47 11h10v2h4v3h2v3h2v10h-2v4h-3v2H44v-2h-3v-4h-2V19h2v-3h2v-3h4zM86 6h1v1h-1zM93 11h1v1h-1zM155 4h1v1h-1zM209 13h1v1h-1z"/>
    <path fill="#f69775" d="M25 25h26v1H25zM58 21h28v1H58zM36 29h32v1H36z"/>
    <path fill="#74516a" d="M0 27h9v4h10v-8h9v11h7v3h19v-3h17v-6h10v-7h8v7h16v6h25v-5h9v-4h9v10h13v-5h24v4h31v21H0z"/>
    <path fill="#413c59" d="M0 19h8v2h5v17h12v-3h7v3h6v5h23v-6h12v-5h45v4h25v-6h11v10h10v-5h8v-4h10V17h2v-4h2v-3h1V4h1v6h1v3h2v4h2v14h9V19h6v6h8v32H0z"/>
    <path fill="#23273f" d="M179 19h17v2h-17zM180 31h15v2h-15zM166 35h8v-3h41v3h1v24H0V37h11v4h8v-5h5v4h6v3h13v3h123z"/>
    <path fill="#ffd29a" d="M185 22h5v1h1v5h-1v1h-5v-1h-1v-5h1zM4 23h2v4H4zM9 29h2v3H9zM83 24h2v2h-2zM146 33h3v2h-3zM206 28h2v2h-2z"/>
    <path fill="#342e43" d="M187 23h1v2h2v1h-3z"/>
    <path fill="#f4a76f" d="M170 38h3v4h-3zM177 38h3v4h-3zM184 38h3v4h-3zM198 38h3v4h-3zM205 38h3v4h-3zM12 45h2v4h-2zM31 46h3v3h-3z"/>
    <path fill="#171c2b" d="M0 51h216v27H0z"/>
    <path fill="#333341" d="M0 56h216v15H0z"/>
    <path fill="#9e7664" d="M0 54h216v1H0zM1 69h28v1H1zM184 69h32v1h-32zM80 74h43v1H80z"/>
    <path fill="#99b8c5" d="M21 31h2v25h-2zM15 27h14v16H15z"/>
    <path fill="#2f536e" d="M16 28h12v14H16z"/>
    <path fill="#edf6e3" fill-rule="evenodd" d="M19 30h5v1h1v5h-1v1h-3v3h-2zM21 32v3h2v-3z"/>
    <path fill="#0b1019" d="M39 64h130v3H39zM48 44h3v-6h3v-4h3v-5h4v-3h47v2h6v3h5v3h5v3h5v3h22v1h10v2h6v4h3v8h2v6h-8v2H51v-2h-7V49h4z"/>
    <path fill="#926851" d="M169 47h7v2h10v2h10v2h14v2h6v7h-5v-2h-11v-2h-10v-2h-12v-2h-9z"/>
    <path fill="#ffdda1" d="M169 48h5v2h9v2h-14z"/>
    <path fill="#e2ece4" d="M54 43v-5h2v-4h3v-4h3v-2h46v2h5v3h5v3h5v3h5v4z"/>
    <path fill="#152435" d="M57 42v-4h2v-3h2v-4h46v1h5v3h5v3h5v3h4v2H57z"/>
    <path fill="#476487" d="M61 40v-4h2v-4h13v8zM79 32h13v8H79zM96 32h11v2h4v3h5v3H96z"/>
    <path fill="#8f99b2" d="M63 32h13v2H63zM79 32h9v2h-9zM96 32h10v2H96zM107 34h4v2h-4z"/>
    <path fill="#ffc490" d="M63 34h6v1h-6zM108 36h5v1h-5z"/>
    <path fill="#142335" d="M80 38h6v3h-6zM99 35h4v6h-4zM112 39h4v3h-4z"/>
    <path fill="#277679" d="M50 43h80v-1h20v1h10v2h6v5h2v8h-5v3H52v-3h-5V48h3z"/>
    <path fill="#51c5ac" d="M50 43h104v1h6v2h6v6H49v-7h1zM83 53h48v6H83z"/>
    <path fill="#a2ead0" d="M51 43h108v2H51zM132 45h30v1h-30z"/>
    <path fill="#183f4e" d="M48 53h117v2H48zM77 43h1v8h-1zM93 43h1v15h-1zM124 44h1v15h-1zM79 46h6v2h-6zM96 46h6v2h-6zM113 40h8v4h-8z"/>
    <path fill="#f7c28c" d="M48 52h116v1H48z"/>
    <path fill="#f55147" d="M47 46h7v7h-7z"/>
    <path fill="#ffe2a0" d="M47 46h6v2h-6zM157 47h11v5h-11z"/>
    <path fill="#ffffdf" d="M161 47h7v4h-7z"/>
    <path fill="#aac1bd" d="M45 55h10v3H45zM159 55h12v3h-12zM86 60h44v1H86zM114 40h5v1h-5z"/>
    ${wheel(70)}${wheel(145)}
  </svg>`;
}

function dial(label,amount,total) {
  const part=amount/total;
  const ticks=Array.from({length:11},(_,i)=>
    `<path transform="rotate(${i*18-90} 38 38)" d="M38 5v${i%5?4:7}"/>`).join('');
  return `<div class="car-dial">
    <svg viewBox="0 0 76 43" aria-hidden="true">
      <g fill="none" stroke-width="6">
        <path stroke="#334451" d="M6 38A32 32 0 0 1 70 38"/>
        <path stroke="currentColor" d="M6 38A32 32 0 0 1 70 38" pathLength="100" stroke-dasharray="${(100*part).toFixed(2)} 100"/>
      </g>
      <g stroke="#0f1822" stroke-width="1.5">${ticks}</g>
      <path fill="#f3f5e7" transform="rotate(${(part*180-90).toFixed(2)} 38 38)" d="M38 11l2 27h-4z"/>
      <circle cx="38" cy="38" r="4" fill="currentColor"/>
    </svg>
    <span>${label}</span> <b>${dollars(amount)}</b>
  </div>`;
}

function odometer(route) {
  if(!route) return '';
  const {miles,days,oneWay}=route;
  return `<details class="car-odo">
    <summary><span>${tr('Est. commute','估算通勤里程')}</span>
      <b><samp>${String(miles).padStart(6,'0')}</samp> ${tr('mi','英里')}</b>
    </summary>
    <p>${tr(`${days} weekday${days===1?'':'s'} × 2 trips × ${oneWay} mi. We use your current campus and home for the entire estimate, from the start of the week you bought the car through yesterday. No GPS on this model.`,
      `${days} 个工作日 × 每天 2 趟 × 单程 ${oneWay} 英里。按现在的学校和住处，从购车那周第一天算到昨天。车上没装 GPS。`)}</p>
  </details>`;
}

function monthly(s,bought,{recurring,bills}) {
  const gas=60,parking=30,insurance=carMonthly-gas-parking;
  const item=(label,n,path)=>`<div>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${path}"/></svg>
    <span>${label}</span><b>${dollars(n)}</b>
  </div>`;
  const start=Number.isInteger(bought.month)?shortLabel(bought.month+1,s):tr('the following month','购车次月');
  return `<section class="car-monthly">
    <h3>${tr('Monthly costs','每月用车费')} <b>${dollars(recurring?carMonthly:0)}</b></h3>
    ${recurring?`<div class="car-split">
      ${item(tr('Gas','油费'),gas,'M2 21h14M4 21V4h10v17M4 11h10M14 13h2v4a2 2 0 004 0V9l-4-4M18 7v4h2')}
      ${item(tr('Parking','停车'),parking,'M3 3h18v18H3zM10 18V7h3a3 3 0 010 6h-3')}
      ${item(tr('Insurance','保险'),insurance,'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6zM8 11l3 3 5-6')}
    </div>
    <p>${tr(`Estimated split. One charge in “Transit & other” from ${start}.`,
      `分项为估算。自 ${start} 起，合并扣一笔，计入「交通杂支」。`)}</p>`:
      `<p>${tr('Your original purchase had no monthly charge.','当时买车只收一次钱，这辆车没有月费。')}</p>`}
    ${recurring?`<div class="car-row"><span>${tr(`Billed · ${bills} × ${dollars(carMonthly)}`,`已扣 ${bills} 个月 × ${dollars(carMonthly)}`)}</span><b>${dollars(bills*carMonthly)}</b></div>`:''}
  </section>`;
}

function service(s,{visits,next,jump,roadside,service}) {
  const appointment=a=>{
    const {month,year}=calendarOf(monthFor(a.week),s);
    return tr(`${SHORT[month-1]} ${a.day}, ${year} · ${slots[a.slot]}`,`${year}年${month}月${a.day}日 ${slots[a.slot]}`);
  };
  const last=visits.at(-1);
  const status=activeSlot(s,next)?inProgress(s,next):tr('Next visit','已预约');
  const rescue=jump?tr(roadside?'The mechanic walked over. You paid for three miles.':
    'Three hours for the free jump. The ice cream did not make it.',
    roadside?'师傅从街对面走过来，按三英里收的出车费。':'免费搭电等了三小时。车救活了，冰淇淋没救回来。'):
    tr('The bus stops running. Your code doesn’t.','公交有末班车，跑实验没末班车。');
  return `<details class="car-service">
    <summary><span>${tr('Service & repairs','保养和维修')}</span> <b>${dollars(service)}</b></summary>
    <div class="car-row"><span>${tr('Car care','保养')} · ${visits.length} × ${dollars(servicePrice)}</span>
      <b>${dollars(visits.length*servicePrice)}</b></div>
    ${last?`<p>${tr('Last visit','上次保养')} · ${appointment(last)}</p>`:''}
    <div class="car-row"><span>${tr('Roadside help','道路救援')}</span><b>${dollars(roadside)}</b></div>
    <p>${rescue}</p>
  </details>
  <p class="car-booking">${next?tr(`${status} · ${appointment(next)}. No charge yet.`,`保养 · ${status} · ${appointment(next)}，尚未扣款。`):
    tr(`Car care takes two hours. ${dollars(servicePrice)} when done. No PI approval needed.`,`保养要两小时，做完扣 ${dollars(servicePrice)}。不用导师签字。`)}</p>`;
}

export function carView(s) {
  const bought=purchase(s);
  if(!bought) return '';
  const costs=expenses(s,bought);
  const suggest=!costs.next && s.milestones && canPlan(s);
  const date=Number.isInteger(bought.month)?shortLabel(bought.month,s):null;
  const plate=String((s.seed||0)>>>0).slice(-3).padStart(3,'0');
  return `<div class="car-panel">
    <div class="car-reg"><b>PHD · ${plate}</b><span>${date?tr(`Owned since ${date}`,`${date} 购入`):tr('Used hatchback','二手两厢车')}</span></div>
    ${lot()}
    <section class="car-instruments">
      ${dial(tr('Purchase','买车'),carPrice,costs.total)}
      <div class="car-total"><span>${tr('Total spent','累计投入')}</span><b>${dollars(costs.total)}</b></div>
      ${dial(tr('Upkeep','养车'),costs.running,costs.total)}
    </section>
    ${odometer(commute(s,bought))}
    ${monthly(s,bought,costs)}
    <details class="car-purchase">
      <summary><span>${tr('Purchase receipt','购车收据')}</span> <b>${dollars(carPrice)}</b></summary>
      <div class="car-row"><span>${tr('Used hatchback','二手两厢车')}</span><b>${dollars(carPrice-registration)}</b></div>
      <div class="car-row"><span>${tr('Registration & fees','上牌和手续费')}</span><b>${dollars(registration)}</b></div>
    </details>
    ${service(s,costs)}
    <div class="car-links">
      <button type="button" data-action="journey-extra-link" data-id="wallet">${icon('doc',18)}${tr('Wallet','看余额')}</button>
      <button type="button" data-action="journey-extra-link" data-id="agenda"${suggest?' data-suggestion="carcare"':costs.next?' data-booking="carcare"':''}>${icon('calendar',18)}${suggest?tr('Find a slot','挑保养时间'):tr('Calendar','打开日历')}</button>
    </div>
  </div>`;
}
