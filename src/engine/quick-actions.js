import { readings } from '../data/degree.js';
import { shortcutsByStat } from '../data/quick-actions.js';
import { flattery } from '../data/gambles.js';
import { canReachOut } from '../data/outreach.js';
import { sealedPaper } from '../data/story.js';
import { objectiveRun,prelimGpa } from '../data/objectives.js';
import { syncProject } from './paper.js';
import { activeProject,effects,log,say } from './state.js';
import { journeyMoment } from './journey.js';
import { circumstance } from './callbacks.js';
import { t } from '../i18n/index.js';

const taken=s=>s.journey.boosts||[];
function manuscript(s) {
  const p=activeProject(s);
  return p && !p.prior && !p.wizardStep && ['main','side','thesis'].includes(p.kind) &&
    ['Idea','Prototype','Experiments','Drafting'].includes(p.status)?p:null;
}
export function quickValues(s) {
  const active=manuscript(s);
  const study=objectiveRun(s) && !!s.program && (!s.milestones.prelim || s.milestones.prelim==='retake');
  const prep=!s.thesis && s.milestones.defense!=='pass' && !s.milestones.graduated;
  return {...readings(s),energy:Math.round(s.player.stats.energy),stress:Math.round(s.player.hidden.stress),
    gpa:study?prelimGpa(s):null,prep:prep?Math.round(s.readiness):null,career:Math.round(s.career),
    experiment:active && active.kind!=='thesis'?Math.floor(active.progress):null,
    research:active?Math.floor(active.draft):null};
}

// The draft and the experiment are different bars. Only the active, editable
// manuscript can be worked on. No shortcut may submit, approve or accept it.
export function workStep(s) {
  const p=manuscript(s);
  if(!p) return;
  if(p.kind!=='thesis' && p.progress<40) return 'experiment';
  if(p.draft<(p.kind==='thesis'?90:60)) return 'research';
}
export function boostChanges(before,after) {
  const a=quickValues(before),b=quickValues(after);
  return Object.entries(b).filter(([k,v])=>v!==null && a[k]!==null && a[k]!==v)
    .map(([k,v])=>[k,Math.round((v-a[k])*100)/100]);
}
function apply(draft,stat,cost,delta) {
  effects(draft,cost);
  if(delta) effects(draft,delta);
  if(stat==='research' || stat==='experiment') syncProject(draft);
}
function record(draft,stat,id) {
  const entry={id,stat,month:draft.month,page:draft.journey.pages.length,note:draft.history.length};
  (draft.journey.boosts??=[]).push(entry);
}

// A small shift in trust must never change a number already on the table.
// Check *all* outcomes. Otherwise the button itself could predict the roll.
function preview(s,stat,idea,scene) {
  if((idea.effects.energy||0)+s.player.stats.energy<0 ||
     (idea.effects.money||0)+s.player.stats.money<0) return {reason:'tired'};
  const before=quickValues(s)[stat];
  let quote;
  for(const [delta] of idea.outcomes||[[{}]]) {
    const draft=structuredClone(s);
    apply(draft,stat,idea.effects,delta);
    if(idea.reach) record(draft,stat,idea.id);
    const after=quickValues(draft)[stat];
    if(!quote && (after==null || (stat==='stress'?after>=before:after<=before))) return {reason:'cap'};
    const next=journeyMoment(draft);
    if(scene.token!==next.token || next.options.length!==scene.options.length ||
      next.options.some((o,i)=>o.id!==scene.options[i].id) ||
      (scene.kind==='defenseTalk' && scene.info.bid!==next.info.bid)) return {reason:'busy'};
    if(!quote) {
      quote={idea,stat,before,turn:scene.token};
      if(idea.risk) {
        const paid=structuredClone(s);
        apply(paid,stat,idea.effects);
        quote.risk=idea.risk;
        quote.changes=boostChanges(s,paid);
      } else {
        quote.after=after;
        quote.changes=boostChanges(s,draft);
      }
    }
  }
  return quote;
}

// Rotate the set as the story advances. Reopening the same question keeps
// the same costs. Use the recent history to put tried ideas at the back.
function order(s,stat,list,step) {
  if(!list.length) return [];
  const first=(s.seed+s.journey.pages.length*step)%list.length;
  const recent=taken(s).filter(a=>a.stat===stat).slice(-5);
  const rank=x=>recent.findLastIndex(a=>a.id===x.id);
  return [...list.slice(first),...list.slice(0,first)].sort((a,b)=>rank(a)-rank(b));
}

export function suggestions(s,stat,{limit=3,id}={}) {
  const blocked=reason=>({reason,ideas:[]});
  if(!s?.journey?.active || !Object.hasOwn(shortcutsByStat,stat)) return blocked('busy');
  if(sealedPaper(s)) return blocked('letter');
  if(taken(s).at(-1)?.month===s.month) return blocked('used');
  if(s.phase!=='playing' || !s.program || !s.advisor || s.milestones.graduated ||
     !['plan','event'].includes(s.stage) || s.pushback || s.trip || s.pendingRelocation || s.leaveWeeks ||
     s.journey.pages.at(-1)?.ref==='waiting') return blocked('busy');
  const value=quickValues(s)[stat];
  if(value==null) return blocked(['experiment','research'].includes(stat)?'draft':stat==='gpa'?'filed':'busy');
  const scene=journeyMoment(s);
  if(['resume','photoExit','returning','successor','departure','mediation'].includes(scene.kind)) return blocked('busy');
  if(stat!=='money' && (stat==='stress'?value===0:stat==='gpa'?value===4:value>=100)) return blocked('cap');
  // Keep the original options until academic capital is nearly exhausted.
  const list=stat==='visibility'?shortcutsByStat[stat].filter(x=>
    x.reach?canReachOut(s):s.player.stats.academicCapital<100):shortcutsByStat[stat];
  const normal=order(s,stat,list.filter(x=>!x.outcomes),2);
  const away=stat==='advisor' && (s.flags.remoteAdvisor || s.flags.sabbaticalUntil>s.month);
  const bets=away?[]:order(s,stat,list.filter(x=>x.outcomes),1);
  // Keep the risk and the two dependable choices together when browsing
  // later pages too. An unavailable idea never blocks the next one.
  const queue=[];
  for(let i=0;i*2<normal.length || i<bets.length;i++)
    queue.push(...normal.slice(i*2,i*2+2),...bets.slice(i,i+1));
  const ideas=[];
  let reason;
  for(const idea of queue) {
    if(id!==undefined && idea.id!==id) continue;
    const quote=preview(s,stat,idea,scene);
    if(!quote.reason) ideas.push(quote);
    else if(!reason || reason==='tired') reason=quote.reason;
    if(ideas.length===limit) break;
  }
  return ideas.length?{ideas}:blocked(reason||'busy');
}

// A one-card consumer can still request the top pick.
export function suggestion(s,stat) {
  const {ideas,reason}=suggestions(s,stat);
  if(reason) return {reason};
  return {...ideas[0],alternative:ideas.slice(1).find(q=>q.risk)};
}

// Stable for this student, idea and month. A reload or another language
// cannot change the reply or consume one of the simulation's research rolls.
function respond(s,stat,idea) {
  if(!idea.outcomes) return [{},...idea.note];
  const salt=[...idea.id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),Math.imul(s.month+19,0x9e3779b1));
  const roll=circumstance(s,salt);
  let win=.54,loss=.16;
  if(stat==='advisor') {
    const a=s.advisor;
    const repeated=taken(s).filter(q=>flattery.some(f=>f.id===q.id) && s.month-q.month<=6).length;
    win=({parent:.33,empire:.65,warlord:.6,chaos:.48,star:.52,ghost:.26})[a.archetype]??.43;
    if(idea.id==='tribute' && a.caring>=65 || idea.id==='fan' && a.ambition>=70) win+=.13;
    win=Math.max(.08,win-Math.min(.31,repeated*.12)-Math.min(.18,s.relationship.conflict*.004));
    loss=Math.min(.52,.1+a.toxicity*.002+repeated*.07);
  } else if(stat==='visibility') win+=Math.min(.2,s.player.skills.communication*.002);
  else if(stat==='money') {win=.58;loss=.24;}
  return idea.outcomes[roll<win?0:roll>1-loss?2:1];
}

export function quickAction(s,{turn,stat,id}) {
  // The chosen id may be on any page. Revalidate it against the current
  // scene at commit and replay, without saving a carousel position.
  const [choice]=suggestions(s,stat,{id}).ideas;
  if(!choice?.idea || choice.turn!==turn || choice.idea.id!==id)
    throw new Error(t('That action is unavailable.'));
  const {idea}=choice;
  const draft=structuredClone(s);
  const [delta,en,zh]=respond(s,stat,idea);
  apply(draft,stat,idea.effects,delta);
  record(draft,stat,id);
  const ref={pair:[en,zh]};
  log(draft,say(draft,'',ref),false,ref);
  return draft;
}
