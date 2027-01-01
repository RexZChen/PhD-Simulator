// One comparison changes one thing. The three digits are the cards already
// on the student's desk. A change of title style isn't a new experiment.
import { manuscripts } from './manuscripts.js';
import { topicsForPitch, validPitch } from './topic-cards.js';

export const axes=[0,1,2];
export const sourceOf=(s,id)=>s.projects.find(p=>p.id===id);
export const directions=s=>manuscripts(s).filter(p=>p.pitch || p.submissionHistory?.length);
export const changed=(a,b)=>axes.filter(i=>a[i]!==b[i]);
const replace=(words,i,digit)=>words.slice(0,i)+digit+words.slice(i+1);
const validWords=words=>typeof words==='string' && /^[0-3]{3}$/.test(words);

// Independent of the simulation stream, manuscript status, UI language,
// and the number of times someone looks at the same set of suggestions.
function variant(s,p,tag) {
  let n=s.seed>>>0;
  for(const c of p.id+'|'+(p.pitch?.slice(0,3)||p.title)+'|'+tag) n=(Math.imul(n^c.charCodeAt(0),16777619))>>>0;
  return (n^(n>>>16))>>>0;
}

// A desk / auto-written paper has no cards. Give it a stable starting
// prompt, never claim that the student ran this particular test before.
export const startingWords=(s,p)=>p.pitch?.slice(0,3)??(variant(s,p,'prompt')%64).toString(4).padStart(3,'0');
export function followAxis(s,source,words) {
  if(!source || !validWords(words)) return -1;
  const delta=changed(startingWords(s,source),words);
  return delta.length===1?delta[0]:-1;
}
export function validFollow(s,from,code,at=s.projects.length) {
  const parent=sourceOf(s,from);
  return typeof from==='string' && validPitch(code) && !!parent && s.projects.indexOf(parent)<at &&
    !parent.prior && ['main','side'].includes(parent.kind) && !!(parent.pitch || parent.submissionHistory?.length) &&
    (!parent.pitch || parent.topic===s.player.profile.topic) && followAxis(s,parent,code.slice(0,3))!==-1;
}
export const tried=(s,words)=>s.projects.some(p=>p.pitch?.startsWith(words) && !p.prior);
export const nextStudy=(s,p,slot,round=0)=>{
  const base=startingWords(s,p);
  const rotate=(variant(s,p,'hand'+slot)+(s.journey?.sceneSet||0)+slot)%3;
  const order=axes.map(i=>replace(base,slot,(Number(base[slot])+1+(rotate+i)%3)%4));
  // Try every as-yet unused setup before reusing one. A deliberate repeat
  // is still available, explicitly marked as such, in the later hands.
  order.sort((a,b)=>Number(tried(s,a))-Number(tried(s,b)));
  return order[round];
};
export function followGain(s,from,words) {
  if(!from || tried(s,words)) return {};
  const axis=followAxis(s,sourceOf(s,from),words);
  return axis<0?{}:{[['novelty','evidence','reproducibility'][axis]]:4};
}

export const proposalSlide=s=>s.journey?.pages.findLast(p=>p.kind==='exam' && p.key==='proposal' && p.ref==='pass')?.slide;
// The promise is about the setup, not the title, venue or result. Starting
// it removes the nudge. Only an eligible study can support it at the defense.
export function openPlan(s) {
  const slide=proposalSlide(s);
  if(slide && !tried(s,slide.plan)) return {from:slide.ids[2],words:slide.plan,axis:slide.lens};
}
export function startingPaper(s) {
  const deck=directions(s);
  return sourceOf(s,openPlan(s)?.from) || deck.findLast(p=>p.kind==='main') || deck.at(-1);
}
export function followHand(s,p,round=0) {
  const plan=openPlan(s);
  return axes.map(axis=>{
    let offset=0;
    if(plan?.from===p.id && plan.axis===axis)
      offset=axes.find(i=>nextStudy(s,p,axis,i)===plan.words)??0;
    const words=nextStudy(s,p,axis,(round+offset)%3);
    return {axis,words,promised:plan?.from===p.id && words===plan.words};
  });
}

// These observations belong to the experiment, never the reviewers.
// Rerunning the same setup, changing the title or resubmitting does not
// let the player roll a more convenient answer.
export const observation=(s,p)=>p?.pitch && Object.hasOwn(topicsForPitch,p.topic)?
  variant(s,{id:p.topic,pitch:p.pitch},'figure')%3:undefined;
