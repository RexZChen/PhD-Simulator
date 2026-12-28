// The same arrangement follows a student onto the full desktop. No
// additional balance or mutable monthly countdown is kept in the save.
export const homePage=(s,key)=>s.journey?.pages.find(p=>p.kind==='payday' && p.key===key);
export const friendPage=(s,key)=>s.journey?.pages.find(p=>p.kind==='circle' && p.key===key);
export const terms={
  pool:{price:60,saved:36,months:10},send:{amount:75,months:5},advance:{amount:760,months:8},
  company:{amount:2200},shift:{amount:280},help:{amount:480},
};
export function householdPlan(s) {
  const opening=homePage(s,'paycheck'),due=homePage(s,'repayment');
  const months=(p,n)=>p?Math.max(0,Math.min(n,p.month+n-s.month+1)):0;
  const active=(p,n)=>p && p.month<s.month && s.month<=p.month+n;
  const coop=opening?.choice==='pool';
  const send=opening?.choice==='send';
  const loan=opening?.choice==='advance';
  const monthly=due?.choice==='installments';
  const part=terms.advance.amount/terms.advance.months;
  const balance=loan?(!due?terms.advance.amount:monthly?part*months(due,terms.advance.months):0):0;
  return {
    saved:coop && active(opening,terms.pool.months)?terms.pool.saved:0,
    remit:send && active(opening,terms.send.months)?terms.send.amount:
      monthly && active(due,terms.advance.months)?part:0,
    balance,part,monthly,
    sharedLeft:coop?months(opening,terms.pool.months):0,
    sendLeft:send?months(opening,terms.send.months):0,
  };
}

// A labmate's badge is not evidence that the two of you are friends.
// Keep the id, even if they later change schools or leave the program.
export function sharedHistory(s,id) {
  if(!id) return;
  const entries=s.journey?.pages||[];
  const met=entries.filter(a=>a.ref===id);
  if(met.some(a=>a.kind==='groceries' && a.key==='return' && a.choice==='listen')) return 'slide';
  if(met.some(a=>a.kind==='circle' && a.key==='spare' && ['key','boxes'].includes(a.choice))) return 'boxes';
  if(met.some(a=>a.kind==='payday' && a.choice==='pool')) return 'pool';
  if(met.some(a=>['reachOut','petCare'].includes(a.kind))) return 'walk';
  if(s.chatMessages?.some(m=>m.senderId===id && m.buddy?.answer==='yes')) return 'walk';
  if(s.story?.tablePeer===id && s.story.choices[0]===0) return 'lunch';
}

export function projectFriend(s) {
  const peers=(s.peers||[]).filter(p=>p.status==='active' && (!p.schoolId || p.schoolId===s.program?.id));
  return peers.find(p=>p.id===s.story?.tablePeer && sharedHistory(s,p.id)) ||
    peers.find(p=>sharedHistory(s,p.id)) || peers.find(p=>p.bond>=60);
}
