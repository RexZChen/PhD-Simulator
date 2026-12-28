import { agency } from '../data/intervention.js';
import { lastPage, quickRead } from '../data/journey.js';
import { connection } from '../data/degree.js';
import { requestById } from '../data/requests.js';
import { pushbacks } from '../data/minigames.js';
import { onSabbatical } from './advisor.js';
import { activeProject, editable } from './state.js';

// Keep the ordinary task id and the ordinary dispatch. A reply still costs
// the same energy and consumes the same rolls as it did in LabChat.
const reply=(id,type,request)=>({id,action:{type,id:request.id}});
const substantial=['grant','review','cover','slides','reschedule','babysit','seeds'];
const current=(s,r)=>r?.status==='open' && (!r.advisorId || r.advisorId===s.advisor.id);

function requestScene(s,r) {
  const cost=requestById[r.templateId].cost.energy;
  const enough=s.player.stats.energy>=cost;
  const options=[];
  if(enough) options.push(reply('do','REQUEST_DO',r));
  if(!r.pushed) {
    // Match the reader's previous recommendation when Energy is running low.
    const reserve=s.journey.rhythm==='people'?30:12;
    const push=reply('push','REQUEST_PUSH',r);
    if(s.player.stats.energy<cost+reserve) options.unshift(push);
    else options.push(push);
  }
  options.push(reply('no','REQUEST_DECLINE',r));
  return {kind:'negotiate',key:r.templateId,info:r,options};
}

function meeting(s,previous) {
  const from=s.pushback?.from;
  const pb=pushbacks.find(x=>x.id===s.pushback?.id);
  if(!pb) return;
  // An on-screen answer always gets its follow-up. For routine meetings
  // surface one representative interruption, not the entire meeting log.
  const direct=previous?.kind==='event' && previous.key===from && previous.direct===s.history.length;
  if(!direct) {
    if(s.month<6 || s.thesis || s.leaveWeeks || s.journey.pages.some(p=>p.kind==='pushback')) return;
    if(!['meet_prelim','meet_prelim_week','meet_deadline','meet_scope','meet_criticism',
      'meet_crunch_numbers','meet_plan_paper','meet_mid_recalibrate'].includes(from)) return;
  }
  return {kind:'pushback',key:pb.id,info:pb,options:pb.options.map(({id})=>({id,action:{type:'PUSHBACK',id}}))};
}

export function negotiationScene(s,request) {
  if(!agency(s) || s.phase!=='playing' || !s.advisor || onSabbatical(s)) return;
  const previous=lastPage(s);
  if(!request && s.stage==='pushback') return quickRead(s)?undefined:meeting(s,previous);
  if(s.stage!=='plan' || s.event) return;
  if(!request) {
    // Nobody else should accept work the player just tried to postpone.
    // This is the same task and the same week, even after a save or a tap
    // on Speed up. The core rule permits just one counteroffer.
    if(previous?.kind!=='negotiate' || previous.choice!=='push' || previous.result!=='open') return;
    const r=s.requests.find(x=>x.id===previous.ref);
    if(current(s,r) && r.pushed && r.templateId===previous.key && substantial.includes(r.templateId))
      return requestScene(s,r);
    return;
  }
  const r=s.requests.find(x=>x.id===request.id);
  if(quickRead(s) || s.thesis || s.leaveWeeks || s.month<3 || !current(s,r) || r.pushed ||
      r.templateId!==request.templateId || !substantial.includes(r.templateId)) return;
  if(r.templateId==='seeds' || r.templateId==='babysit') {
    const paper=activeProject(s);
    if(!editable(paper) || paper.kind==='thesis' || !['ml','nlp','systems','robotics'].includes(paper.topic)) return;
  }
  const seen=s.journey.pages.filter(p=>p.kind==='negotiate');
  const last=seen.at(-1);
  if((last && s.month-last.month<14) || seen.some(p=>p.ref===r.id || p.key===r.templateId)) return;
  const n=new Set(seen.map(p=>p.ref)).size;
  if(n>=3) return;
  // Save the last conversation for a real collision with other work.
  if(n===2 && !s.crunch && s.pressure<65 && s.player.stats.energy>=requestById[r.templateId].cost.energy+30) return;
  return requestScene(s,r);
}

// The automatic span after an answer can remove closed requests and even
// change supervisors. File the actual outcome before that span begins.
export function recordNegotiation(before,s,page,scene) {
  if(!agency(before)) return;
  if(page.kind==='pushback') page.ref=before.advisor.id;
  else if(page.kind==='negotiate' || page.kind==='request') {
    page.ref=scene.info.id;
    page.result=s.requests.find(r=>r.id===page.ref)?.status;
  } else return;
  page.value=connection(s)-connection(before);
}
