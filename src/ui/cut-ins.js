import { storeVisits,toteVisit } from '../data/grocers.js';
import { cutIn } from './cut-in-art.js';
import { connection } from '../data/degree.js';
import { thresholds } from '../data/state-choices.js';
import { paint } from './pixel-campus.js';
import { stillMode } from './reel.js';

// A completed errand has receipts. A booking can still fall through.
export function actionCut(shot,s) {
  if(!shot) return;
  // Only punctuate occasional background scenes, never every class.
  if(shot.source==='class' && shot.tired && shot.variant%3===0) return 'doze';
  if(shot.source==='fixed' && shot.id==='advisor' && shot.variant%2===0 &&
     (shot.stress || s?.relationship && connection(s)<thresholds.advisor)) return 'nervous';
  if(shot.source==='purchase' && (shot.id==='groceries' || shot.id?.startsWith('basket-'))) return 'groceries';
  if(shot.source==='purchase' && ['bowl','compute'].includes(shot.id)) return shot.id;
  if(shot.source!=='result' && shot.source!=='action') return;
  if(shot.source==='result' && !['done','short'].includes(shot.result)) return;
  if(shot.tote && shot.store==='trader' && storeVisits(s,'trader',shot.note)===toteVisit-1) return 'groceries';
  if(shot.id==='shift' && shot.changes?.some(c=>c.key==='money' && c.n>0)) return 'pay';
  if(['nap','coffee'].includes(shot.id)) return shot.id;
}

export function reactionCut(file) {
  if(file.outcome.endsWith('Reject')) return 'reject';
  if(['Oral','Spotlight'].includes(file.outcome)) return 'talk';
  return file.outcome==='Award nomination'?'prize':'accept';
}

export function pageCut(before,s) {
  if(!before?.journey || s.journey.pages.length<=before.journey.pages.length) return;
  const page=s.journey.pages.at(-1);
  if(page.kind==='cv') return 'stamp';
  if(page.kind==='filing' && page.value>0) return page.paid>0?'fees':'submit';
  if(page.sent>0 && !page.accepted && !page.rejected) return 'submit';
}

// A reaction fits on the illustration only. This layer never steals a
// tap, pauses a timer or holds a game turn open.
export function playCut(root,s,kind,settings,ms=1480) {
  if(!kind || stillMode(settings) || root.querySelector(
    '.j-film,.pf-film,.j-new-post,.dist-drop,.conf-pass,.reel[open],.j-stat-pop,'+
    '[data-scene="exam"],[data-scene="interview"],[data-scene="photoExit"]')) return;
  if(!['accept','reject','prize','talk'].includes(kind) && root.querySelector('.modal,.sc-slip,.j-decision')) return;
  const slot=root.querySelector('.paper-packet .night-sky,.j-picture,.v-screen');
  if(!slot || !slot.clientHeight) return;
  slot.querySelector('.cut-in')?.remove();
  const layer=document.createElement('span');
  layer.setAttribute('aria-hidden','true');
  layer.className='cut-in';
  layer.dataset.cut=kind;
  const canvas=document.createElement('canvas');
  canvas.width=360;canvas.height=240;
  layer.append(canvas);
  slot.insertBefore(layer,slot.querySelector(':scope > canvas:last-of-type'));
  const pencil=paint(canvas,s.seed);
  const start=performance.now();
  let last=-Infinity;
  function tick(now) {
    if(!layer.isConnected) return;
    if(document.hidden || now-start>=ms) { layer.remove();return; }
    if(now-last>30) {
      pencil.ctx.clearRect(0,0,360,240);
      cutIn(pencil,s,kind,(now-start)/ms);
      last=now;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
