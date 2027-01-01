import { tr, local, paperTitle } from './reader-text.js';
import { esc } from './helpers.js';
import { axes, nextStudy, proposalSlide, sourceOf } from '../data/future-work.js';
import { finding } from '../data/loose-ends.js';
import { quickTest } from './coffee-break.js';
import { canPresent, caseFor, onSlide } from '../data/thesis-story.js';
import { comparedFinding, conclusionLabels, committeeNote, lastLine, linkLine, promiseStatus, researchQuestion, stripOf } from './thesis-copy.js';
import { fileName, labelOf, numberOf, researchFrame, threadBtn, threadIcon, easyChoice, pageOfPapers } from './future-work.js';

const gateLabel=key=>key==='proposal'?tr('Qual · Slide 1','开题 · 第一页'):tr('Defense · Slide 1','答辩 · 第一页');
const accepted=(slide,p)=>slide.pending.includes(p.id)?tr('In review','在审'):tr('Accepted','录用');
const roles=key=>key==='proposal'?[tr('Question','起点'),tr('Test','验证'),tr('Gap','缺口')]:
  [tr('Start','起点'),tr('Turn','转折'),tr('Evidence','证据')];

export function slideInvite(s,scene) {
  if(scene.kind!=='exam' || !canPresent(s,scene.key)) return '';
  const draft=s.journey.slide,plan=proposalSlide(s),qual=scene.key==='proposal';
  const heading=draft?qual?quickTest(s,draft.plan,draft.lens):conclusionLabels(s,draft)[draft.lens]:
    qual?tr('Connect my papers','一键串起论文'):tr('Connect the dots','帮我串个故事');
  const help=draft?stripOf(s,draft)+' · '+tr('Tap to change','点我换讲法'):!qual && plan?
    tr('At my qual · ','开题约定 · ')+quickTest(s,plan.plan,plan.lens):
    tr('Your PI even picked the font.','导师连字号都给你定好了。');
  return threadBtn('outline',threadIcon+`<span><b>${esc(heading)}</b><small>${esc(help)}</small></span><i>›</i>`,
    `class="thread-invite slide-invite" aria-haspopup="dialog" data-turn="${esc(scene.token)}"`);
}

function caseStudy(s,slide,p,slot,selected,previous) {
  const fig=comparedFinding(s,previous,p);
  const pending=slide.pending.includes(p.id);
  const title=paperTitle(p.title);
  const label=roles(slide.key)[slot];
  const no=numberOf(s,p);
  return threadBtn('slot',`<span class="slide-role"><b>${no}</b>${label}</span>
    <span class="slide-piece"><b>${esc(fileName(s,p))}</b>${fig?'<small>'+esc(fig)+'</small>':''}</span>
    <span class="slide-status${pending?' slide-review':''}">${accepted(slide,p)}<i aria-hidden="true">⇄</i></span>`,
    `class="slide-card" data-id="${slot}" aria-expanded="${slot===selected}" aria-label="${esc(label+' '+no+' '+title+' · '+accepted(slide,p)+' · '+tr('Swap paper','换一篇'))}"`);
}

function endings(s,slide) {
  const {answer,contrast,prior}=caseFor(s,slide);
  const [a,b,c]=slide.ids.map(id=>labelOf(s,id));
  const jokes=[
    tr('Three papers. One takeaway.','三篇讲完，记住一句就赚了。'),
    contrast?tr(numberOf(s,contrast[0])+' disagrees with '+numberOf(s,contrast[1])+'.',numberOf(s,contrast[0])+' 跟 '+numberOf(s,contrast[1])+' 打起来了。'):
      tr('Show what I haven’t tested.','老实交代还有哪些没测过。'),
    answer?tr(numberOf(s,answer)+' actually got done.',numberOf(s,answer)+' 居然真做了。'):
      prior?tr('Yes, they saved the old slides.','委员真的留着旧 PPT。'):a+' → '+b+' → '+c,
  ];
  return conclusionLabels(s,slide).map((name,i)=>threadBtn('angle',
    `<span class="thread-pic" aria-hidden="true">${['≈','≠','↪︎'][i]}</span>
    <span class="thread-q"><b>${name}</b><small>${jokes[i]}</small></span><i>${i===slide.lens?'✓':'›'}</i>`,
    `data-id="${i}" data-slot="${i}" data-axis="${i}"${i===slide.lens?' class="thread-promise"':''}`)).join('');
}

function extraStudies(s,slide) {
  const rest=slide.pool.filter(id=>!slide.ids.includes(id));
  const chapters=slide.key==='defense' && s.milestones.defendedWith?.chapters;
  if(!rest.length && !chapters) return '';
  return `<details class="slide-backup">
    <summary>${tr('Backup slides','备用页')} · ${rest.map(id=>labelOf(s,id)).join(' · ')}</summary>
    ${rest.map(id=>{
      const p=sourceOf(s,id);
      return `<p>${numberOf(s,p)} · ${accepted(slide,p)} · ${esc(paperTitle(p.title))}</p>`;
    }).join('')}
    ${chapters?`<p>${tr('Appendix chapters · ','附录章节 · ')}${chapters}</p>`:''}
  </details>`;
}

function arrange(s,slide,turn,quiet) {
  const papers=onSlide(s,slide);
  const stack=papers.map((p,i)=>
    (i?`<p class="slide-link"><span>↓</span>${esc(linkLine(s,papers[i-1],p))}</p>`:'')+
    caseStudy(s,slide,p,i,null,papers[i-1])).join('');
  return researchFrame(turn,slide.key,gateLabel(slide.key),`
    <h2 tabindex="-1" id="thread-title">${tr('Tap a paper to swap it','点一下，换篇论文')}</h2>
    <article class="slide-paper">
      <h3>${esc(researchQuestion(s,slide))}</h3>
      ${stack}
    </article>
    <p class="slide-mentor">${esc(committeeNote(s,slide))}</p>
    <div class="thread-row">${threadBtn('sort','↻ '+tr('Auto arrange','帮我排'))}
      ${threadBtn('order',tr('Use this order','就按这顺序')+' ›','class="thread-return"')}
    </div>`,quiet);
}

export function slideBoard(s,{turn,slide,round,slot,page,editing},quiet) {
  const qual=slide.key==='proposal',label=gateLabel(slide.key);
  if(slot!=null) return researchFrame(turn,slide.key,label,pageOfPapers(s,slide.pool,page,'paper',
    tr('Swap out ','替换 ')+labelOf(s,slide.ids[slot])),quiet);
  if(editing) return arrange(s,slide,turn,quiet);
  const line=qual?tr('“Okay. What’s next?”','“说吧，下篇打算干嘛？”'):
    tr('“What did we learn?”','“读这么多年，发现了啥？”');
  const plan=proposalSlide(s);
  const prompt=qual?tr('“Future Work” in ','接着做 ')+labelOf(s,slide.ids[2]):
    plan?tr('My promise · ','开题承诺 · ')+quickTest(s,plan.plan,plan.lens):tr('Three papers, one sentence.','三篇论文，压成一句。');
  const hand=qual?axes.map(axis=>easyChoice(s,'angle',{
    words:nextStudy(s,sourceOf(s,slide.ids[2]),axis,round),axis,
  },axis===slide.lens && slide.plan===nextStudy(s,sourceOf(s,slide.ids[2]),axis,round))).join(''):endings(s,slide);
  const extra=qual?threadBtn('deal','↻ '+tr('Shuffle','换一组')+' · '+(round+1)+'/3'):
    threadBtn('sort',tr('Best fit','帮我挑'));
  return researchFrame(turn,slide.key,label,`
    <h2 tabindex="-1" id="thread-title">${line}</h2>
    <div class="easy-origin"><span>${esc(prompt)}</span><b>${stripOf(s,slide)}</b></div>
    <div class="thread-hands">${hand}</div>
    <div class="thread-row">
      ${threadBtn('arrange',tr('Reorder papers','自己排三篇')+' ›')}${extra}
    </div>`,quiet);
}

export function recordedSlide(s,page) {
  if(!page.slide) return '';
  const slide=page.slide;
  const papers=onSlide(s,slide);
  const promise=promiseStatus(s,slide);
  return `<details class="j-fold slide-record">
    <summary>${gateLabel(page.key)} · ${stripOf(s,slide)}</summary>
    <p><b>${esc(researchQuestion(s,slide))}</b></p>
    ${promise?'<p>'+esc(promise)+'</p>':''}
    ${papers.map((p,i)=>`<p>${i?esc(linkLine(s,papers[i-1],p))+'<br>':''}
      ${numberOf(s,p)} · ${accepted(slide,p)} · ${esc(paperTitle(p.title))} ${esc(local(finding(s,p)))}</p>`).join('')}
    <blockquote>${esc(lastLine(s,slide))}</blockquote>${extraStudies(s,slide)}
  </details>`;
}
