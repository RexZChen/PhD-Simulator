// The letters. Four minimum for anything academic, and the one thing about your file you
// are structurally forbidden from checking.
import { t } from '../i18n/index.js';
import { LETTERS_REQUIRED, supervisorSigned, writerKinds, askLines, packetVerdicts, darkHorseLines, RANK_NOTE } from '../data/letters.js';
import { ACADEMIC } from '../data/tracks.js';
import { contactKinds } from '../data/network.js';
import { random, roll, clamp, pick } from './probability.js';
import { effects, log, message, award, lastName, firstName, joined, activeLabmates } from './state.js';
import { supervisionActive } from './supervision.js';
import { contactLabel, netWriters } from './network.js';
import { past } from '../data/degree.js';
import { hasReferral } from '../data/placements.js';

const advisorWriterId = id => `w-advisor-${id}`;
const personKey = name => String(name || '').replace(/^(?:professor|prof\.?|dr\.?)\s*/i, '').replace(/教授/g, '').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const internshipRecords = s => [s.lastInternship, ...(s.intern?.history || [])].filter(Boolean);
const recentInternship = s => {
  const latest = s.intern?.history?.at(-1);
  const last = s.lastInternship;
  if (!last) return latest;
  if (latest && latest.employer === last.company) return { ...latest, ...last, mentor: last.mentor || latest.mentor };
  return last;
};
const mentorWriterId = mentor => mentor?.mentorAdvisorId ? `w-mentor-advisor-${mentor.mentorAdvisorId}`
  : mentor?.mentor ? `w-mentor-person-${encodeURIComponent(personKey(mentor.mentor))}` : 'w-mentor';

export function ensureLetters(s) {
  s.letters ||= { asked: [], closed: false };
  const advisors = [...(s.formerAdvisors || []), s.advisor].filter(Boolean);
  for (const letter of s.letters.asked) {
    if (letter.kind === 'advisor') {
      if (!letter.advisorId) {
        const key = personKey(letter.name);
        const matches = advisors.filter(a => key && [personKey(a.name), personKey(lastName(a.name))].includes(key));
        const identities = [...new Set(matches.map(a => a.id).filter(Boolean))];
        if (identities.length === 1) letter.advisorId = identities[0];
      }
      // Unknown legacy writers keep their existing record. A successor must not inherit it.
      if (letter.advisorId) letter.id = advisorWriterId(letter.advisorId);
    } else if (letter.kind === 'mentor' && letter.id === 'w-mentor') {
      const matches = internshipRecords(s).filter(mentor => [mentor.employer, mentor.company, mentor.mentor]
        .some(name => name && personKey(name) === personKey(letter.name)));
      const identities = [...new Set(matches.map(mentorWriterId))];
      if (identities.length === 1 && identities[0] !== 'w-mentor') {
        letter.id = identities[0];
        if (!letter.advisorId && matches[0].mentorAdvisorId) letter.advisorId = matches[0].mentorAdvisorId;
      }
    }
  }
  return s.letters;
}
export const letterCount = s => (s.letters?.asked || []).filter(l => l.status === 'yes').length;
export const hasAdvisorLetter = s => supervisorSigned(s, ensureLetters(s).asked);
export const lettersReady = s => letterCount(s) >= LETTERS_REQUIRED && hasAdvisorLetter(s);
export const needsLetters = track => ACADEMIC.includes(track) || track === 'postdoc' || track === 'national_lab';
const missingAdvisor = () => t('No letter from your advisor. A faculty file without one is not a file.');

// Who is actually available to ask, drawn from people this run produced.
export function availableWriters(s) {
  if (!s.advisor) return [];
  ensureLetters(s);
  const taken = new Set(s.letters.asked.map(l => l.id));
  const peopleAsked = new Set(s.letters.asked.map(l => l.advisorId).filter(Boolean));
  const out = [];
  const contacts = s.contacts || [];
  const advisors = [s.advisor, ...(s.formerAdvisors || [])];
  const joint = past(s, 'joint');
  const collaborator = contacts.find(c => c.id === joint?.ref && contactLabel(c) === s.collabFrom);
  // A shared paper gives credit to a classmate without turning that
  // classmate into a faculty referee. Older unnamed invitations still work.
  const canAskCollaborator = s.flags.collabOffer && (!collaborator ||
    (collaborator.status === 'active' && contactKinds[collaborator.kind]?.letters));
  const contactsByName = new Map(contacts.filter(c => c.kind === 'prof' || c.kind === 'researcher')
    .map(c => [personKey(c.name), c]));
  const person = w => w.person || advisors.find(a => a.id === w.advisorId)?.name
    || contacts.find(c => `net-${c.id}` === w.id)?.name || (w.id === 'w-collab' && collaborator?.name) || w.name;
  const names = new Set(s.letters.asked.map(w => personKey(person(w))));
  // Old packets displayed the cohort supervisor by surname only. Preserve
  // the existing assessment without offering this person again as a committee member.
  const previous = s.peers[0]?.labOf;
  if (previous && s.letters.asked.some(w => w.id === 'w-senior' && !w.person && personKey(w.name) === personKey(lastName(previous)))) {
    names.add(personKey(previous));
  }
  const add = (id, kind, name, extra = {}) => {
    if (taken.has(id) || extra.advisorId && peopleAsked.has(extra.advisorId)) return;
    const identity = person({ ...extra, id, name });
    const key = personKey(identity);
    // A concluded packet stands. A new request to the same person through
    // a different tab or an old collaboration still gets the same answer.
    if (s.flags.withheldBy && advisors.some(a=>a.id===s.flags.withheldBy &&
      (a.id===extra.advisorId || personKey(a.name)===key))) return;
    if (key && names.has(key)) return;
    if (advisors.some(a => a.reason === 'deceased' && personKey(a.name) === key)) return;
    const contact = contactsByName.get(key);
    if (contact?.letter === 'no') return;
    names.add(key);
    out.push({ ...writerKinds[kind], ...extra, id, kind, name, person: identity,
      ...(contact?.kind === 'prof' && contact.labId && !extra.advisorId ? { advisorId: contact.labId } : {}),
      ...(contact ? { contactId: contact.id, confirmed: !!contact.letter, lukewarm: contact.letter === 'lukewarm' } : {}) });
    return true;
  };

  add(advisorWriterId(s.advisor.id), 'advisor', t('Prof. {name}', { name: lastName(s.advisor.name) }), { advisorId: s.advisor.id });
  if (supervisionActive(s) && s.supervision.kind === 'coadvised') {
    const mentor = s.supervision.mentor;
    add(advisorWriterId(mentor.id), 'advisor', t('Prof. {name}', { name: lastName(mentor.name) }),
      { advisorId: mentor.id, relationship: mentor.relationship, blurb: t('Your emeritus co-advisor') });
  }
  if (s.contacts) {
    // A promised letter survives a switch to the desktop. Forwarding the
    // application packet can change the quality, but it is not a second vote.
    for (const c of netWriters(s)) if (s.journey?.active || c.confirmed) {
      add(c.id, 'collaborator', c.name, { external: true, reach: 3, person: c.person });
    }
  }
  if (s.journey?.active && canAskCollaborator) add('w-collab', 'collaborator', s.collabFrom || t('your collaborator'));
  (s.committee || []).forEach((c, i) => add(`w-comm-${i}`, 'committee', c));
  if (!s.journey?.active && canAskCollaborator) add('w-collab', 'collaborator', s.collabFrom || t('your collaborator'));
  const mentor = recentInternship(s);
  const mentorIdentity = mentor?.mentorAdvisorId;
  if (mentor && mentorIdentity !== s.advisor.id) add(mentorWriterId(mentor), 'mentor', mentor.mentor || mentor.employer || mentor.company || t('your internship mentor'), mentorIdentity ? { advisorId: mentorIdentity } : {});
  if ((s.conferenceConnections || 0) >= 4) {
    for (const peer of s.peers) {
      if (!peer.labOf || peer.status === 'left' || advisors.some(a => a.name === peer.labOf)) continue;
      if (add('w-senior', 'senior', t('Prof. {name}', { name: lastName(peer.labOf) }), { person: peer.labOf })) break;
    }
  }
  const pd = activeLabmates(s).find(l => l.role === 'postdoc');
  if (pd) add('w-postdoc', 'postdocmate', pd.name);
  add('w-chair', 'chair', t('the department chair'));
  return out;
}

// The register of the reply can differ from the letter sent. Its actual
// strength becomes available only in the simulation's post-run review.
function trueQuality(s, w) {
  const relationship = w.relationship || s.relationship;
  const grant=past(s,'fund');
  const credit=grant?.ref===w.advisorId && grant?.choice==='help'?(grant.result==='won'?15:9):0;
  const base = {
    advisor: 40 + credit + (relationship.trust - 50) * .55 + (relationship.satisfaction - 50) * .35 - (w.advisorId === s.advisor.id ? (s.letterDrag || 0) * 7 : 0),
    committee: 44 + (s.readiness - 50) * .25 + (s.counts.accepted || 0) * 4,
    collaborator: 58 + (s.conferenceConnections || 0) * 1.2,
    mentor: 56 + (s.player.skills.coding - 50) * .2,
    senior: 34 + s.advisor.connections * .18,
    postdocmate: 62,
    chair: 30,
  }[w.kind] ?? 45;
  const member=past(s,'committee');
  const appointed=member && personKey(member.ref)===personKey(w.person || w.name);
  const close=appointed && member.choice==='ally';
  const distant=appointed && member.choice==='star';
  const known = distant?.36:close?.99:appointed?.9:
    { advisor: 1, committee: .7, collaborator: .8, mentor: .8, senior: .25, postdocmate: 1, chair: .1 }[w.kind] ?? .5;
  const extra=close?12:distant?-9:appointed?7:0;
  return { q: clamp(base + extra + (random(s) * 2 - 1) * 9), known };
}

// The automatic academic application asks people who have actually watched
// the applicant work. A conference introduction alone does not count.
export function facultyWriters(s,writers) {
  const member=past(s,'committee');
  const chosen=w=>member && personKey(member.ref)===personKey(w.person || w.name);
  const relevant=w=>{
    if(['advisor','committee','mentor'].includes(w.kind) || chosen(w)) return true;
    if(w.kind!=='collaborator') return false;
    const c=s.contacts?.find(c=>c.id===w.contactId);
    return w.confirmed || w.id==='w-collab' || c?.done>0 || c?.talks>=2 || c?.id===past(s,'joint')?.ref;
  };
  const order=w=>w.kind==='advisor'?0:w.confirmed?1:chosen(w)?2:w.kind==='collaborator'?3:w.kind==='committee'?4:5;
  return writers.filter(relevant).sort((a,b)=>order(a)-order(b));
}

// Ask. They can say yes warmly, yes dutifully, yes with a hedge, or no — and the register
// you hear is only loosely coupled to what gets written.
export function askLetter(s, writerId) {
  ensureLetters(s);
  if (s.letters.closed) throw new Error(t('The packet is closed. The letters are in, for better or worse.'));
  const resolvedId = writerId === 'w-advisor' ? advisorWriterId(s.advisor.id)
    : writerId === 'w-mentor' ? mentorWriterId(recentInternship(s)) : writerId;
  const w = availableWriters(s).find(x => x.id === resolvedId);
  if (!w) throw new Error(t('You cannot ask that person.'));
  if (s.player.stats.energy < 4) throw new Error(t('Not enough Energy to write the email properly, and this is not an email to write badly.'));
  effects(s, { energy: -4 });

  const quality = trueQuality(s, w);
  const known = quality.known;
  const q = w.lukewarm ? Math.min(quality.q, 48) : quality.q;
  const contact = w.contactId && s.contacts.find(c => c.id === w.contactId);
  const author = { id: w.id, kind: w.kind, name: w.name, person: w.person, reach: w.reach,
    // At the end we can quote a moment this writer actually witnessed. A
    // transfer, grant or late night after the request cannot rewrite it.
    ...(s.journey ? { pageCount:s.journey.pages.length } : {}),
    ...(w.advisorId ? { advisorId: w.advisorId } : {}) };
  const declines = w.kind === 'advisor' ? .02 : clamp(.30 - q / 260 - known * .12, .03, .40);
  const referred = w.kind === 'advisor' && w.advisorId === s.advisor.id && hasReferral(s);
  if (!w.confirmed && !referred && roll(s, declines)) {
    const line = t(pick(s, askLines.refused));
    if (contact) contact.letter = 'no';
    s.letters.asked.push({ ...author, status: 'no', quality: 0, line });
    log(s, joined(t('You asked {who} for a letter.', { who: w.name }), ' ', line));
    effects(s, { hope: -3 });
    if (w.kind === 'senior') award(s, 'saidno');
    return { status: 'no', line };
  }

  // A big name who barely knows you is how you acquire a dark horse.
  const darkHorse = roll(s, clamp(.05 + (1 - known) * .38 + (60 - q) / 400 + (w.kind === 'advisor' && w.advisorId === s.advisor.id ? (s.letterDrag || 0) * .06 : 0), .02, .55));
  const register = q > 68 && known > .6 ? 'warm' : q > 48 ? 'dutiful' : 'hedged';
  const line = t(pick(s, askLines[register]));
  if (contact && !contact.letter) contact.letter = register === 'hedged' ? 'lukewarm' : 'yes';
  const wasReady = lettersReady(s);
  s.letters.asked.push({
    ...author, status: 'yes',
    quality: Math.round(darkHorse ? Math.min(q, 26 + random(s) * 12) : q),
    darkHorse, register, line,
    hint: darkHorse ? t(pick(s, darkHorseLines)) : null,   // stored, never shown before the outcome
  });
  log(s, joined(t('You asked {who} for a letter.', { who: w.name }), ' ', line));
  if (register === 'hedged') effects(s, { hope: -2 });
  // Four people can agree while the supervisor line stays blank. A later
  // signature can still complete that file, even if it is the fifth letter.
  const count = letterCount(s), ready = lettersReady(s);
  if (count === LETTERS_REQUIRED) {
    if (ready) log(s, t('Four letters. That is the minimum, and the minimum is the number most people file.'));
    else {
      const missing = missingAdvisor();
      log(s, missing);
      message(s, t('Faculty Search Support'), t('Letters'), missing, 'browser');
    }
    award(s, 'fourletters');
  }
  if (ready && !wasReady) {
    message(s, t('Faculty Search Support'), t('Your reference list is complete'),
      t('Our records show {n} confirmed letter writers, which meets the requirement for faculty and postdoctoral applications. {note}', { n: count, note: t(RANK_NOTE) }), 'browser', 'inbox', null);
  }
  return { status: 'yes', line, register };
}

// What the packet is worth, weighted so an outside letter counts for more than a lab one.
export function packetStrength(s) {
  const yes = (s.letters?.asked || []).filter(l => l.status === 'yes');
  if (!yes.length) return { score: 0, verdict: 'short', outside: 0, n: 0 };
  const weighted = yes.reduce((a, l) => a + l.quality * (1 + l.reach * .13), 0) / yes.reduce((a, l) => a + (1 + l.reach * .13), 0);
  const outside = yes.filter(l => l.reach >= 2).length;
  const worst = Math.min(...yes.map(l => l.quality));
  // The dark horse is not averaged away. One quiet letter is read as the honest one.
  const score = clamp(weighted - (yes.some(l => l.darkHorse) ? 18 : 0) - (worst < 32 ? 6 : 0) + outside * 3);
  const verdict = yes.length < LETTERS_REQUIRED || !supervisorSigned(s,yes) ? 'short'
    : outside === 0 ? 'inside'
      : score > 68 ? 'strong' : score > 48 ? 'solid' : 'thin';
  return { score, verdict, outside, n: yes.length, darkHorse: yes.some(l => l.darkHorse) };
}

export const packetVerdictText = s => letterCount(s) >= LETTERS_REQUIRED && !supervisorSigned(s,s.letters.asked)
  ? missingAdvisor()
  : t(packetVerdicts[packetStrength(s).verdict]);

// The gate the market reads. Industry never checks; academia will not open the file without it.
export function letterGate(s, track) {
  if (!needsLetters(track)) return { blocked: false, why: '' };
  if (!hasAdvisorLetter(s)) return { blocked: true, why: missingAdvisor() };
  if (letterCount(s) < LETTERS_REQUIRED)
    return { blocked: true, why: t('{have} of {need} letters. Faculty searches and postdocs will not open the file.', { have: letterCount(s), need: LETTERS_REQUIRED }) };
  return { blocked: false, why: '' };
}

// Once applications go out, the packet is fixed.
export function closeLetters(s) { ensureLetters(s); s.letters.closed = true; return packetStrength(s); }

// Told only at the end, and only if it mattered.
export function darkHorseReveal(s) {
  const dh = (s.letters?.asked || []).find(l => l.status === 'yes' && l.darkHorse);
  if (!dh) return null;
  return t('One line, in one letter, from {who}: “…{line}.” You were never going to see it. You still do not, except that now you know the shape of it.', { who: dh.name, line: dh.hint });
}
