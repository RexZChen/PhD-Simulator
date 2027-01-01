// The inbox is a view of one life. Only introductions, explicit choices
// and a handful of phrase IDs are saved. Reading a card leaves no trace.
import { validReply } from './buddy-replies.js';
import { validFollowups } from './phone-stories.js';
import { examples } from '../engine/buddy-language.js';
import { sealedPaper } from './story.js';

export const services=['outlook','slack','openreview','scholar','linkedin'];
const actions={
  outlook:['piano','forms','keepsake','pastExam'],slack:['rejections','quiet'],openreview:['pray','review'],
  scholar:['compare','share'],linkedin:['post','reply'],
};
export const threadLimit=10;
export const emptyPhone=(edition=0)=>({edition,first:{},actions:[],threads:[]});

export function availablePhones(s) {
  if(!s?.journey?.active || ['epilogue','ending'].includes(s.phase)) return [];
  const ready=[];
  if(s.phase!=='prep' || s.journey.pages.some(p=>p.kind==='statement') ||
    (s.prep?.sopSteps?.length && s.journey.pages.some(p=>p.kind==='route'))) ready.push('outlook');
  if(s.phase!=='playing' || !s.program) return ready;
  ready.push('slack');
  const files=s.projects.filter(p=>{
    if(p.prior || ['prior','thesis'].includes(p.kind) || !Array.isArray(p.submissionHistory)) return false;
    const file=p.submissionHistory.at(-1);
    return file?.month>=0 && file.month<=s.month && typeof file.outcome==='string';
  });
  if(files.length || sealedPaper(s)) ready.push('openreview');
  if(sealedPaper(s)) return ready;
  const published=files.some(p=>p.status==='Accepted' &&
    ['Accept','Oral','Spotlight','Award nomination'].includes(p.submissionHistory.at(-1)?.outcome));
  if(published) ready.push('scholar');
  if(published || s.milestones.prelim==='pass' || s.milestones.proposal==='pass') ready.push('linkedin');
  return ready;
}

// Introduce at most one service per decision, including fast-forward. A
// desktop save can be years in already. Bring those old services along quietly.
export function introducePhone(s,fromDesk=false) {
  const j=s.journey;
  // An older reader save can be opened directly on an existing decision.
  // Keep the entire inbox it was already showing when the player next taps.
  const quiet=fromDesk || !j.phone;
  const phone=j.phone??=emptyPhone();
  const ready=availablePhones(s);
  for(const key of ready) {
    if(Object.hasOwn(phone.first,key)) continue;
    phone.first[key]=quiet ? -1 : j.pages.length;
    if(!quiet) break;
  }
}
export function unlockedPhones(s) {
  const first=s?.journey?.phone?.first;
  return availablePhones(s).filter(k=>!first || Object.hasOwn(first,k));
}

const within=(x,limit)=>Number.isSafeInteger(x) && x>=0 && x<=limit;
const name=x=>typeof x==='string' && !!x.trim() && x.length<=120;
export function validPhone(s) {
  const p=s.journey.phone;
  if(p===undefined) return true;
  if(!p || typeof p!=='object' || !within(p.edition,0xffffffff) || !p.first ||
    typeof p.first!=='object' || Array.isArray(p.first) ||
    !Object.entries(p.first).every(([k,v])=>services.includes(k) && (v===-1 || within(v,s.journey.pages.length)))) return false;
  const stamp=r=>r && services.includes(r.service) && Object.hasOwn(p.first,r.service) &&
    within(r.month,s.month) && within(r.page,s.journey.pages.length) && r.page>=p.first[r.service];
  if(p.pings!==undefined && (!Array.isArray(p.pings) || p.pings.length>1024 ||
    !p.pings.every((m,i)=>validReply(m) && name(m.name) && name(m.peer) &&
      within(m.month,s.month) && within(m.page,s.journey.pages.length) &&
      (!i || p.pings[i-1].page<=m.page && p.pings[i-1].month<=m.month) &&
      (m.note===undefined || within(m.note,s.history.length-1) && s.history[m.note]?.month===m.month)))) return false;
  const applications=p.applications??[];
  if(!Array.isArray(applications) || applications.length>(s.jobs?.apps?.length||0) ||
     new Set(applications.map(a=>a?.employer)).size!==applications.length ||
     !applications.every((a,i)=>a && name(a.employer) && stamp({...a,service:'linkedin'}) &&
       within(a.note,s.history.length-1) && s.history[a.note]?.month===a.month &&
       s.jobs.apps.some(v=>v.employerId===a.employer && v.month===a.month && v.portal==='linkedout') &&
       (!i || applications[i-1].note<a.note && applications[i-1].page<=a.page))) return false;
  const log=p.actions, chat=p.threads;
  const receipt=(a,i)=>{
    if(!stamp(a) || !actions[a.service].includes(a.id) || !within(a.note,s.history.length-1)) return false;
    const h=s.history[a.note];
    // History supports both catalog strings and new bilingual pairs.
    return h?.month===a.month && h.phase==='playing' &&
      (!i || (log[i-1].note<a.note && log[i-1].page<=a.page && log[i-1].month<=a.month));
  };
  return validFollowups(s) && (p.followups||[]).every(stamp) && Array.isArray(log) && log.length<=(s.journey.objectives?12:10) &&
    log.every(receipt) &&
    new Set(log.map(a=>a.service+'.'+a.id)).size===log.length &&
    new Set(log.map(a=>a.service+'.'+a.month)).size===log.length &&
    Array.isArray(chat) && chat.length<=threadLimit &&
    chat.every((a,i)=>stamp(a) && name(a.name) && name(a.peer) &&
      (!i || (a.month>chat[i-1].month && a.page>=chat[i-1].page)) &&
      Array.isArray(a.tokens) && a.tokens.length===2 &&
      a.tokens.every((token,j)=>examples[a.service].some(row=>row[j]===token)));
}
