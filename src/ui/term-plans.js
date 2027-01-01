import { dayOfWeek,monthFor,plans,slots } from '../data/agenda.js';
import { isTeachingTerm } from '../data/calendar.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { cadences,routineFor,rulesOf } from '../data/term-plans.js';
import { previewRoutines,routineSources,routineToken } from '../engine/routines.js';
import { esc } from './helpers.js';
import { calendarName,dateAttrs,locks,nav } from './calendar-views.js';
import { tr,local } from './reader-text.js';
import { taskName,blockExplanation } from './weekly.js';

const names={day:['Daily','每天'],week:['Weekly','每周'],month:['Monthly','每月']};
const titles={day:['Repeat this day','照这天排'],week:['Repeat this week','照这周排'],month:['Repeat this month','照这月排']};
const cadence=(s,r)=>{
  const d=dayOfWeek(s,monthFor(r.week),r.day);
  return r.every==='week'?tr('Every '+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d],'每周'+'日一二三四五六'[d]):
    r.every==='month'?tr('Day '+r.day+' monthly','每月 '+r.day+' 日'):local(names.day);
};
function chip(s,r) {
  return cadence(s,r)+' · '+slots[r.slot];
}
export function routineControls(s,a,future) {
  if(seasonalActivities.includes(a.id)) return '';
  const rule=routineFor(s,a);
  const r=rulesOf(s)[rule];
  if(r) {
    // A series that was cut at a later point still exists up to that date.
    if(r.ended!=null) return '';
    return `<div class="term-scope"><span>↻ ${chip(s,r)}</span><div role="group" aria-label="${tr('Apply edits to','修改范围')}">
      ${['one','future'].map((id,i)=>{
        const title=i?tr('This & later','这次及以后'):tr('Just this','仅这次');
        return nav('scope',title,title,`data-id="${id}"`,`aria-pressed="${Boolean(i)===!!future}"`);
      }).join('')}</div></div>`;
  }
  const opts=cadences.map(every=>{
    const title=local(names[every]);
    const data=`${dateAttrs(monthFor(a.week),a.day)} data-slot="${a.slot}" data-id="${every}"`;
    if(!routineSources(s,{month:monthFor(a.week),day:a.day,slot:a.slot,every}).length) return '';
    return nav('routine',tr('Repeat in term · ','学期内重复 · ')+title,title,data);
  }).join('');
  return opts?`<div class="term-scope" data-term-token="${esc(routineToken(s))}">
    <span>↻ ${tr('In term','上课期间')}</span><div>${opts}</div></div>`:'';
}

function skippedRows(s,rows) {
  if(!rows.length) return '';
  const label=tr(`${rows.length} skipped in view`,`当前两个月跳过 ${rows.length} 次`);
  return `<details class="term-misses"><summary>${label}</summary>${rows.map(a=>{
    const reason=a.reason==='busy'?tr('Already booked','已有安排'):locks[a.reason]?local(locks[a.reason]):blockExplanation(a,a.reason,s);
    return `<p>${calendarName(s,monthFor(a.week),a.day)} · ${slots[a.slot]} · ${esc(taskName(s,a))} <b>${esc(reason)}</b></p>`;
  }).join('')}</details>`;
}

export function routineBar(s,{month,day=1,view='month',receipt,open}={}) {
  const sources=routineSources(s,{month,day,every:view});
  const active=rulesOf(s).flatMap((r,i)=>r.ended==null?[{...r,i}]:[]);
  if(!active.length && !sources.length && !receipt) return '';
  const title=local(titles[view]);
  const start=sources.length?nav('routine',title,`↻ ${title} <small>×${sources.length}</small>`,
    `${dateAttrs(month,day)} data-id="${view}"`,'class="term-start"'):'';
  const rows=plans(s).filter(a=>!a.result);
  const {skipped}=previewRoutines(s);
  const mode=tr('Term repeats','学期重复');
  const label=active.length?mode+' · '+active.length:tr('How it works','重复规则');
  const pause=!isTeachingTerm(month)?tr('On break · resumes in term','假期暂停 · 开学继续'):'';
  const note=receipt?`<p role="status">${esc(receipt)}</p>`:'';
  return `<div class="term-bar" data-term-token="${esc(routineToken(s))}">
    <div>${start}${nav('routine-list',label,label+(open?' ▴':' ▾'),'',
      `aria-expanded="${!!open}" class="term-toggle"`)}</div>
    ${note}${pause?`<p>${pause}</p>`:''}
    ${open?`<div class="term-list">
      <small>${tr('Repeats every fall and spring until you stop it. Breaks and finals are off. Other plans and meetings win.',
        '每年秋春学期沿用，直到你叫停。放假和期末暂停，撞上例会或已有安排就跳过。')}</small>
      <small>${tr('Daily includes weekends. Weekly keeps the weekday. Monthly skips dates a month doesn’t have.',
        '每天含周末，每周按星期，每月按日期。没有这一天就跳过。')}</small>
      ${active.map(r=>{
        const next=rows.find(a=>a.rule===r.i);
        const info=chip(s,r)+(next?' · '+tr('Next ','下次 ')+calendarName(s,monthFor(next.week),next.day):'');
        const name=taskName(s,r);
        return `<div><div><b>${esc(name)}</b><small>${info}</small></div>
          ${nav('routine-stop',tr('Stop repeating ','停止重复 ')+name,tr('Stop','停用'),`data-id="${r.i}"`)}</div>`;
      }).join('')}
      ${skippedRows(s,skipped)}
      ${active.length?`<small>${tr('Stop removes upcoming copies. Dates you set by hand stay put.','停用只取消以后的自动安排，手动排的都保留。')}</small>`:''}
    </div>`:''}
  </div>`;
}

export function routineReceipt({added,skipped}) {
  return tr(`Saved for future terms. ${added.length} added · ${skipped.length} skipped here.`,
    `已设为每学期重复。当前两个月新排 ${added.length} 次，跳过 ${skipped.length} 次。`);
}
