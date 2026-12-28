import { past } from '../data/degree.js';
import { agency } from '../data/intervention.js';

// The original introduction is history. The person receiving the résumé
// today must still be answering messages. Older introductions had only one ID.
export function introduction(s) {
  const p=past(s,'joint');
  if(!agency(s) || p?.choice!=='intro' || !p.result || p.ref===p.result) return;
  const via=s.contacts?.find(c=>c.id===p.result && c.met<=p.month);
  const to=s.contacts?.find(c=>c.id===p.ref && c.kind==='researcher' &&
    c.where==='intro' && c.met===p.month && c.status==='active');
  if(via && to) return {via,to};
}

// An encouraging reply is not a filed reference. Only the frozen list at
// screening establishes who actually submitted before the file closed.
export function slidesReader(s,f) {
  const p=past(s,'portfolio');
  if(!agency(s) || p?.choice!=='peer' || !p.ref || !f.packet?.ids) return;
  const who=s.contacts?.find(c=>c.id===p.ref && c.kind==='prof');
  if(!who) return;
  const id='net-'+who.id;
  const writer=s.letters?.asked?.find(w=>w.id===id && w.status==='yes' && w.person===who.name);
  if(writer && f.packet.ids.includes(id) && Number.isInteger(writer.pageCount) &&
      s.journey.pages.indexOf(p)<writer.pageCount) return who;
}

// This was the colleague who forwarded this particular vacancy. A past
// coauthor at a different school cannot speak for its search committee.
export function localAlly(s,f) {
  if(!agency(s) || !f.ally || past(s,'target')?.ref!==f.ally) return;
  return s.contacts?.find(c=>c.id===f.ally && c.kind==='prof' && c.org===f.org &&
    c.status==='active' && c.letter!=='no');
}
