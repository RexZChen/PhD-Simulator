import { calendarOf, daysIn, SHORT } from '../data/calendar.js';
import { canPlan, lastMonth, monthFor, plans, periodOf, slots, today } from '../data/agenda.js';
import { classMeetings } from '../data/timetable.js';
import { sealedPaper } from '../data/story.js';
import { lastSpan } from '../data/journey.js';
import { taskName } from './weekly.js';
import { spanText } from './passage.js';
import { tr, local } from './reader-text.js';
import { esc } from './helpers.js';

const dayMs=86400000;
function serial(s,m,d) {
  const {year,month}=calendarOf(m,s);
  return Date.UTC(year,month-1,d)/dayMs;
}
export function campusDate(s) {
  // At the last exam of a month the planner already accepts next month's
  // bookings. The story is still on the last day of the current month.
  const day=monthFor(periodOf(s))>s.month?daysIn(s.month,s):today(s);
  return serial(s,s.month,day);
}
const stamp=(n,full=false)=>{
  const d=new Date(n*dayMs);
  const m=d.getUTCMonth(),day=d.getUTCDate(),year=d.getUTCFullYear();
  return tr(SHORT[m]+' '+day+(full?', '+year:''),(full?year+'年':'')+(m+1)+'月'+day+'日');
};
export function termButton(s,folded) {
  const now=campusDate(s);
  const date=stamp(now);
  const elapsed=spanText(lastSpan(s),false,s.month);
  const label=folded?tr('Return to the decision','回到抉择'):tr('Set this aside · see recent days','暂时收起抉择，看看最近几天');
  const hint=folded?tr('Back to choice','继续抉择'):(elapsed.split(' · ')[0]||tr('Paused','已暂停'));
  return `<button type="button" class="j-date v-date" data-action="journey-campus" aria-expanded="${folded}"
    title="${esc(label)}" aria-label="${esc(stamp(now,true)+' · '+hint+' · '+label)}">
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><path d="M10 5v5l3 2"/></svg>
    <span>${date}<small class="j-elapsed">${esc(hint)}</small></span>
    <svg class="v-fold" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
  </button>`;
}

const planLabel=(s,a)=>{
  const result={
    done:['Done','完成'],short:['Done','完成'],rest:['Needed a break','累到睡着'],lost:['PI took this slot','被导师截胡'],
    leave:['On leave','休假'],trip:['Away','出差'],hearing:['Exam','考试'],moved:['Moved','改期'],closed:['Archived','归档'],
  }[a.result];
  return taskName(s,a)+(result?' · '+local(result):'');
};
const dayOfPlan=(s,a)=>serial(s,monthFor(a.week),a.day);
const personTime=(s,a)=>({at:dayOfPlan(s,a),hour:slots[a.slot],name:planLabel(s,a),type:'own'});
const lessonTime=(s,c)=>({at:serial(s,c.month,c.day),hour:c.start,name:local(c.title),type:'class'});

const tempoChoices=[[1,'1×'],[2,'2×'],[4,'4×'],[0,['Always skip','总跳过']]];
export const clockSpeed=settings=>[0,1,2,4].includes(settings.daySpeed)?settings.daySpeed:2;
export function speedPicker(settings) {
  const speed=clockSpeed(settings);
  const lines=tempoChoices.map(([key,name])=>`<button type="button" data-action="journey-clock" data-id="${key}" aria-pressed="${key===speed}">${Array.isArray(name)?local(name):name}</button>`);
  return `<div class="v-rate"><span>${tr('Daily scenes','日常播放')}</span><div>${lines.join('')}</div></div>${speed===0?`<p class="v-skip-note">${tr('Daily scenes are off. Plans still run. The next decision will pause the clock.','日常画面已跳过。日程照常执行，遇到抉择会暂停。')}</p>`:''}`;
}

export function daybook(s,scene,view,settings,journal) {
  const now=campusDate(s);
  const upcoming=[];
  if(canPlan(s) && !sealedPaper(s)) {
    for(const a of plans(s)) if(!a.result) upcoming.push({...personTime(s,a),day:a.day,month:monthFor(a.week),slot:a.slot});
    for(let month=monthFor(periodOf(s));month<=lastMonth(s);month++) {
      const c=classMeetings(s,month).find(c=>serial(s,c.month,c.day)>=now);
      if(c) upcoming.push({...lessonTime(s,c),day:c.day,month});
    }
  }
  const next=upcoming.sort((a,b)=>a.at-b.at || a.hour.localeCompare(b.hour))[0];
  const booking=next?`<button class="v-next" type="button" data-action="journey-next-booking"
    data-month="${next.month}" data-day="${next.day}" ${next.slot==null?'':`data-slot="${next.slot}"`}>
    <small>${tr('Next up','接下来')} · ${stamp(next.at)} ${next.hour}</small><b>${esc(next.name)}</b></button>`:'';
  return `<article class="j-copy v-book" data-scene="campus" data-key="${esc(scene.key)}">
    <h1 id="v-day" tabindex="-1">${stamp(now,true)}</h1>
    <button class="v-pending" type="button" data-action="journey-campus" data-default="1">
      <small>${tr('Time paused · back to the decision','时间已暂停 · 继续抉择')}</small>
      <b>${esc(view.title)}</b></button>
    ${booking}${speedPicker(settings)}
    <div class="v-log">
      <div class="v-log-head"><strong>${tr('Recent days','最近发生了什么')}</strong>
        <button type="button" data-action="journey-journal">${tr('All entries ›','全部记录 ›')}</button></div>
      ${journal}
    </div>
  </article>`;
}
