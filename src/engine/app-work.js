// Apps share the story's monthly allowance, schedule, replay log and choices.
import { unlockedPhones, introducePhone } from '../data/phone.js';
import { sealedPaper } from '../data/story.js';
import { canReachOut, outreach } from '../data/outreach.js';
import { canPlan, firstDay, lastDay, lastMonth, lockedAt, periodOf, plans, planAt, planToken } from '../data/agenda.js';
import { activePeers, log } from './state.js';
import { journeyMoment } from './journey.js';
import { blockReason, setPlan } from './agenda.js';
import { suggestions, quickAction } from './quick-actions.js';
import { applyJob, listingsFor, portalOpen } from './jobsearch.js';
import { canRespond, relocating } from './phone.js';
import { t, getLanguage } from '../i18n/index.js';

const quick={
  outlook:[['advisor','summary'],['money','lostreceipt'],['stress','unsubscribe'],['hope','praise']],
  slack:[['advisor','notes'],['gpa','swap'],['stress','vent'],['energy','silence']],
  openreview:[['experiment','baseline'],['research','limits'],['advisor','question'],['prep','dread']],
  scholar:[['advisor','reference'],['visibility','thread'],['advisor','obscure'],['research','recipe']],
  linkedin:[['career','jobverbs'],['visibility','slides'],['career','guestview'],['career','shortlist']],
};
const agenda={
  outlook:['practice','teach','international','writing'],
  slack:['coffee','games','study'],
  openreview:['reproduce','writing','paper'],
  scholar:['seminar','proof','reproduce'],
  linkedin:['jobs','alumni','exchange'],
};
const decisions={
  outlook:['patentDisclosure','patentExplain','patentUse','patentClaims','patentAction','patentDecision','writer','request','meeting','minutes','payday','fund','sickDay','internOffer','signature','evaluation','letterHome'],
  slack:['buddy','circle','confide','reachOut','joint','course','group','negotiate'],
  openreview:['paper','proof','review','revise','submit'],
  scholar:['nextPaper','committee'],
  linkedin:['searchPlan','labList','labCall','companyList','companyCall','startDate','direction','region','referral','portfolio','package','target','shortlist','job','alumni','zoom','visit'],
};
export function handlesScene(s,service,scene) {
  return unlockedPhones(s).includes(service) && decisions[service].includes(scene.kind)
    && (!sealedPaper(s) || scene.kind==='paper') && !scene.options.some(o=>o.id==='master');
}
const available=(s,service,scene)=>unlockedPhones(s).includes(service) &&
  !sealedPaper(s) && !relocating(scene) && !s.pendingRelocation && !s.flags.remoteTerm &&
  !s.milestones.graduated && s.milestones.defense!=='pass' && !s.trip && !s.leaveWeeks && !s.pushback;

export function appIdeas(s,service,scene=journeyMoment(s)) {
  if(s.phase!=='playing' || !available(s,service,scene) || s.journey.boosts?.at(-1)?.month===s.month) return [];
  const extra=canReachOut(s)?outreach.filter(a=>a.service===service).map(a=>['visibility',a.id]):[];
  const ideas=quick[service].concat(extra);
  const rank=([,id])=>s.journey.boosts?.findLastIndex(a=>a.id===id)??-1;
  const start=(s.seed+s.month)%ideas.length;
  const byUse=[...ideas.slice(start),...ideas.slice(0,start)].sort((a,b)=>rank(a)-rank(b));
  const result=[];
  for(const [stat,id] of byUse) {
    const [offer]=suggestions(s,stat,{id}).ideas;
    if(offer) result.push(offer);
    if(result.length===2) break;
  }
  return result;
}
export function activitySource(id) {
  return outreach.find(a=>a.id===id)?.service || Object.keys(quick).find(k=>quick[k].some(([,key])=>key===id));
}
// Quote a particular free slot. A stale tap cannot bump anything off the calendar.
export function appSlots(s,service,scene=journeyMoment(s)) {
  if(!canPlan(s) || !available(s,service,scene)) return [];
  const queued=plans(s).filter(a=>!a.result);
  const items=[];
  for(const id of agenda[service]) {
    const refs=id==='coffee'?activePeers(s).map(p=>p.id):[undefined];
    for(const ref of refs) {
      if(queued.some(a=>a.id===id && (!ref || a.ref===ref))) continue;
      find: for(let week=periodOf(s);week<(lastMonth(s)+1)*4;week++) {
        if(planAt(s,week)) continue;
        for(const slot of [1,0,2]) {
          if(blockReason(s,{id,week,slot,ref})) continue;
          for(let day=firstDay(week);day<=lastDay(s,week);day++) {
            if(lockedAt(s,week,day,slot)) continue;
            items.push({id,week,day,slot,ref,turn:planToken(s)});
            break find;
          }
        }
      }
    }
  }
  return items;
}
export function applyAppTask(s,data) {
  const {service,turn,id,kind}=data;
  if(kind==='apply' && service==='linkedin') return sendApplication(s,{id,turn});
  if(kind==='now') {
    const found=appIdeas(s,service).find(a=>a.idea.id===id && a.turn===turn);
    if(found) return quickAction(s,{turn,id,stat:found.stat});
  }
  if(kind==='book') {
    const task=appSlots(s,service).find(a=>a.turn===turn && a.id===id &&
      (a.ref||'')===(data.ref||'') && a.day===Number(data.day) &&
      a.week===Number(data.week) && a.slot===Number(data.slot));
    if(task) return setPlan(s,task);
  }
  throw new Error(t('That action is unavailable.'));
}
// listingsFor fills in missing desktop defaults. Browse a shallow copy so an
// unopened job board and an opened one leave exactly the same save.
export function appListings(s,scene=journeyMoment(s)) {
  if(!available(s,'linkedin',scene) || !canRespond(s,scene) || !portalOpen(s,'linkedout')) return [];
  return listingsFor({...s,jobs:{...s.jobs}},'linkedout');
}
export function sendApplication(s,{id,turn}) {
  const scene=journeyMoment(s);
  if(turn!==scene.token || !appListings(s,scene).some(e=>e.id===id && !e.gate.blocked))
    throw new Error(t('That action is unavailable.'));
  const draft=structuredClone(s);
  if(!draft.journey.phone) introducePhone(draft,true);
  const note=draft.history.length;
  const app=applyJob(draft,id,'standard');
  if(draft.history.length===note) {
    const pair=['The application bounced at the visa question.','申请卡在了签证担保那一栏。'];
    log(draft,pair[getLanguage()==='zh'?1:0],false,{pair});
  }
  const next=journeyMoment(draft);
  if(next.token!==turn || next.options.length!==scene.options.length ||
     scene.options.some((o,i)=>o.id!==next.options[i].id))
    throw new Error(t('That action is unavailable.'));
  (draft.journey.phone.applications??=[]).push({employer:app.employerId,page:draft.journey.pages.length,
    month:s.month,note});
  return draft;
}
