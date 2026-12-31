import { lastMonth } from './horizon.js';
import { meeting } from './last-year.js';
// Only a new story draw starts this contract. The rule travels with the
// student, including to the desktop, through a transfer and back in time.
import { manuscripts,waiting } from './manuscripts.js';
import { sealedPaper,paperLetters } from './story.js';
import { courseOffset } from './course-load.js';
import { agreement } from './defense-talk.js';

export const objectiveRun=s=>s?.journey?.objectives===true;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export const courseworkTarget=s=>(s.program.structure==='exam'?65:55)+Number(s.program.difficulty>=68)*5;
const last=(s,kind)=>s.journey?.pages.findLast(p=>p.kind===kind);

// These numbers are safe on the *outside* of an envelope. An unread
// rejection is still a pending review as far as the student knows.
function publications(s) {
  const hidden=sealedPaper(s)?paperLetters(s):[];
  const blind=new Set(hidden.map(l=>l.project.id));
  const accepted=s.counts.accepted-hidden.filter(l=>!l.file.outcome.endsWith('Reject')).length;
  const work=manuscripts(s);
  const pending=work.filter(p=>blind.has(p.id) || waiting(p));
  const submitted=work.some(p=>p.submissionHistory?.length);
  return {accepted,pending,submitted:accepted>0 || pending.length>0 || submitted};
}

export function prelimGpa(s,extra=0) {
  const filed=s.milestones.prelimGrade;
  if(filed!=null && s.milestones.prelim && s.milestones.prelim!=='retake') return filed;
  const study=last(s,'course')?.choice;
  const mark=3.23+(courseOffset(s)+extra)/100+(s.coursework-courseworkTarget(s))*.018+(s.player.skills.math-50)*.006+
    (study==='class'?.17:study==='pair'?.1:.04)-Math.max(0,s.program.difficulty-70)*.005;
  return clamp(Math.round(mark*100)/100,0,4);
}

export function prelimRecord(s) {
  const {accepted,pending,submitted}=publications(s);
  const gpa=prelimGpa(s);
  const status=accepted?'accepted':pending.length?'review':submitted?'rejected':'missing';
  const a=s.advisor,r=s.relationship;
  const support=clamp(Math.round(.5*r.trust+.5*r.satisfaction+.17*(a.caring-50)-
    .18*(a.toxicity-30)-.33*r.conflict-Math.max(0,40-a.funding)*.23),0,100);
  const mood=support>=57?'backs':support<36?'cold':'neutral';
  return {status,submitted,gpa,eligible:gpa>=3.5 && submitted,support,mood};
}

export function proposalRecord(s) {
  const {accepted:have}=publications(s);
  const m=s.milestones;
  const booked=m.proposalMonth!=null && !!s.journey.pages.find(p=>p.kind==='proposalTalk' && p.key==='plan');
  const ready=m.prelim==='pass' || m.prelim==='conditional' && have>0;
  return {have,need:3,eligible:ready && have>=3,booked};
}

// The committee writes the scope once, on a successful vote. The first
// three papers got you into the room. They cannot fill a second ledger.
export function recordScope(s,strategy,answers,room) {
  if(s.milestones.scope) return;
  const rating={b:1,h:.5,r:-.65,_:-1};
  const grade=answers!=null?[...answers].reduce((sum,k)=>sum+rating[k],0)/answers.length:
    room?clamp(room*5,-1,1):strategy==='bold'?-.45:strategy==='honest'?.52:.32;
  const qa=Math.round(grade*100);
  // An unsupported claim or silence can earn a fourth chapter even when
  // the vote was a pass. A narrow, well defended plan can still stay at three.
  const scrutiny=s.advisor.ambition+s.advisor.toxicity*.35-s.advisor.caring*.24;
  const extra=qa<=-50 || qa<0 && scrutiny>=61 || qa===0 && scrutiny>=86;
  s.milestones.scope={month:s.month,baseline:s.counts.accepted,qa,need:extra?4:3,
    pending:manuscripts(s).filter(waiting).map(p=>({id:p.id,attempt:p.submissionHistory.length}))};
}

const afterProposal=(scope,p)=>scope && !scope.pending.some(b=>b.id===p.id &&
  b.attempt===p.submissionHistory?.length);

// Use the latest eligible decisions for pending credit. The other papers
// can still supply an acceptance before the hearing. The registrar and the
// player must count the same receipts even with a pre-proposal paper in limbo.
export function creditedPapers(s,g,pending) {
  if(!g?.agreed || !g.credited) return new Set();
  return new Set(pending.filter(p=>afterProposal(s.milestones.scope,p))
    .sort((a,b)=>b.timeline.decision-a.timeline.decision)
    .slice(0,g.credited).map(p=>p.id));
}

export function defenseRecord(s) {
  const scope=s.milestones.scope;
  const {accepted:total,pending}=publications(s);
  const baseline=scope?.baseline??total;
  const filed=s.milestones.defendedWith;
  const accepted=filed?.accepted??Math.max(0,total-baseline);
  const review=filed?.review??pending.filter(p=>afterProposal(scope,p)).length;
  const need=scope?.need??3;
  const signed=agreement(s);
  const minAccepted=signed?.value??need;
  const credited=filed?.credited??(signed?Math.max(0,Math.min(review,need-minAccepted,need-accepted)):0);
  // The addendum changes what can go in the dissertation. It never writes
  // an acceptance on the CV or changes the number promised at the qual.
  const bound=!!meeting(s,'appendix');
  const chapters=bound?Math.max(0,need-accepted-credited):0;
  return {baseline,have:accepted+credited+chapters,need,accepted,review,credited,minAccepted,
    ...(bound?{bound,chapters}:{}),
    extra:need===4,agreed:!!signed};
}

const help=['course','study','both','draft','advisor','practice'];
const rehearsal={
  firstYear:help,deferral:help,missing:help,fileClosed:['master','fail'],
  accepted:['credit','advisor','sleep','course'],rejected:['evidence','rewrite','model','course'],
  review:['practice','advisor','limit','course'],
};
export const proposalPrompts={
  clinic:['edit','mock','cut'],ask:['slot','rehearse','chair'],plan:['test','bridge','field'],
};
function validPreparation(s) {
  const seen=new Set();
  for(const p of s.journey.pages) {
    if(p.kind!=='prelimPrep' && p.kind!=='proposalTalk') continue;
    if(p.phase!=='playing' || !Number.isInteger(p.note) || p.note<p.start || p.note>=p.direct) return false;
    if(p.key!=='deferral' && seen.has(p.key)) return false;
    if(p.kind==='prelimPrep') {
      if(!Object.hasOwn(rehearsal,p.key) || !rehearsal[p.key].includes(p.choice)) return false;
      if(p.key==='deferral' && (!Number.isInteger(p.nextExam) || p.nextExam<=p.month || p.nextExam>34)) return false;
      if(p.ref && (p.key!=='rejected' || !Number.isInteger(p.value) ||
        !s.projects.find(x=>x.id===p.ref)?.submissionHistory?.[p.value-1])) return false;
    } else {
      if(!p.ref || !Object.hasOwn(proposalPrompts,p.key) || !proposalPrompts[p.key].includes(p.choice)) return false;
      if(p.result!==({clinic:'clinic',ask:'requested',plan:'signed'})[p.key]) return false;
      if(p.key==='clinic' ? p.value!==undefined || seen.has('ask') :
        !Number.isInteger(p.value) || p.value<p.month || p.value>lastMonth(s) || (p.key==='plan' && !seen.has('ask'))) return false;
    }
    seen.add(p.key);
  }
  return true;
}

export function validScope(s) {
  const b=s.milestones?.scope;
  if(!objectiveRun(s)) return b===undefined && !s.journey.pages.some(p=>['prelimPrep','proposalTalk'].includes(p.kind));
  if(!s.journey.highlights || s.degreeEdition!==21 || !validPreparation(s)) return false;
  const grade=s.milestones.prelimGrade;
  if(grade!=null && (!Number.isFinite(grade) || grade<3.5 || grade>4)) return false;
  const filed=s.milestones.defendedWith;
  const chapters=filed?.chapters??0;
  if(filed && (s.milestones.defense!=='pass' || !b || !agreement(s) ||
      ![filed.accepted,filed.review,filed.credited].every(v=>Number.isSafeInteger(v) && v>=0) ||
      !Number.isInteger(chapters) || chapters<0 || (chapters>0 &&
        (!meeting(s,'appendix') || chapters!==b.need-filed.accepted-filed.credited)) ||
      filed.credited>filed.review || filed.accepted+filed.credited+chapters<b.need ||
      filed.accepted+chapters<agreement(s).value || filed.accepted>s.counts.accepted-b.baseline ||
      filed.review>manuscripts(s).length || filed.credited>b.need-agreement(s).value ||
      filed.credited>Math.max(0,b.need-filed.accepted))) return false;
  if(!b) return s.milestones.proposal!=='pass' && !agreement(s);
  return s.milestones.proposal==='pass' && [3,4].includes(b.need) && Number.isInteger(b.qa) && Math.abs(b.qa)<=100 &&
    Number.isInteger(b.month) && b.month>=0 && b.month<=s.month &&
    Number.isInteger(b.baseline) && b.baseline>=3 && b.baseline<=s.counts.accepted &&
    Array.isArray(b.pending) && b.pending.length<=s.projects.length &&
    new Set(b.pending.map(x=>x?.id)).size===b.pending.length &&
    b.pending.every(x=>x && Number.isSafeInteger(x.attempt) && x.attempt>=1 &&
      s.projects.find(p=>p.id===x.id)?.submissionHistory?.[x.attempt-1]);
}
