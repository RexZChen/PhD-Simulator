import { threadLimit, unlockedPhones, introducePhone, validPhone } from '../data/phone.js';
import { sealedPaper } from '../data/story.js';
import { journeyMoment } from './journey.js';
import { buddy, generate, localLine } from './buddy.js';
import { tokens, voices } from './buddy-language.js';
import { storyAt } from '../data/phone-stories.js';
import { firstName, log, effects } from './state.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};
export const relocating=scene=>['successor','departure','mediation'].includes(scene.kind);
export const canRespond=(s,scene)=>s.phase==='playing' && s.stage==='plan' && !s.event &&
  !s.milestones.graduated && s.milestones.defense!=='pass' && !s.pushback && !s.trip &&
  !s.leaveWeeks && !s.pendingRelocation && !s.flags.remoteTerm && !relocating(scene) &&
  !['corridor','photoExit','returning'].includes(scene.kind);
export function correspondent(s,scene) {
  if(s.phase!=='playing' || sealedPaper(s) || relocating(scene) || s.flags.remoteTerm ||
    s.pendingRelocation || s.milestones.graduated ||
    s.journey.phone?.threads.at(-1)?.month===s.month) return;
  return buddy(s);
}

// These are two-phrase asides, not generated simulation events. The third
// token in the shared model is an outing. Never print it or apply its effects.
function sendAside(s,scene,service,phone) {
  const who=correspondent(s,scene);
  if(!who) return blocked();
  const voice=[...who.name].reduce((n,c)=>n+c.charCodeAt(0),0)%voices;
  const seed=s.seed^Math.imul(s.month+1,0x9e3779b1)^Math.imul(who.id.length+voice,0x632be59b);
  const stream=n=>({rng:(seed^Math.imul(n,0x85ebca6b))>>>0});
  const previous=phone.threads.filter(a=>a.service===service).map(a=>a.tokens);
  // Replaying the same person can change a punchline without copying chat
  // logs across runs, or consuming even one draw from the game RNG.
  if(phone.edition && !previous.length)
    previous.push(generate(service,voice,stream(phone.edition-1)));
  const sequence=generate(service,voice,stream(phone.edition),previous).slice(0,2);
  phone.threads.push({service,page:s.journey.pages.length,month:s.month,peer:who.id,
    name:firstName(who.name),tokens:sequence});
  if(phone.threads.length>threadLimit) phone.threads.shift();
}
export const asideText=a=>a.tokens.map(id=>localLine(tokens[id])).join(localLine([' ','']));

// A tap is bound to the exact decision behind the shade. Service adapters
// recheck their current offer on the draft. Reopening or expanding one never
// enters this transaction. Never silently replace the question under a player.
export function phoneChoice(state,{turn,service,id},apply) {
  if(!unlockedPhones(state).includes(service)) return blocked();
  const scene=journeyMoment(state);
  if(turn!==scene.token) return blocked();
  const s=structuredClone(state);
  if(!s.journey.phone) introducePhone(s,true);
  const phone=s.journey.phone;
  if(id==='ask') {
    sendAside(s,scene,service,phone);
  } else if(id?.startsWith('story-')) {
    if(!canRespond(s,scene) || sealedPaper(s)) return blocked();
    const arc=storyAt(s,service);
    const pick=arc?.choices.findIndex(a=>a.id===id)??-1;
    if(pick===-1) return blocked();
    const {effects:delta,note:pair}=arc.choices[pick];
    effects(s,delta);
    const note=s.history.length;
    log(s,localLine(pair),false,{pair});
    (phone.followups??=[]).push({service,id,key:arc.key,pick,month:s.month,page:s.journey.pages.length,note});
  } else {
    if(phone.followups?.some(a=>a.service===service && a.month===s.month)) return blocked();
    if(!canRespond(s,scene) || (sealedPaper(s) && (service!=='openreview' || id!=='pray')) ||
      phone.actions.some(a=>a.service===service && (a.id===id || a.month===s.month))) return blocked();
    const pair=apply?.(s,service,id);
    if(!Array.isArray(pair) || pair.length!==2 || !pair.every(x=>typeof x==='string' && x.length)) return blocked();
    const note=s.history.length;
    log(s,localLine(pair),false,{pair});
    phone.actions.push({service,id,month:s.month,page:s.journey.pages.length,note});
  }
  if(!validPhone(s) || ['month','week','day','dayIndex','turnBite','stage','rng','phase'].some(k=>state[k]!==s[k]) ||
    journeyMoment(s).token!==turn) return blocked();
  return s;
}
