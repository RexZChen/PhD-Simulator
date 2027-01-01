import { shortLabel } from '../data/calendar.js';
import { cities } from '../data/conference.js';
import { footprint } from '../data/footprint.js';
import { atlasArt } from './atlas-art.js';
import { t } from '../i18n/index.js';
import { paint } from './pixel-campus.js';
import { homeScene } from './flight-art.js';
import { tr } from './reader-text.js';
import { routeCodes } from './footprint.js';
import { postcard,animatePostcard } from './postcards.js';

export function paintTickets(root,s) {
  const f=footprint(s);
  const atlas=root.querySelector('canvas[data-atlas]');
  if(atlas) atlasArt(paint(atlas,s.seed),f,0);
  for(const canvas of root.querySelectorAll('canvas[data-home]')) {
    const route=f.routes.find(r=>r.kind==='home' && r.visit===Number(canvas.dataset.home));
    if(route) homeScene(paint(canvas,s.seed+route.month),s,.83,route.to.occasion);
  }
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
  const panel=button.closest('.xa-postcard');
  const picture=panel?.querySelector('canvas');
  if(!picture) return;
  const f=footprint(s);
  const i=Number(picture.dataset.visit);
  const visit=Number(picture.dataset.home);
  const home=f.routes.find(r=>r.kind==='home' && r.visit===visit);
  const v=home?.to || f.trips[i];
  if(!v || button.dataset.id!==(home?'home-'+visit:String(i))) return;
  const canvas=document.createElement('canvas');
  canvas.width=1152; canvas.height=876;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff5db'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(picture,36,36,1080,720);
  ctx.fillStyle='#1f2c4a'; ctx.font='bold 54px system-ui, sans-serif';
  ctx.fillText(home?tr('Home','家'):t(cities[v.cityId].name),38,833,608);
  ctx.textAlign='right'; ctx.font='bold 29px system-ui, sans-serif';
  const codes=routeCodes(home||f.routes.find(r=>r.tripIndex===i));
  ctx.fillText([v.venue,v.month==null?'':shortLabel(v.month,s)].filter(Boolean).join('  •  '),1114,codes?807:829,438);
  if(codes) {
    ctx.fillStyle='#196778';ctx.font='bold 34px monospace';
    ctx.fillText(codes,1114,850,438);
  }
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');
  link.download=home?`phd-home-${visit}.png`:`phd-${v.cityId}-${i+1}.png`;
  document.body.append(link);
  try {link.click();} finally {link.remove();}
}
