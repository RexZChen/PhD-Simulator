import { createRun,drawApplicant } from '../engine/state.js';
import { prepareRun } from '../engine/game.js';
import { journeyMoment,enterJourney,playPage } from '../engine/journey.js';
import { validRun } from '../engine/save.js';
import { previousDraft } from '../data/story.js';
import { turningPoint } from '../data/yearbook.js';
import { respond } from './phone.js';
import { purchase } from '../engine/pocket.js';
import { setPlan } from '../engine/agenda.js';
import { planToken } from '../data/agenda.js';
import { tr } from './reader-text.js';

const mismatch=()=>{throw new Error(tr(
  'This file no longer plays out the same way. Your ending is safe. You can still start over with this applicant.',
  '这份旧档案已经无法原样重演。原结局还在，仍可用同一个人从头开始。'));};

export function forkIndex(s) {
  const j=s?.journey;
  if(s?.phase!=='ending' || !j?.replayable || !j.phone || (!s.drawn && !s.originalForm) ||
      !['gift','route'].includes(j.pages[0]?.kind) || j.pages.some(p=>p.rng==null || p.mode==null)) return -1;
  const {index}=turningPoint(s);
  // A memorable piece of news can itself have only one button. Go back
  // to the preceding choice. Page zero already has a dedicated replay.
  for(let i=index;i>0;i--) if(j.pages[i].mode&8) return i;
  return -1;
}

// Replay only the prefix into a local draft. Stop rather than silently giving
// a different person the old applicant's future after a simulation update.
export function* rewind(s,edition=0) {
  const at=forkIndex(s);
  if(at<0) return mismatch();
  const {pages,phone}=s.journey;
  const extras=[...phone.actions,...(s.journey.purchases||[])].sort((a,b)=>a.note-b.note);
  const form=s.originalForm;
  let draft=enterJourney(prepareRun(form?createRun(s.seed,form):drawApplicant(s.seed)));
  if(s.degreeEdition==null) delete draft.degreeEdition;
  if(form) draft.originalForm={...form};
  draft.seenBefore={...s.seenBefore};
  if(s.deskNote) draft.deskNote={...s.deskNote,kept:false};
  for(let i=0;i<=at;i++) {
    const p=pages[i];
    draft.journey.pace=p.mode&1?'quick':'story';
    const scene=journeyMoment(draft);
    if(draft.rng!==p.rng || scene.kind!==p.kind || scene.key!==p.key || draft.phase!==p.phase ||
        !scene.options.some(o=>o.id===p.choice)) return mismatch();
    for(const item of s.journey.agenda||[]) {
      if(item.page===i) draft=setPlan(draft,{...item,turn:planToken(draft)});
    }
    for(const action of extras) {
      if(action.page!==i) continue;
      if(action.note!==draft.history.length || action.month!==draft.month) return mismatch();
      draft=action.service?respond(draft,{turn:scene.token,service:action.service,id:action.id}):
        purchase(draft,{turn:scene.token,id:action.id});
    }
    if(draft.history.length!==p.start) return mismatch();
    if(i===at) break;
    draft=yield* playPage(draft,scene.token,p.choice,{pace:p.mode&2?'quick':'story',buddyEnabled:!(p.mode&4),answers:p.answers});
    yield i;
  }
  draft.persistedSeen={...draft.seen};
  draft.journey.phone.edition=edition>>>0;
  draft.journey.phone.threads=structuredClone(phone.threads.filter(m=>m.page<=at));
  draft.story.echo=previousDraft(s);
  draft.journey.prior={at,choice:pages[at].choice};
  if(!validRun(draft)) return mismatch();
  return draft;
}
