import { schools } from './catalog.js';

const known=new Set(schools.map(x=>x.id));
export const schoolLimit=6;

export function validSchoolPlan(plan) {
  const ids=plan?.ids;
  return Array.isArray(ids) && ids.length>=1 && ids.length<=schoolLimit && new Set(ids).size===ids.length &&
    [...ids].every(id=>known.has(id)) && (plan.dream===null || ids.includes(plan.dream));
}

// Keep March and April tied to the correct shortlist even after a retry.
export const schoolRoute=(s,again=!!s.flags?.secondCycle)=>s.journey?.objectives?
  s.journey.pages.find(p=>p.kind==='route' && p.key==='route'+Number(again)):undefined;
export const dreamSchool=(s,again)=>schoolRoute(s,again)?.schoolPlan?.dream??null;
