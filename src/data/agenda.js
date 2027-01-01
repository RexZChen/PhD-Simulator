import { storeById } from './grocers.js';
import { daysIn, firstWeekday, startsAt } from './calendar.js';
import { lastMonth as finalMonth, totalMonths } from './horizon.js';
import { sealedPaper } from './story.js';
import { past } from './degree.js';
import { cadences,covers,dateKey,daysOff,rulesOf,sameWork } from './term-plans.js';
import { extraActivities } from './agenda-activities.js';
export { extraActivities,activityGroups } from './agenda-activities.js';

// The engine has four work periods in each civil month. Give the last period
// the remaining dates (including leap day) and subdivide each into the same
// five turns that a deadline week uses. Never consult the device's timezone.
export const slots=startsAt.map(m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0'));
export const activities=['paper','study','jobs','friend','break','practice','shift','crunch'];
export const dayOfWeek=(s,m,d)=>(firstWeekday(m,s)+d-1)%7;
export const weekFor=(month,day)=>4*month+Math.min(3,Math.floor((day-1)/7));
export const periodOf=s=>4*s.month+s.week;
export const nowTick=s=>periodOf(s)*5+(s.dayIndex||0);
export const monthFor=week=>Math.floor(week/4);
export const firstDay=week=>week%4*7+1;
export const lastDay=(s,week)=>week%4===3?daysIn(monthFor(week),s):firstDay(week)+6;
export const tickFor=(s,week,day)=>5*week+Math.floor((day-firstDay(week))*5/(lastDay(s,week)-firstDay(week)+1));
export const periodStart=s=>{
  const w=periodOf(s),start=firstDay(w);
  return start+Math.ceil((s.dayIndex||0)*(lastDay(s,w)-start+1)/5);
};
// A running film keeps the academic turn intact until the last work day.
// The calendar, however, must stop offering hours that have already passed.
export const today=s=>s.journey?.live?.day??periodStart(s);
export { startsAt };
export const endsAt=startsAt.map(minute=>minute+120);
export const throughSlot=(cursor,a)=>a.day<cursor.day || a.day===cursor.day && endsAt[a.slot]<=cursor.minute;
export function periodEnd(s) {
  const w=periodOf(s);
  if(s.tempo==='month' || s.tempo==='season') return daysIn(s.month,s);
  const last=lastDay(s,w);
  if(s.tempo!=='day') return last;
  let day=periodStart(s);
  while(day<last && tickFor(s,w,day+1)===nowTick(s)) day++;
  return day;
}
export function validScreening(s) {
  const live=s.journey?.live;
  if(live===undefined) return true;
  return !!(live && s.journey.active && s.phase==='playing' && s.program && !s.milestones.graduated &&
    !sealedPaper(s) && s.stage==='plan' && !s.event && !s.pushback && s.week<4 &&
    typeof s.focus==='string' && s.focus.length>0 && s.focus.length<=60 &&
    Number.isInteger(live.day) && live.day>=periodStart(s) && live.day<=periodEnd(s) &&
    Number.isInteger(live.minute) && live.minute>=480 && live.minute<=1320);
}
export const programWeeks=s=>4*totalMonths(s);
export const lastMonth=s=>Math.min(finalMonth(s),monthFor(periodOf(s))+1);
export const canPlan=s=>!!(s?.journey?.active && s.phase==='playing' && s.program && !s.thesis &&
  !s.milestones.graduated && s.milestones.defense!=='pass' && !sealedPaper(s) && periodOf(s)<programWeeks(s));
export const planToken=s=>[s.seed,s.journey.pages.length,nowTick(s),s.journey.agenda?.length||0].join('.');
export const planOrder=(a,b)=>a.week-b.week || a.day-b.day || a.slot-b.slot;
const position=a=>a.week+'.'+a.day+'.'+a.slot;

// Old saves moved a whole week's plan with one instruction. Read backwards
// so that even a legacy booking superseded on a different day stays hidden.
// Edits made from now on only supersede the exact date and time they name.
function* bookings(s,{week,month,day,slot}) {
  const all=s.journey?.agenda||[];
  const closed=new Set(),seen=new Set();
  for(let i=all.length-1;i>=0;i--) {
    const a=all[i];
    if((week!==undefined && a.week!==week) || (month!==undefined && monthFor(a.week)!==month) ||
       closed.has(a.week)) continue;
    if(!a.bySlot) closed.add(a.week);
    if((day!==undefined && day!==a.day) || (slot!==undefined && slot!==a.slot)) continue;
    const key=position(a);
    if(seen.has(key)) continue;
    seen.add(key);
    if(a.id!=='clear') yield a;
  }
}
// Without a date this returns the most recently edited visible booking.
export const planAt=(s,week,day,slot)=>bookings(s,{week,day,slot}).next().value;
export const plans=(s,week,day)=>[...bookings(s,{week,day})].sort(planOrder);
// Invitations prefer an empty week, then look for gaps in busier weeks.
export function planningWeeks(s) {
  const empty=[],busy=[];
  for(let week=periodOf(s);week<(lastMonth(s)+1)*4;week++)
    (planAt(s,week)?busy:empty).push(week);
  return empty.concat(busy);
}

// A same-size edit can leave planToken unchanged. Track every visible slot,
// preserving existing undo receipts for months with one booking per week.
export const monthVersion=(s,month)=>JSON.stringify([s.seed,s.journey.pages.length,nowTick(s),
  ...Array.from({length:4},(_,i)=>{
    const week=plans(s,month*4+i).map(a=>[a.page,a.day,a.slot,a.id,a.ref,a.project,a.rules,a.result,...a.store?[a.store]:[]]);
    return week.length>1?week:week[0];
  })]);
export function currentPresets(s) {
  const saved=s.journey?.presetUndo;
  if(!Array.isArray(saved) || saved.length>2) return [];
  return saved.filter(p=>Number.isInteger(p?.month) && p.month>=monthFor(periodOf(s)) &&
    p.month<=lastMonth(s) && p.version===monthVersion(s,p.month));
}
// A busy week reduces the benefit of a first visit without turning it into
// a repeat. Only the larger of the two discounts applies. Misses don't count.
export function blockRate(s,week,id,day=1,slot=0) {
  const target={week,day,slot};
  let repeated=0,busy=0;
  for(const a of bookings(s,{month:monthFor(week)})) {
    if(planOrder(a,target)>=0) continue;
    const rested=a.result==='rest' && a.reason!=='expired';
    if(a.result && a.result!=='done' && a.result!=='short' && !rested) continue;
    if((rested?'break':a.id)===id) repeated++;
    if(a.week===week) busy++;
  }
  const divisor=2**Math.max(Math.min(repeated,2),busy);
  return {repeat:repeated>0,value:(amount=4)=>Math.max(busy<3?1:0,Math.round(amount/divisor))};
}
export const blockValue=(s,week,id,amount,day,slot)=>blockRate(s,week,id,day,slot).value(amount);

// Two hours still relieve stress in a crunch, but cannot undo a term of
// missed sleep. Use the date of the slot, even if it resolves on the desktop.
export function breakHealth(s,week,day,slot) {
  const term=past(s,'term');
  const late=term?.choice==='sprint' && monthFor(week)<term.month+12;
  const base=blockValue(s,week,'break',4,day,slot);
  return late?Math.floor(base/2):base;
}

export function hearing(s,m) {
  const g=s.milestones;
  const kind=(!g.prelim || g.prelim==='retake')?'prelim':g.proposal!=='pass'?'proposal':'defense';
  if(g[kind+'Month']!==m || g[kind]==='pass') return;
  let day=daysIn(m,s);
  while([0,6].includes(dayOfWeek(s,m,day))) day--;
  return {day,kind};
}
const cadence=(freq,n)=>freq==='weekly'||(freq==='biweekly' && n%2===1)||(freq==='monthly' && n===3);
export const dateOf=(s,w,weekday)=>firstDay(w)+(7+weekday-dayOfWeek(s,monthFor(w),firstDay(w)))%7;
const duringTrip=(s,w)=>s.journey?.awayWeek===w || s.trip && s.trip.phase!=='visa' && w===periodOf(s);
export function fixedMeeting(s,week,day,slot) {
  const m=monthFor(week),n=week%4;
  if(slot===0 && day===dateOf(s,week,3) && cadence(s.cadence.group,n)) return 'lab';
  if(slot===1 && day===dateOf(s,week,5) && cadence(s.cadence.oneOnOne,n) &&
    !(m<s.flags.sabbaticalUntil)) return 'advisor';
  return '';
}
// Leave and travel belong to the day, even after the clock has moved past it.
export function absenceOn(s,week,day) {
  const offset=tickFor(s,week,day)-nowTick(s);
  if(offset>=0 && offset<Math.round((s.leaveWeeks||0)*5)) return 'leave';
  return duringTrip(s,week)?'trip':'';
}
export function lockedAt(s,week,day,slot) {
  const exam=hearing(s,monthFor(week));
  const tick=tickFor(s,week,day);
  const live=s.journey?.live;
  if(tick<nowTick(s) || live && monthFor(week)===s.month &&
     (day<live.day || day===live.day && startsAt[slot]<=live.minute)) return 'past';
  const absence=absenceOn(s,week,day);
  if(absence) return absence;
  if(exam?.day===day && slot===1) return exam.kind;
  if(s.summons?.from==='advisor' && (!s.summons.answered || live && s.summons.move!=='decline')) {
    const b=s.summons.block||invitationTime(s);
    if(b.week===week && b.day===day && b.slot===slot) return 'summons';
  }
  return fixedMeeting(s,week,day,slot);
}
// A rescheduled standing meeting blocks the invitation, not your own plan.
// The student may move their task out of the way before that week arrives.
export const frozenPlan=(s,a)=>a && ['summons','past','trip'].includes(lockedAt(s,a.week,a.day,a.slot));

// Copy only into free periods in the displayed month. Each copy remains an
// ordinary editable block, not a series that could displace a later booking.
export function weeklyCopies(s,a) {
  const copies=[];
  if(!a || a.result || lockedAt(s,a.week,a.day,a.slot)) return copies;
  for(let week=a.week+1;monthFor(week)===monthFor(a.week);week++) {
    const day=a.day+7*(week-a.week);
    if(!planAt(s,week,day,a.slot) && !lockedAt(s,week,day,a.slot)) copies.push({week,day,slot:a.slot,id:a.id,
      ...(a.store?{store:a.store}:{}),...(a.ref?{ref:a.ref}:{}),...(a.project?{project:a.project}:{})});
  }
  return copies;
}

// Freeze the invitation when it arrives. Reopening the planner or adding an
// earlier task must never move a meeting that the player cannot edit.
export function invitationTime(s) {
  const end=s.tempo==='day'?nowTick(s)+1:s.tempo==='week'?5*(periodOf(s)+1):20*(s.month+1);
  const task=plans(s).find(a=>!a.result && tickFor(s,a.week,a.day)>=nowTick(s) && tickFor(s,a.week,a.day)<end);
  return task?{week:task.week,day:task.day,slot:task.slot}:{week:periodOf(s),day:today(s),slot:1};
}
export function interruptedTask(s) {
  if(s.summons?.from!=='advisor') return;
  const b=s.summons.block||invitationTime(s);
  const task=planAt(s,b.week,b.day,b.slot);
  if(task && !task.result) return task;
}

const integer=(n,min,max)=>Number.isInteger(n) && n>=min && n<=max;
function validBinding(s,a) {
  if(a.store!==undefined && (a.id!=='groceries' || !storeById(a.store))) return false;
  // A transfer can leave a scheduled call with a former classmate.
  if(a.id==='exchange' || a.id==='coffee') {
    const roster=a.id==='coffee'?s.peers:s.contacts;
    if(typeof a.ref!=='string' || !a.ref.length || a.ref.length>160 ||
       !Array.isArray(roster) || !roster.some(person=>person?.id===a.ref)) return false;
  } else if(a.ref!==undefined) return false;
  if(a.id==='crunch' || a.id==='reproduce') {
    return typeof a.project==='string' && s.projects.some(p=>p.id===a.project && !p.prior &&
      (['main','side'].includes(p.kind) || (p.kind==='thesis' && a.id==='crunch')));
  }
  return a.project===undefined;
}

function validRoutines(s,weeks) {
  const rules=s.journey?.routines;
  if(rules===undefined) return true;
  if(!Array.isArray(rules) || !Array.isArray(s.journey?.agenda) || !s.journey.pages || rules.length>weeks*32) return false;
  const last=s.journey.pages.length;
  return rules.every((r,i)=>r && integer(r.page,i?rules[i-1].page:0,last) && integer(r.source,0,r.page) &&
    integer(r.week,0,weeks-1) && integer(r.day,firstDay(r.week),lastDay(s,r.week)) &&
    integer(r.slot,0,2) && cadences.includes(r.every) && typeof r.id==='string' &&
    (activities.includes(r.id) || Object.hasOwn(extraActivities,r.id)) && validBinding(s,r) &&
    (r.until===undefined?r.ended===undefined:integer(r.ended,r.page,last) && integer(r.until,dateKey(r),weeks*8)));
}

export function validAgenda(s) {
  if(!validScreening(s)) return false;
  const weeks=programWeeks(s);
  if(!validRoutines(s,weeks)) return false;
  const repeats=rulesOf(s),off=new Map();
  const away=s.journey?.awayWeek;
  if(away!==undefined && !integer(away,0,Math.min(weeks-1,periodOf(s)))) return false;
  const b=s.summons?.block;
  if(b!==undefined && (!b || !integer(b.week,0,weeks) ||
    !integer(b.day,firstDay(b.week),lastDay(s,b.week)) || !integer(b.slot,0,2))) return false;
  const all=s.journey?.agenda;
  if(all===undefined) return true;
  if(!Array.isArray(all) || !s.journey.pages) return false;
  // Two editable months per page. Desktop time can advance without a page,
  // including up to ten dates in the last work period of a month.
  const pages=s.journey.pages.length+1,legacyLimit=8*pages+periodOf(s);
  const slotLimit=slots.length*(62*pages+10*periodOf(s));
  if(all.length>legacyLimit+slotLimit) return false;
  const seen=new Set(),done=new Set();
  let bySlot=false;
  const notes=new Set([s.journey.purchases,s.journey.phone?.actions].flatMap(items=>
    Array.isArray(items)?items.map(x=>x?.note):[]));
  const intact=all.every((a,i)=>{
    if(!a || !integer(a.page,0,s.journey.pages.length) || !integer(a.week,0,weeks-1) ||
       !integer(a.day,firstDay(a.week),lastDay(s,a.week)) || !integer(a.slot,0,2) ||
       (typeof a.id!=='string' || (!activities.includes(a.id) && !Object.hasOwn(extraActivities,a.id) && a.id!=='clear')) ||
       (i && a.page<all[i-1].page)) return false;
    if(a.bySlot===true) bySlot=true;
    else if(bySlot || a.bySlot!==undefined || i>=legacyLimit) return false;
    const key=position(a);
    const edit=a.page+'.'+(bySlot?key:a.week);
    if(seen.has(edit) || done.has(key) || (!bySlot && done.has(a.week))) return false;
    // Older bookings (no rules marker) retain their original effects. A
    // sprint always belongs to a particular manuscript, even on a reload.
    const extra=extraActivities[a.id];
    if((a.rules!==undefined || extra || bySlot) && a.rules!==1) return false;
    const paper=a.id==='crunch' || a.id==='reproduce';
    if((paper && a.rules!==1) || !validBinding(s,a)) return false;
    if(a.skipped!==undefined && (!integer(a.skipped,1,repeats.length) || a.id!=='clear' || !bySlot || !repeats.length)) return false;
    if(a.auto!==undefined && (a.auto!==true || a.rule===undefined)) return false;
    if(a.rule!==undefined) {
      if(!bySlot || !integer(a.rule,0,repeats.length-1)) return false;
      const r=repeats[a.rule],m=monthFor(a.week);
      if(!off.has(m)) off.set(m,daysOff(s,m));
      // A historic, superseded booking can lie past the new stop date.
      if(a.page<r.page || dateKey(a)<=dateKey(r) || !sameWork(r,a) ||
        !covers(s,{...r,until:undefined},a) || !off.get(m) || off.get(m).has(a.day)) return false;
    }
    if(a.result==='rest') {
      const why=a.reason;
      if(a.rules!==1 || ['break','friend','clear'].includes(a.id) ||
        !(why==='expired' || (['health','energy'].includes(why) && (!extra || extra.energy)) ||
         (why==='paper' && paper) || (why==='streak' && a.id==='crunch') ||
         (why==='context' && extra) || (why==='money' && extra?.price))) return false;
    } else if(a.reason!==undefined) return false;
    seen.add(edit);
    if(a.result===undefined) return a.note===undefined && a.liveAt===undefined;
    if(a.liveAt!==undefined) {
      if(!integer(a.liveAt,a.page,s.journey.pages.length) ||
        (a.liveAt===s.journey.pages.length?
          !s.journey.live || monthFor(a.week)!==s.month || !throughSlot(s.journey.live,a):
          s.journey.pages[a.liveAt]?.kind!=='campus') ||
        !integer(a.note,s.journey.pages[a.liveAt-1]?.end??0,(s.journey.pages[a.liveAt]?.start??s.history.length)-1)) return false;
    }
    if(notes.has(a.note)) return false;
    notes.add(a.note);
    done.add(key);
    done.add(a.week);
    const pair=s.history[a.note]?.i18n?.pair;
    return a.id!=='clear' && ['done','lost','leave','moved','short','trip','hearing','closed','rest'].includes(a.result) &&
      integer(a.note,s.journey.pages[a.page-1]?.end??0,s.history.length-1) &&
      (a.result==='closed' || s.history[a.note]?.month===monthFor(a.week) ||
        (a.reason==='expired' && s.history[a.note]?.month>monthFor(a.week))) &&
      Array.isArray(pair) && pair.length===2 && pair.every(line=>typeof line==='string') && pair.includes(s.history[a.note].text);
  });
  return intact && (s.phase!=='playing' ||
    plans(s).every(a=>a.result || tickFor(s,a.week,a.day)>=nowTick(s) &&
      (!s.journey.live || monthFor(a.week)!==s.month || !throughSlot(s.journey.live,a))));
}
