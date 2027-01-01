import { replyPair } from '../data/buddy-replies.js';
import { sealedPaper } from '../data/story.js';
import { personName } from '../i18n/people.js';
import { shortLabel } from '../data/calendar.js';
import { local,tr } from './reader-text.js';
import { esc } from './helpers.js';
import { stillMode } from './reel.js';
import { appMark } from './app-marks.js';

export function postText(row) {
  return personName(row)+' · '+local(replyPair(row));
}
export function lastGoodbye(s) {
  return s.journey?.phone?.pings?.findLast(a=>['grad','leaving'].includes(a.topic));
}
export function labNote(s,row) {
  if(!row || sealedPaper(s)) return '';
  return `<div class="buddy-post" data-buddy-post="${row.topic}">
    <small>LabChat · <b>${esc(personName(row))}</b> · ${esc(shortLabel(row.month,s))}</small>
    <p>${esc(local(replyPair(row)))}</p></div>`;
}

export function buddyHistory(s) {
  if(sealedPaper(s)) return '';
  const notes=s.journey?.phone?.pings;
  if(!notes?.length) return '';
  return `<details class="buddy-history"><summary>${tr('Notes from labmates','同门发来的私信')} · ${notes.length}</summary>
    ${[...notes].reverse().map(n=>labNote(s,n)).join('')}</details>`;
}

// This bubble borrows the illustration, never a choice or a timer. If
// another scene intervenes the full line is still in the LabChat DM list.
export function showBuddy(root,before,s,settings) {
  const post=s.journey?.phone?.pings?.at(-1);
  if(!post || post.page<=before.journey.pages.length || post.note!=null ||
      s.phase!=='playing' || sealedPaper(s) || settings.buddy===false || stillMode(settings)) return;
  const slot=root.querySelector('.v-screen,.j-picture');
  if(!slot || slot.clientHeight<123 || root.querySelector('.modal,.reel[open],.j-new-post,.j-decision,.dist-drop,.j-stat-pop,'+
    '[data-scene=interview],[data-scene=exam],[data-scene=photoExit],[data-scene=corridor]')) return;
  const bubble=document.createElement('button');
  bubble.type='button';
  bubble.className='buddy-bubble';
  bubble.dataset.action='journey-buddy';
  bubble.dataset.service='slack';
  bubble.setAttribute('aria-haspopup','dialog');
  bubble.innerHTML=`${appMark('slack')}<span><b>LabChat · ${tr('Direct message','私信')}</b>
    <small>${esc(personName(post))}</small></span>`;
  const time=()=> {
    if(!slot.isConnected || slot.querySelector('.j-film,.reel,.cut-in') || document.hidden) return;
    if(root.querySelector('.modal,.reel[open],.j-new-post,.j-decision,.dist-drop,.j-stat-pop')) return;
    const picture=slot.matches('[role=button]');
    // Artwork is itself a keyboard control. Keep the DM next to it,
    // otherwise a click can both open chat and pet the cat underneath.
    const host=picture?slot.offsetParent:slot;
    if(!host) return;
    host.append(bubble);
    const align=()=>{
      if(!picture) return;
      const w=slot.clientWidth,h=slot.clientHeight;
      bubble.style.maxWidth=Math.round(w*.92)+'px';
      bubble.style.right=host.clientWidth-slot.offsetLeft-Math.round(w*.96)+'px';
      bubble.style.bottom=host.clientHeight-slot.offsetTop-Math.round(h*.91)+'px';
      if(bubble.offsetHeight>h-52) bubble.remove();
    };
    align();
    if(!bubble.isConnected) return;
    const resize=picture && typeof ResizeObserver==='function' && new ResizeObserver(align);
    if(resize) resize.observe(slot);
    const close=()=>{bubble.remove();if(resize) resize.disconnect();};
    const end=()=>{if(!bubble.matches(':focus,:hover') || !bubble.isConnected) close();else setTimeout(end,800);};
    setTimeout(end,5800);
    bubble.addEventListener('blur',close);
  };
  setTimeout(time,1640);
}
