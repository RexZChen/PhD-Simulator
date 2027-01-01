import { nearby,deliveryLimit,errandGain,errandKey,previewErrand,settleErrand,validErrands,isRide } from '../data/errands.js';
import { errandJournal } from '../data/errand-stories.js';
import { hasMiniTote } from '../data/grocers.js';
import { pingBuddy } from './buddy-pings.js';
import { sceneFor,spendable } from './pocket.js';
import { samePrompt } from './state-choices.js';
import { journeyMoment } from './journey.js';
import { effects,log,say } from './state.js';
import { t } from '../i18n/index.js';

const closed=()=>{throw new Error(t('That action is unavailable.'));};

// The extra fields seal the displayed price and pickup time. A stale
// checkout cannot repeat an order, change its fare, or click a new scene.
const token=(s,scene,o)=>[scene.token,s.history.length,o.month,o.day,o.minute,Number(o.drive)].join('.');
function apply(s,row) {
  const {communication,...delta}=errandGain(row);
  if(communication) delta.skill={communication};
  effects(s,{...delta,money:-row.total});
}
function offers(s,scene) {
  if(!scene) return [];
  return nearby(s).map(o=>{
    const quote=previewErrand(s,o);
    let reason=deliveryLimit(s,o)?'used':quote.max>spendable(s)?'funds':'';
    if(!reason) {
      // Check the question privately. A surprise must not invalidate an
      // answer on the page already being read.
      const p=s.player;
      const copy={...s,player:{...p,stats:{...p.stats},hidden:{...p.hidden},skills:{...p.skills}}};
      apply(copy,settleErrand(s,o));
      if(!samePrompt(scene,journeyMoment(copy))) reason='busy';
    }
    return {quote,turn:token(s,scene,o),id:errandKey(o),reason};
  });
}
export const errandMenu=s=>offers(s,sceneFor(s));
function messageFor(o) {
  if(o.result==='ok') return isRide(o)?(o.tip>=6?'tip':null):o.direct<o.minutes?'late':null;
  if(o.result==='slow') return 'late';
  if(o.result==='wrong' || o.result==='swap') return 'mixup';
  return o.result;
}

export function orderErrand(state,{turn,id}={},buddyEnabled=true) {
  const scene=sceneFor(state);
  if(!scene || !validErrands(state)) return closed();
  const offer=offers(state,scene).find(a=>a.id===id);
  if(!offer || offer.turn!==turn || offer.reason) return closed();
  const item=nearby(state).find(o=>errandKey(o)===id);
  const s=structuredClone(state);
  const row=settleErrand(s,item);
  apply(s,row);
  // A nearly full health bar may only tick up one point. Keep the actual
  // change so an old receipt won't claim credit for a later recovery.
  const meter=(p,k)=>Math.round(p.stats[k]??p.hidden[k]??p.skills[k]);
  const impact=Object.fromEntries(Object.keys(errandGain(row)).map(k=>
    [k,meter(s.player,k)-meter(state.player,k)]));
  const note=s.history.length,page=s.journey.pages.length;
  const pair=errandJournal(s,row);
  log(s,say(s,'',{pair}),false,{pair});
  (s.journey.errands??=[]).push({...row,page,note,used:false,impact});
  const topic=hasMiniTote(s) && !hasMiniTote(state)?'tote':messageFor(row);
  if(topic && buddyEnabled) pingBuddy(s,topic,undefined,note);
  if(!validErrands(s) || !samePrompt(scene,journeyMoment(s)) || s.history.length!==note+1 ||
    s.player.stats.money!==state.player.stats.money-row.total ||
    ['month','week','day','dayIndex','rng','stage','phase','debt'].some(k=>state[k]!==s[k])) return closed();
  return s;
}

// Advance a running clock only to the recorded tap. Planner receipts that
// came before this one have already been replayed in journal order.
export function replayOrder(s,action) {
  const scene=sceneFor(s);
  const {day,minute}=action,live=s.journey?.live;
  if(!scene || live && (live.day>day || live.day===day && live.minute>minute)) return closed();
  if(live) s={...s,journey:{...s.journey,live:{day,minute}}};
  const next=orderErrand(s,{turn:token(s,scene,action),id:errandKey(action)},false);
  const saved=next.journey.errands.at(-1);
  if(Object.keys(saved).some(k=>k!=='used' && k!=='impact' && saved[k]!==action[k]) ||
    Object.keys(saved.impact).some(k=>saved.impact[k]!==action.impact[k])) return closed();
  return next;
}
