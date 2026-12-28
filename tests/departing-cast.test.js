import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, activeLabmates, activePeers, chat, entryText } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney } from '../src/engine/journey.js';
import { createProject } from '../src/engine/paper.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { monthlyChatter } from '../src/engine/lab.js';
import { buddy } from '../src/engine/buddy.js';
import { dmPeople } from '../src/engine/slack.js';
import { eligible, openNext, pushEvent, resolveChoice, scheduleTurnEvents, templateById } from '../src/engine/events.js';

function student() {
  const base = createRun(29);
  const a = base.advisors[0];
  base.phase = 'admissions';
  base.offers = [a.schoolId];
  base.applications = [{ schoolId: a.schoolId, poiId: a.id, status: 'admitted', funding: 'RA' }];
  const s = enterJourney(dispatch(base, { type: 'ENROLL', id: a.id }));
  s.eventQueue = [];
  s.scheduled = [];
  s.event = null;
  s.stage = 'plan';
  s.month = 20;
  return s;
}

for (const [choice, change] of [['party', 10], ['envy', 0], ['skip', -10]]) {
  test(`the right classmate leaves after ${choice}, retaining their history and online contact`, () => {
    const s = student();
    const departing = s.peers.find(p => p.fate === 'leave');
    const initial = departing.bond;
    const others = structuredClone(s.peers.filter(p => p.id !== departing.id));
    s.story.tablePeer = departing.id;
    assert.equal(buddy(s).id, departing.id);
    chat(s, 'cohort', departing.name, 'See you Thursday.', { senderId: departing.id });
    const messages = structuredClone(s.chatMessages);
    const project = createProject(s, { kind: 'side', collaborator: departing.name });
    const authors = [...project.collaborators];
    pushEvent(s, 'peer_leave');
    openNext(s);
    assert.deepEqual(s.eventActor, { type: 'peer', id: departing.id });
    resolveChoice(s, choice);
    assert.equal(departing.status, 'remote');
    assert.equal(departing.bond, initial + change);
    assert.equal(s.flags.friendLeft, true);
    assert.deepEqual(activePeers(s), others);
    assert.notEqual(buddy(s).id, departing.id);
    assert.ok(dmPeople(s).some(p => p.id === departing.id));
    assert.deepEqual(project.collaborators, authors);
    assert.deepEqual(s.chatMessages, messages);
    assert.ok(entryText(s, s.history.at(-1)).includes(departing.name));
    for (let i = 0; i < 12; i++) { s.month++; monthlyChatter(s); }
    assert.ok(!s.chatMessages.slice(messages.length).some(m => m.sender === departing.name));
    pushEvent(s, 'reading_group', { type: 'peer', id: departing.id });
    pushEvent(s, 'peer_leave');
    pushEvent(s, 'potluck');
    openNext(s);
    assert.equal(s.event, 'potluck');
  });
}

test('an obsolete farewell in an open save charges nothing and cannot send a different peer away', () => {
  const s = student();
  const staying = s.peers.find(p => p.fate === 'thrive');
  s.event = 'peer_leave';
  s.eventActor = { type: 'peer', id: staying.id };
  s.stage = 'event';
  const before = structuredClone([s.peers, s.player, s.history, s.flags]);
  resolveChoice(s, 'party');
  assert.deepEqual([s.peers, s.player, s.history, s.flags], before);
  assert.equal(s.stage, 'plan');
});

function warning(s) {
  const mate = activeLabmates(s).at(-1);
  const actor = { type: 'labmate', id: mate.id };
  pushEvent(s, 'fired_tell', actor);
  openNext(s);
  resolveChoice(s, 'ask');
  assert.equal(s.fired.id, actor.id);
  assert.deepEqual(s.scheduled.find(x => x.id === 'fired_told').actor, actor);
  return actor;
}

test('a change of groups cancels the exact pending dismissal, without choosing a replacement victim', () => {
  const s = student();
  const actor = warning(s);
  newAdvisor(s, 'reassigned', { changeGroup: true });
  const roster = structuredClone(s.labmates);
  const messages = structuredClone(s.chatMessages);
  s.month += 3;
  scheduleTurnEvents(s, { tempo: 'month' });
  assert.notEqual(s.event, 'fired_told');
  assert.ok(!s.eventQueue.includes('fired_told'));
  assert.ok(!s.scheduled.some(x => x.id === 'fired_told'));
  assert.equal(s.fired, undefined);
  assert.ok(!s.flags.labmateFired);
  assert.deepEqual(s.labmates, roster);
  assert.equal(s.labmates.find(l => l.id === actor.id).status, 'former');
  assert.deepEqual(s.chatMessages, messages);
});

test('an already open dismissal after a transfer cannot affect the new team', () => {
  const s = student();
  const actor = warning(s);
  newAdvisor(s, 'reassigned', { changeGroup: true });
  s.event = 'fired_told';
  s.eventActor = actor;
  s.stage = 'event';
  const before = structuredClone([s.labmates, s.player, s.history, s.flags]);
  resolveChoice(s, 'stairwell');
  assert.deepEqual([s.labmates, s.player, s.history, s.flags], before);
  assert.equal(s.stage, 'plan');
  assert.ok(!s.scheduled.some(x => x.id === 'fired_room'));
});

test('a successor inheriting the same lab preserves the dismissal, even after its subject leaves', () => {
  const s = student();
  const actor = warning(s);
  newAdvisor(s, 'retired');
  s.month += 3;
  scheduleTurnEvents(s, { tempo: 'month' });
  assert.equal(s.event, 'fired_told');
  assert.deepEqual(s.eventActor, actor);
  resolveChoice(s, 'desk');
  assert.equal(s.labmates.find(l => l.id === actor.id).status, 'left');
  assert.ok(s.flags.labmateFired);
  assert.equal(s.fired.id, actor.id);
  s.event = null;
  s.eventQueue = [];
  s.month++;
  scheduleTurnEvents(s, { tempo: 'month' });
  assert.equal(s.event, 'fired_room');
  assert.equal(s.eventActor.id, actor.id);
});

test('a new lab skips the old group meeting but the private follow-up still names the former labmate', () => {
  const s = student();
  const actor = warning(s);
  s.month += 3;
  scheduleTurnEvents(s, { tempo: 'month' });
  resolveChoice(s, 'stairwell');
  const departed = s.fired.name;
  newAdvisor(s, 'reassigned', { changeGroup: true });
  s.event = null;
  s.eventQueue = [];
  s.month = 40;
  pushEvent(s, 'fired_room', actor);
  pushEvent(s, 'fired_after');
  assert.ok(eligible(s, templateById.fired_after));
  openNext(s);
  assert.equal(s.event, 'fired_after');
  resolveChoice(s, 'message');
  assert.ok(s.contacts.some(c => c.name === departed));
  assert.equal(s.fired.id, actor.id);
  assert.equal(s.fired.kept, true);
});
