import { lastMonth, lockedAt, monthFor, periodOf, planToken, slots } from '../data/agenda.js';
import { calendarOf, MONTHS, SHORT } from '../data/calendar.js';
import { presetMenu } from '../engine/agenda-presets.js';
import { seriesToken } from '../engine/plan-series.js';
import { measures, taskName } from './weekly.js';
import { activeSlot, inProgress } from './calendar-views.js';
import { tr, local } from './reader-text.js';
import { esc } from './helpers.js';

const titles={
  study:['Stay enrolled','学习科研，保住学籍'],rest:['Keep breathing','休息回血，活到答辩'],
  cash:['Earn dinner money','打工给饭卡续命'],social:['See other humans','约人见面，重返人类社会'],
};
const art={
  study:`<path fill="#799ce4" d="M1 4h13v9H1z"/><path fill="#ffefbc" d="M2 3h4v1h1v7H6v-1H2zm11 0H9v1H8v7h1v-1h4z"/>
    <path fill="#b58373" d="M3 5h3v1H3zm0 2h2v1H3zm6-2h3v1H9zm0 2h3v1H9z"/><path fill="#ff827a" d="M10 9h2v5h-1v-1h-1z"/>`,
  rest:`<path fill="#f78087" d="M2 2h4v1h1v1h1V3h1V2h4v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H6v-1H5v-1H4v-1H3v-1H2V9H1V8H0V4h1V3h1z"/>
    <path fill="#ffe5c7" d="M3 4h2v1H4v1H3zM7 6h1v2h2v1H8v2H7V9H5V8h2z"/>`,
  social:`<path fill="#f4b4d7" d="M1 3h1V2h11v1h1v7h-1v1H7v1H6v1H5v1H4v-3H2v-1H1z"/>
    <path fill="#8f4b75" d="M4 5h1v2H4zm6 0h1v2h-1zM6 8h3v1H6z"/><path fill="#fff2b8" d="M2 3h6v1H2z"/>`,
};
const sprite=id=>`<svg viewBox="0 0 15 15" width="30" height="30" shape-rendering="crispEdges" aria-hidden="true">${art[id]}</svg>`;
const preset=(id,turn,content,cls)=>`<button type="button" class="${cls}" data-action="journey-preset"
  data-id="${id}" data-turn="${esc(turn)}">${content}</button>`;
const firstMonth=s=>monthFor(periodOf(s));
const monthName=(s,m)=>tr(MONTHS[calendarOf(m,s).month-1],calendarOf(m,s).month+' 月');

// Keep every downside visible before the tap. Only cash is an exact quote.
// The rest is a direction at current values, just like the manual preview.
function estimate({id,changes:v}) {
  const best={
    study:['coursework','progress','draft','readiness','advisor','communication','research'],
    cash:['career','confidence','networking'],rest:['health','energy','stress','hope'],
    social:['loneliness','hope','bond','networking','stress','regard'],
  }[id];
  const up=k=>['loneliness','stress'].includes(k)?v[k]<0:v[k]>0;
  const price=v.money?['money']:[];
  const cost=['health','energy'].filter(k=>v[k]<0);
  const top=[...new Set([...best,...Object.keys(v)])].filter(k=>k!=='money' && up(k));
  const keys=[...price,...top.slice(0,Math.max(1,3-price.length-cost.length)),...cost];
  return keys.map(k=>{
    const value=k==='money'?(v[k]>0?'+':'−')+'$'+Math.abs(v[k]):
      local(measures[k])+(v[k]>0?' ↑':' ↓');
    return `<span class="${up(k)?'gain':'cost'}">${esc(value)}</span>`;
  }).join('');
}

function cards(s,options,cash) {
  return `<div class="j-presets">${options.map(o=>{
    const names=o.blocks.map(b=>taskName(s,b)).join(' · ');
    const icon=o.id==='cash'?cash:sprite(o.id);
    return preset(o.id,o.turn,`${icon}<span>
      <strong>${local(titles[o.id])}</strong>
      <small>${esc(names)}</small>
      <span class="j-preset-estimate">${estimate(o)}</span></span>
      <b aria-hidden="true">+</b>`,'j-preset');
  }).join('')}</div>`;
}

function appointments(s,booked) {
  return booked.map(a=>{
    const when=tr(SHORT[calendarOf(monthFor(a.week),s).month-1]+' '+a.day,a.day+' 日')+' · '+slots[a.slot];
    const active=activeSlot(s,a);
    const conflict=!active && lockedAt(s,a.week,a.day,a.slot);
    const title=(active?inProgress(s,a)+' · ':conflict?tr('Conflict · ','冲突 · '):'')+taskName(s,a);
    return `<button type="button" data-action="journey-day" data-month="${monthFor(a.week)}" data-day="${a.day}" data-slot="${a.slot}"
      class="j-quick-row${conflict?' j-conflict':active?' cm-live':''}"><time>${when}</time>
      <strong>${esc(title)}</strong><b aria-hidden="true">›</b></button>`;
  }).join('');
}

export function quickPlanner(s,state,cash) {
  const {month,free,booked,options}=presetMenu(s,state);
  const now=booked.find(a=>activeSlot(s,a));
  const later=now?booked.filter(a=>a!==now):booked;
  const added=state?.added;
  const applied=added && monthFor(added[0].week)===month;
  const name=monthName(s,month);
  const turn=planToken(s);
  const label=free.length?tr(free.length+' free '+(free.length===1?'week':'weeks'),free.length+' 周有空'):
    booked.length?tr('Planned','已安排'):tr('No free weeks','暂无空档');
  const more=free.length?preset('shuffle',turn,tr('↻ Shuffle','↻ 换一批'),'j-preset-link'):'';
  const undo=applied?preset('undo',seriesToken(s,added),tr('Undo','撤销'),'j-preset-link'):'';
  const intro=free.length?tr('Book 2 hours per open week. Existing plans stay put.',
    '点一套，每个空周排两小时。已排的都保留。'):
    booked.length?tr('Tap to edit. Use Day or Week to add more.',
      '点日程改期或取消。想加一项？点「日」或「周」。'):
    tr('Even your calendar has an out-of-office reply.','日历也开了自动回复，这个月排不进去了。');
  const headline=applied?'✓ '+local(titles[state.id]):name;
  const stamp=applied?name+' · '+tr(added.length+' added','已加 '+added.length+' 项'):label;
  const ahead=month>s.month?tr('Planning starts in ','最快可安排 · ')+name:'';
  const next=month<lastMonth(s);
  const flip=next || month>firstMonth(s)?preset(next?'next':'previous',turn,
    next?tr('Next month ›','下个月 ›'):tr('‹ Previous','‹ 上个月'),'j-preset-link'):'';
  return `<div class="j-quick-plan">
    ${now?appointments(s,[now]):''}
    ${ahead && firstMonth(s)>s.month?`<small>${ahead}</small>`:''}
    <div class="j-quick-head${applied?' j-quick-booked':''}">
      <h3 role="status">${headline} <span>${stamp}</span></h3>${undo||more}
    </div>
    <p>${intro}</p>
    ${free.length?cards(s,options,cash):''}
    ${later.length?`<div class="j-quick-bookings">${appointments(s,later)}</div>`:''}
    ${applied?`<button type="button" class="j-quick-done" data-action="journey-fold">${tr('Back to the story →','回到故事 →')}</button>`:''}
    <div class="j-quick-tools">
      <button type="button" class="j-preset-link" data-action="journey-view" data-month="${month}" data-view="month">${tr('Deadlines ›','查截稿日 ›')}</button>
      ${flip}
    </div>
  </div>`;
}
