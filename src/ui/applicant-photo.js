import { backgrounds,topics } from '../data/catalog.js';
import { countryNames,origin } from '../data/tradition.js';
import { playerName } from '../i18n/people.js';
import { t } from '../i18n/index.js';
import { printPhoto } from './instant-photo.js';
import { openReel,stillMode } from './reel.js';
import { money } from './helpers.js';
import { local,tr } from './reader-text.js';
import { play } from './sound.js';

// The dossier and the dinner both describe the draw already in this
// bookmark. Opening the cover never rolls a new background.
const labels=[
  ['From','来自'],['Background','经历'],['Research','想研究'],['On hand','手头有'],
];
export function photoFacts(s) {
  const {profile,stats}=s.player;
  const code=origin(s);
  const known=code && code!=='other'?local(countryNames[code]):'';
  const from=profile.international?[known,tr('International','国际生')].filter(Boolean).join(' · '):
    known || tr('Domestic student','本地学生');
  return [from,t(backgrounds[profile.background].name),t(topics[profile.topic]),money(stats.money)];
}
const timing=[0,1540,3060,4650,6450];
const duration=8930;
const symbols=[
  'M5 1h6v1H5zM3 2h3v2H3zm7 0h3v2h-3zM2 4h3v7H2zm9 0h3v7h-3zM4 10h8v2H4zm2 2h4v2H6zm1 2h2v1H7zM5 3h6v2H5zm0 5h6v3H5z',
  'M1 4h3v1H1zm3-1h3v2H4zm3-1h3v4H7zm3 1h3v3h-3zm3 1h3v2h-3zM1 5h15v2H1zm3 2h9v1H4zm2 1h5v1H6zm-2 2h3v1h3v-1h3v3H4zm10-3h1v5h-1zm-1 4h3v2h-3z',
  'M6 1h5v2H6zM5 3h7v4H5zm-2 3h3v3H3zm8 0h2v4h-2zM3 9h6v2H3zm6 2h2v2H9zm-5 1h9v2H4zm3-5h2v1H7zm0-6h3v1H7z',
  'M1 3h12v2H3v1h12v3h-5v3h5v2H1zm10 7h4v1h-4z',
];
const icon=i=>`<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="${symbols[i]}"/></svg>`;

export function showApplicant(root,s,settings,source) {
  if(!s?.player || !source && stillMode(settings)) return false;
  const skip=source?tr('Close','关闭'):tr('Skip','跳过');
  const title=tr('Photo booth','你的申请照');
  const body=`<section class="id-counter">
    <div class="id-head"><strong>${title}</strong><span>01 / 05</span>
      <button type="button" class="reel-close" data-reel="close">${skip} ✕</button></div>
    <div class="id-slip">
      <div class="id-shot"><canvas width="320" height="132" aria-hidden="true"></canvas></div>
      <h2 class="id-name"></h2>
      <dl class="id-rows">${labels.map((pair,i)=>
        `<div data-line="${i}" aria-hidden="true"><dt>${icon(i)}${local(pair)}</dt><dd></dd></div>`).join('')}</dl>
    </div>
    <div class="id-bench" aria-live="polite" aria-atomic="true"></div>
    <footer><button type="button" data-reel="pause"></button>
    <button type="button" data-reel="advance" autofocus></button></footer>
  </section>`;
  const facts=photoFacts(s);
  const name=playerName(s);
  let current=-1,mode='',replay=false;
  const next=(control,api)=>{
    if(control==='advance') {
      if(current===facts.length) return api.close();
      api.seek(timing[current+1],api.running);
    } else if(control==='pause') {
      if(source && !replay) { replay=true;current=-1;api.seek(0,true); }
      else api.seek(api.elapsed,!api.running);
    }
  };
  return openReel(root,{kind:'photo',title,body,settings,source,controls:next,
    key:(key,api)=>{
      if(key==='ArrowRight') next('advance',api);
      else if(key==='ArrowLeft') {
        replay=true;api.seek(timing[Math.max(0,current-1)],false);
      } else if(key==='p') next('pause',api);
      else return false;
      return true;
    },
    frame:(d,ms,api)=>{
      if(ms>=duration) {
        if(!source) return api.close();
        replay=false;return api.seek(0,false);
      }
      const full=api.still || source && !replay;
      if(full && api.running) return api.seek(0,false);
      const n=full?facts.length:timing.findLastIndex(t=>ms>=t);
      if(current!==n) {
        current=n;
        if(!full) play(n===0?'shutter':n===4?'stamp':'pencil');
        d.dataset.revealed=String(n+1);
        d.querySelector('.id-head span').textContent='0'+(n+1)+' / 05';
        d.querySelector('.id-name').textContent=name;
        const rows=d.querySelectorAll('.id-rows div');
        rows.forEach((row,i)=>{
          row.classList.toggle('id-read',i<n);
          row.classList.toggle('id-latest',i===n-1);
          row.setAttribute('aria-hidden',String(i>=n));
          // Reserve the final line breaks so the button stays under the
          // player's thumb when a long field appears.
          row.querySelector('dd').textContent=facts[i];
        });
        d.querySelector('.id-bench').textContent=n===4?
          tr('Dinner first. Application fees can wait.','申请费明天再心疼。先吃饭。'):
          n===3?tr('Your friend nods. “In English?”','朋友点了点头。没听懂。'):
          n===2?tr('One page on a résumé. It took years.','简历上一行字。写了好几年。'):
          n===1?tr('“So, how far from home is that?”','“那回家得坐多久的车？”'):
          tr('“Try to look well rested.”','“尽量拍得像睡够了。”');
        d.querySelector('[data-reel=advance]').textContent=n===4?
          source?tr('Close','关闭'):tr('Dinner →','开饭 →'):tr('Next detail →','下一项 →');
      }
      const now=api.still?'static':full?'again':api.running?'pause':'play';
      if(mode!==now) {
        mode=now;
        const pause=d.querySelector('[data-reel=pause]');
        pause.hidden=api.still;
        pause.textContent=full?tr('↻ Replay','↻ 重看'):api.running?tr('Ⅱ Pause','Ⅱ 暂停'):tr('▷ Resume','▷ 继续');
      }
      printPhoto(d.querySelector('canvas'),s,full?7550:ms,n);
    },
  });
}
