import { specialMoves,thresholds } from '../data/state-choices.js';
import { sealedPaper } from '../data/story.js';
import { readings } from '../data/degree.js';
import { effects } from './state.js';
import { narrate } from './terms.js';

// Use the player's rounded HUD numbers. Don't infer a decision from a stat
// change inside an unopened envelope or from a vote behind a closed door.
export function currentState(s,scene) {
  if(s.phase!=='playing' || !s.program || !s.advisor || s.milestones.graduated ||
     sealedPaper(s) || s.journey.pages.at(-1)?.ref==='waiting') return;
  const stats={...readings(s),energy:Math.round(s.player.stats.energy),stress:Math.round(s.player.hidden.stress)};
  const alone=scene.kind==='meeting' && scene.info.from==='advisor' ||
    scene.kind==='defenseTalk' || scene.kind==='proposalTalk' && scene.key!=='clinic' ||
    scene.kind==='event' && scene.info.category==='meeting' && !scene.info.conditions?.cancelled && scene.key.startsWith('meet_');
  const fog=stats.stress>=thresholds.stress;
  const ill=stats.health<thresholds.health;
  const tense=alone && stats.advisor<thresholds.advisor;
  const tired=stats.energy<thresholds.energy;
  return {stats,fog,ill,tense,tired};
}

// A gate may hide a shortcut, never the deadline, a lifeline or the only
// way to continue. Only one regular choice can be blocked at a time.
function restriction({kind,key},state) {
  const {fog,ill,tired,tense}=state;
  const costly={labLoop:'rush',term:'sprint',nextPaper:'replicate',review:'experiments',illness:'work',sickDay:'join'};
  const tricky={abstract:'range',figure:'script',assumption:'expand',notebook:'fresh',cuts:'table',
    revision:'rerun',overlap:'benchmark',outlier:'repeatRun',coauthor:'mechanism',coldRead:'isolate'};
  const id=costly[kind] || (kind==='proof' && tricky[key]);
  if(id) {
    if(ill && ['labLoop','term','nextPaper','illness','sickDay'].includes(kind)) return {id,stat:'health'};
    // Stress makes sustained reasoning harder. Players can still panic
    // and pull an all-nighter if they have the health and energy for it.
    if(fog && (kind==='proof' || kind==='review')) return {id,stat:'stress'};
    if(tired) return {id,stat:'energy'};
  }
  if(tense && kind==='defenseTalk' && key==='ask') return {id:'date',stat:'advisor'};
}

// Retain the original menu for checking whether an instant action would
// actually replace the question. Crossing a threshold may change its replies.
export function withState(s,scene) {
  const body=currentState(s,scene);
  if(!body) return scene;
  if(s.journey.vitalsFrom==null || s.journey.pages.length<s.journey.vitalsFrom ||
      scene.options.length<3) return scene;
  const lock=restriction(scene,body);
  const base=scene.options;
  const locked=lock && base.some(o=>o.id===lock.id)?lock:null;
  const choices=locked?base.filter(o=>o.id!==locked.id):base;
  const match=Object.entries(specialMoves).find(([id,m])=>{
    if(m.kind!==scene.kind || m.key && m.key!==scene.key || choices.length>=4 ||
        !choices.some(o=>o.id===m.base) || s.journey.pages.some(p=>p.special===id)) return false;
    if(m.effects.energy && body.stats.energy<(m.kind==='fund'?14:m.kind==='nextPaper'?9:3)) return false;
    if(m.kind==='review' && body.fog && id==='hallway') return false;
    const value=body.stats[m.stat];
    return value>=(m.min??0) && value<=(m.max??100);
  });
  if(!locked && !match) return scene;
  const bonus=match && {...choices.find(o=>o.id===match[1].base),id:match[0],via:match[1].base};
  return {...scene,base,locked,bonus,options:bonus?[...choices,bonus]:choices};
}

export function samePrompt(a,b) {
  const one=a.base??a.options,two=b.base??b.options;
  return a.token===b.token && one.length===two.length && one.every((o,i)=>o.id===two[i].id) &&
    (a.kind!=='defenseTalk' || a.info.bid===b.info.bid);
}

export function finishState(before,s,scene,page) {
  if(page.special) {
    const move=specialMoves[page.special];
    const project=page.kind==='labLoop'?s.projects.find(p=>p.id===page.ref):undefined;
    effects(s,move.effects,null,project);
    narrate(s,page,...move.note);
  }
  // The nerves hit once, on attendance. Looking at the invitation, saying
  // no or asking someone else into the room carries no automatic charge.
  if(['meeting','event','defenseTalk','proposalTalk'].includes(scene.kind) && s.journey.vitalsFrom!=null &&
     currentState(before,scene)?.tense &&
     !(scene.kind==='meeting' && page.choice==='decline') &&
     !(['proposalTalk','defenseTalk'].includes(scene.kind) && ['chair','witness'].includes(page.choice)) &&
     page.special!=='indexCard') {
    effects(s,{stress:3});
    page.nerves=true;
  }
}
