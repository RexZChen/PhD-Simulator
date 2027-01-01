import { replayOrder } from '../engine/errands.js';
import { recreateApplicant } from '../engine/state.js';
import { prepareRun } from '../engine/game.js';
import { journeyMoment,enterJourney,playPage,pageChoice } from '../engine/journey.js';
import { validRun } from '../engine/save.js';
import { previousDraft } from '../data/story.js';
import { turningPoint } from '../data/yearbook.js';
import { sendApplication } from '../engine/app-work.js';
import { respond } from './phone.js';
import { purchase } from '../engine/pocket.js';
import { quickAction } from '../engine/quick-actions.js';
import { setPlan } from '../engine/agenda.js';
import { progressCampus } from '../engine/campus.js';
import { endsAt, monthFor, planAt, planToken } from '../data/agenda.js';
import { tr } from './reader-text.js';

const mismatch=()=>{throw new Error(tr(
  'This file no longer plays out the same way. Your ending is safe. You can still start over with this applicant.',
  '这份旧档案已经无法原样重演。原结局还在，仍可用同一个人从头开始。'));};

const revisitable=p=>p && (p.mode&8) && p.kind!=='gift' && !(p.kind==='hearing' && p.result==='closed');

export function forkIndex(s) {
  const j=s?.journey;
  if(s?.phase!=='ending' || !j?.replayable || !j.phone || (!s.drawn && !s.originalForm) ||
      !['gift','route','motivation'].includes(j.pages[0]?.kind) || j.pages.some(p=>p.rng==null || p.mode==null)) return -1;
  const {index}=turningPoint(s);
  // A memorable piece of news can itself have only one button. Go back
  // to the preceding choice. Page zero already has a dedicated replay.
  for(let i=index;i>0;i--) if(revisitable(j.pages[i])) return i;
  // Some application endings point at the very first page. There can
  // still be a statement, a writer and a whole second cycle to revisit.
  return j.pages.findIndex((p,i)=>i>0 && revisitable(p));
}

// The highlighted choice is a recommendation, not the only way back.
// Signing the final release after all extensions have been exhausted is
// deliberately excluded. There is no remaining route to the degree there.
export function forks(s) {
  const preferred=forkIndex(s);
  if(preferred<0) return [];
  const all=s.journey.pages;
  const choices=[];
  for(let i=all.length-1;i>0;i--) {
    const p=all[i];
    if(i!==preferred && revisitable(p)) choices.push(i);
  }
  return [preferred,...choices];
}

// A booking may have been made several decisions before the player watched
// it happen. Advance only to its end, so the next tap sees the same balance.
function replayCampus(s,item) {
  const {week,day,slot}=item;
  const booked=planAt(s,week,day,slot);
  if(!s.journey.live || monthFor(week)!==s.month || !booked || booked.page!==item.page ||
      booked.id!==item.id || booked.store!==item.store || booked.ref!==item.ref || booked.project!==item.project) return mismatch();
  // One checkpoint can finish several blocks. A block can also award an
  // achievement before its receipt, so check the note after settlement.
  const next=booked.note===undefined?progressCampus(s,{day,minute:endsAt[slot]}):s;
  const done=planAt(next,week,day,slot);
  if(!done || done.note!==item.note || done.liveAt!==item.liveAt || done.result!==item.result ||
      done.reason!==item.reason) return mismatch();
  return next;
}

// Replay only the prefix into a local draft. Stop rather than silently giving
// a different person the old applicant's future after a simulation update.
export function* rewind(s,edition=0,at=forkIndex(s)) {
  if(!Number.isInteger(at) || !forks(s).includes(at)) return mismatch();
  const {pages,phone,agenda=[]}=s.journey;
  const extras=[...phone.actions,...(phone.followups||[]),...(phone.applications||[]),
    ...(s.journey.purchases||[]),...(s.journey.errands||[]),...(s.journey.boosts||[]),...agenda.filter(a=>a.liveAt!==undefined)]
    .sort((a,b)=>a.note-b.note);
  const form=s.originalForm;
  let draft=enterJourney(prepareRun(recreateApplicant(s)));
  delete draft.journey.entryFrom;
  if(s.journey.highlights) draft.journey.highlights=true;
  if(s.journey.patentEdition) draft.journey.patentEdition=1;
  if(s.journey.sceneSet!=null) draft.journey.sceneSet=s.journey.sceneSet;
  if(s.journey.extraYear) draft.journey.extraYear=true;
  if(s.journey.objectives) { draft.journey.objectives=true; draft.milestones.proposalMonth=null; }
  if(s.journey.objectives) draft.journey.interviewEdition=s.journey.interviewEdition??
    Number(!pages.some(p=>p.kind==='interview' && p.round==null));
  if(s.journey.starterStamps) draft.journey.starterStamps=s.journey.starterStamps;
  if(s.degreeEdition==null) delete draft.degreeEdition;
  if(form) draft.originalForm={...form};
  draft.seenBefore={...s.seenBefore};
  if(s.deskNote) draft.deskNote={...s.deskNote,kept:false};
  for(let i=0;i<=at;i++) {
    const p=pages[i];
    if(i<(s.journey.entryFrom??pages.length)) draft.journey.historicTravel=true;
    else {
      delete draft.journey.historicTravel;
      draft.journey.entryFrom=s.journey.entryFrom;
    }
    if(s.journey.searchFrom===i) draft.journey.searchFrom=i;
    // Until the first post-upgrade choice, restore the original automation
    // including its exact stopping point and random stream.
    if(i<(s.journey.interactiveFrom??pages.length)) draft.journey.reconstructing=true;
    else delete draft.journey.reconstructing;
    draft.journey.pace=p.mode&1?'quick':'story';
    if(s.journey.vitalsFrom===i) draft.journey.vitalsFrom=i;
    const scene=journeyMoment(draft);
    if(scene.kind!==p.kind || scene.key!==p.key || draft.phase!==p.phase) return mismatch();
    // Restore only the rules the player had made at this fork. Calendar
    // rollover will regenerate automatic dates on the original turn.
    if(s.journey.routines?.length) {
      const known=s.journey.routines.filter(r=>r.page<=i).map(r=>{
        const {until,ended,...active}=r;
        return ended>i?active:{...r};
      });
      if(known.length) draft.journey.routines=known;
    }
    for(const item of agenda) {
      if(item.page===i && !item.auto) draft=setPlan(draft,{...item,turn:planToken(draft),replay:true});
    }
    for(const action of extras) {
      if((action.liveAt??action.page)!==i) continue;
      if(action.liveAt!==undefined) {
        draft=replayCampus(draft,action);
        continue;
      }
      if(action.note!==draft.history.length || action.month!==draft.month) return mismatch();
      draft=action.via?replayOrder(draft,action):
        action.employer?sendApplication(draft,{turn:scene.token,id:action.employer}):
        action.stat?quickAction(draft,{turn:scene.token,stat:action.stat,id:action.id}):
        action.service?respond(draft,{turn:scene.token,service:action.service,id:action.id}):
        purchase(draft,{turn:scene.token,id:action.id});
    }
    // A quick action may have unlocked this exact answer.
    const chosen=p.special??p.choice;
    if(!pageChoice(journeyMoment(draft),chosen)) return mismatch();
    // Job applications make a real hiring draw before the page records its RNG.
    if(draft.rng!==p.rng || draft.history.length!==p.start) return mismatch();
    if(i===at) break;
    draft=yield* playPage(draft,scene.token,chosen,{
      replaying:true,cinema:!!p.cinema,pace:p.mode&2?'quick':'story',buddyEnabled:!(p.mode&4),answers:p.answers,
      schoolPlan:p.schoolPlan,handsOn:p.handsOn,handMail:p.handMail,paperWork:p.paperWork,replyEdits:p.replyEdits,
      pitch:p.pitch,fromPaper:p.fromPaper,slide:p.slide,pitchPapers:!!p.pitchPapers,originalRef:p.ref,
    });
    if(p.delegated) draft.journey.pages.at(-1).delegated=true;
    yield i;
  }
  delete draft.journey.reconstructing;
  delete draft.journey.historicTravel;
  draft.persistedSeen={...draft.seen};
  draft.journey.phone.edition=edition>>>0;
  draft.journey.phone.threads=structuredClone(phone.threads.filter(m=>m.page<=at));
  const notes=phone.pings?.filter(m=>m.page<=at);
  if(notes?.length) draft.journey.phone.pings=structuredClone(notes);
  else delete draft.journey.phone.pings;
  draft.story.echo=previousDraft(s);
  draft.journey.prior={at,choice:pages[at].special??pages[at].choice};
  if(!validRun(draft)) return mismatch();
  return draft;
}
