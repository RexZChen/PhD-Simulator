import { tr, local, paperTitle } from './reader-text.js';
import { esc } from './helpers.js';
import { folio, manuscriptNo, waiting } from '../data/manuscripts.js';
import { directions, followAxis, followHand, openPlan, sourceOf } from '../data/future-work.js';
import { finding, looseEnd } from '../data/loose-ends.js';
import { pitchCards } from '../data/topic-cards.js';
import { nextIdea, quickTest, punchline } from './coffee-break.js';
import { drawing } from './pitch-art.js';

export const numberOf=(s,p)=>'#'+folio(manuscriptNo(s,p));
export const cardName=(topic,words,i)=>local(pitchCards(topic,words)[i].name);
export const fileName=(s,p)=>p.pitch?pitchCards(p.topic,p.pitch).map(card=>local(card.name)).join(' · '):paperTitle(p.title);
export const labelOf=(s,id)=>numberOf(s,sourceOf(s,id));
export const focusName=(s,words,i,lang)=>{
  const pair=pitchCards(s.player.profile.topic,words)[i].name;
  return lang==null?local(pair):pair[lang];
};
export const testLabel=(s,words,i)=>{
  const name=focusName(s,words,i);
  return [tr('Try '+name,'换成'+name),tr('Test '+name,'改测'+name),tr('Use '+name,'改用'+name)][i];
};
export function planQuestion(s,words) {
  const [a,b,c]=pitchCards(s.player.profile.topic,words);
  const title=local(a.name),method=local(c.name);
  return tr(`Test ${title.toLowerCase()} ${b.when.toLowerCase()} using ${method.toLowerCase()}`,
    `用${method}，看${b.context}${title}的表现`);
}

const fileState=p=>p.status==='Accepted'?tr('Accepted','已录用'):p.status==='Abandoned'?tr('Shelved','已封存'):
  waiting(p)?tr('In review','在审'):p.status==='Rejected'?tr('Rejected','被拒'):tr('Draft','初稿');
export const threadBtn=(op,html,attrs='')=>`<button type="button" data-action="research" data-op="${op}" ${attrs}>${html}</button>`;
export const threadIcon=`<svg aria-hidden="true" viewBox="0 0 42 36" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M5 10v11q0 7 8 7h15M5 12q0 6 8 6h1q6 0 6-7t7-7h4" />
  <path d="m26 23 5 5-5 5"/><rect x="1" y="2" width="8" height="8" rx="2" fill="#9ce7d7"/>
  <rect x="32" y="1" width="8" height="7" rx="2"/><rect x="33" y="24" width="8" height="8" rx="2" fill="#ffce81" stroke="#ffce81"/>
</svg>`;
export function researchFrame(turn,kind,label,body,quiet) {
  return `<div class="modal pitch-scrim thread-scrim${quiet?' pitch-still':''}">
    <section class="pitch-board thread-board" role="dialog" aria-modal="true" aria-labelledby="thread-title" data-turn="${esc(turn)}" data-research="${kind}">
      <header class="pitch-head"><b><i aria-hidden="true"></i>${label}</b>
        ${threadBtn('close','×',`data-mode="close" aria-label="${tr('Back without changes','返回，不保存改动')}"`)}</header>
      <div class="thread-pad">${body}</div>
    </section>
  </div>`;
}

export function inviteFollow(s,turn) {
  const idea=nextIdea(s);
  if(!idea) return '';
  const {automatic,words,axis,promised,from}=idea;
  const n=labelOf(s,from);
  const title=automatic?quickTest(s,words,axis):tr('Follow up on '+n,'接着做 '+n);
  const mark=promised?tr('As promised','开题约定'):tr('From','接着');
  const line=automatic?mark+' '+n+' · '+tr('Tap to swap','点我换题'):tr('Three ideas','三个点子');
  return threadBtn('follow',threadIcon+`<span><b>${esc(title)}</b><small>${esc(line)}</small></span><i>↻</i>`,
    `class="thread-invite" data-turn="${esc(turn)}" aria-haspopup="dialog"`);
}

// A filed title can coexist with a half-edited one. Always use the matching
// source, so closing the editor doesn't silently reassign an old project.
export function motivation(s,from,words) {
  if(!from) return '';
  const p=sourceOf(s,from),axis=followAxis(s,p,words);
  if(axis<0) return tr('Two cards must stay the same to keep the link. This will start a separate study.',
    '和原稿保留两个相同的词才算接着做。按现在的题目，会另起一篇。');
  const promise=openPlan(s);
  const prefix=promise?.from===from && promise.words===words?tr('As proposed','开题约定'):tr('From','接着');
  return prefix+' '+numberOf(s,p)+' · '+testLabel(s,words,axis);
}

export function researchNote(s,p) {
  if(!p.pitch) return '';
  const prior=p.fromPaper && sourceOf(s,p.fromPaper);
  const axis=prior && followAxis(s,prior,p.pitch.slice(0,3));
  const motive=prior?numberOf(s,prior)+' → '+numberOf(s,p)+' · '+local(looseEnd(prior,axis))+' '+testLabel(s,p.pitch,axis):'';
  const figure=p.submissionHistory?.length?tr('Fig. 2 · ','图二 · ')+local(finding(s,p)):'';
  return [motive,figure].filter(Boolean).map(line=>'<p class="thread-note">'+esc(line)+'</p>').join('');
}

export function pageOfPapers(s,ids,page,op,title) {
  const size=4,max=Math.ceil(ids.length/size);
  const rows=ids.slice(page*size,(page+1)*size).map(id=>{
    const p=sourceOf(s,id);
    return threadBtn(op,`<b>${numberOf(s,p)}</b><span>${esc(fileName(s,p))}<small>${fileState(p)}</small></span>`,`data-id="${esc(id)}"`);
  }).join('');
  const nav=max<=1?'':`<div class="thread-pages">
    ${threadBtn('page','‹',`data-id="${(page+max-1)%max}" aria-label="${tr('Previous','上一页')}"`)}
    <b>${page+1} / ${max}</b>
    ${threadBtn('page','›',`data-id="${(page+1)%max}" aria-label="${tr('Next','下一页')}"`)}
  </div>`;
  return `<h2 id="thread-title" tabindex="-1">${title}</h2><div class="slide-options">${rows}</div>
    <div class="thread-row">${threadBtn('back','‹ '+tr('Back','返回'))}${nav}</div>`;
}

export function easyChoice(s,op,{words,axis,promised},active=false) {
  const mark=promised?`<em>${tr('Promised','开题约定')}</em>`:'';
  return threadBtn(op,`<span class="thread-pic">${drawing(s.player.profile.topic,axis,Number(words[axis]))}</span>
    <span class="thread-q"><b>${esc(quickTest(s,words,axis))} ${mark}</b><small>${esc(punchline(s,words,axis))}</small></span>
    <i aria-hidden="true">${active?'✓':'›'}</i>`,
    `data-id="${axis}" data-axis="${axis}" data-slot="${axis}"${promised || active?' class="thread-promise"':''}`);
}

export function followBoard(s,{turn,from,round,page},quiet) {
  const p=sourceOf(s,from),items=directions(s),n=numberOf(s,p);
  const label=tr('Next paper','下一篇写什么？');
  if(page!=null) return researchFrame(turn,'follow',label,pageOfPapers(s,items.map(q=>q.id).reverse(),page,'source',
    tr('Which paper do we dig up?','翻哪篇旧账？')),quiet);
  const fig=p.pitch && p.submissionHistory.length?local(finding(s,p)):fileName(s,p);
  const quote=p.status==='Rejected' || p.status==='Abandoned'?tr('Recycle the rejection?','拒信也能榨出新选题。'):
    p.status==='Accepted'?tr('“Future Work” is due.','“未来工作”到期了。'):
    tr('One more paper before lunch?','饭前还能再水一篇吗？');
  const hand=followHand(s,p,round);
  const change=threadBtn('deal','↻ '+tr('Shuffle','换一组')+' · '+(round+1)+'/3');
  return researchFrame(turn,'follow',label,`
    <h2 tabindex="-1" id="thread-title">${quote}</h2>
    <div class="easy-origin"><b>${n}</b><span>${esc(fig)}</span></div>
    <div class="thread-hands">${hand.map(o=>easyChoice(s,'take',o)).join('')}</div>
    <div class="thread-row">${items.length>1?threadBtn('sources',tr('Use another paper','换篇旧稿')+' ›'):'<span></span>'}${change}</div>`,quiet);
}
