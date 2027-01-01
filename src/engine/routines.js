// Templates live in the save. Only the two editable months get concrete
// bookings. Those use the same clock, receipts, budgets and edits as a tap.
import { daysIn } from '../data/calendar.js';
import { canPlan,dayOfWeek,frozenPlan,lastMonth,lockedAt,monthFor,periodOf,planAt,plans,planToken,
  validAgenda,weekFor,invitationTime } from '../data/agenda.js';
import { cadences,covers,dateKey,daysOff,routineFor,rulesOf,sameWindow,sameWork,slotKey } from '../data/term-plans.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { blockReason,setPlan } from './agenda.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};
const assignment=({id,ref,project,store})=>({id,...ref && {ref},...project && {project},...store && {store}});
const stamp=a=>[a.page,slotKey(a),a.id,a.ref,a.project,a.store].join('.');
export const routineToken=s=>[planToken(s),rulesOf(s).length,rulesOf(s).filter(a=>a.ended!=null).length,
  s.journey.live?.day,s.journey.live?.minute,plans(s).filter(a=>!a.result).map(stamp).join('/')].join('~');
const matches=(s,a,b,every)=>a.slot===b.slot && (every==='day' ||
  (every==='week'?dayOfWeek(s,monthFor(a.week),a.day)===dayOfWeek(s,monthFor(b.week),b.day):a.day===b.day));

export function routineSources(s,{month,day,slot,every}) {
  if(!canPlan(s) || !cadences.includes(every) || !Number.isInteger(month) || month<0 ||
      month>lastMonth(s) || !Number.isInteger(day) || day<1 || day>daysIn(month,s)) return [];
  const sources=[];
  for(const a of plans(s)) {
    if(slot!==undefined ? a.week!==weekFor(month,day) || a.day!==day || a.slot!==slot :
      !sameWindow(s,a,month,day,every)) continue;
    if(a.result && !['done','short'].includes(a.result) || !a.result && frozenPlan(s,a) ||
        seasonalActivities.includes(a.id) || routineFor(s,a)>=0) continue;
    const duplicate=r=>matches(s,r,a,every) && sameWork(r,a);
    if(rulesOf(s).some(r=>r.ended==null && r.every===every && duplicate(r)) || sources.some(duplicate)) continue;
    sources.push(a);
  }
  return sources;
}

// Keep hand-edited blocks, the original date and one-time exceptions. Book
// in date order so two outings can't reserve the last dollar twice.
function expand(s,auto) {
  const rules=rulesOf(s);
  const added=[],skipped=[];
  const from=monthFor(periodOf(s)),last=lastMonth(s);
  if(!canPlan(s) || !rules.some(r=>r.until==null || r.until>from*32)) return {added,skipped};
  // A single answer can fast-forward through months. Until that answer
  // has an end offset, new blocks and their receipts still belong to it.
  const {pages,agenda}=s.journey;
  const page=pages.length-Number(auto && pages.length>0 && pages.at(-1).end===undefined);
  const taken=new Map();
  for(const a of agenda) if(monthFor(a.week)>=from && a.bySlot) taken.set(slotKey(a),a);
  for(const a of plans(s)) if(monthFor(a.week)>=from) taken.set(slotKey(a),a);
  for(let m=from;m<=last;m++) {
    const off=daysOff(s,m);
    if(!off) continue;
    const n=daysIn(m,s);
    for(let day=1;day<=n;day++) {
      if(off.has(day)) continue;
      const week=weekFor(m,day);
      if(week<periodOf(s)) continue;
      for(let rule=0;rule<rules.length;rule++) {
        const r=rules[rule],slot=r.slot,pos={week,day,slot};
        if(dateKey(pos)<=dateKey(r) || !covers(s,r,pos)) continue;
        const key=slotKey(pos),old=taken.get(key);
        if(old && (old.rule===rule || old.skipped>rule)) continue;
        const a={...pos,...assignment(r),page,bySlot:true,rules:1,rule,...auto && {auto:true}};
        const reason=lockedAt(s,week,day,slot) ||
          (old && old.id!=='clear'?'busy':blockReason(s,a));
        if(reason) {
          if(reason!=='past') skipped.push({...a,reason});
          continue;
        }
        // A one-off cancellation can predate an explicitly added rule.
        if(old?.page===page && old.id==='clear') agenda.splice(agenda.indexOf(old),1);
        agenda.push(a);
        added.push(a);
        taken.set(key,a);
      }
    }
  }
  if(added.length) delete s.journey.presetUndo;
  return {added,skipped};
}

// Called on a private engine draft, including every month inside a season.
export function rollRoutines(s) {
  if(s.journey?.routines?.length && canPlan(s)) expand(s,true);
}

export function previewRoutines(s) {
  if(!rulesOf(s).length) return {added:[],skipped:[]};
  const draft={...s,journey:{...s.journey,agenda:[...s.journey.agenda]}};
  return expand(draft,false);
}

export function startRoutine(state,request) {
  if(request.turn!==routineToken(state)) return blocked();
  const sources=routineSources(state,request);
  if(!sources.length) return blocked();
  const run=structuredClone(state),j=run.journey;
  if(run.summons?.from==='advisor' && !run.summons.answered) run.summons.block??=invitationTime(state);
  const first=(j.routines??=[]).length;
  for(const a of sources) j.routines.push({
    source:a.page,page:j.pages.length,week:a.week,day:a.day,slot:a.slot,every:request.every,...assignment(a),
  });
  const result=expand(run,false);
  delete j.presetUndo;
  if(!validAgenda(run)) return blocked();
  return {run,count:sources.length,added:result.added.filter(a=>a.rule>=first),
    skipped:result.skipped.filter(a=>a.rule>=first)};
}

// Stopping from the manager preserves the hand-entered source. Changing
// “this and following” names an exact occurrence, which can be the source.
export function stopRoutine(state,{turn,rule,from}) {
  const r=rulesOf(state)[rule];
  if(!canPlan(state) || turn!==routineToken(state) || !Number.isInteger(rule) || !r || r.ended!=null) return blocked();
  const item=from && planAt(state,from.week,from.day,from.slot);
  if(from && (!item || item.result || frozenPlan(state,item) || routineFor(state,item)!==rule)) return blocked();
  const cut=item?dateKey(item):Math.max(dateKey(r),monthFor(periodOf(state))*32);
  const run=structuredClone(state),j=run.journey,page=j.pages.length;
  const list=plans(run).filter(a=>!a.result && !frozenPlan(run,a) && dateKey(a)>=cut &&
    (a.rule===rule || item && slotKey(a)===slotKey(item)));
  // A single atomic edit avoids re-cloning a full PhD for every day.
  const remove=new Set(list.filter(a=>a.page===page && a.bySlot));
  j.agenda=j.agenda.filter(a=>!remove.has(a));
  for(const a of list) {
    if(!a.auto && remove.has(a) && !planAt(run,a.week,a.day,a.slot)) continue;
    j.agenda.push({page,week:a.week,day:a.day,slot:a.slot,id:'clear',bySlot:true,rules:1,skipped:j.routines.length});
  }
  Object.assign(j.routines[rule],{until:cut,ended:page});
  delete j.presetUndo;
  if(!validAgenda(run)) return blocked();
  return run;
}

export function changeRoutine(state,request) {
  const {week,day,slot}=request;
  const a=planAt(state,week,day,slot),rule=routineFor(state,a);
  if(request.turn!==planToken(state) || rule<0) return blocked();
  const every=rulesOf(state)[rule].every;
  let run=stopRoutine(state,{turn:routineToken(state),rule,from:a});
  if(request.id==='clear') return run;
  run=setPlan(run,{...request,turn:planToken(run)});
  return startRoutine(run,{month:monthFor(week),day,slot,every,turn:routineToken(run)}).run;
}
