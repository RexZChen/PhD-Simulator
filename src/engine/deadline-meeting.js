import { agency } from '../data/intervention.js';
import { calendarOf, monthOf, SHORT } from '../data/calendar.js';
import { nextDeadline, venueById, venuesForTopic } from '../data/venues.js';
import { totalMonths } from '../data/horizon.js';
import { activeProject } from './state.js';
import { canSetTarget, clearTarget } from './paper.js';
import { narrate } from './terms.js';

// A paper sent to the advisor can still have a deadline. A dissertation,
// prior work or a partially filed desktop submission cannot acquire one.
export const meetingPaper = p => canSetTarget(p) && !p.prior &&
  ['main','side'].includes(p.kind) && !p.wizardStep;

function manuscript(s) {
  const active=activeProject(s);
  if(meetingPaper(active)) return active;
  // An old save can already be displaying a conference target on the
  // dissertation. Only repair it if there is exactly one matching draft.
  if(active?.kind!=='thesis' || !active.targetVenueId) return;
  const papers=s.projects.filter(p=>meetingPaper(p) && p.topic===active.topic &&
    (!p.targetVenueId || p.targetVenueId===active.targetVenueId && p.targetMonth===active.targetMonth));
  if(papers.length===1) return papers[0];
}

// The next round starts *after* the one being declined, even if the group
// is still two months out. A rolling journal is a fallback near graduation.
export function nextMeetingTarget(s) {
  if(!agency(s)) return;
  const p=manuscript(s);
  const old=activeProject(s)?.targetMonth;
  if(!p || !Number.isInteger(old)) return;
  const from=Math.max(old,s.month)+1;
  const venues=venuesForTopic(p.topic).filter(v=>v.id!=='workshop');
  return venues.map(v=>({v,at:nextDeadline(v,from,monthOf)}))
    .filter(x=>x.at<totalMonths(s))
    .sort((a,b)=>a.v.rolling-b.v.rolling || a.at-b.at || a.v.tier-b.v.tier)[0];
}

// A subsequent agreement supersedes just this attempt. A refusal has no
// reference, so it leaves the previous agreement intact.
export function submissionPromise(s,p) {
  if(!agency(s) || !meetingPaper(p)) return;
  return s.journey.pages.findLast(a=>a.ref===p.id && a.value===p.submissionHistory.length+1 &&
    (a.kind==='audit' && a.choice==='short' || a.kind==='event' && a.key==='meet_deadline' &&
      ['workshop','sprint','next'].includes(a.choice)));
}

// Routine meeting replies must not silently replace a chosen venue. A
// missed target, on the other hand, needs a fresh date for the same draft.
export function canPlanPaper(s,p) {
  if(!meetingPaper(p)) return false;
  const plan=submissionPromise(s,p);
  return !plan || (!p.targetVenueId && !['short','workshop'].includes(plan.choice));
}

export function recordDeadlineMeeting(before,s,page) {
  if(page.kind!=='event' || page.key!=='meet_deadline' || !agency(before)) return;
  const old=activeProject(before);
  const id=manuscript(before)?.id;
  const p=s.projects.find(x=>x.id===id);
  if(old?.kind==='thesis') {
    const thesis=s.projects.find(x=>x.id===old.id);
    if(thesis) clearTarget(s,thesis);
  }
  if(!meetingPaper(p)) {
    if(old?.kind==='thesis') narrate(s,page,'The deadline was on the dissertation. You take it off the calendar.',
      '截稿日期竟然挂在了学位论文上。你把那条提醒删了。');
    else narrate(s,page,'This draft is off the table. The calendar stays as it is.',
      '这篇稿子已经不在待投清单上。日历没改。');
    return;
  }
  const moved=page.choice==='next';
  const agreed=!moved || s.history.slice(page.start??before.history.length).some(h=>
    h.i18n?.ev===page.key && h.i18n.ch===page.choice && h.i18n.r==='success');
  const target=moved && agreed ? nextMeetingTarget(before) : {v:venueById[old.targetVenueId],at:old.targetMonth};
  if(page.choice==='workshop') {
    clearTarget(s,p);
    narrate(s,page,'“Workshop first.” Your advisor underlines “first.” The short paper goes out as soon as it’s ready.',
      '“先投个 workshop。”导师把“先”圈了起来。稿子改好就投。');
  } else {
    if(!target?.v || !Number.isInteger(target.at)) return;
    const {v,at}=target;
    Object.assign(p,{targetVenueId:v.id,targetVenue:v.name,targetMonth:at});
    const {year,month}=calendarOf(at,s);
    const en=v.name+' · '+SHORT[month-1]+' '+year;
    const zh=v.name+' · '+year+' 年 '+month+' 月';
    if(!agreed) {
      narrate(s,page,'“Let’s stick to the plan.” Still aiming for '+en+'.',
        '“还是按原计划吧。”截稿没动，'+zh+'。');
      return;
    }
    if(moved) narrate(s,page,'“Fine. Time for one more experiment, then.” You move the pin to '+en+'.',
      '“行，那正好再补个实验。”改投 '+zh+'。');
    else narrate(s,page,'You circle '+en+'. Everything else goes on a list called “after.”',
      '你圈出 '+zh+'。其他事都挪到了“投完再说”清单。');
  }
  page.ref=p.id;
  page.value=p.submissionHistory.length+1;
}
