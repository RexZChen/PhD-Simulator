import { hasMiniTote } from './grocers.js';
import { past,took,funded,weekends } from './degree.js';

// Both the illustration and the drawer read these facts. A remote talk
// produces no airport souvenir. A cancelled weekend produces no ticket.
export function deskObjects(s) {
  if(!s?.journey || !s.program) return {};
  const trips=s.journey.trips||[];
  const plans=s.journey.pages.filter(p=>p.kind==='term' && weekends.includes(p.choice));
  const kept=p=>p.result==='kept'||s.journey.pages.some(q=>q.kind==='interrupt' && q.key===p.key && ['kept','late'].includes(q.result));
  const film=plans.some(p=>p.choice==='movie' && kept(p));
  const train=plans.some(p=>['train','coast','hike'].includes(p.choice) && kept(p));
  const holiday=past(s,'holiday');
  const bought=id=>s.journey.purchases?.some(p=>p.id===id)||false;
  return {
    pin:bought('pin'),print:bought('print'),tote:hasMiniTote(s),
    map:!!past(s,'course'),
    frog:!!past(s,'photoExit'),
    note:s.deskNote?.kept || s.story.choices[0]===0,
    film,train:train || !!holiday && holiday.choice!=='stay',
    grant:funded(s),poster:trips.length>0,mug:trips.length>0,
    badge:!!s.counts.internships || s.internship && s.month>=s.internship.start,
    photo:took(s,'joint','paper') || s.story.choices.filter(x=>x===0).length>=3,
    key:took(s,'key','open'),diploma:!!s.milestones.graduated,
  };
}
