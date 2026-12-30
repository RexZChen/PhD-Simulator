import { tradition } from '../data/tradition.js';
import { personalDate } from '../data/observances.js';
import { tables, firstTable, replyToTable, tableGuest, tableTerms } from '../data/roots.js';
import { objectiveRun } from '../data/objectives.js';
import { sealedPaper } from '../data/story.js';
import { activePeers, activeProject, currentHousehold, editable, effects, firstName } from './state.js';
import { syncProject } from './paper.js';
import { decision, narrate } from './terms.js';
import { t } from '../i18n/index.js';

// A quick month can span the whole holiday. In that case the first quiet
// week tells the story of that date. Don't invent another Ramadan in May.
function invitation(s) {
  const ritual=tradition(s);
  if(['lunar','iftar'].includes(ritual)) {
    const dates=[];
    for(let i=1;i<=13;i++) {
      const match=personalDate({...s,month:i},ritual);
      if(match) dates.push({key:match[0],month:i});
    }
    if(dates.length) return dates[s.seed%dates.length];
  }
  return {key:ritual==='lunar'?'reunion':ritual,month:2+s.seed%3};
}
const prepared=(s,key)=>s.journey.agenda?.some(a=>a.result==='done' &&
  [key,'hometown','archive'].includes(a.id)) || false;
const anyone=s=>activePeers(s).find(x=>x.id===s.story.tablePeer) || activePeers(s)[0];
export const dinnerFriend=s=>tableGuest(s) && activePeers(s).find(p=>p.id===tableGuest(s));

export function tableScene(s) {
  if(!objectiveRun(s) || s.phase!=='playing' || s.stage!=='plan' || !s.program || !s.journey.active ||
     s.month<1 || s.month>17 || firstTable(s) || s.event || s.leaveWeeks || sealedPaper(s) ||
     s.trip || s.pendingTrip || s.journey.returning || s.pendingRelocation || s.flags.remoteTerm ||
     s.summons || s.turnBite || s.crunch || s.eventQueue?.length || s.crisis && !s.crisis.resolved) return;
  const {key,month}=invitation(s);
  if(month>s.month || s.journey.pages.at(-1)?.kind==='sideStory') return;
  const friend=anyone(s),p=activeProject(s);
  const worked=prepared(s,key);
  const cost=worked?0:tables[key].cost;
  const write=!!(p && ['main','side'].includes(p.kind) && !p.prior && editable(p) &&
    ['Idea','Prototype','Experiments','Drafting'].includes(p.status) && p.draft<100 && !p.wizardStep);
  return decision('roots',['share','send','save'],{
    friend,worked,cost,month,write,rest:['solo','shabbat','choir'].includes(key),
  },key);
}

export function playTable(s,p) {
  const live=tableScene(s);
  if(!live || live.key!==p.key || !live.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  const {friend,write,rest}=live.info;
  const terms=tableTerms(s,live.info);
  effects(s,terms[p.choice]);
  if(p.choice==='share') {
    p.paid=terms.price;
    if(friend) {
      p.ref=friend.id;
      friend.bond=Math.min(100,friend.bond+14);
    }
  } else if(p.choice==='save' && write && !rest) syncProject(s);
  const who=friend?firstName(friend.name):null;
  const [en,zh]=tables[p.key].after[p.choice];
  narrate(s,p,en.replace('{friend}',()=>who || 'Your neighbour'),zh.replace('{friend}',()=>who || '邻居'));
}

// Spend time in the community at any point in the first two years. Sharing
// a ride requires the actual guest to still be here, even after a transfer.
export function holidayPlan(s) {
  const first=firstTable(s);
  if(!first) return;
  const friend=dinnerFriend(s),intl=s.player.profile.international;
  const home=currentHousehold(s);
  const far=intl || ['kids','parent','partnerFar'].includes(home);
  const remote=first.choice==='send' || !!replyToTable(s);
  const local=!far;
  const price=local?36:intl?1080:220;
  const ride=friend?(local?14:60):0;
  const prep=prepared(s,first.key)?(local?12:30):0;
  const deadline=s.journey.pages.findLast(p=>p.kind==='deadline');
  return {first,friend,home,local,remote,cost:price-ride-prep,ride,prep,deadline};
}
export function attendOnline(s,p,plan) {
  if(!plan?.remote) throw new Error(t('That action is unavailable.'));
  effects(s,{hope:6,loneliness:-10,energy:-4,stress:-4});
  const after=tables[plan.first.key].after;
  narrate(s,p,...(plan.local?after.video:after.farVideo));
}
export function localBreak(s,p,plan) {
  const brief=p.choice==='short';
  p.paid=plan.cost;
  effects(s,{money:-p.paid,hope:brief?4:9,energy:brief?-4:7,stress:brief?2:-8,
    loneliness:-12,satisfaction:brief?5:-5});
  if(!brief) s.turnBite=Math.max(s.turnBite||0,.12);
  narrate(s,p,...tables[plan.first.key].after[brief?'short':'visit']);
}
