import { random } from '../engine/probability.js';

// The appointment belongs to a person in this fictional run. Reading a
// message or choosing a different research routine cannot re-roll their
// retirement date. The player's history still shapes who gets an offer.
export function appointment(s) {
  const a=s.advisor;
  let key=s.seed;
  for (const c of a.id) key=Math.imul(key^c.charCodeAt(0),16777619);
  const draw=salt=>random({rng:(key^salt)>>>0});
  const tenure=a.stage==='pre_tenure';
  const review=tenure && (s.mutators.includes('tenure') || draw(13)<.72);
  const sabbatical=s.mutators.includes('sabbatical') || (!tenure && draw(17)<.085);
  const fate=draw(23);
  const retirement=a.stage==='late'?.3:a.stage==='mid_career'?.045:0;
  let change;
  // This exceptionally rare story deliberately bypasses roll()'s 3% floor.
  if (fate<.001) change='deceased';
  else if (review) change='tenure';
  else if (fate<.001+retirement) change='retired';
  else if (fate<.16+retirement) change='move';
  else if (fate<.195+retirement && a.ambition>=55) change='industry';
  return {
    sabbatical, change,
    month:change==='tenure' ? 24+Math.floor(draw(43)*11) : 14+Math.floor(draw(43)*32),
    abroad:draw(47)<.36, admissionsClosed:draw(53)<.22,
    willing:draw(59), exitsAcademia:draw(61)<.68,
  };
}
