import { venueMonth } from '../data/venue-calendar.js';
import { SHORT, shortLabel } from '../data/calendar.js';
import { tr } from './reader-text.js';
import { esc } from './helpers.js';

const pad=n=>String(n).padStart(2,'0');
const date=(month,day)=>tr(SHORT[month-1]+' '+day,month+' 月 '+day+' 日');
const badge=row=>row.target.length?tr('Target · Paper ','目标 · 稿件 ')+row.target.join(tr(', ','、')):
  row.related?tr('In field','相关'):'';
const names=rows=>rows.map(r=>r.name).join(tr(', ','、'));

function venue(row) {
  const hint=badge(row);
  return esc(row.name)+(hint?' <em>'+hint+'</em>':'');
}

function monthList(s,{year,month,deadlines,rolling},selected) {
  const rows=deadlines.map(r=>{
    const stamp=year+'-'+pad(month)+'-'+pad(r.day);
    const by=r.day?`<time datetime="${stamp}">${date(month,r.day)}</time>`:
      r.extended?tr('Extended','顺延'):tr('Month only','当月截止');
    return `<tr${r.day && r.day===selected?' class="j-venue-picked"':''}><td>${by}</td>
      <th scope="row">${venue(r)}</th><td>${shortLabel(r.reply,s)}</td></tr>`;
  }).join('');
  const table=rows?`<table><thead><tr><th>${tr('Due','截稿')}</th><th>${tr('Venue','投稿去向')}</th>
    <th>${tr('Est. decision','预计回信')}</th></tr></thead><tbody>${rows}</tbody></table>`:'';
  const open=rolling.map(r=>r.target.length?venue(r):r.related?`<strong>${esc(r.name)}</strong>`:esc(r.name));
  return table+(open.length?`<div class="j-venue-rolling"><b>${tr('Rolling','随时可投')}</b>
    ${open.join(tr(' · ','、'))}</div>`:'')+
    `<small>${tr('Dates are simulated. Submissions stay open all month.',
      '游戏里整个截稿月都能投稿，日期按模拟日历算。')}</small>`;
}

// classFor and labelFor are suffixes for the agenda's existing day button.
// The parent escapes its own aria-label. Never create a second tap target
// inside the button, or an appointment that would take a time slot.
export function venueCalendar(s,index,selected) {
  const calendar=venueMonth(s,index);
  const {month,deadlines,rolling}=calendar;
  const byDay=new Map();
  for(const entry of deadlines) {
    if(entry.day==null) continue;
    if(!byDay.has(entry.day)) byDay.set(entry.day,[]);
    byDay.get(entry.day).push(entry);
  }
  const classFor=day=>{
    const entries=byDay.get(day);
    if(!entries) return '';
    return entries[0].rank<3?' j-venue-flag j-venue-fit':' j-venue-flag';
  };
  const labelFor=day=>byDay.has(day)?tr(' · In-game deadline · ',' · 模拟截稿 · ')+names(byDay.get(day)):'';
  if(!deadlines.length && !rolling.length) return {classFor,labelFor,html:''};

  const active=byDay.get(selected);
  const lead=deadlines[0];
  const preview=active?date(month,selected)+' · '+tr(active.length+' due',active.length+' 场'):
    lead?(lead.day?date(month,lead.day)+' · ':'')+lead.name:tr('Rolling only','本月只有常年收稿的选项');
  const detail=active?`<div class="j-venue-day">${active.map(r=>`<div>
    <b>${venue(r)}</b><span>${tr('Est. decision ','预计回信 ')}${shortLabel(r.reply,s)}</span></div>`).join('')}</div>`:'';
  const html=`<details class="j-venues"><summary><b>${tr('Game deadlines','模拟截稿')} · ${deadlines.length}</b>
    <span>${esc(preview)}</span></summary>${monthList(s,calendar,selected)}</details>${detail}`;
  return {classFor,labelFor,html};
}
