export const lastPage = s => s?.journey?.pages?.at(-1);
// A stretch of campus life may span several calendar turns. Preserve the
// student's last answer for receipts, including when a screening is skipped.
export const lastDecision = s => s?.journey?.pages?.findLast(p=>p.kind!=='campus');
export function lastSpan(s) {
  const page=lastPage(s);
  if(page?.kind!=='campus') return page;
  const decision=lastDecision(s);
  if(!decision) return page;
  const result={...decision,end:page.end};
  const pages=s.journey.pages;
  const letters=[];
  let aside;
  for(let i=pages.length-1;i>=0 && pages[i].kind==='campus';i--) {
    aside??=pages[i].aside;
    if(pages[i].decisions) letters.unshift(...pages[i].decisions);
    for(const k of ['elapsed','drafts','sent','meet','cancelled','accepted','rejected'])
      if(pages[i][k]) result[k]=(result[k]||0)+pages[i][k];
  }
  if(aside!=null) result.aside=aside;
  if(letters.length) result.decisions=[...(decision.decisions||[]),...letters];
  return result;
}
