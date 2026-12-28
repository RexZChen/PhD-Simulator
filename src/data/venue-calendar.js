import { calendarOf, daysIn, monthOf } from './calendar.js';
import { venues, acceptsThisMonth, fitsTopic } from './venues.js';
import { deadlineDay } from './observances.js';
import { replyMonth } from './submission-window.js';
import { manuscripts, underway, waiting, folio } from './manuscripts.js';
import { sealedPaper } from './story.js';

// The engine accepts a submission throughout its round's month. Only an
// authored upload date gets a flag. A rolling venue can be a lab target,
// but the target doesn't turn it into a conference with a closing day.
export function venueMonth(s,index,catalog=venues) {
  const {year,month}=calendarOf(index,s);
  const deadlines=[],rolling=[];
  if(sealedPaper(s)) return {year,month,deadlines,rolling};
  const days=daysIn(index,s);
  const drafts=(s.projects?manuscripts(s):[]).map((paper,i)=>({paper,no:folio(i+1)}))
    .filter(({paper})=>underway(paper) && !waiting(paper));
  const field=s.player?.profile?.topic;
  const topic=drafts.find(({paper})=>paper.id===s.activeProjectId)?.paper.topic || field;
  const topics=[field,...drafts.map(({paper})=>paper.topic)];

  for(const v of catalog) {
    const regular=acceptsThisMonth(v,index,monthOf);
    const extended=!regular && s.flags?.extensionFor===v.id && s.flags.extensionMonth===index;
    if(!regular && !extended) continue;
    const target=drafts.filter(({paper:p})=>p.targetMonth===index &&
      (p.targetVenueId?p.targetVenueId===v.id:p.targetVenue===v.name)).map(p=>p.no);
    const related=topics.some(t=>fitsTopic(v,t));
    const rank=target.length?0:fitsTopic(v,topic)?1:related?2:3;
    const by=deadlineDay(v,month);
    const day=Number.isInteger(by) && by>=1 && by<=days?by:null;
    const row={id:v.id,name:v.name,day,extended,rank,target,related,reply:replyMonth(v,index)};
    (v.rolling?rolling:deadlines).push(row);
  }
  const priority=(a,b)=>a.rank-b.rank || (a.day??32)-(b.day??32);
  return {year,month,deadlines:deadlines.sort(priority),rolling:rolling.sort(priority)};
}
