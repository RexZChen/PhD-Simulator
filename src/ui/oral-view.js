import { playerName } from '../i18n/people.js';
import { speaker } from './soundtrack.js';
import { tr, examName } from './reader-text.js';
import { esc } from './helpers.js';
import { recordedSlide, slideInvite } from './thesis-slide.js';
import { extraSeconds } from '../data/thesis-story.js';
import { questionCount } from '../data/oral.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';
import { secondsPerQuestion, examiner, oralQuestion, silence, minutes } from './oral-script.js';

const icon=path=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const next=icon('M4 12h16m-7-7 7 7-7 7');
const skip=icon('M4 5l9 7-9 7ZM19 5v14');
const film=icon('M4 5h16v14H4ZM9 9l6 3-6 3Z');
const timer=icon('M9 2h6m-3 0v3m6 2 2-2m-8 4v5m8-1a8 8 0 1 1-16 0 8 8 0 1 1 16 0');
const pause=icon('M8 5v14m8-14v14');
const numerals={prelim:'I',proposal:'II',defense:'III',welcome:'III'};
const roman=key=>`<span class="o-roman" aria-hidden="true">${numerals[key]}</span>`;
const heading=key=>({
  prelim:tr('The preliminary exam','预考'),
  proposal:tr('The qualifying exam','资格考'),
  defense:tr('The defense','博士答辩'),
})[key];
const button=(id,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="oral-${id}" ${attrs}>${label}</button>`;
const primary=(id,label)=>button(id,`<span>${label}</span>${next}`,'o-primary','data-default="1"');
export const noClock=settings=>settings.oralUntimed??!!(settings.selfPaced || settings.untimedChoices);

export function oralMinutes(s,p,index=s.journey.pages.indexOf(p)) {
  if(!['exam','photoExit'].includes(p.kind)) return '';
  const label=p.kind==='exam'?examName(p.key):tr('After the vote','表决之后');
  const replay=recordedSlide(s,p)+button('replay',film+tr('Replay · ','回放 · ')+label,'o-clip',`data-page="${index}"`);
  const lines=minutes(s,p);
  if(!lines.length) return replay;
  const count=lines.length;
  return replay+`<details class="j-fold o-minutes"><summary>${tr(`Oral transcript · ${count} questions`,`口试记录 · ${count} 问`)}</summary>
    ${oralVerdict(s,p)}
    ${lines.map(({line,reply},i)=>`<p><b>${i+1}.</b> ${esc(line)}</p><blockquote>${esc(reply)}</blockquote>`).join('')}</details>`;
}

// There is always a route back into the room, even from the quick version.
export function oralInvite(scene,auto=true) {
  if(!['exam','photoExit'].includes(scene.kind)) return '';
  const key=scene.kind==='photoExit'?'welcome':scene.key;
  const reel=button('replay',film+tr('Watch film','看过场'),'o-clip',
    `data-reel-key="${key}"`+(auto?` data-reel-turn="${esc(scene.token)}"`:''));
  const invite=key==='welcome'?'':button('open',`${timer}${tr('Room 214 · Q&A','进 214 室口试')}${next}`,'o-invite',`data-turn="${esc(scene.token)}"`);
  return `<div class="o-options">${invite}${reel}</div>`;
}

export function oralPace(key,untimed,s) {
  const count=questionCount[key],seconds=secondsPerQuestion[key]+(s?extraSeconds(s,key):0);
  const hint=untimed?tr('No clock. Your last answer sets the tone.','不限时，最后一题决定答题策略。'):
    tr('Time out and they move on.','超时记作沉默。');
  const label=untimed?tr('Turn timer on','开启限时'):tr('No timer','取消限时');
  return `<span><b>${untimed?tr(`${count} questions`,`共 ${count} 问`):tr(`${count} questions · ${seconds}s each`,`共 ${count} 问 · 每问 ${seconds} 秒`)}</b>
    <small>${hint}</small></span>${button('pace',timer+label,'o-pace')}`;
}

// The game can go straight from a defense vote to a new sitting. Keep
// the decision and the elapsed months visible across that cut.
function returnNotice(s,key) {
  const pages=s.journey.pages;
  const prior=pages.findLast(p=>p.kind==='exam' && p.key===key);
  if(!prior) return '';
  const vote=prior.ref==='waiting'?pages[pages.indexOf(prior)+1]:prior;
  if(!['revisions','retake','conditional','denied'].includes(vote?.ref)) return '';
  const reason=vote.ref==='denied'?tr('Final appeal','复议后的最后一次'):vote.ref==='retake'?tr('Retake','重考'):tr('Major revisions','大改后复审');
  const n=s.month-prior.month;
  return `<strong class="o-retry">${reason}${n>0?tr(` · ${n} month${n===1?'':'s'} later`,` · ${n} 个月后`):''}</strong>`;
}

const opening=(kind,s,copy,untimed,scene)=>{
  if(kind==='welcome') return `<div class="o-invitation o-return">
    <div class="o-kicker">${tr('Room 214 · 3:19 p.m.','214 室 · 15:19')}</div>
    <div class="o-reveal" aria-live="polite">
      <div class="o-until">${s.journey.pages.at(-1)?.choice==='phone'?
        tr('No new messages.','没有新消息。'):tr('Seven minutes.','七分钟。')}</div>
      <h1 id="j-title" tabindex="-1" hidden>${esc(copy.title)}</h1>
    </div>
    <p>${s.flags.independentChair?tr('Your advisor repeats it a beat later.','导师慢了半拍，也跟着叫了一声。'):
      tr('It takes a moment to realize who they mean.','过了一会儿，你才反应过来，他们叫的是你。')}</p>
    ${button('brief',`<span class="o-before">${tr('Open the door','开门')}</span><span class="o-after">${tr('Stand for the photo','站过去，拍张合影')}</span>${next}`,
      'o-primary','data-default="1"')}
  </div>`;
  const n=s.milestones[kind+'Attempts']+1;
  const take=n===1?tr('Room 214','214 室'):tr(`Room 214 · Attempt ${n}`,`214 室 · 第 ${n} 次`);
  return `<div class="o-invitation">
    <div class="o-kicker">${roman(kind)}<span>${take}</span></div>
    <h1 id="j-title" tabindex="-1">${heading(kind)}</h1>
    <p>${returnNotice(s,kind)}${esc(copy.body.split('\n')[0])}</p>
    ${slideInvite(s,scene)}
    <div class="o-rules">${oralPace(kind,untimed,s)}</div>
    ${primary('start',tr(n===1?'Take the floor':'Try again',n===1?'开始答题':'再答一次'))}
  </div>`;
};

function credit(s,kind) {
  if(kind==='welcome') return tr('After the vote','表决后');
  if(objectiveRun(s)) {
    if(kind==='proposal') return tr('Three new studies · Both answers count','开题后三篇 · 两问都算数');
    if(kind==='prelim') return {
      accepted:tr('Paper accepted','论文已录用'),
      rejected:tr('Group rebuttal','全组一起改审稿回复'),
      review:tr('Under review · Pressure interview','论文在审 · 压力面'),
    }[prelimRecord(s).status]||tr('File review','材料核对');
  }
  return tr('Oral examination','口试');
}

// Keep the whole reel in view. No cover crop on ultrawide or portrait phones.
export function oralOpening(s,scene,view,settings,date,alert) {
  const kind=scene.kind==='photoExit'?'welcome':scene.key;
  const welcome=kind==='welcome';
  const skipLabel=tr('Skip Q&A','跳过问答，直接选策略');
  return `<main class="reader o-room ${settings.quiet?'j-still':''}" data-oral="${kind}" aria-label="${welcome?tr('Room 214','214 室'):esc(view.title)}">
    <section class="j-stage o-stage" data-scene="${scene.kind}" data-key="${scene.key}" data-turn="${esc(scene.token)}" data-step="intro">
      <header class="o-top">
        <span>${esc(date)}</span>${speaker(settings.sound)}
        ${welcome?'':button('brief',skipLabel+skip,'o-brief')}
      </header>
      <div class="o-cinema">
        <div class="o-projection"><canvas width="360" height="270" aria-hidden="true"></canvas>
          ${button('screen',skip,'o-screen',`aria-label="${tr('Skip film','跳过过场')}"`)}
          <div class="o-track"><i></i></div></div>
        <div class="o-credit"><span>${esc(playerName(s))}</span><i></i><span>${credit(s,kind)}</span></div>
      </div>
      <div class="o-desk">${alert}${opening(kind,s,view,noClock(settings),scene)}</div>
    </section>
  </main>`;
}

function clockFace(left,untimed) {
  return untimed?`<span class="o-free">${tr('Untimed','不限时')}</span>`:
    `<span class="o-clock" role="timer" aria-live="off"><svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" pathLength="100"/><circle cx="20" cy="20" r="17" pathLength="100"/></svg>
      <b>${Math.ceil(left/1000)}</b></span>`;
}

export function oralRound(s,key,answers,left,mode,untimed,sound=true) {
  const at=answers.length+1,of=questionCount[key];
  const {line,seat,replies}=oralQuestion(s,key,answers);
  const voice=seat===1 && !s.flags?.independentChair?'advisor':'office';
  const title=examName(key);
  const expired=mode==='silence',paused=mode==='pause';
  const step=at===of?tr(`${at} / ${of} · Final answer sets the tone`,`第 ${at} 问 / 共 ${of} 问 · 定下策略`):
    tr(`Question ${at} / ${of}`,`第 ${at} 问 / 共 ${of} 问`);
  const actions=expired?
    `<p class="o-waiting" role="status">${silence(key)}</p>${primary('next',at===of?tr('Let them vote','请委员表决'):tr('Next question','听下一问'))}`:
    paused?`${primary('resume',tr('Resume','接着答'))}
      <div class="o-rules">${oralPace(key,untimed,s)}</div>
      ${button('brief',tr('Discard these answers and choose a strategy','放弃刚才的回答，直接选策略'),'o-back')}`:
    Object.entries(replies).map(([id,label],i)=>button('answer',
      `<span aria-hidden="true">${i+1}</span><b>${esc(label)}</b>`,'o-answer',`data-id="${id}" data-hotkey="${i+1}" data-index="${at}"`)).join('');
  return `<header class="o-top">
      <span>${roman(key)}${title}</span>${speaker(sound)}
      ${expired?'':paused?`<strong>${tr('Paused','已暂停')}</strong>`:button('pause',pause+tr('Pause','暂停'),'o-brief')}
    </header>
    <div class="o-cinema">
      <div class="o-projection"><canvas width="360" height="240" data-seat="${seat}" aria-hidden="true"></canvas></div>
    </div>
    <div class="o-desk">
      <div class="o-roll">
        <div class="o-question-top">
          <div><small>${step}</small><b class="ink-${voice}">${esc(examiner(s,seat))}</b></div>
          ${expired?`<strong>${tr('Time’s up','时间到')}</strong>`:clockFace(left,untimed)}
        </div>
        ${untimed?'':`<div class="o-track"><i></i></div>`}
        <h1 id="j-title" tabindex="-1">${esc(line)}</h1>
        <div class="o-actions">${actions}</div>
      </div>
    </div>`;
}

// The corridor is the only person in the room allowed to report the vote.
// In the journal a completed vote can also stamp its earlier transcript.
export function oralVerdict(s,page) {
  if(!page) return '';
  const pages=s.journey.pages;
  const corridor=page.kind==='corridor';
  const exam=corridor?pages[pages.indexOf(page)-1]:page;
  if(exam?.kind!=='exam') return '';
  const next=pages[pages.indexOf(exam)+1];
  const result=exam.ref==='waiting' && next?.kind==='corridor'?next.ref:exam.ref;
  const text={
    pass:tr('Passed','通过'),
    retake:tr('Retake','重考'),
    fail:tr('Not passed','未通过'),
    denied:tr('Not passed','未通过'),
    master:tr('MS exit','硕士离校'),
    revisions:tr('Revise','大改'),
    conditional:exam.key==='prelim'?tr('Conditional','有条件通过'):tr('Revise','修改再审'),
  }[result];
  if(!text) return '';
  const name={prelim:tr('Prelim','预考'),proposal:tr('Qual','资格考'),defense:tr('Defense','答辩')}[exam.key];
  return `<span class="o-seal ${result==='pass'?'o-pass':''}"><small>${name} · 214</small><strong>${text}</strong></span>`;
}
