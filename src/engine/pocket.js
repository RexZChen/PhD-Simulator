import { counter,stock,validPurchases,visit } from '../data/pocket.js';
import { sealedPaper } from '../data/story.js';
import { folio,manuscriptNo } from '../data/manuscripts.js';
import { journeyMoment } from './journey.js';
import { activeProject,effects,log,say } from './state.js';
import { syncProject } from './paper.js';
import { t } from '../i18n/index.js';

export { validPurchases };

export function spendable(s) {
  const money=s?.player?.stats?.money,debt=s?.debt??0;
  if(!Number.isFinite(money) || !Number.isFinite(debt)) return 0;
  return Math.max(0,Math.floor(money-Math.max(0,debt)));
}

const closed=()=>{throw new Error(t('That action is unavailable.'));};
const orders=s=>s.journey.purchases||[];
const labels={
  energy:['Energy','精力'],health:['Health','健康'],stress:['Stress','压力'],hope:['Hope','希望'],
  loneliness:['Loneliness','孤独感'],career:['Job prep','求职准备'],communication:['Speaking','表达'],
  progress:['Progress','实验进度'],evidence:['Evidence','实验证据'],
};

function atCounter(s) {
  return s?.journey?.active && s.phase==='playing' && s.stage==='plan' && !sealedPaper(s) &&
    !s.milestones.graduated && s.milestones.defense!=='pass' && !s.event && !s.pushback && !s.trip &&
    !s.leaveWeeks && !s.pendingRelocation && !s.flags.remoteTerm && !(s.crisis && !s.crisis.resolved) &&
    s.journey.pages.at(-1)?.ref!=='waiting';
}
function sceneFor(s) {
  if(!atCounter(s)) return;
  const scene=journeyMoment(s);
  if(!['departure','successor','mediation','corridor','photoExit','returning','resume'].includes(scene.kind)) return scene;
}

function available(s,item) {
  if(item.id==='compute') {
    const p=activeProject(s);
    return p && !p.prior && ['main','side'].includes(p.kind) &&
      ['Idea','Prototype','Experiments','Drafting'].includes(p.status) && p.progress<100;
  }
  if(item.id==='mock') return s.month>=18 && !s.jobs.noSearch && !s.jobs.outside;
  if(item.id==='pin') return s.journey.pages.some(p=>p.kind==='labLoop');
  if(item.id==='print') return s.counts.accepted>0;
  return true;
}

function stat(s,k) {
  const p=s.player;
  return Math.round(p.stats[k]??p.hidden[k]??p.skills[k]??s[k]??activeProject(s)?.[k]);
}

const sameQuestion=(a,b)=>a.token===b.token && a.options.length===b.options.length &&
  a.options.every((o,i)=>o.id===b.options[i].id);

// Quoting a price must use the exact same diminishing returns and caps as
// the purchase. Only copy the fields touched by these effects for the preview.
function quote(s,item,scene) {
  const prior=orders(s),status=stock(item,prior,s.month);
  if(status==='gone' || !available(s,item)) return;
  const order=visit(item,prior.filter(r=>r.id===item.id).length);
  const p=s.player;
  const copy={...s,player:{...p,stats:{...p.stats},hidden:{...p.hidden},skills:{...p.skills}}};
  if(item.id==='compute') copy.projects=s.projects.map(q=>q.id===s.activeProjectId?{...q}:q);
  apply(copy,item,order);
  const changes=Object.keys(order.effects).map(k=>[k,stat(copy,k)-stat(s,k)]);
  const saved=Math.round(((s.turnBite||0)-(copy.turnBite||0))*100);
  const number=item.id==='compute'?folio(manuscriptNo(s,activeProject(s))):'';
  const hint=[0,1].map(i=>{
    const parts=changes.filter(([,v])=>v).map(([k,v])=>labels[k][i]+' '+(v>0?'+':'−')+Math.abs(v));
    if(saved) parts.push(['Time back ','找回时间 '][i]+saved+'%');
    if(number) parts.unshift(['Paper ','稿件 '][i]+number);
    return parts.join(' · ');
  });
  const benefit=saved>0 || changes.some(([k,v])=>['stress','loneliness'].includes(k)?v<0:v>0);
  const restock=status==='later'?prior.findLast(r=>r.id===item.id).month+item.every:null;
  const reason=prior.at(-1)?.month===s.month?'paid':status==='later'?'later':
    spendable(s)<item.price?'funds':s.player.stats.energy<-(order.effects.energy||0)?'energy':
    !benefit && !item.keep?'full':!sameQuestion(scene,journeyMoment(copy))?'busy':'';
  return {item,reason,restock,hint,order};
}

function apply(s,item,order) {
  const {communication,...delta}=order.effects;
  if(communication) delta.skill={communication};
  effects(s,{...delta,money:-item.price});
  // Recover only time already lost from the current planning block.
  if(item.id==='wash' && s.turnBite>0) s.turnBite=Math.max(0,s.turnBite-.1);
  if(item.id==='compute') syncProject({...s,projects:[activeProject(s)]});
}

export function canShop(s) {
  if(!atCounter(s) || orders(s).at(-1)?.month===s.month || !spendable(s)) return false;
  const scene=sceneFor(s);
  return !!scene && counter.some(item=>quote(s,item,scene)?.reason==='');
}

export function shelf(s) {
  const scene=sceneFor(s);
  if(!scene) return;
  return {turn:scene.token,items:counter.map(item=>quote(s,item,scene)).filter(Boolean)};
}

export function purchase(state,{turn,id}={}) {
  const scene=sceneFor(state),item=counter.find(c=>c.id===id);
  if(!scene || scene.token!==turn || !item || !validPurchases(state)) return closed();
  const offer=quote(state,item,scene);
  if(offer?.reason!=='') return closed();
  const s=structuredClone(state);
  apply(s,item,offer.order);
  const list=s.journey.purchases??=[];
  const story=offer.order.note;
  const pair=story.map((text,i)=>item.name[i]+' · −$'+item.price+' · '+
    (offer.hint[i]||['Keepsake','纪念品'][i])+'\n'+text);
  const note=s.history.length;
  log(s,say(s,'',{pair}),false,{pair});
  list.push({page:s.journey.pages.length,month:s.month,note,id,price:item.price});
  if(!validPurchases(s) || !sameQuestion(scene,journeyMoment(s)) || s.history.length!==note+1 ||
    s.player.stats.money!==state.player.stats.money-item.price ||
    ['month','week','day','dayIndex','rng','stage','phase','debt'].some(k=>state[k]!==s[k])) return closed();
  return s;
}
