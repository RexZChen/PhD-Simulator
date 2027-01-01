import {
  slots, activityGroups, extraActivities, blockValue, breakHealth, planningWeeks, weekFor, firstDay, lastDay, lockedAt, periodOf, plans, planAt,
  monthFor, today, planToken, lastMonth, canPlan, interruptedTask, frozenPlan, startsAt, endsAt,
} from '../data/agenda.js';
import { dashShortcut } from './dashbox.js';
import { routineBar,routineControls } from './term-plans.js';
import { routineFor } from '../data/term-plans.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { activityWho, blockReason, visibleActivities } from '../engine/agenda.js';
import { presetState } from '../engine/agenda-presets.js';
import { repeatPreview } from '../engine/plan-series.js';
import { groceryList } from './grocery-list.js';
import { tasks as kinds, taskName, activityIcon, prediction, blockExplanation, allWeeks, seriesCost } from './weekly.js';
import { contactPicker,correspondents } from './circle.js';
import {
  dateAttrs, nav, locks, lesson, calendarName, range, viewSwitch, calendarView, coursePreview,
  activeSlot, clockTime, inProgress, isPast, planMark, results, timeCell,
} from './calendar-views.js';
import { quickPlanner } from './agenda-presets.js';
import { sealedPaper } from '../data/story.js';
import { manuscripts, folio, waiting, underway } from '../data/manuscripts.js';
import { requirement } from '../data/degree.js';
import { daysIn, calendarOf, SHORT, holidays, shortLabel } from '../data/calendar.js';
import { entryText,activePeers,firstName } from '../engine/state.js';
import { tr, local, prof } from './reader-text.js';
import { lastMonth as enrollmentEnd, longRun, finalBell } from '../data/horizon.js';
import { esc } from './helpers.js';
import { t } from '../i18n/index.js';

export const cash=`<svg viewBox="0 0 24 22" width="25" height="23" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#66b197" d="M2 5h2V3h8V2h8v9H2z"/><path fill="#c6ecad" d="M8 5h3V4h7v4H8z"/>
  <path fill="#ed984e" d="M1 6h20v2h2v11h-2v2H3v-2H1z"/><path fill="#ffcc72" d="M2 6h19v3H2zM3 9h2v10H3z"/>
  <path fill="#ad594b" d="M14 11h9v7h-9v-1h-1v-5h1z"/><path fill="#fff3c1" d="M16 13h3v3h-3z"/>
</svg>`;
export const clock=`<svg viewBox="0 0 24 22" width="25" height="23" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#92bbdf" d="M2 4h20v16h-2v1H4v-1H2z"/><path fill="#fff1cd" d="M2 8h19v11H2z"/>
  <path fill="#ff8373" d="M2 3h20v6H2z"/><path fill="#d2e7ec" d="M6 1h2v5H6zm10 0h2v5h-2z"/>
  <path fill="#845878" d="M5 11h3v2H5zm5 0h3v2h-3zm5 0h3v2h-3zM5 15h3v2H5z"/><path fill="#e26556" d="M10 15h3v2h-3z"/>
</svg>`;
export const panelName=k=>k==='agenda'?tr('Spend your time','花时间'):tr('Spend your money','花点钱');
export const focusDates=s=>{
  const page=s.journey.pages.findLast(p=>p.kind!=='campus');
  return plans(s).filter(a=>a.result && a.note>=(page?.start??0));
};
export function planSummary(s) {
  const recent=sealedPaper(s)?[]:focusDates(s);
  if(!recent.length) return '';
  const hit=recent.find(a=>a.result==='lost');
  if(hit) return tr('Meeting took ','导师临时加会，取消了 · ')+taskName(s,hit);
  if(recent.some(a=>a.result==='rest')) return tr('You needed rest more than this block','原计划没办成，改为休息');
  if(recent.length===1) return taskName(s,recent[0])+' · '+local(results[recent[0].result]);
  const done=recent.filter(a=>['done','short'].includes(a.result)).length;
  return tr(`Calendar · ${done}/${recent.length} done`,`日程 · 完成 ${done}/${recent.length} 项`);
}
const lock=`<svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true"><rect x="1" y="5" width="10" height="8" rx="2" fill="currentColor"/><path d="M3 5V4c0-4 6-4 6 0v1" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
export function agendaSwitch(s,ui) {
  if(!canPlan(s)) return '';
  const count=plans(s).filter(a=>!a.result).length;
  const label=ui.calendarList?tr('Plan','安排'):tr('To-do','待办')+(count?' '+count:'');
  const icon=ui.calendarList?'<path d="M3 5h14v12H3z M3 9h14 M7 2v5 M13 2v5"/>':
    '<path d="M1 5l2 2 4-5 M9 5h9 M2 13h4v4H2z M9 15h9"/>';
  return nav('agenda-switch',label,`<svg viewBox="0 0 20 20" width="17" height="17" stroke="currentColor"
    stroke-width="1.7" fill="none" aria-hidden="true">${icon}</svg>${label}`,'','class="j-agenda-switch"');
}

export function selectDay(s,month,day,slot) {
  const start=monthFor(periodOf(s));
  if(!Number.isInteger(month) || month<0 || month>lastMonth(s)) month=Math.min(lastMonth(s),start);
  const first=month===start?today(s):1;
  if(!Number.isInteger(day) || day<1 || day>daysIn(month,s)) day=first;
  const w=weekFor(month,day),items=plans(s,w,day);
  const locks=slots.map((_,i)=>lockedAt(s,w,day,i));
  if(!Number.isInteger(slot) || slot<0 || slot>2 || (locks[slot] && !planAt(s,w,day,slot))) {
    const next=locks.findIndex(x=>!x);
    slot=items.find(a=>!a.result)?.slot??items.at(-1)?.slot??next;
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
      if(!p.rebuttalDone && !p.afterRebuttal) add(p.timeline.rebuttal,name+tr(' · Reviews',' · 返评（看评语）'));
      add(p.timeline.decision,name+tr(' · Decision',' · 出结果'));
    } else if(p.targetVenue) add(p.targetMonth,number+' · '+p.targetVenue+tr(' · Submit',' · 投稿'));
  });
  const g=requirement(s);
  if(locks[g.kind] && s.milestones[g.kind+'Month']!=null && g.date>lastMonth(s))
    add(g.date,local(locks[g.kind]));
  if(longRun(s) && s.month>=finalBell(s)) add(enrollmentEnd(s),tr('Enrollment ends','学籍到期'));
  if(!rows.length) return '';
  const label=tr('Expected','预计');
  const list=rows.sort((a,b)=>a.when-b.when).map(r=>
    `<div><b>${month==null?shortLabel(r.when,s):label}</b><span>${esc(r.label)}</span></div>`).join('');
  return (month==null?`<h4>${label}</h4>`:'')+`<div class="j-reminders">${list}</div>`;
}

const buttonData=(s,w,d,slot,id)=>`data-turn="${planToken(s)}" data-week="${w}" data-day="${d}" data-slot="${slot}" data-id="${id}"`;
function repeatButton(s,item,added) {
  if(item.id==='crunch') return '';
  const copies=added||repeatPreview(s,item);
  if(!copies.length) return '';
  const {week,day,slot,id}=item;
  const dates=copies.map(c=>c.day).join(tr(', ','、'));
  const month=calendarOf(monthFor(week),s).month;
  const days=tr(SHORT[month-1]+' '+dates,month+' 月 '+dates+' 日')+seriesCost(id,copies.length,item.store);
  const label=added?tr('✓ Also on '+days,'✓ 已重复到 '+days):tr('↻ Repeat on '+days,'↻ 重复到 '+days);
  const undo=added?tr('Undo','撤销'):'';
  return nav('repeat',label+' '+undo,`<span>${label}</span><b>${undo||'+'}</b>`,
    buttonData(s,week,day,slot,id),'class="j-repeat"');
}
// Looking up somebody never writes to the calendar. Show the first
// available block, and let the player choose whether to commit to it.
export function contactDay(s,ref,turn) {
  if(!canPlan(s) || turn!==planToken(s) || !correspondents(s).some(c=>c.id===ref)) return;
  const block=nextOpen(s);
  if(block) return {...block,category:'people',invite:ref};
}

export function shiftDay(s) {
  if(!canPlan(s) || sealedPaper(s)) return;
  const block=nextOpen(s);
  if(block && !blockReason(s,{...block,id:'shift'})) return {...block,view:'day',suggestion:'shift'};
}

export function nextOpen(s,{soonest=false}={}) {
  const weeks=planningWeeks(s);
  // A personal errand from an app is time sensitive. Keep invitations
  // spread across the semester, but fill the nearest gap for a sick day.
  if(soonest) weeks.sort((a,b)=>a-b);
  for(const week of weeks) {
    const month=monthFor(week);
    const start=week===periodOf(s)?today(s):firstDay(week);
    for(let day=start;day<=lastDay(s,week);day++) {
      const hour=slots.findIndex((_,slot)=>!lockedAt(s,week,day,slot) && !planAt(s,week,day,slot));
      if(hour!==-1) return {week,month,day,slot:hour};
    }
  }
  return undefined;
}

export function appDay(s,task) {
  if(!canPlan(s) || sealedPaper(s) || !['pet','break','nap','support','carcare'].includes(task)) return;
  if(task==='pet' || task==='carcare') {
    const next=plans(s).find(a=>a.id===task && !a.result);
    if(next) return {week:next.week,month:monthFor(next.week),day:next.day,slot:next.slot,view:'day'};
  }
  const block=nextOpen(s,{soonest:true});
  if(block) return {...block,view:'day',category:extraActivities[task]?.group||'common',suggestion:task};
}

function movePrompt(s,source) {
  const title=calendarName(s,monthFor(source.week),source.day)+' '+slots[source.slot]+' · '+taskName(s,source);
  const label=tr('Cancel move','取消改期');
  return `<div class="cal-moving"><div><b>${esc(title)}</b>
    <small>${tr('Choose a free time. The old booking stays until you confirm.','先选空档。确认改期前，原安排会保留。')}</small></div>
    ${nav('move-cancel',label,label)}</div>`;
}

// Show the actual logged result, including a missed appointment or forced
// rest. A receipt must never be treated as a fresh invitation to do it again.
function timeReceipt(s,a,mark) {
  const when=calendarName(s,monthFor(a.week),a.day)+' · '+range(a.slot);
  const label=mark.label+' · '+taskName(s,a);
  const live=mark.kind==='live';
  const elapsed=live?s.journey.live.minute-startsAt[a.slot]:0;
  const length=endsAt[a.slot]-startsAt[a.slot];
  const note=live?tr('Result at '+clockTime(endsAt[a.slot]),clockTime(endsAt[a.slot])+' 结算'):
    entryText(s,s.history[a.note]);
  const meter=live?`<progress value="${elapsed}" max="${length}" aria-label="${esc(mark.label)}"></progress>`:'';
  return `<section class="j-set cal-receipt cm-${mark.kind}" role="status" data-result="${a.result||'live'}">
    <div><b>${mark.symbol} ${esc(label)}</b><small>${when}</small>${meter}<p>${esc(note)}</p></div></section>`;
}

function todayFull(s) {
  const d=today(s),w=weekFor(s.month,d);
  return slots.every((_,i)=>lockedAt(s,w,d,i)||planAt(s,w,d,i));
}
function selectedDay(s,{month:m,day:d,slot},{added,applied,category,invite,view,moving,revise,suggestion,future}={},lessons=[]) {
  const w=weekFor(m,d),booked=planAt(s,w,d,slot);
  const historical=isPast(s,m,d);
  const mark=planMark(s,booked);
  const item=mark?null:booked;
  const holiday=holidays(m,s).find(x=>x.day===d);
  const lockOld=frozenPlan(s,item);
  const dayMode=view==='day';
  const times=slots.flatMap((time,i)=>{
    const {own,reason,name,mark,title,cls,now}=timeCell(s,w,d,i);
    if(historical && !own) return [];
    const usable=!reason || !!mark;
    const stamp=dayMode?time+'<small>'+range(i).split('–')[1]+'</small>':time;
    const badge=mark?`<small class="cal-state">${mark.symbol} ${mark.kind==='live'?mark.label:
      mark.kind==='done'?local(results.done):tr('Changed','有变动')}</small>`:'';
    const icon=mark?'':reason?lock:own?'':'＋ ';
    const text=`<time>${stamp}</time><span>${icon}${esc(name)}</span>${badge}`;
    return {start:time,html:nav('hour',title,text,`${dateAttrs(m,d)} data-slot="${i}"`,
      `aria-pressed="${usable && i===slot}" ${usable?'':'disabled'} class="${cls}${own?' own':''}"${now?' aria-current="time"':''}`)};
  });
  const lessonRows=lessons.map(c=>({start:c.start,html:lesson(c,s)}));
  const rows=dayMode?[...times,...lessonRows].sort((a,b)=>a.start.localeCompare(b.start)):times;
  if(dayMode && s.journey.live && m===s.month && d===today(s)) {
    const time=clockTime(s.journey.live.minute);
    const at=rows.findIndex(row=>row.start>time);
    const now=`<div class="cal-now"><time>${time}</time>${tr('Now','现在')}</div>`;
    rows.splice(at<0?rows.length:at,0,{html:now});
  }
  const dayPlans=plans(s,w,d);
  const total=plans(s,w).filter(a=>!a.result).length;
  const count=dayPlans.length?tr(dayPlans.length+(dayPlans.length===1?' plan':' plans'),'共 '+dayPlans.length+' 项'):
    tr('2h per plan','每项 2 小时');
  const heading=historical?tr('My history','个人记录'):dayMode?tr('Your day','当天安排'):calendarName(s,m,d);
  const top=`<div class="j-appointment"><strong>${heading}</strong>
    <span>${historical?calendarName(s,m,d):holiday?esc(t(holiday.name)):count}</span></div>
    ${dayMode?'':lessonRows.map(row=>row.html).join('')}
    <div class="j-times${dayMode || historical?' cal-rail':''}">${rows.map(row=>row.html).join('')}</div>`;
  if(historical && !booked)
    return top+`<p class="j-plan-note">${tr('No personal plans saved for this date.','这天没有个人安排记录。')}</p>`;
  if(mark) return top+timeReceipt(s,booked,mark);
  const reserved=slots.map((_,i)=>lockedAt(s,w,d,i));
  const full=m===s.month && d===today(s) && todayFull(s);
  const order=full?dashShortcut(s,'full'):'';
  const pi=reserved.includes('summons')?'summons':reserved.find(kind=>['lab','advisor'].includes(kind));
  const owner=pi?`<p class="j-organizer">${lock} ${esc(prof(s.advisor))} · ${tr('Organizer','组织者')}${pi==='summons'?tr(' · New invitation',' · 临时邀请'):''}</p>`:'';
  if(moving) {
    const target=slot>=0 && !booked && !reserved[slot];
    const label=target?tr('Move to ','改到 ')+calendarName(s,m,d)+' · '+range(slot):
      tr('That slot is taken. Pick an open one.','这个时段已被占用，请选空档。');
    return top+owner+nav('move-here',label,esc(label),buttonData(s,w,d,slot,'move'),`class="cal-commit" ${target?'':'disabled'}`);
  }
  let notice='';
  if(item) {
    const when=calendarName(s,m,d)+' · '+range(slot);
    const text=lockOld?tr('Locked by the organizer','固定日程，不能改'):
      reserved[slot]?tr('Conflict · pick another time','有冲突，另选空档'):tr('Scheduled','已安排');
    const recurring=routineFor(s,item)>=0;
    const edit=nav('revise',tr('Change activity','换一项'),revise?tr('Keep','不换了'):tr('Change','换一项'));
    const controls=lockOld?lock:`<div class="cal-edit">
      ${future?'':nav('move',tr('Move to a free time','改到另一个空档'),tr('Move','改期'),buttonData(s,w,d,slot,item.id))}
      ${!reserved[slot]?edit:''}
      ${nav('schedule',tr('Remove this block','取消这项安排'),future?tr('Remove onward','取消这次及以后'):tr('Remove','取消'),buttonData(s,w,d,slot,'clear'))}</div>`;
    notice=`<div class="j-set${lockOld?' j-held':''}" role="status"><div><b>${text} · ${esc(taskName(s,item))}</b><small>${when}</small></div>
      ${!lockOld && !reserved[slot] && (!revise || recurring)?routineControls(s,item,future):''}
      ${controls}${!revise?prediction(s,item):''}
      ${!recurring && !lockOld && !applied && !revise && !reserved[slot]?repeatButton(s,item,added):''}</div>`;
    if(!recurring && !lockOld && !added && !revise && !reserved[slot]) notice+=allWeeks(s,item,applied);
  }
  if(!item && slot>=0 && !booked?.result) notice=allWeeks(s,null,applied);
  if(slot<0 || lockOld) return top+owner+notice+`<p class="j-plan-note">${lockOld && !s.summons?.answered && reserved[slot]==='summons'?
    tr('Return to the story to answer. Other free times are still yours.','回到故事里回复导师。其他空档照常排。'):
    tr('This time is taken. Pick another date.','这段时间已被占用，换个日期看看。')}</p>`+order;
  const note=holiday?.note?`<p class="j-holiday">${esc(t(holiday.note))}</p>`:'';
  const change=!item || (revise && !reserved[slot]);
  const hint=total && change && (!item || total>1)?`<p class="cal-load">${tr('More in the same week? Later plans pay off less.','这周还排？越往后越累，后面的收益会打折。')}</p>`:'';
  return top+owner+notice+(change?'':order)+hint+(change?taskPicker(s,{m,d,w,slot},item,category,invite,suggestion):'')+note;
}

function taskPicker(s,{m,d,w,slot},item,category,invite,suggestion) {
  const during=range(slot);
  const heading=item?tr(`Replace plan · ${during}`,`替换安排 · ${during}`):
    tr(`Add to calendar · ${during}`,`添加日程 · ${during}`);
  const g=requirement(s);
  const value=(id,n)=>' +'+blockValue(s,w,id,n,d,slot);
  const rest=breakHealth(s,w,d,slot);
  const peers=activePeers(s);
  const friend=peers.find(w=>w.id===s.story?.tablePeer)||peers[0];
  const hints={
    crunch:tr('Health −7 · energy −16','健康 −7 · 精力 −16 · 压力 +10'),
    shift:tr('+$44 · energy −6','+$44 · 精力 −6'),
    paper:tr(slot===2?'Extra work · health −2':'Extra work · health −1',slot===2?'夜间赶稿 · 健康 −2 · 精力 −5':'赶论文 · 健康 −1 · 精力 −3'),
    study:(g.kind==='prelim' && g.have<g.need?tr('Coursework','课程进度'):tr('Exam prep','备考进度'))+value('study'),
    jobs:tr('Job prep','求职准备')+value('jobs',3),practice:tr('Advisor support','导师好感 ↑ · 精力 −3'),
    friend:friend?tr('Walk with '+firstName(friend.name),'和 '+firstName(friend.name)+' 散步'):tr('Call home','给家里打电话'),
    break:rest===blockValue(s,w,'break',4,d,slot)?tr('Health','健康')+' +'+rest:rest?
      tr('Crunch · health +','赶工期间 · 健康 +')+rest:tr('Stress −','压力 −')+blockValue(s,w,'break',6,d,slot),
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
  const picker=people?contactPicker(s,who):group.key==='life'?groceryList(s,{
    block:{week:w,day:d,slot,id:'groceries'},current:item,attr:buttonData(s,w,d,slot,'groceries'),
  }):'';
  const matches=id=>!!activityWho(s,{id,ref:who});
  const order=people && who?group.ids.filter(id=>!['exchange','coffee'].includes(id) || matches(id))
    .sort((a,b)=>Number(matches(b))-Number(matches(a))):group.ids;
  if(suggestion && order.includes(suggestion)) order.sort((a,b)=>Number(b===suggestion)-Number(a===suggestion));
  const jobs=order.map(id=>{
    const block={week:w,day:d,slot,id};
    if(who && activityWho(s,{id,ref:who})) block.ref=who;
    const active=item?.id===id && !item.store && item.slot===slot && item.day===d &&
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
      `${active||why?'disabled':''} aria-pressed="${active}" class="j-task${id===suggestion?' cal-suggest':''}${id==='crunch'?' j-hard-week':''}${why?' j-no-time':''}"`);
  }).join('');
  return `<div class="j-picker"><h4>${heading}</h4>${categories}${picker}
    <div id="j-agenda-tasks" class="j-tasks${group.key==='common'?'':' j-outings'}">${jobs}</div></div>`;
}

export function clashCopy(s) {
  const a=s.summons?.from==='advisor' && interruptedTask(s);
  if(!a) return '';
  const name=taskName(s,a);
  const date=calendarName(s,monthFor(a.week),a.day);
  return tr(`${date} at ${slots[a.slot]}. You’d set aside two hours for “${name}.” The invite lists a start time. That’s it.`,
    `${date}，${slots[a.slot]}。原本排了两小时「${name}」，导师又约你开会。结束时间那一栏，空着。`);
}

function list(s,items,done,preview=false) {
  if(!items.length) return '';
  const rows=items.map(a=>{
    const m=monthFor(a.week);
    const year=calendarOf(m,s).year;
    const day=calendarName(s,m,a.day)+(year===calendarOf(s.month,s).year?'':' · '+year);
    const title=taskName(s,a);
    const active=activeSlot(s,a);
    const status=done?local(results[a.result]):active?inProgress(s,a):'';
    const content=`<span><b>${day} · ${esc(title)}</b><small>${slots[a.slot]}${status?' · '+status:''}</small></span>`;
    if(!done) {
      const taken=!active && lockedAt(s,a.week,a.day,a.slot);
      return nav('day',day+' · '+slots[a.slot]+' · '+title+(active?' · '+status:''),content+`<b>${taken?lock:'›'}</b>`,dateAttrs(m,a.day)+` data-slot="${a.slot}"`,
        `class="j-plan-row j-pending${taken?' j-conflict':active?' cm-live':''}"`);
    }
    const view=tr('View day','查看当天');
    const open=canPlan(s)?nav('day',view+' · '+day+' · '+title,view+' ›',
      dateAttrs(m,a.day)+` data-slot="${a.slot}" data-view="day"`,'class="cal-history-link"'):'';
    return `<details class="j-archive" data-result="${a.result}"><summary class="j-plan-row">${content}<b>${a.result==='lost'?'!':'⌄'}</b></summary>
      <p>${esc(entryText(s,s.history[a.note]))}</p>${open}</details>`;
  });
  if(preview) return `<div class="j-digest${items[0].result==='lost'?' is-lost':''}">${rows.join('')}</div>`;
  return `<h4>${done?tr('Past plans','过去的安排'):tr('Coming up','待办')} · ${items.length}</h4>${rows.join('')}`;
}

// A daily template can fill more than 4,000 slots. Keep every receipt
// reachable without building thousands of hidden disclosure controls.
function earlier(s,items) {
  if(items.length<=60) return list(s,items,true);
  const counts=new Map();
  for(const a of items) {
    const m=monthFor(a.week);
    counts.set(m,(counts.get(m)||0)+1);
  }
  const first=monthFor(items[0].week);
  const options=Array.from(counts,([m,n])=>`<option value="${m}">${esc(shortLabel(m,s))} · ${n}</option>`);
  return `<label class="j-receipt-month">${tr('Look up a month','按月查找')}
    <select data-archive-month>${options.join('')}</select></label>
    <div data-archive-rows>${list(s,items.filter(a=>monthFor(a.week)===first),true)}</div>`;
}
export function archiveRows(s,month) {
  const prior=plans(s).filter(a=>a.result).reverse().slice(6);
  return list(s,prior.filter(a=>monthFor(a.week)===month),true);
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
  const {month,day,slot}=ui.calendar||(clash?{month:monthFor(clash.week),day:clash.day,slot:clash.slot}:{});
  const selected=selectDay(s,month,day,slot);
  const rows=plans(s);
  const pending=rows.filter(a=>!a.result);
  const recent=rows.filter(a=>a.result).reverse();
  const latest=focusDates(s).find(a=>a.result==='lost')||recent[0];
  if(ui.calendarList || !canPlan(s)) {
    const empty=tr('Pick a free block on the calendar to add a plan here.','点日历上的空档，加一项日程。');
    return `<section class="j-planner j-checklist">
      ${canPlan(s)?(list(s,pending,false)||`<p class="j-plan-note">${empty}</p>`):''}
      ${canPlan(s)?reminders(s):''}
      ${list(s,recent.slice(0,6),true)}
      ${canPlan(s)?invitations(s):''}
      ${recent.length>6?`<details class="j-fold"><summary>${tr('Earlier','更早的安排')} · ${recent.length-6}</summary>${earlier(s,recent.slice(6))}</details>`:''}
    </section>`;
  }
  const digest=latest?list(s,[latest],true,true):'';
  if(!clash && !ui.calendar?.day) {
    const state=presetState(s,ui.calendar?.preset);
    return `<section class="j-planner j-compact">
      ${viewSwitch(s,'quick',state.month)}${todayFull(s)?dashShortcut(s,'full'):''}${digest}${quickPlanner(s,state,cash)}
      ${routineBar(s,{month:state.month,receipt:ui.calendar?.receipt,open:ui.calendar?.terms})}
      ${coursePreview(s,state.month)}${reminders(s,state.month)}
    </section>`;
  }
  const view=ui.calendar?.view||'month';
  const display=calendarView(s,selected,view);
  const moving=ui.calendar?.moving;
  return `<section class="j-planner" data-view="${view}">
    ${viewSwitch(s,view,selected.month,!!moving)}
    ${moving?movePrompt(s,moving):routineBar(s,{...selected,view,receipt:ui.calendar?.receipt,open:ui.calendar?.terms})}
    ${display.html}
    ${view==='month'?display.deadlines:''}
    ${selectedDay(s,selected,ui.calendar||{},display.lessons)}
    ${view==='month'?'':display.deadlines}
    ${reminders(s,selected.month)}
    <label class="j-item j-personal"><span>${tr('Choose my monthly focus','每月自己选主任务')}
      <small>${tr('Turns on Full mode. Quick picks the main task for you. Your bookings stay put.',
        '勾选会切到细玩。精简模式自动选主任务，排好的日程照常执行。')}</small></span>
      <input type="checkbox" data-comfort="handsOn" ${settings.handsOn?'checked':''}></label>
  </section>`;
}
