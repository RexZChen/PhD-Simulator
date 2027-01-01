import { tr } from './reader-text.js';
import { money } from './helpers.js';
import { sealedPaper } from '../data/story.js';
import { lastPage,lastSpan } from '../data/journey.js';
import { readings } from '../data/degree.js';
import { SHORT, calendarOf } from '../data/calendar.js';
import { oralVerdict } from './oral-view.js';
import { play } from './sound.js';

// A "month" is four simulation weeks. A short deadline turn may end partway
// through the month, before the next page changes the month on the calendar.
const time=(w,months)=>w%4===0 && (months==null || months===w/4)?
  tr(`+${w/4} mo`,`+${w/4} 个月`):tr(`+${w} wk`,`+${w} 周`);
export function spanText(p,full=false,toMonth) {
  if(!p || p.phase!=='playing' || p.kind==='corridor') return '';
  const items=[];
  if(p.elapsed) items.push(time(p.elapsed,toMonth==null?null:toMonth-p.month));
  if(p.sent && !['submit','deadline'].includes(p.kind)) items.push(tr(`${p.sent} sent`,`投稿 ×${p.sent}`));
  if(p.drafts) items.push(tr(`${p.drafts} draft${p.drafts>1?'s':''}`,`交稿 ×${p.drafts}`));
  if(p.meet) items.push(tr(`${p.meet} meeting${p.meet>1?'s':''}`,`面谈 ×${p.meet}`));
  if(p.cancelled) items.push(tr(`${p.cancelled} canceled`,`面谈取消 ×${p.cancelled}`));
  return items.slice(0,full?items.length:2).join(' · ');
}

const month=(s,i)=>{
  const d=calendarOf(i,s);
  return tr(SHORT[d.month-1],d.month+'月');
};
export const marks=s=>sealedPaper(s)?lastPage(s)?.before:readings(s);
const reduced=settings=>settings?.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
const signed=(key,n)=>{
  const value=key==='money'?(Math.abs(n)>=10000?'$'+(Math.abs(n)/1000).toFixed(1)+'k':money(Math.abs(n))):Math.abs(n);
  return (n>0?'+':'−')+value;
};
// The HUD covers all the time that passed. These small amounts describe
// the decision itself and can be found again on its original journal page.
export function impactLine(s,p,full=false) {
  if(!p?.impact || (sealedPaper(s) && p===lastPage(s))) return '';
  const task=['negotiate','pushback','request'].includes(p.kind);
  const measures={
    coursework:tr('Course','课程'),readiness:tr('Exam','备考'),career:tr('Job prep','求职'),
    draft:tr('Draft','写稿'),progress:tr('Research','研究'),evidence:tr('Evidence','证据'),
    health:tr('Health','健康'),money:tr('Cash','结余'),hope:tr('Hope','希望'),
    advisor:tr('Advisor','导师'),visibility:tr('Visibility','曝光'),energy:tr('Energy','精力'),
  };
  const keys=Object.keys(measures).filter(k=>p.impact[k] && !(task && ['advisor','energy'].includes(k)));
  if(!keys.length) return '';
  const max=full?keys.length:2;
  const shown=keys.slice(0,max);
  // Where a gain cost something, show both halves of the exchange.
  if(!full && shown.length===2 && !shown.some(k=>p.impact[k]<0)) {
    const cost=keys.find(k=>p.impact[k]<0);
    if(cost) shown[1]=cost;
  }
  const items=shown.map(k=>'<b class="'+(p.impact[k]>0?'rise':'fall')+'">'+
    measures[k]+' '+signed(k,p.impact[k])+'</b>');
  return '<small class="j-impact">'+tr('This choice','这次选择')+items.join('')+'</small>';
}
function pulse(node,name) {
  node.classList.add(name);
  node.addEventListener('animationend',e=>{if(e.target===node)node.classList.remove(name);},{once:true});
}

// Called only after committing a real choice. Opening a menu, translating,
// resuming a save or redrawing the illustration never replays these effects.
export function showPassage(root,from,s,settings) {
  const stage=root.querySelector('.j-stage');
  if(!stage || !from || !s || from===s || reduced(settings)) return;
  const page=lastSpan(s), fast=s.journey.pace==='quick';
  const picture=stage.querySelector('.j-picture');
  if(picture && (page?.kind==='exam' || page?.kind==='corridor') &&
    !(page.ref==='pass' && s.milestones.defense==='pass')) {
    const mark=oralVerdict(s,page);
    if(mark) {
      const sheet=document.createElement('span');
      sheet.setAttribute('aria-hidden','true');
      sheet.className='o-ink';
      sheet.innerHTML=mark;
      sheet.addEventListener('animationend',()=>sheet.remove(),{once:true});
      picture.append(sheet);
      // Direct votes already make their stamp sound when the turn commits.
      if(page.kind==='corridor') play('stamp');
    }
  }
  if(fast) stage.classList.add('j-quick');
  if(s.phase==='playing' && from.phase==='playing' && !sealedPaper(s)) {
    const before=marks(from),after=marks(s);
    if(before && after) for(const node of stage.querySelectorAll('.j-stat')) {
      const key=node.dataset.stat;
      const n=after[key]-before[key];
      if(!n) continue;
      const item=document.createElement('span');
      item.setAttribute('aria-hidden','true');
      item.textContent=signed(key,n);
      item.className='j-delta '+(n>0?'positive':'negative');
      item.addEventListener('animationend',()=>item.remove(),{once:true});
      node.append(item);
      pulse(node.querySelector('b'),n>0?'j-rise':'j-fall');
    }
    if(page?.accepted) {
      const ticks=stage.querySelectorAll('.j-vitals .full');
      for(const tick of [...ticks].slice(-page.accepted)) pulse(tick,'j-stamp');
    }
  }
  const date=stage.querySelector('.j-date');
  if(date && (from.month!==s.month || from.phase!==s.phase || page?.elapsed)) pulse(date,'j-tick');
  // A small flip calendar below the date. Never covers the choice or waits
  // for a timer. New phone introductions have priority in the same corner.
  if(fast || !date || stage.querySelector('.j-phone-tour') || from.phase!=='playing' ||
    s.phase!=='playing' || from.month>=s.month || page?.kind==='corridor') return;
  const flip=document.createElement('span');
  flip.setAttribute('aria-hidden','true');
  flip.className='j-flip';
  const elapsed=s.month-from.month;
  for(let i=0;i<=Math.min(4,elapsed);i++) {
    const leaf=document.createElement('span');
    const m=from.month+Math.round(i*elapsed/Math.min(4,elapsed));
    leaf.textContent=month(s,m);
    leaf.style.setProperty('--leaf',i);
    flip.append(leaf);
  }
  flip.addEventListener('animationend',e=>{if(e.target===flip) flip.remove();});
  stage.append(flip);
}
