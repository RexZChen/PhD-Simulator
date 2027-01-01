import { validSpecial } from './state-choices.js';
import { validEdits } from './proofs.js';
import { validPitchPage } from './pitch.js';
import { validSlide } from './thesis-story.js';
import { totalMonths } from './horizon.js';
import { validLastYear } from './last-year.js';
import { validInterviewReference } from './interview-story.js';
import { validClasses } from './course-load.js';
import { venueById } from './venues.js';
import { validTemper } from './temperament.js';
import { validSchoolPlan } from './school-list.js';
// A reader's bookmark in the existing game. References into history survive a
// language switch without keeping a second, translated copy of the simulation.
import { stampIds } from './album.js';
import { validTalks } from './defense-talk.js';
import { validScope } from './objectives.js';
import { validQuickActions } from './quick-actions.js';
import { validTable } from './roots.js';
import { validSideStories } from './side-stories.js';
import { validPhone } from './phone.js';
import { petKinds } from './pets.js';
import { validAnswers } from './oral.js';
import { validImpact } from './intervention.js';
// Rotate two dinners per table, seven first submissions and three resubmissions.
export const sceneSetCount=2*7*3;
export const isReading = s => !!s?.journey?.active;
export const quickRead = s => s.journey?.pace === 'quick';
export const hasPlayed = (s,kind) => !!s.journey?.pages.some(p => p.kind === kind);
export { lastPage, lastDecision, lastSpan } from './journey-pages.js';
export const kinds = [
  ...petKinds,'campus',
  'proof','lastYear','audit','hearing','negotiate','pushback','interval',
  'circle','payday','sighting','mixer','podium','floor','byline','figure',
  'together','confide','reachOut','setback','paperwork','lease','flatmate',
  'committee','retention','ride','groceries','neighbor','defenseTalk','prelimPrep','proposalTalk','sideStory',
  'patentDisclosure','patentExplain','patentUse','patentClaims','patentAction','patentDecision',
  'pdProject','pdSign',
  'target','zoom','visit','shortlist','searchPlan','labList','companyList','labCall','companyCall','startDate',
  'motivation','temper','cv','filing','route','interviewPrep','interview','letters','offer','again','friday','event','night','buddy','review','paper',
  'revise','exam','policy','meeting','crisis','visa','trip','caught','job','after','resume','submit',
  'gift','request','defense','approval','deposit','activity','end','statement','writer','reuse',
  'petition','course','classwork','term','interrupt','fund','gap','joint','labLoop',
  'illness','sickDay','nextPaper','againPlease','key',
  'direction','portfolio','internSearch','practice','internOffer','summerTalk','package',
  'region','referral','clock','refusal','letterHome','alumni',
  'otherLife','nextLife',
  'boarding','holiday','returning','roots','deadline','correction',
  'evaluation','minutes','signature','fileCheck','eve','corridor','photoExit','sunday',
  'absence','timezone','rupture','mediation','departure','successor',
];
const code = v => typeof v === 'string' && v.length <= 160;
const natural = x => Number.isSafeInteger(x) && x >= 0;
const index = (x,s) => natural(x) && x <= s.history.length;
const validPage = (s,p,i) => p && kinds.includes(p.kind) && code(p.key) && code(p.choice)
  && natural(p.month) && p.month <= s.month && ['prep','application','interviews','admissions','playing','epilogue'].includes(p.phase)
  && (p.schoolPlan===undefined || s.journey.objectives && p.kind==='route' && validSchoolPlan(p.schoolPlan))
  && (p.dreamResult===undefined || p.kind==='letters' && ['admitted','waitlisted','rejected'].includes(p.dreamResult))
  && (p.venues===undefined || p.kind==='submit' && s.journey.objectives && Array.isArray(p.venues) &&
      p.venues.length<=Object.keys(venueById).length && new Set(p.venues).size===p.venues.length &&
      p.venues.includes(p.choice) && p.venues.every(id=>code(id) && Object.hasOwn(venueById,id)))
  && (p.april===undefined || typeof p.april==='boolean')
  && (p.rng===undefined || (natural(p.rng) && p.rng<=0xffffffff))
  && (p.cinema===undefined || p.cinema===true)
  && (p.mode===undefined || (natural(p.mode) && p.mode<=15))
  && (p.replyEdits===undefined || p.kind==='review' && [1,2].includes(p.replyEdits))
  && validSpecial(s,p,i)
  && validPitchPage(s,p)
  && (p.slide===undefined || validSlide(s,p.slide,p))
  && (p.paperWork===undefined || p.paperWork===true && s.journey.objectives && p.phase==='playing')
  && (p.handMail===undefined || p.handMail===true)
  && (p.handsOn===undefined || typeof p.handsOn==='boolean')
  && (p.delegated===undefined || p.delegated===true && ['statement','writer','filing','interviewPrep','interview','reuse'].includes(p.kind))
  && validInterviewReference(p)
  && (p.round===undefined && p.question===undefined ? p.kind!=='interviewPrep' && !(p.kind==='interview' && p.choice==='timeout') :
      s.journey.objectives && p.phase==='interviews' && [1,2].includes(p.round) && p.ref && natural(p.value) &&
      (p.kind==='interviewPrep'?p.question===0 && p.choice!=='timeout':
      p.kind==='interview' && [1,2,3].includes(p.question) && (p.round!==2 || p.question<=2)))
  && (p.decisions===undefined || (Array.isArray(p.decisions) && p.decisions.length>0 &&
      p.decisions.length<=(p.accepted||0)+(p.rejected||0) &&
      p.decisions.every(d=>d && code(d.id) && natural(d.attempt) && d.attempt>0 &&
        s.projects.find(q=>q.id===d.id)?.submissionHistory?.[d.attempt-1])))
  && (p.impact===undefined || p.phase==='playing' && validImpact(p.impact))
  && (p.answers===undefined || p.kind==='exam' && p.phase==='playing' && validAnswers(p.key,p.choice,p.answers))
  && (p.hard===undefined || p.answers!==undefined && p.key!=='prelim' && typeof p.hard==='boolean')
  && typeof p.again === 'boolean' && index(p.start,s) && index(p.direct,s) && index(p.end,s)
  && p.start <= p.direct && p.direct <= p.end && natural(p.auto)
  && [p.accepted,p.rejected,p.papers,p.target,p.meet,p.cancelled,p.sent,p.drafts,p.week,p.elapsed].every(v=>v===undefined || natural(v))
  && (p.week==null || p.week<=4) && (p.elapsed==null || p.elapsed<=4*totalMonths(s))
  && (p.nextExam===undefined || natural(p.nextExam) && p.nextExam>=p.month && p.nextExam<totalMonths(s)+8)
  && (p.batch===undefined || p.kind==='paper' && Array.isArray(p.batch) && p.batch.length<s.projects.length &&
    p.batch.every(x=>x && code(x.id) && natural(x.attempt) && x.attempt>0 &&
      s.projects.find(q=>q.id===x.id)?.submissionHistory?.[x.attempt-1]))
  && (p.grade===undefined || Number.isFinite(p.grade) && p.grade>=0 && p.grade<=4)
  && (p.paid===undefined || Number.isFinite(p.paid))
  && (p.result===undefined || code(p.result))
  && [p.note,p.aside].every(i=>i===undefined || (index(i,s) && i<s.history.length))
  && (p.before===undefined || (p.before && ['hope','health','advisor','money','visibility'].every(k=>Number.isFinite(p.before[k]))))
  && (p.valueAdded===undefined || p.kind==='pdProject' && natural(p.valueAdded) && p.valueAdded<=3)
  && (p.ref === undefined || code(p.ref)) && (p.value===undefined || Number.isFinite(p.value));
export function validJourney(s) {
  const j=s.journey;
  return j === undefined || !!(s.story && j && typeof j.active==='boolean' && ['story','quick'].includes(j.pace)
    && ['balanced','people','work'].includes(j.rhythm) && ['learn','meet'].includes(j.conference)
    && Number.isInteger(j.lastExtra) && j.lastExtra>=-12 && j.lastExtra<=s.month
    && (j.trips===undefined || (Array.isArray(j.trips) && j.trips.length<=128 &&
      j.trips.every(v=>v && natural(v.month) && v.month<=s.month && code(v.cityId) && code(v.venue)
        && [v.conn,v.cites,v.paid].every(n=>n===undefined || natural(n))
        && (v.grade===undefined || ['great','good','ok','rough','none'].includes(v.grade)))))
    && (j.returning==null || (natural(j.returning.month) && j.returning.month<=s.month &&
      ['home','conference'].includes(j.returning.from) && natural(j.returning.weeks)))
    && (j.vote===undefined || ['prelim','proposal'].includes(j.vote) && s.stage==='milestone' && s.milestoneKind===j.vote)
    && (j.vitalsFrom===undefined || j.objectives && natural(j.vitalsFrom) && Array.isArray(j.pages) && j.vitalsFrom<=j.pages.length)
    && (j.patentEdition===undefined || j.objectives && j.patentEdition===1)
    && (j.sceneSet===undefined || j.objectives && Number.isInteger(j.sceneSet) && j.sceneSet>=0 && j.sceneSet<sceneSetCount)
    && (j.searchFrom===undefined || j.objectives && natural(j.searchFrom) && j.searchFrom<=j.pages?.length)
    && (j.interactiveFrom===undefined || (natural(j.interactiveFrom) && j.interactiveFrom<=j.pages?.length))
    && (j.entryFrom===undefined || natural(j.entryFrom) && j.entryFrom<=j.pages?.length)
    && j.historicTravel===undefined && j.reconstructing===undefined
    && (j.dives===undefined || natural(j.dives) && j.dives<=3 && s.phase==='prep' &&
      Array.isArray(j.pages) && j.pages.every(p=>p?.kind==='gift'))
    && (j.replayable===undefined || typeof j.replayable==='boolean')
    && (j.starterStamps===undefined || j.highlights && natural(j.starterStamps) && j.starterStamps<=stampIds.length)
    && (j.highlights===undefined || typeof j.highlights==='boolean')
    && (j.objectives===undefined || j.objectives===true)
    && (j.extraYear===undefined || j.objectives && j.extraYear===true)
    && (j.interviewEdition===undefined || j.objectives && [0,1].includes(j.interviewEdition))
    && (s.flags.withheldBy===undefined || code(s.flags.withheldBy))
    && (s.flags.independentChair===undefined || code(s.flags.independentChair))
    && Array.isArray(j.pages) && j.pages.length<=512 && j.pages.every((p,i)=>validPage(s,p,i)) &&
       validEdits(s) && validTalks(s) && validLastYear(s) && validScope(s) && (j.slide===undefined || validSlide(s,j.slide)) && validQuickActions(s) && validSideStories(s) && validPhone(s) && validTable(s) && validTemper(s) && validClasses(s)
    && (j.prior===undefined || (j.prior && natural(j.prior.at) && j.prior.at===j.pages.length && code(j.prior.choice))));
}
