import { cohortYear } from '../data/calendar.js';
import { schools, topics } from '../data/catalog.js';
import { isReading } from '../data/journey.js';
import { objectiveRun } from '../data/objectives.js';
import { dreamSchool } from '../data/school-list.js';
import { fileEvidence } from './applicant.js';
import { newInterview,storyStep,storyAnswer,archiveInterviews } from './interview-story.js';
import { UPDATE_SUBJECT, UPDATE_BODY, letters, volumeFor, seatsFor, acceptedNote, declinedNote, declinedMail } from '../data/decisions.js';
import { t, t as tr, provenanceOf } from '../i18n/index.js';
import { emailOpeners, emailFollowUps, studentOpeners, studentFlavor, interviewQuestions, visitQuestions, INTERVIEW_QUESTIONS } from '../data/threads.js';
import { recommenderPools, LETTERS_EXPECTED } from '../data/recommenders.js';
import { insiderNotes, poolsFor, NOTE_SOURCES } from '../data/insider.js';
import { firstNames, surnames } from '../data/names.js';
import { random, roll, clamp, pick, pickWeighted, jitter } from './probability.js';
import { assignOpenings, extendFaculty, effects, log, message, finish, lastName, firstName, fill, vars, newName, cadenceFor, joined, say } from './state.js';
import { openNext } from './events.js';

// ---- Preparation (fall 2027) ----
export function initPrep(s) {
  extendFaculty(s);
  const bg = s.player.profile.background;
  const pool = recommenderPools[bg] || recommenderPools.undergrad;
  const used = new Set();
  const name = () => { const n = newName(s); used.add(n); return n; };
  s.prep = {
    sop: bg === 'masters' ? 20 : 10, sopSteps: [], gre: null, waivers: false, waiverRolled: false, proceeded: false, researched: {},
    // Seven people you could ask, and Energy for perhaps four. The note is a true hint; the
    // numbers behind it are not shown, because you do not get to see them in life either.
    letters: pool.map((w, i) => ({
      id: `rec-${i}`, name: `${w.relation.includes('manager') || w.relation.includes('engineer') || w.relation.includes('director') || w.relation.includes('collaborator') ? '' : 'Prof. '}${name()}`.trim(),
      relation: w.relation, note: w.note,
      strength: clamp(jitter(s, w.base, 11)), reliability: clamp(jitter(s, w.rel, 14)),
      asked: false, reminded: false, status: 'pending',
    })),
  };
  s.threads = {};
  assignOpenings(s);
}
// A first letter is mandatory. An exhausted applicant can still send one awkward request.
export const emergencyLetter = s => s.player.stats.energy < 2 && !s.prep.letters.some(l => l.asked);
export const prepEnergy = s => s.player.stats.energy;
export function prepAction(s, id, target) {
  const p = s.prep, st = s.player.stats;
  const spend = (energy, money = 0) => { if (st.energy < energy) throw new Error(t('Not enough Energy ({n} needed). Rest is not available before applications; the deadline is.', { n: energy })); if (st.money < money) throw new Error(t('Not enough money.')); effects(s, { energy: -energy, money: -money }); };
  switch (id) {
    case 'sop_draft': if (p.sopSteps.includes('draft')) throw new Error(t('The statement is drafted. It has a journey.')); spend(6); p.sop = clamp(p.sop + 30); p.sopSteps.push('draft'); log(s, t('Drafted the statement of purpose. It uses the word “passion” twice, which is the legal limit.')); break;
    case 'sop_friend': if (!p.sopSteps.includes('draft')) throw new Error(t('Draft it first.')); if (p.sopSteps.includes('friend')) throw new Error(t('Your friend has read it. They have opinions; they are done.')); spend(4); { const ok = roll(s, .5 + (s.player.skills.writing - 50) / 150); p.sop = clamp(p.sop + (ok ? 18 : 8)); p.sopSteps.push('friend'); log(s, ok ? t('A friend cut the second paragraph. It was the best cut of your life.') : t('A friend asked what your research question is. An excellent question.')); } break;
    case 'sop_mentor': if (!p.sopSteps.includes('draft')) throw new Error(t('Draft it first.')); if (p.sopSteps.includes('mentor')) throw new Error(t('Your recommender already gave notes.')); spend(3); p.sop = clamp(p.sop + 15); p.sopSteps.push('mentor'); s.flags.sopRevised = true; log(s, t('Your strongest recommender returned the statement with 40 comments and one “nice.”')); break;
    case 'sop_specific': {
      if (!p.sopSteps.includes('draft')) throw new Error(t('Draft it first.'));
      if (p.sopSteps.includes('specific')) throw new Error(t('The statement already names a question. Naming two would be worse.'));
      spend(5);
      const read = Object.keys(p.researched).length;
      const gain = read >= 3 ? 14 : 6;
      p.sop = clamp(p.sop + gain);
      p.sopSteps.push('specific');
      log(s, read >= 3
        ? t('You cut “I am passionate about artificial intelligence” and wrote the actual question you want to answer, naming two people who are already answering it. Researching those programs is what made that paragraph possible.')
        : t('You replaced the passion sentence with a research question. It is a real question, but it is not aimed at anyone in particular yet — you have not read enough programs to aim it.'));
      break;
    }
    case 'sop_cut': {
      if (!p.sopSteps.includes('draft')) throw new Error(t('There is nothing to cut yet.'));
      if (p.sopSteps.includes('cut')) throw new Error(t('It is two pages. Cutting further would remove the argument.'));
      spend(4); p.sop = clamp(p.sop + 12); p.sopSteps.push('cut');
      log(s, t('Cut it from four pages to two. Everything you deleted was true, and none of it was doing any work.'));
      break;
    }
    case 'sop_reread': {
      if (!p.sopSteps.includes('draft')) throw new Error(t('Draft it first.'));
      const n = p.sopSteps.filter(x => x === 'reread').length;
      if (n >= 3) throw new Error(t('You have read it aloud three times. It is finished, and re-reading it now is a way of not sending it.'));
      spend(3); p.sop = clamp(p.sop + [8, 5, 3][n]); p.sopSteps.push('reread');
      log(s, [
        t('You read it aloud and heard the two sentences that were doing nothing. They are gone.'),
        t('You left it for a week and came back. One paragraph had been in the wrong place the entire time.'),
        t('Another pass. You changed four words and put one of them back.'),
      ][n]);
      break;
    }
    case 'gre': if (p.gre !== null) throw new Error(t('Already decided.')); if (target === 'skip') { p.gre = 'skipped'; log(s, t('Skipped the GRE. “Optional” is a word with a range of meanings.')); break; } spend(8, 220); { const score = clamp(Math.round(145 + s.player.skills.math / 5 + (random(s) - .5) * 8), 130, 170); p.gre = score; log(s, t('GRE done. Quant {score}. The test center chair was designed by a rival.', { score })); } break;
    case 'waiver': if (p.waiverRolled) throw new Error(t('Already requested.')); spend(3); p.waiverRolled = true; p.waivers = roll(s, .45 + (s.player.skills.communication - 50) / 150 + (st.money < 2500 ? .2 : 0)); log(s, p.waivers ? t('Fee waivers approved for most programs. A rare kindness from a portal.') : t('Fee waiver denied: your “demonstrated need” was not demonstrated on the right form.')); break;
    case 'letter_ask': { const l = p.letters.find(x => x.id === target); if (!l || l.asked) throw new Error(t('Already asked.')); if (emergencyLetter(s)) effects(s, { hope: -4 }); else spend(2); l.asked = true; log(s, t('Asked {name} ({relation}) for a letter. They said “of course,” which is a promise in a tone.', { name: l.name, relation: t(l.relation) })); } break;
    case 'letter_remind': { const l = p.letters.find(x => x.id === target); if (!l || !l.asked || l.reminded) throw new Error(t('Ask first; remind once.')); spend(2); l.reminded = true; l.reliability = clamp(l.reliability + 25); log(s, t('Reminded {name}. Politely. Twice, in one email.', { name: l.name })); } break;
    case 'research': {
      const school = schools.find(x => x.id === target);
      if (!school || p.researched[target]) throw new Error(t('Already researched.'));
      spend(1);
      // Three notes drawn from the pools this school's own numbers put it in. Two people can
      // describe the same department differently and both be telling the truth.
      const pools = poolsFor(school);
      const seen = new Set();
      const notes = [];
      for (let i = 0; i < 3; i++) {
        const pool = pools[Math.floor(random(s) * pools.length)];
        const avail = insiderNotes[pool].filter(x => !seen.has(x));
        if (!avail.length) continue;
        const line = pick(s, avail);
        seen.add(line);
        notes.push({ line, from: pick(s, NOTE_SOURCES) });
      }
      p.researched[target] = { notes };
      log(s, t('Read up on {school}: the website, a forum thread, and someone who actually goes there.', { school: school.name }));
      break;
    }
    case 'proceed': if (!p.letters.some(l => l.asked)) throw new Error(t('Ask at least one recommender first. Letters do not write themselves; recommenders barely do.')); p.proceeded = true; s.phase = 'application'; effects(s, { energy: 15 }); log(s, t('December. The portals open. The portals are slow.')); message(s, 'GradApply', t('Application season is open'), t('Most deadlines are December 15. Your fee per application is ${fee}. Naming a professor routes your file.', { fee: applicationCost(s, 'generic', false).money }), null); break;
    default: throw new Error(t('Unknown preparation step.'));
  }
}

// ---- Guidance ----------------------------------------------------------------
// The single next thing worth doing, named plainly, with the button that does it. A new player
// should never have to guess what this screen wants; the difficulty is meant to be the choices,
// not the interface.
export function nextStep(s) {
  if (unopenedDecisions(s).length) {
    return { title: t('There are updates on your applications'),
      detail: t('{n} of them, each behind its own login. Open them one at a time; that is how they arrive.', { n: unopenedDecisions(s).length }),
      cta: null };
  }
  const p = s.prep;
  if (s.phase === 'prep') {
    if (s.player.stats.energy < 6 && p.letters.some(l => l.asked))
      return { title: t('You are nearly out of Energy. Go to the programs.'), detail: t('December restores up to 15 Energy.'), action: 'prep', id: 'proceed', label: t('Proceed to applications →') };
    if (!p.sopSteps.includes('draft') && s.player.stats.energy >= 6)
      return { title: t('Start by drafting your statement of purpose'), detail: t('It is the one document every program reads. Everything else on this screen improves it or supports it.'), action: 'prep', id: 'sop_draft', label: t('Draft the statement (−6 Energy)') };
    if (!p.letters.some(l => l.asked))
      return { title: t('Ask someone for a recommendation letter'), detail: t('Programs want three. Pick people who actually remember your work — the note under each name is a real hint.'), action: 'prep-section', id: 'letters', label: t('Recommendation letters') };
    if (Object.keys(p.researched).length < 3)
      return { title: t('Research a few programs before you write about them'), detail: t('One Energy each, and it tells you what people who are actually there say. It also makes your statement specific, which is worth more than anything else you can do to it.'), action: 'prep-section', id: 'advisors', label: t('Prospective advisors') };
    if (!p.sopSteps.includes('specific'))
      return { title: t('Name the actual research question in your statement'), detail: t('You have read enough programs to aim it now. This is the single largest improvement left.'), action: 'prep', id: 'sop_specific', label: t('Name the question (−5 Energy)') };
    if (p.letters.filter(l => l.asked).length < LETTERS_EXPECTED)
      return { title: t('You are short of letters'), detail: t('Most programs want three. Two is a file with a hole in it.'), action: 'prep-section', id: 'letters', label: t('Recommendation letters') };
    if (p.gre === null)
      return { title: t('Decide about the GRE'), detail: t('“Optional” is a word with a range of meanings. Exam-style programs still peek at it; everyone else genuinely does not care.'), action: 'prep-section', id: 'logistics', label: t('Tests & fees') };
    if (s.player.stats.energy > 12)
      return { title: t('Keep improving the statement, or go to the programs'), detail: t('Every remaining Energy point is worth more in the statement than it is in December. But you can leave now if you would rather spread the applications wider.'), action: 'prep', id: 'proceed', label: t('Proceed to applications →') };
    return { title: t('You are nearly out of Energy. Go to the programs.'), detail: t('Nothing left here is worth the last of it. December is where the money goes.'), action: 'prep', id: 'proceed', label: t('Proceed to applications →') };
  }
  if (s.phase === 'application') {
    if (!s.applications.length)
      return { title: t('Apply to your first program'), detail: t('Pick a professor of interest in the row, then press Apply. Aim for four to eight programs across the odds range — some you should get, some you probably will not.'), action: null, label: t('Choose a professor in a row below, then Apply') };
    if (s.applications.length < 4)
      return { title: t('Apply to a few more'), detail: t('{n} so far. One acceptance is all you need, and nobody can tell you in advance which one it will be.', { n: s.applications.length }), action: null, label: t('Keep applying, or submit what you have') };
    return { title: t('Submit, and then wait'), detail: t('{n} applications is a reasonable spread. After this it is out of your hands until March, which is the hardest part.', { n: s.applications.length }), action: 'admissions', id: null, label: t('Submit and wait →') };
  }
  if (s.phase === 'interviews') {
    const pending = s.applications.filter(a => a.interview && !a.interview.done);
    if (pending.length) {
      const detail=pending[0].interview.story ? say(s,'',{pair:[
        'Choose how to prepare, then take two or three questions. Some departments call back.',
        '先选怎么准备，再答两三道题。有些系还会约二面。']}) :
        t('A short video call with your professor of interest: four questions. Answer honestly — they are better at spotting a rehearsed answer than you are at giving one.');
      return { title: t('You have {n} interview(s) waiting', { n: pending.length }), detail, action: null, label: t('Press “Join the call” on a row below') };
    }
    return { title: t('Nothing to do but wait'), detail: t('Decisions arrive in March. Waitlists move in April. The portal has one button and it is Refresh.'), action: 'decisions', id: null, label: t('Refresh the portal →') };
  }
  if (s.phase === 'admissions') {
    if (cycleComplete(s)) return { title: t('This cycle is over'), detail: s.flags.secondCycle ? t('Two cycles. The portals are finally out of questions.') : t('Keep your statement, letters and research. Make a new shortlist in October.'), action: 'close-cycle', label: s.flags.secondCycle ? t('Read the ending') : t('Apply again in October →') };
    if (!s.offers.length)
      return { title: t('No offers yet'), detail: t('If anything is waitlisted, April can still move. If not, this is a year that did not work, and that is a far more common story than the internet suggests.'), action: null, label: '' };
    return { title: t('Visit, ask questions, then choose'), detail: t('An advisor matters more than a ranking, and you cannot tell which is which from a website. Ask the professor, and ask their students — the students are the ones who will tell you the truth, tiredly.'), action: null, label: t('Use “Talk to the professor” and “Ask a current student”') };
  }
  return null;
}

// ---- Email threads with prospective advisors ----
const threadLine = (from, text) => ({ from, text, i18n: provenanceOf(text) });
const silence = '(no reply. Eleven days pass. Then twelve.)';
export const threadHasReply = thread => thread?.replied ?? !!thread?.messages?.some(m => m.from === 'them' && m.text !== silence);
const openingsLine = a => a.openings === 0 ? t('I am not taking students this year, though the committee may still route your file to me.') : a.openings === 1 ? t('I am taking one student this year.') : t('I am taking one or two students this year.');
const fundingWord = a => a.funding > 70 ? t('not a concern') : a.funding > 45 ? t('fine for the first two years') : t('tight; first-years usually TA');
function hintFor(s, a, trait) {
  const lines = { caring: a.caring > 60 ? t('they’ll cover for you in a pinch') : a.caring < 40 ? t('they ask how the paper is doing') : t('they check in once in a while'), availability: a.availability > 65 ? t('they read drafts the same day') : a.availability < 35 ? t('email is a void; catch them in the hallway') : t('they are reachable if you know which app'), toxicity: a.toxicity > 55 ? t('two students left last year and nobody says why') : a.toxicity < 25 ? t('nobody has left the lab angry') : t('they have moods; learn the calendar'), management: a.management > 65 ? t('every project has a date by which it is cut or shipped') : a.management < 35 ? t('they have never finished a project on the original plan') : t('about half the meetings have an agenda'), funding: a.funding > 65 ? t('summer is covered and nobody has to ask') : a.funding < 35 ? t('the third year is a teaching year, for everyone, every time') : t('there is money for two of the three things you will want'), ambition: a.ambition > 65 ? t('they aim everything at the top venue and take the rejections personally') : a.ambition < 35 ? t('they would rather it be right than be first, which costs you a year and buys you a chapter') : t('they pick the venue by who is reviewing that cycle') };
  const cadence = cadenceFor(a);
  const pool = (trait === 'meetings' ? [t('one-on-ones are {oneOnOne}; group meetings are {group}. That is the calendar, at least', { oneOnOne: t(cadence.oneOnOne), group: t(cadence.group) })]
    : trait && lines[trait] ? [lines[trait]] : Object.values(lines)).filter(Boolean);
  const line = pick(s, pool);
  if (!line) return '';
  a.known = [...(a.known || []), line].filter((x, i, arr) => arr.indexOf(x) === i);
  return line;
}
export function email(s, advisorId, templateId) {
  const a = s.advisors.find(x => x.id === advisorId); if (!a) throw new Error(t('No such professor.'));
  const key = `${advisorId}:email`;
  const t = s.threads[key] || (s.threads[key] = { kind: 'email', advisorId, schoolId: a.schoolId, messages: [], stage: 0, followUp: null, done: false });
  if (t.done) throw new Error(tr('This thread has run its course. Faculty inboxes are finite; yours is not.'));
  const fill = txt => vars(txt, { last: lastName(a.name), topic: topics[a.topic], student: t.student || 'a student', openingsLine: openingsLine(a), fundingWord: fundingWord(a), ...(txt.includes('{hint}') ? { hint: hintFor(s, a) } : {}) });
  if (t.stage === 0) {
    const tpl = emailOpeners.find(x => x.id === templateId); if (!tpl) throw new Error(tr('Choose a template.'));
    if (s.player.stats.energy < tpl.cost) throw new Error(tr('Not enough Energy ({n}).', { n: tpl.cost }));
    effects(s, { energy: -tpl.cost });
    t.messages.push(threadLine('you', fill(tpl.text)));
    let pool = tpl.outcomes;
    if (tpl.check) { const val = s.player.skills[tpl.check.skill]; const ok = roll(s, clamp(.5 + (val - tpl.check.difficulty) / 110, .1, .9)); pool = ok ? tpl.success : tpl.failure; }
    const o = pickWeighted(s, pool, x => x.w);
    t.replied = o.reply !== null;
    if (o.effect?.student) { t.student = newName(s); s.threads[`${advisorId}:student`] = { kind: 'student', advisorId, schoolId: a.schoolId, student: t.student, messages: [threadLine('them', tr('Hi! {name} said you had questions. Ask away — I have twelve minutes and a strong opinion.', { name: lastName(a.name) }))], asked: [], done: false }; }
    if (o.reply === null) { t.messages.push(threadLine('them', tr(silence))); t.done = true; log(s, tr('Emailed {name}. Silence, professionally delivered.', { name: lastName(a.name) })); }
    else { t.messages.push(threadLine('them', fill(tr(o.reply)))); a.fitBonus = (a.fitBonus || 0) + (o.effect?.fit || 0); if (o.effect?.openings) a.openingsKnown = true; if (o.effect?.hint) hintFor(s, a); if (o.effect?.followUp) { t.followUp = o.effect.followUp; t.stage = 1; } else t.done = true; log(s, tr('Emailed {name}: {how}', { name: lastName(a.name), how: o.effect?.fit > 0 ? tr('a real reply.') : tr('a reply, technically.') })); }
    return t;
  }
  const fu = (emailFollowUps[t.followUp] || []).find(x => x.id === templateId); if (!fu) throw new Error(tr('Choose a follow-up.'));
  if (s.player.stats.energy < fu.cost) throw new Error(tr('Not enough Energy ({n}).', { n: fu.cost }));
  effects(s, { energy: -fu.cost });
  t.messages.push(threadLine('you', fu.label));
  t.messages.push(threadLine('them', fill(fu.reply)));
  a.fitBonus = (a.fitBonus || 0) + (fu.effect?.fit || 0);
  t.done = true;
  log(s, tr('Followed up with {name}.', { name: lastName(a.name) }));
  return t;
}
export function askStudentThread(s, advisorId, questionId) {
  const a = s.advisors.find(x => x.id === advisorId);
  const t = s.threads[`${advisorId}:student`];
  if (!a || !t) throw new Error(tr('No student contact for this lab yet.'));
  const q = studentOpeners.find(x => x.id === questionId); if (!q) throw new Error(tr('Choose a question.'));
  if (t.asked.includes(q.id)) throw new Error(tr('Already asked.'));
  if (s.player.stats.energy < q.cost) throw new Error(tr('Not enough Energy ({n}).', { n: q.cost }));
  effects(s, { energy: -q.cost });
  t.asked.push(q.id);
  const truthful = random(s) < .8;
  const line = truthful ? hintFor(s, a, q.reveal) : pick(s, [tr('it depends on the year, honestly'), tr('the lab moves extremely fast'), tr('you need to be very independent')]);
  t.messages.push(threadLine('you', q.label));
  t.messages.push(threadLine('them', joined(pick(s, studentFlavor), line, tr('.'))));
  if (t.asked.length >= 3) t.done = true;
  log(s, tr('A student in {name}’s lab said: {line}.', { name: lastName(a.name), line }));
  return t;
}

// ---- Applications and decisions ----
export function applicationQuality(s, application) {
  const p = s.prep;
  const letters = p.letters.filter(l => l.asked);
  const letterScore = letters.length ? letters.reduce((a, l) => a + l.strength, 0) / Math.max(3, letters.length) : 20;
  return clamp(.75 + (p.sop - 50) / 220 + (letterScore - 55) / 260 + (application.effort === 'tailored' ? .08 : 0) + (s.flags.sopRevised ? .05 : 0), .5, 1.30);
}
// Six automatically tailored files otherwise all benefit from the desktop's
// generous odds for players who may only afford one application. Committees
// in this mode look for different evidence in those six copies of the file.
function committeeFit(s,school,poi,materials) {
  const {math,research,coding,writing}=s.player.skills;
  const evidence=school.structure==='exam'?math:(research+coding)/2;
  const letters=s.prep.letters.filter(l=>l.asked);
  const strongest=Math.max(0,...letters.map(l=>l.strength));
  const opening=s.journey.pages.find(p=>p.kind==='statement')?.choice;
  const specific=opening==='specific' && poi?.topic===s.player.profile.topic && s.prep.researched?.[school.id];
  const clear=opening==='friend' && s.prep.sopSteps.includes('friend');
  const pitch=specific ? .06 : clear ? clamp(writing/900,.03,.09) : 0;
  const changed=s.flags.secondCycle && s.journey.pages.some(p=>p.key==='route0' && p.choice!==s.story.route);
  return clamp(.405+(evidence-55)/300+(strongest-60)/250+pitch+(changed ? .055 : 0)+materials,.28,.82);
}
export function admissionChance(s, school, application = { effort: 'generic', contact: false, poiId: null }) {
  const skills = s.player.skills;
  // Compressed deliberately: who you already were matters less than what you did with the autumn.
  // With a wide range here, raw starting skill drowned out preparation and the optimal play was to
  // skip the whole prep phase and spray applications, which is the opposite of the point.
  const raw = (skills.research * .4 + skills.writing * .25 + skills.math * .2 + skills.communication * .15);
  const strength = .82 + clamp(raw, 0, 100) / 250;
  const topic = s.player.profile.topic;
  const fit = school.topics[0] === topic ? 1.3 : school.topics.includes(topic) ? 1.1 : .85;
  const poi = application.poiId ? s.advisors.find(a => a.id === application.poiId) : null;
  const demand = poi ? (poi.openings === 0 ? .55 : poi.openings === 1 ? 1 : 1.1) * (1 + (poi.fitBonus || 0)) : .95;
  const gre = s.prep?.gre && s.prep.gre !== 'skipped' ? (school.structure === 'exam' ? 1 + (s.prep.gre - 158) / 100 : 1) : (school.structure === 'exam' ? .96 : 1);
  // Tailoring is how you get into a selective programme and wasted effort on a safety: a committee
  // reading three hundred files for eight places is the only one looking for whether you read them.
  const tailored = application.effort === 'tailored'
    ? 1 + Math.max(0, school.prestige - 68) / 80
    : 1 - Math.max(0, school.prestige - 80) / 260;
  const materials=objectiveRun(s)?fileEvidence(s,school,poi):0;
  const committee = isReading(s) ? committeeFit(s,school,poi,materials) : 1+materials;
  // Spend a second pass targeting one lab. Other copies receive a lighter
  // edit, not an extra fee. An unstarred file keeps the original chances.
  const dream=dreamSchool(s);
  const attention=!dream?1:dream===school.id?1.32:.95;
  return clamp(school.baseline * strength * fit * applicationQuality(s, application) * demand * gre * tailored * committee
    * attention * (application.contact ? 1.04 : 1) * (s.flags.interviewed ? 1.03 : 1) * (s.flags.backupLetter ? .95 : 1), .02, .9);
}
export const applicationCost = (s, effort, contact) => ({ money: s.prep?.waivers ? 0 : 90, energy: (effort === 'tailored' ? 6 : 4) + (contact ? 2 : 0) });
export function apply(s, a) {
  const school = schools.find(x => x.id === a.schoolId);
  if (!school || !['generic', 'tailored'].includes(a.effort) || s.applications.some(x => x.schoolId === school.id)) throw new Error(t('Choose a school you have not applied to.'));
  const poi = s.advisors.find(x => x.id === a.poiId && x.schoolId === school.id) || s.advisors.find(x => x.schoolId === school.id);
  const contact = !!a.contact && !!s.threads?.[`${poi.id}:email`]?.messages?.length;
  const cost = applicationCost(s, a.effort, contact);
  if (s.player.stats.money < cost.money || s.player.stats.energy < cost.energy) throw new Error(t('Not enough Money or Energy for that application.'));
  effects(s, { money: -cost.money, energy: -cost.energy });
  s.applications.push({ schoolId: school.id, effort: a.effort, contact, poiId: poi.id, status: 'submitted' });
  log(s, t('Applied to {school} (POI: {poi}).', { school: school.name, poi: lastName(poi.name) }));
  let next = { 1: 'fee', 3: 'letter' }[s.applications.length];
  if (next === 'letter') {
    const outstanding = s.prep.letters.find(l => l.asked && l.status === 'pending');
    s.applicationLetterId = outstanding?.id || null;
    if (!outstanding) next = null;
  }
  if (next && !s.prep.waivers) { s.eventQueue.push(next); s.eventReturn = 'plan'; openNext(s); }
  else if (next === 'letter') { s.eventQueue.push(next); s.eventReturn = 'plan'; openNext(s); }
}
export function submitAll(s) {
  if (!s.applications.length) throw new Error(t('Apply to at least one program first.'));
  // Letters arrive (or not) at the deadline.
  for (const l of s.prep.letters) if (l.asked && !['on time', 'late'].includes(l.status)) { l.status = roll(s, l.reliability / 100) ? 'on time' : 'late'; if (l.status === 'late') l.strength = clamp(l.strength - 15); }
  const late = s.prep.letters.filter(l => l.status === 'late');
  if (late.length) log(s, t('{names} submitted late. The portal accepted it with a red timestamp.', { names: late.map(l => l.name).join(t(' and ')) }));
  // The first cycle of an older save may already have recorded calls.
  // Don't mix editions on a retry: the yearbook replays the whole file.
  if(objectiveRun(s) && s.flags.secondCycle && s.journey.interviewEdition===undefined &&
    s.journey.pages.some(p=>p.kind==='interview' && p.round==null)) s.journey.interviewEdition=0;
  const story=objectiveRun(s) && s.journey.interviewEdition!==0;
  const dream=dreamSchool(s);
  for (const app of s.applications) {
    const school = schools.find(x => x.id === app.schoolId);
    app.chance = admissionChance(s, school, app);
    const target=school.id===dream;
    // A personal pitch to a matching lab can earn a conversation even
    // at programs that normally decide on the file alone.
    const match=story && target && s.advisors.find(a=>a.id===app.poiId)?.topic===s.player.profile.topic;
    const invited=(school.prestige>78 || match) && roll(s,target ? .65 : .45);
    app.interview = invited
      ? story ? newInterview(s,app,school) : { questions: [], step: 0, delta: 0, done: false, qs: pickInterview(s, app) }
      : null;
    app.status = app.interview ? 'interview' : 'under review';
  }
  s.phase = 'interviews';
  effects(s, { energy: 30, stress: -5 });
  log(s, t('Winter break. You sleep like an undergraduate for two weeks and wake up an applicant again.'));
  const invites = s.applications.filter(a => a.interview);
  log(s, invites.length ? t('Applications submitted. {n} interview invitation(s) arrive in January.', { n: invites.length }) : t('Applications submitted. No interviews; some programs decide from the file alone.'));
  for (const app of invites) { const school = schools.find(x => x.id === app.schoolId); const poi = s.advisors.find(x => x.id === app.poiId); message(s, t('{school} Admissions', { school: school.name }), t('Interview request — {school}', { school: school.name }), t('{name} would like to schedule a 30-minute video interview. Please indicate availability using the attached spreadsheet, which does not open.', { name: poi.name }), null); }
}

// Who is asking decides what gets asked. A Tenured Warlord asks the sweaty ones; the intrusive
// questions are gated on toxicity, because they are asked by people who do not think they are being
// anything other than practical. "Do you have any questions for me?" always goes last, because it
// always does.
export function pickInterview(s, app) {
  const poi = s.advisors.find(a => a.id === app.poiId);
  const arch = poi?.archetype || 'parent';
  const tox = poi?.toxicity ?? 40;
  const intl = s.player.profile.international;
  const pool = interviewQuestions.filter(q => {
    if (q.last) return false;
    if (q.international && !intl) return false;
    if (q.archetypes && !q.archetypes.includes(arch)) return false;
    if (q.intrusive && tox < 45) return false;
    if (q.harsh && tox < 32) return false;
    return true;
  });
  const weight = q => (q.archetypes ? 2.4 : 1) * (q.harsh ? .5 + tox / 90 : 1) * (q.intrusive ? .3 + tox / 140 : 1);
  const chosen = [];
  const left = [...pool];
  while (chosen.length < INTERVIEW_QUESTIONS - 1 && left.length) {
    const total = left.reduce((a, q) => a + weight(q), 0);
    let r = random(s) * total;
    let i = 0;
    while (i < left.length - 1 && (r -= weight(left[i])) > 0) i++;
    chosen.push(left.splice(i, 1)[0].id);
  }
  const closer = interviewQuestions.find(q => q.last);
  return [...chosen, ...(closer ? [closer.id] : [])];
}

// The question in front of you, for both the UI and the answer handler.
export const interviewStep = app => {
  if(app?.interview?.story) return storyStep(app);
  const ids = app?.interview?.qs;
  if (!ids) return interviewQuestions[app?.interview?.step ?? 0];
  const id = ids[app.interview.step];
  return id ? interviewQuestions.find(q => q.id === id) : null;
};

export function interviewAnswer(s, schoolId, optionId) {
  const app = s.applications.find(a => a.schoolId === schoolId && a.interview && !a.interview.done); if (!app) throw new Error(t('No interview pending there.'));
  const poi = s.advisors.find(x => x.id === app.poiId);
  if(app.interview.story) {
    storyAnswer(s,app,optionId);
    if(app.interview.done) interviewSummary(s,poi,app.interview.delta);
    return app;
  }
  const q = interviewStep(app); if (!q) throw new Error(t('The interview is over.')); const o = q.options.find(x => x.id === optionId); if (!o) throw new Error(t('Choose an answer.'));
  let good = true;
  if (o.check) { const val = o.check.skill ? s.player.skills[o.check.skill] : s.player.stats[o.check.stat]; good = roll(s, clamp(.5 + (val - o.check.difficulty) / 110, .1, .9)); }
  const delta = good ? o.good : o.bad;
  app.interview.delta += delta;
  let reply = good ? o.goodReply : o.badReply;
  if (o.reveal && good) reply = vars(reply, { hint: hintFor(s, poi, o.reveal) });
  app.interview.questions.push({ them: q.them, you: o.label, reply, i18nThem: provenanceOf(q.them), i18nYou: provenanceOf(o.label), i18nReply: provenanceOf(reply) });
  app.interview.step++;
  if (app.interview.step >= (app.interview.qs?.length ?? interviewQuestions.length)) {
    app.interview.done = true;
    app.status = 'under review';
    // A call puts you on the short list. Four good answers can move a
    // long-shot file, even at a school where few applicants get that far.
    const delta=app.interview.delta;
    app.chance = clamp(isReading(s) ? app.chance+.07+delta*.85 : app.chance*(1+delta*2.6), .02, .94);
    interviewSummary(s,poi,delta);
  }
  return app;
}
function interviewSummary(s,poi,delta) {
  log(s, t('Interview with {name} finished. {how}', { name: lastName(poi.name), how: delta > .05 ? t('It went well.') : delta < 0 ? t('It went.') : t('It was fine, in the way of dentists.') }));
}
// A cycle that produces nothing costs you a year, not the save file.
//
// Following the game's own advice ended the run outright in 40–79% of seeds, about twenty minutes
// in, with the only way forward being the setup wizard. That is the single most likely way a
// session ends, and it ends it on the phase with the least gameplay in it. So: the first failure
// is a year — you keep the statement, the letters, the people you emailed and everything you
// learned about what a long shot looks like — and only the second one is an ending.
function anotherCycle(s) {
  // A pre-map application save might reach its second fall without
  // reloading. The new labs must already exist when the map opens.
  extendFaculty(s);
  archiveInterviews(s);
  s.cycles = (s.cycles || 1) + 1;
  s.phase = 'prep';
  s.applications = [];
  s.offers = [];
  s.flags.secondCycle = true;
  s.april = false;
  if (s.prep) s.prep.proceeded = false;
  effects(s, { energy: 30, hope: -12, confidence: -6, money: 1200 });
  log(s, t('It’s October again. You still have the statement and letters. This time you know which schools are a reach.'));
  message(s, t('You, last spring'), t('Notes for next time'), t('I saved the statement and the letters. My advice for December is to read the lab pages before falling in love with a school. A building has never answered my email.'), null, 'inbox');
  return s;
}

export function decisions(s) {
  if (s.applications.some(a => a.interview && !a.interview.done)) throw new Error(t('Finish your interviews first. They are on the calendar; the calendar is on your wall.'));
  s.phase = 'admissions';
  s.april = false;
  for (const app of s.applications) {
    const school = schools.find(x => x.id === app.schoolId);
    const r = random(s) * (.7 + random(s) * .6);
    app.accepted = r < app.chance;
    app.waitlisted = !app.accepted && r < app.chance + .12;
    app.status = app.accepted ? 'admitted' : app.waitlisted ? 'waitlisted' : 'rejected';
    if (app.accepted) { s.offers.push(school.id); const poi = s.advisors.find(x => x.id === app.poiId); app.funding = poi.fellowship ? 'fellowship' : poi.funding > 55 ? 'RA' : 'TA'; }
    // The letter is not in the email. The email says there is an update, in a subject line drained
    // of every trace of what it is, and the decision is behind a login — which is how it actually
    // arrives and where the whole feeling of the phase lives. `opened` gates the reveal.
    app.opened = false;
    message(s, t('{school} Admissions', { school: school.name }), t(UPDATE_SUBJECT),
      fill(s, t(UPDATE_BODY, { school: school.name })), 'gradapply-status', 'inbox', 'decision');
    app.updateId = s.inbox[0].id;
  }
  effects(s, { energy: 18 });
  log(s, t('March. {n} portal updates. The subject lines are identical.', { n: s.applications.length }));
}

// Even an all-rejection cycle gets its letters. A declined last offer reaches
// the same exit as a closed waitlist. Never clear a decision behind its dialog.
export const cycleComplete = s => s.phase === 'admissions' && s.applications.length > 0 &&
  !s.offers.length && s.applications.every(a => a.opened && ['declined', 'rejected', 'withdrawn'].includes(a.status));
export function closeCycle(s) {
  if (!cycleComplete(s)) throw new Error(t('Read your updates first.'));
  if (!s.flags.secondCycle) return anotherCycle(s);
  if (isReading(s)) {
    const lost=s.journey.pages.findLast(p=>p.kind==='correction' && ['denied','released'].includes(p.result));
    const title=lost?['The saved PDF','保存下来的 PDF']:['The year after','第二年以后'];
    const body=lost?.key==='april'?
      ['Two cycles. No funded place. You keep the offer PDF next to a screenshot of the family chat. For fourteen minutes everything had worked out.',
        '申请了两轮，还是没有拿到有资助的名额。录取信和家庭群的截图存在同一个文件夹里。有那么十四分钟，所有事情都有了着落。']:
      lost?
      ['Two cycles. No funded place. You keep the letter that began “Congratulations.” For a little while, you knew which city you were moving to.',
        '申请了两轮，还是没有拿到有资助的名额。你留下了那封以“恭喜”开头的信。至少有那么一会儿，你知道自己要搬去哪个城市。']:
      ['Two cycles. No offers. In November a friend asks if you’ll read their statement. You cut the word “passion” twice and leave the question you wish someone had asked you.',
        '两轮申请，都没有录取。十一月，朋友请你帮忙看文书。你删掉了两处“热爱”，在页边写下一个当初希望有人问过你的问题。'];
    finish(s,'no_offer',say(s,'',{pair:title}),say(s,'',{pair:body}));
    s.ending.pairs={title,body};
    s.noticeI18n=s.history.at(-1).i18n={pair:title};
    return;
  }
  finish(s, 'no_offer', t('Not This Cycle'), t('Two cycles. No place you are taking this fall. Your story can take another route.'));
}

// Opening the portal on one application. The decision was made in decisions(); this is the moment
// the player learns it, which is a different moment and the one that matters.
export function openDecision(s, schoolId) {
  const app = s.applications.find(a => a.schoolId === schoolId);
  if (!app || !app.status || DECIDED_NOT.includes(app.status)) throw new Error(t('There is no update on that one yet.'));
  if (app.opened) throw new Error(t('You have read that one.'));
  app.opened = true;
  const school = schools.find(x => x.id === schoolId);
  const poi = s.advisors.find(x => x.id === app.poiId);
  const kind = app.status === 'admitted' ? (app.fromWaitlist ? 'waitlistYes' : 'accept')
    : app.status === 'waitlisted' ? 'waitlist' : (app.wasWaitlisted ? 'waitlistNo' : 'reject');
  const L = letters[kind];
  const term = cohortYear(s);
  const vars = {
    school: school.name, year: `${term}–${String(term+1).slice(-2)}`, poi: poi ? t('Prof. {name}', { name: lastName(poi.name) }) : t('Graduate Admissions'),
    funding: app.funding === 'fellowship' ? t('first-year fellowship') : app.funding === 'RA' ? t('research assistantship') : t('teaching assistantship'),
    stipend: (school.stipend * 12).toLocaleString('en-US'), volume: String(volumeFor(school)), seats: String(seatsFor(school)),
  };
  const after = pick(s, L.after);
  app.letter = { kind, head: L.head, body: L.body, signed: L.signed, after, vars, term, fundingId: app.funding, poiName: poi ? lastName(poi.name) : null };
  const update = s.inbox.find(m => m.id === app.updateId);
  if (update) {
    update.read = true;
    update.action = null;
    update.decision = { schoolId, letter: app.letter };
  }
  // The first one you open is the one you remember opening.
  if (!s.flags.firstDecision) { s.flags.firstDecision = true; effects(s, { stress: 6 }); }
  effects(s, app.status === 'admitted' ? { hope: 9, confidence: 5, stress: -6 } : app.status === 'waitlisted' ? { hope: -1, stress: 3 } : { hope: -4, confidence: -3, stress: 4 });
  if(dreamSchool(s)===schoolId)
    effects(s,app.status==='admitted'?{hope:4,confidence:2}:app.status==='waitlisted'?{stress:2}:{hope:-2,stress:2});
  log(s, t(after));
  return app;
}

// A sealed decision. An interview invitation is not one: it excluded 'submitted' and 'under review'
// but not 'interview', so the Status screen offered a "View update" button for every school that
// had merely called you — and with the phase guard fixed those buttons would open an invitation as
// a rejection. The gate and the strip that renders it now use the same definition.
const DECIDED_NOT = ['submitted', 'under review', 'interview'];
export const unopenedDecisions = s => s.applications.filter(a => a.status && !DECIDED_NOT.includes(a.status) && !a.opened);

// Saying yes, or saying no, in the place you actually say it: a form with a text box marked
// "Reason (optional)" that everybody leaves empty.
export function answerOffer(s, schoolId, yes) {
  const school = schools.find(x => x.id === schoolId);
  if (!school || !s.offers.includes(schoolId)) throw new Error(t('That one did not make you an offer.'));
  if (!yes) {
    s.offers = s.offers.filter(id => id !== schoolId);
    const app = s.applications.find(a => a.schoolId === schoolId);
    if (app) { app.status = 'declined'; app.declined = true; }
    message(s, t('{school} Admissions', { school: school.name }), t('Re: your decision — {school}', { school: school.name }), t(declinedMail), null, 'inbox');
    log(s, t(declinedNote));
    return null;
  }
  log(s, t(acceptedNote));
  return school;
}

export function waitForApril(s) {
  const wl = s.applications.filter(a => a.waitlisted && !a.resolved);
  if (!wl.length) throw new Error(t('Nothing is pending on a waitlist.'));
  s.april = true;
  for (const app of wl) {
    app.resolved = true;
    const school = schools.find(x => x.id === app.schoolId);
    // April resolves the same way March did: a notification, and the answer behind a login.
    if (roll(s, .35)) {
      app.accepted = true; app.waitlisted = false; app.status = 'admitted'; app.fromWaitlist = true; app.opened = false;
      s.offers.push(school.id); app.funding = 'TA';
      message(s, t('{school} Admissions', { school: school.name }), t(UPDATE_SUBJECT), fill(s, t(UPDATE_BODY, { school: school.name })), 'gradapply-status', 'inbox', 'decision');
    }
    else {
      app.status = 'rejected'; app.wasWaitlisted = true; app.opened = false;
      message(s, t('{school} Admissions', { school: school.name }), t(UPDATE_SUBJECT), fill(s, t(UPDATE_BODY, { school: school.name })), 'gradapply-status', 'inbox', 'decision');
    }
    app.updateId = s.inbox[0].id;
  }
}
export function visit(s, advisorId, questionId) {
  const a = s.advisors.find(x => x.id === advisorId);
  if (!a || !s.offers.includes(a.schoolId)) throw new Error(t('Visit days are for schools that admitted you.'));
  const key = `${advisorId}:visit`;
  const t = s.threads[key] || (s.threads[key] = { kind: 'visit', advisorId, schoolId: a.schoolId, messages: [threadLine('them', tr('“Thanks for coming out. The weather is not usually like this.” The weather is exactly like this.'))], asked: [], done: false });
  const q = visitQuestions.find(x => x.id === questionId); if (!q) throw new Error(tr('Choose a question.'));
  if (t.asked.includes(q.id)) throw new Error(tr('Already asked.'));
  if (s.player.stats.energy < 3) throw new Error(tr('Not enough Energy. Visit days are long; the coffee is short.'));
  effects(s, { energy: -3 });
  t.asked.push(q.id);
  t.messages.push(threadLine('you', q.label));
  t.messages.push(threadLine('them', q.replies[q.select(a)]));
  if (q.reveal) { a.revealedTraits = [...(a.revealedTraits || []), q.reveal]; }
  if (t.asked.length >= 3) t.done = true;
  log(s, tr('Visit day at {school}: asked {name} about {topic}.', { school: schools.find(x => x.id === a.schoolId).name, name: lastName(a.name), topic: tr(q.id) }));
  return t;
}
export function askStudentVisit(s, advisorId) {
  const a = s.advisors.find(x => x.id === advisorId);
  if (!a || !s.offers.includes(a.schoolId)) throw new Error(t('You can only ask about advisors at schools that admitted you.'));
  if (a.revealed >= a.hints.length) throw new Error(t('The students have told you everything they are willing to say.'));
  if (s.player.stats.energy < 4) throw new Error(t('Not enough Energy to make small talk.'));
  effects(s, { energy: -4 });
  a.revealed++;
  log(s, t('A student in {name}’s lab: “{hint}”', { name: lastName(a.name), hint: t(a.hints[a.revealed - 1]) }));
}
