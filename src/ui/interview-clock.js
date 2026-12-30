import { esc } from './helpers.js';
import { noClock } from './oral-view.js';
import { tr } from './reader-text.js';

const seconds=round=>round===2?25:30;
const time=n=>tr(n+'s',n+' 秒');

export function interviewClock(scene,settings) {
  const prep=scene.kind==='interviewPrep';
  if(!prep && scene.kind!=='interview') return '';
  const {app,q}=scene.info||{};
  if(!app?.interview?.story || !q) return '';
  const limit=seconds(q.round),timed=!noClock(settings);
  const title=prep?
    tr(`Round ${q.round} · ${q.total} questions`,`第 ${q.round} 轮 · 共 ${q.total} 问`):
    tr(`Round ${q.round} · Q${q.number}/${q.total}`,`第 ${q.round} 轮 · ${q.number}/${q.total}`);
  const hint=timed?tr(`No rush here. Once you start, ${limit}s per question. Time out and they move on.`,
    `准备不限时。开场后每问 ${limit} 秒，超时算沉默。`):
    tr(`Take your time. Turn on the timer for ${limit}s per question.`,`准备和答题都不限时。开启后每问 ${limit} 秒。`);
  return `<div class="j-call-clock" data-interview-clock="${prep?'prep':'ask'}" data-turn="${esc(scene.token)}"
      data-limit="${limit}" data-school="${esc(app.schoolId)}" data-timed="${timed}">
    <div class="j-call-head">
      <b>${title}</b>
      ${prep?'':`<span role="timer" aria-live="off">${timed?time(limit):tr('Untimed','不限时')}</span>`}
      <button type="button" class="j-call-switch" data-action="journey-interview-clock"
        data-turn="${esc(scene.token)}" role="switch" aria-checked="${timed}"
        aria-label="${tr('Interview timer','面试限时')}" title="${timed?tr('Turn off the timer','取消限时'):tr('Turn on the timer','开启限时')}">
        ${tr('Timer','限时')}<i aria-hidden="true"></i>
      </button>
    </div>
    ${prep?`<p>${hint}</p>`:timed?'<span class="j-call-track" aria-hidden="true"><i></i></span>':''}
  </div>`;
}

// On a short phone, reveal all three replies before starting the timer.
// Keep the previous answer's consequence. Never reframe a manual scroll.
function frameReplies(node) {
  const reader=node.closest('.reader'),copy=node.closest('.j-copy');
  const replies=copy?.querySelector('.j-choices');
  if(!reader || reader.scrollTop || !replies) return;
  const overflow=replies.getBoundingClientRect().bottom-reader.clientHeight;
  if(overflow<=5) return; // Reader entrance travels 5px.
  const bar=reader.querySelector('.j-bar')?.getBoundingClientRect().bottom || 0;
  const room=copy.getBoundingClientRect().top-12;
  reader.scrollTop=Math.min(room,Math.max(bar+4,overflow+12));
}

// Only the visible time spent on this exact question counts. The reader
// rebuilds its DOM when changing language, pace, type size or open panel.
const clocks=new WeakMap();
export function syncInterviewClock(root,onTimeout) {
  const previous=clocks.get(root);
  previous?.detach?.();
  const node=root.querySelector('[data-interview-clock="ask"]');
  if(!node) {
    clocks.delete(root);
    return;
  }
  const total=Number(node.dataset.limit)*1000;
  const key=node.dataset.turn+'@'+node.dataset.school;
  const clock=previous?.key===key?previous:{key,left:total};
  clocks.set(root,clock);
  const bar=node.querySelector('.j-call-track i');
  if(!bar) return;
  if(previous!==clock) frameReplies(node);
  const label=node.querySelector('[role=timer]');
  const quiet=node.closest('.j-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer,deadline;
  function paint() {
    const n=Math.ceil(clock.left/1000);
    const text=time(n);
    if(label.textContent!==text) label.textContent=text;
    bar.style.transform='scaleX('+(quiet?n*1000:clock.left)/total+')';
    node.classList.toggle('j-call-low',n<=5);
  }
  function pause() {
    clearTimeout(timer);
    if(deadline!=null) clock.left=Math.max(0,deadline-performance.now());
    deadline=null;
  }
  function detach() {
    pause();
    document.removeEventListener('visibilitychange',visibility);
    clock.detach=null;
  }
  function tick() {
    if(!node.isConnected) return detach();
    if(document.hidden) return pause();
    clock.left=Math.max(0,deadline-performance.now());
    paint();
    if(!clock.left) {
      detach();
      clock.finished=true;
      onTimeout(node);
      return;
    }
    timer=setTimeout(tick,Math.min(clock.left,quiet?1000:100));
  }
  function visibility() {
    if(document.hidden) return pause();
    if(deadline!=null) return;
    deadline=performance.now()+clock.left;
    tick();
  }
  paint();
  if(root.querySelector('.modal') || clock.finished) return;
  clock.detach=detach;
  document.addEventListener('visibilitychange',visibility);
  visibility();
}
