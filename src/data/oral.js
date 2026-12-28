// The last answer is the approach the committee hears. Running out of
// time uses the ordinary balanced approach, with silence still recorded.
export const oralStyle=Object.freeze({b:'balanced',h:'honest',r:'bold',_:'balanced'});
export const questionCount=Object.freeze({prelim:3,proposal:2,defense:2});

const complete=(key,answers)=>typeof answers==='string' && typeof key==='string' && Object.hasOwn(questionCount,key)
  && answers.length===questionCount[key] && !/[^bhr_]/.test(answers);
export const validAnswers=(key,choice,answers)=>complete(key,answers) && oralStyle[answers.at(-1)]===choice;

// Hundredths of the ordinary exam chance, before the existing caps and
// smaller defense weight. A candid limit matters most at the prelim.
const points={
  prelim:{b:0,h:2,r:-1,_:-1},
  proposal:{b:0,h:-1,r:-2,_:-1},
  defense:{b:0,h:1,r:-1,_:-1},
};
export function oralModifier(key,answers) {
  if(!complete(key,answers)) return 0;
  const score=[...answers].reduce((n,id)=>n+points[key][id],0);
  return Math.max(-4,Math.min(4,score))/100;
}

// Preserve the seats, including an independently appointed defense chair,
// across the film, the question, the handshake and the souvenir photograph.
const name=who=>who?.name||who;
export const chair=s=>s.flags?.independentChair||name(s.advisor)||'chair-'+s.seed;
export function readers(s) {
  const members=[0,1,2].map(i=>name(s.committee?.[i])||'member-'+i+'-'+s.seed);
  return members.filter(person=>person!==chair(s));
}
export function sideOfTable(s) {
  const [left,right]=readers(s);
  return [left,chair(s),right];
}
export function photograph(s) {
  const [left,right,other]=readers(s);
  return [left,chair(s),s.player.name,right,other||name(s.advisor)];
}
