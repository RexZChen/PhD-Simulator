import { storeVisits } from './grocers.js';
import { footprint } from './footprint.js';
import { replyMonth } from './submission-window.js';
import { venueById } from './venues.js';
import { calendarOf, START } from './calendar.js';
import { past, totalCites, weekends } from './degree.js';
import { verdicts } from './story.js';
import { monthFor, plans, slots } from './agenda.js';

// The yearbook counts entries, never extrapolates days or assigns a score to
// a relationship. A second submission is an attempt, not a second paper.
export function recordOf(s) {
  const pages=s.journey?.pages||[];
  const by=kind=>pages.filter(p=>p.kind===kind);
  const receipts=pages.filter(p=>p.phase==='prep' && p.paid!=null);
  const sum=(list,field)=>list.reduce((v,p)=>v+(p[field]||0),0);
  const files=(s.projects||[]).filter(p=>!p.prior && !['prior','thesis'].includes(p.kind))
    .flatMap(p=>(p.submissionHistory||[]).map((a,i)=>({id:p.id,attempt:i+1,month:a.month,venue:a.venue,outcome:a.outcome,
      decided:a.decided??(p.status==='Accepted' && i===p.submissionHistory.length-1 ? p.timeline?.decision : undefined)})))
    .sort((a,b)=>a.month-b.month);
  const reports=files.filter(p=>verdicts.has(p.outcome));
  const terms=by('term');
  const weekendsPlanned=terms.filter(p=>weekends.includes(p.choice));
  const completed=weekendsPlanned.filter(p=>['kept','late'].includes(
    by('interrupt').find(q=>q.key===p.key)?.result || p.result));
  const mentorIds=new Set([s.story?.joined?.advisorId,...(s.formerAdvisors||[]).map(a=>a.id),s.advisor?.id].filter(Boolean));
  const closing=calendarOf(s.program?s.month:s.april?-5:-6,s);
  const firstYear=pages.length && pages[0].phase!=='prep' && s.program?calendarOf(0,s).year:START.year-1;
  const travel=footprint(s);
  const meeting=s.meetingStats||{};
  const calendar=plans(s);
  const agenda=calendar.filter(a=>a.result && a.result!=='closed');
  const left=calendar.find(a=>!a.result || a.result==='closed');
  const kept=agenda.filter(a=>['done','short'].includes(a.result));
  return {
    year:closing.year,span:firstYear===closing.year?String(firstYear):firstYear+' — '+closing.year,
    months:s.program?s.month:0,choices:pages.filter(p=>p.kind!=='campus' && (p.mode===undefined || (p.mode&8))).length,
    fees:sum(receipts,'paid'),schools:sum(receipts,'value')||s.applications.length,
    interviews:new Set([...by('interview'),...by('reuse')].map(p=>p.again+'-'+p.ref+'-'+(p.round||1))).size,
    questions:by('interview').length,reused:sum(by('reuse').filter(p=>p.choice==='same'),'value'),
    mail:sum(by('letters'),'value'),corrected:by('correction').length,
    files,accepted:s.counts.accepted||0,rejected:s.counts.rejected||0,reported:reports.length,
    again:reports.filter(p=>p.attempt>1 && !p.outcome.endsWith('Reject')).length,
    cites:totalCites(s),collaborations:s.counts.collabPapers||0,
    meetings:meeting.held||0,cancelled:meeting.cancelled||0,summons:s.counts.summons||0,
    requests:s.counts.requestsDone||0,people:mentorIds.size,weekends:weekendsPlanned.length,
    blocks:agenda.length,keptHours:kept.length*2,lost:agenda.filter(a=>a.result==='lost').length,
    unspent:left?{id:left.id,month:calendarOf(monthFor(left.week),s).month,day:left.day,time:slots[left.slot]}:null,
    free:kept.filter(a=>['break','friend'].includes(a.id)).length,
    trader:storeVisits(s,'trader'),
    dinners:s.journey?.purchases?.filter(o=>o.id==='bowl').length||0,
    sprints:terms.filter(p=>p.choice==='sprint').length,kept:completed.length,
    travel,trips:travel.trips.length,fridays:s.story?.choices?.length||0,
    notices:by('deadline').length,extensions:by('petition').filter(p=>p.choice==='extend').length,
  };
}

// A quiet final question is tied to one *actual* fork in this run. No
// counterfactual is presented as a promise. Old desktop saves may have none.
export function turningPoint(s) {
  const pages=s.journey?.pages||[];
  const find=(kind,choice)=>pages.findLast(p=>p.kind===kind && (!choice || p.choice===choice));
  const first=kind=>pages.find(p=>p.kind===kind);
  const result=(theme,page)=>({theme,index:page?pages.indexOf(page):-1});
  if(!s.program) {
    const letter=find('correction');
    if(letter && !['TA','RA'].includes(letter.result)) return result(letter.key==='april'?'withdrawn':'revision',letter);
    if(find('reuse','same')) return result('answer',find('reuse','same'));
    return result('application',find('route')||first('statement'));
  }
  // Don't rewind a compulsory exit to the question of which box to carry
  // home. Find an earlier decision that could have changed the outcome.
  if(['master','abd','fail'].includes(s.ending?.id)) {
    const final=pages.at(-1);
    if(final?.choice==='master' && final.mode&8) return result('masters',final);
    const vote=pages.findLast(p=>p.kind==='exam' && ['denied','master','fail'].includes(p.ref));
    if(vote && vote.choice!=='master' && (!final || final.kind!=='hearing' ||
       (final.key===vote.key && final.month===vote.month))) return result('vote',vote);
    const chosen=p=>p.mode&8 && p.month<s.month;
    const late=pages.findLast(p=>chosen(p) && p.kind==='submit' && venueById[p.choice] &&
      replyMonth(venueById[p.choice],p.month)>s.month);
    if(late) return result('cutoff',late);
    const review=pages.findLast(p=>chosen(p) && p.kind==='audit' &&
      (p.result==='draft' || ['together','short','study'].includes(p.choice)) && p.month<s.month-1);
    if(review) return result('short',review);
    const last=pages.findLast(p=>chosen(p) && ['submit','term','revise','review','labLoop','course','interval'].includes(p.kind));
    if(last) return result('short',last);
  }
  if(s.jobs.regional?.stage==='expired') return result('late',find('retention')?.value?find('retention'):find('signature') || find('clock'));
  if(find('refusal','leave')) return result('offer',find('refusal'));
  if(find('together')?.result==='split') return result('split',find('together'));
  if(!s.milestones.graduated) {
    if(find('gap','exit')) return result('fund',find('fund'));
    if(find('returning') && s.ending.id==='turned_back') return result('border',find('holiday') || find('boarding'));
    if(find('successor')) return result('move',find('successor'));
    if(find('petition')) {
      const petition=find('petition');
      const earlier=pages.slice(0,pages.indexOf(petition)).findLast(p=>p.kind==='term');
      return result('short',earlier||find('course'));
    }
    const test=find('exam','master');
    if(test) return result('masters',test);
    return result('desk',find('offer') || first('route'));
  }
  if(find('alumni','help') && s.jobs.taken?.referred) return result('favor',find('referral'));
  if(find('reachOut')?.key==='advisor') return result('disclosed',find('confide'));
  const f=s.jobs.faculty;
  if(s.flags.withheldBy && f?.packet?.advisorId===s.flags.withheldBy && f.round==='letters')
    return result('withheld',find('retention'));
  if(s.jobs.regional?.missing?.includes('letters') || f?.round==='letters')
    return result('letters',find('committee') || find('package') || find('portfolio'));
  if(f?.round==='campus') return result('campus',find('visit'));
  if(f?.round==='video') return result('video',find('zoom'));
  const missed=pages.find(p=>p.kind==='interrupt' && p.result==='lost');
  if(missed) return result('weekend',missed);
  if(find('petCare','pay')?.key==='walk') return result('leash',find('petCare','pay'));
  if(find('together')?.result==='strain') return result('call',find('together'));
  if(f?.round==='file') return result(['postdoc','teaching_faculty'].includes(s.jobs.chosen)?'second':'file',find('target'));
  if(find('sunday','send')) return result('sunday',find('sunday'));
  if(find('photoExit','list')) return result('list',find('photoExit'));
  if(pages.filter(p=>p.kind==='term' && p.choice==='sprint').length>=2)
    return result('rest',pages.find(p=>p.kind==='term' && p.choice==='sprint'));
  if(find('direction','open') && s.jobs.outside) return result('open',find('direction'));
  if(find('job','elsewhere')) return result('elsewhere',find('job'));
  if(find('roommate') && find('roommate').choice!=='post') return result('animal',find('roommate'));
  if(find('friday')) return result(s.story.choices[0]===0?'chair':'stairs',first('friday'));
  return result('desk',find('offer') || past(s,'route'));
}
