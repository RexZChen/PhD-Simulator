// An idea under confidential review is not a public application.
export function patentCredit(s) {
  const p=s.patent;
  if(!p || !Number.isInteger(p.filedMonth) || (p.filedMonth>s.month && !(s.epilogue && p.outcome))) return 0;
  if(p.stage==='granted') return 2;
  return ['filed','action','responded'].includes(p.stage)?1:0;
}
