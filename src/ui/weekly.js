import { storeById,groceries } from '../data/grocers.js';
import { monthFor, slots, lockedAt, extraActivities } from '../data/agenda.js';
import { calendarOf, SHORT } from '../data/calendar.js';
import { activityWho, blockLimits, blockReason, forecast, walkingWith } from '../engine/agenda.js';
import { firstName } from '../engine/state.js';
import { recentPlan, seriesPreview, seriesToken } from '../engine/plan-series.js';
import { tr, local, prof } from './reader-text.js';
import { esc } from './helpers.js';

export const tasks={
  paper:['Research','推进论文'],study:['Study','复习功课'],jobs:['Mock interview','模拟求职面试'],
  practice:['Email my PI','给导师写进度邮件'],break:['Time off','休息两小时'],friend:['Catch up','联系亲友'],
  crunch:['Work late','熬夜赶论文'],shift:['Campus shift','校内打工'],
  ...Object.fromEntries(Object.entries(extraActivities).map(([id,a])=>[id,a.name])),
};

export function taskName(s,block) {
  const shop=block.store && storeById(block.store);
  if(shop) return tr('Shop at '+shop.name,'去 '+shop.name+' 买菜');
  if(block.id==='friend' && !block.result) {
    const peer=walkingWith(s);
    return peer?tr('Walk with '+firstName(peer.name),'和 '+firstName(peer.name)+' 散步'):tr('Call home','给家里打电话');
  }
  const person=activityWho(s,block);
  if(person?.name) {
    const name=person.kind==='prof'?prof(person):firstName(person.name);
    if(block.id==='coffee') return tr('Coffee with '+name,'和 '+name+' 喝咖啡');
    if(block.id==='exchange') return tr('Email '+name,'给 '+name+' 写信');
  }
  return local(tasks[block.id]);
}

// Tiny, two-colour silhouettes for the eight pages in the planner.
const icons={
  common:'<path fill="#ffc763" d="M6 1h2v3h1v1h4v2h-2v2h-1v3H8v-1H6v1H4V9H3V7H1V5h4V4h1z"/><path fill="#ffefb6" d="M6 5h2v3H6z"/>',
  campus:'<path fill="#ffbc85" d="M6 1h2v1h2v1h2v1h1v2H1V4h1V3h2V2h2zM1 12h12v1H1z"/><path fill="#ffe2b7" d="M2 7h2v4H2zm4 0h2v4H6zm4 0h2v4h-2z"/>',
  study:'<path fill="#acb3fa" d="M1 4h12v8H8v1H6v-1H1z"/><path fill="#e1e4ff" d="M1 2h3v1h2v8H4v-1H1zm12 0h-3v1H8v8h2v-1h3z"/>',
  people:'<path fill="#8adfcf" d="M2 2h4v4H2zM1 8h1V7h4v1h1v4H1z"/><path fill="#f3b4db" d="M9 3h3v4H9zM8 9h1V8h3v1h1v3H8z"/>',
  life:'<path fill="#edb17b" d="M2 5h10v8H2zM4 5V2h1V1h4v1h1v3H8V3H6v2z"/><path fill="#ffe5a7" d="M3 6h7v5H3z"/>',
  care:'<path fill="#68c7ad" d="M3 1h8v1h1v1h1v8h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1z"/><path fill="#e5fff1" d="M6 3h2v3h3v2H8v3H6V8H3V6h3z"/>',
  home:'<path fill="#ff978a" d="M6 1h2v1h1v1h1V2h2v4h1v2H1V6h1V5h1V4h1V3h1V2h1z"/><path fill="#ffdb9a" d="M3 7h8v6H8V9H6v4H3z"/>',
  culture:'<path fill="#ffd385" d="M6 0h2v2H6zM4 2h6v1H4zm0 8h6v1H8v3H6v-3H4z"/><path fill="#fe92b2" d="M3 3h8v1h1v5h-1v1H3V9H2V4h1z"/><path fill="#ffdfae" d="M5 4h2v4H5z"/>',
};
export const activityIcon=id=>`<svg width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">${icons[id]||''}</svg>`;

export function blockExplanation(b,reason,s) {
  const limits=blockLimits(b.id,b.slot);
  if(b.store && s) limits.energy=groceries(s,b.store,monthFor(b.week),0,b).energy;
  return ({
    health:tr('Health below '+limits.health,'健康不足 '+limits.health),
    energy:tr('Energy below '+limits.energy,'精力不足 '+limits.energy),
    money:tr('Not enough cash','余额不足'),
    context:tr('Unavailable this week','本周无法参加'),
    paper:tr('Start a paper first','先得有一篇能改的稿子'),
    streak:tr('Leave a week between all-nighters','两次爆肝至少隔一周'),
    expired:tr('This week has passed','这一周已经过去了'),
  })[reason]||'';
}

export const measures={
  health:['Health','健康'],energy:['Energy','精力'],hope:['Hope','希望'],advisor:['Advisor','导师'],
  progress:['Research','实验'],draft:['Draft','写稿'],writingQuality:['Writing','文笔'],money:['Cash','现金'],
  coursework:['Classes','课程'],career:['Job prep','求职'],readiness:['Exam','备考'],
  stress:['Stress','压力'],bond:['Bond','交情'],confidence:['Confidence','信心'],
  research:['Skill','科研能力'],communication:['Speaking','表达'],coding:['Coding','编程'],
  teaching:['Teaching','教学'],loneliness:['Loneliness','孤独感'],
  networking:['Network','人脉'],math:['Math','数学'],writing:['Writing','写作'],
  evidence:['Evidence','实验证据'],reproducibility:['Reproducibility','可复现性'],regard:['Contact','学术联系'],
};
const arrows=['↓','→','↑'];
export function prediction(s,a) {
  if(!a || a.result || lockedAt(s,a.week,a.day,a.slot)) return '';
  const reason=blockReason(s,a);
  if(reason && a.rules) return '<div class="j-projection is-warning">'+
    esc(blockExplanation(a,reason,s))+tr(' · rest if unchanged',' · 到时条件不够就休息')+'</div>';
  const v=forecast(s,a);
  const main=['health','energy','hope','advisor'];
  const skills=Object.keys(measures).filter(k=>!main.includes(k) && v[k]);
  const keys=[...skills.slice(0,2),...main];
  const chips=keys.map(k=>{
    const d=Math.sign(v[k]||0);
    const good=['stress','loneliness'].includes(k)?-d:d;
    const label=local(measures[k]);
    const meaning=tr(['down','steady','up'][d+1],['下降','持平','上升'][d+1]);
    const amount=k==='money'?' $'+Math.abs(v[k]):'';
    return '<span class="'+(good>0?'better':good<0?'worse':'steady')+'">'+label+
      '<b aria-label="'+meaning+amount+'">'+arrows[d+1]+amount+'</b></span>';
  });
  const title=tr('Estimate for this block only. Your PI may have other plans.',
    '只估算这项安排带来的变化。临时会议和身体状态可能打乱计划。');
  return '<div class="j-projection" title="'+title+'"><strong>'+tr('If it happens','完成后预计')+'</strong>'+
    chips.join('')+'</div>';
}

function dates(s,copies) {
  const months=new Map();
  for(const copy of copies) {
    const m=calendarOf(monthFor(copy.week),s).month;
    if(!months.has(m)) months.set(m,[]);
    months.get(m).push(copy.day);
  }
  return [...months].map(([m,days])=>tr(SHORT[m-1]+' '+days.join(', '),m+' 月 '+days.join('、')+' 日')).join(' · ');
}

export function seriesCost(id,n,store) {
  const price=storeById(store)?.price || extraActivities[id]?.price || 0;
  return price?tr(' · $'+price*n+' total',' · 共 $'+price*n):'';
}

export function allWeeks(s,item,applied) {
  const example=item || recentPlan(s);
  const copies=applied || seriesPreview(s,example);
  if(!copies.length) return '';
  const n=copies.length;
  const title=applied?tr('✓ Added '+n+' weeks','✓ 已安排 '+n+' 周'):
    item?tr('Fill all free weeks ('+n+')','其余空周都排上（'+n+'）'):
    tr('Repeat last plan · '+n+' weeks','沿用上次的安排 · '+n+' 周');
  const label=applied?tr('Undo','撤销'):tr('Apply','确认安排');
  const what=item?'':esc(taskName(s,example))+' · '+slots[example.slot]+' · ';
  return '<button type="button" class="j-series" data-action="journey-'+(applied?'unfill':'fill')+
    '" data-id="'+example.id+'" data-week="'+example.week+'" data-day="'+example.day+
    '" data-slot="'+example.slot+'" data-turn="'+esc(seriesToken(s,copies))+'">'+
    '<span>'+title+'<small>'+what+dates(s,copies)+seriesCost(example.id,n,example.store)+'</small></span><b>'+label+'</b></button>';
}
