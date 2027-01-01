// A rule uses civil dates, never the four simulation periods in a month.
// Leave day 0 unused so the 31st of March can't slide into April.
import { calendarOf,firstWeekday,holidays,isTeachingTerm,monthOf } from './calendar.js';

export const cadences=['day','week','month'];
export const dateKey=a=>Math.floor(a.week/4)*32+a.day;
export const slotKey=a=>dateKey(a)*3+a.slot;
const weekday=(s,k)=>(firstWeekday(Math.floor(k/32),s)+k%32-1)%7;
export const rulesOf=s=>s.journey?.routines||[];
export const sameWork=(a,b)=>a.id===b.id && a.ref===b.ref && a.project===b.project && a.store===b.store;
export function covers(s,r,a) {
  const k=dateKey(a),base=dateKey(r);
  if(a.slot!==r.slot || k<base || r.until!==undefined && k>=r.until) return false;
  return r.every==='day' || (r.every==='week'?weekday(s,k)===weekday(s,base):a.day===r.day);
}
export function routineFor(s,a) {
  if(!a || a.id==='clear') return -1;
  if(a.rule!=null) {
    const rule=rulesOf(s)[a.rule];
    return rule && covers(s,rule,a)?a.rule:-1;
  }
  // Only the source and our copies belong to the series. A hand-entered
  // plan remains independent even if it happens to use the same activity.
  return rulesOf(s).findIndex(r=>slotKey(r)===slotKey(a) && r.source===a.page &&
    sameWork(r,a) && covers(s,r,a));
}

// Use the existing holiday dates and cohort year. Valentine's Day, tax day,
// Halloween and visit days add flavor but don't consume a personal booking.
export function daysOff(s,m) {
  if(!isTeachingTerm(m)) return null;
  const out=new Set();
  for(const [i,h] of holidays(m,s).entries()) {
    const n=h.id==='spring_break'?7:h.id==='thanksgiving'?4:
      monthOf(m)===1 || monthOf(m)===9 || (monthOf(m)===2 && i===1)?1:0;
    for(let d=0;d<n;d++) out.add(h.day+d);
  }
  return out;
}
export function sameWindow(s,a,m,d,every) {
  const k=dateKey(a),base=m*32+d;
  if(every==='month') return Math.floor(k/32)===m;
  if(every==='day') return k===base;
  // Week view starts on Sunday, including dates on either side of a
  // month/year boundary. Counting days in UTC avoids DST off-by-ones.
  const civil=key=>{
    const {year,month}=calendarOf(Math.floor(key/32),s);
    return Date.UTC(year,month-1,key%32);
  };
  const delta=(civil(k)-civil(base))/86400000;
  return delta>=-weekday(s,base) && delta<7-weekday(s,base);
}
