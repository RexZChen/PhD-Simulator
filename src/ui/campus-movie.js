import { getLanguage } from '../i18n/index.js';
import { calendarOf, daysIn } from '../data/calendar.js';
import { plans,monthFor,slots,canPlan,startsAt } from '../data/agenda.js';
import { entryText } from '../engine/state.js';
import { paint } from './pixel-campus.js';
import { windowButton } from './town-view.js';
import { actionCut } from './cut-ins.js';
import { cutIn } from './cut-in-art.js';
import { academicFrame } from './movie-academic.js';
import { errandFrame } from './errand-art.js';
import { lifeFrame } from './movie-life.js';
import { caption } from './movie-captions.js';
import { movieShots,timestamp,campusTitle } from './movie-script.js';
import { taskName,measures } from './weekly.js';
import { degreeLine,setDegreeTime } from './degree-line.js';
import { clockSpeed } from './campus-time.js';
import { tr,local } from './reader-text.js';
import { esc } from './helpers.js';

const scenes={
  errand:['From DashBox','跑腿账单'],
  focus:['Main task','主线'],fixed:['On the calendar','固定日程'],plan:['Your plan','你的安排'],
  break:['Off the clock','课余'],purchase:['Just bought','刚买的'],action:['A quick detour','刚刚'],class:['Course','课程'],
};
const results={
  done:['Done','已完成'],short:['Done','赶上了'],rest:['Rest instead','改成休息'],
  lost:['Called away','被导师叫走'],hearing:['Exam','临时开会'],moved:['Moved','会议改期'],
};
function gains(shot) {
  const changes=shot?.changes?.filter(({key})=>measures[key] || key==='visibility').slice(0,2);
  if(!changes?.length) return '';
  const badges=changes.map(({key,n})=>{
    const tone=(['stress','loneliness'].includes(key)?-n:n)>0?'up':'down';
    const value=(n>0?'+':'−')+(key==='money'?'$':'')+Math.abs(n).toLocaleString('en-US');
    const label=key==='money'?'':local(measures[key]||['Reach','曝光'])+' ';
    return `<b class="v-${tone}">${esc(label+value)}</b>`;
  });
  return `<span class="v-gains" role="status">${badges.join('')}</span>`;
}
const playerNames=['class','write','lab','study','meeting'];
export function movieClip(s,ui) {
  const insert=ui.inserts?.[0];
  if(insert?.page===s.journey.pages.length && insert.seed===s.seed) return {shot:insert,insert:true};
  const [shot,next]=movieShots(s);
  return {shot,next};
}

// Remember only subtitles shown in this session. Repainting, pausing
// and switching apps keep the same sentence. No text is stored in a save.
export function movieLine(s,shot,seen=[]) {
  const key=[getLanguage(),s.seed,s.journey.pages.length,s.month,shot.day,shot.start,
    shot.source,shot.kind,shot.id,shot.store,shot.note].join('.');
  return seen.find(x=>x.key===key) || {key,text:caption(s,shot,seen.map(x=>x.text))};
}

// Give the first morning enough time to discover the controls. Later
// screenings and returning readers skip the hint entirely.
const firstMorning=(s,shot)=>s.month===0 && shot?.source==='focus' &&
  !s.journey.pages.some(p=>p.kind==='campus') && shot.start===480;
const pauseText=paused=>paused?tr('Play','继续'):tr('Pause','暂停');
const pauseIcon=paused=>paused?`<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1l11 7-11 7z"/></svg>`:
  `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 2h3v12H3zm7 0h3v12h-3z"/></svg>`;

function nextBooking(s) {
  if(!canPlan(s)) return '';
  const item=plans(s).find(a=>!a.result && (monthFor(a.week)!==s.month || a.day!==s.journey.live.day ||
    startsAt[a.slot]>s.journey.live.minute));
  const when=item?calendarOf(monthFor(item.week),s).month+'/'+item.day+' '+slots[item.slot]:'';
  const data=item?`data-action="journey-next-booking" data-month="${monthFor(item.week)}" data-day="${item.day}" data-slot="${item.slot}"`:
    'data-action="journey-plan-next"';
  return `<button type="button" class="v-upcoming" ${data}>
    <span>${item?tr('Next plan','下一项'):tr('Your calendar','日历')}</span>
    <b>${item?esc(when+' · '+taskName(s,item)):tr('Add a scene ›','给下一幕加个安排 ›')}</b></button>`;
}

function controls(rate,paused) {
  return `<div class="v-controls">
    <button type="button" data-action="journey-hold" aria-pressed="${paused}">${pauseIcon(paused)} ${pauseText(paused)}</button>
    <div role="group" aria-label="${tr('Playback speed','播放速度')}">
      ${[1,2,4].map(key=>`<button type="button" data-action="journey-clock" data-id="${key}" aria-pressed="${rate===key}">${key}×</button>`).join('')}
    </div>
    <button type="button" data-action="journey-skip" title="${tr('Fast-forward to the next decision','快进到下一个抉择')}">
      ${tr('Next choice','下一抉择')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 2l10 6-10 6zm11 0h3v12h-3z" fill="currentColor"/></svg>
    </button>
  </div>`;
}

export function movieStage(s,scene,ui,settings,{icons,hud,dock,alert,lastChoice,shot,signal}) {
  const paused=!!(ui.moviePaused || ui.readerError || ui.readerPanel || ui.saves || ui.confirm);
  const line=shot && movieLine(s,shot,ui.seenLines);
  const leap=ui.sceneGap>0 && !ui.inserts?.length?ui.sceneGap:0;
  const timePassed=leap===1?tr('Next day','第二天'):tr('+'+leap+' days',leap+' 天后');
  const title=shot?.title||campusTitle(s.focus);
  const intro=firstMorning(s,shot);
  const tip=tr('Tap to pause. Plan adds scenes. Classes run on their own.','点画面暂停，点「花时间」加戏。课会自动上，日常只播片段。');
  const {year}=calendarOf(s.month,s);
  const calendar=tr(String(year),year+' 年');
  const result=plans(s).filter(a=>a.liveAt===s.journey.pages.length).at(-1);
  const report=result?entryText(s,s.history[result.note]):lastChoice;
  const summary=result?taskName(s,result):tr('Last time','刚刚');
  return `<div class="j-stage v-stage" data-turn="${esc(scene.token)}" data-scene="campus">
    <div class="v-scroll">
    <header class="j-bar">
      <button class="v-student" data-action="journey-file" type="button">
        <b>${esc(s.player.name)}</b><small>${calendar}</small>
      </button>${degreeLine(s)}${icons}
    </header>
    <section class="v-feature" aria-label="${tr('Campus life','校园生活')}">
      <div class="v-scene-head"><time>${timestamp(s,s.journey.live)}</time>
        ${leap?`<span class="v-leap">${timePassed}</span>`:''}
        <span class="v-now">${paused?tr('Paused','已暂停'):tr('Playing','进行中')}</span></div>
      <div class="v-screen">
      <button type="button" class="v-camera" data-action="journey-hold" aria-label="${tr('Tap the scene to play or pause','点画面暂停或继续')}">
        <canvas width="360" height="240" aria-hidden="true" data-movie="${shot?.kind||'end'}" data-sequence="${shot?.source||''}" data-activity="${esc(shot?.id||'')}"></canvas>
        ${gains(shot)}
        ${paused?`<span class="v-frozen">${pauseIcon(true)}</span>`:''}
      </button>
      ${shot?.weather?windowButton(s,shot.weather):''}
      ${signal||''}
      </div>
      <div class="v-track" aria-hidden="true" style="--step:${100/daysIn(s.month,s)}%"><i></i></div>
      <div class="v-subtitles" role="status">
        <h1 id="j-title" tabindex="-1"><small data-source="${shot?.source||'focus'}">${local(results[shot?.result]||scenes[shot?.source]||scenes.focus)}</small>
          ${esc(title)}${shot?.place?`<em>${esc(shot.place)}</em>`:''}</h1>
        <p data-line="${intro?'':esc(line?.key||'')}">${intro?tip:shot?esc(line.text):tr('Turning the page…','翻到下一页……')}</p>
      </div>
      ${controls(clockSpeed(settings),paused)}
    </section>
    <div class="v-report">
      ${alert}${hud}
      <section class="v-diary">
        <div class="v-diary-title"><span>${tr('This month','本月')} · ${esc(campusTitle(s.focus))}</span>
          <button type="button" data-action="journey-journal">${tr('Journal ›','回顾 ›')}</button></div>
        ${report?`<button type="button" class="v-headline" data-action="journey-journal"><b>${esc(summary)}</b>${esc(report)}</button>`:''}
        ${nextBooking(s)}
      </section>
    </div>
    </div>
    ${dock}
  </div>`;
}

// There is only one clock. It owns no game state. Commits happen in the
// controller, at scene boundaries and when the player opens a tool.
export function screenMovie(root,s,ui,settings,onEnd) {
  const screen=root.querySelector('.v-camera canvas');
  if(!screen || !s?.journey?.live) return;
  const {shot,next,insert}=movieClip(s,ui);
  const line=root.querySelector('.v-subtitles [data-line]');
  if(shot && line?.dataset.line && !ui.seenLines?.some(x=>x.key===line.dataset.line)) {
    ui.seenLines=[...(ui.seenLines||[]).slice(-255),{key:line.dataset.line,text:line.textContent}];
  }
  const speed=clockSpeed(settings);
  const reduced=settings.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const date=root.querySelector('.v-scene-head time');
  const bar=root.querySelector('.v-track i');
  const days=daysIn(s.month,s);
  const degree=root.querySelector('.v-degree .d-rail');
  const {day,minute}=s.journey.live;
  const paused=ui.readerPanel || ui.saves || ui.confirm || ui.readerError || ui.moviePaused && speed;
  const draw=shot?.order?errandFrame:playerNames.includes(shot?.kind)?academicFrame:lifeFrame;
  const result=shot?.source==='result';
  const duration=firstMorning(s,shot)?11700:result?3300:shot?.source==='plan'?5600:shot?.source==='purchase'?5000:4500;
  const cameo=!reduced && speed && actionCut(shot,s);
  const span=Math.min(.91,1490*speed/duration);
  let pos=!shot || insert || day!==shot.day?0:Math.min(1,Math.max(0,(minute-shot.start)/(shot.end-shot.start)));
  const identity=shot && [s.seed,s.journey.pages.length,s.month,shot.day,shot.start,shot.source,shot.id,shot.store,shot.note].join('.');
  if(identity && ui.playhead?.key===identity) pos=Math.max(pos,ui.playhead.pos);
  const indicator=root.querySelector('.v-now');
  let holding=false;
  let frame=0,previous=-1,lastPaint=-1,shownMinute=-1,stopped=false;
  const current=()=>!shot || insert?{day,minute}:{day:shot.day,minute:Math.max(shot.start,
    Math.min(shot.end-1,Math.floor(shot.start+pos*(shot.end-shot.start))))};
  const paintFrame=elapsed=>{
    if(!shot) return;
    if(lastPaint<0 || !reduced) {
      const p=paint(screen,shot.variant);
      draw(p,s,{...shot,t:result?5.6+elapsed*.001:elapsed*.001,progress:result?1:pos});
      if(cameo) cutIn(p,s,cameo,(pos-.08)/span);
    }
    const stamp=current();
    if(shownMinute!==stamp.minute) {
      date.textContent=timestamp(s,stamp);
      shownMinute=stamp.minute;
      setDegreeTime(degree,s,stamp);
      bar.style.transform='scaleX('+((stamp.day-1+stamp.minute/1440)/days)+')';
    }
  };
  const tick=now=>{
    if(stopped || !screen.isConnected) return;
    // A number popover, an app or a hidden tab must never cost game time.
    const held=document.hidden || root.querySelector('.j-stat-pop,.modal,.j-film,.pf-film,.j-new-post,dialog.reel[open]');
    if(holding!==!!held) {
      holding=!!held;
      indicator.textContent=holding?tr('Paused','已暂停'):tr('Playing','进行中');
    }
    if(!held) {
      if(previous>=0 && shot && speed) pos+=Math.min(now-previous,140)*speed/duration;
      if(pos>=1 || !shot || !speed) {
        stopped=true;
        ui.playhead=null;
        onEnd({shot,next,insert,skip:!speed});
        return;
      }
      if(now-lastPaint>=82) {
        paintFrame(pos*duration);
        lastPaint=now;
      }
    }
    previous=held?-1:now;
    frame=requestAnimationFrame(tick);
  };
  paintFrame(pos*duration);
  lastPaint=0;
  if(!paused) frame=requestAnimationFrame(tick);
  return {current,stop(){
    if(!stopped && identity) ui.playhead={key:identity,pos};
    stopped=true;
    cancelAnimationFrame(frame);
  }};
}
