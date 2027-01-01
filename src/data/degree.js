// The reader's contract. The desktop runs on the same calendar and transcript,
// but a player assigning individual weeks supplies their own workload.
import { agreement, negotiating, openingBid } from './defense-talk.js';
import { courseworkTarget, defenseRecord, objectiveRun, prelimGpa, prelimRecord, proposalRecord } from './objectives.js';
import { agency } from './intervention.js';
import { isReading } from './journey.js';
import { lastMonth } from './horizon.js';
import { publicReach } from './outreach.js';

// An existing save keeps the contract it started with, including on rewind.
export const newCohort = s => s?.degreeEdition===21;
export const past = (s,kind) => s.journey?.pages.findLast(p=>p.kind===kind);
export const took = (s,kind,choice) => !!s.journey?.pages.some(p=>p.kind===kind && p.choice===choice);
export const funded = s => past(s,'fund')?.choice==='apply' && past(s,'fund').result==='won';
export const weekends = ['movie','hike','train','dinner','sleep','coast'];
export const semesters = [4,14,24,36,48,59];
export const extras = ['reading','workshop','speaker','mentor','rehearsal','edit'];
export const totalCites = s => Object.values(s.citations||{}).reduce((a,b)=>a+b,0);
export const connection = s => Math.round(.55*s.relationship.trust + .45*s.relationship.satisfaction);
export const exposure = s => Math.round(Math.min(100,s.player.stats.academicCapital*.3+publicReach(s)+
  (s.counts.accepted||0)*4 + (s.counts.collabPapers||0)*6 + Math.sqrt(totalCites(s))*2 + (s.conferenceConnections||0)*.6));
export const readings = s => ({
  hope:Math.round(s.player.stats.hope),health:Math.round(s.player.stats.health),
  advisor:connection(s),money:s.player.stats.money-(s.debt||0),visibility:exposure(s),
});

export function rhythm(s) {
  if (!isReading(s)) return null;
  const last=past(s,'term');
  if (!last || s.month>=last.month+12) return 'steady';
  if (weekends.includes(last.choice)) return 'free';
  return last.choice==='sprint'?'sprint':'steady';
}

export function workRate(s) {
  const r=rhythm(s);
  if (!r) return 1;
  const healthy=s.player.stats.health>=40;
  // Past the coursework years the lab has code, figures and a writing routine.
  // Keep the health penalty even for a student who already knows the ropes.
  if (newCohort(s) && s.month>=21)
    return (r==='sprint'?1.5:r==='free'?.76:1.04)*(healthy?1:.74);
  return (r==='sprint'?1.17:r==='free'?.56:.74)*(healthy?1:.74);
}

// Stipend and trust come from the simulation. These thresholds are published
// by the fictional program. Collaboration is useful but not a lead paper.
export function requirement(s,kind) {
  if (!s.program || !s.advisor) return null;
  const m=s.milestones;
  const exam=s.program.structure==='exam';
  const demanding=s.program.difficulty>=68;
  const ambitious=s.advisor.ambition>=70;
  const prelim=!m.prelim || m.prelim==='retake';
  const n=s.counts.accepted;
  kind ||= prelim?'prelim':m.prelim==='conditional' && !n?'condition':
    m.proposal!=='pass'?'proposal':s.thesis?'deposit':'defense';
  const date=m[kind+'Month'] ?? (kind==='condition'?35:lastMonth(s));
  if (kind==='deposit') return {kind,date:Math.min(lastMonth(s),s.thesis.dueMonth),metric:'edits',have:s.thesis.done,need:s.thesis.needed,desired:s.thesis.needed};
  if (kind==='condition') return {kind,date,metric:'papers',have:n,need:1,desired:1};
  if (kind==='prelim') {
    const need=courseworkTarget(s);
    if(objectiveRun(s)) {
      const {submitted,gpa,eligible}=prelimRecord(s);
      return {kind,date,metric:'course',have:Math.floor(s.coursework),need,
        desired:'submitted',advisorMet:submitted,gpa,eligible};
    }
    const current=s.projects.filter(p=>!p.prior && !['prior','thesis'].includes(p.kind));
    const draft=current.some(p=>p.draft>=55 || p.submissionHistory?.length);
    return {kind,date,metric:'course',have:Math.floor(s.coursework),need,
      desired:ambitious?'submitted':'draft',advisorMet:ambitious?
        current.some(p=>p.submissionHistory?.length || ['Submitted','Rebuttal','Accepted'].includes(p.status)):draft};
  }
  if(kind==='proposal' && objectiveRun(s)) {
    const {have,need,booked}=proposalRecord(s);
    return {kind,date,metric:'papers',have,need,desired:need,advisorMet:have>=need,booked};
  }
  if(kind==='defense' && newCohort(s)) {
    if(objectiveRun(s)) {
      const record=defenseRecord(s);
      return {kind,date,metric:'papers',...record,desired:record.need,
        advisorMet:record.agreed && record.have>=record.need};
    }
    if(negotiating(s)) {
      // Only a planning estimate until a student and their advisor agree.
      const need=agreement(s)?.value??openingBid(s);
      return {kind,date,metric:'papers',have:n,need,desired:need,advisorMet:n>=need};
    }
    // The college and the lab can each insist on six. The same sixth
    // acceptance satisfies both. The PI's stretch goal only affects support.
    const school=s.program.difficulty>=80?6:5;
    const lab=s.advisor.ambition>=90?6:5;
    const need=Math.max(school,lab);
    const desired=need+Number(ambitious);
    return {kind,date,metric:'papers',have:n,need,school,lab,desired,advisorMet:n>=desired};
  }
  const need=kind==='proposal'?(!exam && demanding?2:1):(exam?2:3)+Number(demanding)+Number(s.program.difficulty>=78);
  const desired=need+Number(ambitious);
  return {kind,date,metric:'papers',have:n,need,desired,advisorMet:n>=desired};
}

export function extension(s,g) {
  const used=(agency(s) && s.journey.pages.some(p=>p.kind==='hearing' && p.key===g.kind)) ||
    (g.kind==='defense' && s.milestones.defensePetitionUsed) ||
    s.journey?.pages.some(p=>p.kind==='petition' && p.choice==='extend' && p.key===g.kind);
  if (used || g.date>=lastMonth(s)-2) return 0;
  const support=connection(s)+(s.advisor.caring-50)*.24+(funded(s)?25:0)+
    Math.min(7,s.player.skills.communication/12)+Math.min(7,s.readiness/13);
  const near=g.need-g.have<=(g.kind==='prelim'?15:1);
  const bar=45+(s.program.difficulty-60)*.55+(near?0:26)+(g.kind==='defense'?9:0);
  return support>=bar ? Math.min(g.kind==='prelim'?6:5,lastMonth(s)-1-s.month) : 0;
}

export function committeeAdjustment(s,kind) {
  if(!isReading(s)) return 0;
  const g=requirement(s,kind);
  return -.09 - (g?.advisorMet?0:.105) - (s.player.stats.health<36?.09:0)
    - Math.max(0,55-connection(s))*.002 + Math.min(.05,(s.counts.collabPapers||0)*.03);
}

// The marks in this fictional program reflect coursework already completed.
// The filed transcript is fixed once the committee has seen it.
export function transcript(s) {
  const mark=past(s,'exam');
  const filed=mark?.key==='prelim'?mark:s.journey?.pages.findLast(p=>p.kind==='exam' && p.key==='prelim');
  const study=past(s,'course')?.choice;
  const needed=requirement(s,'prelim').need;
  const value=3.06+(s.coursework-needed)*.019+(s.player.skills.math-50)*.008+
    (study==='class'?.17:study==='pair'?.1:.04) - Math.max(0,s.program.difficulty-70)*.007;
  const fixed=s.milestones.prelim && s.milestones.prelim!=='retake' && filed?.grade;
  const gpa=objectiveRun(s)?prelimGpa(s):fixed || Math.min(4,Math.max(0,Math.round(value*100)/100));
  const assigned=!!s.counts.taSemesters;
  const teaching=assigned && took(s,'evaluation','close') && !took(s,'fileCheck','mark');
  const example=s.counts.accepted>0 || s.projects.some(p=>!p.prior && p.kind!=='thesis' &&
    (p.submissionHistory?.length || ['Submitted','Rebuttal','Ready'].includes(p.status) || p.progress>=62 && p.draft>=45));
  return {gpa,assigned,teaching,example:example || took(s,'fileCheck','sample')};
}

export function examConcerns(s) {
  const f=transcript(s);
  const concerns=[];
  if(f.gpa<(objectiveRun(s)?3.5:3)) concerns.push('marks');
  if(f.teaching) concerns.push('ta');
  if(!f.example) concerns.push('sample');
  if(connection(s)<26 || s.relationship.conflict>=48) concerns.push('fit');
  const unsupported=s.advisor.funding<38 || s.flags.fundingGap || s.advisorTenure?.status==='notice';
  if(unsupported && !funded(s) && !s.transferSupport && !s.flags.coadvised) concerns.push('payroll');
  return concerns;
}

// Before the defense the work is screened several times. Once a dissertation
// is approved it would be perverse to rerun the qualifying exam on the day.
export function examOdds(s,kind,strategy,base,room) {
  const bounded=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  if(objectiveRun(s) && kind==='prelim') {
    const f=prelimRecord(s);
    if(!f.eligible) return 0;
    // The advisor carries the vote. An acceptance quiets the committee,
    // while a thoughtful workshop can make a rejection useful evidence.
    const evidence={accepted:.16,review:-.055,rejected:.015}[f.status];
    const style=strategy==='honest'?.035:strategy==='bold'?-.055:0;
    return bounded(.45+.0072*f.support+evidence+room*.8+(base-.75)*.18+style,.12,.994);
  }
  if(objectiveRun(s) && kind==='proposal') {
    if(!proposalRecord(s).eligible) return 0;
    return bounded(.93+(base-.82)*.36+room*.5+(connection(s)-48)*.0015,.61,.985);
  }
  if(!isReading(s)) return bounded(base+room,.04,.96);
  const confident=s.player.stats.confidence>=65;
  if(kind==='defense') {
    const challenge=s.advisor.ambition>=85 && s.program.difficulty>=75 && !requirement(s,kind).advisorMet;
    return bounded(.987+(base-.90)*.14+room*.2-(challenge?.055:0)-(strategy==='bold'?.024:0),.88,.996);
  }
  if(kind==='prelim') {
    const concerns=examConcerns(s);
    const cost={marks:.28,ta:.14,sample:.27,fit:.35,payroll:.33};
    const loss=concerns.reduce((n,id)=>n+cost[id],0);
    const presentation=strategy==='honest'?.055:strategy==='bold'?(confident?-.045:-.12):.01;
    return bounded(.92+(base-.8)*.48+room+presentation-loss,.09,.986);
  }
  const technique=strategy==='honest'?.026:strategy==='bold'?(confident?.015:-.09):0;
  return bounded(base+room+committeeAdjustment(s,kind)+technique,.18,.968);
}
