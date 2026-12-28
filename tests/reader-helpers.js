import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney,journeyMoment,choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';

export const start=(seed,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
export const scene=journeyMoment;
export const pick=choosePage;

// Replay through the real stops. Optional policies skip choices that are not
// available to this applicant, just as a player has to.
export function readUntil(state,stop,policy={}) {
  let s=typeof state==='number'?start(state):state;
  for(let turn=0;turn<150;turn++) {
    const m=scene(s);
    if(typeof stop==='function'?stop(s,m):m.kind===stop || m.key===stop) return s;
    const o=m.options.find(x=>x.id===(policy[m.key]??policy[m.kind])) ||
      m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail) || m.options[0];
    assert.ok(o,`Seed ${s.seed} reached ${m.key} while looking for ${stop}`);
    s=pick(s,o.id);
    assert.ok(validRun(s),`Seed ${s.seed} cannot resume after ${m.key} / ${o.id}`);
  }
  assert.fail('Unreachable '+stop);
}
