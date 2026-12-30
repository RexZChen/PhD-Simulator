// Suggestions are built from real calendar blocks, not another progression
// system. Looking, shuffling and changing months never draw a random number.
// The save and replay only see the same individual edits as manual planning.
import { canPlan, firstDay, lastDay, lastMonth, lockedAt, monthFor, periodOf,
  planAt, plans, planToken } from '../data/agenda.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { connection, requirement } from '../data/degree.js';
import { activityWho, blockReason, forecast, setPlan, visibleActivities } from './agenda.js';
import { seriesToken, undoWeeks } from './plan-series.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};

// Prefer daylight. Never displace a booking, pick a date already past, or
// turn a week of leave, travel or meetings into a second free block.
function vacancies(s,month) {
  const free=[];
  for(let week=Math.max(month*4,periodOf(s));week<(month+1)*4;week++) {
    if(planAt(s,week)) continue;
    for(let day=firstDay(week);day<=lastDay(s,week);day++) {
      const slot=[1,0,2].find(i=>!lockedAt(s,week,day,i));
      if(slot!==undefined) {
        free.push({week,day,slot});
        break;
      }
    }
  }
  return free;
}

const themes={
  study:['study','paper','practice','proof','writing','rehearse','seminar','reproduce','exchange'],
  rest:['break','nap','swim','mealprep','pet','support','games','film','friend'],
  cash:['shift','jobs','alumni','teach','writing','seminar','firstgen','international','mealprep','nap'],
  social:['friend','games','coffee','exchange','pantry','firstgen','archive','hometown','potluck',
    'storytime','date','distance','parentcall','postcard','film','support'],
};
const rotate=(pool,n)=>[...pool.slice(n%pool.length),...pool.slice(0,n%pool.length)];

function suggest(s,theme,free,offset,first,already,recent) {
  const pool=rotate(themes[theme],offset);
  const agenda=[...(s.journey.agenda||[])];
  const stats={...s.player.stats};
  const draft={...s,journey:{...s.journey,agenda},player:{...s.player,stats,hidden:{...s.player.hidden}}};
  const blocks=[],changes={};
  for(const time of free) {
    // Surface short-lived family occasions in their actual week. Prefer
    // variety to repeating a task whose returns diminish within the month.
    const occasion=theme==='social' && visibleActivities(s,time.week).find(id=>seasonalActivities.includes(id));
    const priorities=[occasion,first,...pool].filter(Boolean);
    const fresh=priorities.filter(id=>!already.has(id) && !blocks.some(b=>b.id===id));
    const options=theme==='cash' && !blocks.length?['shift']:[
      ...fresh.filter(id=>id===first || id===occasion || !recent.has(id)),...fresh,...priorities,
      ...(blocks.length?['break','nap','friend','support']:[]),
    ];
    // Check eligibility now and after the earlier activities. Do not rely on
    // energy we have yet to gain or sell a side job without a paid shift.
    const id=options.find(id=>!blocks.some(b=>b.id===id) &&
      !blockReason(s,{...time,id}) && !blockReason(draft,{...time,id}));
    if(!id) return;
    const block={...time,id};
    const who=activityWho(s,block);
    if(who) block.ref=who.id;
    const delta=forecast(draft,block);
    for(const [k,v] of Object.entries(delta)) {
      changes[k]=(changes[k]||0)+v;
      // The calendar already holds the price of earlier bookings.
      if(k!=='money' && Object.hasOwn(stats,k)) stats[k]+=v;
      if(Object.hasOwn(draft.player.hidden,k)) draft.player.hidden[k]+=v;
    }
    agenda.push(block);
    blocks.push(block);
  }
  return {id:theme,blocks,changes,turn:seriesToken(s,blocks)};
}

export function presetMenu(s,{month=monthFor(periodOf(s)),mix=0}={}) {
  if(!canPlan(s) || !Number.isInteger(month) || month<monthFor(periodOf(s)) || month>lastMonth(s))
    return {options:[],free:[]};
  const free=vacancies(s,month);
  const all=plans(s);
  const booked=all.filter(a=>monthFor(a.week)===month && !a.result);
  const already=new Set(all.filter(a=>monthFor(a.week)===month).map(a=>a.id));
  const recent=new Set(all.filter(a=>monthFor(a.week)===month-1).map(a=>a.id));
  const options=[];
  if(free.length) {
    const {energy,health,hope,money}=s.player.stats;
    const goal=requirement(s);
    const course=goal?.kind==='prelim' && goal.have<goal.need;
    const lead={
      study:connection(s)<35?'practice':course?'study':'paper',
      rest:energy<40?'nap':health<70?'break':'swim',
      cash:'shift',
    };
    const priority=health<45 || energy<35?'rest':money-(s.debt||0)<250?'cash':hope<45?'social':'study';
    const order=[priority,...Object.keys(themes).filter(key=>key!==priority)];
    for(const key of order) {
      // The first suggestions target this month's weak spot. A shuffle
      // broadens the choice, keeping the paid shift in the money plan.
      const first=(!mix || key==='cash') && lead[key];
      const option=suggest(s,key,free,s.seed+month*5+mix*2,first,already,recent);
      if(option && !options.some(o=>o.turn===option.turn)) options.push(option);
    }
  }
  return {month,mix,free,options,booked};
}

export function applyPreset(s,{id,turn},preset={}) {
  if(!canPlan(s)) return blocked();
  if(id==='undo') {
    const run=undoWeeks(s,turn,preset.added);
    return {run,preset:{month:preset.month,mix:preset.mix}};
  }
  if(['back','shuffle','previous','next'].includes(id)) {
    if(turn!==planToken(s)) return blocked();
    const start=monthFor(periodOf(s));
    if(id==='back') return {run:s,preset:{month:start}};
    const month=(preset.month??start)+(id==='next'?1:id==='previous'?-1:0);
    if(month<start || month>lastMonth(s)) return blocked();
    const mix=id==='shuffle'?(preset.mix||0)+1:0;
    return {run:s,preset:{...preset,month,mix}};
  }
  const {options,month,mix}=presetMenu(s,preset);
  const choice=options.find(o=>o.id===id && o.turn===turn);
  if(!choice) return blocked();
  let run=s;
  for(const block of choice.blocks) run=setPlan(run,{...block,turn:planToken(run)});
  // Keep the bound paper and correspondent from setPlan for strict undo.
  const added=choice.blocks.map(a=>planAt(run,a.week));
  return {run,preset:{id,month,mix,added}};
}
