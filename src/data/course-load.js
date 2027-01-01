// Marks belong to the decisions on the transcript. A later study block
// can bring the average back up, but it doesn't erase a late assignment.
export const courseKeys={
  proof:['repair','extension','partial'],
  machine:['repair','extension','partial'],
  critique:['repair','extension','partial'],
  springLab:['rebuild','exchange','demo'],
  secondFall:['study','appeal','lab'],
};
export const courseMark={
  repair:3,extension:0,partial:-24,
  rebuild:9,exchange:1,demo:-12,
  study:6,appeal:-7,lab:-26,
};
export const courseStart=s=>s.journey?.pages.find(p=>p.kind==='course');
export const assessments=s=>s.journey?.pages.filter(p=>p.kind==='classwork')||[];
export const moduleOf=k=>['proof','machine','critique'].includes(k)?0:k==='springLab'?1:2;
export const sectionFor=id=>({class:'proof',pair:'machine',office:'critique'})[id];
export const courseOffset=s=>assessments(s).reduce((sum,p)=>sum+p.mark,0);
export const courseMarkFor=(id,ready)=>courseMark[id]+(ready?Math.min(8,Math.max(0,-courseMark[id])):0);

// A classmate can send a practice paper once. It helps only with that
// semester. Booking a study block helps again the next time.
export function studyAhead(s) {
  const prior=assessments(s).at(-1)?.month??-1;
  const since=Math.max(prior+1,s.month-4);
  // A meeting that ended early still lets the student finish the block.
  // Old weekly bookings replay with their original preparation rule.
  return !!(s.journey?.agenda?.some(a=>a.id==='study' && Math.floor(a.week/4)>=since &&
      (a.result==='done' || a.bySlot===true && a.result==='short')) ||
    s.journey?.boosts?.some(a=>a.stat==='gpa' && !['pastpaper','typo'].includes(a.id) && a.month>=since) ||
    s.journey?.phone?.actions?.some(a=>a.id==='pastExam' && a.month>prior));
}

export function validClasses(s) {
  const rows=assessments(s),first=courseStart(s);
  if(!rows.length) return !s.journey?.phone?.actions?.some(a=>a.id==='pastExam' && (!first || a.month<first.month));
  if(!first || !s.journey.objectives || rows.length>3 || s.journey.pages.indexOf(first)>=s.journey.pages.indexOf(rows[0])) return false;
  return rows.every((p,i)=>{
    const seq=moduleOf(p.key);
    return p.phase==='playing' && Object.hasOwn(courseKeys,p.key) && courseKeys[p.key].includes(p.choice) &&
      (!i?seq===0 && p.key===sectionFor(first.choice):seq>moduleOf(rows[i-1].key) && p.month>=rows[i-1].month) &&
      p.month>=[3,7,14][seq] && p.month<=[9,12,23][seq] &&
      Number.isFinite(p.grade) && Number.isInteger(p.note) && p.note>=p.start && p.note<p.direct &&
      typeof p.prepared==='boolean' && p.mark===courseMarkFor(p.choice,p.prepared);
  });
}
