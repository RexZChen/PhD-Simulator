import { lastGoodbye,labNote } from './buddy-post.js';
import { speaker } from './soundtrack.js';
import { tr } from './reader-text.js';
import { esc } from './helpers.js';
import { previousDraft } from '../data/story.js';
import { forkIndex } from './rewind.js';
import { distinctionShelf } from './distinctions.js';
import { nextLifeGoal,chosenSeal,albumLabel } from './album.js';
import { bookPages } from './yearbook-copy.js';
import { fileTitle } from './references.js';

const paths={
  left:'M20 12H4m7-7-7 7 7 7',
  right:'M4 12h16m-7-7 7 7-7 7',
  skip:'M6 4l8 8-8 8M18 5v14',
  menu:'M4 12h.2M12 12h.2M20 12h.2',
  pen:'M4 15 15 4l5 5L9 20H4zM13 6l5 5',
  reload:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  book:'M12 6v14C9 18 5 18 2 19V5q5-2 10 1 4-3 10-1v14q-5-2-10 1',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  cap:'M1 8l11-5 11 5-11 5zM5 10v6q7 6 14 0v-6M22 9v8',
  talk:'M7 17h-4V4h18v13h-9l-5 4zm0-9h9m-9 4h6',
  question:'M7 8a5 5 0 1 1 7 4q-2 1-2 3m0 4h.1',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  paper:'M5 3h10l4 4v14H5zM14 3v5h5m-10 5h6m-6 4h5',
  cash:'M3 5h18v14H3zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 9v1m12 4v1',
  together:'M3 20v-1a6 6 0 0 1 12 0v1M6 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 4a3 3 0 1 1 0 6m1 4q5 1 4 6',
  cite:'M4 20v-6m7 6V9m7 11V4',
  cross:'M5 5l14 14m0-14L5 19',
  cancel:'M3 6h18v15H3zm5-3v6m8-6v6M9 12l6 6m0-6-6 6',
  bolt:'M14 2 4 14h6L9 22l11-13h-7z',
  cup:'M4 8h13v6q0 6-6 6h-1q-6 0-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2',
  moon:'M19 17A9 9 0 0 1 9 3a9 9 0 1 0 10 14M17 4v6m-3-3h6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6 18l4-8 8-4-4 8z',
  ticket:'M3 5h18v4a3 3 0 1 0 0 6v4H3v-4a3 3 0 1 0 0-6zM14 8v1m0 3v1m0 3h.1',
  heart:'M12 21 4 13C-3 5 7-1 12 7c5-8 15-2 8 6z',
  key:'M14 4a5 5 0 1 1-2 8l-8 8v-4h3v-3h2l2-2a5 5 0 0 1 3-7',
  rewind:'M2 12l9-8v16zM12 12l9-8v16z',
};
const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='menu'?4:2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const button=(id,k,label,show=true,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${id}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(k)}${show?`<span>${esc(label)}</span>`:''}</button>`;
const turn=(index,k,label,show,cls,attrs='')=>button('journey-turn',k,label,show,cls,`data-id="${index}" ${attrs}`);

function stats(card) {
  return `<dl class="b-stats">${card.stats.map(([i,value,label])=>
    `<div><dt>${esc(label)}</dt><dd>${icon(i)}${esc(value)}</dd></div>`).join('')}</dl>`;
}
function timeline(card) {
  return `<ol class="b-dates">${card.rows.map(({date,icon:i,text})=>
    `<li>${icon(i)}<div><small>${esc(date)}</small>${esc(text)}</div></li>`).join('')}</ol>`;
}

function contents(card,meta) {
  const {kind,big,label,title,body,caption,choices,echo}=card;
  const pic=kind==='timeline'?timeline(card):
    `<div class="b-art"><canvas aria-hidden="true" width="360" height="180" data-plate="${kind}"></canvas>
      ${kind==='cover'?chosenSeal(meta):''}${kind==='atlas'?'<span hidden aria-hidden="true" class="b-flight"><b></b><span></span></span>':''}</div>`;
  const counts=big==null?'':`<strong class="b-number">${big}</strong> `;
  const summary=caption?`<p class="b-caption"><b>${esc(caption)}</b> <span>✦</span> ${tr(choices+' decisions',choices+' 次选择')}</p>`:'';
  return `${pic}<div class="b-type">
    <p class="b-label">${esc(label)}</p>
    <h1 id="j-title" tabindex="-1">${counts}${esc(title)}</h1>
    ${body?`<p class="b-story">${esc(body)}</p>`:''}
    ${summary}
    ${card.stats?stats(card):''}
    ${echo?`<p class="b-echo">${esc(echo)}</p>`:''}
    ${kind==='final'?nextLifeGoal(meta):''}
    ${kind==='life'?button('journey-album','book',albumLabel(meta),true,'b-stamps'):''}
  </div>`;
}

export function yearbook(s,ui,meta,alert,sheet) {
  const pages=bookPages(s);
  const at=Math.min(pages.length-1,Math.max(0,ui.yearPage||0));
  const card=pages[at],last=at===pages.length-1;
  const count=i=>String(i).padStart(2,'0');
  const label=tr('Yearbook','非正式成绩单');
  const back=turn(at-1,'left',tr('Previous','上一页'),false,'b-prev',at?'':'disabled');
  const skip=turn(pages.length-1,'skip',tr('Skip to the end','跳至末页'),false,'b-skip');
  const menu=button('journey-menu','menu',tr('Menu','菜单'),false);
  const same=previousDraft(s);
  const journal=button('journey-journal','book',tr('My story','回看记录'));
  const replay=same?button('journey-replay','reload',tr('Same life','用同一个人重开')):'';
  const save=button('keep-yearbook','save',tr('Save print','存海报'));
  const pdfLabel=tr('Download full yearbook as PDF','下载整本年鉴 PDF');
  const pdf=`<button type="button" class="b-pdf" data-action="keep-pdf" title="${pdfLabel}" aria-label="${pdfLabel}">
    ${icon('save')}<b>PDF</b></button>`;
  const file=card.kind==='atlas'?button('journey-atlas','globe',tr('See places','看足迹'),true,'b-letter'):
    card.kind==='market'?button('journey-letters','mail',fileTitle(),true,'b-letter'):'';
  const fork=s.journey?.pages[forkIndex(s)];
  const again=({'submit':tr('Revisit submission','重选投稿去处'),exam:tr('Revisit the exam','回到考场'),
    audit:tr('Change the plan','重排计划'),term:tr('Revisit that term','回到那学期'),
    route:tr('Change my list','重选学校'),statement:tr('Revise my statement','重写陈述'),writer:tr('Ask someone else','换个推荐人')})[fork?.kind]||tr('Go back','回到这次选择');
  const retry=at===0 && fork && ['master','abd','fail','no_offer'].includes(s.ending.id)?
    button('journey-rewind','rewind',again,true,'b-letter'):'';
  const action=!last?file+retry+turn(at+1,'right',at?tr('Next','继续'):tr('Open my yearbook','翻开我的年鉴'),true,'b-next','data-default="1"'):
    (fork?button('journey-rewind','rewind',tr('Back to that choice','回到那一刻'),true,'b-next','data-default="1"'):'')+
      button('journey-new','right',tr('New life','再抽一份人生'),true,'b-new');
  return `<main class="reader j-yearbook ${meta.settings.quiet?'j-still':''}" data-sheet="${card.kind}" aria-labelledby="j-title">
    <div class="b-stage" data-year-page="${at}" data-pages="${pages.length}">
      <div class="b-track" aria-hidden="true">${pages.map((_,n)=>`<i class="${n===at?'here':n<at?'read':''}"></i>`).join('')}</div>
      <header class="b-head">
        ${back}<b>${label}</b><small>${count(at+1)} / ${count(pages.length)}</small>${last?'':skip}${speaker(meta.settings.sound)}${menu}
      </header>
      <article class="j-copy b-card" data-scene="end" data-key="end" aria-live="polite" aria-atomic="true">
        ${contents(card,meta)}
        ${card.kind==='life'?labNote(s,lastGoodbye(s)):''}
        ${card.kind==='life'?distinctionShelf(s,{yearbook:true}):''}
      </article>
      <footer class="j-choices b-actions">
        ${alert}
        <div class="b-primary">${action}</div>
        <div class="b-tools">${journal}${save}${pdf}${replay}</div>
        <div class="b-pdf-notice" role="status"></div>
      </footer>
    </div>
    ${sheet}
  </main>`;
}
