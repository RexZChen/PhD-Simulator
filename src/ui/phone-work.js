import { monthFor, plans, slots, extraActivities } from '../data/agenda.js';
import { sealedPaper } from '../data/story.js';
import { SHORT, calendarOf, shortLabel } from '../data/calendar.js';
import { appIdeas, appSlots, activitySource, handlesScene } from '../engine/app-work.js';
import { blockLimits } from '../engine/agenda.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { tr, local, paperTitle } from './reader-text.js';
import { taskName } from './weekly.js';
import { statName } from './dossier.js';
import { stateScene,specialLabel } from './state-signals.js';
import { chapterView } from './chapter.js';
import { tags } from './quick-actions.js';
import { choiceCue, cueLabel } from './choice-cues.js';
import { openingEditor } from './proof-copy.js';

const when=(s,a)=>{
  const {month}=calendarOf(monthFor(a.week),s);
  return tr(SHORT[month-1]+' '+a.day,month+'月'+a.day+'日')+' · '+slots[a.slot];
};
const quickHead={
  outlook:['Mail actions','处理邮件'],slack:['Quick replies','群里回一句'],scholar:['Research tools','文献工具'],
  openreview:['Before the next deadline','下次截稿前'],linkedin:['Career tools','求职工具'],
};
const planHead={
  outlook:['Calendar invitations','日历邀请'],slack:['Make plans','约个时间'],scholar:['Research calendar','学术日历'],
  openreview:['Reserve time for the paper','留时间改稿'],linkedin:['Upcoming events','职场活动'],
};
const gain={
  study:['Coursework & prep','课业和备考'],practice:['Keep your PI in the loop','给导师同步进度'],
  jobs:['Interview practice','练习面试'],paper:['Research time','推进论文'],
};
function book(s,service,a) {
  const {id,turn,day,slot,week,ref}=a;
  const {energy}=blockLimits(id,slot);
  const price=extraActivities[id]?.price;
  const cost=[energy && tr('Energy −','精力 −')+energy,price && '−$'+price].filter(Boolean).join(' · ');
  return `<button type="button" class="pa-book" data-action="journey-app-task" data-kind="book"
    data-service="${service}" data-id="${id}" data-turn="${esc(turn)}" data-week="${week}"
    data-day="${day}" data-slot="${slot}" data-ref="${esc(ref||'')}">
    <span><small>${when(s,a)}</small><b>${esc(taskName(s,a))}</b>
    <small>${esc(local(extraActivities[id]?.hint||gain[id]))}${cost?' · '+cost:''}</small></span>
    <em>＋ ${tr('Book','加入日历')}</em></button>`;
}

function liveChoice(s,service,scene) {
  if(!handlesScene(s,service,scene)) return '';
  const sealed=scene.kind==='paper';
  const review=scene.kind==='review';
  if(scene.bonus) scene=stateScene(s,scene);
  const view=sealed?null:chapterView(s,scene);
  const cue=choiceCue(s,scene);
  const choices=scene.options.map(({id})=>{
    if(sealed && id!=='open') return '';
    const copy=sealed?tr('Open the decision','拆开决定信'):view.labels[id];
    const [label,hint]=Array.isArray(copy)?copy:[copy];
    if(!label) return '';
    return `<button type="button" data-action="journey-app-choose" data-service="${service}"
      data-turn="${esc(scene.token)}" data-id="${esc(id)}"><span>${esc(label)}${specialLabel(scene,id,statName)}${cueLabel(cue,id)}
      ${hint?'<small>'+esc(hint)+'</small>':''}</span><b aria-hidden="true">→</b></button>`;
  }).join('');
  if(!choices) return '';
  const context=view?.kicker && view.kicker!==view.title?view.kicker:tr('Story decision','当前剧情');
  const draft=scene.kind==='proof'?'<p>“'+esc(paperTitle(scene.info.title))+'”</p>':'';
  return `<section class="pa-live"><strong>${esc(context)} · ${tr('Continues your run','选完继续游戏')}</strong>
    ${draft}${sealed?'':'<h3>'+esc(view.title)+'</h3><p>'+esc(view.body)+'</p>'}
    ${review?openingEditor():''}${choices}</section>`;
}

export function workFor(s,service,scene) {
  const live=liveChoice(s,service,scene);
  const none={live,now:'',calendar:'',history:'',peers:new Map()};
  if(s.phase!=='playing'||sealedPaper(s)) return none;
  const ideas=appIdeas(s,service,scene);
  const slots=appSlots(s,service,scene);
  const boosts=s.journey.boosts||[];
  const now=ideas.length?`<section class="pa-tools"><h4>${local(quickHead[service])}</h4>
    <small>${tr('Uses your monthly stat action','与属性浮窗共用本月的一次行动')}</small>
    ${ideas.map(({turn,idea,changes,risk})=>`<button type="button" data-action="journey-app-task" data-kind="now"
      data-service="${service}" data-turn="${esc(turn)}" data-id="${idea.id}"><span>${esc(local(idea.name))}
      <small>${risk?esc(local(risk))+' ':''}${tags(changes)}</small></span><i aria-hidden="true">→</i></button>`).join('')}</section>`:
    boosts.at(-1)?.month===s.month?'<small class="pa-used">'+tr('Monthly action used · resets next month','本月快捷行动已用，下月恢复')+'</small>':'';
  const rows=slots.filter(a=>a.id!=='coffee');
  const scheduled=plans(s).filter(a=>!a.result);
  const booked=scheduled.map(a=>`<p>✓ ${when(s,a)} · ${esc(taskName(s,a))}</p>`).join('');
  const calendar=rows.length||scheduled.length?`<section class="pa-tools pa-schedule"><h4>${local(planHead[service])}</h4>
    ${rows.length?'<small>'+tr('Next free week · costs apply on the day','安排在最近的空闲周，到时结算')+'</small>':''}
    ${rows.map(a=>book(s,service,a)).join('')}
    ${scheduled.length?'<details><summary>'+tr('On my calendar','已安排')+' ('+scheduled.length+')</summary>'+booked+'</details>':''}
    <button type="button" class="pa-calendar-link" data-action="journey-agenda">${tr('Open my calendar','打开我的日历')} →</button></section>`:'';
  const history=boosts.filter(a=>activitySource(a.id)===service).slice(-6).reverse()
    .map(a=>`<article><small>${shortLabel(a.month,s)}</small><p>${esc(entryText(s,s.history[a.note]))}</p></article>`).join('');
  const peers=new Map(slots.filter(a=>a.id==='coffee').map(a=>[a.ref,book(s,service,a)]));
  return {live,now,calendar,history,peers};
}
