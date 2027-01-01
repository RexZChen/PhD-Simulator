import { newJourney } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { orderErrand,errandMenu } from '../src/engine/errands.js';
import { readUntil } from './reader-helpers.js';

export const opening=()=>newJourney(prepareRun(drawApplicant(3)));
// A real playthrough with three rejection letters, two comebacks, two
// conference visits, a patent filing, a sick day, one car and Chair the cat.
let stored;
export function sixApps() {
  stored??=readUntil(opening(),s=>s.month>=37,{ride:'buy',roommate:'cat',patentDisclosure:'read',trip:'learn'});
  return structuredClone(stored);
}

export function sevenApps() {
  const s=sixApps();
  return orderErrand(s,errandMenu(s).find(a=>a.id==='bites.meal.'));
}
