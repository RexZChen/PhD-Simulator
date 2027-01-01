// The same three places on the lectern at the qual and the defense.
// Save the file numbers, never UI copy or an assumption that a pending
// manuscript will be accepted by the time the player reopens the journal.
import { manuscripts, waiting } from './manuscripts.js';
import { sealedPaper } from './story.js';
import { creditedPapers, defenseRecord, objectiveRun } from './objectives.js';
import { topicsForPitch } from './topic-cards.js';
import { axes, changed, followAxis, nextStudy, observation, proposalSlide, sourceOf, tried } from './future-work.js';

const exam=k=>k==='proposal' || k==='defense';
const list=(s,key)=>{
  const papers=manuscripts(s);
  const review=key==='proposal'?new Set():creditedPapers(s,defenseRecord(s),papers.filter(waiting));
  const eligible=papers.filter(p=>p.status==='Accepted' || review.has(p.id));
  return {pool:eligible.map(p=>p.id),pending:eligible.filter(p=>review.has(p.id)).map(p=>p.id)};
};

export function canPresent(s,key) {
  return exam(key) && objectiveRun(s) && s.stage==='milestone' && s.milestoneKind===key &&
    Object.hasOwn(topicsForPitch,s.player.profile.topic) && !sealedPaper(s) && list(s,key).pool.length>=3;
}

export function linkBetween(a,b) {
  if(b.fromPaper===a.id) return {type:'direct',score:4};
  if(a.fromPaper===b.id) return {type:'back',score:2};
  if(a.fromPaper && a.fromPaper===b.fromPaper) return {type:'siblings',score:3};
  if(a.pitch && b.pitch && a.topic===b.topic) {
    const diff=changed(a.pitch,b.pitch);
    if(!diff.length) return {type:'repeat',score:1};
    if(diff.length===1) return {type:'test',score:3,axis:diff[0]};
    if(diff.length===2) return {type:'shared',score:2,axis:axes.find(i=>!diff.includes(i))};
  }
  return a.topic===b.topic?{type:'parallel',score:1}:{type:'switch',score:0};
}

export const onSlide=(s,slide)=>slide.ids.map(id=>sourceOf(s,id));
export function promisedStudy(s,slide) {
  const prior=proposalSlide(s);
  if(slide.key!=='defense' || !prior) return;
  return slide.pool.map(id=>sourceOf(s,id)).find(p=>!prior.pool.includes(p.id) && p.pitch?.startsWith(prior.plan));
}
export function caseFor(s,slide) {
  const papers=onSlide(s,slide);
  const links=papers.slice(1).map((paper,i)=>linkBetween(papers[i],paper));
  const shared=axes.find(i=>papers[0].pitch && papers.every(p=>p.pitch?.[i]===papers[0].pitch[i]));
  const results=papers.map(p=>observation(s,p));
  const different=new Set(results.filter(v=>v!==undefined)).size>1;
  const contrast=[[0,1],[1,2],[0,2]].find(([i,j])=>papers[i].pitch && papers[j].pitch &&
    results[i]!==results[j] && linkBetween(papers[i],papers[j]).score>=2)?.map(i=>papers[i]);
  const prior=slide.key==='defense' && proposalSlide(s);
  const answer=promisedStudy(s,slide);
  const claim=slide.lens;
  // A change of direction is defensible. Don't reward claiming agreement
  // across unrelated measurements. Facing a failed replication is useful.
  const fit=slide.key==='proposal'?links.some(l=>l.score>=3) || shared!==undefined:
    claim===0?!different && shared!==undefined:
    claim===1?!!contrast:
    prior?(!answer || slide.ids.includes(answer.id)):true;
  const direct=links.filter(l=>l.type==='direct').length;
  const readiness=2+direct*2+Number(fit)*2+Number(!!answer && slide.ids.includes(answer.id))*2;
  return {links,shared,different,contrast,fit,answer,prior,readiness};
}

export const extraSeconds=(s,key)=>s.journey?.slide?.key===key?caseFor(s,s.journey.slide).readiness/2:0;

// Prefer a real sequence. At the defense connect the promise to the work
// after it, even when some of those studies are still under review.
function selectThree(s,slide) {
  const papers=slide.pool.map(id=>sourceOf(s,id));
  const prior=slide.key==='defense' && proposalSlide(s);
  const answer=promisedStudy(s,slide);
  const edges=papers.map(a=>papers.map(b=>linkBetween(a,b).score));
  let best=-Infinity,ids;
  for(let i=0;i<papers.length;i++) for(let j=0;j<papers.length;j++) {
    if(j===i) continue;
    for(let k=0;k<papers.length;k++) {
      if(k===i || k===j) continue;
      const path=[papers[i].id,papers[j].id,papers[k].id];
      const start=prior && path[0]===prior.ids[2];
      const recent=slide.key==='defense' && (prior?!prior.pool.includes(path[2]):k===papers.length-1);
      const score=edges[i][j]+edges[j][k]+(i<j && j<k?1:0)+
        (start?6:0)+(recent?5:0)+(answer && path.slice(1).includes(answer.id)?12:0);
      if(score>best) { best=score; ids=path; }
    }
  }
  return ids;
}

export function draftSlide(s,key) {
  if(!canPresent(s,key)) return;
  if(s.journey.slide?.key===key) return structuredClone(s.journey.slide);
  const slide={key,...list(s,key)};
  slide.ids=selectThree(s,slide);
  if(key==='proposal') {
    const p=sourceOf(s,slide.ids[2]);
    const start=((s.seed>>>0)+(s.journey.sceneSet||0))%3;
    const hand=axes.map(i=>(start+i)%3);
    slide.lens=hand.find(i=>!tried(s,nextStudy(s,p,i)))??start;
    slide.plan=nextStudy(s,p,slide.lens);
  } else {
    const {prior,answer,contrast,shared,different}=caseFor(s,slide);
    slide.lens=prior && !answer?2:contrast?1:shared!=null && !different?0:2;
  }
  return slide;
}

// Selecting an occupied slot swaps the two. A fourth, fifth, etc. paper
// goes into the selected slot without deleting anything from the CV.
export function replaceStudy(s,slide,slot,id) {
  if(!axes.includes(slot) || !slide.pool.includes(id)) return;
  const ids=slide.ids.slice();
  const old=ids.indexOf(id);
  if(old>=0) ids[old]=ids[slot];
  ids[slot]=id;
  const draft={...slide,ids};
  if(draft.key==='proposal' && ids[2]!==slide.ids[2])
    draft.plan=nextStudy(s,sourceOf(s,ids[2]),draft.lens);
  return draft;
}

const sameList=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
export function validSlide(s,slide,page) {
  if(!slide || typeof slide!=='object' || !objectiveRun(s)) return false;
  const {key,pool,pending,ids,lens,plan}=slide;
  if(!exam(key) || !axes.includes(lens) ||
    !Object.keys(slide).every(k=>['key','pool','pending','ids','lens','plan'].includes(k))) return false;
  if(page && (page.kind!=='exam' || page.phase!=='playing' || page.key!==key || page.choice==='master')) return false;
  if(![pool,pending,ids].every(row=>Array.isArray(row) && row.length<=s.projects.length &&
    new Set(row).size===row.length && row.every(id=>typeof id==='string'))) return false;
  if(ids.length!==3 || !ids.every(id=>pool.includes(id)) || !pending.every(id=>pool.includes(id))) return false;
  const work=manuscripts(s);
  if(!pool.every(id=>work.some(p=>p.id===id))) return false;
  if(key==='proposal'?pending.length || followAxis(s,sourceOf(s,ids[2]),plan)!==lens:plan!==undefined) return false;
  if(!page) {
    if(!canPresent(s,key)) return false;
    const live=list(s,key);
    return sameList(pool,live.pool) && sameList(pending,live.pending);
  }
  // Old binders can be reopened after another round of reviews. A later
  // acceptance mustn't retroactively enter this sitting.
  return pool.every(id=>{
    const p=sourceOf(s,id);
    if(p.startedMonth>page.month || !Array.isArray(p.submissionHistory)) return false;
    if(pending.includes(id)) return p.submissionHistory.some(a=>a?.month<=page.month && (a.decided==null || a.decided>=page.month));
    return p.status==='Accepted' && (p.submissionHistory.at(-1)?.decided??page.month)<=page.month;
  });
}
