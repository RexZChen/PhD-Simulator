import { daysIn, firstWeekday } from './calendar.js';
import { lastMonth as finalMonth, totalMonths } from './horizon.js';
import { sealedPaper } from './story.js';
import { past } from './degree.js';
import { extraActivities } from './agenda-activities.js';
export { extraActivities,activityGroups } from './agenda-activities.js';

// The engine has four work periods in each civil month. Give the last period
// the remaining dates (including leap day) and subdivide each into the same
// five turns that a deadline week uses. Never consult the device's timezone.
export const slots=['10:00','14:00','19:00'];
export const activities=['paper','study','jobs','friend','break','practice','shift','crunch'];
export const dayOfWeek=(s,m,d)=>(firstWeekday(m,s)+d-1)%7;
export const weekFor=(month,day)=>4*month+Math.min(3,Math.floor((day-1)/7));
export const periodOf=s=>4*s.month+s.week;
export const nowTick=s=>periodOf(s)*5+(s.dayIndex||0);
export const monthFor=week=>Math.floor(week/4);
export const firstDay=week=>week%4*7+1;
export const lastDay=(s,week)=>week%4===3?daysIn(monthFor(week),s):firstDay(week)+6;
export const tickFor=(s,week,day)=>5*week+Math.floor((day-firstDay(week))*5/(lastDay(s,week)-firstDay(week)+1));
export const today=s=>{
  const w=periodOf(s),start=firstDay(w);
  return start+Math.ceil((s.dayIndex||0)*(lastDay(s,w)-start+1)/5);
};
export const programWeeks=s=>4*totalMonths(s);
export const lastMonth=s=>Math.min(finalMonth(s),monthFor(periodOf(s))+1);
export const canPlan=s=>!!(s?.journey?.active && s.phase==='playing' && s.program && !s.thesis &&
  !s.milestones.graduated && s.milestones.defense!=='pass' && !sealedPaper(s) && periodOf(s)<programWeeks(s));
export const planToken=s=>[s.seed,s.journey.pages.length,nowTick(s),s.journey.agenda?.length||0].join('.');
export const planAt=(s,week)=>{
  const task=s.journey?.agenda?.findLast(a=>a.week===week);
  return task?.id!=='clear'?task:null;
};
// A same-size edit can leave planToken unchanged. Track all four visible
// slots for this month, independent of edits to the other open month.
export const monthVersion=(s,month)=>JSON.stringify([s.seed,s.journey.pages.length,nowTick(s),
  ...Array.from({length:4},(_,i)=>{
    const a=planAt(s,month*4+i);
    return a && [a.page,a.day,a.slot,a.id,a.ref,a.project,a.rules,a.result];
  })]);
export function currentPresets(s) {
  const saved=s.journey?.presetUndo;
  if(!Array.isArray(saved) || saved.length>2) return [];
  return saved.filter(p=>Number.isInteger(p?.month) && p.month>=monthFor(periodOf(s)) &&
    p.month<=lastMonth(s) && p.version===monthVersion(s,p.month));
}
export function plans(s) {
  const visible=new Map();
  for(const a of s.journey?.agenda||[]) visible.set(a.week,a);
  return [...visible.values()].filter(a=>a.id!=='clear').sort((a,b)=>a.week-b.week);
}
// Repeating an extra activity in one month helps less. A cancelled slot
// never uses up the better rate. Preview and actual resolution use this.
export function blockValue(s,w,id,amount=4) {
  let prior=0;
  for(let i=w-w%4;i<w;i++) {
    const a=planAt(s,i);
    if((a?.id===id && (!a.result || a.result==='done' || a.result==='short')) ||
        (id==='break' && a?.result==='rest' && a.reason!=='expired')) prior++;
  }
  return Math.max(1,Math.round(amount/[1,2,4,4][prior]));
}

// Two hours still relieve stress in a crunch, but cannot undo a term of
// missed sleep. Use the date of the slot, even if it resolves on the desktop.
export function breakHealth(s,week) {
  const term=past(s,'term');
  const late=term?.choice==='sprint' && monthFor(week)<term.month+12;
  const base=blockValue(s,week,'break');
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
export function lockedAt(s,week,day,slot) {
  const exam=hearing(s,monthFor(week));
  const tick=tickFor(s,week,day);
  if(tick<nowTick(s)) return 'past';
  if(tick<nowTick(s)+Math.round((s.leaveWeeks||0)*5)) return 'leave';
  if(duringTrip(s,week)) return 'trip';
  if(exam?.day===day && slot===1) return exam.kind;
  if(s.summons?.from==='advisor' && !s.summons.answered) {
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
    if(!planAt(s,week) && !lockedAt(s,week,day,a.slot)) copies.push({week,day,slot:a.slot,id:a.id,
      ...(a.ref?{ref:a.ref}:{}),...(a.project?{project:a.project}:{})});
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
  const task=planAt(s,b.week);
  if(task && !task.result && task.day===b.day && task.slot===b.slot) return task;
}

const integer=(n,min,max)=>Number.isInteger(n) && n>=min && n<=max;
export function validAgenda(s) {
  const weeks=programWeeks(s);
  const away=s.journey?.awayWeek;
  if(away!==undefined && !integer(away,0,Math.min(weeks-1,periodOf(s)))) return false;
  const b=s.summons?.block;
  if(b!==undefined && (!b || !integer(b.week,0,weeks) ||
    !integer(b.day,firstDay(b.week),lastDay(s,b.week)) || !integer(b.slot,0,2))) return false;
  const all=s.journey?.agenda;
  if(all===undefined) return true;
  // Time spent on the full desktop advances without creating story pages.
  if(!Array.isArray(all) || !s.journey.pages || all.length>8*(s.journey.pages.length+1)+periodOf(s)) return false;
  const seen=new Set(),done=new Set();
  const notes=new Set([s.journey.purchases,s.journey.phone?.actions].flatMap(items=>
    Array.isArray(items)?items.map(x=>x?.note):[]));
  const intact=all.every((a,i)=>{
    if(!a || !integer(a.page,0,s.journey.pages.length) || !integer(a.week,0,weeks-1) ||
       !integer(a.day,firstDay(a.week),lastDay(s,a.week)) || !integer(a.slot,0,2) ||
       (typeof a.id!=='string' || (!activities.includes(a.id) && !Object.hasOwn(extraActivities,a.id) && a.id!=='clear')) ||
       (i && a.page<all[i-1].page) ||
       seen.has(a.page+'.'+a.week) || done.has(a.week)) return false;
    // Older bookings (no rules marker) retain their original effects. A
    // sprint always belongs to a particular manuscript, even on a reload.
    const extra=extraActivities[a.id];
    if((a.rules!==undefined || extra) && a.rules!==1) return false;
    if(a.id==='exchange' || a.id==='coffee') {
      // Old appointments can refer to an inactive contact or a former
      // classmate, both of whom remain in the file after a transfer.
      const roster=a.id==='coffee'?s.peers:s.contacts;
      if(typeof a.ref!=='string' || !a.ref.length || a.ref.length>160 ||
         !Array.isArray(roster) || !roster.some(person=>person?.id===a.ref)) return false;
    } else if(a.ref!==undefined) return false;
    const paper=a.id==='crunch' || a.id==='reproduce';
    if(paper) {
      if(a.rules!==1 || typeof a.project!=='string' || !s.projects.some(p=>p.id===a.project && !p.prior &&
          (['main','side'].includes(p.kind) || (p.kind==='thesis' && a.id==='crunch')))) return false;
    } else if(a.project!==undefined) return false;
    if(a.result==='rest') {
      const why=a.reason;
      if(a.rules!==1 || ['break','friend','clear'].includes(a.id) ||
        !(why==='expired' || (['health','energy'].includes(why) && (!extra || extra.energy)) ||
         (why==='paper' && paper) || (why==='streak' && a.id==='crunch') ||
         (why==='context' && extra) || (why==='money' && extra?.price))) return false;
    } else if(a.reason!==undefined) return false;
    seen.add(a.page+'.'+a.week);
    if(a.result===undefined) return a.note===undefined;
    if(notes.has(a.note)) return false;
    notes.add(a.note);
    done.add(a.week);
    const pair=s.history[a.note]?.i18n?.pair;
    return a.id!=='clear' && ['done','lost','leave','moved','short','trip','hearing','closed','rest'].includes(a.result) &&
      integer(a.note,s.journey.pages[a.page-1]?.end??0,s.history.length-1) &&
      (a.result==='closed' || s.history[a.note]?.month===monthFor(a.week) ||
        (a.reason==='expired' && s.history[a.note]?.month>monthFor(a.week))) &&
      Array.isArray(pair) && pair.length===2 && pair.every(line=>typeof line==='string') && pair.includes(s.history[a.note].text);
  });
  return intact && (s.phase!=='playing' ||
    plans(s).every(a=>a.result || tickFor(s,a.week,a.day)>=nowTick(s)));
}
