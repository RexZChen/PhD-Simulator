import { withState, finishState } from './state-choices.js';
import { proofScene, editProof, followSubmission } from './proofs.js';
import { lastYearScene,playLastYear } from './last-year.js';
// The same applicant, simulation, inbox and transcript as the desktop. This
// controller advances between decisions. Nothing runs on a timer or on render.
import { isReading, quickRead, hasPlayed, lastPage, sceneSetCount } from '../data/journey.js';
import { defenseTalkScene, playDefenseTalk } from './defense-talk.js';
import { tableScene, playTable } from './roots.js';
import { sideStoryScene, playSideStory } from './side-stories.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';
import { caseFor, validSlide } from '../data/thesis-story.js';
import { effects } from './state.js';
import { classScene,playClass } from './course-load.js';
import { prelimScene,playPrelim } from './prelim.js';
import { proposalScene,playProposal } from './proposal.js';
import { dreamSchool, validSchoolPlan } from '../data/school-list.js';
import { quizSteps } from '../data/temperament.js';
import { fileSteps } from './applicant.js';
import { openQuestion } from '../data/defense-talk.js';
import { revealedPapers } from '../data/album.js';
import { validAnswers } from '../data/oral.js';
import { introducePhone } from '../data/phone.js';
import { petKinds } from '../data/pets.js';
import { petScene, careForPet } from './pets.js';
import { personalKinds,personalScene,playPersonal } from './personal.js';
import { setbackScene,playSetback } from './setbacks.js';
import { paperworkScene,playPaperwork } from './paperwork.js';
import { flatmateScene,playFlatmate } from './flatmates.js';
import { committeeScene,playCommittee } from './committee.js';
import { patentKinds,patentScene,playPatent } from './patent-story.js';
import { postdocKinds,postdocScene,playPostdoc } from './postdoc-career.js';
import { searchKinds,searchScene,playSearch } from './search-season.js';
import { facultyKinds,playFaculty,facultyResult,nextRound } from './faculty.js';
import { careerPath,disputedOffer } from '../data/placements.js';
import { retentionScene,playRetention } from './retention.js';
import { blockKinds,blockScene,playBlock } from './block.js';
import { readings, requirement, transcript, examConcerns, newCohort } from '../data/degree.js';
import { labLoop, startManuscript } from './lab-loop.js';
import { validPitch } from '../data/topic-cards.js';
import { submissions, draftsSent } from '../data/manuscripts.js';
import { rollRoutines } from './routines.js';
import { interruptedTask, invitationTime } from '../data/agenda.js';
import { fileCheck, prepareRoom, returnToRoom, firstSunday, playRite, riteKinds, hardQuestion } from './rites.js';
import { promiseScene, signatureScene, playPromise, promiseKinds } from './promises.js';
import { successionScene, successionKinds, playSuccession } from './succession.js';
import { admissionScene, playAdmission, recordLetters } from './admissions.js';
import { recordDeadlineMeeting } from './deadline-meeting.js';
import { agency } from '../data/intervention.js';
import { auditScene, hearingScene, playIntervention, intervalScene, heldReview } from './intervention.js';
import { paperCutoff } from '../data/submission-window.js';
import { negotiationScene, recordNegotiation } from './negotiation.js';
import { fieldwork, liveKinds, followUp, playFieldwork } from './hallway.js';
import { supportScene, playSupport } from './support.js';
import { submissionScene,playDeadline,submitWorkshop } from './deadlines.js';
import { termScene, requirementScene, playTerm, panelDue, resolvePanel } from './terms.js';
import { callback, callbackKinds, answerAdvisor } from './callbacks.js';
import { careerScene,applicationScene,careerKinds,placementDue,placementResult,playCareer,graduateScene } from './careers.js';
import { alternatives, nextLife, chooseLife } from './elsewhere.js';
import { bookingReady,tripCity } from './trip.js';
import { canExpedite,visaNeed } from '../data/entry.js';
import { travelScene, travelChoice, crossing } from './travel.js';
import { fridays, sealedPaper, paperLetters } from '../data/story.js';
import { crises, crisisMoves } from '../data/crisis.js';
import { pushbacks } from '../data/minigames.js';
import { requestById } from '../data/requests.js';
import { schools } from '../data/catalog.js';
import { interviewQuestions } from '../data/threads.js';
import { caughtScenes } from '../data/conference.js';
import { enterStory, applyStoryDraft, storyBeat, storyPlans, routineAction, pendingInterview, remainingFiles, openVenues, fridayNote } from './story.js';
import { cycleComplete, unopenedDecisions, interviewStep } from './apply.js';
import { choiceUnavailable, templateById } from './events.js';
import { currentBeat } from './epilogue.js';
import { summonsMoveList } from './summons.js';
import { milestonePing } from './buddy-pings.js';
import { buddy, buddyTopic, lastBuddy, outingFor } from './buddy.js';
import { t } from '../i18n/index.js';

const story = (id,value) => ({type:'STORY',id,value});
const act = (type,id) => ({type,id});
const option = (id,action,detail) => ({id,action,detail});
const stop = (kind,options,info = null,key = kind) => ({kind,key,options,info});
const onward = action => ({action});
const played = (s,key) => s.journey.pages.some(p=>p.key===key);
const blocked = () => { throw new Error(t('That action is unavailable.')); };

export function enterJourney(s,pace) {
  enterStory(s);
  const fromDesk=!s.journey?.active || !s.journey.phone;
  s.journey ??= {active:true,entryFrom:0,pace:'story',pages:[],rhythm:'balanced',lastExtra:-7,conference:'learn',
    replayable:s.phase==='prep' && !s.flags.secondCycle && !s.prep?.sopSteps.length && !s.prep?.letters.some(l=>l.asked)};
  s.journey.active=true;
  if(s.summons?.from==='advisor' && !s.summons.answered) s.summons.block??=invitationTime(s);
  if(fromDesk) introducePhone(s,true);
  if (pace) s.journey.pace=pace;
  return s;
}

// Only a fresh draw opts into the new pacing and advisor storyline. An
// existing bookmark (even a quick one) must still open at the same question.
export function newJourney(s,settings={},starterStamps=0) {
  enterJourney(s,settings.handsOn || settings.readerPace==='story'?'story':'quick');
  s.journey.highlights=true;
  s.journey.objectives=true;
  s.journey.extraYear=true;
  s.journey.interviewEdition=1;
  s.journey.patentEdition=1;
  s.journey.sceneSet=(settings.sceneSet??0)%sceneSetCount;
  // A board or same-lab offer can arrive without a region selection.
  s.journey.searchFrom=0;
  s.milestones.proposalMonth=null;
  if(starterStamps) s.journey.starterStamps=starterStamps;
  return s;
}

export function leaveJourney(s) {
  if (!s?.journey) return;
  s.journey.active=false;
  delete s.journey.slide;
  s.journey.replayable=false;
  delete s.journey.prior;
  delete s.journey.dives;
  s.story.active=false;
}

// A legacy save has no representation for a decision already in progress
// between two people. Finish it here before resuming the weekly calendar.
export function pendingTransition(s) {
  if(!isReading(s) || s.phase==='ending') return false;
  if(s.journey.live) return true;
  const page=s.journey.pages.at(-1);
  if(page?.ref==='waiting' || s.flags.remoteTerm) return true;
  if(s.stage==='trip' && s.journey.pages.some(p=>p.kind==='trip' && p.choice==='enter' &&
      p.ref===s.trip?.projectId && p.month===s.month)) return true;
  if(s.jobs.outside && !s.jobs.nextLife || page?.kind==='job' && page.choice==='elsewhere') return true;
  if(s.jobs.faculty && !['passed','offered'].includes(s.jobs.faculty.stage)) return true;
  if(s.jobs.searches?.some(a=>a.stage==='interview') ||
      s.jobs.chosen==='postdoc' && s.jobs.taken?.term && !s.jobs.postdoc) return true;
  if(s.phase==='playing' && !s.thesis && s.milestones.defenseMonth==null && disputedOffer(s)) return true;
  const {kind}=next(s);
  return searchKinds.includes(kind) || postdocKinds.includes(kind) ||
    ['hearing','departure','successor','mediation','corridor','photoExit','correction','returning'].includes(kind);
}

// Background answers are a fixed list. Decisions about work ownership,
// finances, changing labs, health and leaving the degree always come through.
const admin = {
  fee:'waiver', letter:'nudge', cs_annual_review:'file', proposal_nerves:'practice',
  cs_ten_days:'office', cs_speak_screen:'slow', missed_deadline:'own',
};
const fast = {candidacy_hangover:'plan',thesis_title:'plain',senior_now:'mentor'};
function backgroundChoice(s) {
  const e=templateById[s.event];
  const id=admin[s.event] || (quickRead(s) && fast[s.event]);
  if (id) {
    const c=e.choices.find(x=>x.id===id);
    if (c && !choiceUnavailable(s,c) && !c.ending && !c.endingOnFail && !c.minigame) return act('CHOICE',id);
  }
  const attempt = policy => routineAction({...s,story:{...s.story,fast:true,policy}});
  return (s.journey.rhythm==='people' && attempt('protect')) || attempt('highlights');
}

// An answer is remembered by question, never by its position in the call.
// Each professor still runs their own checks. The player's most recent
// explicit answer becomes the default on *subsequent* calls only.
function call(s,app,cycle) {
  const {step,qs}=app.interview;
  const q=interviewStep(app);
  const reply=id=>({type:'INTERVIEW',schoolId:app.schoolId,id});
  if(app.interview.story) {
    const options=q.options.map(o=>option(o.id,reply(o.id),o));
    return stop(q.prep?'interviewPrep':'interview',options,{app,q},q.id);
  }
  const prior=new Map(s.journey.pages.filter(p=>p.kind==='interview' &&
    (p.ref!==app.schoolId || p.again!==!!cycle)).map(p=>[p.key,p.choice]));
  const key=`reuse${cycle}-${app.schoolId}`;
  const mode=s.journey.pages.find(p=>p.key===key)?.choice;
  if (!mode && !step && prior.size) {
    const repeated=(qs || interviewQuestions.map(x=>x.id)).flatMap(id=>{
      const question=interviewQuestions.find(x=>x.id===id);
      const answer=question?.options.find(o=>o.id===prior.get(id));
      return answer?[{question,answer}]:[];
    });
    if (repeated.length) return stop('reuse',['same','manual'].map(id=>option(id,null)),{app,repeated},key);
  }
  const previous=prior.get(q.id);
  if(mode==='same' && q.options.some(o=>o.id===previous)) return onward(reply(previous));
  return stop('interview',q.options.map(o=>option(o.id,reply(o.id),o)),{app,q,previous},q.id);
}

// An applicant can do the statement and references in either order on
// the desktop. The fee notice belongs on whichever decision files the forms.
export function preparationSteps(s) {
  const steps=[];
  const cycle=Number(!!s.flags.secondCycle);
  if (s.deskNote && !s.deskNote.kept && !hasPlayed(s,'gift'))
    steps.push(stop('gift',[option('keep',{type:'KEEP_NOTE'}),option('leave',null)],s.deskNote));
  if(objectiveRun(s)) return [...steps,...quizSteps(s),...fileSteps(s)];
  if (!played(s,'route'+cycle))
    steps.push(stop('route',['topic','rent'].map(id=>option(id,null)),null,'route'+cycle));
  if (!cycle && !hasPlayed(s,'statement') && !s.prep.sopSteps.length)
    steps.push(stop('statement',['specific','friend','reread'].map(id=>option(id,null))));
  if (!cycle && !hasPlayed(s,'writer') && !s.prep.letters.some(l=>l.asked)) {
    const writers=[0,3,5].map(i=>s.prep.letters[i]).filter(Boolean);
    if (writers.length) steps.push(stop('writer',writers.map(l=>option(l.id,null,l))));
  }
  return steps;
}

function applications(s) {
  const cycle=Number(!!s.flags.secondCycle);
  if (s.phase==='prep') {
    const [step]=preparationSteps(s);
    if (step) return step;
    const route=s.journey.pages.find(p=>p.key==='route'+cycle);
    return onward(story('prepare',route.choice));
  }
  if (s.phase==='application') {
    if (remainingFiles(s).length) return onward(story('file'));
    if (!s.applications.length) return stop('resume',[],{desktop:true});
    return onward({type:'ADMISSIONS'});
  }
  if (s.phase==='interviews') {
    const app=pendingInterview(s);
    if (!app) return onward({type:'DECISIONS'});
    return call(s,app,cycle);
  }
  const sealed=unopenedDecisions(s);
  if (sealed.length) {
    const options=[option('all',story('read-rest'))];
    if (sealed.length>1) options.push(option('one',act('OPEN_DECISION',sealed[0].schoolId)));
    return stop('letters',options,sealed);
  }
  const notice=admissionScene(s);
  if (notice) return notice;
  if (cycleComplete(s)) return stop('again',[option('next',{type:'CLOSE_CYCLE'})]);
  const pending=s.applications.some(a=>a.waitlisted && !a.resolved);
  const offers=s.applications.filter(a=>s.offers.includes(a.schoolId)).map(a=>{
    const sc=schools.find(x=>x.id===a.schoolId);
    const advisor=s.advisors.find(x=>x.id===a.poiId);
    return option(sc.id,act('ENROLL',advisor.id),{advisor,sc,app:a});
  });
  const dream=dreamSchool(s);
  const score = o => (dream===o.id?10000:0)+(s.story.route==='rent'?o.detail.sc.stipend-o.detail.sc.rent:
    100*Number(o.detail.advisor.topic===s.player.profile.topic)+o.detail.sc.prestige);
  offers.sort((a,b)=>score(b)-score(a));
  if (pending) offers.push(option('wait',{type:'WAIT_APRIL'}));
  return stop('offer',offers);
}

function research(s,b) {
  const {id,project:p}=b;
  const quick=quickRead(s);
  if (p && p.id!==s.activeProjectId) return onward(act('SELECT_PROJECT',p.id));
  switch (id) {
    case 'friday': {
      const i=s.story.choices.length;
      return stop('friday',fridays[i].options.map((o,n)=>option(String(n),story('friday',n),o)),b.friday,'friday'+i);
    }
    case 'request': {
      const r=b.request;
      const ask=negotiationScene(s,r);
      if(ask) return ask;
      const cost=requestById[r.templateId].cost.energy || 0;
      const enough=s.player.stats.energy>=cost;
      if (r.templateId==='letter_draft') {
        const prior=s.journey.pages.findLast(p=>p.kind==='request');
        if(prior && (quick || s.month-prior.month<6) && (prior.choice==='no' || prior.choice==='do' && enough))
          return onward(act(prior.choice==='do'?'REQUEST_DO':'REQUEST_DECLINE',r.id));
        const choices=[];
        if (enough) choices.push(option('do',act('REQUEST_DO',r.id)));
        if (!r.pushed) choices.push(option('push',act('REQUEST_PUSH',r.id)));
        choices.push(option('no',act('REQUEST_DECLINE',r.id)));
        return stop('request',choices,r);
      }
      const reserve=s.journey.rhythm==='people'?30:12;
      if (s.player.stats.energy>=cost+reserve || (r.pushed && enough)) return onward(act('REQUEST_DO',r.id));
      return onward(act(r.pushed?'REQUEST_DECLINE':'REQUEST_PUSH',r.id));
    }
    case 'start-project': return labLoop(s) || onward({type:'START_PROJECT'});
    case 'schedule-defense': return signatureScene(s) || onward({type:'SCHEDULE_DEFENSE'});
    case 'send-advisor': return proofScene(s,p) || onward({type:'SEND_ADVISOR'});
    case 'submit-now': {
      const proof=proofScene(s,p);
      if(proof) return proof;
      const venues=openVenues(s,p);
      // Offer the first choice and new venues. A repeat round at the same
      // set of venues can be filed in the background. Deadlines still win.
      const offered=v=>s.journey.pages.some(page=>page.venues?.includes(v.id));
      const novel=quick && s.journey.highlights && venues.some(v=>v.id==='longread' ||
        !offered(v) && !s.projects.some(x=>!x.prior && x.submissionHistory?.some(a=>a.venueId===v.id)));
      return submissionScene(s,p,venues,quick && !novel || (!newCohort(s) && hasPlayed(s,'submit')) || venues.length===1);
    }
    case 'rebut':
    case 'recycle': {
      const revision=id==='recycle';
      const kind=revision?'revise':'review';
      const note=fridayNote(s,p);
      const extras=[];
      if (note && s.player.stats.energy>=note.cost) extras.push(option('note',story('use-note',p.id),note));
      const first=revision?act('RECYCLE','revise'):act('REBUT','careful');
      const gate=agency(s) && paperCutoff(s);
      const critical=gate && gate.date>=s.month && gate.date-s.month<=5 && (revision || p.timeline?.decision<=gate.date);
      const live=heldReview(s,p.id,p.submissionHistory.length) || followSubmission(s,p.id,p.submissionHistory.length,kind);
      const personal=agency(s) && !quick && (s.journey.pages.at(-1)?.handsOn ||
        (!revision && s.journey.pages.filter(x=>x.kind==='review').length<2));
      if (!extras.length && !critical && !live && !personal &&
        (quick || (hasPlayed(s,kind) && (!revision || !newCohort(s))))) return onward(first);
      return stop(kind,[...extras,option(first.id,first),
        revision?option('reframe',act('RECYCLE','reframe')):option('experiments',act('REBUT','experiments')),
        ...(revision?[option('abandon',act('RECYCLE','abandon'))]:
          agency(s)?[option('weakest',act('REBUT','weakest'))]:[])],p);
    }
    case 'references': return onward(story('job-search','ask'));
    case 'postings': return onward(story('job-search','standard'));
    case 'revise': return onward(act('REVISE',b.item.id));
    case 'deposit':
      if (!quick && !hasPlayed(s,'deposit')) return stop('deposit',[option('deposit',{type:'DEPOSIT'})]);
      return onward({type:'DEPOSIT'});
    default: return onward({type:id.replaceAll('-','_').toUpperCase()});
  }
}

function invitation(s,allowBuddy) {
  const who=buddy(s);
  if (!who) return;
  const last=lastBuddy(s);
  if (last?.month===s.month) {
    const a=outingFor(last);
    if (!a || last.buddy.answer || last.senderId!==who.id) return;
    const {energy,money}=s.player.stats;
    const enough=energy>=-(a.effects.energy || 0) && money>=-(a.effects.money || 0);
    const choices=(enough?['yes','later']:['later']).map(answer=>option(answer,{type:'BUDDY_REPLY',id:who.id,answer}));
    return stop('buddy',choices,{last,who,a},'buddy'+s.month);
  }
  if (!allowBuddy || quickRead(s)) return;
  // A classmate writes back to the first lunch and to the first rejection.
  // The model has its own RNG. Suspense and examination odds do not use it.
  const topic=buddyTopic(s);
  if (['stayed','missed'].includes(topic) || (topic==='rejected' && s.counts.rejected===1 &&
    !s.chatMessages.some(m=>m.buddy?.topic===topic)))
    return onward({type:'BUDDY',id:who.id,topic});
}

function playing(s,allowBuddy) {
  const late=lastYearScene(s) || (s.stage==='report' && defenseTalkScene(s));
  if(late) return late;
  if(s.stage==='milestone') {
    const prep=prelimScene(s);
    if(prep) return prep;
  }
  const review=hearingScene(s);
  if(review) return review;
  switch(s.stage) {
    case 'report': return onward({type:'DISMISS_REPORT'});
    case 'summons':
      if ((s.summons.from==='advisor' && interruptedTask(s)) ||
         (s.summons.hard && !quickRead(s) && !hasPlayed(s,'meeting')))
        return stop('meeting',summonsMoveList().map(c=>option(c.id,act('SUMMONS',c.id),c)),s.summons,s.summons.id);
      return onward(act('SUMMONS','late'));
    case 'crisis':
      return stop('crisis',Object.values(crisisMoves).map(c=>option(c.id,act('CRISIS',c.id),c)),
        crises[s.crisis.id],s.crisis.id);
    case 'milestone': {
      const gap=requirementScene(s) || prepareRoom(s);
      if(gap) return gap;
      const approaches=['balanced','honest','bold'];
      if (s.milestoneKind!=='defense' && s.coursework>=55) approaches.push('master');
      const wait=s.milestoneKind==='defense' && !quickRead(s);
      return stop('exam',approaches.map(id=>option(id,wait?null:story('exam',id))),null,s.milestoneKind);
    }
    case 'commencement': {
      if(!hasPlayed(s,'job') && s.journey.searchFrom!=null) {
        // A deposit can preempt the last planning week. Finish the actual
        // applications before asking the graduate to sign a contract.
        if(nextRound(s)) return onward({type:'FACULTY'});
        const remaining=searchScene(s,true) || applicationScene(s,true);
        if(remaining) return remaining;
        if(s.jobs.track==='teaching_faculty' && !s.jobs.regional && hasPlayed(s,'region'))
          return onward({type:'PLACEMENT'});
      }
      const actual=s.jobs.market.filter(o=>o.kind!=='unplaced');
      if (!actual.length || hasPlayed(s,'job') && s.journey.pages.at(-1)?.choice==='elsewhere') return alternatives(s);
      return stop('job',[...actual.map(o=>{
        const id=o.employerId||o.kind;
        return option(id,act('TAKE_OFFER',id),o);
      }),option('elsewhere',null)]);
    }
    case 'epilogue': {
      const b=currentBeat(s);
      const personal=firstSunday(s,b) || postdocScene(s,b) || graduateScene(s,b) || nextLife(s,b);
      if(personal) return personal;
      return stop('after',b.choices.map(c=>option(c.id,act('EPILOGUE',c.id),c)),b,b.id);
    }
    case 'trip': {
      if(bookingReady(s)) return stop('boarding',['fly','video'].map(id=>option(id,act('TRIP_VISA',id))),s.trip);
      if(s.trip.phase==='visa') {
        const need=visaNeed(s,tripCity(s));
        const ids=s.journey?.historicTravel || canExpedite(need)?['normal','skip','rush']:['normal','skip'];
        return stop('visa',ids.map(id=>option(id,act('TRIP_VISA',id))),{...s.trip,need});
      }
      if (s.trip.caughtScene) {
        const found=caughtScenes.find(c=>c.id===s.trip.caughtScene.id);
        return stop('caught',found.choices.map(id=>option(id,act('TRIP_CAUGHT',id))),found);
      }
      const onsite=fieldwork(s);
      if(onsite) return onsite;
      if (hasPlayed(s,'trip') || quickRead(s)) return onward(story('conference',s.journey.conference));
      return stop('trip',['learn','meet'].map(id=>option(id,story('conference',id))),s.trip);
    }
    case 'minigame':
      if (s.minigame==='lecture') return onward({type:'LECTURE',worked:0,attention:0,caught:0});
      if (s.minigame==='viva') return onward({type:'VIVA',tally:null});
      break;
    case 'plan': {
      if (panelDue(s)) return onward({type:'PANEL'});
      const follow=callback(s);
      if (follow) return follow;
      const travel=travelScene(s);
      if(travel) return travel;
      const dm=invitation(s,allowBuddy);
      if (dm) return dm;
      const change=successionScene(s);
      if(change) return change;
      const b=storyBeat(s);
      // Warn before sending a ready paper, never between committing a
      // venue and resolving its holiday clash.
      const last=s.journey.pages.at(-1);
      if(!['rebut','friday','deposit','recycle'].includes(b?.id) &&
        !(last?.kind==='submit' && last.result==='waiting')) {
        const check=prelimScene(s) || proposalScene(s) || defenseTalkScene(s) || auditScene(s);
        if(check) return check;
      }
      if(nextRound(s) && b?.id!=='references') return onward({type:'FACULTY'});
      if (!['rebut','deposit','revise','friday','submit-now'].includes(b?.id)) {
        const scheduled=fileCheck(s) || classScene(s) || termScene(s) || committeeScene(s) || promiseScene(s) ||
          retentionScene(s) || careerScene(s) || patentScene(s) || tableScene(s) || sideStoryScene(s) || petScene(s) || personalScene(s) ||
          flatmateScene(s) || blockScene(s) || setbackScene(s) || paperworkScene(s) || followUp(s) || supportScene(s);
        if(scheduled) return scheduled;
      }
      if(placementDue(s) && b?.id!=='references') return onward({type:'PLACEMENT'});
      if (b) return research(s,b);
      const opts=storyPlans(s);
      const rest=s.player.stats.energy<(s.journey.rhythm==='people'?44:31) && opts.find(f=>['rest','sleep'].includes(f.id));
      const goal=requirement(s);
      const catchup=goal.kind==='prelim' && s.coursework<goal.need &&
        opts.find(x=>x.id==='coursework' || x.id==='reading');
      const next=rest || catchup || opts[0];
      if (next) return intervalScene(s,opts,next) || onward(story('focus',next.id));
    }
  }
  return stop('resume',[],{desktop:true});
}

function next(s,allowBuddy=true) {
  if(s.journey?.live) return stop('campus',[option('go',{type:'CAMPUS_END'})],s.journey.live,'campus-'+s.focus);
  if (s.phase==='ending') return stop('end',[],s.ending);
  if(s.flags.remoteTerm && !s.leaveWeeks) return onward(act('CROSSING','campus'));
  const photo=returnToRoom(s);
  if(photo) return photo;
  if (sealedPaper(s)) {
    const read=story('read-paper');
    const held=s.story.mail.letters.some(({id,attempt})=>heldReview(s,id,attempt) || followSubmission(s,id,attempt,'paper'));
    if (!held && !lastPage(s)?.handMail && ((!newCohort(s) && hasPlayed(s,'paper')) ||
      quickRead(s) && (!s.journey.highlights || hasPlayed(s,'paper')))) return onward(read);
    return stop('paper',[option('open',read)],paperLetters(s));
  }
  const response=negotiationScene(s);
  if(response) return response;
  if (s.stage==='pushback') {
    const reply=pushbacks.find(x=>x.id===s.pushback.id).options[0];
    return onward(act('PUSHBACK',reply.id));
  }
  if (s.event) {
    const auto=backgroundChoice(s);
    if (auto) return onward(auto);
    const e=templateById[s.event];
    const options=e.choices.filter(c=>!choiceUnavailable(s,c)).map(c=>option(c.id,act('CHOICE',c.id),c));
    if(e.id==='conflict' && s.journey.objectives && s.seen.conflict)
      options.sort((a,b)=>Number(b.id==='pact')-Number(a.id==='pact'));
    if(s.event.startsWith('job_market')) {
      const preferred=careerPath(s)==='industry'?['industry','engineering']:['faculty','teaching','postdoc'];
      options.sort((a,b)=>Number(preferred.includes(b.id))-Number(preferred.includes(a.id)));
    }
    if(s.event==='job_market') {
      const blank=option('blank',act('CHOICE','later'),{});
      if(s.journey.searchFrom==null && careerPath(s)==='open') options.unshift(blank);
      else options.push(blank);
    }
    // Keep an exit visible, but never make it the default if the player
    // could continue. Some recruiters lead with quitting the degree.
    const risk=o=>o.detail.ending?2:o.detail.endingOnFail?1:0;
    options.sort((a,b)=>risk(a)-risk(b));
    return stop('event',options,e,e.id);
  }
  if (['prep','application','interviews','admissions'].includes(s.phase)) return applications(s);
  return playing(s,allowBuddy);
}

// A bookmark loaded from the desktop may be in the middle of ordinary work.
// Opening it, changing language or looking at a previous page never plays it.
export function journeyMoment(s) {
  if (!isReading(s)) return blocked();
  const result=next(s);
  const scene=result.action ? stop('resume',[option('go',null)]) : result;
  return withState(s,{...scene,token:[s.seed,s.journey.pages.length,scene.kind,scene.key].join('.')});
}

const invisible=(s,key)=>sealedPaper(s)?paperLetters(s)
  .filter(({file})=>file.outcome.endsWith('Reject')===(key==='rejected')).length:0;
const visible=(s,key)=>s.counts[key]-invisible(s,key);

function bookmark(s,scene,choice) {
  const {kind,key,info}=scene;
  const page={kind,key,choice:choice.id,month:s.month,phase:s.phase,again:!!s.flags.secondCycle,start:s.history.length};
  if(s.phase==='admissions' && s.april) page.april=true;
  if(s.phase==='playing') {
    page.before=sealedPaper(s) && s.journey.pages.at(-1)?.before || readings(s);
    if(newCohort(s)) {
      page.papers=visible(s,'accepted');
      if(!openQuestion(s)) page.target=requirement(s,'defense').need;
      page.week=s.week;
    }
  }
  if (kind==='paper') {
    page.ref=info[0].project.id;
    page.value=info[0].attempt;
    if(info.length>1) page.batch=info.slice(1).map(({project,attempt})=>({id:project.id,attempt}));
  } else if (['review','revise','submit'].includes(kind)) {
    page.ref=info.id;
    page.value=info.submissionHistory.length+Number(kind==='submit');
    if(kind==='submit' && objectiveRun(s)) page.venues=scene.options.map(o=>o.id);
  }
  else if (kind==='reuse') {
    page.ref=info.app.schoolId;
    page.value=info.repeated.length;
  }
  else if (kind==='interview' || kind==='interviewPrep') {
    page.ref=info.app.schoolId;
    page.value=info.app.interview.step;
    if(info.app.interview.story) {
      page.round=info.q.round;
      page.question=info.q.number;
    }
  } else if (kind==='letters') page.ref=info[0].schoolId;
  else if (kind==='offer' && choice.id!=='wait') page.ref=choice.detail.advisor.id;
  else if (kind==='buddy') page.ref=info.last.id;
  else if (kind==='request') page.ref=info.id;
  else if (kind==='exam') {
    page.value=s.milestones[key+'Attempts']+1;
    if(key==='prelim') {
      page.grade=transcript(s).gpa;
      const f=objectiveRun(s) && prelimRecord(s);
      page.result=[...examConcerns(s),...(f?[f.status,f.mood]:[])].join(',');
    }
  } else if (kind==='photoExit') page.month=info.month;
  else if (['after','letterHome','alumni','nextLife','sunday'].includes(kind)) page.value=info.when;
  return page;
}

// At the defense only opening the door commits the vote, including after
// a reload. The same exam page carries the approach and the optional Q&A.
const sitExam=(s,page)=>applyStoryDraft(s,{...story('exam',page.choice),answers:page.answers});

// The caller owns the old state until the entire jump succeeds. Each yield is
// an opportunity for the browser to paint, never a partial save or a timer.
function advance(s,action,page,scene,cinema=false) {
  if(cinema && (action.type==='SUMMONS' || action.type==='STORY' && action.id==='focus'))
    action={...action,cinema:true};
  if(action.type==='WORKSHOP') return submitWorkshop(s,action);
  if(page?.kind==='hearing' || page?.kind==='audit') {
    playIntervention(s,page,scene);
    return s;
  }
  if(page?.kind==='exam') return sitExam(s,page);
  if (action.type==='PAGE') {
    if(page.kind==='trip' || liveKinds.includes(page.kind)) return playFieldwork(s,page,scene);
    if(page.kind==='proof') { editProof(s,page); return s; }
    if(page.kind==='labLoop') {
      const {info}=labLoop(s,true);
      const draft=applyStoryDraft(s,{type:'START_PROJECT',pitch:page.pitch,fromPaper:page.fromPaper});
      startManuscript(draft,page,info,scene.originalRef);
      return draft;
    }
    if(page.kind==='lastYear') { playLastYear(s,page,scene); return s; }
    if(page.kind==='defenseTalk') { playDefenseTalk(s,page,scene); return s; }
    if(page.kind==='classwork') { playClass(s,page,scene); return s; }
    if(page.kind==='roots') { playTable(s,page); return s; }
    if(page.kind==='sideStory') { playSideStory(s,page,scene); return s; }
    if(page.kind==='prelimPrep') { playPrelim(s,page,scene); return s; }
    if(page.kind==='proposalTalk') { playProposal(s,page,scene); return s; }
    if (['deadline','submit'].includes(page.kind)) return playDeadline(s,page);
    if(riteKinds.includes(page.kind)) {
      playRite(s,page);
      if(page.kind==='corridor') return sitExam(s,s.journey.pages.at(-1));
    }
    else if(petKinds.includes(page.kind)) careForPet(s,page);
    else if(personalKinds.includes(page.kind)) playPersonal(s,page);
    else if(page.kind==='setback') playSetback(s,page);
    else if(page.kind==='circle' || page.kind==='payday') playSupport(s,page,scene);
    else if(page.kind==='paperwork') playPaperwork(s,page);
    else if(page.kind==='lease' || page.kind==='flatmate') playFlatmate(s,page);
    else if(page.kind==='committee') playCommittee(s,page);
    else if(patentKinds.includes(page.kind)) playPatent(s,page,scene);
    else if(postdocKinds.includes(page.kind)) playPostdoc(s,page,scene);
    else if(searchKinds.includes(page.kind)) playSearch(s,page,scene);
    else if(facultyKinds.includes(page.kind)) playFaculty(s,page);
    else if(page.kind==='retention') playRetention(s,page);
    else if(blockKinds.includes(page.kind)) playBlock(s,page);
    else if(successionKinds.includes(page.kind)) playSuccession(s,page);
    else if(promiseKinds.includes(page.kind)) playPromise(s,page);
    else if(page.kind==='correction') playAdmission(s,page);
    else if (callbackKinds.includes(page.kind)) answerAdvisor(s,page);
    else if(careerKinds.includes(page.kind)) playCareer(s,page);
    else if(['otherLife','nextLife'].includes(page.kind)) chooseLife(s,page);
    else if(['holiday','returning'].includes(page.kind)) travelChoice(s,page);
    else playTerm(s,page);
    return s;
  }
  if (action.type==='PANEL') {
    resolvePanel(s);
    return s;
  }
  if(action.type==='PLACEMENT') {
    placementResult(s);
    return s;
  }
  if(action.type==='FACULTY') {
    facultyResult(s);
    return s;
  }
  if(action.type==='CROSSING') {
    crossing(s,action.id);
    return s;
  }
  return applyStoryDraft(s,action);
}

// A semester can pass before the next question. The receipt is for this
// choice only, before any rent, meeting or other automatic action. Never
// infer costs from a template or publish a private trait or unopened vote.
function recordImpact(before,s,p) {
  if(!agency(s) || before.phase!=='playing' || s.phase!=='playing' ||
     before.month!==s.month || sealedPaper(before) || sealedPaper(s) ||
     ['resume','exam','corridor','photoExit','paper'].includes(p.kind)) return;
  const a=readings(before),b=readings(s);
  const diff={};
  const mark=(key,u,v)=>{
    const n=Math.round(v)-Math.round(u);
    if(n && Number.isSafeInteger(n)) diff[key]=n;
  };
  for(const key of ['money','health','advisor','hope','visibility']) {
    if(key==='advisor' && before.advisor.id!==s.advisor.id) continue;
    mark(key,a[key],b[key]);
  }
  for(const key of ['coursework','readiness','career']) mark(key,before[key],s[key]);
  const old=before.projects.find(x=>x.id===s.activeProjectId);
  const file=old && s.projects.find(x=>x.id===old.id);
  // Starting over after a rejection changes the draft baseline. It isn't
  // a loss of work from this particular intervention.
  if(file && p.kind!=='revise') {
    for(const key of ['draft','progress','evidence']) mark(key,old[key],file[key]);
  }
  mark('energy',before.player.stats.energy,s.player.stats.energy);
  if(Object.keys(diff).length) p.impact=diff;
}

// A missed question is part of the transcript and can be replayed. It is
// never a fourth answer button and the preparation stage has no clock.
export function pageChoice(scene,id) {
  if(id==='timeout' && scene.kind==='interview' && scene.info?.app?.interview?.story && !scene.info.q.prep)
    return option(id,{type:'INTERVIEW',schoolId:scene.info.app.schoolId,id});
  return scene.options.find(o=>o.id===id);
}

// Pinning a slide is preparation. It never advances time or awards points.
export function pinSlide(state,turn,slide) {
  const scene=journeyMoment(state);
  if(!turn || scene.token!==turn || scene.kind!=='exam' ||
    slide!==undefined && (slide?.key!==scene.key || !validSlide(state,slide))) return blocked();
  const journey={...state.journey};
  if(slide===undefined) delete journey.slide;
  else journey.slide=structuredClone(slide);
  return {...state,journey};
}

export function* playPage(state,token,id,{pace,buddyEnabled=true,answers,handsOn=false,handMail=false,paperWork=false,replyEdits=0,schoolPlan,replaying=false,cinema=false,pitch,pitchPapers,originalRef,fromPaper,slide}={}) {
  const scene=journeyMoment(state);
  const choice=pageChoice(scene,id);
  if (token!==scene.token || !choice) return blocked();
  const page=bookmark(state,scene,choice.via?{...choice,id:choice.via}:choice);
  if(choice.via) page.special=choice.id;
  if(cinema) page.cinema=true;
  if(scene.kind==='labLoop') {
    if(pitch===undefined) {
      pitch=state.topicDesk?.signed;
      fromPaper??=state.topicDesk?.signedSource;
    }
    if(replaying && !pitch) scene.originalRef=originalRef;
  }
  if(pitch!==undefined) {
    if(scene.kind!=='labLoop' || !validPitch(pitch)) return blocked();
    page.pitch=pitch;
  }
  if(fromPaper!==undefined) {
    if(!page.pitch) return blocked();
    page.fromPaper=fromPaper;
  }
  if(replyEdits!==0) {
    if(scene.kind!=='review' || ![1,2].includes(replyEdits)) return blocked();
    page.replyEdits=replyEdits;
  }
  if(schoolPlan!==undefined) {
    if(scene.kind!=='route' || !objectiveRun(state) || !validSchoolPlan(schoolPlan)) return blocked();
    page.schoolPlan=structuredClone(schoolPlan);
  }
  if(answers!==undefined) {
    if(scene.kind!=='exam' || !validAnswers(scene.key,id,answers)) return blocked();
    page.answers=answers;
    // The advisor who asks the question may later leave the program.
    if(scene.key!=='prelim') page.hard=hardQuestion(state,scene.key);
  }
  if(scene.kind==='exam' && id!=='master' && slide===undefined) slide=state.journey.slide;
  if(slide!==undefined) {
    if(scene.kind!=='exam' || id==='master' || slide?.key!==scene.key || !validSlide(state,slide)) return blocked();
    page.slide=structuredClone(slide);
  }
  let s=structuredClone(state);
  delete s.journey.slide;
  // A full defense waits for the corridor. Count the preparation only on
  // the exam page, never a second time when the door opens.
  if(page.slide) effects(s,{readiness:caseFor(s,page.slide).readiness});
  s.story.fast=false;
  if (pace) {
    if (!['story','quick'].includes(pace)) return blocked();
    s.journey.pace=pace;
  }
  delete s.journey.prior;
  // Opt in on a real choice, never during an old replay or while reading a save.
  if(!replaying && s.journey.objectives && page.kind==='region') s.journey.searchFrom??=s.journey.pages.length;
  if(!replaying) s.journey.entryFrom??=s.journey.pages.length;
  if(agency(s)) s.journey.interactiveFrom??=s.journey.pages.length;
  delete s.journey.dives;
  // Save the preference on the turn that advances time. Opening Settings
  // or replaying an older week must never replace a question on screen.
  if(paperWork && s.journey.objectives && s.phase==='playing') page.paperWork=true;
  if((pitchPapers??(page.pitch || page.slide?.key==='proposal' || lastPage(state)?.pitchPapers)) && quickRead(s) && s.phase==='playing') page.pitchPapers=true;
  if(handMail && quickRead(s)) page.handMail=true;
  if(agency(s) && handsOn && !quickRead(s)) page.handsOn=true;
  if(s.journey.replayable) {
    // Pace before and after the tap, generated dialogue off, real fork.
    // Keep an RNG checkpoint instead of copying whole saves into the journal.
    page.mode=(quickRead(state)?1:0) | (quickRead(s)?2:0) | (buddyEnabled?0:4) | (scene.options.length>1?8:0);
    page.rng=state.rng;
  }
  if (page.key==='friday0') s.journey.rhythm=id==='0'?'people':'work';
  if (page.kind==='trip' && id!=='enter') {
    s.journey.conference=id;
    if(agency(s)) page.result=s.trip.venueId;
  }
  if (choice.action) s=advance(s,choice.action,page,scene,cinema);
  finishState(state,s,scene,page);
  recordNegotiation(state,s,page,scene);
  recordDeadlineMeeting(state,s,page);
  if(page.kind==='interval') {
    page.value=scene.info.season && !cinema?3:1;
    page.result=s.stage==='summons'?'summons':'planned';
  }
  if(page.kind==='petition' && id==='extend') page.nextExam=s.milestones[page.key+'Month'];
  if(page.kind==='event' && page.key==='thesis_decide' && newCohort(s))
    page.value=s.milestones.proposalMonth;
  if(page.kind==='event' && page.key==='job_market' && page.choice==='blank') {
    s.jobs.noSearch=true;
    s.scheduled=s.scheduled.filter(x=>x.id!=='job_market_late');
  }
  page.direct=s.history.length;
  recordImpact(state,s,page);
  if (page.kind==='exam') page.ref=!choice.action?'waiting':s.phase==='ending'?s.ending.id:s.journey.vote?'denied':s.milestones[page.key] || 'fail';
  if(page.kind==='exam' && page.key==='proposal' && page.ref==='pass' && objectiveRun(s))
    page.target=s.milestones.scope.need;
  if (page.kind==='corridor') page.ref=s.milestones.defense || 'fail';
  if(['exam','corridor'].includes(page.kind) && ['retake','revisions','conditional'].includes(page.ref)) {
    const gate=page.kind==='corridor'?'defense':page.key;
    if(!(gate==='prelim' && page.ref==='conditional')) page.nextExam=s.milestones[gate+'Month'];
  }
  if (page.kind==='letters') recordLetters(s,page,scene.info);
  s.journey.pages.push(page);
  if(!replaying && s.journey.objectives && s.phase==='playing') s.journey.vitalsFrom??=s.journey.pages.length;
  let auto=0;
  while (true) {
    const {action}=next(s,buddyEnabled);
    if (!action) break;
    if (auto>=512) return blocked();
    s=advance(s,action,undefined,undefined,cinema);
    if (++auto%6===0) yield s.month;
  }
  s.story.fast=state.story.fast;
  Object.assign(s.journey.pages.at(-1),{end:s.history.length,auto});
  if (page.phase==='prep' && s.applications.length) Object.assign(page,{value:s.applications.length,paid:state.player.stats.money-s.player.stats.money});
  const completed=s.journey.pages.at(-1);
  if (newCohort(state) && page.phase==='playing') {
    const elapsed=(s.month-state.month)*4+s.week-state.week;
    const work={elapsed,meet:s.meetingStats.held-state.meetingStats.held,
      cancelled:s.meetingStats.cancelled-state.meetingStats.cancelled,
      sent:submissions(s)-submissions(state),drafts:draftsSent(s)-draftsSent(state)};
    for (const [k,v] of Object.entries(work)) if(v>0) completed[k]=v;
  }
  for (const key of ['accepted','rejected']) {
    const delta=visible(s,key)-(newCohort(state)?visible(state,key):state.counts[key]);
    if(delta>0) completed[key]=delta;
  }
  if(s.journey.highlights && (completed.accepted || completed.rejected)) {
    const seen=revealedPapers(state);
    const opened=revealedPapers(s).filter(({project,attempt})=>
      !seen.some(d=>d.project.id===project.id && d.attempt===attempt));
    if(opened.length) completed.decisions=opened.map(({project,attempt})=>({id:project.id,attempt}));
  }
  // A report may already expose next month's calendar (week four).
  rollRoutines(s);
  introducePhone(s);
  if(buddyEnabled && !replaying) milestonePing(state,s,completed);
  return s;
}

export function choosePage(state,id,settings) {
  const run=playPage(state,journeyMoment(state).token,id,settings);
  let step;
  do step=run.next(); while(!step.done);
  return step.value;
}
