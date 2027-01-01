import { stampGroups,lifeCards,lifeIds,lifeStampsFor,groupIds,stampCount,collectedCount } from '../data/life-album.js';
import { lastSpan } from '../data/journey-pages.js';
import { tr, local, paperTitle } from './reader-text.js';
import { esc } from './helpers.js';
import { stampIds, styles, coupons, canWear, revealedPapers, lastDecisions, stampsFor } from '../data/album.js';
import { folio, manuscriptNo, underway, waiting } from '../data/manuscripts.js';
import { sealedPaper } from '../data/story.js';
import { shortLabel } from '../data/calendar.js';
import { t } from '../i18n/index.js';
import { paintStudent } from './student-mood.js';

export const albumTitle=group=>group && group!=='paper'?tr('Stamp book','人生集邮册'):tr('Paper album','论文集邮册');
const card=(en,zh,how,goal,art,tint='mint')=>({name:[en,zh],rule:[how,goal],art,tint});
const cards={
  accept:card('It’s a yes','开张大吉','Get a paper accepted. Print it before they change their minds.','主导论文第一次录用。趁他们还没反悔，打印。','mail'),
  reject:card('Dear author','尊敬的作者','Get a rejection. A very polite one, naturally.','第一次被拒。至少第一行写得特别尊重你。','rain','peach'),
  clean:card('First try','一发入魂','Get in on the first try. No final_final.pdf required.','新稿首投就中，省下一个「最终版」文件名。','dart','blue'),
  comeback:card('Reborn','秽土重投','Get the same paper accepted after a rejection.','同一篇论文被拒后，改稿再投，直到录用。','phoenix','peach'),
  early:card('Early bird','抢跑成功','Land an acceptance in the first 18 months.','入学头 18 个月拿到录用，趁咖啡还有用。','sun','gold'),
  tenacious:card('Still here','三投不死','Land a paper on the third try or later.','同一篇论文投到第 3 次或更晚才中。','cactus'),
  trio:card('Trilogy','三部曲','Three accepted papers in one PhD. Same author, less hair.','一局主导录用 3 篇。作者相同，发量不同。','books','blue'),
  volume:card('Box set','五篇成箱','Five accepted papers in a single life.','一局主导录用 5 篇，凑齐一个压缩包。','box','gold'),
  tour:card('On tour','巡回演出','Publish at two different venues in one life.','一局里，论文被两家不同的会议或期刊录用。','planet','blue'),
  elite:card('Top shelf','顶会门票','Get accepted at a top-tier venue.','中一次顶会，喜报字号大一号。','flag','gold'),
  side:card('Side quest','副业扶正','Publish a side project. The main project will understand.','把副项目投中，主项目会理解的。','flora'),
  gem:card('Flawless','五钻好评','Get a paper accepted with all five quality diamonds.','让一篇质量达到 5 钻的稿子被录用。','gem','blue'),
  oral:card('Mic check','喂喂喂','Earn an oral presentation. Test the microphone three times.','论文入选口头报告。先试三遍麦。','mic','peach'),
  spotlight:card('In the light','追光者','Earn a Spotlight presentation.','论文入选亮点报告。这次全场都得看图二。','light','gold'),
  award:card('Shortlisted','领奖预演','Earn a best paper nomination.','拿到一次最佳论文提名，偷偷练习惊讶的表情。','cup','gold'),
  future:card('Past due','未来已到','Get a decision on a follow-up to an earlier study. Yes, a rejection counts.','沿着旧稿的局限做一篇新研究，收到决定信。拒信也算。','arrow'),
  branches:card('Salami, two ways','一瓜两吃','Get decisions on two different follow-ups to the same paper.','从同一篇旧稿分出两项不同的后续研究，两篇都拿到回信。','fork','blue'),
  correction:card('I stand corrected','我反对我自己','Defend a real change in findings using comparable studies.','答辩时用可比较的研究讲清结果为什么变了，顺利过关。','contrast','peach'),
  keptWord:card('As proposed','居然没画饼','Pass the defense with the study you proposed on your opening slide.','把开题时答应做的研究放上答辩首页，通过答辩。','ribbon','gold'),
  sweep:card('Untouched','零封评审','Get three papers in before the first rejection of a run.','一局中，第一次拒稿前连中 3 篇。','bolt','peach'),
};
const dye={mint:['#98eed1','#22665e'],peach:['#ffb099','#8a4051'],blue:['#c6b7ff','#594a91'],gold:['#ffda78','#94504b']};
const paths={
  mystery:'M4 1h8v1h2v5h-2v1h-2v2H7V7h2V6h2V4H6v2H3V2h1zm3 11h3v3H7z',
  bag:'M6 1h4v1h2v3h3v9h-1v1H2v-1H1V5h3V2h2zm0 2v2h4V3zm-2 5v2h1v1h2v1h2v-1h2v-1h1V8h-2v1H6V8z',
  shop:'M2 1h12v2h1v2h1v2h-1v7H1V7H0V5h1V3h1zm1 3v3h2V4zm4 0v3h2V4zm4 0v3h2V4zM3 9v4h3V9zm5 0v3h5V9z',
  coin:'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zm2 2v1H5v5h4v1H5v2h2v1h2v-1h2V7H7V6h4V4H9V3z',
  calendar:'M3 1h2v2h6V1h2v2h2v12H1V3h2zm0 5v7h10V6zm1 1h2v2H4zm3 0h2v2H7zm3 3h2v2h-2z',
  clock:'M4 1h8v2h2v2h1v6h-1v2h-2v2H4v-2H2v-2H1V5h1V3h2zm3 2v6h2v1h3V8h-2V7H9V3z',
  moon:'M5 1h4v2H7v2H6v4h2v1h2v1h4v2h-2v1h-2v1H5v-1H3v-2H1V5h1V3h3zm6 2h2V1h1v2h2v1h-2v2h-1V4h-2z',
  ghost:'M5 1h6v1h2v2h1v11h-2v-2h-2v2H6v-2H4v2H2V4h1V2h2zm0 4v3h2V5zm4 0v3h2V5z',
  drop:'M7 0h2v2h1v2h2v3h2v5h-2v2h-2v1H6v-1H4v-2H2V7h2V4h2V2h1zM4 8v3h1v1h2v-2H6V8z',
  bus:'M4 1h8v1h2v12h-2v1h-2v-2H6v2H4v-1H2V2h2zm2 1v1h4V2zM4 5v4h8V5zm0 5v2h2v-2zm6 0v2h2v-2z',
  car:'M3 3h10v2h1v2h2v6h-2v2h-3v-2H5v2H2v-2H0V7h2V5h1zm2 1v1H4v2h8V5h-1V4zM2 9v2h3V9zm9 0v2h3V9z',
  talk:'M2 1h12v1h1v9h-1v1H8v1H6v1H5v1H3v-3H1V2h1zm1 5v2h2V6zm4 0v2h2V6zm4 0v2h2V6z',
  map:'M0 3h2V2h2V1h2v1h2v1h2V2h2V1h4v12h-2v1h-2v1h-2v-1H8v-1H6v1H4v1H0zm4 0v10h1V3zm6 1v9h1V4z',
  plane:'M7 1h2v1h1v4h2v1h2v1h2v3h-2v-1h-3V9H9v3h1v1h2v2H4v-2h2v-1h1V9H5v1H2v1H0V8h2V7h2V6h2V2h1z',
  home:'M7 1h2v1h2v2h3v2h2v2h-2v7h-5V9H7v6H2V8H0V6h2V4h3V2h2z',
  paw:'M4 1h3v4H4zm5 0h3v4H9zM0 5h3v4H0zm13 0h3v4h-3zM6 6h4v2h2v2h2v4h-2v1H9v-1H7v1H4v-1H2v-4h2V8h2z',
  dice:'M3 1h10v1h2v12h-2v1H3v-1H1V2h2zm0 2v2h2V3zm8 0v2h2V3zM7 7v2h2V7zm-4 4v2h2v-2zm8 0v2h2v-2z',
  arrow:'M1 3h7v3h3V3h2v3h2v4h-2v3h-2v-3H8v3H1zm2 2v6h3V5zm5 3h4V7H8z',
  fork:'M1 1h5v5H4v2h8V6h-2V1h5v5h-1v4H9v2h2v3H5v-3h2v-2H2V6H1z',
  contrast:'M1 2h7v6H6V5H4v6H2V5H1zm7 6h2v3h2V5h2v6h1v3H8z',
  ribbon:'M2 1h12v10h-2v4l-2-2-2 2v-4H2zm2 2v6h8V3zm1 1h6v1H5zm0 2h4v1H5z',
  mail:'M1 4h14v10H1z M2 6v1h2v2h2v1h4V9h2V7h2V6h-3v2H9v1H7V8H5V6z',
  rain:'M6 2h5v2h2v1h2v4H1V5h2V4h3zm-3 9h2v3H3zm4-1h2v3H7zm4 1h2v4h-2z',
  dart:'M3 4h4V2h5v2h2v2h1v5h-2v2h-2v2H5v-2H3v-2H1V6h2zm2 2H4v5h2v1h5v-2h1V6h-2V5H6v1zm2 1h3v3H7z',
  phoenix:'M6 14H4v-2H2V7h2v2h2V5h2V1h2v2h2v5h2v4h-2v2h-2v-3H9V9H7v2H6z',
  sun:'M7 1h2v3H7zm5 2h2v2h-2zM2 3h2v2H2zM6 5h4v1h2v2h1v4H3V8h1V6h2zm-5 8h14v2H1z',
  cactus:'M7 1h3v9h2V6h2v6h-4v3H6V9H2V4h2v3h2V2h1z',
  books:'M2 2h12v3H2zM1 7h12v3H1zM3 12h12v3H3z',
  box:'M1 3h14v3H1zm1 4h12v7H2zm4 2v2h4V9z',
  planet:'M6 2h5v2h2v3l-9 4H2V5h2V4h2zM1 13l14-6v2L1 15zm8 0 4-2v2h-2v1H9z',
  flag:'M3 1h2v1h5v1h5v7h-5V9H5v6H3z',
  flora:'M1 3h4v1h2v2h1v2h1V5h2V3h4v4h-2v2h-3v1H9v5H7V9H4V8H2V6H1z',
  gem:'M4 2h8v1h1v2h2v3l-7 7-7-7V5h2V3h1zm1 2v2H4v1h3V5h2V4z',
  mic:'M6 1h4v1h1v6h-1v1H6V8H5V2h1zM2 6h2v4h8V6h2v5h-2v1H9v2h2v1H5v-1h2v-2H4v-1H2z',
  light:'M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2zM1 1h2v2H1zm12 12h2v2h-2z',
  cup:'M4 1h8v2h3v5h-2v1h-3v2H9v2h3v2H4v-2h3v-2H6V9H3V8H1V3h3zM2 4v3h2V4zm10 0v3h2V4z',
  bolt:'M8 1h6L9 7h5L3 16l3-7H2z',
};

const tintByGroup={delivery:'peach',campus:'mint',degree:'gold',travel:'blue',people:'mint'};
export function stampDesign(id,hidden=false) {
  const {art,tint,group,name}=lifeCards[id]||cards[id];
  const [paper,ink]=dye[tint||tintByGroup[group]];
  return {paper,ink,path:paths[hidden?'mystery':art],title:hidden?'???':local(name)};
}
function image(id,hidden=false) {
  const {paper,ink,path}=stampDesign(id,hidden);
  return `<svg width="48" height="48" viewBox="0 0 28 28" aria-hidden="true" shape-rendering="crispEdges">
    <path d="M2 2h24v24H2z" stroke="${paper}" fill="${paper}" stroke-width="2" stroke-dasharray="2 2"/>
    <path fill="${ink}" d="M4 4h20v20H4z"/><path fill="${paper}" fill-rule="evenodd" transform="translate(6 6)" d="${path}"/>
    <path fill="#fff" opacity=".8" d="M5 5h3v1H6v2H5zm15 17h2v-2h1v3h-3z"/>
  </svg>`;
}

const hats={
  plain:['Original','原装发型'],sprout:['Sprout','头顶长草'],ears:['Cat ears','猫耳头箍'],
  crown:['Crown','顶刊王冠'],halo:['Halo','功德光环'],cosmos:['Cosmic','宇宙尽头'],
};
const gifts={bowl:['egg noodles','加蛋热汤面'],compute:['cloud compute','云算力'],mock:['a mock interview','模拟面试']};

function closet(meta,count) {
  const selected=meta.settings.headwear||'plain';
  const next=styles.find(x=>x.need>count);
  return `<div class="j-collection-line"><strong>${tr('Wear on campus','换个造型')}</strong><span role="status">${esc(local(hats[selected]))}</span></div>
    <div class="j-closet">${styles.map(({id,need})=>{
      const locked=!canWear(meta,id),name=local(hats[id]);
      const title=locked?tr(`${name} · ${need} stamps`,`${name} · 集齐 ${need} 枚`):name;
      return `<button type="button" data-action="journey-wear" data-id="${id}" title="${esc(title)}"
        aria-label="${esc(title)}" aria-pressed="${selected===id}" ${locked?'disabled':''}>
        <canvas width="40" height="40" data-try="${id}" aria-hidden="true"></canvas>
        ${locked?'<small>'+need+'</small>':''}</button>`;
    }).join('')}</div>
    ${next?`<p class="j-hat-next">${tr(`${next.need-count} more to unlock ${local(hats[next.id])}`,`再集 ${next.need-count} 枚，解锁「${local(hats[next.id])}」`)}</p>`:''}`;
}

export function paintFittings(root,s) {
  for(const canvas of root.querySelectorAll('canvas[data-try]')) paintStudent(canvas,s,'happy',0,canvas.dataset.try);
}

export const albumLabel=meta=>tr('Stamp book','人生集邮册')+' · '+collectedCount(meta)+' / '+stampCount;

function records(best) {
  if(!best) return '';
  return `<div class="j-personal"><b>${tr('Personal bests','个人纪录')}</b>
    <span>${tr('Accepted in one life','单局录用')} <strong>${best.wins}</strong></span>
    <span>${tr('Best streak','最长连中')} <strong>${best.streak}</strong></span>
    ${best.first?`<span>${tr('First yes','最快首中')} <strong>${tr('Month '+best.first,'第 '+best.first+' 月')}</strong></span>`:''}
  </div>`;
}

// Keep a next-life goal on the last page, even after the whole collection
// is full. The target is a suggestion, never a hidden requirement to win.
export function nextLifeGoal(meta) {
  const owned=meta.paperStamps||[];
  if(!owned.length) return '';
  const goal=stampIds.find(id=>!owned.includes(id));
  const n=meta.paperBests?.wins;
  const text=goal?tr('Next life · '+local(cards[goal].name),'下局冲「'+local(cards[goal].name)+'」'):
    n?tr(`Next life · Aim for ${n+1} acceptances`,`下局挑战 · 主导录用 ${n+1} 篇`):tr('Complete collection','全套集齐');
  return `<button type="button" class="j-next-life" data-action="journey-album" data-id="${goal||''}" aria-haspopup="dialog">
    ${image(goal||'award')}<span>${esc(text)}</span><b>${owned.length}/${stampIds.length} ›</b>
  </button>`;
}

// One reachable stamp, never a guess about acceptance odds. The collection
// spans lives, but attempt numbers, streaks and venue counts belong to this one.
function nearbyStamp(s,meta,papers,scene) {
  if(!s?.journey || s.phase==='ending' || sealedPaper(s)) return;
  const opened=lastDecisions(s);
  // The reader nudges once. Keep the route in the album until the next
  // decision, so checking the collection later still explains the mark.
  const recent=scene || opened.length?opened:papers.slice(-1);
  if(!recent.length) return;
  const owned=new Set([...(meta.paperStamps||[]),...stampsFor(s,papers)]);
  const lost=d=>d.file.outcome.endsWith('Reject');
  const wins=papers.filter(d=>!lost(d));
  const pick=(id,en,zh,count='')=>({id,line:tr(en,zh),count});
  const retry=recent.filter(d=>lost(d) && underway(d.project))
    .sort((a,b)=>b.attempt-a.attempt)[0];
  if(retry) {
    const {project,attempt,file}=retry;
    const num=folio(manuscriptNo(s,project));
    const sent=waiting(project);
    if(attempt>=2 && !owned.has('tenacious')) {
      if(sent) return pick('tenacious',`#${num} is back in review. A yes earns it.`,`稿件 ${num} 又在审了，录用就拿下。`);
      return pick('tenacious',`Get #${num} in on try ${attempt+1} or later.`,`稿件 ${num} 从第 ${attempt+1} 投起，中就拿下。`);
    }
    if(!owned.has('comeback')) {
      if(sent) return pick('comeback',`#${num} is back in review. A yes earns it.`,`稿件 ${num} 已重投，录用就翻盘。`);
      if(scene?.kind==='revise' && scene.info?.id===project.id)
        return pick('comeback','Revise this one. Get it in.','这篇改到录用，拒信就是前传。');
      if(scene?.kind==='prelimPrep' && scene.key==='rejected')
        return pick('comeback','Use the panel’s notes to get it in.','听完预考意见，把这篇改到录用。');
      return pick('comeback',`Revise #${num} and land a yes.`,`重投稿件 ${num}，录用就翻盘。`);
    }
    if(project.kind==='side' && !owned.has('side'))
      return pick('side',`Get side project #${num} published.`,`把副项目 ${num} 投中就解锁。`);
    if(!sent && file.diamonds>=4 && !owned.has('gem'))
      return pick('gem',`Get #${num} accepted with five diamonds.`,`让稿件 ${num} 带着五钻被录用。`);
  }
  if(wins.length===2) {
    if(papers.length===2 && !owned.has('sweep'))
      return pick('sweep','One more yes before a rejection.','下一封也中，就能在首拒前连中三篇。','2/3');
    if(!owned.has('trio')) return pick('trio','One more acceptance.','再中一篇就齐了。','2/3');
  }
  if(wins.length===4 && !owned.has('volume'))
    return pick('volume','One more yes fills the box.','再中一篇就能装箱。','4/5');
  if(wins.length===1 && wins[0].file.venueId && recent.some(d=>!lost(d)) && !owned.has('tour'))
    return pick('tour','Get a yes at another venue.','换个会或期刊，再中一篇。','1/2');
}

// The receipt opens newly earned stamps. The hint opens its own target.
function nudge(s,meta,scene) {
  const p=lastSpan(s);
  if(!p?.accepted && !p?.rejected) return '';
  const next=nearbyStamp(s,meta,revealedPapers(s),scene);
  if(!next) return '';
  const {id,line,count}=next;
  return `<button type="button" class="j-stamp-near" data-stamp="${id}" data-action="journey-album" data-id="${id}"
      aria-haspopup="dialog" title="${albumTitle()}">
    ${image(id)}<span><b>${esc(local(cards[id].name))}${count?' '+count:''}</b><span> · ${esc(line)}</span></span>
    <b aria-hidden="true">›</b></button>`;
}

export function album(s,meta,fresh=[],selected,group='paper',newLife=[]) {
  if(!Object.hasOwn(stampGroups,group)) group='paper';
  const tabs=categories(meta,group,newLife,fresh);
  if(group!=='paper') return lifeShelf(s,meta,group,selected,newLife,tabs);
  const owned=new Set(meta.paperStamps);
  const papers=revealedPapers(s);
  const near=nearbyStamp(s,meta,papers);
  const wins=papers.filter(d=>!d.file.outcome.endsWith('Reject')).length;
  const id=stampIds.includes(selected)?selected:fresh[0]||near?.id||stampIds.find(k=>!owned.has(k))||stampIds[0];
  const active=cards[id];
  const count=owned.size;
  const grid=stampIds.map(key=>{
    const stamp=cards[key],collected=owned.has(key);
    const nearby=near?.id===key;
    const tag=nearby?near.count||tr('Next','下一枚'):fresh.includes(key)?tr('New','新'):'';
    const title=local(stamp.name)+' · '+(collected?tr('Collected','已获得'):tr('Locked','待收集'))+(nearby?' · '+tag:'');
    return `<button type="button" data-action="journey-stamp" data-id="${key}" aria-label="${esc(title)}"
      class="${collected?'inked':'uninked'}${nearby?' j-nearby':''}" aria-pressed="${key===id}">
      ${image(key)}<span>${esc(local(stamp.name))}</span>${tag?'<i>'+tag+'</i>':''}</button>`;
  }).join('');
  return `<div class="j-album">${tabs}
    <div class="j-collection-line"><strong>${tr('All lives','历届收藏')} · ${count} / ${stampIds.length}</strong>
      <span>${tr(`This life · ${wins} / ${papers.length} accepted`,`本局 ${papers.length} 投 ${wins} 中`)}</span></div>
    <div class="j-stamp-info" role="status">${image(id)}
      <div><strong>${owned.has(id)?'✓ ':''}${esc(local(active.name))}</strong>
        <span>${esc(local(active.rule))}</span>
        ${near?.id===id?`<small class="j-stamp-route">${tr('This run','本局')} ${near.count} · ${esc(near.line)}</small>`:''}</div></div>
    ${sealButton(meta,id)}<div class="j-stamp-grid">${grid}</div>
    ${records(meta.paperBests)}
    ${closet(meta,count)}
    <div class="j-coupons"><strong>${tr('First order free in every new life','新人生福利 · 以下每种首单免单')}</strong>
      ${Object.entries(coupons).map(([k,n])=>`<span class="${count>=n?'earned':''}">${count>=n?'✓ ':''}${tr(n+' stamps',n+' 枚')} · ${esc(local(gifts[k]))}</span>`).join('')}
    </div>
    ${papers.length?`<h3>${tr('Decision letters','这一局的来信')}</h3>`+papers.reverse().map(({project,attempt,file})=>
      `<details class="j-paper-strip"><summary><b>${esc(file.venue)}</b> · ${esc(t(file.outcome))}</summary>
        <p>${esc(paperTitle(project.title))}</p><small>${esc(shortLabel(file.decided??file.month,s))} · ${tr('Try '+attempt,'第 '+attempt+' 投')}</small></details>`).join(''):''}
  </div>`;
}

// A target on the *outside* of the envelope. Only the public submission,
// the attempt number and stamps already in the album may affect this copy.
export function stampTarget(scene,meta,s) {
  if(!['paper','submit'].includes(scene.kind)) return nudge(s,meta,scene);
  const opened=scene.kind==='paper';
  const attempt=opened?scene.info[0].attempt:scene.info.submissionHistory.length+1;
  const project=opened?scene.info[0].project:scene.info;
  const papers=revealedPapers(s);
  const wins=papers.filter(d=>!d.file.outcome.endsWith('Reject')).length;
  const options=[...(wins===2 && papers.length===2?['sweep']:[]),...(attempt>=3?['tenacious']:[]),
    ...(wins===4?['volume']:wins===2?['trio']:[]),attempt>1?'comeback':'clean',
    ...(project.kind==='side'?['side']:[]),'accept'];
  const id=options.find(k=>!meta.paperStamps?.includes(k));
  if(!id) return '';
  const goal=local(cards[id].name);
  const target=tr(`If accepted · “${goal}”`,`这一投要是中了，能集到「${goal}」`);
  return `<button type="button" class="j-stamp-target" data-action="journey-album" data-id="${id}" aria-haspopup="dialog">
    ${image(id)}<span>${esc(target)}</span><b aria-hidden="true">›</b></button>`;
}

export function celebrateStamps(root,ids) {
  const picture=root.querySelector('.j-picture');
  if(!ids?.length || !picture || picture.closest('.j-still') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const group=document.createElement('span');
  group.className='j-new-post';
  group.setAttribute('aria-hidden','true');
  group.innerHTML=ids.slice(0,4).map((id,i)=>
    `<span style="--post-i:${i}">${image(id)}<b>${esc(stampDesign(id).title)}</b></span>`).join('');
  picture.append(group);
  group.addEventListener('animationend',e=>{if(e.target===group) group.remove();});
}

export function sealButton(meta,id) {
  const owns=meta.lifeStamps?.includes(id) || meta.paperStamps?.includes(id);
  if(!owns) return '';
  const pinned=meta.yearSeal===id;
  return `<button type="button" class="j-pin-seal" data-action="journey-seal" data-id="${id}" aria-pressed="${pinned}">
    ${pinned?tr('✓ On my yearbook · remove','✓ 已盖在年鉴上 · 取消'):tr('Stamp my yearbook & PDF','盖在年鉴和 PDF 上')}</button>`;
}

function categories(meta,group,newLife,fresh) {
  const owned=new Set([...(meta.paperStamps||[]),...(meta.lifeStamps||[])]);
  const recent=new Set([...fresh,...newLife]);
  return `<nav class="j-stamp-tabs" aria-label="${tr('Stamp categories','邮票分类')}">
    ${Object.entries(stampGroups).map(([id,name])=>{
      const list=groupIds(id),n=list.filter(key=>owned.has(key)).length;
      const dot=list.some(key=>recent.has(key) && owned.has(key));
      return `<button type="button" data-action="journey-stamp-group" data-id="${id}" aria-pressed="${group===id}">
        <b>${local(name)}</b> <span>${n}/${list.length}</span>${dot?'<i>✦</i>':''}</button>`;
    }).join('')}
  </nav>`;
}

function lifeShelf(s,meta,group,selected,fresh,tabs) {
  const list=groupIds(group),owned=new Set(meta.lifeStamps),current=new Set(lifeStampsFor(s));
  const hidden=key=>!!lifeCards[key].hint && !owned.has(key);
  const recent=key=>fresh.includes(key) && owned.has(key);
  const id=list.includes(selected)?selected:list.find(recent)||list.find(k=>!owned.has(k))||list[0];
  const active=lifeCards[id],secret=hidden(id);
  const count=list.filter(k=>owned.has(k)).length,runCount=list.filter(k=>current.has(k)).length;
  const grid=list.map((key,i)=>{
    const mystery=hidden(key),collected=owned.has(key);
    const tag=recent(key)?tr('New','新'):key===meta.yearSeal?'★':current.has(key)?'✓':'';
    const name=stampDesign(key,mystery).title;
    const label=mystery?tr('Hidden stamp '+(i+1)+' · show clue','隐藏章 '+(i+1)+' · 看线索'):
      name+' · '+(collected?tr('Collected','已获得'):tr('Locked','待收集'));
    return `<button type="button" data-action="journey-stamp" data-id="${key}" aria-label="${esc(label)}"
      class="${collected?'inked':'uninked'}${mystery?' mystery':''}" aria-pressed="${key===id}">
      ${image(key,mystery)}<span>${esc(name)}</span>${tag?'<i>'+tag+'</i>':''}</button>`;
  }).join('');
  return `<div class="j-album">${tabs}
    <div class="j-collection-line"><strong>${tr('All lives','历届收藏')} · ${count} / ${list.length}</strong>
      <span>${sealedPaper(s)?'':tr('This life · '+runCount,'本局拿到 '+runCount+' 枚')}</span></div>
    <div class="j-stamp-info" role="status">${image(id,secret)}<div>
      <strong>${secret?tr('??? · Clue','??? · 解锁线索'):(owned.has(id)?'✓ ':'')+esc(local(active.name))}</strong>
      <span>${esc(local(secret?active.hint:active.rule))}</span>
    </div></div>
    ${sealButton(meta,id)}<div class="j-stamp-grid">${grid}</div>
    <p class="j-seal-tip">${tr('Tap ??? for a clue. Pick a stamp you own for your yearbook.','点 ??? 看线索。收集到的章可以盖在年鉴上。')}</p>
  </div>`;
}

export function foundStamps(ids) {
  const keys=(ids||[]).filter(id=>lifeIds.includes(id));
  if(!keys.length) return '';
  const id=keys.find(k=>lifeCards[k].hint)||keys[0];
  const rest=keys.length>1?' +'+(keys.length-1):'';
  return `<button type="button" data-action="journey-album" data-id="${id}" class="j-earned-life" aria-haspopup="dialog">
    ${image(id)}<span>${tr('New stamp','新邮票')} · <b>${esc(stampDesign(id).title)}${rest}</b></span> ›</button>`;
}

export function chosenSeal(meta) {
  const id=meta.yearSeal;
  if(!id || !(meta.paperStamps?.includes(id) || meta.lifeStamps?.includes(id))) return '';
  const label=tr('My yearbook stamp','我的年鉴章')+' · '+stampDesign(id).title;
  return `<button type="button" data-action="journey-album" data-id="${id}" class="j-seal-held"
    aria-label="${esc(label)}" title="${esc(label)}" aria-haspopup="dialog">${image(id)}</button>`;
}
