// A shortcut through the existing decisions. Use the applicant's stated
// priority and background, never hidden writer scores or admissions results.
import { isReading } from '../data/journey.js';
import { objectiveRun } from '../data/objectives.js';
import { t } from '../i18n/index.js';
import { fileSteps } from './applicant.js';
import { journeyMoment, playPage } from './journey.js';

function answer(s,scene) {
  if(!isReading(s) || s.event || !scene?.options?.length) return;
  const route=s.journey.pages.find(p=>p.key==='route'+Number(!!s.flags.secondCycle))?.choice || s.story.route;
  const rent=route==='rent';
  const {background,firstGen}=s.player.profile;
  if(s.phase==='prep') {
    if(objectiveRun(s)) {
      const [next]=fileSteps(s);
      if(scene.kind==='filing' && next?.kind===scene.kind && next.key===scene.key) return 'send';
      return;
    }
    if(scene.kind==='statement') return rent?'friend':'specific';
    if(scene.kind==='writer') return !rent && ['industry','changer'].includes(background)?'rec-3':'rec-0';
  }
  if(s.phase!=='interviews') return;
  if(['interviewPrep','interview'].includes(scene.kind) && scene.info?.app?.interview?.story) {
    const {q}=scene.info;
    if(q.prep) return q.round===1?(rent?'read':background==='theory'?'chalk':'slides'):(rent?'ask':'annotate');
    return q.options.find(o=>o.prepared)?.id;
  }
  if(scene.kind==='reuse') return 'same';
  if(scene.kind!=='interview') return;
  return {
    experience:rent?'ask':'honest', compute:'eval', questions:rent?'time':'style',
    why_me:rent?'honest':'method', gap:'plain', weekend:'turn', compare:'trajectory',
    funding_q:rent?'why':'applying', family:'deflect', visa_q:rent?'facts':'prepared',
    age:'asset', first_gen:firstGen==='yes'?'no':'why_ask', speed:'depends',
    independence:'lots', money_talk:'summer',
  }[scene.key];
}

export function canDelegate(s,scene) {
  const id=answer(s,scene);
  return typeof id==='string' && scene.options.some(o=>o.id===id);
}

export function* delegateApplications(state,token,settings={}) {
  let s=state;
  let scene=journeyMoment(s);
  if(scene.token!==token || !canDelegate(s,scene)) throw new Error(t('That action is unavailable.'));
  for(let n=1;n<=128;n++) {
    s=yield* playPage(s,scene.token,answer(s,scene),settings);
    s.journey.pages.at(-1).delegated=true;
    scene=journeyMoment(s);
    // Unknown questions, interruptions, and every envelope belong to the player.
    if(!canDelegate(s,scene)) return s;
    if(n%4===0) yield s.month;
  }
  throw new Error(t('That action is unavailable.'));
}
