import { companion, vetFees, replacement } from '../data/pets.js';
import { canPlan, plans, monthFor, slots } from '../data/agenda.js';
import { shortLabel, calendarOf, SHORT } from '../data/calendar.js';
import { entryText } from '../engine/state.js';
import { tr, local } from './reader-text.js';
import { esc } from './helpers.js';
import { activeSlot,inProgress } from './calendar-views.js';

export const hasPet=s=>!!(s && companion(s));

const heart='<path fill="#f36464" d="M1 0h3v1h2V0h3v1h1v4H9v1H8v1H7v1H6v1H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#fff9cd" d="M1 1h2v1H2v1H1z"/>';
const ball='<path fill="#483446" d="M3 0h5v1h2v2h1v5h-1v2H8v1H3v-1H1V8H0V3h1V1h2z"/><path fill="#bbd642" d="M3 1h5v1h1v1h1v5H9v1H8v1H3V9H2V8H1V3h1V2h1z"/><path fill="#fffee6" d="M1 3h3v1h2v2h1v2h1v2H6V7H5V5H3V4H1zM6 2h2v1H6z"/>';

// The room is on a 152 × 78 pixel grid. Moving parts have their own pivots
// so a blink, a wag and a tap can play together without a running game clock.
function room(night) {
  return `<path fill="${night?'#be9099':'#ffdba2'}" d="M0 0h152v78H0z"/>
    <path d="M0 2h152" stroke="#ad6b58" stroke-width="4" stroke-dasharray="2 7" opacity=".23"/>
    <path fill="${night?'#a27788':'#eca077'}" d="M0 46h152v32H0z"/>
    <path fill="#814454" d="M0 44h152v2H0zm0 6h152v1H0z"/>
    <path fill="#cb795c" d="M0 46h152v4H0z"/>
    <path fill="#ffe2a6" d="M0 46h152v1H0z"/>
    <path d="M0 58h152M0 69h152M14 51v7m9 0v11m-14 0v10m121-28v7m13 0v11m-21 0v9m-84-9v9" fill="none" stroke="#974e55" opacity=".52"/>
    <path fill="#ffe7a7" opacity=".4" d="M1 60h16v1H1zm26 12h16v1H27zm100 0h15v1h-15zM12 53h21v1H12zm97 1h8v1h-8z"/>
    <g transform="translate(9 5)">
      <path fill="#9c5452" d="M1 0h42v33h2v4H0v-4h1z"/>
      <path fill="#ffe5b5" d="M3 1h38v33H3zM1 34h43v2H1z"/>
      <path fill="${night?'#343976':'#85d5f1'}" d="M5 3h34v28H5z"/>
      ${night?`<path fill="#fff2b0" d="M10 6h4v2h-2v4h2v2h4v2h-8v-2H8V8h2zm18 0h2v2h-2zm7 7h1v1h-1zm-20 6h2v2h-2z"/>
        <path fill="#222454" d="M5 24h7v3h5v-6h9v3h4v-7h6v5h3v9H5z"/>
        <path fill="#ffa465" d="M31 19h2v2h-2zm3 6h2v2h-2zm-15-2h2v2h-2zM7 26h2v2H7z"/>`:
        `<path fill="#fff9e0" d="M6 10h4V8h3V6h5v2h3v2h5v3H6zm21 6h3v-2h5v2h4v3H27z"/>
        <path fill="#6ba787" d="M5 20h5v-2h6v4h4v5h8v-4h5v-3h6v11H5z"/>
        <path fill="#a2c65a" d="M5 24h7v2h3v2h13v-2h6v-3h5v8H5z"/>`}
      <path fill="#fff1d2" d="M21 2h2v29h-2zM4 16h36v2H4z"/>
      <path fill="#c46155" d="M-1 0H9v11H7v6H5v4H4v3h3v9H-1zM36 0h9v33h-7v-8h2v-5h-2v-6h-2z"/>
      <path fill="#ff9270" d="M0 0h7v10H5v6H3v3H0zm0 23h3v9H0zM38 0h5v19h-2v-6h-3zm3 25h3v7h-3z"/>
    </g>
    <g transform="translate(107 7)">
      <path fill="#92494c" d="M-1 16h42v3h-5v4h-3v-4H6v4H3v-4h-4z"/>
      <path fill="#522e47" d="M2 3h6v13H2zm7-2h6v15H9zm7 4h4v11h-4z"/>
      <path fill="#5badaa" d="M3 4h4v11H3z"/><path fill="#dc555d" d="M10 2h4v13h-4z"/>
      <path fill="#f1b653" d="M17 6h2v9h-2zM3 7h4v1H3zm7-2h4v2h-4z"/>
      <path fill="#438358" d="M29 12V6h-4V4h-2V1h4v2h3v3h2V1h2v-2h5v4h-2v2h-3v2h6v3h-4v2z"/>
      <path fill="#95bd49" d="M34 1h3v2h-3zm-9 0h2v2h-2zm9 7h4v1h-4z"/>
      <path fill="#b85b4f" d="M25 9h12v3h-1v4H26v-4h-1z"/>
      <path fill="#ffad6e" d="M26 10h10v1H26zm1 3h5v2h-5z"/>
    </g>
    <g transform="translate(8 43)">
      <path fill="#813d44" d="M0 0h21v20H0zm19 1h11v18H19z"/>
      <path fill="#eb9a58" d="M1 2h19v17H1z"/><path fill="#bf6951" d="M21 2h8v16h-8z"/>
      <path fill="#ffca7e" d="M0 0h30v2H0zM9 2h4v6H9z"/>
      <path fill="#fff2bd" d="M3 10h8v6H3z"/><path fill="#8c4f4e" d="M4 11h6v1H4zm0 2h4v1H4z"/>
    </g>
    <g transform="translate(120 44)">
      <path fill="#723d47" d="M0 2h5V1h1V0h3v2h1v2h2v3h4V4h2V1h2V0h3v2h2v3h1v2h2v7h-2v3H0v-3h-2V7h2z"/>
      <path fill="#ed934b" d="M3 5h4V3h1v3h2v2h8V5h2V3h2v3h2v3H2z"/>
      <path fill="#f4d379" d="M0 8h26v3H0z"/><path fill="#5499a0" d="M0 11h26v2h-2v3H3v-3H0z"/>
      <path fill="#acd7ad" d="M4 12h7v2H4z"/>
    </g>
    <ellipse cx="76" cy="63" rx="47" ry="11" fill="#9b5453"/>
    <ellipse cx="76" cy="61" rx="47" ry="11" fill="#fff3ba"/>
    <ellipse cx="76" cy="61" rx="45" ry="10" fill="#5bada4"/>
    <ellipse cx="76" cy="61" rx="41" ry="8" fill="#7cd4bd"/>
    <ellipse cx="76" cy="61" rx="29" ry="5" fill="#39858a"/>`;
}

function face(dog) {
  const ears=dog?
    `<path fill="#42283b" d="M-19-9h9v9h-2v12h-2v2h-9v-2h-2V1h1v-5h2v-3h3zm38 0h-9v9h2v12h2v2h9v-2h2V1h-1v-5h-2v-3h-3z"/>
     <path fill="#b46645" d="M-19-7h6V6h-2v6h-7V0h1v-4h2zm38 0h-6V6h2v6h7V0h-1v-4h-2z"/>
     <path fill="#e49852" d="M-19-6h4v2h-3v3h-2v-3h1zm38 0h-4v2h3v3h2v-3h-1z"/>`:
    `<path fill="#42283b" d="M-17 0v-17h2v-2h4v2h3v2h3v3h2V0zm34 0v-17h-2v-2h-4v2H8v2H5v3H3V0z"/>
     <path fill="#fba347" d="M-15-1v-16h3v2h3v2h2v3h2v9zm30 0v-16h-3v2H9v2H7v3H5v9z"/>
     <path fill="#f56d70" d="M-14-6v-8h2v2h2v2h2v4zM14-6v-8h-2v2h-2v2H8v4z"/>`;
  return `<g class="pt-face">
    ${ears}
    <path fill="#42283b" d="M-18-5h2v-4h4v-3h6v-1H6v1h6v3h4v4h2V5h-2v4h-4v2H7v2H-7v-2h-5V9h-4V5h-2z"/>
    <path fill="${dog?'#fff4cf':'#ffb249'}" d="M-16-4h2v-4h3v-2h5v-1H6v1h5v2h3v4h2v8h-2v4h-3v2H6v1H-6v-1h-5V8h-3V4h-2z"/>
    ${dog?`<path fill="#e48b42" d="M1-11h5v1h5v2h3v4h2v8h-2v2H7V4H3V-5H1z"/>`:
      `<path fill="#dc6731" d="M-6-10h3v4h-3zm5-1h3v7h-3zm5 1h3v4H4zM-16-2h4v2h-4zm28 0h4v2h-4z"/>
       <path fill="#42283b" d="M-23 2h6v1h-6zm1 5h6v1h-6zm39-5h6v1h-6zm-1 5h6v1h-6z"/>`}
    <path fill="#fff8d9" d="M-9 4h4V2H5v2h4v5H6v2H-6V9h-3z"/>
    <path fill="#f88177" d="M-14 4h5v2h-5zm23 0h5v2H9z"/>
    <g class="pt-eyes">
      <path fill="#362034" d="M-11-3h5v6h-5zm17 0h5v6H6z"/>
      <path fill="#fff" d="M-10-2h2v2h-2zM7-2h2v2H7z"/>
    </g>
    <path class="pt-smile" fill="#42283b" d="M-12 0h1v-1h5v1h1v2h-2V1h-3v1h-2zM5 0h1v-1h5v1h1v2h-2V1H7v1H5z"/>
    ${dog?`<path fill="#42283b" d="M-4 3h8v3H2v1H1v1h2v4H2v1h-4v-1h-1V8h2V7h-1V6h-2z"/>
      <path fill="#ff7076" d="M-2 8h4v4h-4z"/>`:
      `<path fill="#ac4a4b" d="M-2 3h4v2H1v1h2V5h1v2H1V6h-2v1h-3V5h1v1h2V5h-1z"/>`}
  </g>`;
}

function portrait(dog,night) {
  const coat=dog?'#ffe5ac':'#f59939';
  return `<svg viewBox="0 0 152 78" shape-rendering="crispEdges" aria-hidden="true">
    ${room(night)}
    <g transform="translate(76 31)">
      <g class="pt-animal">
        <g transform="translate(12 25)">
          <g class="pt-tail">
            <path fill="#42283b" d="M0 1h10v-3h4v-6h-2v-5h2v-2h7v2h2v12h-2v5h-4v3H0z"/>
            <path fill="${coat}" d="M0 3h11V0h5v-9h-2v-4h6v2h1v9h-2v5h-4v2H0z"/>
            <path fill="#fff4ce" d="M14-13h6v2h1v3h-6v-1h-1z"/>
          </g>
        </g>
        <path fill="#42283b" d="M-12 8h24v6h2v6h2v4h2v6h-2v2h-33v-2h-2v-6h2v-4h2v-6h3z"/>
        <path fill="${coat}" d="M-10 10h20v6h2v7h3v6h-30v-6h3v-7h2z"/>
        <path fill="#fff5ce" d="M-6 10H6v9h2v10H-8V19h2z"/>
        <path fill="#42283b" d="M-11 9h22v6h-8v3h-6v-3h-8z"/>
        <path fill="#178989" d="M-10 11h20v3h-20z"/>
        <path fill="#ffd34c" d="M-2 13h4v4h-4z"/>
        ${face(dog)}
        <g class="pt-note">
          <path fill="#452a48" d="M-17 19H17v1h3v11h-2v2h-36v-2h-2V20h3z"/>
          <path fill="#fffef0" d="M-16 20h32v1h2v10h-36V21h2z"/>
          <path fill="#709cb5" d="M-5 22H6v2H-5zm-6 4h22v1h-22zm1 2H7v1h-17z"/>
        </g>
        <path fill="#42283b" d="M-14 26h2v-2h7v2h2v6h-11zm17 0h2v-2h7v2h2v6H3z"/>
        <path fill="#fff6d8" d="M-12 27h1v-1h5v1h1v3h-7zm17 0h1v-1h5v1h1v3H5z"/>
      </g>
    </g>
    <g transform="translate(42 54)"><g class="pt-ball">${ball}</g></g>
    <g transform="translate(94 7)"><g class="pt-love">${heart}</g></g>
  </svg>`;
}

const reactions={
  cat:{
    rub:[
      ['Purring louder than your laptop.','呼噜声盖过了电脑风扇。'],
      ['Left ear. A little lower. There.','左耳后面。再低点。对。'],
      ['You stopped. Chair would like to appeal.','停了？主任拍了拍你的手，要求续钟。'],
      ['Chair has put your hand on the tenure track.','这只手，主任打算长聘。'],
    ],
    ball:[
      ['You throw. You fetch. Chair supervises.','你扔，你捡。主任负责看。'],
      ['One paw. No further comment.','出了一爪。今天的运动量够了。'],
      ['The box the ball came in still ranks first.','球评完了。第一名还是装球的纸盒。'],
    ],
    draft:[
      ['Your paper is now under Chair.','主任把整篇论文压在了爪下。'],
      ['“Nice and warm. Print another one.”','“热乎的。再打印两张。”'],
      ['One footnote. Four little toes.','页脚多了个梅花印。'],
      ['Chair has declined to move.','退稿理由：这张纸我还要睡。'],
    ],
  },
  dog:{
    rub:[
      ['Tail cleared for takeoff.','尾巴马上就要甩出升力了。'],
      ['Two ears. Equal time, please.','还有一只耳朵，别偏心。'],
      ['A wet nose votes to extend office hours.','手心一湿。大修要求加钟。'],
      ['Major would like to renew your lease.','大修单方面续签了你的饲养合同。'],
    ],
    ball:[
      ['Again. Again. Again.','再来。再来。再来！'],
      ['The ball is back. So is your entire audience.','球回来了。全体观众也回来了。'],
      ['One more rep and you can call it a study.','再扔一次。大修说样本量还不够。'],
    ],
    draft:[
      ['Major Revision has entered the chat.','大修看了看标题。建议大修。'],
      ['Page limit met. Check for teeth marks.','论文终于没超页数了。缺的那角在嘴里。'],
      ['“Walk me through it.” Emphasis on walk.','“边走边讲吧。”大修对“走”字很坚持。'],
      ['Your first reader thinks you’re brilliant.','大修没听懂，还是觉得你很厉害。'],
    ],
  },
};

// These taps are just between the player and the pet. Each action has its
// own line rotation, scoped to this copy of the app, even across rapid taps.
export function petTap(button) {
  const app=button.closest('.pt-app');
  const action=button.dataset.touch;
  const lines=app && reactions[app.dataset.animal]?.[action];
  if(!Array.isArray(lines)) return;
  const turn=Number(app.dataset[action]||0);
  app.querySelector('[role=status]').textContent=local(lines[turn]);
  app.dataset[action]=(turn+1)%lines.length;
  // Restart the short gesture even if the player repeats the same button.
  delete app.dataset.play;
  void app.offsetWidth;
  app.dataset.play=action;
}

const picture=(art,size=11)=>`<svg width="16" height="16" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true">${art}</svg>`;
const note='<path fill="#49324a" d="M1 0h7v1h1v1h1v9H1z"/><path fill="#fffdf3" d="M2 1h5v2h2v7H2z"/><path fill="#288f93" d="M3 4h5v1H3zm0 2h5v1H3zm0 2h3v1H3z"/>';
const touch=(action,label,icon)=>`<button type="button" data-action="journey-pet-tap" data-touch="${action}">${picture(icon)}${label}</button>`;

function since(s,month) {
  if(!Number.isInteger(month) || month>s.month) return '';
  const n=s.month-month;
  if(!n) return tr('Just moved in','刚到家');
  return tr(`${n} month${n===1?'':'s'} together`,`一起住了 ${n} 个月`);
}

// Use the same records as the adoption scene. Older desktop adoptions
// only have an event log entry, and some old saves have no surviving date.
function records(s,pet,dog) {
  const pages=s.journey?.pages||[];
  const page=pages.find(p=>p.kind==='roommate' && p.choice===(dog?'dog':'cat'));
  const adoption=page || (!dog && s.history?.findLast(h=>h.i18n?.ev==='pet' && h.i18n.ch==='adopt'));
  const entries=[];
  function add(p,label,price) {
    const text=Number.isInteger(p.note) && s.history?.[p.note];
    const date=Number.isInteger(p.month)?shortLabel(p.month,s):'';
    const line=`<span>${label}</span><small>${date}</small>${price?`<b>$${price}</b>`:''}`;
    entries.push(text?`<details><summary>${line}</summary><p>${esc(entryText(s,text))}</p></details>`:
      `<div>${line}</div>`);
  }
  if(adoption) add(adoption,tr('Adoption','接回家'),pet.adoption);
  for(const p of pages) {
    if(p.kind!=='petCare') continue;
    if(dog && p.key==='walk') {
      const hire=p.choice==='pay';
      add(p,hire?tr('Dog walker','请人代遛'):p.choice==='friend'?tr('A friend helped','朋友帮忙遛狗'):tr('Park walk','一起逛公园'),hire?25:0);
    }
    if(dog && p.key==='vet') add(p,tr('Vet visit','看兽医'),vetFees[p.choice]);
    if(!dog && ['monitor','cable'].includes(p.key)) {
      const bought=p.choice==='buy';
      const label=p.key==='monitor'?(bought?tr('New monitor','换显示器'):tr('Borrowed monitor','借显示器')):
        (bought?tr('New cable','换线'):tr('Borrowed cable','借线'));
      add(p,label,bought?replacement[p.key]:0);
    }
  }
  return {elapsed:since(s,adoption?.month),entries:entries.join('')};
}

function calendar(s,name) {
  const play=plans(s).filter(a=>a.id==='pet');
  const kept=play.filter(a=>a.result==='done' || a.result==='short').length;
  const next=play.find(a=>!a.result);
  let upcoming='';
  if(next) {
    const {month}=calendarOf(monthFor(next.week),s);
    const day=tr(SHORT[month-1]+' '+next.day,month+' 月 '+next.day+' 日');
    const status=activeSlot(s,next)?inProgress(s,next):tr('Next playdate','下次陪玩');
    upcoming=status+' · '+day+' · '+slots[next.slot];
  }
  const link=s.milestones && canPlan(s)?
    `<button type="button" class="pt-plan" data-action="journey-extra-link" data-id="pet">
      ${next?tr('View in calendar','去日历查看'):tr('Schedule time with '+name,'安排时间陪'+name)} <span aria-hidden="true">→</span>
    </button>`:'';
  const lines=[kept?tr(kept+' playdate'+(kept===1?'':'s')+' kept','已陪玩 '+kept+' 次'):'',upcoming].filter(Boolean);
  return link+(lines.length?`<p class="pt-plans">${lines.join(' · ')}</p>`:'');
}

export function petView(s) {
  if(!hasPet(s)) return '';
  const pet=companion(s),name=local(pet.name),dog=!!s.flags.dog;
  const {elapsed,entries}=records(s,pet,dog);
  const night=s.journey?.live?.minute>=1080;
  const title=dog?tr('Lab retriever','遛弯办主任'):tr('Dept. of Naps','纸箱学院院长');
  const greeting=dog?tr('“Did somebody say walk?”','“刚刚是不是有人说了个‘遛’？”'):
    tr('“I saved your seat. You can stand.”','“椅子替你暖好了。站着写吧。”');
  return `<section class="pt-app" data-animal="${dog?'dog':'cat'}">
    <header class="pt-profile">
      <div><h3>${name}</h3><span>${title}</span></div>
      ${elapsed?`<strong>${picture(heart,10)}${elapsed}</strong>`:''}
    </header>
    <div class="pt-toy">
      <button type="button" class="pt-screen" data-action="journey-pet-tap" data-touch="rub" aria-label="${tr('Pet '+name,'摸摸'+name)}">
        ${portrait(dog,night)}
      </button>
      <p class="pt-speech" role="status" aria-atomic="true">${greeting}</p>
      <div class="pt-keys">
        ${touch('rub',tr('Chin rub','挠下巴'),heart)}
        ${touch('ball',tr('Toss ball','扔个球'),ball)}
        ${touch('draft',tr('Show draft','递论文'),note)}
      </div>
    </div>
    ${calendar(s,name)}
    <div class="pt-log">
      <h4>${tr('Life together','同居日记')}</h4>
      <div><span>${tr('Supplies in food budget','用品已计入伙食费')}</span>
        <b>${tr('$'+pet.monthly+'/mo','$'+pet.monthly+' / 月')}</b></div>
      ${entries}
    </div>
  </section>`;
}
