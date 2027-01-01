import {
  dayOfWeek, endsAt, lastMonth, lockedAt, monthFor, periodOf, planAt, plans, planToken, slots, startsAt, today, weekFor,
} from '../data/agenda.js';
import { calendarOf, daysIn, firstWeekday, holidays, MONTHS, SHORT } from '../data/calendar.js';
import { routineFor } from '../data/term-plans.js';
import { classMeetings, courseSummary } from '../data/timetable.js';
import { blockReason } from '../engine/agenda.js';
import { t } from '../i18n/index.js';
import { taskName } from './weekly.js';
import { venueCalendar } from './venue-calendar.js';
import { esc } from './helpers.js';
import { tr, local } from './reader-text.js';

export const locks={
  past:['Past','已过去'],lab:['Lab meeting','组会'],advisor:['One-on-one','导师例会'],summons:['“Five minutes?”','导师临时加会'],
  prelim:['Prelim','预考'],proposal:['Qualifying exam','资格考'],defense:['Defense','答辩'],
  leave:['Leave','休假中'],trip:['Conference','参加会议'],
};
export const results={
  rest:['Rest instead','临时改为休息'],
  lost:['Your PI booked this time','导师临时加会，没做成'],short:['Meeting finished early','会议缩短，按计划完成'],
  trip:['Away at conference','出差，未完成'],leave:['On leave','休假，已暂停'],hearing:['Committee meeting','考核占用'],
  moved:['Postponed','待重新安排'],done:['Done','已完成'],closed:['Retired','已归档'],
};
export const nav=(action,label,content,info='',attrs='')=>`<button type="button" aria-label="${esc(label)}" data-action="journey-${action}" ${info} ${attrs}>${content}</button>`;
export const dateAttrs=(m,d)=>`data-month="${m}" data-day="${d}"`;
export const clockTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export const range=i=>slots[i]+'–'+clockTime(endsAt[i]);
const weekdays=()=>tr(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],['日','一','二','三','四','五','六']);
const shortDate=(s,m,d)=>{
  const {month}=calendarOf(m,s);
  return tr(SHORT[month-1]+' '+d,month+' 月 '+d+' 日');
};
export const calendarName=(s,m,d)=>{
  const date=shortDate(s,m,d);
  const w=weekdays()[dayOfWeek(s,m,d)];
  return tr(w+', '+date,date+' · 周'+w);
};
const firstMonth=s=>monthFor(periodOf(s));
export const isPast=(s,m,d)=>m<firstMonth(s) || m===firstMonth(s) && d<today(s);
const current=(s,m,d)=>m===s.month && m===firstMonth(s) && d===today(s);

// The engine closes a slot for editing at its start, but the activity is
// still happening until its end. Never call that a calendar conflict.
export function activeSlot(s,a) {
  const live=s.journey?.live;
  return !!(live && a && !a.result && monthFor(a.week)===s.month && a.day===live.day &&
    startsAt[a.slot]<=live.minute && live.minute<endsAt[a.slot]);
}
// For the current block only, ask who reserved it when it opened. The
// underlying lock remains in force. Older slots never get this treatment.
function reservation(s,week,day,slot) {
  if(!activeSlot(s,{week,day,slot})) return lockedAt(s,week,day,slot);
  const live={day,minute:startsAt[slot]-1};
  return lockedAt({...s,journey:{...s.journey,live}},week,day,slot)||'past';
}
export function inProgress(s,a) {
  const lock=reservation(s,a.week,a.day,a.slot);
  if(lock==='summons' && s.summons.keep<.7) return tr('PI meeting instead','导师临时加会中');
  if(lock!=='past' && lock!=='summons') return local(locks[lock]);
  if(a.rules && blockReason(s,a)) return tr('Resting instead','临时休息中');
  return tr('In progress','进行中');
}
export function planMark(s,a) {
  if(activeSlot(s,a)) return {kind:'live',symbol:'●',label:inProgress(s,a)};
  if(!a?.result) return;
  const kept=['done','short'].includes(a.result);
  return {kind:kept?'done':'changed',symbol:kept?'✓':'!',label:local(results[a.result])};
}

// Only personal receipts are historical records. A later change of PI or
// enrollment must not project a new timetable onto an earlier date.
function upcomingClasses(s,m) {
  if(m<firstMonth(s)) return [];
  const now=s.journey?.live;
  return classMeetings(s,m).filter(c=>!isPast(s,m,c.day) &&
    (!now || !current(s,m,c.day) || c.end>clockTime(now.minute)));
}
function liveLesson(s,c) {
  if(!s.journey.live || !current(s,c.month,c.day)) return false;
  const time=clockTime(s.journey.live.minute);
  return c.start<=time && time<c.end;
}

export function timeCell(s,week,day,slot) {
  const own=planAt(s,week,day,slot);
  const mark=planMark(s,own);
  const reason=reservation(s,week,day,slot);
  const now=activeSlot(s,{week,day,slot});
  const name=mark?taskName(s,own):reason?now && reason==='past'?tr('Already started','已开始'):local(locks[reason]):
    own?taskName(s,own):tr('Add plan','加安排');
  const repeating=own && !mark && routineFor(s,own)>=0;
  const title=range(slot)+' '+name+(mark?' · '+mark.label:repeating?tr(' · Repeats in term',' · 学期重复'):'');
  const cls=mark?'cm-own cm-'+mark.kind:reason==='past'?'j-unavailable':reason?'cm-fixed':repeating?'cm-own cm-series':own?'cm-own':'cm-free';
  return {own,mark,reason,now,name,title,cls};
}

// Weeks here are real Sunday–Saturday weeks, including the edges of a month.
// The simulation's four accounting periods per month are only used for actions.
export function offsetDate(s,month,day,offset) {
  day+=offset;
  if(day<1) day+=daysIn(--month,s);
  else if(day>daysIn(month,s)) day-=daysIn(month++,s);
  return {month,day};
}
export function weekDates(s,m,d) {
  const start=-dayOfWeek(s,m,d);
  return Array.from({length:7},(_,i)=>offsetDate(s,m,d,start+i));
}

export function viewSwitch(s,view,month,moving=false) {
  const options={quick:['Quick plan','快捷安排'],day:['Day','日'],week:['Week','周'],month:['Month','月']};
  const items=Object.entries(options).map(([v,name])=>{
    const active=view===v;
    const label=local(name);
    const action=v==='quick'?'preset':view==='quick' && v==='month'?'today':'view';
    const data=v==='quick'?`data-id="back" data-turn="${planToken(s)}"`:`data-month="${month}" data-view="${v}"`;
    return nav(action,label,label,data,`aria-pressed="${active}" ${active || (v==='quick' && moving)?'disabled':''}`);
  });
  return `<nav class="cal-mode" aria-label="${tr('Calendar view','日历视图')}">${items.join('')}</nav>`;
}

function heading(s,view,m,d) {
  const {month,year}=calendarOf(m,s);
  const ahead=firstMonth(s)>s.month;
  const home=ahead?tr('Start','月初'):tr('Today','今天');
  const from=ahead && m===firstMonth(s)?`<small>${tr('Planning starts in','下月起可安排')}</small>`:'';
  let title=tr(MONTHS[month-1]+' '+year,year+' 年 '+month+' 月');
  if(view==='day') title=calendarName(s,m,d);
  const step=view==='week'?7:1;
  const cursor=view==='week'?weekDates(s,m,d)[0]:{month:m,day:d};
  if(view==='week') {
    const end=offsetDate(s,cursor.month,cursor.day,6);
    title=shortDate(s,cursor.month,cursor.day)+' – '+(end.month===cursor.month?end.day+tr('',' 日'):shortDate(s,end.month,end.day));
  }
  const button=n=>{
    const next=n===1,monthView=view==='month';
    const target=monthView?{month:m+n,day:m+n===firstMonth(s)?today(s):1}:offsetDate(s,cursor.month,cursor.day,next?step:-1);
    const maxed=next?target.month>lastMonth(s):target.month<0;
    if(!next && !maxed && view==='week') {
      const start=offsetDate(s,cursor.month,cursor.day,-7);
      Object.assign(target,start.month<0?{month:0,day:1}:start);
    }
    const label=tr((next?'Next ':'Previous ')+view,(next?'下':'上')+({month:'个月',week:'周',day:'一天'})[view]);
    return nav(monthView?'month':'step',label,next?'›':'‹',dateAttrs(target.month,target.day),maxed?'disabled':'');
  };
  const now=s.journey.live?clockTime(s.journey.live.minute):'';
  const clock=now?`<time class="cal-time">${now}</time>`:'';
  const historical=view==='month'?m<firstMonth(s):isPast(s,m,d);
  const yearLabel=historical && view!=='month'?`<small>${year} · ${tr('History','历史记录')}</small>`:'';
  return `<div class="j-month"><h3>${from}${yearLabel}${title}</h3>
    ${nav('today',now?home+' '+now:home,home+clock,'','class="j-today"')}${button(-1)}${button(1)}</div>`;
}

const courseText=c=>c.start+'–'+c.end+' · '+local(c.title)+' · '+local(c.room);
export function lesson(c,s) {
  const live=liveLesson(s,c);
  return `<details class="cal-class" data-course="${esc(c.course)}"${live?' aria-current="time"':''}>
    <summary><time>${c.start}<small>${c.end}</small></time><span>${esc(local(c.title))}<small>${esc(local(c.room))}</small></span></summary>
    <p>${esc(local(c.detail))}</p></details>`;
}
export function coursePreview(s,m) {
  const summary=courseSummary(s,m);
  if(!summary) return '';
  const c=upcomingClasses(s,m)[0];
  const title=esc(local(summary));
  if(!c) return `<p class="cal-break">${title}</p>`;
  const caption=calendarName(s,m,c.day)+' '+c.start+' · '+local(c.title);
  return nav('day',local(summary)+' · '+caption,`<span>${title}<b>${esc(caption)}</b></span>›`,
    dateAttrs(m,c.day)+' data-view="week"','class="cal-next"');
}

function monthGrid(s,m,selected,venues,classes) {
  const breaks=holidays(m,s);
  const marks=new Set();
  const days=Array.from({length:daysIn(m,s)},(_,i)=>{
    const day=i+1,w=weekFor(m,day);
    const past=isPast(s,m,day);
    const events=past?[]:slots.map((_,j)=>reservation(s,w,day,j)).filter(k=>k && k!=='past');
    const mine=plans(s,w,day).map(a=>({a,mark:planMark(s,a)}));
    const lessons=classes.filter(c=>c.day===day);
    const here=current(s,m,day);
    const holiday=breaks.find(x=>x.day===day);
    const dots=(past?' cal-past':'')+(events.length?' busy':'')+(mine.length?' own':'')+(here?' today':'')+(holiday?' holiday':'')+
      (lessons.length?' has-class':'')+venues.classFor(day);
    const entries=[calendarName(s,m,day),holiday && t(holiday.name),...new Set(events.map(k=>local(locks[k]))),
      ...lessons.map(courseText),...mine.map(({a,mark})=>slots[a.slot]+' '+taskName(s,a)+(mark?' · '+mark.label:''))];
    const label=entries.filter(Boolean).join(' · ')+venues.labelFor(day);
    const personal=mine.map(({mark})=>{
      marks.add(mark?.kind||'own');
      return mark?`<b class="cm-own cm-${mark.kind}">${mark.symbol}</b>`:'<b class="cm-own"></b>';
    }).join('');
    const icons=`<em aria-hidden="true">${lessons.length?'<b class="cm-class"></b>':''}${events.length?'<b class="cm-fixed"></b>':''}${personal}</em>`;
    return nav('day',label,`<span>${day}</span>${icons}`,dateAttrs(m,day),
      `class="j-day${dots}" title="${esc(label)}" aria-pressed="${selected===day}" ${here?'aria-current="date"':''}`);
  });
  const history=m<firstMonth(s);
  return `<div class="j-days">${weekdays().map(d=>`<small>${d}</small>`).join('')}
    ${'<span></span>'.repeat(firstWeekday(m,s))}${days.join('')}</div>
    <div class="cal-key">${classes.length?`<span class="cm-class">${tr('Classes','上课')}</span>`:''}
      ${history?'':`<span class="cm-fixed">${tr('Reserved','固定安排')}</span><span class="cm-own">${tr('Mine','我安排的')}</span>
      <span class="cm-deadline">${tr('Deadlines','截稿')}</span>`}
      ${marks.has('live')?`<span class="cm-live">${tr('In progress','进行中')}</span>`:''}
      ${marks.has('done')?`<span class="cm-done">${local(results.done)}</span>`:''}
      ${marks.has('changed')?`<span class="cm-changed">${tr('Changed','有变动')}</span>`:''}</div>`;
}


const shortEvent={
  lab:['Lab','组会'],advisor:['1:1','导师'],summons:['PI','加会'],prelim:['Exam','预考'],proposal:['QE','资格'],defense:['Viva','答辩'],
  trip:['Trip','出差'],leave:['Off','休假'],paper:['R&D','论文'],study:['HW','复习'],jobs:['Job','求职'],
  practice:['PI','汇报'],break:['Off','休息'],friend:['Pals','亲友'],crunch:['Late','熬夜'],shift:['Pay','打工'],
};

function weekGrid(s,m,d,classes) {
  const sources=new Map([[m,classes]]);
  const week=weekDates(s,m,d).map(({month,day})=>{
    const chosen=month===m && day===d;
    const available=month>=0 && month<=lastMonth(s);
    if(available && !sources.has(month)) sources.set(month,upcomingClasses(s,month));
    const lessons=available?sources.get(month).filter(c=>c.day===day):[];
    return {month,day,chosen,available,lessons,date:calendarName(s,month,day)};
  });
  const headers=week.map(({month,day,chosen,available,date},index)=>{
    const info=`aria-pressed="${chosen}" ${available?'':'disabled'} ${current(s,month,day)?'aria-current="date"':''}`;
    return nav('day',date,`<small>${weekdays()[index]}</small>${day}`,dateAttrs(month,day),info);
  });
  const times=[...new Set([...slots,...week.flatMap(x=>x.lessons.map(c=>c.start))])].sort();
  const rows=times.map(start=>{
    const slot=slots.indexOf(start);
    const cells=week.map(({month,day,chosen,available,lessons,date})=>{
      const empty=`<span class="cal-blank${available?'':' cal-out'}"></span>`;
      if(!available) return empty;
      const w=weekFor(month,day);
      const lesson=lessons.find(a=>a.start===start);
      if(!lesson && slot<0) return empty;
      const {own,mark,reason,title,cls,now}=lesson?{cls:'cm-class',now:liveLesson(s,lesson)}:timeCell(s,w,day,slot);
      if(reason==='past' && !mark && !now) return empty;
      const name=lesson?courseText(lesson):title;
      const short=lesson?local(lesson.short):reason && !mark?local(shortEvent[reason]||['Now','现在']):
        own?local(shortEvent[own.id]||['Plan','活动']):'+';
      const badge=mark?`<b aria-hidden="true">${mark.symbol}</b>`:'';
      const data=dateAttrs(month,day)+(slot>=0?` data-slot="${slot}"`:' data-view="day"');
      return nav(slot>=0?'slot':'day',date+' · '+name,esc(short)+badge,data,
        `class="${cls}${chosen?' cal-today':''}" title="${esc(name)}"${now?' aria-current="time"':''}${reason && !mark?' disabled':''}`);
    });
    return `<time>${start}</time>${cells.join('')}`;
  });
  return `<div class="cal-week"><span></span>${headers.join('')}${rows.join('')}</div>`;
}

export function calendarView(s,{month,day},view) {
  const classes=upcomingClasses(s,month);
  const venues=month<firstMonth(s)?{classFor:()=>'',labelFor:()=>'',html:''}:venueCalendar(s,month,day);
  const grid=view==='week'?weekGrid(s,month,day,classes):
    view==='month'?monthGrid(s,month,day,venues,classes):'';
  return {
    html:heading(s,view,month,day)+grid,
    deadlines:venues.html,
    lessons:classes.filter(c=>c.day===day),
  };
}
