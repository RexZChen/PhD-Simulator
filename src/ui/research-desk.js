import { axes, directions, nextStudy, followHand, sourceOf, startingPaper } from '../data/future-work.js';
import { draftSlide, replaceStudy } from '../data/thesis-story.js';
import { journeyMoment, pinSlide } from '../engine/journey.js';
import { editPitch, pitchTurn } from '../engine/pitch.js';
import { followBoard } from './future-work.js';
import { slideBoard } from './thesis-slide.js';

// Browsing old papers and rearranging a practice talk are local edits.
// Only picking a study or pinning a slide may touch the save.
const roundOf=(s,slide)=>slide.key==='proposal'?
  axes.find(i=>nextStudy(s,sourceOf(s,slide.ids[2]),slide.lens,i)===slide.plan):0;
export const researchDesk=(s,d,settings)=>(d.from?followBoard:slideBoard)(s,d,settings.quiet);

export function editResearch(s,d,{op,id,turn}) {
  if(!d) {
    if(op==='follow' && !s.topicDesk && turn && turn===pitchTurn(s)) {
      const source=startingPaper(s);
      if(source) return {desk:{turn,from:source.id,round:0}};
    }
    if(op==='outline' && s.journey?.active) {
      const scene=journeyMoment(s);
      if(turn!==scene.token || scene.kind!=='exam') return;
      const slide=draftSlide(s,scene.key);
      if(slide) return {desk:{turn,slide,round:roundOf(s,slide)}};
    }
    return;
  }
  if(op==='close') return {desk:null};
  const i=Number(id),key=d.turn;
  if(op==='page' && d.page!=null) {
    const count=d.from?directions(s).length:d.slide.pool.length;
    if(Number.isInteger(i) && i>=0 && i<Math.ceil(count/4)) return {desk:{...d,page:i}};
    return;
  }
  if(d.from) {
    if(d.turn!==pitchTurn(s)) return;
    if(op==='sources') return {desk:{...d,page:0}};
    if(op==='back') return {desk:{...d,page:null}};
    if(op==='source' && directions(s).some(p=>p.id===id)) return {desk:{turn:key,from:id,round:0}};
    if(op==='deal') return {desk:{...d,round:(d.round+1)%3}};
    if(op==='take' && d.page==null && axes.includes(i)) {
      const {words}=followHand(s,sourceOf(s,d.from),d.round)[i];
      const draft=editPitch(s,{turn:key,mode:'follow',from:d.from,words});
      return {run:editPitch(draft,{turn:key,mode:'sign'})};
    }
    return;
  }
  if(d.turn!==journeyMoment(s).token) return;
  const {slide}=d;
  const proposal=slide.key==='proposal';
  if(op==='arrange') return {desk:{...d,editing:true}};
  if(op==='back' && d.slot!=null) return {desk:{...d,slot:null,page:null}};
  if(op==='order' && d.editing && d.slot==null) return {run:pinSlide(s,d.turn,slide)};
  if(op==='back' && d.editing) return {desk:{...d,editing:false}};
  if(op==='slot' && d.editing && axes.includes(i)) return {desk:{...d,slot:i,page:0}};
  if(op==='paper' || op==='sort') {
    const next=op==='sort'?draftSlide({...s,journey:{...s.journey,slide:undefined}},slide.key):
      replaceStudy(s,slide,d.slot,id);
    if(!next) return;
    if(!d.editing) return {run:pinSlide(s,d.turn,next)};
    return {desk:{turn:key,slide:next,round:roundOf(s,next),editing:true}};
  }
  if(op==='deal' && proposal) return {desk:{...d,round:(d.round+1)%3}};
  if(op==='angle' && !d.editing && axes.includes(i)) {
    const next={...slide,lens:i};
    if(proposal) next.plan=nextStudy(s,sourceOf(s,next.ids[2]),i,d.round);
    return {run:pinSlide(s,d.turn,next)};
  }
}
