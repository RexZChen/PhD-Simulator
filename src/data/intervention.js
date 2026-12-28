// Recorded decisions from an older release must replay without inventing
// meetings in their past. A resumed story uses the current rules going forward.
export const agency = s => !!s.journey?.active && !s.journey.reconstructing;

const measures=['hope','health','advisor','money','visibility','energy','coursework',
  'readiness','career','progress','draft','evidence'];
export const validImpact=v=>v && typeof v==='object' && !Array.isArray(v) &&
  Object.entries(v).every(([k,n])=>measures.includes(k) && Number.isSafeInteger(n) &&
    n!==0 && (k==='money' || Math.abs(n)<=100));
