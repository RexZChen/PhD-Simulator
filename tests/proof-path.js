import { newJourney,journeyMoment,choosePage } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';

export function firstPaper(seed=4,settings={paperWork:true}) {
  const chapters={};
  let s=newJourney(prepareRun(drawApplicant(seed)));
  for(let turn=0;turn<100;turn++){
    const m=journeyMoment(s);
    if(!m.options.length) break;
    const o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    const next=choosePage(s,o.id,settings);
    chapters[m.kind]??={s,scene:m,id:o.id,next};
    if(m.kind==='paper')break;
    s=next;
  }
  return chapters;
}
