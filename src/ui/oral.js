import { oralStyle, questionCount } from '../data/oral.js';
import { extraSeconds } from '../data/thesis-story.js';
import { secondsPerQuestion } from './oral-script.js';
import { noClock, oralPace, oralRound } from './oral-view.js';
import { paintExaminer } from './pixel-campus.js';
import { afterPaper, projectExam, quickExam, welcomeAt } from './oral-film.js';
import { tr } from './reader-text.js';
import { play } from './sound.js';

// This owns only the current sitting. Until its final answer the game's
// bookmark remains at the door, including on reload or a change of mode.
export function mountOral(root,s,settings,{onExit,onSubmit,onPace,soundEnabled=()=>settings.sound}) {
  const room=root.querySelector('[data-oral]');
  if(!room) return quickExam(root,s,settings);
  const key=room.dataset.oral;
  const stage=room.querySelector('.o-stage');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>settings.quiet || media.matches;
  const span=(secondsPerQuestion[key]+extraSeconds(s,key))*1000;
  let mode='intro',answers='',untimed=noClock(settings),closed=false;
  let tick=0,unlock=0,voice=0,remaining=span,deadline=0;
  let reel,atEnd=false;
  const control=stage.querySelector('.o-screen');
  const stop=()=>{clearInterval(tick);clearTimeout(unlock);clearInterval(voice);reel?.stop();};
  function show(manual=false) {
    if(mode!=='intro' || closed) return;
    const canvas=stage.querySelector('canvas');
    const label=tr('Skip film','跳过过场');
    control.hidden=still();
    control.setAttribute('aria-label',label);
    control.title=label;
    atEnd=false;
    stage.classList.remove('o-done');
    reel=projectExam(canvas,s,key,settings,{turn:manual?null:stage.dataset.turn,update(t) {
      stage.style.setProperty('--remaining',t);
      if(key==='welcome' && t>=welcomeAt && !stage.classList.contains('o-arrived')) {
        stage.classList.add('o-arrived');
        stage.querySelector('.o-until').hidden=true;
        stage.querySelector('#j-title').hidden=false;
      }
      if(t>=1) {
        atEnd=true;
        const replay=tr('Replay film','回放过场');
        control.setAttribute('aria-label',replay);
        control.title=replay;
        control.hidden=still();
        stage.classList.add('o-done');
      }
    }});
  }
  const cancelStart=afterPaper(stage,show);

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
    if(mode!=='ask' || untimed) return;
    if(deadline) remaining=Math.max(0,deadline-performance.now());
    round(remaining?'pause':'silence');
  }
  function visibility() {
    if(document.hidden) pause();
  }
  function resize() {
    if(mode==='ask' && !untimed && !fits()) pause();
  }
  function close() {
    closed=true;
    stop();
    cancelStart();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('blur',pause);
    window.removeEventListener('pagehide',pause);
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
    if(action==='oral-screen' && mode==='intro') {
      if(atEnd) show(true);
      else reel?.finish();
    } else if(action==='oral-brief' && (mode==='intro' || mode==='pause')) {
      close();
      onExit(stage.dataset.turn,stage.classList.contains('o-arrived'));
    } else if(action==='oral-pace' && key!=='welcome' && (mode==='intro' || mode==='pause')) {
      untimed=!untimed;
      onPace(untimed);
      if(mode==='pause') round('pause');
      else stage.querySelector('.o-rules').innerHTML=oralPace(key,untimed,s);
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
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',pause);
  window.addEventListener('resize',resize);
  return {act,escape,close};
}
