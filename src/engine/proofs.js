import { editFor, edits, responseFor } from '../data/proofs.js';
import { lastPage, quickRead } from '../data/journey.js';
import { activeProject, effects } from './state.js';
import { decision, narrate } from './terms.js';

// Quick keeps the first paper, the first rewrite and the first new paper
// after the qual. Full keeps each round. Changing a preference cannot swap
// out an already visible question or interrupt a venue commitment.
export function proofScene(s,p) {
  const last=lastPage(s), n=p.submissionHistory.length+1;
  if(!last?.paperWork || !['Drafting','Ready'].includes(p.status) || p.wizardStep || p.kind==='thesis' || p.prior ||
    last.kind==='submit' && last.result==='waiting' || editFor(s,p.id,n)) return;
  const prior=s.journey.pages.filter(x=>x.kind==='proof');
  const fresh=prior.filter(x=>x.value===1);
  const retry=n>1;
  if(quickRead(s)) {
    const since=s.milestones.scope?.month??0;
    if(retry?prior.some(x=>x.value>1):fresh.some(x=>x.month>=since)) return;
  }
  const key=retry && !prior.some(x=>x.ref===p.id && x.key==='revision')?'revision':
    ['abstract','figure','cuts'][prior.filter(x=>x.key!=='revision').length%3];
  return decision('proof',Object.keys(edits[key]),p,key);
}
export function editProof(s,page) {
  const p=activeProject(s);
  page.ref=p.id;
  page.value=p.submissionHistory.length+1;
  const [delta,en,zh]=edits[page.key][page.choice];
  effects(s,delta);
  narrate(s,page,en,zh);
}
export function followSubmission(s,id,n,stage) {
  if(!lastPage(s)?.paperWork) return false;
  if(!quickRead(s) || editFor(s,id,n) || responseFor(s,id,n)) return true;
  return stage!=='paper' && !s.journey.pages.some(x=>x.kind===stage);
}
