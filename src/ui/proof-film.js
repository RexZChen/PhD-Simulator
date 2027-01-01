import { tr, local, paperTitle } from './reader-text.js';
import { esc } from './helpers.js';
import { openingLine,proofName,workTime,unsent,reportsOf,innerVoice,lowestIndex } from './proof-copy.js';
import { revealedPapers,lastDecisions } from '../data/album.js';
import { entryText } from '../engine/state.js';
import { paintDesk } from './proof-art.js';
import { play } from './sound.js';
import { outcome } from './decision-reveal.js';

const labels={
  proof:['Last edits','最后一遍改稿'],
  reviews:['Reviews posted','评审意见到了'],
  reply:['Author response','回复审稿人'],
  result:['Notification','最终通知'],
};
const replyCopy={
  experiments:[['“That experiment would take a month.”','“这个实验至少得做一个月。”'],
    ['“Thank you. We’ve added a comparison.”','“感谢建议。我们补做了一组对照。”']],
  weakest:[['“Did you read the appendix?”','“您真的看过附录吗？”'],
    ['“We apologize for burying this detail in the appendix.”','“抱歉，这处细节我们只写在了附录里。”']],
  careful:[['“We already answered this on page three.”','“这点我们在第三页就写了。”'],
    ['“Thank you. We should have made this clearer on page three.”','“感谢指出。第三页的表述确实不够清楚。”']],
  note:[['“We saw this coming.”','“这个问题我们早就想到了。”'],
    ['“Thank you for raising this important point.”','“感谢您提出这个重要的问题。”']],
};
export function paperButtons(p,i) {
  const kinds=p.kind==='review'?['reviews','reply']:p.kind==='proof'?['proof']:p.kind==='paper'?['result']:[];
  if(!kinds.length) return '';
  return '<div class="pf-replay">'+kinds.map(k=>`<button type="button" data-action="journey-paper-film" data-id="${i}" data-clip="${k}">▷ ${local(labels[k])}</button>`).join('')+'</div>';
}

function resultCut(s,letters) {
  if(!letters.length) return;
  const {project:p,attempt,file}=letters[0];
  const wins=letters.filter(x=>!x.file.outcome.endsWith('Reject')).length;
  const many=letters.length>1;
  const title=many?tr(letters.length+' decisions',letters.length+' 封决定信'):file.venue;
  const decision=many?tr(wins+' accepted · '+(letters.length-wins)+' rejected',wins+' 篇录用 · '+(letters.length-wins)+' 篇被拒'):outcome(file);
  const reaction=many?letters.map(x=>x.file.venue+' · '+outcome(x.file)).join(' / '):
    wins?attempt>1?tr('You forward this one to the people who got all the rejections.', '把录用信转给了陪你收过每一封拒信的人。'):
      tr('You dial home. “Still awake? I have good news.”','打电话回家。“睡了吗？有个好消息。”'):
    file.outcome==='Desk Reject'?tr('There aren’t even scores to be angry at.', '连个能生气的分数都没有。'):
    attempt>1?tr('The folder called “last try” gets a new subfolder.', '你在“最后再投一次”里面，新建了一个文件夹。'):
    tr('You type “It’s fine” in the lab chat. You haven’t hit send.', '你在组群敲了句“没事”。拇指停在发送键上。');
  return {kind:'result',p,n:attempt,title,month:file.decided,yes:wins>0,
    first:many?tr('Three deep breaths. Read them all.','深呼吸。一封一封看。'):
      unsent(s,p,attempt)||tr('I scroll past “We received many excellent submissions…”','跳过“本届收到了大量优秀投稿……”'),
    second:reaction,decision};
}

const editingNight={
  abstract:['“A quick polish.” You last saw daylight three saves ago.','“简单润色一下。”上次按保存时，外面天还亮着。'],
  figure:['The printer wakes up. So does the person asleep next to it.','打印机响了。趴在旁边睡觉的人也醒了。'],
  cuts:['Page 9 is blank except for the word “respectively.”','第九页只有三个字。“分别为”。'],
  revision:['You tile the rejection and the new draft side by side.','左半屏是拒信。右半屏是你写了三周的新稿。'],
  assumption:['The whiteboard runs out of space before the argument runs out of steps.','白板写满了。推导还差一半。'],
  notebook:['The install bar has said “a few seconds” since dinner.','晚饭前，进度条就说“还剩几秒”。'],
  outlier:['You sort by run number. There’s 17 again.','换了三种排序，第 17 次还是那么扎眼。'],
  coauthor:['Three cursors hover over the same verb.','三个光标围住了同一个动词。'],
  overlap:['You switch tabs twice to make sure that paper isn’t yours.','在两个标签页之间来回切了两次。那篇确实不是你写的。'],
  coldRead:['Your friend starts page four. You watch their eyebrows.','朋友翻到第四页。你盯着对方的眉毛。'],
};

export function clipFor(s,kind,page,live) {
  if(kind==='result') {
    if(page?.kind!=='paper') return;
    if(live) return resultCut(s,lastDecisions(s,page));
    const refs=[{id:page.ref,attempt:page.value},...(page.batch||[])];
    return resultCut(s,revealedPapers(s).filter(d=>refs.some(r=>r.id===d.project.id && r.attempt===d.attempt)));
  }
  const p=live?.project||s.projects.find(x=>x.id===page?.ref);
  if(!p) return;
  const n=live?.project?p.submissionHistory.length:page.value;
  const cut={p,n,kind,month:live?.project?s.month:page.month};
  if(kind==='proof' && page.kind==='proof') return {...cut,
    first:local(editingNight[page.key]||editingNight.abstract),
    second:entryText(s,s.history[page.note])};
  if(!live?.project && page.kind!=='review') return;
  const file=p.submissionHistory[n-1];
  if(kind==='reviews') {
    const reports=live?.project?reportsOf(p):file?.reviewers;
    if(!reports?.length) return;
    const i=lowestIndex(reports);
    return {...cut,title:file?.venue,scores:reports.map(r=>Number(r.score)),
      first:n>1?tr('Please don’t let it be the same reviewer.','千万别又是上次那个人。'):
        tr('I promise I’ll read the good ones first.', '我跟自己说好，这次先看夸我的。'),
      second:'R'+(i+1)+' · '+innerVoice(reports[i],i,n,p,s)};
  }
  if(kind==='reply') {
    if(page.replyEdits) return {...cut,title:file?.venue,first:openingLine(page.replyEdits-1),second:openingLine(page.replyEdits)};
    const pair=replyCopy[page.choice]||replyCopy.careful;
    return {...cut,title:file?.venue,first:local(pair[0]),second:local(pair[1])};
  }
}

const still=settings=>settings.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
function project(root,s,cut,settings,source,onDone) {
  const {p,n,kind,month,title,scores=[],yes,decision,first,second}=cut;
  const dialog=document.createElement('dialog');
  dialog.className='pf-film';
  dialog.dataset.paperFilm=kind;
  const heading=local(labels[kind]);
  dialog.setAttribute('aria-label',heading);
  const close=source?tr('Close','关闭'):tr('Skip','跳过');
  dialog.innerHTML=`<article>
    <header><span>${esc(proofName(s,p))} · ${workTime(s,p,month)} · ${tr('Try '+n,'第 '+n+' 投')}</span>
      <button type="button" class="pf-skip" autofocus>${close}  ▷</button></header>
    <h2>${esc(heading)}${title?' · '+esc(title):''}</h2>
    <p class="pf-file">${esc(paperTitle(p.title))}</p>
    <canvas width="240" height="144" aria-hidden="true"></canvas>
    <div class="pf-line"><i></i></div>
    <div class="pf-words" aria-live="polite">
      <small></small><p></p>
    </div>
    <button type="button" class="pf-hold">${tr('Pause','暂停')}</button>
  </article>`;
  const film=dialog.querySelector('canvas'),words=dialog.querySelector('.pf-words p');
  const label=dialog.querySelector('.pf-words small');
  const hold=dialog.querySelector('.pf-hold');
  const motion=!still(settings);
  const duration=kind==='result'?5400:kind==='reviews'?3700:4600;
  let elapsed=motion?0:duration,prior=performance.now(),paused=false,frame,secondHalf=false;
  const setLine=()=>{
    label.textContent=kind==='reply'?(secondHalf?tr('SENT','已发送'):tr('DELETED','删掉的那句')):
      kind==='result' && secondHalf?decision:kind==='reviews' && secondHalf?scores.join('   /   '):
      kind==='proof'?(secondHalf?tr('Saved','已保存'):tr('Editing','正在编辑')):'OpenRegret';
    words.textContent=secondHalf?second:first;
  };
  function dismiss() {
    cancelAnimationFrame(frame);
    if(!dialog.isConnected) return;
    if(!secondHalf && motion && !source && kind==='result') play(yes?'accept':'reject');
    dialog.close();
    dialog.remove();
    (source||root.querySelector('#j-title'))?.focus({preventScroll:true});
    onDone?.();
  }
  function tick(now) {
    if(!dialog.isConnected) return;
    if(!document.hidden && !paused) elapsed+=Math.max(0,Math.min(150,now-prior));
    prior=now;
    const t=Math.min(1,elapsed/duration);
    paintDesk(film,kind,t,scores,yes);
    dialog.style.setProperty('--time',String(t));
    if(t>=.47 && !secondHalf) {
      secondHalf=true;
      dialog.dataset.beat=yes?'yes':kind==='result'?'no':'after';
      setLine();
      if(motion && !source) play(kind==='result'?yes?'accept':'reject':kind==='reply'?'submit':kind==='proof'?'pen':'notify');
    }
    if(t>=1) {
      if(!source) return dismiss();
      hold.hidden=true;
    } else if(!paused) frame=requestAnimationFrame(tick);
  }
  hold.addEventListener('click',()=>{
    paused=!paused;
    hold.textContent=paused?tr('Resume','继续'):tr('Pause','暂停');
    if(!paused) { prior=performance.now();frame=requestAnimationFrame(tick); }
    else cancelAnimationFrame(frame);
  });
  dialog.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.target!==hold) dismiss();
  });
  dialog.addEventListener('cancel',e=>{ e.preventDefault(); dismiss(); });
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape') { e.preventDefault(); dismiss(); }
  });
  (source?.closest('[role=dialog]')||root.querySelector('.reader')).append(dialog);
  setLine();
  dialog.showModal();
  tick(prior);
}

export function replayPaper(root,s,target,settings) {
  const page=s.journey.pages[Number(target.dataset.id)];
  if(!page || !target.closest('.j-journal')) return;
  const cut=clipFor(s,target.dataset.clip,page);
  if(cut) project(root,s,cut,settings,target);
}

// A committed turn opens at most one film. Restoring a page, switching
// language or inspecting a score never rolls anything or starts a timer.
// A single click can include a decision followed by several skipped
// days. Only that new decision can open an edit, reply or result film.
export function showPaper(root,s,scene,settings,done,from=s.journey.pages.length-1) {
  const page=s.journey.pages[from];
  if(!page || still(settings) || !root.querySelector('.reader') || root.querySelector('.j-alert,.modal') ||
      !s.journey.objectives || settings.paperWork===false) return false;
  const kind=page.kind==='paper'?'result':page.kind==='review'?'reply':
    page.kind==='proof'?'proof':scene.kind==='review'?'reviews':null;
  if(!kind) return false;
  const cut=clipFor(s,kind,page,kind==='reviews'?{project:scene.info}:true);
  if(!cut) return false;
  project(root,s,cut,settings,null,done);
  return true;
}
