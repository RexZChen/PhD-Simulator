import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { askForPitch } from '../src/data/pitch.js';
import { suggestedPitch, preparedTalk } from '../src/ui/coffee-break.js';
import { scene, pick } from './reader-helpers.js';

// Play the same fast path as the reader, without opening any of the
// optional editors. Every checkpoint is a real bookmark, not a mock paper.
export const begin=(seed=7,pace='quick')=>newJourney(prepareRun(drawApplicant(seed)),{readerPace:pace,sceneSet:seed});
export function researchPath(seed=7,pace='quick') {
  let s=begin(seed,pace);
  const chapters=[];
  while(chapters.length<290) {
    const m=scene(s);
    if(m.kind==='end') return {chapters,end:s};
    const safe=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail) || m.options[0];
    const opts={pitchPapers:askForPitch(s,{}),paperWork:true,handMail:true};
    if(m.kind==='labLoop') Object.assign(opts,suggestedPitch(s));
    if(m.kind==='exam' && safe.id!=='master') opts.slide=preparedTalk(s).journey.slide;
    const next=pick(s,safe.id,opts);
    chapters.push({s,m,id:safe.id,opts,next});
    s=next;
  }
  throw Error('Unfinished reader run '+seed);
}
