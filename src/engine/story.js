// A shorter way through the same save. Each shortcut uses the ordinary actions,
// so arriving at a desk mid-chapter never creates a second version of a decision.
import { schools } from '../data/catalog.js';
import { fridays, sealedPaper, verdicts, marginalia } from '../data/story.js';
import { routines, highlights } from '../data/story-routines.js';
import { questioners, talkSlots } from '../data/conference.js';
import { efforts, portalFor } from '../data/portals.js';
import { LETTERS_REQUIRED } from '../data/letters.js';
import { availableWriters, facultyWriters, letterCount, needsLetters, lettersReady, hasAdvisorLetter } from './letters.js';
import { listingsFor, portalOpen } from './jobsearch.js';
import { clamp, roll } from './probability.js';
import { requestById } from '../data/requests.js';
import { choiceUnavailable, templateById } from './events.js';
import { applyToDraft as dispatch } from './game.js';
import { isReading } from '../data/journey.js';
import { validAnswers } from '../data/oral.js';
import { tableChat } from './buddy.js';
import { applicationCost, emergencyLetter, interviewStep, unopenedDecisions } from './apply.js';
import { canDecideThesis, canStartThesis, focusOptions } from './time.js';
import { canStartMain, canSubmitNow, venuesForTopic } from './paper.js';
import { submissionPromise } from './deadline-meeting.js';
import { canDeposit, defensePaperGap, defenseScheduleUnavailable, degreeTransferPending } from './thesis.js';
import { activeProject, editable, effects, log, say } from './state.js';
import { t } from '../i18n/index.js';

export function enterStory(s) {
  s.story ??= { choices: [], route: null, fast: false, lastFriday: -1, from: Math.max(0, s.history.length-1) };
  s.story.active = true;
  return s;
}

// Use only what an applicant could know. The same three admissions bands
// leave room for an unlikely yes without making six long shots the default.
export function shortlist(s, route = s.story?.route || 'topic') {
  const field = s.player.profile.topic;
  const rank = schools.map((school,i) => {
    const faculty = s.advisors.filter(a => a.schoolId === school.id);
    const poi = faculty.find(a => a.topic === field) || faculty[0];
    const fit = poi.topic === field;
    const margin = school.stipend - school.rent;
    const score = route === 'rent' ? margin + 180 * fit : 100 * fit + school.prestige;
    return { school, poi, fit, margin, score, i };
  }).sort((a,b) => b.score - a.score || a.i - b.i);
  const band = (low, high, size) => rank.filter(x => x.school.prestige >= low && x.school.prestige < high).slice(0,size);
  return isReading(s)
    ? [...band(0,70,2), ...band(70,79,2), ...band(79,101,2)]
    : [...band(0,70,3), ...band(70,80,2), ...band(80,101,1)];
}

export function remainingFiles(s) {
  let { energy, money } = s.player.stats;
  const left = shortlist(s).filter(x => !s.applications.some(a => a.schoolId === x.school.id));
  const files = [];
  for (const {school,poi} of left) {
    const effort = energy >= (left.length - files.length) * 4 + 2 ? 'tailored' : 'generic';
    const cost = applicationCost(s, effort, false);
    if (energy < cost.energy || money < cost.money) break;
    energy -= cost.energy;
    money -= cost.money;
    files.push({ type:'APPLY', schoolId:school.id, poiId:poi.id, effort, cost });
  }
  return files;
}

function prepare(s, route) {
  s.story.route = route;
  const prep = (id,target) => { s = dispatch(s,{ type:'PREP',id,target }); };
  const enough = n => s.player.stats.energy >= n;
  const step = (id,n) => {
    if (!s.prep.sopSteps.includes(id) && enough(n)) prep('sop_'+id);
  };
  step('draft',6);
  const chosen=isReading(s) && s.journey.pages.find(p=>p.kind==='writer')?.choice;
  const letters=chosen ? [chosen,'rec-1','rec-2'].map(id=>s.prep.letters.find(l=>l.id===id)).filter(Boolean) : [];
  for (const l of [...letters,...s.prep.letters]) {
    if (s.prep.letters.filter(r => r.asked).length >= 3) break;
    if (!l.asked && (enough(2) || emergencyLetter(s))) prep('letter_ask',l.id);
  }
  for (const {school} of shortlist(s)) {
    if (enough(1) && !s.prep.researched[school.id]) prep('research',school.id);
  }
  if (s.prep.sopSteps.includes('draft')) {
    const opening=isReading(s) && s.journey.pages.find(p=>p.kind==='statement')?.choice;
    if (opening==='friend') step('friend',4);
    else step('specific',5);
    if (opening==='reread') {
      step('reread',3);
      if (chosen && enough(2) && s.prep.letters.some(l=>l.id===chosen && l.asked && !l.reminded)) prep('letter_remind',chosen);
    } else step('mentor',3);
    step('cut',4);
  }
  if (!s.prep.waiverRolled && enough(3)) prep('waiver');
  if (s.prep.gre === null) prep('gre','skip');
  prep('proceed');
  return s;
}

export const pendingInterview = s => s.applications.find(a => a.interview && !a.interview.done);
export const currentFriday = s => s.story && s.story.lastFriday < s.month
  && s.phase === 'playing' && s.stage === 'plan' && !s.event
  && fridays[s.story.choices.length]?.due(s) ? fridays[s.story.choices.length] : null;

export function openVenues(s,p) {
  // A rolling workshop used to send a deferred paper in the same click.
  if(p.targetMonth>s.month && ['next','sprint'].includes(submissionPromise(s,p)?.choice)) return [];
  return venuesForTopic(p.topic).filter(v => (!p.wizardStep || p.venueId === v.id) && canSubmitNow(s,v));
}

// The job-market scene declares a track. A declaration is not an application.
// The existing boards and packet rules decide which choices can actually run.
export function careerBeat(s) {
  const track = s.jobs?.track;
  if (!track || (s.story?.searchAfter || 0) > s.month || s.milestones.graduated ||
      (isReading(s) && track==='tenure_track' && s.jobs.faculty?.packet) ||
      s.jobs.apps?.some(a=>a.track===track)) return null;
  const portal = portalFor(track);
  if (!portal) return null;
  const energy = s.player.stats.energy;
  // Both of these legacy selectors normalize old saves on read. Do that on a
  // copy rather than changing the file while the player is looking at it.
  const view = {...s,jobs:structuredClone(s.jobs),letters:structuredClone(s.letters)};
  if (needsLetters(track) && !lettersReady(view)) {
    if (energy < 4 || view.letters?.closed) return null;
    const all=availableWriters(view);
    const faculty=isReading(s) && track==='tenure_track';
    const writers = faculty ? facultyWriters(view,all) : all;
    if (!writers.length || (!hasAdvisorLetter(view) && !writers.some(w=>w.kind==='advisor') &&
        (!faculty || letterCount(view)>=LETTERS_REQUIRED))) return null;
    const n = Math.min(Math.floor(energy/4),Math.max(1,LETTERS_REQUIRED-letterCount(view)));
    return {id:'references',writers:writers.slice(0,n),count:letterCount(view)};
  }
  // The reader has its own shortlisting, video and campus interviews.
  // A second automatic application on the old job board would bypass them.
  if(isReading(s) && track==='tenure_track') return null;
  if (!portalOpen(s,portal.id) || energy < efforts.standard.energy) return null;
  const listings = listingsFor(view,portal.id)
    .filter(e=>e.track===track && !e.gate.blocked && !e.sponsorBlocked)
    .slice(0,Math.min(3,Math.floor(energy/efforts.standard.energy)));
  return listings.length ? {id:'postings',listings} : null;
}

// Avoid competing with the remaining manuscripts until month 54, leaving
// enough time to finish the dissertation and get the draft approved.
function readyToWriteThesis(s, gap) {
  if (!canStartThesis(s) || degreeTransferPending(s)) return false;
  if (!gap || s.month >= 54) return true;
  const manuscripts = s.projects.filter(p => !p.prior && ['main', 'side'].includes(p.kind) &&
    !['Accepted', 'Abandoned'].includes(p.status) &&
    (p.submissionHistory?.length || ['Submitted', 'Rebuttal', 'Advisor Review', 'Ready'].includes(p.status)
      || (p.draft >= 55 && p.progress >= 40)));
  return manuscripts.length >= gap;
}

// Both the view and fast forward consult this function. Never cross a decision
// just because the next screen is a report rather than a modal dialog.
export function storyBeat(s) {
  if (s.phase !== 'playing' || s.stage !== 'plan' || s.event) return null;
  if (canDeposit(s)) return {id:'deposit'};
  if (s.thesis) {
    const item = s.thesis.items.find(x => x.done < x.effort);
    if (item && s.player.stats.energy >= 6) return {id:'revise',item};
  }
  const reply = s.projects.find(p => p.status === 'Rebuttal');
  if (reply) return {id:'rebut',project:reply};
  const friday = currentFriday(s);
  if (friday) return {id:'friday',friday};
  const search = careerBeat(s);
  if (search) return search;
  const request = s.requests.find(r => r.status === 'open');
  if (request) return {id:'request',request};
  if (canDecideThesis(s)) {
    const later=isReading(s) ? s.journey.pages.filter(p=>p.key==='thesis_decide' && p.choice==='later') : [];
    if (!later.length || (later.length===1 && s.month>=later[0].month+5)) return {id:'decide-thesis'};
  }
  const gap = defensePaperGap(s);
  if (readyToWriteThesis(s, gap)) return {id:'start-thesis'};
  const th = s.projects.find(p => p.kind === 'thesis');
  if (th?.status === 'Ready' && s.milestones.defenseMonth == null && (s.month >= 54 || s.grad?.settled)
      && !defenseScheduleUnavailable(s)) return {id:'schedule-defense'};
  const active = activeProject(s);
  const drafts = [th, active, ...s.projects].filter(p => p && p.status === 'Drafting');
  const draft = drafts.find(p => p.kind === 'thesis' ? p.draft >= 90 : p.draft >= 60 && p.progress >= 40);
  if (draft) return {id:'send-advisor',project:draft};
  for (const p of s.projects) {
    if (p.status === 'Ready' && p.kind !== 'thesis' && openVenues(s,p).length) return {id:'submit-now',project:p};
  }
  const rejected = s.projects.find(p => p.status === 'Rejected');
  if (rejected) return {id:'recycle',project:rejected};
  if (canStartMain(s) && !s.thesis) return {id:'start-project'};
  if (!editable(active) || (gap && active?.status === 'Ready') || (th?.status === 'Drafting' && th !== active)) {
    const p = th?.status === 'Drafting' ? th : s.projects.find(p => editable(p) && p.status !== 'Ready');
    if (p && p !== active) return {id:'select-project',project:p};
  }
  return null;
}

export function storyPlans(s) {
  const opts = focusOptions(s).filter(f => !f.disabled);
  const { energy, health } = s.player.stats;
  const p = activeProject(s);
  const priority = [
    ...(energy < 30 ? ['sleep','rest'] : []),
    ...(health < 45 ? ['life','sleep','rest'] : []),
    ...(s.coursework < 55 && s.month < 21 ? ['coursework'] : []),
    ...(p && (p.progress >= 40 || p.kind === 'thesis') && p.status !== 'Ready' ? ['write','writing'] : []),
    'practice','research','experiments','writing','write','rest',
  ];
  const best = priority.map(id => opts.find(f => f.id === id)).find(Boolean);
  return best ? [best,...opts.filter(f => f !== best)] : opts;
}

const focus = (s,id) => dispatch(dispatch(s, {type:'PLAN',id}),{type:'CONTINUE'});

// Keep the full event engine running. In particular, do not discard scheduled
// callbacks, health crises, review decisions or exam weeks to save a click.
export function routineAction(s) {
  if (!s.story?.fast || s.phase !== 'playing' || s.pushback) return null;
  const protect = s.story.policy === 'protect';
  const quick = s.story.policy === 'highlights';
  if (s.event) {
    const id = routines[s.event]?.[protect ? 1 : 0] || (quick && highlights[s.event]);
    if (!id) return null;
    const scene = templateById[s.event];
    const c = scene?.choices.find(c => c.id === id);
    if (!c || scene.urgent || scene.forced || c.ending || c.endingOnFail || c.minigame || c.effects?.money<0 ||
        c.travel || c.newAdvisor || c.relocate || c.jobTrack || c.followUps || choiceUnavailable(s,c)) return null;
    if (quick && s.player.stats.energy < -(c.effects?.energy||0)) return null;
    return {type:'CHOICE',id};
  }
  if (quick && s.stage === 'summons' && !s.summons?.hard &&
      ['advisor_now','dept_admin'].includes(s.summons?.id)) return {type:'SUMMONS',id:'late'};
  if (s.stage === 'report') return {type:'DISMISS_REPORT'};
  if (s.stage !== 'plan') return null;
  const beat = storyBeat(s);
  if (!beat) {
    const opts = storyPlans(s);
    const rest = (protect || quick) && s.player.stats.energy < (protect?48:32) && opts.find(f=>['rest','sleep'].includes(f.id));
    const next = rest || opts[0];
    return next ? {type:'PLAN',id:next.id} : null;
  }
  if (beat.project && beat.project.id !== s.activeProjectId) return {type:'SELECT_PROJECT',id:beat.project.id};
  if (beat.id === 'send-advisor') return {type:'SEND_ADVISOR'};
  if (beat.id === 'revise') return {type:'REVISE',id:beat.item.id};
  if (quick && beat.id==='start-project' && s.projects.some(p=>p.kind==='main' && !p.prior)) return {type:'START_PROJECT'};
  if (beat.id === 'request') {
    const {id,templateId,pushed} = beat.request;
    const cost = requestById[templateId]?.cost.energy;
    if (cost == null || templateId === 'letter_draft') return null;
    if (pushed) return quick && s.player.stats.energy >= cost + 10 ? {type:'REQUEST_DO',id} : null;
    const take = s.player.stats.energy >= cost + (protect ? 40 : 10);
    return {type:take ? 'REQUEST_DO' : 'REQUEST_PUSH', id};
  }
  return null;
}

// A one-off skip has exactly the same restrictions as the automatic player.
// Preview and commit use the same policy and validate the event again.
export function skipReply(s) {
  if (!s.story || !s.event) return null;
  const action = routineAction({...s,story:{...s.story,fast:true}});
  return action?.type === 'CHOICE' ? action : null;
}

function fastForward(s, start) {
  // A finite horizon also gives the player a chance to change course in
  // uneventful terms. Each unrolled action leaves the same notes as a click.
  let count = 0;
  const from = s.history.length;
  const roll = s.lastRoll;
  const resolved = s.counts.accepted + s.counts.rejected;
  while (count < 40 && s.month < start+3) {
    if (s.counts.accepted+s.counts.rejected !== resolved) break;
    const action = routineAction(s);
    if (!action) break;
    if (action.type === 'PLAN' && s.tempo === 'season' && s.month !== start) break;
    s = action.type === 'PLAN' ? focus(s,action.id) : dispatch(s,action);
    count++;
  }
  s.story.autoFrom = from;
  s.story.automatic = count;
  s.lastRoll = roll;
  return s;
}

const unavailable = () => { throw new Error(t('That action is unavailable.')); };

// Use the original response/revision action and its real costs. An invitation
// the player actually kept earns help checking the note, even after a move.
export function fridayNote(s,p=activeProject(s)) {
  if (!s.story || s.story.margin || s.story.choices.length<2 || !p || p.kind!=='main' ||
      !p.submissionHistory?.length || !Object.hasOwn(marginalia,p.topic) ||
      !['Rebuttal','Rejected'].includes(p.status)) return null;
  const peer = s.peers.find(x=>x.id===s.story.tablePeer);
  const shared = s.story.choices[1]===0;
  const met = !!peer && shared && s.chatMessages.some(m=>m.buddy?.answer==='yes' && m.senderId===peer.id);
  const rebuttal = p.status==='Rebuttal';
  const action = rebuttal ? {type:'REBUT',id:shared?'careful':'weakest'} : {type:'RECYCLE',id:shared?'revise':'reframe'};
  const cost = (rebuttal ? (shared?10:6) : (shared?6:4)) - (met?2:0);
  return {peer,shared,met,action,cost,line:marginalia[p.topic]};
}

function useFridayNote(s,id) {
  const p = activeProject(s);
  const note = fridayNote(s,p);
  if (!note || p.id!==id || s.player.stats.energy < note.cost) return unavailable();
  const {peer,shared,met,action,line} = note;
  s.story.margin={projectId:p.id,attempt:p.submissionHistory.length,topic:p.topic,stage:p.status,met};
  const saved = met ? Math.min(2,100-s.player.stats.energy) : 0;
  if (met) effects(s,{energy:saved,bond:2},peer);
  s=dispatch(s,action);
  if (met && saved<2) effects(s,{energy:2-saved});
  const draft=s.projects.find(x=>x.id===p.id);
  if (action.type==='REBUT') draft.rebuttalBonus=true;
  else if (shared) draft.reproducibility=clamp(draft.reproducibility+7);
  else draft.writingQuality=clamp(draft.writingQuality+7);
  const pair=shared
    ? ['The point circled at lunch makes it into the limitations section.','周五午饭时圈出的那个点，进了论文的局限性一节。']
    : ['The half page I kept to myself becomes a paragraph on the limits of the method.','独自写下的那半页纸，成了交代方法适用范围的一段话。'];
  for (const text of [line,pair]) log(s,say(s,'',{pair:text}),false,{pair:text});
  return s;
}

// A conference still consumes real days. Never file a visa, upgrade a booking
// or resolve an incident on the player's behalf. The talk and questions use
// the same scoring functions as the live presentation.
function shortConference(s, route) {
  const trip = s.trip;
  if (!trip || trip.phase === 'visa' || trip.caughtScene || !['learn','meet'].includes(route)) return unavailable();
  const days = route === 'learn' ? ['sessions','posters','sessions','coffee'] : ['coffee','posters','sleep','coffee'];
  const { communication } = s.player.skills;
  let answers = null;
  for (let i=0; i<6 && s.stage === 'trip'; i++) {
    if (s.trip.caughtScene) break;
    if (s.trip.day === s.trip.talkDay && !s.trip.talkDone) {
      const chance = clamp(.22 + communication/215 + s.readiness/460 + s.player.stats.energy/600, .2, .88);
      const hits = talkSlots.filter(()=>roll(s,chance)).length;
      s = dispatch(s,{type:'TRIP_TALK',tally:{hits,hype:0,misses:talkSlots.length-hits}});
    }
    if (s.trip.qa && !s.trip.qaDone) {
      for (let q=s.trip.qaIndex; q<s.trip.qa.length; q++) {
        const asker = questioners.find(x=>x.id===s.trip.qa[q]);
        const land = roll(s,clamp(.16+communication/160+s.readiness/500,.15,.85));
        s = dispatch(s,{type:'TRIP_QA',id:land ? asker.best : 'timeout'});
      }
      answers = s.trip.qaResults.filter(r=>r.good).length;
    }
    s = dispatch(s,{type:'TRIP_DAY',id:days[s.trip.day%days.length]});
  }
  if (s.stage !== 'trip' && s.lastTrip) {
    const pair = route === 'learn'
      ? ['Your bag comes home full of notes. Three are legible.', '背了一包笔记回来。三条还能认出来。']
      : ['Your lanyard still smells of coffee. Two people wrote their names on the back.', '胸牌绳上还有咖啡味。背面记着两个名字。'];
    const outcome = answers != null ? [` Q&A · ${answers}/3`,` 现场问答 · ${answers}/3`] : ['',''];
    const line = pair.map((body,i)=>body+outcome[i]);
    log(s,say(s,'',{pair:line}),false,{pair:line});
  }
  return s;
}

function shortcut(s, {id, value, answers}) {
  if (s.phase === 'ending') return unavailable();
  if (answers!==undefined && (id!=='exam' || !isReading(s) || !validAnswers(s.milestoneKind,value,answers))) return unavailable();
  if (id === 'speed' && ['work','protect','off','highlights'].includes(value)) {
    s.story.fast = value !== 'off';
    s.story.policy = value;
    return s;
  }
  if (id === 'skip-event' && s.event && value === s.event) {
    const reply = skipReply(s);
    return reply ? dispatch(s,reply) : unavailable();
  }
  if (s.event) return unavailable();
  if (s.stage === 'trip' && id === 'conference') return shortConference(s,value);
  if (s.stage === 'milestone' && id === 'exam') {
    s = dispatch(s,{type:'MILESTONE',id:value});
    // A skipped room supplies no bonus and unlocks no performance awards.
    return s.stage === 'minigame' && s.minigame === 'viva' ? dispatch(s,{type:'VIVA',tally:null,answers}) : s;
  }
  if (s.phase === 'prep' && id === 'prepare' && ['rent','topic'].includes(value)) return prepare(s,value);
  if (s.phase === 'application' && id === 'file') {
    const batch = remainingFiles(s);
    if (!batch.length) return unavailable();
    for (const a of batch) {
      s = dispatch(s,a);
      if (s.event || s.stage !== 'plan') break;
    }
    return s;
  }
  if (s.phase === 'interviews' && id === 'skip-interview') {
    const schoolId = pendingInterview(s)?.schoolId;
    if (!schoolId) return unavailable();
    while (pendingInterview(s)?.schoolId === schoolId) {
      const option = interviewStep(pendingInterview(s))?.options[0];
      if (!option) return unavailable();
      s = dispatch(s, {type:'INTERVIEW',schoolId,id:option.id});
    }
    return s;
  }
  if (s.phase === 'admissions' && id === 'read-rest') {
    for (const a of unopenedDecisions(s)) s = dispatch(s, {type:'OPEN_DECISION',id:a.schoolId});
    return s;
  }
  if (s.phase !== 'playing' || s.stage !== 'plan') return unavailable();
  if (id === 'use-note') return useFridayNote(s,value);
  if (id === 'job-search') {
    const beat = careerBeat(s);
    if (!beat) return unavailable();
    if (value === 'later' || value === 'manual') {
      s.story.searchAfter = value === 'later' ? s.month+1 : 72;
      return s;
    }
    if (value === 'ask' && beat.writers) {
      for (const w of beat.writers) s = dispatch(s,{type:'ASK_LETTER',id:w.id});
      return s;
    }
    if (beat.listings && ['standard','tailored'].includes(value)) {
      const batch = value === 'tailored' ? beat.listings.slice(0,1) : beat.listings;
      for (const e of batch) s = dispatch(s,{type:'JOB_APPLY',id:e.id,effort:value});
      return s;
    }
    return unavailable();
  }
  if (id === 'focus') return focus(s,value);
  if (id === 'friday') {
    const option = currentFriday(s)?.options[value];
    if (!option || ![0,1].includes(value)) return unavailable();
    s.story.choices.push(value);
    s.story.lastFriday = s.month;
    effects(s,option.effects);
    tableChat(s,value);
    for (const pair of [option.label,option.after]) log(s,say(s,'',{pair}),false,{pair});
    return s;
  }
  if (id === 'submit-now') {
    const p = activeProject(s);
    if (p?.status !== 'Ready' || p.kind === 'thesis' || !openVenues(s,p).some(v => v.id === value)) return unavailable();
    for (let i = p.wizardStep; i < 4; i++) s = dispatch(s,{type:'WIZARD',venueId:value});
    return dispatch(s,{type:'SUBMIT'});
  }
  return unavailable();
}

function verdictChanged(a,b) {
  return a.counts.accepted!==b.counts.accepted || a.counts.rejected!==b.counts.rejected;
}

export function collectDecisions(before,s) {
  delete s.story.mail;
  if (!verdictChanged(before,s) || s.phase!=='playing') return;
  const letters=[];
  for (const p of s.projects) {
    const attempt=p.submissionHistory?.length;
    if (!attempt || !verdicts.has(p.submissionHistory.at(-1).outcome)) continue;
    const old=before.projects.find(x=>x.id===p.id)?.submissionHistory?.[attempt-1];
    if (!verdicts.has(old?.outcome)) letters.push({id:p.id,attempt});
  }
  if (letters.length) s.story.mail = {letters,open:s.story.fast || !['plan','event','report'].includes(s.stage)};
}

export function storyDispatch(state, action) {
  return applyStoryDraft(structuredClone(state),action);
}

// Only the prior verdicts and the position in the log are needed to identify
// new mail and its scope. Keep them separate from the caller-owned draft.
export function applyStoryDraft(draft, action) {
  if (sealedPaper(draft)) {
    if (action.type !== 'STORY' || action.id !== 'read-paper') return unavailable();
    draft.story.mail.open=true;
    return draft;
  }
  const state = {
    phase:draft.phase, stage:draft.stage, month:draft.month, counts:{...draft.counts},
    history:{length:draft.history.length}, projects:draft.projects.map(p=>({id:p.id,
      submissionHistory:p.submissionHistory?.map(h=>({outcome:h.outcome}))})),
  };
  let s = action.type === 'STORY' ? shortcut(enterStory(draft),action) : dispatch(draft,action);
  if (s.story && !(action.type === 'STORY' && action.id === 'speed')) {
    s.story.automatic = 0;
    if (s.story.fast && state.phase === 'playing' && !verdictChanged(state,s) && !['trip','commencement','epilogue'].includes(state.stage)
        && !['ENROLL','SELECT_PROJECT','READ_CHAT','READ_MAIL','READ_MAIL_ALL'].includes(action.type))
      s = fastForward(s,state.month);
    collectDecisions(state,s);
    if (s.history.length > state.history.length) s.story.from = state.history.length;
  }
  return s;
}
