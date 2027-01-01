// The same reel runs above the full Q&A and on its own in quick mode.
// The projectionist owns no exam clock, random state or save data.
import { objectiveRun, prelimRecord } from '../data/objectives.js';
import { paintOralFrame } from './pixel-campus.js';
import { tr, examName } from './reader-text.js';
import { esc } from './helpers.js';
import { play } from './sound.js';

const duration=4800, invitation=2750;
export const welcomeAt=invitation/duration;
const cues={
  prelim:[[650,'door'],[970,'door'],[1500,'pen'],[2500,'pen'],[3400,'pen'],[4200,'pen']],
  proposal:[[650,'door'],[970,'door'],[3000,'pen'],[3500,'pen'],[4000,'pen']],
  defense:[[650,'door'],[970,'door'],[2000,'pen'],[4000,'pen']],
  welcome:[[800,'latch'],[invitation,'voted']],
};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)');

// One bookmark in this tab, including across a refresh. Explicit replays
// stay available even when the browser disallows tab storage.
const slot='phdsim.room214.last';
let last;
function seen(turn) {
  if(turn===last) return true;
  try { return sessionStorage.getItem(slot)===turn; }
  catch { return false; }
}
function remember(turn) {
  last=turn;
  try { sessionStorage.setItem(slot,turn); } catch { /* in-memory only */ }
}

// An earlier paper decision may be revealed by the very same page turn.
// Let that letter finish before starting the first knock on the door.
export function afterPaper(node,start) {
  let observer;
  function check() {
    if(!node.isConnected) return observer?.disconnect();
    if(document.querySelector('[data-paper-film]')) {
      if(!observer) {
        observer=new MutationObserver(check);
        observer.observe(document.body,{childList:true,subtree:true});
      }
      return;
    }
    observer?.disconnect();
    start();
  }
  const id=requestAnimationFrame(check);
  return ()=>{ cancelAnimationFrame(id);observer?.disconnect(); };
}

export function projectExam(canvas,s,key,settings,{turn,status,update}) {
  const media=reduced();
  const controller=new AbortController();
  const signal=controller.signal;
  let elapsed=0,previous=0,tick=0,cue=0;
  function pause() { clearInterval(tick); }
  function stop() { pause();controller.abort(); }
  function paint() {
    const now=performance.now();
    if(elapsed<duration && document.querySelector('dialog.reel[open]')) { previous=now;return; }
    elapsed=Math.min(duration,elapsed+now-previous);
    previous=now;
    const t=elapsed/duration;
    paintOralFrame(canvas,s,key,t,status);
    while(cue<cues[key].length && elapsed>=cues[key][cue][0]) {
      const [at,sound]=cues[key][cue++];
      if(elapsed-at<230 && !settings.quiet && !media.matches && elapsed<duration) play(sound);
    }
    if(t>=1) stop();
    update(t);
  }
  function finish() { elapsed=duration;previous=performance.now();paint(); }
  function roll() {
    pause();
    if(document.hidden) return;
    previous=performance.now();
    paint();
    if(elapsed<duration) tick=setInterval(paint,1000/16);
  }
  if(settings.quiet || media.matches || (turn && seen(turn))) {
    finish();
    return {stop,finish};
  }
  if(turn) remember(turn);
  media.addEventListener('change',finish,{signal});
  document.addEventListener('visibilitychange',roll,{signal});
  for(const name of ['blur','pagehide']) window.addEventListener(name,pause,{signal});
  for(const name of ['focus','pageshow']) window.addEventListener(name,roll,{signal});
  roll();
  return {stop,finish};
}

// The words follow what's happening on the canvas. In the journal the
// examiner uses the pen they used that day, even after a later acceptance.
export function filmLines(s,key,status,again) {
  if(key==='welcome') return [
    tr('The doorknob turns.','门把手动了。'),
    tr('“Come back in, Doctor.”','“博士，进来吧。”'),
  ];
  if(key==='prelim') {
    if(status==='accepted') return [
      tr('Your acceptance email makes the rounds.','录用信在桌上传了一圈。'),
      tr('“Which part did you do?”','“这张图里，哪部分是你做的？”'),
    ];
    if(status==='rejected') return [
      tr('Someone prints the rejection email.','委员当众打开了你的拒信。'),
      tr('“Hand me a marker. Let’s fix this.”','“笔给我。咱们一起改。”'),
    ];
    return [
      again?tr('They kept the old draft.','他们还留着上次的稿子。'):tr('The red pen stops at Figure 1.','笔尖停在了图一。'),
      tr('“Explain that red dot.”','“这个红点，解释一下。”'),
    ];
  }
  if(key==='proposal') return [
    again?tr('This time you’ve hidden the last slide.','这回你把最后一页藏了起来。'):
      tr('You click through to Future Work.','你刚翻到「未来工作」。'),
    objectiveRun(s)?tr('“Could that be a fourth paper?”','“这还能再写第四篇吧？”'):
      tr('Three hands go up at once.','台下同时举起三只手。'),
  ];
  return [
    again?tr('You open the revised chapter.','你翻到重写的那一章。'):
      tr('“This is my main finding.”','“这是我最重要的发现。”'),
    tr('A committee member starts answering email.','委员又刷新了一次邮箱。'),
  ];
}

function screen(root,source,s,key,settings,turn,page) {
  const auto=!!turn;
  const status=key==='prelim' && objectiveRun(s)?
    page?page.result?.split(',').at(-2)||'review':prelimRecord(s).status:undefined;
  const n=page?.value || (s.milestones[key+'Attempts']||0)+1;
  const lines=filmLines(s,key,status,n>1);
  const title=key==='welcome'?tr('After the vote','表决之后'):examName(key);
  const tag=key==='welcome'?'214 · 15:19':tr('Room 214','214 室')+
    (n>1?tr(' · Attempt '+n,' · 第 '+n+' 次'):'');
  const dialog=document.createElement('dialog');
  dialog.className='o-reel';
  dialog.dataset.examFilm=key;
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<section>
    <div class="o-reel-head"><span>${esc(tag)}</span><button type="button" autofocus>${auto?tr('Skip','跳过'):tr('Close','关闭')}
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="${auto?'M4 5l9 7-9 7ZM19 5v14':'M5 5l14 14m0-14L5 19'}"/></svg></button></div>
    <h2>${esc(title)}</h2>
    <div class="o-projection"><canvas width="360" height="270" aria-hidden="true"></canvas>
      <div class="o-track"><i></i></div></div>
    <p aria-live="polite"></p>
  </section>`;
  (source.closest('[role="dialog"]') || root.querySelector('.reader')).append(dialog);
  const caption=dialog.querySelector('p');
  let projector;
  function close() {
    projector?.stop();
    dialog.close();
    dialog.remove();
    if(auto && source.isConnected) root.querySelector('#j-title')?.focus({preventScroll:true});
  }
  dialog.addEventListener('click',e=>{ e.stopPropagation();close(); });
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(['Escape','Enter',' '].includes(e.key)) { e.preventDefault();if(!e.repeat) close(); }
  });
  dialog.addEventListener('cancel',e=>{ e.preventDefault();close(); });
  dialog.showModal();
  projector=projectExam(dialog.querySelector('canvas'),s,key,settings,{turn,status,update(t) {
    if(!dialog.isConnected) return projector?.stop();
    const text=t>=(key==='welcome'?welcomeAt:.52)?lines[1]:lines[0];
    if(caption.textContent!==text) caption.textContent=text;
    dialog.style.setProperty('--remaining',t);
    if(auto && t>=1) close();
  }});
}

// No extra tap to continue in quick mode. The full oral remains opt-in.
export function quickExam(root,s,settings) {
  const source=root.querySelector('.j-copy [data-reel-turn]');
  if(!source || root.querySelector('.modal') || settings.quiet || reduced().matches) return;
  const {reelTurn:turn,reelKey:key}=source.dataset;
  if(seen(turn)) return;
  afterPaper(source,()=>{
    if(!reduced().matches && !root.querySelector('[data-exam-film]')) screen(root,source,s,key,settings,turn);
  });
}

export function replayExam(root,source,s,settings) {
  const index=source.dataset.page;
  const page=index!=null?s.journey.pages[Number(index)]:undefined;
  const key=page?.kind==='photoExit'?'welcome':page?.key||source.dataset.reelKey;
  if(!Object.hasOwn(cues,key) || root.querySelector('[data-exam-film]')) return;
  screen(root,source,page?{...s,month:page.month}:s,key,settings,null,page);
}
