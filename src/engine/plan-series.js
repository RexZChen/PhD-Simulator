// Applying a plan is an edit to the current calendar. No repeating timer,
// hidden work, or changes outside the weeks the player can actually see.
import { canPlan, dateOf, dayOfWeek, firstDay, lastDay, lastMonth, lockedAt,
  monthFor, periodOf, planAt, plans, planToken, weeklyCopies } from '../data/agenda.js';
import { blockReason, setPlan } from './agenda.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};

// A plan from a past week can be reused without re-selecting the activity,
// date and time. Only work the student chose can become their template.
export function recentPlan(s) {
  return plans(s).findLast(a=>a.week<periodOf(s) && ['done','short'].includes(a.result));
}

// Price the copies in calendar order, exactly as repeatPlan and fillWeeks
// book them. Two individually affordable outings can exceed the same budget.
function available(s,copies) {
  const agenda=[...(s.journey.agenda||[])];
  const draft={...s,journey:{...s.journey,agenda}};
  return copies.filter(copy=>{
    if(blockReason(draft,copy)) return false;
    agenda.push({...copy,bySlot:true});
    return true;
  });
}

export const repeatPreview=(s,item)=>available(s,weeklyCopies(s,item));

// Simulation periods start on a different weekday every month. Match by
// weekday and clock time, not by the number printed on last month's date.
// The final period can contain a fifth Friday, which still counts just once.
export function seriesPreview(s,item) {
  const copies=[];
  if(!canPlan(s) || !item || (item.result && item!==recentPlan(s))) return copies;
  if(!item.result && lockedAt(s,item.week,item.day,item.slot)) return copies;
  const {slot,id}=item;
  const dow=dayOfWeek(s,monthFor(item.week),item.day);
  for(let week=periodOf(s);week<(lastMonth(s)+1)*4;week++) {
    if(planAt(s,week)) continue;
    let day=dateOf(s,week,dow);
    while(day<=lastDay(s,week) && lockedAt(s,week,day,slot)) day+=7;
    if(day<firstDay(week) || day>lastDay(s,week)) continue;
    const block={week,day,slot,id};
    // Keep the intended person or paper if the active one changes before
    // the student uses their last appointment as a template.
    if(item.ref!=null) block.ref=item.ref;
    if(item.store) block.store=item.store;
    if(item.project!=null) block.project=item.project;
    copies.push(block);
  }
  return available(s,copies);
}

export const seriesToken=(s,copies)=>planToken(s)+'/'+copies.map(b=>
  [b.week,b.day,b.slot,b.id,b.ref,b.project,b.store].filter(x=>x!=null).join('.')).join('-');

export function fillWeeks(s,{week,day,slot,id,turn}) {
  const item=planAt(s,week,day,slot);
  if(!item || item.day!==day || item.slot!==slot || item.id!==id) return blocked();
  const added=seriesPreview(s,item);
  if(!added.length || turn!==seriesToken(s,added)) return blocked();
  let run=s;
  for(const copy of added) run=setPlan(run,{...copy,turn:planToken(run)});
  return {run,added};
}

// A single undo can never remove someone else's booking or a subsequent edit.
export function undoWeeks(s,turn,added) {
  if(!added?.length || turn!==seriesToken(s,added)) return blocked();
  let run=s;
  for(const b of added) {
    const old=planAt(run,b.week,b.day,b.slot);
    if(!old || old.page!==s.journey.pages.length || old.result ||
       old.id!==b.id || old.day!==b.day || old.slot!==b.slot ||
       old.ref!==b.ref || old.store!==b.store || old.project!==b.project) return blocked();
    run=setPlan(run,{...b,id:'clear',turn:planToken(run)});
  }
  return run;
}
