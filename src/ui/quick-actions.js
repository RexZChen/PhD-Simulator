import { stateScene,stateHint } from './state-signals.js';
import { journeyMoment } from '../engine/journey.js';
import { suggestions, quickValues } from '../engine/quick-actions.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { marks } from './passage.js';
import { tr,local } from './reader-text.js';
import { statIcon,statName,statValue } from './dossier.js';
import { gpaEstimate } from './course-load.js';
import { readingSurface } from './pocket-reader.js';

const meaning={
  hope:['How much you still want that degree.','你还有多想拿到这个学位。'],
  health:['Low health slows research and writing.','健康太低，做实验和写稿都会变慢。'],
  advisor:['Your PI’s trust and satisfaction.','导师对你的信任和满意度。预考时，这一票很重。'],
  visibility:['Who’s seen your work or cited it.','有多少人看过、引用过你的工作。'],
  energy:['Energy buys focused work. Even a nap counts.','学习、加班都费精力，打个盹能补回来。'],
  stress:['Lower stress gives you room to think.','压力越低，越有余力思考。'],
  prep:['Practice before the next exam.','你为下一场考试做了多少准备。'],
  gpa:['Your course average on a four-point scale.','在读课程的平均成绩，满分 4.0。'],
  experiment:['The first 40 points get your experiment ready for a draft.','实验进度到 40 就能写初稿。'],
  career:['Practice for applications and job interviews.','投简历、找内推和过面试的准备程度。'],
  research:['Draft progress on the active paper.','手头这篇论文的初稿写了多少。'],
  money:['Cash left after card debt. Rent returns next month.','现金扣掉卡债还剩多少。房租下个月照收。'],
};
const blocked={
  busy:['Finish this scene first.','先做完眼前的选择，再点数值行动。'],
  used:['One extra action used. Next one opens next month.','本月已用过一次，下个月再来。'],
  letter:['Open the letter to update these numbers.','先拆信，看到结果再行动。'],
  cap:['Maxed out for now. Try another stat.','这项已经满了，试试别的数值。'],
  tired:['Low energy. Try resting under Health.','精力不够，点「健康」找个地方补觉。'],
  draft:['Start or reopen a draft before working on it.','现在没稿子可改。先开新稿，或等返修。'],
  filed:['Grades are in. This GPA is final.','成绩已归档，GPA 定下来了。'],
};
const improves=(key,n)=>key==='stress'?n<0:n>0;
export const tags=changes=>changes.map(([key,n])=>
  `<b class="${improves(key,n)?'bonus':'price'}">${statName(key)} ${n>0?'+':'−'}${statValue(key,Math.abs(n))}</b>`).join('');

function choiceButton({turn,idea,risk,changes,stat},related) {
  const hint=risk?`<b class="even">${related?statName(stat)+' · ':''}${esc(local(risk))}</b>`:'';
  return `<button type="button" class="j-stat-do${risk?' j-stat-risk':''}" data-action="journey-quick-action"
    data-turn="${esc(turn)}" data-id="${idea.id}" data-for-stat="${stat}" aria-describedby="j-quick-info">
    <span><strong>${esc(local(idea.name))}</strong>
    <span class="j-payoff">${hint}${tags(changes)}</span></span>
    <span class="j-stat-arrow" aria-hidden="true">→</span>
  </button>`;
}

function applied(s,stat,receipt) {
  const actual=receipt.changes.find(([name])=>name===stat)?.[1];
  const flat=actual?'':`<b class="even">${statName(stat)} · ${tr('No change',stat==='stress'?'没降':'没涨')}</b>`;
  return `<span class="j-applied" role="status">
      <strong>${improves(stat,actual)?'✓ ':''}${esc(local(receipt.idea.name))}</strong>
      <span class="j-payoff">${flat}${tags(receipt.changes)}</span>
      ${receipt.signal?'<b class="j-state-restored">'+esc(receipt.signal)+'</b>':''}
      ${esc(entryText(s,s.history[receipt.note]))}
      <small>${tr('Done this month · No time passed','本月已用 · 没花游戏时间')}</small>
    </span>`;
}

function reasonText(reason,stat) {
  if(reason==='cap' && stat==='visibility') return tr('For more reach, try publishing or meeting people at a conference.',
    '想再涨曝光度，可以发论文、攒引用，或去学术会议上露脸。');
  if(reason==='cap' && stat==='stress') return tr('As calm as it gets. Try another stat.','已经毫无压力了，试试别的数值。');
  return local(blocked[reason]||blocked.busy);
}

// At a ceiling, suggest a useful next step. The action still belongs to
// its own stat, costs the same, and uses the same monthly allowance.
const relatedStats={
  hope:['stress','health','career'],health:['energy','stress','hope'],advisor:['prep','career','visibility'],
  visibility:['career','advisor','research'],energy:['research','experiment','gpa'],stress:['hope','health','energy'],
  gpa:['prep','experiment','research'],prep:['experiment','research','advisor'],experiment:['research','advisor','visibility'],
  career:['visibility','advisor','money'],research:['experiment','visibility','prep'],
};
export function statMenu(s,stat,limit=4) {
  const menu=suggestions(s,stat,{limit});
  if(menu.reason!=='cap') return menu;
  const groups=[];
  for(const key of new Set([...(relatedStats[stat]||[]),'energy','money','stress','advisor'])) {
    if(key===stat) continue;
    const {ideas}=suggestions(s,key,{limit:3});
    if(ideas.length) groups.push(ideas);
    if(groups.length===3) break;
  }
  const ideas=[0,1,2].flatMap(n=>groups.map(group=>group[n]).filter(Boolean));
  return ideas.length?{ideas,related:true}:menu;
}

function hand({ideas,related},start) {
  return Array.from({length:Math.min(3,ideas.length)},(_,i)=>choiceButton(ideas[(start+i)%ideas.length],related)).join('');
}

function statCard(s,stat,receipt,menu,start) {
  const {reason,ideas,related}=menu;
  const value=reason==='letter'?marks(s)?.[stat]:quickValues(s)[stat];
  const estimate=stat==='gpa' && reason!=='letter' && gpaEstimate(s);
  const last=s.journey.boosts?.at(-1);
  let body;
  if(receipt && last && last.note===receipt.note) {
    body=applied(s,last.stat,receipt);
  } else if(ideas.length) {
    // Each button advertises only its own costs and guaranteed gains.
    const hint=related?tr('You’re set here. Pick another boost.','这项暂时不用补，顺手做点别的吧。'):estimate?.tip;
    body=(hint?`<span class="j-stat-intro">${esc(hint)}</span>`:'')+
      `<span class="j-stat-list" aria-live="polite" aria-atomic="true">${hand(menu,start)}</span>`;
  } else {
    body=`<span class="j-stat-intro">${esc(estimate?.tip||local(meaning[stat]))}</span>
      <span class="j-stat-block">${esc(reasonText(reason,stat))}</span>`;
  }
  return `<span class="j-stat-pop" id="j-quick" role="region" aria-labelledby="j-quick-title" data-stat="${stat}">
    <span class="j-stat-card">
      <span class="j-card-head">
        <span class="j-forecast" id="j-quick-title">${statIcon(stat)} ${estimate?.label||statName(stat)}
          <b>${statValue(stat,value)}</b>
        </span>
        ${ideas.length?`<small id="j-quick-info">${tr('1/month','每月一次')}<br>${tr('Instant','不耗时')}</small>`:''}
        ${ideas.length>3?`<button type="button" class="j-stat-swap">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M14 7a6 6 0 1 0-1 4M14 2v5H9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>${tr('More','换一批')}</button>`:''}
      </span>
      ${receipt?'':stateHint(stateScene(s,journeyMoment(s)),stat)}
      ${body}
      <button class="j-stat-dismiss" type="button" aria-label="${tr('Close','收起')}">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" stroke="currentColor" stroke-width="1.8"/></svg>
      </button>
    </span>
  </span>`;
}

const openCards=new WeakMap();
const hands=new WeakMap();
// A direct shortcut previews the same rotating hand as tapping the stat.
// Looking at an app shouldn't deal the next three cards.
export function previewStat(s,stat) {
  const offset=hands.get(s)?.get(stat)||0;
  const {ideas}=suggestions(s,stat,{limit:offset?Infinity:1});
  if(ideas.length) return ideas[offset%ideas.length];
}

// Stat chips and their cards are neighbors in the tab order. The lock
// shortcut lives in an animated grid under the HUD. Mount that popover
// at reader level, otherwise the grid offsets it and covers the actions.
export function showStat(root,s,button,receipt) {
  const last=openCards.get(root);
  last?.close();
  if(!button || last?.button===button) return;
  root.querySelector('.j-stat-guide')?.remove();
  const stat=button.dataset.stat;
  // Browsing never changes the run, its rolls or a booked story option.
  if(!hands.has(s)) hands.set(s,new Map());
  const offsets=hands.get(s);
  let start=offsets.get(stat)||0;
  let menu=statMenu(s,stat,start?Infinity:4);
  if(menu.ideas.length>3) offsets.set(stat,start+3);
  const reader=readingSurface(button.closest('.j-sheet-body,.reader'));
  const lock=button.hasAttribute('data-unlock');
  const anchor=lock?reader:button;
  anchor.insertAdjacentHTML(lock?'beforeend':'afterend',statCard(s,stat,receipt,menu,start));
  const card=lock?reader.lastElementChild:button.nextElementSibling;
  const body=card.firstElementChild;
  const controller=new AbortController();
  const {signal}=controller;
  const viewport=window.visualViewport;
  const observer=new MutationObserver(()=>{ if(!card.isConnected) close(); });
  const resize=new ResizeObserver(position);
  function close(restore=false) {
    controller.abort();
    observer.disconnect();
    resize.disconnect();
    card.remove();
    button.setAttribute('aria-expanded','false');
    button.removeAttribute('aria-controls');
    openCards.delete(root);
    if(restore) button.focus({preventScroll:true});
  }
  function overflow() {
    card.toggleAttribute('data-more',body.scrollTop+body.clientHeight<body.scrollHeight-4);
  }
  function position() {
    const rect=button.getBoundingClientRect();
    const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
    const width=viewport?.width||window.innerWidth,height=viewport?.height||window.innerHeight;
    const mask=reader.getBoundingClientRect();
    if(rect.bottom<=mask.top || rect.top>=mask.bottom) return close();
    if(rect.bottom<=y || rect.top>=y+height || !card.isConnected) return close();
    const pad=8,gap=9;
    card.style.maxWidth=Math.max(0,width-pad*2)+'px';
    const center=rect.left+rect.width/2;
    const left=Math.round(Math.max(x+pad,Math.min(center-card.offsetWidth/2,x+width-pad-card.offsetWidth)));
    const above=rect.top-y-pad-gap,below=y+height-rect.bottom-pad-gap;
    const up=above>=body.scrollHeight+2 || above>below;
    card.dataset.side=up?'above':'below';
    card.style.setProperty('--pin',Math.max(14,Math.min(center-left,card.offsetWidth-14))+'px');
    card.style.setProperty('--room',Math.floor(up?above:below)+'px');
    card.style.left=left+'px';
    card.style.top=Math.round(up?rect.top-gap-card.offsetHeight:rect.bottom+gap)+'px';
    overflow();
  }
  function outside(e) {
    if(!card.contains(e.target) && !button.contains(e.target)) close();
  }
  function key(e) {
    if(!card.isConnected || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
    if(lock && e.key==='Tab' && !e.shiftKey && e.target===button) {
      e.preventDefault();
      card.querySelector('button').focus({preventScroll:true});
    } else if(e.key==='Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
      const row=[...button.closest('.j-hud,.j-file,.reader').querySelectorAll('[data-action=journey-stat]')].filter(el=>el.getClientRects().length);
      const index=(row.indexOf(button)+row.length+(e.key==='ArrowLeft'?-1:1))%row.length;
      e.preventDefault();
      const next=row[index];
      const rect=next.getBoundingClientRect(),mask=reader.getBoundingClientRect();
      if(rect.top<mask.top||rect.bottom>mask.bottom) next.scrollIntoView({block:'nearest'});
      next.click();
    } else if(/^[1-9]$/.test(e.key)) {
      // The reader's choice shortcuts shouldn't answer a story in the background.
      e.stopPropagation();
    }
  }
  openCards.set(root,{button,close});
  button.setAttribute('aria-expanded','true');
  button.setAttribute('aria-controls',card.id);
  observer.observe(root,{childList:true});
  resize.observe(button);
  resize.observe(card);
  body.addEventListener('scroll',overflow,{signal,passive:true});
  reader.addEventListener('scroll',position,{signal,passive:true});
  window.addEventListener('resize',position,{signal});
  viewport?.addEventListener('resize',position,{signal});
  viewport?.addEventListener('scroll',position,{signal});
  for(const name of ['pointerdown','click','focusin'])
    document.addEventListener(name,outside,{capture:true,signal});
  document.addEventListener('keydown',key,{capture:true,signal});
  // Browsing is local to this popover. It never writes a turn, advances
  // the story or gives the same gamble a different roll.
  card.querySelector('.j-stat-swap')?.addEventListener('click',()=>{
    if(!start) menu=statMenu(s,stat,Infinity);
    start=(start+3)%menu.ideas.length;
    offsets.set(stat,start+3);
    card.querySelector('.j-stat-list').innerHTML=hand(menu,start);
    body.scrollTop=0;
    position();
  },{signal});
  card.querySelector('.j-stat-dismiss').addEventListener('click',()=>close(true),{signal});
  position();
  button.focus({preventScroll:true});
}
