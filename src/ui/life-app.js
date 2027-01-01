import { shortLabel } from '../data/calendar.js';
import { sealedPaper } from '../data/story.js';
import { thresholds } from '../data/state-choices.js';
import { clinics, conditions } from '../data/life.js';
import { activeConditions, clinicQuote, outOfPocket } from '../engine/life.js';
import { crises } from '../data/crisis.js';
import { previewStat } from './quick-actions.js';
import { journeyMoment } from '../engine/journey.js';
import { canPlan } from '../data/agenda.js';
import { blockReason } from '../engine/agenda.js';
import { nextOpen } from './agenda.js';
import { tasks } from './weekly.js';
import { shelf } from '../engine/pocket.js';
import { t } from '../i18n/index.js';
import { tr, local } from './reader-text.js';
import { esc, money } from './helpers.js';

const incidents={
  flu:['Department flu','系里流感'],
  dental:['Toothache','牙疼'],
  dental_bad:['Emergency dental visit','牙科急诊'],
  burnout:['Burnout','身心耗竭'],
  ambulance:['Medical leave discussion','商量医疗假'],
  flatline:['Medical leave follow-up','再次商量医疗假'],
  special_care:['Student support visit','学生支持中心面谈'],
};
const eventName=(id,choice)=>id==='therapy' && choice==='go'?['Counseling appointments','心理咨询预约']:
  Object.hasOwn(incidents,id)?incidents[id]:null;
const inRun=(s,m)=>Number.isInteger(m) && m>=0 && m<=s.month;
const clinicEntry=h=>h?.i18n?.v?.clinic && Number.isFinite(h.i18n.v.you);
const symptomEntry=h=>{
  const fields=h.i18n?.v;
  return fields?.blurb && Object.values(conditions).find(c=>c.name===fields.name?.r?.s);
};
const pastIllness=p=>['illness','sickDay','crisis'].includes(p.kind) ||
  p.kind==='event' && !!eventName(p.key,p.choice);
// The fever question can appear before the player answers it and before
// any condition is logged. Check what is actually on screen, not the stat.
function currentIllness(s) {
  if(sealedPaper(s)) return null;
  if(s.event) return eventName(s.event);
  if(s.stage==='plan' && s.journey?.active && !s.journey.live && s.advisor &&
     journeyMoment(s).kind==='illness') return ['Fever','发烧了'];
  return null;
}

// Medical and conference expenses share spend.care. A flight is not a
// diagnosis. A past-due bursar balance also uses the "surpriseBill" key.
// Use durable, language-independent evidence of actual care.
export function hasLife(s) {
  if(s?.phase!=='playing' || !s.program) return false;
  const ins=s.insurance;
  return !!(activeConditions(s).length || inRun(s,s.lastCondition) ||
    s.crisis || s.crisisHistory?.length || s.counts?.crises>0 || s.medicalLeave || s.counts?.medicalLeaves>0 ||
    s.flags?.therapy || ins && ins.deductibleLeft<ins.deductible ||
    s.journey?.errands?.some(o=>o.place==='clinic' && inRun(s,o.month)) ||
    s.journey?.pages?.some(p=>inRun(s,p.month) && pastIllness(p)) ||
    s.inbox?.some(m=>m.kind==='healthNudge' && inRun(s,m.month)) ||
    s.history?.some(h=>inRun(s,h.month) && (clinicEntry(h) || symptomEntry(h) || eventName(h.i18n?.ev,h.i18n?.ch))) ||
    currentIllness(s));
}

const signals={
  health:['Health','健康'], energy:['Energy','精力'], stress:['Stress','压力'],
};
const crisisNames={
  collapse:['Health crisis','身体透支'], infection:['Urgent care needed','突发身体不适'], breakdown:['Acute stress','压力危机'],
};
function vitalSigns(s) {
  const values={health:Math.round(s.player.stats.health),energy:Math.round(s.player.stats.energy),
    stress:Math.round(s.player.hidden.stress)};
  const hot=id=>id==='stress'?values.stress>=thresholds.stress:values[id]<thresholds[id];
  const alert=Object.keys(signals).find(hot);
  return {values,hot,alert};
}
function monitor(s,{values,hot,alert},unwell) {
  const state=s.crisis && !s.crisis.resolved?'crisis':s.leaveWeeks>0?'leave':alert||(unwell?'unwell':'ok');
  const lines={
    crisis:['Care comes first. Return to the story to choose a plan.','先回到故事，决定这次怎么安排照护。'],
    leave:['Recovery in progress. Your inbox can wait.','正在休养。邮件这次自己想办法。'],
    health:['Low health. Even the screen looks tired.','健康偏低。连屏幕都没什么血色了。'],
    energy:['Low battery. The laptop is doing better.','精力不足。人和电脑，先给人充电。'],
    stress:['High stress. Too many tabs open upstairs.','压力过高。脑子里的标签页开太多了。'],
    unwell:['Symptoms on file. Your calendar still thinks you’re available.','身体报了故障。日历还显示你有空。'],
    ok:['Vitals in range. Thesis status sold separately.','三项数值都在安全线内。论文不在检测范围。'],
  };
  const bars=Object.keys(values).map(id=>{
    const value=values[id],name=local(signals[id]);
    return `<button type="button" class="lx-meter" data-action="journey-extra-link" data-id="${id}" data-alert="${hot(id)}"
      aria-label="${esc(name)} ${value} / 100 · ${tr('View actions','查看行动')}">
      <span>${name}</span><span class="lx-track" aria-hidden="true"><i style="width:${value}%"></i></span>
      <b>${value}</b><span aria-hidden="true">›</span></button>`;
  }).join('');
  return `<section class="lx-screen" data-state="${state}">
      <div class="lx-head"><strong>SYS / ${tr('Vitals','状态检测')}</strong><time>${shortLabel(s.month,s)}</time></div>
      <div class="lx-face">${heart(state)}<p>${local(lines[state])}</p></div>
      ${bars}
    </section>`;
}
function heart(state) {
  const tired=state!=='ok';
  return `<svg width="66" height="52" viewBox="0 0 33 26" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">
    <path d="M5 2h7v2h2v2h2V4h2V2h7v2h3v3h2v7h-3v3h-3v3h-4v3h-3v2h-4v-2h-3v-3H6v-3H3v-3H0V7h2V4h3Z"/>
    <path opacity=".5" fill="#fff" d="M5 5h5v2H5v3H3V7h2Z"/>
    <path fill="#14282d" d="${tired?'M7 11h5v2H7zm11 0h5v2h-5zm-6 6h6v1h-6Z':'M8 10h3v4H8zm11 0h3v4h-3zm-7 6h2v1h2v-1h2v2h-6Z'}"/>
    <path fill="#fff0b0" d="M5 14h4v1H5zm16 0h4v1h-4Z"/>
    ${state==='ok'?'<path fill="#e1fff5" d="M28 0h1v2h2v1h-2v2h-1V3h-2V2h2Z"/>':''}
  </svg>`;
}

const dates=(s,m)=>inRun(s,m)?shortLabel(m,s):'';
const cash=v=>Number.isFinite(v)?money(v):'—';
function conditionsPanel(s,issues,now) {
  const active=s.crisis && !s.crisis.resolved && crises[s.crisis.id];
  const status=active?`<div class="lx-issue"><b>${local(crisisNames[active.id])}</b>
      <p>${tr('Clinic visit','本次就诊')} · ${tr('Estimated share','预计自付')} ${cash(outOfPocket(s,active.cost))}</p></div>`:'';
  const list=issues.map(({id,since,def})=>{
    const provider=clinics.find(c=>c.treats.includes(id));
    const quote=provider && clinicQuote(s,provider.id);
    const date=dates(s,since);
    return `<div class="lx-issue">
      <b>${esc(t(def.name))}</b>${date?`<time>${tr('Since ','始于 ')}${date}</time>`:''}
      <p>${esc(t(def.blurb))}</p>
      ${quote?`<strong>${esc(t(quote.name))} · ${tr('Estimated share','预计自付')} ${cash(quote.you)}</strong>`:''}
      </div>`;
  }).join('');
  // The simulation counts five workdays per week, even in a short month.
  const days=Math.ceil(s.leaveWeeks*5-1e-9);
  const remaining=days%5===0?days/5+' '+tr(days===5?'week':'weeks','周'):
    days+' '+tr(days===1?'workday':'workdays','个工作日');
  const leave=days>0 && (s.medicalLeave || s.crisis?.weeks>0)?
    `<p>${tr('Leave remaining','剩余假期')} · ${remaining}</p>`:'';
  return `<section class="lx-box"><h3>${tr('Current issues','当前状况')}</h3>
    ${leave}${status}${now?`<div class="lx-issue"><b>${local(now)}</b></div>`:''}
    ${list || (active || now?'':`<p>${tr('No ongoing conditions on file.','暂无持续性病症记录。')}</p>`)}
    ${list?`<small>${tr('To see a clinician during planning, open Full desktop → Life.exe → Body.','安排日程时，可到「完整桌面 → Life.exe → 身体」挂号。')}</small>`:''}
    </section>`;
}

function insurancePanel(s) {
  const ins=s.insurance;
  if(!ins) return '';
  const row=(name,value)=>`<div><dt>${name}</dt><dd>${value}</dd></div>`;
  return `<section class="lx-box lx-plan"><h3>${tr('Student insurance','学生医保')}</h3><dl>
      ${row(tr('Monthly premium','每月保费'),cash(ins.premium))}
      ${row(tr('Deductible left','剩余免赔额'),cash(ins.deductibleLeft)+' / '+cash(ins.deductible))}
      ${row(tr('Your share after that','达标后自付比例'),Number.isFinite(ins.coinsurance)?Math.round(ins.coinsurance*100)+'%':'—')}
    </dl><small>${tr('The deductible resets in September. Your inbox doesn’t.','每年九月免赔额重置。收件箱没有这项福利。')}</small></section>`;
}

function historyPanel(s) {
  const rows=[];
  const add=(month,name,bill)=>{
    if(inRun(s,month) && name) rows.push({month,name,bill});
  };
  const events=new Set();
  function event(month,id,choice) {
    const pair=eventName(id,choice),key=month+'.'+id;
    if(pair && !events.has(key)) {
      add(month,local(pair));
      events.add(key);
    }
  }
  for(const h of s.history||[]) {
    if(clinicEntry(h)) {
      const {clinic,you}=h.i18n.v;
      const name=clinic.r?.s ?? clinic;
      const provider=clinics.find(c=>c.name===name);
      add(h.month,provider?t(provider.name):tr('Clinic visit','门诊'),you);
    } else {
      const symptom=symptomEntry(h);
      if(symptom) add(h.month,t(symptom.name));
      else event(h.month,h.i18n?.ev,h.i18n?.ch);
    }
  }
  for(const p of s.journey?.pages||[]) {
    if(p.kind==='event') event(p.month,p.key,p.choice);
    if(p.kind==='illness') add(p.month,tr('Fever','发烧了'));
    if(p.kind==='sickDay') add(p.month,tr('Sick day follow-up','病假后续'));
  }
  // A ride to the student clinic already includes the flat copay. Keep
  // the fare in DashBox and leave any specialist treatment outstanding.
  for(const o of s.journey?.errands||[]) {
    if(o.place==='clinic') add(o.month,tr('Student clinic · copay','校医院门诊 · 自付'),o.base);
  }
  for(const c of s.crisisHistory||[]) {
    if(c.move==='recovery_plan' && c.month===s.medicalLeave?.month) continue;
    add(c.month,local(crisisNames[c.id]),c.bill);
  }
  const leave=s.medicalLeave;
  if(leave) add(leave.month,tr('Medical leave','医疗假')+' · '+leave.weeks+' '+tr('weeks','周'),leave.bill);
  if(!rows.length) add(s.lastCondition,tr('Symptoms recorded','记录到身体不适'));
  if(!rows.length) add(s.inbox?.find(m=>m.kind==='healthNudge')?.month,tr('Student health reminder','校医院来信'));
  if(!rows.length) return '';
  const row=({month,name,bill})=>`<li><time>${dates(s,month)}</time><span>${esc(name)}</span>
    ${bill>0?`<b>${cash(bill)}</b>`:''}</li>`;
  return `<section class="lx-box lx-log"><h3>${tr('Recent health records','近期健康记录')}</h3>
    <ul>${rows.reverse().sort((a,b)=>b.month-a.month).slice(0,5).map(row).join('')}</ul></section>`;
}

function actions(s,{alert}) {
  if(s.leaveWeeks>0 || s.crisis && !s.crisis.resolved) return '';
  const stat=alert||'health';
  const actions=[];
  const link=(id,name,detail,suggestion='')=>actions.push(`<button type="button" class="lx-link" data-action="journey-extra-link" data-id="${id}"${suggestion?` data-suggestion="${suggestion}"`:''}>
    <b>${name}</b><span>${esc(detail)}</span><i aria-hidden="true">›</i></button>`);
  const pick=previewStat(s,stat);
  if(pick) link(stat,tr('Quick action','小行动'),local(pick.idea.name));
  const free=canPlan(s) && nextOpen(s,{soonest:true});
  const id=stat==='energy'?'nap':stat==='stress'?'support':'break';
  if(free && !blockReason(s,{...free,id})) link('agenda',tr('Calendar','日历'),local(tasks[id]),id);
  const offer=s.journey?.active && shelf(s)?.items.find(q=>!q.reason && ['bowl','pool'].includes(q.item.id));
  if(offer) link('wallet',tr('Shop','花钱'),local(offer.item.name)+' · '+cash(offer.item.price),offer.item.id);
  if(!actions.length) return '';
  return `<section class="lx-box lx-tools"><h3>${tr('Options to explore','可以试试')}</h3>
    ${actions.join('')}</section>`;
}

export function lifeView(s) {
  if(!hasLife(s)) return '';
  if(sealedPaper(s)) return `<div class="life-app"><p class="lx-box">${tr('Open the decision letter to resume.','先拆开论文决定信，再来查看。')}</p></div>`;
  const vitals=vitalSigns(s),issues=activeConditions(s),now=currentIllness(s);
  return `<div class="life-app">${monitor(s,vitals,now||issues.length)}${actions(s,vitals)}${conditionsPanel(s,issues,now)}
    ${insurancePanel(s)}${historyPanel(s)}</div>`;
}
