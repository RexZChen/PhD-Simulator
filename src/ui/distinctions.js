import { play } from './sound.js';
import { distinctions, newDistinctions } from '../data/distinctions.js';
import { esc } from './helpers.js';
import { local, tr } from './reader-text.js';

// Sixteen-pixel rubber stamps. Use the paper's ink in the yearbook so even
// the bright sheets work without a dark badge panel pasted over them.
const stamps={
  laurel:'M1 4h2v3h2v2H3v2H2V9H1zM4 10h2v2h2v2H5v-2H4zM15 4h-2v3h-2v2h2v2h1V9h1zM12 10h-2v2H8v2h3v-2h1zM7 1h2v2h2v2h-1v3H8V7H6V5H5V3h2z',
  star:'M7 1h2v2h1v2h5v2h-2v2h-2v2h1v3h-2v-1H9v-1H7v1H6v1H4v-3h1V9H3V7H1V5h5V3h1z',
  paper:'M3 1h7v1h1v1h1v1h1v11H3zM5 3v10h6V6H9V3zM6 7h4v1H6zM6 10h4v1H6z',
  bars:'M1 13h14v2H1zM2 9h3v3H2zM7 6h3v6H7zM12 2h3v10h-3zM3 1h1v2h2v1H4v2H3V4H1V3h2z',
  bubble:'M2 2h12v1h1v8h-1v1H7v1H6v1H4v-2H2v-1H1V3h1zM3 4v6h10V4zM5 6h2v2H5zM9 6h2v2H9z',
  camera:'M1 5h4V3h6v2h4v9H1zM6 6v1H5v4h1v1h4v-1h1V7h-1V6zM7 8h2v2H7zM2 2h2v2H2z',
  pen:'M11 1h2v1h1v1h1v2h-2V4h-1V3h-1zM9 4h2v1h1v2h-1v1h-1v1H9v1H8v1H7v1H6v1H3v-3h1V9h1V8h1V7h1V6h1V5h1zM2 14h12v1H2z',
  mail:'M1 3h14v10H1zM3 6v5h10V6h-1v1h-2v1H9v1H7V8H6V7H4V6zM5 5v1h2v1h2V6h2V5z',
  people:'M3 2h4v1h1v3H7v1H3V6H2V3h1zM10 4h3v1h1v3h-4zM2 9h6v1h1v4H1v-4h1zM10 10h4v1h1v3h-4v-3h-1z',
  moon:'M6 1h3v1H7v2H6v3h1v2h2v1h4V9h2v2h-2v2h-2v1H5v-1H3v-2H2V9H1V6h1V4h2V2h2zM12 2h1v2h2v1h-2v2h-1V5h-2V4h2z',
  clock:'M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2zM6 3v1H4v2H3v4h1v2h2v1h4v-1h2v-2h1V6h-1V4h-2V3zM7 5h2v3h2v2H7z',
  key:'M10 1h4v1h1v5h-1v1h-4v1H9v1H8v1H7v3H5v-1H4v2H1v-3h1v-1h1v-1h1V9h1V8h1V7h1V6h1V3h2zM11 3v2h2V3z',
  plug:'M4 1h2v4h4V1h2v4h2v2h-1v2h-2v2H9v3h3v1H7v-4H5V9H3V7H2V5h2z',
  house:'M7 1h2v1h2v2h2v2h2v2h-2v7H3V8H1V6h2V4h2V2h2zM5 8v5h2V9h2v4h2V8z',
  bowl:'M1 8h14v2h-1v2h-2v1h-2v2H6v-2H4v-1H2v-2H1zM4 2h1v2H4v1h1v2H3V5H2V3h2zM9 6h2V4h2V2h2v2h-2v2h-2v1H9z',
  sprout:'M2 3h3v1h2v2h1V4h1V3h2V2h4v3h-1v2h-2v1H9v2h4v2h-1v3H4v-3H3v-2h4V8H4V7H2z',
};
function stamp({icon,priority}) {
  const tone=priority>=85?'gold':priority>=65?'blush':'mint';
  return `<span class="dist-pin dist-${tone}" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges">
    <path fill="currentColor" fill-rule="evenodd" d="${stamps[icon]||stamps.star}"/></svg></span>`;
}

const label=()=>tr('Hidden distinctions','隐藏勋章');
export function distinctionShelf(s,{yearbook=false}={}) {
  const items=distinctions(s);
  if(!items.length) return '';
  if(yearbook) {
    const shown=items.slice(0,3);
    return `<ul class="dist-strip" aria-label="${label()}">${shown.map(d=>
      `<li>${stamp(d)}<span>${esc(local(d.title))}</span></li>`).join('')}</ul>`;
  }
  return `<section class="dist-shelf"><h3>${label()} <span>${items.length}</span></h3>
    <ul>${items.map(d=>`<li>${stamp(d)}<div><strong>${esc(local(d.title))}</strong>
      <p>${esc(local(d.body))}</p><small>${esc(local(d.proof))}</small></div></li>`).join('')}</ul></section>`;
}

export function distinctionToast(item,extra=0) {
  if(!item) return '';
  return `<div class="dist-toast" role="status">${stamp(item)}<div>
    <small>${tr('Hidden distinction','隐藏勋章')}${extra>0?' +'+esc(extra):''}</small>
    <strong>${esc(local(item.title))}</strong></div></div>`;
}

export function distinctionNotice(before,s) {
  const items=newDistinctions(before,s);
  return distinctionToast(items[0],items.length-1);
}

export function showDistinction(root,before,s) {
  const picture=root.querySelector('.j-picture');
  if(!picture || !before?.program || !s?.program) return;
  const html=distinctionNotice(before,s);
  if(!html) return;
  if(!picture.closest('.j-still') && !['paper','sighting','exam'].includes(s.journey.pages.at(-1)?.kind)) play('badge');
  const notice=document.createElement('div');
  notice.className='dist-drop';
  notice.innerHTML=html;
  picture.append(notice);
  setTimeout(()=>notice.remove(),3300);
}
