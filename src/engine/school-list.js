import { expandedIds } from '../data/expanded-schools.js';
import { schools } from '../data/catalog.js';
import { isReading } from '../data/journey.js';
import { schoolRoute,validSchoolPlan } from '../data/school-list.js';
import { t } from '../i18n/index.js';

// Rank only public information. No openings or future decisions belong in
// the list, including in its sort order.
export function schoolCandidates(s,route) {
  const field=s.player.profile.topic;
  return schools.map((school,i)=>{
    const faculty=s.advisors.filter(a=>a.schoolId===school.id);
    const poi=faculty.find(a=>a.topic===field) || faculty[0];
    const fit=poi?.topic===field;
    const margin=school.stipend-school.rent;
    const score=route==='rent'?margin+180*fit:100*fit+school.prestige;
    return {school,poi,fit,margin,score,i};
  }).sort((a,b)=>b.score-a.score || a.i-b.i);
}

export function presetSchools(s,route) {
  // The familiar suggested six stay stable across upgrades. The map and
  // searchable picker expose the entire directory, including new campuses.
  const rank=schoolCandidates(s,route).filter(x=>!expandedIds.has(x.school.id));
  const band=(low,high,size)=>rank.filter(x=>x.school.prestige>=low && x.school.prestige<high).slice(0,size);
  return isReading(s)
    ? [...band(0,70,2), ...band(70,79,2), ...band(79,101,2)]
    : [...band(0,70,3), ...band(70,80,2), ...band(80,101,1)];
}

export function shortlist(s,route=schoolRoute(s)?.choice || s.story?.route || 'topic') {
  const page=schoolRoute(s);
  if(page?.choice!==route || !page.schoolPlan) return presetSchools(s,route);
  const byId=new Map(schoolCandidates(s,route).map(x=>[x.school.id,x]));
  return page.schoolPlan.ids.map(id=>byId.get(id));
}

const unavailable=()=>{throw new Error(t('That action is unavailable.'));};

// Edits belong to the existing school-list decision. They consume neither
// time nor RNG. Only the final list needs to be replayed, never an edit log.
export function editSchoolPlan(state,scene,{turn,mode,school},value) {
  const route=schoolRoute(state);
  if(!isReading(state) || state.phase!=='prep' || state.event || !route ||
    state.journey.pages.at(-1)!==route || scene.kind!=='filing' || scene.token!==turn ||
    scene.key!=='filing'+Number(!!state.flags.secondCycle)) return unavailable();
  const next=structuredClone(state);
  const page=schoolRoute(next);
  if(mode==='reset') {
    delete page.schoolPlan;
    return next;
  }
  const plan=page.schoolPlan??={ids:shortlist(state).map(x=>x.school.id),dream:null};
  const i=plan.ids.indexOf(school);
  if(mode==='add') plan.ids.push(value);
  else if(i<0) return unavailable();
  else if(mode==='dream') plan.dream=plan.dream===school?null:school;
  else if(mode==='swap') {
    if(school===value) return state;
    if(plan.dream===school) plan.dream=null;
    if(value==='remove') plan.ids.splice(i,1);
    else plan.ids[i]=value;
  }
  else return unavailable();
  if(!validSchoolPlan(plan)) return unavailable();
  if(!plan.dream && presetSchools(state,route.choice).every((x,n)=>x.school.id===plan.ids[n]))
    delete page.schoolPlan;
  return next;
}
