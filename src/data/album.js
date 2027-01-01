import { lastSpan } from './journey-pages.js';
import { venueById } from './venues.js';
import { manuscripts } from './manuscripts.js';
import { caseFor } from './thesis-story.js';
import { sealedPaper, verdicts } from './story.js';

// The engine knows an outcome before the reader opens it. A stamp, a total
// or a new personal best must never give away what is inside that envelope.
export function revealedPapers(s) {
  if(!s?.projects) return [];
  const hidden=sealedPaper(s)?s.story.mail.letters:[];
  return manuscripts(s).flatMap(project=>(Array.isArray(project.submissionHistory)?project.submissionHistory:[]).flatMap((file,index)=>{
    const attempt=index+1;
    if(hidden.some(l=>l.id===project.id && l.attempt===attempt) || !verdicts.has(file?.outcome)) return [];
    return [{project,attempt,file}];
  })).sort((a,b)=>(a.file.decided??a.file.month)-(b.file.decided??b.file.month));
}

export function lastDecisions(s,page=lastSpan(s)) {
  if(!page?.accepted && !page?.rejected) return [];
  const all=revealedPapers(s);
  if(page.decisions) return all.filter(({project,attempt})=>
    page.decisions.some(d=>d.id===project.id && d.attempt===attempt));
  // Older saves only recorded the number of each result.
  let yes=page.accepted||0,no=page.rejected||0;
  return all.reverse().filter(({file})=>file.outcome.endsWith('Reject')?no-- > 0:yes-- > 0).reverse();
}

// A small, bounded set. No names, reviews, copies of finished lives or
// cumulative counters that could be farmed by reloading a slot.
export const stampIds=[
  'accept','reject','clean','comeback','early','tenacious','trio','volume',
  'tour','elite','side','gem','oral','spotlight','award','sweep',
  'future','branches','correction','keptWord',
];
export const validStamps=ids=>ids===undefined || Array.isArray(ids) && ids.length<=stampIds.length &&
  new Set(ids).size===ids.length && ids.every(id=>stampIds.includes(id));

export function stampsFor(s,papers=revealedPapers(s)) {
  const wins=papers.filter(d=>!d.file.outcome.endsWith('Reject'));
  const venues=new Set(wins.map(d=>d.file.venueId));
  const outcomes=new Set(wins.map(d=>d.file.outcome));
  const following=papers.map(d=>d.project).filter(p=>p.fromPaper);
  const sitting=s.journey?.pages.findLast(p=>p.kind==='exam' && p.key==='defense');
  const slide=s.milestones?.defense==='pass' && sitting?.slide;
  const story=slide && caseFor(s,slide);
  const earned={
    accept:wins.length>0, reject:papers.length>wins.length,
    clean:wins.some(d=>d.attempt===1), comeback:wins.some(d=>d.attempt>1),
    early:wins.some(d=>d.file.decided!=null && d.file.decided<18),
    tenacious:wins.some(d=>d.attempt>=3), trio:wins.length>=3, volume:wins.length>=5,
    tour:venues.size>=2, elite:wins.some(d=>venueById[d.file.venueId]?.tier===1),
    side:wins.some(d=>d.project.kind==='side'), gem:wins.some(d=>d.file.diamonds>=5),
    oral:outcomes.has('Oral'), spotlight:outcomes.has('Spotlight'), award:outcomes.has('Award nomination'),
    future:following.length>0,
    branches:following.some(p=>following.some(q=>q.fromPaper===p.fromPaper && q.pitch.slice(0,3)!==p.pitch.slice(0,3))),
    correction:slide && slide.lens===1 && story.fit,
    keptWord:story?.answer && slide.ids.includes(story.answer.id),
    sweep:wins.length>=3 && papers.slice(0,3).every(d=>!d.file.outcome.endsWith('Reject')),
  };
  return stampIds.filter(k=>earned[k]);
}

// Personal bests are maxima over a single life. Never increment these on
// save or combine streaks across a slot change, rewind, or different PhD.
export function paperBests(papers,prior) {
  let wins=0,streak=0,chain=0,first;
  for(const {file} of papers) {
    if(file.outcome.endsWith('Reject')) { chain=0; continue; }
    if(!wins && Number.isSafeInteger(file.decided) && file.decided>=0) first=file.decided+1;
    ++wins;
    streak=Math.max(streak,++chain);
  }
  if(!wins) return prior;
  const best={wins:Math.max(wins,prior?.wins||0),streak:Math.max(streak,prior?.streak||0)};
  const month=Math.min(first??Infinity,prior?.first??Infinity);
  if(Number.isFinite(month)) best.first=month;
  return best;
}

export function validBests(b) {
  const positive=v=>Number.isSafeInteger(v) && v>0;
  return b===undefined || !!b && positive(b.wins) && positive(b.streak) && b.streak<=b.wins &&
    (b.first===undefined || positive(b.first)) && Object.keys(b).every(k=>['first','wins','streak'].includes(k));
}

export const styles=[
  {id:'plain',need:0}, {id:'sprout',need:1}, {id:'ears',need:4},
  {id:'crown',need:8}, {id:'halo',need:12}, {id:'cosmos',need:16},
];
export const canWear=(meta,id)=>styles.some(o=>o.id===id && o.need<=(meta.paperStamps?.length||0));
export const coupons={bowl:3,compute:6,mock:10};
