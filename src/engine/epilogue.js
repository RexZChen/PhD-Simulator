// What you leave with, what it is worth on a market, and the twenty years after.
import { t, provenanceOf, rememberSource } from '../i18n/index.js';
import { applicantReply } from '../data/ordinary.js';
import { patentReader } from './patent.js';
import { patentEpilogue, playPatentEpilogue } from './patent-story.js';
import { calendarOf } from '../data/calendar.js';
import { internTypes } from '../data/internships.js';
import { fundingLines, fundingScore } from './funding.js';
import { pathways, placementView, postdocTerm } from '../data/placements.js';
import { isReading, quickRead } from '../data/journey.js';
import { cvSections, epilogueBeats, advisorNews } from '../data/epilogue.js';
import { SECTION_MAX } from '../data/employers.js';
import { employers, employerById, employersFor, slateOdds, gateFor, drawWeather, weatherLine } from './market.js';
import { venueById } from '../data/venues.js';
import { random, roll, clamp, pick, shuffle } from './probability.js';
import { effects, log, message, award, lastName, firstName, fill, activeLabmates, joined, say } from './state.js';
import { myProfile } from './scholar.js';
import { diamonds } from './paper.js';
import { ventureOffer, chooseVentureCareer, ventureOfferView } from './venture.js';
import { normalizeFamilyVisit, familyCelebrationDue, familyTravelTerms, finishFamilyCelebration } from './family-visit.js';

// ── The CV ────────────────────────────────────────────────────────────────────
// Every line is something that happened in the run. The score is the argument the CV makes.
export function buildCV(s) {
  const accepted = s.projects.filter(p => p.status === 'Accepted');
  const prof = myProfile(s);
  const tier1 = accepted.filter(p => venueById[p.venueId]?.tier === 1).length;
  const lines = [];

  lines.push({ section: 'education', text: t('Ph.D., {school} — {year}', { school: s.program.name, year: calendarOf(s.month,s).year }), points: 6 });
  if (s.player.profile.background === 'masters') lines.push({ section: 'education', text: t('M.S., research thesis, before all this'), points: 1 });

  for (const p of accepted) {
    const v = venueById[p.venueId];
    const outcome = p.submissionHistory.at(-1)?.outcome || 'Accept';
    lines.push({ section: 'publications', text: t('“{title}.” {venue}{extra}', { title: p.title, venue: v?.name || p.priorVenue || '', extra: outcome !== 'Accept' ? ` (${t(outcome)})` : '' }), points: (v?.tier === 1 ? 11 : v?.tier === 2 ? 7 : 3) + (outcome !== 'Accept' ? 4 : 0) });
  }
  const preprints = s.projects.filter(p => p.preprint && p.status !== 'Accepted').length;
  if (preprints) lines.push({ section: 'publications', text: t('{n} preprint(s), under review or under a rock', { n: preprints }), points: preprints * 2 });
  if (!accepted.length) lines.push({ section: 'publications', text: t('Work in progress. This section is shorter than you wanted and longer than it looks.'), points: 0 });

  lines.push({ section: 'citations', text: t('{n} citations · h-index {h}', { n: prof.total, h: prof.h }), points: clamp(Math.round(prof.total / 9) + prof.h * 2, 0, 24) });
  if (s.conferenceConnections) lines.push({ section: 'talks', text: t('{n} conference presentation(s), {c} of them in cities you actually saw', { n: accepted.length, c: (s.citiesVisited || []).length }), points: Math.min(10, (s.citiesVisited || []).length * 2 + accepted.length * 2) });
  if (s.meetingStats.presented) lines.push({ section: 'talks', text: t('{n} group-meeting presentations, several of them under duress', { n: s.meetingStats.presented }), points: Math.min(5, Math.round(s.meetingStats.presented / 2)) });
  if (s.counts.reviewed) lines.push({ section: 'talks', text: t('Reviewed for {n} venue(s). Nobody thanks you; the field runs on it.', { n: s.counts.reviewed }), points: 3 });
  const taTerms = s.counts.taSemesters || (s.ta ? 1 : 0);
  if (taTerms) lines.push({ section: 'teaching', text: t('Teaching assistant, {n} semesters. Office hours, held.', { n: taTerms }), points: Math.min(8, taTerms * 2) });
  if (s.player.skills.teaching > 55) lines.push({ section: 'teaching', text: s.player.skills.teaching > 70 ? t('Students ask for you by name at registration') : t('Guest lecture, and the students did not leave'), points: s.player.skills.teaching > 70 ? 4 : 2 });
  if (s.flags.pedagogyCert) lines.push({ section: 'teaching', text: t('Completed the teaching certificate nobody made you do'), points: 3 });
  // What the summer was worth depends entirely on who is reading the file.
  for (const h of (s.intern?.history || []).slice(0, 3)) {
    const ty = internTypes[h.typeId];
    if (!ty) continue;
    if (h.typeId === 'teaching') lines.push({ section: 'teaching', text: t('Instructor of record, one summer course. Nine students, all of whom passed.'), points: 6 });
    else if (['research', 'natlab'].includes(h.typeId)) lines.push({ section: 'awards', text: h.paper ? t('Research internship, {company} — one workshop paper out of it', { company: h.employer }) : t('Research internship, {company}', { company: h.employer }), points: h.paper ? 6 : 5 });
    else lines.push({ section: 'awards', text: t('{label}, {company}', { label: t(ty.label), company: h.employer }), points: 3 });
    if (h.returned) lines.push({ section: 'people', text: t('A return offer from {company}, held open past the point of politeness', { company: h.employer }), points: 2 });
  }
  const intern = !(s.intern?.history || []).length && s.lastInternship;
  if (intern) lines.push({ section: 'awards', text: t('Research internship, {company}', { company: intern.company || s.company }), points: 5 });
  // Money is its own section. On an academic search it is the line read first; in industry
  // nobody opens it. Lumping it in with awards made a grant compete with a best-paper.
  for (const f of fundingLines(s)) lines.push({ section: 'funding', ...f });
  if (s.flags.fellow && !fundingLines(s).length) lines.push({ section: 'funding', text: t('Departmental fellowship'), points: 6 });
  if (s.achievements.includes('accepted') && tier1 >= 2) lines.push({ section: 'awards', text: t('Two top-venue papers, which is the whole ballgame on this market'), points: 6 });
  if (s.flags.collabOffer) lines.push({ section: 'awards', text: t('External collaboration, begun at a coffee break'), points: 4 });

  if (s.venture?.commitment === 'board' && s.venture.terms) lines.push({ section: 'people',
    text: t('Board member, spinout from “{project}.” A separate role alongside your main career.', { project: s.venture.project.title }), points: 0 });

  // A refusal applies to future requests. A signed letter stays on file,
  // even when a later argument ends the PI's willingness to write another.
  const response = s.letters?.asked?.find(w => w.advisorId === s.advisor.id);
  if (response ? response.status === 'yes' : s.flags.withheldBy !== s.advisor.id) {
    const trust = s.relationship.trust, sat = s.relationship.satisfaction;
    const advisor = t('Prof. {name}', { name: lastName(s.advisor.name) });
    const letter = trust > 68 && sat > 60 ? { text: t('A letter from {advisor} that says the specific things, not the general ones', { advisor }), points: 12 }
      : trust > 45 ? { text: t('A letter from {advisor}. Warm, accurate, and three paragraphs long.', { advisor }), points: 7 }
        : { text: t('A letter from {advisor}. It confirms the dates of your enrolment.', { advisor }), points: 2 };
    lines.push({ section: 'people', ...letter });
  }
  if (s.committee?.length) lines.push({ section: 'people', text: t('{n} committee members who answered every email', { n: s.committee.length }), points: Math.min(4, s.committee.length) });
  if ((s.conferenceConnections || 0) >= 6) lines.push({ section: 'people', text: t('A letter from someone at another institution who has never met your advisor'), points: 3 });

  const score = clamp(lines.reduce((a, l) => a + l.points, 0), 0, 100);
  return { lines: lines.map(line => ({ ...line, i18n: provenanceOf(line.text) })), score, sections: cvSections, axes: axesOf(lines) };
}

// The file as a reader sees it: each axis normalised to 0-100 against what buildCV can
// actually emit, so an employer's thresholds mean the same thing on every axis.
export function axesOf(lines) {
  const raw = {};
  for (const l of lines) raw[l.section] = (raw[l.section] || 0) + l.points;
  return Object.fromEntries(Object.keys(SECTION_MAX).map(k => [k, clamp(Math.round(100 * (raw[k] || 0) / SECTION_MAX[k]), 0, 100)]));
}
export const fileVector = (s, cv) => (cv || buildCV(s)).axes;

// ── The market ────────────────────────────────────────────────────────────────
function salary(s, range) {
  const [lo, hi] = range;
  return Math.round((lo + random(s) * (hi - lo)) / 1000) * 1000;
}
// Advisor promises survive the market lottery; an existing offer from this lab is retained.
function includePromisedPostdoc(s, offers) {
  if (!s.flags.postdocOffered || offers.some(o => o.employerId === 'pd_same_lab')) return offers;
  const e = employers.find(x => x.id === 'pd_same_lab');
  const local = { kind: e.track, employerId: e.id, name: e.name, org: t(e.kind), where: t(e.where),
    salary: Math.round((e.salary[0] + e.salary[1]) / 2000) * 1000,
    months: e.months ?? 12, equity: e.equity || 'none', catch: t(e.catch), hook: t(e.hook),
    prestige: e.prestige, permanence: e.permanence, ceiling: e.ceiling };
  return [...offers.filter(o => o.kind !== 'unplaced'), local];
}

// A thesis-first agreement creates an optional founding route only once the dissertation is
// deposited. It adds a choice alongside earned jobs; it does not turn equity into a salary.
function includeVentureOffer(s, offers) {
  const venture = ventureOffer(s);
  if (!venture || offers.some(o => o.employerId === venture.employerId)) return offers;
  // With no employment offer, continuing the search is a real alternative to unpaid founding.
  const alternatives = offers.some(o => o.kind !== 'unplaced') ? offers.filter(o => o.kind !== 'unplaced') : offers;
  return [...alternatives, venture];
}

// New controls identify the actual employer. Old saves/actions can still name a career track.
export const offerFor = (s, id) => (s.jobs?.market || []).find(o => o.employerId === id)
  || (s.jobs?.market || []).find(o => o.kind === id);

// Re-read wording by identity after loading or changing language, without regenerating
// offers, changing the salary, or consuming another market draw.
export function offerView(s, offer) {
  const term=postdocTerm(s,offer);
  if(term) offer={...offer,term};
  if (offer?.region && offer.orgName) return placementView(s,offer);
  if (!offer || offer.venture) return ventureOfferView(s, offer);
  const employer = employerById(offer.employerId);
  if (!employer) return offer;
  return { ...offer, name: t(employer.name), org: t(employer.kind), where: t(employer.where),
    catch: t(employer.catch), hook: t(employer.hook) };
}

// A negotiated start date belongs to the offer, even when the student
// switches to the desktop. The separate deadlineMonth is for negotiations.
export function expirePlacement(s) {
  for(const a of s.jobs?.searches||[]) {
    if(a.stage!=='offer' || s.month<=a.startBy) continue;
    a.stage='expired';
    a.resolved=s.month;
    const pair=[a.orgName+' hired someone who could start this month.',a.orgName+' 录用了本月能入职的人。'];
    log(s,say(s,'',{pair}),false,{pair});
  }
  const o=s.jobs?.regional;
  if(o?.stage!=='offer' || !(s.month>o.startBy)) return false;
  o.stage='expired';
  effects(s,{hope:-12,stress:8});
  const pair=['The agreed start date passes. HR fills the position. Your advisor asks you to update the placement spreadsheet.',
    '约好的入职日期过了。人事把岗位给了别人。导师让你更新一下就业统计表。'];
  const page=isReading(s) && s.journey.pages.at(-1);
  if(page && page.end==null) page.aside=s.history.length;
  log(s,say(s,'',{pair}),false,{pair});
  return true;
}

// A final interview can fall after the registrar's deposit deadline. Append
// the resulting offer without rolling the salaries of earlier offers again.
export function recordLateOffer(s,offer) {
  if(s.stage!=='commencement' || s.jobs.market.some(a=>a.employerId===offer.employerId)) return;
  s.jobs.market=[...s.jobs.market.filter(a=>a.kind!=='unplaced'),{...offerView(s,offer),name:offer.orgName}];
  s.jobs.offers=[...new Set(s.jobs.market.map(a=>a.kind))];
}

export function generateOffers(s, cv) {
  expirePlacement(s);
  const regional=s.jobs?.regional;
  const offers=collectOffers(s,cv);
  const earned=[regional,...(s.jobs.searches||[])].filter(o=>o?.stage==='offer');
  if(!earned.length) return offers;
  s.jobs.market=[...earned.map(o=>({...offerView(s,o),name:o.orgName})),...offers.filter(o=>o.kind!=='unplaced')];
  s.jobs.offers=[...new Set(s.jobs.market.map(o=>o.kind))];
  return s.jobs.market;
}

function collectOffers(s,cv) {
  s.jobs = s.jobs || {};
  if (!s.jobs.weather) drawWeather(s);

  // If you actually ran a search, the ending is the search. Nothing is re-rolled at the end:
  // what you got is what you got, and the applications tab already told you.
  const landed = (s.jobs.apps || []).filter(a => a.stage === 'offer');
  if (landed.length) {
    let offers = landed.map(a => {
      const e = employers.find(x => x.id === a.employerId);
      return { kind: e.track, employerId: e.id, name: e.name, org: t(e.kind), where: t(e.where),
        salary: salary(s, e.salary), months: e.months ?? 12, equity: e.equity || 'none',
        catch: t(e.catch), hook: t(e.hook), prestige: e.prestige, permanence: e.permanence, ceiling: e.ceiling };
    });
    offers = includeVentureOffer(s, includePromisedPostdoc(s, offers));
    s.jobs.market = offers;
    s.jobs.offers = [...new Set(offers.map(o => o.kind))];
    s.jobs.weatherLine = weatherLine(s);
    s.jobs.fromSearch = true;
    return offers;
  }
  // A search that produced nothing is not the same as never having searched. Say which.
  const interviewing=isReading(s) && s.journey.searchFrom!=null && pathways.includes(s.jobs.track);
  if (interviewing || s.journey?.pages?.some(p=>p.kind==='searchPlan') || (s.jobs.apps || []).length >= 5 || s.jobs.regional || s.jobs.noSearch ||
      s.jobs.faculty || (s.journey?.active && s.jobs.track==='tenure_track')) {
    const gap = employers.find(e => e.id === 'open_cycle');
    let offers = [{ kind: 'unplaced', employerId: gap ? gap.id : null, name: gap ? gap.name : t('nothing signed yet'),
      org: t(gap ? gap.kind : 'the cycle, still open'), where: t(gap ? gap.where : 'your apartment, your inbox'),
      salary: 0, months: 12, equity: 'none', catch: t(gap ? gap.catch : ''), hook: t(gap ? gap.hook : ''),
      prestige: 1, permanence: 0, ceiling: 5 }];
    if(!s.jobs.noSearch || s.journey?.searchFrom!=null) offers = includeVentureOffer(s, includePromisedPostdoc(s, offers));
    s.jobs.market = offers;
    s.jobs.offers = [...new Set(offers.map(o => o.kind))];
    s.jobs.weatherLine = weatherLine(s);
    s.jobs.fromSearch = !s.jobs.noSearch;
    return offers;
  }
  const track = s.jobs.track || (s.player.profile.ambition === 'academic' ? 'tenure_track' : 'product_eng');
  const hedge = s.jobs.hedge || null;
  // Each catalog entry stands for a class of employer, not one posting — the applicant counts
  // on the posting are the volume. One draw per class, so breadth of the board is the only
  // thing that compounds.
  const slate = employers.filter(e => !e.noSelection && (e.cap ?? 1) > 0 && !gateFor(s, e).blocked
    && (e.track === track || e.track === hedge || roll(s, .35)));   // you did not apply everywhere
  const won = [], shortlists = [];
  for (const e of slate) {
    // The committee draw: made once per employer, multiplies everything, and volume cannot
    // average it away. This is why a perfect file strikes out.
    const mood = .35 + random(s) * 1.5;
    const odds = slateOdds(s, cv, e, 1, e.track === track ? 'tailored' : 'standard');
    const p = clamp(odds.per * mood, .004, .34);
    if (roll(s, p)) won.push({ e, odds, mood });
    else if (p > .03 && roll(s, .12)) shortlists.push(e.id);
  }
  s.jobs.shortlists = shortlists;
  // Nobody juggles nine offers. Keep the best few by fit, one per off-track class.
  won.sort((a, b) => b.odds.fit - a.odds.fit);
  const kept = [];
  for (const w of won) {
    if (kept.length >= 4) break;
    if (w.e.track !== track && kept.some(k => k.e.track === w.e.track)) continue;
    kept.push(w);
  }
  let offers = kept.map(({ e }) => ({
    kind: e.track, employerId: e.id, name: e.name, org: t(e.kind), where: t(e.where),
    salary: salary(s, e.salary), months: e.months ?? 12, equity: e.equity || 'none',
    catch: t(e.catch), hook: t(e.hook), prestige: e.prestige, permanence: e.permanence, ceiling: e.ceiling,
  }));
  if (!offers.length) {
    const gap = employers.find(e => e.id === 'open_cycle');
    offers.push({ kind: 'unplaced', employerId: gap ? gap.id : null, name: gap ? gap.name : t('nothing signed yet'),
      org: t(gap ? gap.kind : 'the cycle, still open'), where: t(gap ? gap.where : 'your apartment, your inbox'),
      salary: 0, months: 12, equity: 'none', catch: t(gap ? gap.catch : ''), hook: t(gap ? gap.hook : ''),
      prestige: 1, permanence: 0, ceiling: 5 });
  }
  offers = includeVentureOffer(s, includePromisedPostdoc(s, offers));
  s.jobs.market = offers;
  s.jobs.offers = [...new Set(offers.map(o => o.kind))];
  s.jobs.weatherLine = weatherLine(s);
  return offers;
}

// ── The years after ───────────────────────────────────────────────────────────
export function startEpilogue(s, chosen) {
  const selected = offerFor(s, chosen) || (s.jobs.market || [])[0];
  const offer = offerView(s, selected);
  // Keep the canonical employer in the save and the logged template variables.
  const employerName = selected?.orgName || employerById(selected?.employerId)?.name;
  if (employerName) offer.name = employerName;
  chooseVentureCareer(s, offer);
  s.jobs.chosen = offer?.kind || chosen;
  s.jobs.taken = offer || null;
  s.phase = 'epilogue';
  s.stage = 'epilogue';
  s.epilogue = { year: 0, index: 0, beats: pickBeats(s), done: [], citations: myProfile(s).total, note: null,
    advisorNewsIndex: pick(s, eligibleAdvisorNews(s)) };
  if (s.jobs.outside) return s.epilogue;
  log(s, offer?.venture ? t('You choose to found {name}. The salary is $0; the equity is ownership, not income.', { name: offer.name }) : offer && offer.salary ? t('You take the job at {name}. {salary} a year, which is more money than you have ever seen and less than your undergraduate roommate makes.', { name: offer.name, salary: `$${offer.salary.toLocaleString('en-US')}` })
    : t('You graduate without an offer in hand. September is further away than it sounds and closer than it feels.'));
  return s.epilogue;
}

function pickBeats(s) {
  normalizeFamilyVisit(s);
  const has = {
    abandoned: s.projects.some(p => p.status === 'Abandoned' || (p.status !== 'Accepted' && p.kind === 'side')),
    deferredCeremony: !!(s.thesis && s.thesis.deferred),
    familyCelebration: familyCelebrationDue(s),
    // Filed and not yet decided when you left. Thirty months is longer than anybody's last two
    // years, so this is the only place the process can honestly finish.
    patentPending: !!s.patent && (patentReader(s)
      ? !s.journey.pages.some(p => p.kind === 'patentDecision')
      : !['granted', 'abandoned'].includes(s.patent.stage)),
  };
  const pool = epilogueBeats.filter(b => (!b.needs || has[b.needs]) && (!b.tracks || b.tracks.includes(s.jobs.chosen)));
  const finals = pool.filter(b => b.choices.some(c => c.final));
  const rest = shuffle(s, pool.filter(b => !b.choices.some(c => c.final)));
  // Promised consequences survive the shuffle: the deferred ceremony, a pending
  // patent, the chosen career, and a family visit planned before the defense.
  const hood = pool.find(b => b.id === 'hooding');
  const pat = pool.find(b => b.id === 'patent_granted');
  const career = pool.find(b => b.tracks?.includes(s.jobs.chosen));
  const family = pool.find(b => b.id === 'family_celebration');
  const promised = [hood, pat, career, family].filter(Boolean);
  // The reader has a letter, a Sunday, and the callback to the lab of
  // their own. Keep every promise, then fill only the gaps between them.
  const target=isReading(s)?(quickRead(s)?0:2):4;
  const chosen = rest.filter(b => !promised.includes(b)).slice(0, Math.max(0,target-promised.length))
    .concat([pat, career, family].filter(Boolean)).sort((a, b) => beatYear(s,a) - beatYear(s,b));
  // The hooding leads, ahead of anything else in its year: a ceremony you were not at is the first
  // thing your advisor writes to you about, and sorting it in among the other year-one beats loses
  // that. The patent takes its place in the ordinary run of years.
  if (hood) chosen.unshift(hood);
  const last = pick(s, finals.length ? finals : [epilogueBeats.find(b => b.id === 'student_email')]);
  return [...chosen, last].filter(Boolean).map(b => b.id);
}

function beatYear(s,beat) {
  return beat.id==='career_postdoc' && s.jobs.taken?.term ? s.jobs.taken.term/12 : beat.when;
}

export function currentBeat(s) {
  const beat = epilogueBeats.find(b => b.id === s.epilogue?.beats?.[s.epilogue.index]) || null;
  if (beat?.id === 'patent_granted' && patentReader(s) && s.patent) {
    const patent = patentEpilogue(s);
    return { ...beat, patent, subject: 'Innovation Office', choices: patent.options };
  }
  if (beat?.id === 'career_postdoc') return {...beat,when:beatYear(s,beat)};
  if (beat?.id !== 'family_celebration') return beat;
  // A legacy save can acquire this promised visit after other years have passed.
  // Both the displayed date and the completed record use this same dated view.
  const elapsed = (s.epilogue.done || []).map(d => d.year).filter(Number.isFinite);
  return { ...beat, when: Math.max(beat.when, ...elapsed) };
}

function eligibleAdvisorNews(s) {
  const stage = s.advisor?.stage;
  return advisorNews.map((_, index) => index).filter(index =>
    index === 0 ? stage === 'pre_tenure' : index === 4 ? stage === 'late'
      : index === 3 ? ['newly_tenured', 'mid_career', 'late'].includes(stage) : true);
}

export function beatText(s, beat) {
  if (beat.id === 'family_celebration') return joined(t(beat.text), '\n\n', familyTravelTerms(s));
  const mate = activeLabmates(s)[0]?.name || t('a labmate');
  const accepted = s.projects.filter(p => p.status === 'Accepted');
  const venue = venueById[accepted.at(-1)?.venueId]?.name || t('a venue you know');
  const eligibleNews = eligibleAdvisorNews(s);
  // Old saves have no news ID: choose a stable fallback without consuming the run RNG.
  const savedNews = s.epilogue?.advisorNewsIndex;
  const news = Number.isInteger(savedNews) && eligibleNews.includes(savedNews)
    ? savedNews : eligibleNews[(s.seed >>> 0) % eligibleNews.length];
  return fill(s, t(beat.text))
    .replace('{labmate}', firstName(mate))
    .replace('{venue}', venue)
    .replace('{advisorNews}', t(advisorNews[news]));
}

export function answerBeat(s, choiceId) {
  const beat = currentBeat(s);
  if (!beat) throw new Error(t('There is nothing waiting.'));
  const choice = beat.choices.find(c => c.id === choiceId);
  if (!choice) throw new Error(t('That is not one of the things you could do.'));
  if (beat.id === 'family_celebration') finishFamilyCelebration(s, choiceId);
  const ep = s.epilogue;
  const pair=beat.patent ? playPatentEpilogue(s,choiceId) :
    beat.id==='student_email' && isReading(s) && applicantReply(s,choiceId);
  const line=pair?say(s,'',{pair}):fill(s,t(choice.line));
  if(pair) rememberSource(line,{pair});
  ep.done.push({ id: beat.id, year: beat.when, subject: t(beat.subject), line, ...(beat.patent ? { pair } : {}) });
  if (choice.effects?.citations) ep.citations += choice.effects.citations;
  if (choice.effects?.hope) effects(s, { hope: choice.effects.hope });
  if (choice.effects?.trust) effects(s, { trust: choice.effects.trust });
  if (choice.effects?.capital) effects(s, { academicCapital: choice.effects.capital });
  ep.note = line;
  ep.index++;
  if (beat.id === 'hooding' && choiceId !== 'skip') award(s, 'hooded');
  if (choice.final || ep.index >= ep.beats.length) { ep.finished = true; award(s, 'lifelong'); }
  return ep.note;
}
