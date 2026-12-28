import {
  slots, activityGroups, extraActivities, blockValue, breakHealth, dayOfWeek, weekFor, firstDay, lastDay, lockedAt, periodOf, plans, planAt,
  monthFor, today, planToken, lastMonth, canPlan, interruptedTask, frozenPlan,
} from '../data/agenda.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { activityWho, blockReason, visibleActivities } from '../engine/agenda.js';
import { repeatPreview } from '../engine/plan-series.js';
import { tasks as kinds, taskName, activityIcon, prediction, blockExplanation, allWeeks, seriesCost } from './weekly.js';
import { contactPicker,correspondents } from './circle.js';
import { venueCalendar } from './venue-calendar.js';
import { sealedPaper } from '../data/story.js';
import { manuscripts, folio, waiting, underway } from '../data/manuscripts.js';
import { requirement } from '../data/degree.js';
import { daysIn, firstWeekday, calendarOf, MONTHS, SHORT, holidays, shortLabel } from '../data/calendar.js';
import { canShop, spendable } from '../engine/pocket.js';
import { entryText,activePeers,firstName } from '../engine/state.js';
import { tr, local, prof } from './reader-text.js';
import { esc } from './helpers.js';
import { t } from '../i18n/index.js';

const cash=`<svg viewBox="0 0 24 22" width="25" height="23" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#66b197" d="M2 5h2V3h8V2h8v9H2z"/><path fill="#c6ecad" d="M8 5h3V4h7v4H8z"/>
  <path fill="#ed984e" d="M1 6h20v2h2v11h-2v2H3v-2H1z"/><path fill="#ffcc72" d="M2 6h19v3H2zM3 9h2v10H3z"/>
  <path fill="#ad594b" d="M14 11h9v7h-9v-1h-1v-5h1z"/><path fill="#fff3c1" d="M16 13h3v3h-3z"/>
</svg>`;
const clock=`<svg viewBox="0 0 24 22" width="25" height="23" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#92bbdf" d="M2 4h20v16h-2v1H4v-1H2z"/><path fill="#fff1cd" d="M2 8h19v11H2z"/>
  <path fill="#ff8373" d="M2 3h20v6H2z"/><path fill="#d2e7ec" d="M6 1h2v5H6zm10 0h2v5h-2z"/>
  <path fill="#845878" d="M5 11h3v2H5zm5 0h3v2h-3zm5 0h3v2h-3zM5 15h3v2H5z"/><path fill="#e26556" d="M10 15h3v2h-3z"/>
</svg>`;
export const panelName=k=>k==='agenda'?tr('Spend your time','安排时间'):tr('Spend your money','花点钱');
export const focusDates=s=>plans(s).filter(a=>a.result && a.note>=(s.journey.pages.at(-1)?.start??0));
export function shortcuts(s) {
  if(s.phase!=='playing' || !s.program || s.milestones.graduated) return '';
  const pending=sealedPaper(s);
  const recent=pending?[]:focusDates(s);
  const badge=recent.some(a=>a.result==='lost' || a.result==='rest')?'!':recent.length?'✓':'';
  const button=(id,icon,label,enabled,why='',dot='')=>{
    const title=panelName(id)+(why?' · '+why:'');
    return `<button type="button" class="j-shortcut" data-action="journey-${id}" aria-label="${esc(title)}" title="${esc(title)}"
      aria-haspopup="dialog" ${enabled?'':'disabled'}>${icon}<span>${label}</span>${dot?`<b aria-hidden="true">${dot}</b>`:''}</button>`;
  };
  const shopping=!pending && canShop(s);
  const cause=pending?tr('Open the letter first','先拆信'):shopping?'':
    !spendable(s)?tr('No cash left','没有可用余额'):s.journey.purchases?.at(-1)?.month===s.month?
      tr('Paid this month','这月已消费'):tr('Unavailable right now','暂时不可用');
  return `<div class="j-tool-anchor"><div class="j-tools">
    ${button('wallet',cash,tr('Spend','花钱'),shopping,cause)}
    ${button('agenda',clock,tr('Plan','日程'),canPlan(s) || !pending && !!recent.length,pending?cause:'',badge)}
  </div></div>`;
}

const locks={
  past:['Past','已过去'],lab:['Lab meeting','组会'],advisor:['One-on-one','导师例会'],summons:['“Five minutes?”','“就五分钟”'],
  prelim:['Prelim','预考'],proposal:['Qualifying exam','资格考'],defense:['Defense','答辩'],
  leave:['Leave','休假中'],trip:['Conference','参加会议'],
};
const results={
  rest:['Rest instead','临时改为休息'],
  lost:['Your advisor took this slot','导师临时叫去开会，没做成'],short:['Kept the meeting short · done','把会开短了，照常完成'],
  trip:['Away at conference','出差，未完成'],leave:['On leave','休假暂停'],hearing:['Committee booking','考核占用'],
  moved:['Postponed','待重新安排'],done:['Done','已完成'],closed:['Retired','已归档'],
};
const weekdays=()=>tr(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],['日','一','二','三','四','五','六']);
const calendarName=(s,m,d)=>{
  const {month}=calendarOf(m,s);
  const w=weekdays()[dayOfWeek(s,m,d)];
  return tr(`${w}, ${SHORT[month-1]} ${d}`,`${month} 月 ${d} 日 · 周${w}`);
};
const range=i=>slots[i]+'–'+['12:00','16:00','21:00'][i];
export function planSummary(s) {
  const recent=sealedPaper(s)?[]:focusDates(s);
  if(!recent.length) return '';
  const hit=recent.find(a=>a.result==='lost');
  if(hit) return tr('Meeting took ','临时会议挤掉了')+taskName(s,hit);
  if(recent.some(a=>a.result==='rest')) return tr('Your plan gave way to rest','身体替你把安排改成了休息');
  if(recent.length===1) return taskName(s,recent[0])+' · '+local(results[recent[0].result]);
  const done=recent.filter(a=>['done','short'].includes(a.result)).length;
  return tr(`Calendar · ${done}/${recent.length} done`,`日程 · 完成 ${done}/${recent.length} 项`);
}
const lock=`<svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true"><rect x="1" y="5" width="10" height="8" rx="2" fill="currentColor"/><path d="M3 5V4c0-4 6-4 6 0v1" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
const nav=(action,label,content,info,attrs='')=>`<button type="button" aria-label="${esc(label)}" data-action="journey-${action}" ${info} ${attrs}>${content}</button>`;
const dateAttrs=(m,d)=>`data-month="${m}" data-day="${d}"`;
export function agendaSwitch(s,ui) {
  if(!canPlan(s)) return '';
  const count=plans(s).filter(a=>!a.result).length;
  const label=ui.calendarList?tr('Calendar','月历'):tr('To-do','待办')+(count?' '+count:'');
  const icon=ui.calendarList?'<path d="M3 5h14v12H3z M3 9h14 M7 2v5 M13 2v5"/>':
    '<path d="M1 5l2 2 4-5 M9 5h9 M2 13h4v4H2z M9 15h9"/>';
  return nav('agenda-switch',label,`<svg viewBox="0 0 20 20" width="17" height="17" stroke="currentColor"
    stroke-width="1.7" fill="none" aria-hidden="true">${icon}</svg>${label}`,'','class="j-agenda-switch"');
}

export function selectDay(s,month,day,slot) {
  const start=monthFor(periodOf(s));
  if(!Number.isInteger(month) || month<start || month>lastMonth(s)) month=Math.min(71,start);
  const first=month===start?today(s):1;
  if(!Number.isInteger(day) || day<first || day>daysIn(month,s)) day=first;
  const w=weekFor(month,day),item=planAt(s,w);
  const locks=slots.map((_,i)=>lockedAt(s,w,day,i));
  if(!Number.isInteger(slot) || slot<0 || slot>2 || locks[slot]) {
    const next=locks.findIndex(x=>!x);
    slot=item?.day===day && !locks[item.slot]?item.slot:next;
  }
  return {month,day,slot};
}

// A venue gives estimates by month. Keep them separate from invitations
// so the calendar never reserves a made-up two-hour block for a review.
function reminders(s,month) {
  const rows=[];
  const add=(when,label)=>{
    if(!Number.isInteger(when) || when<monthFor(periodOf(s)) || (month!=null && when!==month)) return;
    rows.push({when,label});
  };
  manuscripts(s).forEach((p,index)=>{
    if(!underway(p)) return;
    const number=tr('Paper ','稿件 ')+folio(index+1);
    if(waiting(p) && p.timeline) {
      const name=[number,p.submissionHistory?.at(-1)?.venue].filter(Boolean).join(' · ');
      if(!p.rebuttalDone && !p.afterRebuttal) add(p.timeline.rebuttal,name+tr(' · Reviews',' · 返评'));
      add(p.timeline.decision,name+tr(' · Decision',' · 出结果'));
    } else if(p.targetVenue) add(p.targetMonth,number+' · '+p.targetVenue+tr(' · Submit',' · 投稿'));
  });
  const g=requirement(s);
  if(locks[g.kind] && s.milestones[g.kind+'Month']!=null && g.date>lastMonth(s))
    add(g.date,local(locks[g.kind]));
  if(!rows.length) return '';
  const label=tr('Expected','预计');
  const list=rows.sort((a,b)=>a.when-b.when).map(r=>
    `<div><b>${month==null?shortLabel(r.when,s):label}</b><span>${esc(r.label)}</span></div>`).join('');
  return (month==null?`<h4>${label}</h4>`:'')+`<div class="j-reminders">${list}</div>`;
}

function monthGrid(s,m,selected) {
  const first=monthFor(periodOf(s)),last=lastMonth(s);
  const {month,year}=calendarOf(m,s);
  const title=tr(MONTHS[month-1]+' '+year,year+' 年 '+month+' 月');
  // An exam or other decision can still be open after the month's last
  // work period. The player can already book next month. It isn't today.
  const ahead=first>s.month;
  const home=ahead?tr('Start','月初'):tr('Today','今天');
  const from=ahead && m===first?`<small>${tr('Planning starts in','下月起可安排')}</small>`:'';
  const breaks=holidays(m,s);
  const venues=venueCalendar(s,m,selected);
  const days=Array.from({length:daysIn(m,s)},(_,i)=>{
    const day=i+1,w=weekFor(m,day),a=planAt(s,w);
    const past=m===first && day<today(s);
    const event=slots.some((_,i)=>!past && lockedAt(s,w,day,i));
    const own=a?.day===day && !a.result;
    const here=!ahead && m===first && day===today(s);
    const holiday=breaks.find(x=>x.day===day);
    const same=w===weekFor(m,selected) && !past;
    const dots=(event?' busy':'')+(own?' own':'')+(here?' today':'')+(holiday?' holiday':'')+
      (same?' j-week':'')+(same && (day===firstDay(w) || here)?' j-start':'')+(same && day===lastDay(s,w)?' j-end':'')+venues.classFor(day);
    const label=calendarName(s,m,day)+(event?tr(' · reserved',' · 有固定安排'):'')+(own?' · '+taskName(s,a):'')+
      (holiday?' · '+t(holiday.name):'')+venues.labelFor(day);
    return nav('day',label,`<span>${day}</span><i></i>`,dateAttrs(m,day),
      `class="j-day${dots}" aria-pressed="${selected===day}" ${here?'aria-current="date"':''} ${past?'disabled':''}`);
  });
  const button=(n,label,arrow)=>nav('month',label,arrow,`data-month="${m+n}"`,m+n<first || m+n>last?'disabled':'');
  return `<div class="j-month"><h3>${from}${title}</h3>
    ${nav('today',home,home,'','class="j-today"')}
    ${button(-1,tr('Previous month','上个月'),'‹')}${button(1,tr('Next month','下个月'),'›')}</div>
    <div class="j-days">${weekdays().map(d=>`<small>${d}</small>`).join('')}
    ${'<span></span>'.repeat(firstWeekday(m,s))}${days.join('')}</div>${venues.html}${reminders(s,m)}`;
}

const buttonData=(s,w,d,slot,id)=>`data-turn="${planToken(s)}" data-week="${w}" data-day="${d}" data-slot="${slot}" data-id="${id}"`;
function repeatButton(s,item,added) {
  if(item.id==='crunch') return '';
  const copies=added||repeatPreview(s,item);
  if(!copies.length) return '';
  const {week,day,slot,id}=item;
  const dates=copies.map(c=>c.day).join(tr(', ','、'));
  const month=calendarOf(monthFor(week),s).month;
  const days=tr(SHORT[month-1]+' '+dates,month+' 月 '+dates+' 日')+seriesCost(id,copies.length);
  const label=added?tr('✓ Also on '+days,'✓ 已重复到 '+days):tr('↻ Repeat on '+days,'↻ 重复到 '+days);
  const undo=added?tr('Undo','撤销'):'';
  return nav('repeat',label+' '+undo,`<span>${label}</span><b>${undo||'+'}</b>`,
    buttonData(s,week,day,slot,id),'class="j-repeat"');
}
// Looking up somebody never writes to the calendar. Show the first
// available block, and let the player choose whether to commit to it.
export function contactDay(s,ref,turn) {
  if(!canPlan(s) || turn!==planToken(s) || !correspondents(s).some(c=>c.id===ref)) return;
  const options={category:'people',invite:ref};
  for(let week=periodOf(s);week<(lastMonth(s)+1)*4;week++) {
    if(planAt(s,week)) continue;
    const month=monthFor(week);
    const start=week===periodOf(s)?today(s):firstDay(week);
    for(let day=start;day<=lastDay(s,week);day++) {
      const hour=slots.findIndex((_,slot)=>!lockedAt(s,week,day,slot));
      if(hour!==-1) return {week,month,day,slot:hour,...options};
    }
  }
  return {...selectDay(s),...options};
}

function selectedDay(s,{month:m,day:d,slot},{added,applied,category,invite}={}) {
  const w=weekFor(m,d),booked=planAt(s,w);
  const item=booked?.result?null:booked;
  const holiday=holidays(m,s).find(x=>x.day===d);
  const lockOld=frozenPlan(s,item);
  const details=slots.map((time,i)=>{
    const reason=lockedAt(s,w,d,i);
    const own=item?.day===d && item.slot===i;
    const name=reason?local(locks[reason]):own?local(kinds[item.id]):tr('Free','空闲');
    const label=range(i)+' '+name;
    const usable=!reason && !lockOld && !booked?.result;
    return nav('hour',label,`<time>${time}</time><span>${reason?lock:''}${esc(name)}</span>`,`${dateAttrs(m,d)} data-slot="${i}"`,
      `aria-pressed="${usable && i===slot}" ${usable?'':'disabled'}${!reason && !usable?' class="j-unavailable"':''}`);
  });
  const span=firstDay(w)+'–'+lastDay(s,w);
  const block=tr(`${span} · one 2h block`,`${span} 日 · 限一项 2 小时`);
  const top=`<div class="j-appointment"><strong>${calendarName(s,m,d)}</strong>
    <span>${holiday?esc(t(holiday.name)):block}</span></div>
    <div class="j-times">${details.join('')}</div>`;
  let notice='';
  if(item) {
    const when=calendarName(s,monthFor(w),item.day)+' · '+range(item.slot);
    const text=lockOld?tr('Locked by the organizer','已被组织者锁定'):
      lockedAt(s,w,item.day,item.slot)?tr('Conflict · pick another time','有冲突，另选空档'):tr('Scheduled','已安排');
    notice=`<div class="j-set${lockOld?' j-held':''}" role="status"><div><b>${text} · ${esc(taskName(s,item))}</b><small>${when}</small></div>
      ${lockOld?lock:nav('schedule',tr('Remove this block','取消这项安排'),tr('Remove','取消'),buttonData(s,w,item.day,item.slot,'clear'))}
      ${prediction(s,item)}
      ${item.day===d && item.slot===slot && !applied?repeatButton(s,item,added):''}</div>`;
    if(!lockOld && !added && !lockedAt(s,w,item.day,item.slot)) notice+=allWeeks(s,item,applied);
  }
  if(!item && slot>=0 && !booked?.result) notice=allWeeks(s,null,applied);
  const reserved=slots.map((_,i)=>lockedAt(s,w,d,i));
  const pi=reserved.includes('summons')?'summons':reserved.find(kind=>['lab','advisor'].includes(kind));
  const owner=pi?`<p class="j-organizer">${lock} ${esc(prof(s.advisor))} · ${tr('Organizer','组织者')}${pi==='summons'?tr(' · New invitation',' · 临时邀请'):''}</p>`:'';
  if(slot<0 || lockOld || booked?.result) return top+owner+notice+`<p class="j-plan-note">${lockOld?
    tr('Return to the story to answer this invitation. Other weeks are still yours.','回到故事里答复这份邀请。其他周还可以安排。'):
    tr('This block is reserved. Pick another date.','这段时间已被占用，换个日期看看。')}</p>`;
  const note=holiday?.note?`<p class="j-holiday">${esc(t(holiday.note))}</p>`:'';
  return top+owner+notice+taskPicker(s,{m,d,w,slot},item,category,invite)+note;
}

function taskPicker(s,{m,d,w,slot},item,category,invite) {
  const during=range(slot);
  const heading=item?tr(`Replace plan · ${during}`,`替换安排 · ${during}`):
    tr(`Add to calendar · ${during}`,`添加日程 · ${during}`);
  const g=requirement(s);
  const value=(id,n)=>' +'+blockValue(s,w,id,n);
  const rest=breakHealth(s,w);
  const peers=activePeers(s);
  const friend=peers.find(w=>w.id===s.story?.tablePeer)||peers[0];
  const hints={
    crunch:tr('Health −7 · energy −16','健康 −7 · 精力 −16'),
    shift:tr('+$44 · energy −6','+$44 · 精力 −6'),
    paper:tr(slot===2?'Extra work · health −2':'Extra work · health −1',slot===2?'加班赶稿 · 健康 −2':'多做一点 · 健康 −1'),
    study:(g.kind==='prelim' && g.have<g.need?tr('Coursework','课程进度'):tr('Exam prep','考核准备'))+value('study'),
    jobs:tr('Job prep','求职准备')+value('jobs',3),practice:tr('Advisor support','维护导师关系'),
    friend:friend?tr('Walk with '+firstName(friend.name),'和 '+firstName(friend.name)+' 散步'):tr('Call home','给家里打电话'),
    break:rest===blockValue(s,w,'break')?tr('Health','健康')+' +'+rest:rest?
      tr('Crunch · health +','加班中 · 健康 +')+rest:tr('Stress −','压力 −')+blockValue(s,w,'break',6),
  };
  const visible=visibleActivities(s,w);
  const seasonal=visible.find(id=>seasonalActivities.includes(id));
  const choices=seasonal?[seasonal,...visible.filter(id=>id!==seasonal)]:visible;
  const groups=Object.keys(activityGroups).map(key=>({
    key,ids:choices.filter(id=>(extraActivities[id]?.group||'common')===key),
  })).filter(group=>group.ids.length);
  const preferred=category || (item?.day===d && extraActivities[item.id]?.group);
  const group=groups.find(g=>g.key===preferred) || groups[0];
  const buttons=groups.map(({key,ids})=>{
    const title=local(activityGroups[key]);
    const special=seasonal && ids.includes(seasonal);
    const label=special?title+tr(' · This week · ',' · 本周 · ')+local(kinds[seasonal]):title;
    return nav('category',label,activityIcon(key)+title,
      `${dateAttrs(m,d)} data-slot="${slot}" data-id="${key}"`,
      `aria-pressed="${group.key===key}" aria-controls="j-agenda-tasks"${special?' class="j-occasion"':''}`);
  }).join('');
  const categories=`<div class="j-categories" role="group" aria-label="${tr('Activity categories','日程分类')}">${buttons}</div>`;
  const who=invite ?? item?.ref;
  const people=group.key==='people';
  const picker=people?contactPicker(s,who):'';
  const matches=id=>!!activityWho(s,{id,ref:who});
  const order=people && who?group.ids.filter(id=>!['exchange','coffee'].includes(id) || matches(id))
    .sort((a,b)=>Number(matches(b))-Number(matches(a))):group.ids;
  const jobs=order.map(id=>{
    const block={week:w,day:d,slot,id};
    if(who && activityWho(s,{id,ref:who})) block.ref=who;
    const active=item?.id===id && item.slot===slot && item.day===d &&
      (!item.ref || activityWho(s,block)?.id===item.ref);
    const reason=blockReason(s,active?item:block);
    const why=reason?blockExplanation(block,reason):'';
    const extra=extraActivities[id];
    const hint=why || hints[id] || (id===seasonal?tr('This week · ','本周 · '):'')+local(extra?.hint);
    const title=taskName(s,active?item:block);
    const costs=[extra?.price && '−$'+extra.price,
      extra?.energy && tr('Energy −','精力 −')+extra.energy].filter(Boolean);
    const price=costs.length?`<span class="j-cost">${costs.map(c=>`<span>${esc(c)}</span>`).join('')}</span>`:'';
    const content=`<b>${why?lock:''}${esc(title)}</b><small>${esc(hint)}</small>`;
    return nav('schedule',[title,hint,...costs].join(' · '),
      extra?`<span>${content}</span>${price}`:content,buttonData(s,w,d,slot,id)+(block.ref?' data-ref="'+esc(block.ref)+'"':''),
      `${active||why?'disabled':''} aria-pressed="${active}" class="j-task${id==='crunch'?' j-hard-week':''}${why?' j-no-time':''}"`);
  }).join('');
  return `<div class="j-picker"><h4>${heading}</h4>${categories}${picker}
    <div id="j-agenda-tasks" class="j-tasks${group.key==='common'?'':' j-outings'}">${jobs}</div></div>`;
}

export function clashCopy(s) {
  const a=s.summons?.from==='advisor' && interruptedTask(s);
  if(!a) return '';
  const name=taskName(s,a);
  const date=calendarName(s,monthFor(a.week),a.day);
  return tr(`${date} at ${slots[a.slot]}. You’d booked two hours for “${name}.” The new invitation has no end time.`,
    `${date}，${slots[a.slot]}。你的日历写着「${name}」。新邀请没填结束时间。`);
}

function list(s,items,done,preview=false) {
  if(!items.length) return '';
  const rows=items.map(a=>{
    const m=monthFor(a.week);
    const day=calendarName(s,m,a.day);
    const title=taskName(s,a);
    const content=`<span><b>${day} · ${esc(title)}</b><small>${slots[a.slot]}${done?' · '+local(results[a.result]):''}</small></span>`;
    if(!done) {
      const taken=lockedAt(s,a.week,a.day,a.slot);
      return nav('day',day+' · '+title,content+`<b>${taken?lock:'›'}</b>`,dateAttrs(m,a.day),
        `class="j-plan-row j-pending${taken?' j-conflict':''}"`);
    }
    return `<details class="j-archive" data-result="${a.result}"><summary class="j-plan-row">${content}<b>${a.result==='lost'?'!':'⌄'}</b></summary>
      <p>${esc(entryText(s,s.history[a.note]))}</p></details>`;
  });
  if(preview) return `<div class="j-digest${items[0].result==='lost'?' is-lost':''}">${rows.join('')}</div>`;
  return `<h4>${done?tr('Past plans','过去的安排'):tr('Coming up','待办')} · ${items.length}</h4>${rows.join('')}`;
}

function invitations(s) {
  const dates=[];
  const first=monthFor(periodOf(s));
  for(let m=first;m<=lastMonth(s);m++) {
    for(let d=m===first?today(s):1;d<=daysIn(m,s);d++) {
      const w=weekFor(m,d);
      for(let i=0;i<slots.length;i++) {
        const type=lockedAt(s,w,d,i);
        if(!type || type==='past') continue;
        const allDay=['leave','trip'].includes(type);
        if(allDay && dates.at(-1)?.type===type) break;
        const when=calendarName(s,m,d)+(allDay?'':' · '+slots[i]);
        const who=['advisor','lab','summons'].includes(type)?prof(s.advisor):'';
        const text=local(locks[type])+(who?' · '+who:'');
        const row=nav('day',when+' · '+text,`${lock}<span><b>${when}</b><small>${esc(text)}</small></span><b>›</b>`,
          dateAttrs(m,d),'class="j-plan-row j-invite"');
        dates.push({type,row});
        if(allDay) break;
      }
    }
  }
  return dates.length?`<h4>${tr('Reserved','固定安排')} · ${dates.length}</h4>${dates.map(d=>d.row).join('')}`:'';
}

export function agenda(s,ui,settings={}) {
  if(sealedPaper(s)) return '';
  const clash=!ui.calendar && interruptedTask(s);
  const {month,day,slot}=ui.calendar||(clash?{month:monthFor(clash.week),day:clash.day}:{});
  const selected=selectDay(s,month,day,slot);
  const rows=plans(s);
  const pending=rows.filter(a=>!a.result);
  const recent=rows.filter(a=>a.result).reverse();
  const latest=focusDates(s).find(a=>a.result==='lost')||recent[0];
  if(ui.calendarList || !canPlan(s)) {
    const empty=tr('Pick a free block on the calendar. It will show up here.','在月历上选个空档，加的事会出现在这里。');
    return `<section class="j-planner j-checklist">
      ${canPlan(s)?(list(s,pending,false)||`<p class="j-plan-note">${empty}</p>`):''}
      ${canPlan(s)?reminders(s):''}
      ${list(s,recent.slice(0,6),true)}
      ${canPlan(s)?invitations(s):''}
      ${recent.length>6?`<details class="j-fold"><summary>${tr('Earlier','更早的安排')} · ${recent.length-6}</summary>${list(s,recent.slice(6),true)}</details>`:''}
    </section>`;
  }
  return `<section class="j-planner">
    ${latest?list(s,[latest],true,true):''}
    ${monthGrid(s,selected.month,selected.day)}${selectedDay(s,selected,ui.calendar||{})}
    <label class="j-item j-personal"><span>${tr('Ask me about each free block','每段空档都问我')}
      <small>${tr('Choose my main task at normal speed. Fast-forward handles routine work.',
        '平时由我选这段时间的重心。快进时自动安排。')}</small></span>
      <input type="checkbox" data-comfort="handsOn" ${settings.handsOn?'checked':''}></label>
    <p class="j-plan-note">${tr('Pick one extra block per shaded week. Repeats help less in the same month.',
      '高亮日期里可加一件事，同月重复做，收益会递减。')}</p>
    <div class="j-legend"><span>${tr('Reserved','固定安排')}</span><span>${tr('Mine','我的安排')}</span><span>${tr('Campus dates','校历')}</span></div>
  </section>`;
}
