// The signed memo is part of the journal. Rewinding past that conversation
// must put the question back on the table, without a second copy to reset.
export const talks=s=>s?.journey?.pages.filter(p=>p.kind==='defenseTalk')||[];
export const agreement=s=>s?.journey?.pages.findLast(p=>p.kind==='defenseTalk' && p.result==='signed');
export const negotiating=s=>s?.journey?.highlights===true && s.degreeEdition===21;
export const openQuestion=s=>negotiating(s) && !agreement(s);

export const responses={
  ask:['date','sample','listen'], proof:['outline','chair','work'],
  delay:['minutes','ally','wait'], deal:['agree','cut','witness'],
  offer:['show','keep'],
};

// The signed number can change graduation eligibility. A backup may contain
// a partial conversation, but never a second agreement or an invented turn.
export function validTalks(s) {
  const history=talks(s);
  if(!history.length) return true;
  const stages=s.journey.objectives;
  if(!negotiating(s) || history.length>(stages?5:4)) return false;
  return history.every((p,i)=>{
    const prior=history[i-1];
    if(p.phase!=='playing' || !p.ref || !Number.isInteger(p.note) || p.note<p.start || p.note>=p.direct ||
       !Object.hasOwn(responses,p.key) || !responses[p.key].includes(p.choice)) return false;
    if(p.key==='offer') return !!stages && prior?.key==='deal' && prior.value>1 && i===history.length-1 &&
      p.month>=prior.month && (p.choice==='keep'?p.result==='kept' && p.value===undefined:
        p.result==='signed' && p.value===prior.value-1 && p.target===prior.target);
    if(i===0 ? p.key!=='ask' : prior.key==='deal' || prior.month>p.month ||
       (p.key!=='deal' && !(prior.key==='ask' && p.key==='proof' || prior.key==='proof' && p.key==='delay'))) return false;
    if(p.key!=='deal') return p.result===undefined && p.value===undefined;
    const bid=p.value+Number(p.choice==='cut');
    if(stages) return !!s.milestones.scope && (p.hadOffer===undefined || typeof p.hadOffer==='boolean') &&
      p.result==='signed' && Number.isInteger(bid) && p.target===s.milestones.scope?.need &&
      bid>=2 && bid<=p.target && p.month>=s.milestones.scope.month;
    return p.result==='signed' && Number.isInteger(bid) && bid>=4 && bid<=6;
  });
}

// A lab's opening bid depends on the person at the other end of the table.
// A university move cannot erase a deal the committee has already recorded.
export function openingBid(s) {
  const {ambition,caring,toxicity}=s.advisor;
  return ambition>=89 || toxicity>=62 ? 6 : caring>=70 && ambition<70 ? 4 : 5;
}
export function writtenDeal(s) {
  const note=agreement(s);
  return !!note && (note.choice==='witness' || ['show','cut'].includes(note.choice) && note.ref===s.advisor?.id);
}
