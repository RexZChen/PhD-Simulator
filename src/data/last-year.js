import { NOTICE_MONTH, PUSH_MONTH, finalBell, longRun } from './horizon.js';
import { agreement } from './defense-talk.js';

export const meeting = (s,key) => s.journey?.pages.find(p=>p.kind==='lastYear' && p.key===key);

export const lastYearChoices = {
  renew:['teach','handoff','rest'],
  push:['bind','publish'],
  edit:['edit','rest'],
  appendix:['limits','replicate'],
  bell:['sprint','rest'],
};

// The addendum can change a defense vote. Keep it attached to the student's
// signed proposal and the PI's earlier invitation, including after a rewind.
export function validLastYear(s) {
  const seen=new Set();
  for(const p of s.journey.pages) {
    if(p.kind!=='lastYear') continue;
    if(!longRun(s) || seen.has(p.key) || p.phase!=='playing' || !p.ref ||
       !Number.isInteger(p.note) || p.note<p.start || p.note>=p.direct ||
       !['prelim','condition','proposal','defense','deposit'].includes(p.result) ||
       !Number.isInteger(p.value) || p.value<0) return false;
    const ids=p.key==='push' && p.result==='deposit'?lastYearChoices.edit:lastYearChoices[p.key];
    if(!Array.isArray(ids) || !ids.includes(p.choice)) return false;
    if(p.key==='renew') {
      if(p.month<NOTICE_MONTH || p.month>=PUSH_MONTH) return false;
    } else if(p.key==='push') {
      if(p.month<PUSH_MONTH) return false;
    } else if(p.key==='bell') {
      if(p.month<finalBell(s)) return false;
    } else if(p.key==='appendix') {
      const offer=meeting(s,'push'), scope=s.milestones.scope;
      if(!seen.has('push') || offer.choice!=='bind' || p.month<=offer.month || !scope ||
         !agreement(s) || agreement(s).month>p.month || p.result!=='defense' ||
         p.value<1 || p.value>scope.need) return false;
    } else return false;
    seen.add(p.key);
  }
  return true;
}
