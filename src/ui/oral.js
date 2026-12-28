import { oralStyle, questionCount } from '../data/oral.js';
import { secondsPerQuestion } from './oral-script.js';
import { noClock, oralPace, oralRound } from './oral-view.js';
import { paintExaminer, paintOralFrame } from './pixel-campus.js';
import { play } from './sound.js';

const duration=4800,frameMs=1000/12;
const cues={
  prelim:[[650,'door'],[970,'door'],[1500,'pen'],[2500,'pen'],[3400,'pen'],[4200,'pen']],
  proposal:[[650,'door'],[970,'door'],[3000,'pen'],[3500,'pen'],[4000,'pen']],
  defense:[[650,'door'],[970,'door'],[2000,'pen'],[4000,'pen']],
  welcome:[[800,'latch']],
};

// This owns only the current sitting. Until its final answer the game's
// bookmark remains at the door, including on reload or a change of mode.
export function mountOral(root,s,settings,{onExit,onSubmit,onPace,soundEnabled=()=>settings.sound}) {
  const room=root.querySelector('[data-oral]');
  if(!room) return;
  const key=room.dataset.oral;
  const stage=room.querySelector('.o-stage');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>settings.quiet || media.matches;
  const span=secondsPerQuestion[key]*1000;
  let mode='intro',answers='',untimed=noClock(settings),closed=false;
  let tick=0,unlock=0,voice=0,remaining=span,deadline=0;
  let elapsed=0,previous=0,cue=0;
  const stop=()=>{clearInterval(tick);clearTimeout(unlock);clearInterval(voice);};

  function project() {
    const now=performance.now();
    elapsed=still()?duration:Math.min(duration,elapsed+now-previous);
    previous=now;
    const t=elapsed/duration;
    paintOralFrame(stage.querySelector('canvas'),s,key,t);
    stage.style.setProperty('--remaining',t);
    if(key==='welcome' && elapsed>=2750 && !stage.classList.contains('o-arrived')) {
      stage.classList.add('o-arrived');
      if(!still()) play('voted');
      stage.querySelector('.o-until').hidden=true;
      stage.querySelector('#j-title').hidden=false;
    }
    while(cue<cues[key].length && elapsed>=cues[key][cue][0]) {
      const [at,sound]=cues[key][cue++];
      if(!still() && elapsed-at<230) play(sound);
    }
    if(t>=1) clearInterval(tick);
  }
  function roll() {
    if(mode!=='intro' || closed || document.hidden) return;
    clearInterval(tick);
    previous=performance.now();
    project();
    if(elapsed<duration) tick=setInterval(project,frameMs);
  }

  function clock() {
    remaining=Math.max(0,deadline-performance.now());
    if(!remaining) return round('silence');
    const current=String(Math.ceil(remaining/1000));
    const text=stage.querySelector('.o-clock b');
    if(text.textContent!==current) {
      text.textContent=current;
      if(!settings.quiet && Number(current)<=3) play('pen');
    }
    stage.style.setProperty('--remaining',still()?Math.ceil(remaining/1000)*1000/span:remaining/span);
    stage.classList.toggle('o-low',remaining<=4000);
  }
  function speak(canvas) {
    let frame=0;
    const draw=()=>paintExaminer(canvas,s,Number(canvas.dataset.seat),frame);
    draw();
    if(still() || mode!=='ask' || remaining<span) return;
    voice=setInterval(()=>{
      if(still() || document.hidden) frame=15;
      else frame++;
      draw();
      if(frame===15) clearInterval(voice);
    },95);
  }
  // On very large type, prioritize access to the full set of replies.
  // Do not run a clock against an answer that requires scrolling to find.
  function fits() {
    return stage.querySelector('.o-answer:last-child').getBoundingClientRect().bottom<=room.clientHeight;
  }
  function round(next) {
    stop();
    mode=next;
    stage.dataset.step=mode;
    stage.classList.toggle('o-low',mode==='silence' || !untimed && remaining<=4000);
    stage.style.setProperty('--remaining',remaining/span);
    stage.innerHTML=oralRound(s,key,answers,remaining,mode,untimed,soundEnabled());
    room.scrollTop=0;
    stage.classList.remove('o-compact');
    if(mode==='ask' && !fits()) {
      stage.classList.add('o-compact');
      if(!untimed && !fits()) {
        untimed=true;
        stage.innerHTML=oralRound(s,key,answers,remaining,mode,untimed,soundEnabled());
      }
    }
    speak(stage.querySelector('canvas'));
    const focus=mode==='ask'?'#j-title':'.o-primary';
    stage.querySelector(focus).focus({preventScroll:true});
    if(mode!=='ask') return;
    // A second tap at the same spot must not answer the next question.
    const options=stage.querySelectorAll('.o-answer');
    for(const node of options) node.disabled=true;
    unlock=setTimeout(()=>{
      for(const node of options) node.disabled=false;
      if(!untimed) {
        deadline=performance.now()+remaining;
        tick=setInterval(clock,50);
      }
    },220);
  }
  function pause() {
    if(mode==='intro') clearInterval(tick);
    if(mode!=='ask' || untimed) return;
    if(deadline) remaining=Math.max(0,deadline-performance.now());
    round(remaining?'pause':'silence');
  }
  function visibility() {
    if(document.hidden) pause();
    else roll();
  }
  function resize() {
    if(mode==='ask' && !untimed && !fits()) pause();
  }
  function close() {
    closed=true;
    stop();
    media.removeEventListener('change',roll);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('blur',pause);
    window.removeEventListener('focus',roll);
    window.removeEventListener('pagehide',pause);
    window.removeEventListener('pageshow',roll);
    window.removeEventListener('resize',resize);
  }
  function answer(id) {
    answers+=id;
    if(answers.length===questionCount[key]) {
      close();
      onSubmit(stage,oralStyle[id],answers);
      return;
    }
    remaining=span;
    deadline=0;
    round('ask');
  }
  function act(node) {
    if(closed || !stage.contains(node) || node.disabled) return;
    const action=node.dataset.action;
    if(action==='oral-brief' && (mode==='intro' || mode==='pause')) {
      close();
      onExit(stage.dataset.turn,stage.classList.contains('o-arrived'));
    } else if(action==='oral-pace' && key!=='welcome' && (mode==='intro' || mode==='pause')) {
      untimed=!untimed;
      onPace(untimed);
      if(mode==='pause') round('pause');
      else stage.querySelector('.o-rules').innerHTML=oralPace(key,untimed);
      stage.querySelector('.o-pace').focus({preventScroll:true});
    } else if(action==='oral-start' && mode==='intro' && key!=='welcome') round('ask');
    else if(action==='oral-resume' && mode==='pause') {
      deadline=0;
      round('ask');
    } else if(action==='oral-pause' && mode==='ask') {
      if(untimed) round('pause');
      else pause();
    } else if(action==='oral-next' && mode==='silence') answer('_');
    else if(action==='oral-answer' && mode==='ask' && Number(node.dataset.index)===answers.length+1) {
      if(!untimed && performance.now()>=deadline) {remaining=0;round('silence');return;}
      answer(node.dataset.id);
    }
  }
  function escape() {
    const control={intro:'brief',ask:'pause',pause:'resume'}[mode];
    if(control) stage.querySelector(`[data-action="oral-${control}"]`)?.click();
  }
  media.addEventListener('change',roll);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('blur',pause);
  window.addEventListener('focus',roll);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',roll);
  window.addEventListener('resize',resize);
  roll();
  return {act,escape,close};
}
