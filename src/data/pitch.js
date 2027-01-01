import { topicsForPitch, pitchTitle, validPitch } from './topic-cards.js';
import { validFollow, directions, openPlan } from './future-work.js';

export const pitchLimit=20000;
export const pitchStage=desk=>desk.words.indexOf('-');
export const readyPitch=desk=>pitchStage(desk)<0;
export const pitchCode=desk=>desk.words+desk.style;
export const pitchNumber=s=>s.projects.filter(p=>p.kind==='main' && !p.prior).length+1;
// On a new run the first meeting already has a usable idea. A working
// draft always takes precedence, even if the player hasn't signed it yet.
// This doesn't draw from the simulation RNG or revise old transcripts.
export function openingWords(s) {
  if(s.topicDesk || s.journey?.vitalsFrom==null || !Object.hasOwn(topicsForPitch,s.player.profile.topic) ||
     s.journey.pages.some(p=>p.kind==='labLoop') || pitchNumber(s)!==1) return;
  const n=((s.seed^(s.seed>>>12))+(s.journey.sceneSet||0)*13)>>>0;
  return (n%64).toString(4).padStart(3,'0');
}
export const askForPitch=(s,settings)=>settings.pitchPapers??
  !!(s?.topicDesk?.signed || s?.journey?.slide?.key==='proposal' || s?.journey &&
    (openPlan(s) || s.journey.pages.some(p=>p.pitch) || openingWords(s)));

// Three face-up cards from each set of four. Re-dealing rotates the fourth
// into the hand. Drawing, deliberating and editing never consume game RNG.
export function pitchHand(s,desk,stage=pitchStage(desk)) {
  // The opening problem is always playable. Later suggestions visit all
  // 64 trios in a seed-specific order before the first exact repeat.
  const seed=(s.seed^(s.seed>>>12)^(s.journey?.sceneSet||0))>>>0;
  const stride=[21,27,37,43][seed%4];
  const lead=((desk.number-1)*stride>>stage*2)&3;
  const offset=(seed+stage+desk.number)%3;
  const order=[lead,...[0,1,2].map(n=>(lead+1+(offset+n)%3)%4)];
  return [0,1,2].map(n=>order[(n+desk.deal)%4]);
}

export function validPitchDesk(s,d) {
  return !!(d && typeof d==='object' && Object.keys(d).every(k=>
    ['number','words','style','deal','left','timed','filled','signed','source','signedSource'].includes(k)) &&
    Object.hasOwn(topicsForPitch,s.player.profile.topic) && d.number===pitchNumber(s) &&
    typeof d.words==='string' && /^[0-3-]{3}$/.test(d.words) &&
    [0,1,2].includes(d.style) && [0,1,2,3].includes(d.deal) &&
    Number.isInteger(d.left) && d.left>=0 && d.left<=pitchLimit && typeof d.timed==='boolean' &&
    (d.left>0 || !d.timed || readyPitch(d)) &&
    ['','help','time'].includes(d.filled) && (!d.filled || readyPitch(d)) &&
    (d.signed===undefined || validPitch(d.signed)) &&
    (d.source===undefined || typeof d.source==='string' && directions(s).some(p=>p.id===d.source)) &&
    (d.signedSource===undefined || validFollow(s,d.signedSource,d.signed)));
}

export function validPitchBooks(s) {
  if(s.topicDesk!==undefined && !validPitchDesk(s,s.topicDesk)) return false;
  const used=new Set();
  for(const [i,p] of s.projects.entries()) {
    if(p.fromPaper!==undefined && !validFollow(s,p.fromPaper,p.pitch,i)) return false;
    if(p.pitch===undefined) continue;
    if(p.kind!=='main' || p.prior || !Object.hasOwn(topicsForPitch,p.topic) || !validPitch(p.pitch)) return false;
    const [title]=pitchTitle(p.topic,p.pitch);
    if(p.title!==(used.has(title)?title+' · Study '+(i+1):title)) return false;
    used.add(title);
  }
  return true;
}
export function validPitchPage(s,page) {
  if(page.pitchPapers!==undefined && !(page.pitchPapers===true && page.phase==='playing' && (page.mode==null || page.mode&2))) return false;
  if(page.kind!=='labLoop') return page.pitch===undefined && page.fromPaper===undefined;
  const manuscript=s.projects.find(p=>p.id===page.ref);
  return page.fromPaper===manuscript?.fromPaper && page.pitch===manuscript?.pitch && (page.pitch===undefined ||
    page.phase==='playing' && page.key==='lab'+page.value && validPitch(page.pitch));
}
