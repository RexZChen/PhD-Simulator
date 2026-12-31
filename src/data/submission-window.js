import { monthOf, calendarOf, SHORT } from './calendar.js';
import { openQuestion } from './defense-talk.js';
import { requirement } from './degree.js';
import { timelineFor } from './venues.js';
import { longRun } from './horizon.js';

// Use the venue's actual round. An early screening or rebuttal can rule a
// paper out, but only the final decision can put it on the transcript.
export const replyMonth=(v,month)=>timelineFor(v,month,monthOf).decision;

export function paperCutoff(s) {
  const gate=requirement(s);
  if(gate?.kind==='defense' && openQuestion(s)) return;
  if(gate?.kind==='proposal' && gate.booked===false) return;
  if(gate?.metric!=='papers' || gate.have>=gate.need) return;
  const m=s.milestones;
  // The condition expires at the start of month 36, before that month's
  // mail. A qual moved up by the student may come even earlier. Hearings
  // themselves run after the mail in the month they are scheduled.
  if(gate.kind==='condition' && m.proposal!=='pass' && m.proposalMonth!=null && m.proposalMonth<=gate.date)
    return requirement(s,'proposal');
  // The date negotiated with the PI isn't a booking. Until the room is
  // reserved, only the end of funding puts a hard limit on review time.
  if(gate.kind==='defense' && m.defenseMonth==null) return {...gate,kind:'funding'};
  return gate;
}

export function submissionWindow(s,venues) {
  const gate=paperCutoff(s);
  if(!gate) return {gate,venues};
  // The target admits receipts for the remaining work. A late reply is no
  // longer a missed deadline, though an early rejection can still reopen it.
  if(gate.agreed && gate.accepted>=gate.minAccepted) return {gate,venues,receipts:true};
  const early=[],late=[];
  for(const v of venues) (replyMonth(v,s.month)<=gate.date?early:late).push(v);
  const split=early.length>0 && late.length>0;
  if(split) early.sort((a,b)=>replyMonth(a,s.month)-replyMonth(b,s.month));
  return {gate,split,none:!early.length,venues:split?[...early,...late]:venues};
}

const lateNotice={
  condition:['after the conditional pass expires','赶不上预考补交期限'],
  proposal:['after the qualifying exam','赶不上资格考'],
  defense:['after the defense','赶不上答辩'],
  funding:['after funding runs out','届时已过资助期'],
};

// Text stored in history is bilingual even if the player changes language
// after the upload, or is starting a year later on their second application.
export function replyReceipt(s,v) {
  const when=replyMonth(v,s.month);
  const {month,year}=calendarOf(when,s);
  const gate=paperCutoff(s);
  const warning=longRun(s) && gate?.kind==='funding'?['after enrollment ends','届时已过最长学制']:lateNotice[gate?.kind];
  const late=gate && !(gate.agreed && gate.accepted>=gate.minAccepted) && when>gate.date && warning;
  return [
    'Decision expected '+SHORT[month-1]+' '+year+(late?', '+late[0]:'')+'.',
    '预计'+year+'年'+month+'月回信'+(late?'，'+late[1]:'')+'。',
  ];
}
