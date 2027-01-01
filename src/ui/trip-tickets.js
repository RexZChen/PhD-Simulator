import { shortLabel } from '../data/calendar.js';
import { cities } from '../data/conference.js';
import { conferenceVisits,footprint } from '../data/footprint.js';
import { atlasArt } from './atlas-art.js';
import { t } from '../i18n/index.js';
import { paint } from './pixel-campus.js';
import { postcard,animatePostcard } from './postcards.js';

export function paintTickets(root,s) {
  const f=footprint(s);
  const atlas=root.querySelector('canvas[data-atlas]');
  if(atlas) atlasArt(paint(atlas,s.seed),f,0);
  for(const canvas of root.querySelectorAll('canvas[data-visit]')) {
    const trip=f.trips[Number(canvas.dataset.visit)];
    const art=paint(canvas,s.seed+(trip.month||0));
    const visit={player:s.player,trip};
    postcard(art,visit);
    animatePostcard(art,visit,null,96,0);
  }
}

// The ticket is a local keepsake. Leave the student's name, finances and
// other people out of a picture a player might choose to share.
export function saveTicket(button,s) {
  const panel=button.closest('.xa-ticket');
  const picture=panel?.querySelector('canvas[data-visit]');
  const i=Number(picture?.dataset.visit);
  const v=conferenceVisits(s)[i];
  if(!v || !picture || button.dataset.id!==String(i)) return;
  const canvas=document.createElement('canvas');
  canvas.width=1152; canvas.height=876;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff5db'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(picture,36,36,1080,720);
  ctx.fillStyle='#1f2c4a'; ctx.font='bold 54px system-ui, sans-serif';
  ctx.fillText(t(cities[v.cityId].name),38,833,608);
  ctx.textAlign='right'; ctx.font='bold 29px system-ui, sans-serif';
  ctx.fillText([v.venue,v.month==null?'':shortLabel(v.month,s)].filter(Boolean).join('  •  '),1114,829,438);
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');
  link.download=`phd-${v.cityId}-${i+1}.png`;
  document.body.append(link);
  try {link.click();} finally {link.remove();}
}
