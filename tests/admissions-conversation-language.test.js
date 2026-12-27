import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun } from '../src/engine/state.js';
import { email, askStudentThread } from '../src/engine/apply.js';
import { studentOpeners, emailOpeners, emailFollowUps } from '../src/data/threads.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { clearProvenance } from '../src/i18n/index.js';
import { threadDialog } from '../src/ui/apps/gradapply.js';
import { saveRun, loadSave, emptyMeta } from '../src/engine/save.js';

test('Chinese prospective-student conversations translate greetings, hints and evasions', () => {
  const previous = globalThis.__I18N_MISS;
  globalThis.__I18N_MISS = new Set();
  setAppLanguage('zh');
  let introductions = 0, followUps = 0;
  try {
    for (let seed = 1; seed <= 32; seed++) {
      for (const opener of emailOpeners) {
        const s = createRun(seed, { background: 'masters', topic: 'hci' });
        const advisor = s.advisors[seed % s.advisors.length];
        const outgoing = email(s, advisor.id, opener.id);
        if (outgoing.followUp) {
          for (const reply of emailFollowUps[outgoing.followUp]) {
            email(structuredClone(s), advisor.id, reply.id);
            followUps++;
          }
        }
        const thread = s.threads[`${advisor.id}:student`];
        if (!thread) continue;
        introductions++;
        assert.doesNotMatch(thread.messages[0].text, /Hi!|Ask away|twelve minutes/, thread.messages[0].text);
        for (const question of studentOpeners) {
          const copy = structuredClone(s);
          askStudentThread(copy, advisor.id, question.id);
          const reply = copy.threads[`${advisor.id}:student`].messages.at(-1).text;
          assert.doesNotMatch(reply, /it depends|lab moves|very independent/, reply);
        }
      }
    }
    assert.ok(introductions >= 8, 'the sample must actually reach student introductions');
    assert.ok(followUps >= 2, 'the sample must actually reach the professor call');
    const missing = [...globalThis.__I18N_MISS].filter(line => /[A-Za-z]/.test(line) && !/[\u3400-\u9fff]/.test(line));
    assert.deepEqual(missing, []);
  } finally {
    setAppLanguage('en');
    globalThis.__I18N_MISS = previous;
  }
});

for (const from of ['en', 'zh']) test(`${from}: saved student conversation follows the reading language without replaying decisions`, () => {
  setAppLanguage(from);
  try {
    let s, advisor;
    for (let seed = 1; seed <= 32; seed++) {
      s = createRun(seed, { background: 'masters', topic: 'hci' });
      advisor = s.advisors[seed % s.advisors.length];
      email(s, advisor.id, 'student');
      if (s.threads[`${advisor.id}:student`]) break;
    }
    assert.ok(s.threads[`${advisor.id}:student`]);
    askStudentThread(s, advisor.id, 'meet');
    const storage = new Map();
    const adapter = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
    assert.equal(saveRun(adapter, s, emptyMeta()).error, null);
    clearProvenance();
    s = loadSave(adapter).run;
    const before = JSON.stringify(s);
    setAppLanguage(from === 'en' ? 'zh' : 'en');
    const view = threadDialog(s, { thread: `${advisor.id}:student` });
    if (from === 'en') {
      assert.match(view, /憋了一肚子话/);
      assert.doesNotMatch(view, /Hi!|How often|one-on-ones are|it depends|extremely fast|very independent/);
    } else {
      assert.match(view, /I have twelve minutes/);
      assert.doesNotMatch(view, /[\u3400-\u9fff]/);
    }
    assert.equal(JSON.stringify(s), before, 'rereading must not spend Energy, learn new facts or reroll answers');
  } finally { setAppLanguage('en'); }
});
