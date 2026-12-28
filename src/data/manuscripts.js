// The index in this list is the pencil number on the folder. Abandoned work
// keeps its number and every resubmission goes back into the same folder.
export const manuscripts=s=>s.projects.filter(p=>!p.prior && ['main','side'].includes(p.kind));
export const manuscriptNo=(s,p)=>manuscripts(s).findIndex(x=>x.id===p?.id)+1;
export const folio=n=>String(n).padStart(2,'0');
export const waiting=p=>['Submitted','Rebuttal'].includes(p.status);
export const underway=p=>!['Accepted','Abandoned'].includes(p.status);
export const submissions=s=>manuscripts(s).reduce((n,p)=>n+(p.submissionHistory?.length||0),0);
export const draftsSent=s=>manuscripts(s).reduce((n,p)=>n+(p.draftsSent??p.reviewCycle??0),0);
