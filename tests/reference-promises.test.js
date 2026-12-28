import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney, leaveJourney } from '../src/engine/journey.js';
import { careerBeat } from '../src/engine/story.js';
import { meetContact, askNetLetter, netWriters, contactLabel } from '../src/engine/network.js';
import { askLetter, availableWriters, hasAdvisorLetter, lettersReady, packetStrength } from '../src/engine/letters.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { canRefer, placementGoals } from '../src/data/placements.js';
import { emptyMeta, loadSave, saveRun } from '../src/engine/save.js';

function student() {
  const b = createRun(17);
  const a = b.advisors[0];
  b.phase = 'admissions';
  b.offers = [a.schoolId];
  b.applications = [{ schoolId: a.schoolId, poiId: a.id, status: 'admitted', funding: 'RA' }];
  const s = enterJourney(dispatch(b, { type: 'ENROLL', id: a.id }));
  s.month = 44;
  s.stage = 'plan';
  s.event = null;
  s.jobs.track = 'tenure_track';
  s.player.stats.energy = 90;
  return s;
}

function reload(s) {
  const data = new Map();
  const storage = {
    getItem: id => data.get(id) ?? null,
    setItem: (id, value) => data.set(id, value),
    removeItem: id => data.delete(id),
  };
  assert.equal(saveRun(storage, s, emptyMeta()).error, null);
  return loadSave(storage).run;
}

test('a contact who agreed to write cannot decline again when the packet goes out', () => {
  const s = student();
  const professor = meetContact(s, { kind: 'prof', name: 'Alex Rivera', regard: 78 });
  professor.done = 1;
  const id = 'net-' + professor.id;
  s.rng = 1; // Without a prior commitment this draw would produce a refusal.
  const undecided = structuredClone(s);
  assert.equal(askLetter(undecided, id).status, 'no');
  assert.equal(undecided.contacts.find(c => c.id === professor.id).letter, 'no');
  assert.throws(() => askNetLetter(undecided, professor.id));
  assert.equal(askNetLetter(s, professor.id), 'yes');
  const energy = s.player.stats.energy;
  assert.equal(askLetter(s, id).status, 'yes');
  assert.equal(s.player.stats.energy, energy - 4);
  assert.ok(Number.isFinite(s.letters.asked.at(-1).quality));
  assert.equal(professor.letter, 'yes');
  assert.throws(() => askLetter(s, id));
  assert.equal(s.player.stats.energy, energy - 4);
});

test('a promise travels across languages, saves and modes without creating a second coauthor signature', () => {
  try {
    const s = student();
    meetContact(s, { kind: 'prof', name: 'Robin Chen', regard: 84 });
    const c = meetContact(s, { kind: 'prof', name: 'Annie Lee', regard: 77 });
    c.talks = 3;
    s.flags.collabOffer = true;
    s.collabFrom = contactLabel(c);
    s.journey.pages.push({ kind: 'joint', key: 'joint', phase: 'playing', choice: 'paper', ref: c.id,
      month: 26, again: false, auto: 0, start: 0, direct: 0, end: 0 });
    assert.equal(askNetLetter(s, c.id), 'yes');
    const id = 'net-' + c.id;
    assert.equal(careerBeat(s).writers[1].id, id, 'the promise takes priority over an unasked contact');
    leaveJourney(s);
    const restored = reload(s);
    setAppLanguage('zh');
    assert.equal(availableWriters(restored).find(w => w.id === id).confirmed, true);
    askLetter(restored, id);
    const packet = structuredClone(restored.letters);
    setAppLanguage('en');
    enterJourney(restored);
    assert.ok(!availableWriters(restored).some(w => w.id === id || w.id === 'w-collab'));
    assert.deepEqual(restored.letters, packet);
    assert.deepEqual(reload(restored).letters, packet);
  } finally { setAppLanguage('en'); }
});

test('a hesitant yes stays hesitant, and a no cannot be retried through another role', () => {
  const s = student();
  const tentative = meetContact(s, { kind: 'prof', name: 'Jamie Silva', regard: 56 });
  const declined = meetContact(s, { kind: 'prof', name: 'Alba Martin', regard: 38 });
  assert.equal(askNetLetter(s, tentative.id), 'lukewarm');
  assert.equal(askNetLetter(s, declined.id), 'no');
  declined.regard = 90;
  s.committee.push('Prof. ' + declined.name);
  assert.ok(!netWriters(s).some(w => w.person === declined.name));
  assert.ok(!availableWriters(s).some(w => w.name.includes('Martin')));
  const response = askLetter(s, 'net-' + tentative.id);
  assert.equal(response.status, 'yes');
  assert.equal(response.register, 'hedged');
  assert.equal(tentative.letter, 'lukewarm');
});

test('a joint project keeps its actual coauthor without granting a student the power to sign a faculty letter', () => {
  for (const kind of ['student', 'postdoc', 'prof', 'researcher']) {
    const s = student();
    const c = meetContact(s, { kind, name: 'Yuki Sato', regard: 87 });
    s.flags.collabOffer = true;
    s.collabFrom = contactLabel(c);
    s.journey.pages.push({ kind: 'joint', choice: 'paper', ref: c.id });
    for (const reader of [true, false]) {
      s.journey.active = reader;
      const candidates = availableWriters(s).filter(w => w.person === c.name);
      assert.equal(candidates.length, ['prof', 'researcher'].includes(kind) ? 1 : 0);
    }
    assert.equal(s.collabFrom, contactLabel(c));
    s.collabFrom = 'an invited collaboration in Lisbon';
    assert.ok(availableWriters(s).some(w => w.id === 'w-collab'), 'a separate conference collaboration stands');
  }
});

test('a lecturer promoted to advisor remains one person with one existing signature', () => {
  const s = student();
  const next = s.advisors.find(a => a.schoolId === s.program.id && a.id !== s.advisor.id);
  const c = meetContact(s, { kind: 'prof', name: next.name, regard: 75 });
  Object.assign(c, { labId: next.id, schoolId: next.schoolId, talks: 3 });
  askNetLetter(s, c.id);
  askLetter(s, 'net-' + c.id);
  assert.equal(hasAdvisorLetter(s), false);
  const packet = structuredClone(s.letters);
  newAdvisor(s, 'reassigned', { nomineeId: next.id, changeGroup: true });
  assert.equal(hasAdvisorLetter(s), true);
  assert.ok(!availableWriters(s).some(w => w.advisorId === next.id));
  assert.deepEqual(s.letters, packet);
  for (const w of availableWriters(s).slice(0, 3)) {
    s.rng = 42;
    askLetter(s, w.id);
  }
  assert.ok(lettersReady(s));
  assert.ok(placementGoals(s).find(goal => goal.id === 'letters').met);
});

test('only the advisor who made a referral has already agreed to recommend the student', () => {
  const s = student();
  s.advisor.connections = 85;
  s.relationship.trust = s.relationship.satisfaction = 80;
  assert.equal(canRefer(s), true);
  s.rng = 1;
  const declined = structuredClone(s);
  assert.equal(askLetter(declined, 'w-advisor').status, 'no');
  assert.equal(canRefer(declined), false);
  const page = { kind: 'referral', choice: 'call', ref: s.advisor.id };
  s.journey.pages.push(page);
  const successor = structuredClone(s);
  assert.equal(askLetter(s, 'w-advisor').status, 'yes');
  assert.equal(s.letters.asked[0].advisorId, page.ref);
  newAdvisor(successor, 'reassigned', { changeGroup: true });
  successor.rng = 1;
  assert.equal(askLetter(successor, 'w-advisor').status, 'no');
});

test('an applicant who never enrolled has no faculty references to ask', () => {
  const s = createRun(89);
  assert.deepEqual(availableWriters(s), []);
});

test('the conference writer cannot double as the same committee member or a deceased internship mentor', () => {
  const s = student();
  const old = s.advisor;
  s.lastInternship = { company: 'Old lab', mentor: old.name, mentorAdvisorId: old.id };
  newAdvisor(s, 'deceased', { changeGroup: true });
  s.committee = ['Prof. Hiram Santos', 'Prof. Nila Liu', 'Prof. Luca Slate'];
  s.conferenceConnections = 9;
  s.peers[0].labOf = 'Luca Slate';
  s.peers[1].labOf = old.name;
  s.peers[2].labOf = 'Albert Santos';
  const writers = availableWriters(s);
  assert.equal(writers.find(w => w.id === 'w-senior').person, 'Albert Santos', 'same surname, distinct identities');
  assert.ok(!writers.some(w => w.advisorId === old.id || w.person === old.name));
  s.peers[2].labOf = s.advisor.name;
  const remaining = availableWriters(s);
  assert.ok(!remaining.some(w => w.id === 'w-senior'));
  assert.equal(remaining.filter(w => w.kind === 'committee').length, 3);
  assert.ok(remaining.some(w => w.id === 'w-chair'));
  for (const w of remaining.slice(0, 4)) {
    s.rng = 42;
    askLetter(s, w.id);
  }
  assert.ok(lettersReady(s));
});

test('a saved senior letter with a surname stays intact when the committee displays the full name', () => {
  const s = student();
  s.peers[0].labOf = 'Kavi Van Doren';
  s.committee = ['Prof. Kavi Van Doren', 'Prof. Elio Ramos'];
  s.letters = { closed: false, asked: [
    { id: 'w-senior', name: 'Prof. Doren', kind: 'senior', status: 'yes', quality: 48, reach: 2, line: 'Yes.' },
  ] };
  const was = structuredClone(s.letters);
  const score = packetStrength(s);
  const restored = reload(s);
  assert.ok(!availableWriters(restored).some(w => w.name.includes('Doren')));
  assert.deepEqual(restored.letters, was);
  assert.deepEqual(packetStrength(restored), score);
});
