import { castText,givenName,personName } from '../src/i18n/people.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, fill, textBindings } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney, journeyMoment } from '../src/engine/journey.js';
import { templateById } from '../src/engine/events.js';
import { createProject } from '../src/engine/paper.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { anecdote, anecdoteReceipt } from '../src/ui/anecdotes.js';
import { chapterView, consequence, historyTitle } from '../src/ui/chapter.js';

const scenes = [
  'candidacy_hangover', 'life_ongoing_wedding_unaffordable', 'mid_their_idea',
  'firstyear_lab_cohort_panic', 'gym', 'reorg', 'firstyear_life_empty_apartment',
  'coursework_midnight_pset', 'midphd_scooped_industry', 'firstyear_life_cooking_for_one',
  'firstyear_life_fifthyear_sale', 'tenure_push', 'coursework_requirement_class',
  'labmate_side', 'meet_pivot', 'money_trouble', 'cage_relief_unexplained',
  'firstyear_life_first_winter', 'cage_panel_other_side', 'potluck', 'labmate_needs_help',
  'cage_not_really_asked', 'peer_struggle', 'the_decision', 'peer_leave', 'meet_deadline',
  'funding', 'cage_dean_ratio', 'cage_tenure_denied_corridor', 'fund_progress_report',
  'fund_panel_summary', 'cage_lineage', 'fund_renewal_declined', 'fund_single_pi_award',
  'dismissal', 'fund_resubmission', 'fund_notice_of_award', 'fund_below_the_line',
  'cs_aoe', 'cs_fourth_name', 'firstyear_advisor_email_habits',
];

function student() {
  const base = createRun(4242);
  const a = base.advisors[0];
  base.phase = 'admissions';
  base.offers = [a.schoolId];
  base.applications = [{ schoolId: a.schoolId, poiId: a.id, status: 'admitted', funding: 'RA' }];
  const s = dispatch(base, { type: 'ENROLL', id: a.id });
  s.month = 23;
  s.stage = 'event';
  s.eventQueue = [];
  s.eventVariant = 0;
  const paper = createProject(s);
  paper.draft = 36.9;
  paper.targetVenue = 'TinyConf';
  return s;
}

for (const language of ['zh', 'en']) test(`compact scenes keep every choice and its original risks in ${language}`, () => {
  try {
    setAppLanguage(language);
    const s = student();
    for (const key of scenes) {
      s.event = key;
      const e = templateById[key];
      const cast = e.actor?.type === 'peer' ? s.peers : s.labmates;
      s.eventActor = e.actor ? { type: e.actor.type, id: cast.at(-1).id } : null;
      const bodies = new Set();
      const count = Array.isArray(e.text) ? e.text.length : 1;
      for (let i = 0; i < count; i++) {
        s.eventVariant = i;
        const before = structuredClone(s);
        const edit = anecdote(s, e);
        const view = chapterView(s, { kind: 'event', key, info: e, options: e.choices });
        assert.equal(view.body, castText(s,edit.body), key);
        assert.equal(view.title, castText(s,edit.title || fill(s, e.title)));
        assert.deepEqual(Object.keys(edit.labels).sort(), e.choices.map(c => c.id).sort());
        assert.equal(new Set(Object.values(edit.labels)).size, e.choices.length);
        assert.doesNotMatch(JSON.stringify(edit), /undefined|NaN|\{\w+\}/);
        assert.ok(view.body.length <= (language === 'zh' ? 100 : 200), key);
        if (language === 'zh') assert.match(view.body, /[\u3400-\u9fff]/);
        if (e.actor) assert.ok(view.body.includes(personName(cast.at(-1))), key);
        if (key === 'meet_deadline' && i === 0) assert.match(view.body, /TinyConf.*37%/);
        bodies.add(view.body);
        for (const c of e.choices) {
          const [label, risk] = view.labels[c.id];
          assert.equal(label, castText(s,edit.labels[c.id]));
          assert.ok(label.length <= (language === 'zh' ? 22 : 48), key);
          if (c.ending || c.effects?.money < 0) assert.ok(risk, key);
          if (language === 'zh') assert.match(label, /[\u3400-\u9fff]/);
          const p = { key, choice: c.id };
          const receipt = anecdoteReceipt(s, p, { b: textBindings(s) });
          if (c.check || c.result) {
            assert.equal(receipt, '', 'the result on the actual roll takes precedence');
          } else {
            assert.ok(receipt && receipt !== label && receipt !== fill(s, c.text), key);
            assert.doesNotMatch(receipt, /undefined|NaN|\{\w+\}/);
            assert.ok(receipt.length <= (language === 'zh' ? 54 : 132), key);
            if (language === 'zh') assert.match(receipt, /[\u3400-\u9fff]/);
          }
        }
        assert.deepEqual(s, before, 'rendering does not consume randomness or change the event');
      }
      assert.equal(bodies.size, count, key);
    }
    assert.equal(anecdote(s, templateById.thesis_title), null);
    assert.equal(anecdoteReceipt(s, { key: 'thesis_title', choice: 'plain' }), '');
  } finally { setAppLanguage('en'); }
});

test('a later advisor and a different language do not replace the people in the journal', () => {
  try {
    let s = student();
    const original = s.labmates.at(-1);
    s.event = 'labmate_needs_help';
    s.eventActor = { type: 'labmate', id: original.id };
    const p = { kind: 'event', key: s.event, choice: 'help', start: s.history.length };
    s = dispatch(s, { type: 'CHOICE', id: p.choice });
    p.direct = s.history.length;
    newAdvisor(s, 'reassigned', { changeGroup: true });
    for (const lang of ['en', 'zh']) {
      setAppLanguage(lang);
      assert.ok(historyTitle(s, p).includes(givenName(original)));
      assert.ok(consequence(s, p).includes(personName(original)));
    }
  } finally { setAppLanguage('en'); }
});

test('the journal keeps either outcome of a funding check instead of repeating a button', () => {
  const s = student();
  for (const outcome of ['success', 'failure']) {
    const p = { kind: 'event', key: 'funding', choice: 'bridge', start: 0, direct: 1 };
    s.history = [{ i18n: { ev: p.key, ch: p.choice, r: outcome, b: textBindings(s) } }];
    const c = templateById.funding.choices.find(x => x.id === 'bridge');
    assert.equal(consequence(s, p), c[outcome + 'Text']);
  }
});

test('summer work shows the real income and the cost of writing without pay, including debt', () => {
  const s = enterJourney(student());
  s.event = 'fund_renewal_declined';
  s.player.stats.money = 1000;
  s.debt = 0;
  try {
    for (const language of ['zh', 'en']) {
      setAppLanguage(language);
      const { labels } = chapterView(s, journeyMoment(s));
      assert.match(labels.ta[0], /\$4,800/);
      assert.equal(labels.unfunded[1], '-$4,200');
      assert.equal(labels.ask[1], '');
    }
    const work = dispatch(s, { type: 'CHOICE', id: 'ta' });
    const paper = dispatch(s, { type: 'CHOICE', id: 'unfunded' });
    assert.equal(work.player.stats.money, 5800);
    assert.equal(paper.player.stats.money, 0);
    assert.equal(paper.debt, 3200);
  } finally { setAppLanguage('en'); }
});

test('the dismissal letter states the risk of appeal and only offers a master’s to eligible students', () => {
  const s = enterJourney(student());
  s.event = 'dismissal';
  s.coursework = 54;
  assert.deepEqual(journeyMoment(s).options.map(o => o.id), ['appeal', 'accept']);
  s.coursework = 55;
  assert.deepEqual(journeyMoment(s).options.map(o => o.id), ['appeal', 'accept', 'master']);
  try {
    for (const language of ['zh', 'en']) {
      setAppLanguage(language);
      for (s.eventVariant = 0; s.eventVariant < 2; s.eventVariant++) {
        const { body, labels } = chapterView(s, journeyMoment(s));
        assert.match(body, language === 'zh' ? /申诉.*没通过.*(学期末|退学)/ : /appeal.*(last term|leave)/i);
        assert.ok(labels.master[1] && labels.accept[1]);
        assert.equal(labels.appeal[1], '');
      }
    }
    assert.equal(dispatch(s, { type: 'CHOICE', id: 'accept' }).ending.id, 'fired');
    assert.equal(dispatch(s, { type: 'CHOICE', id: 'master' }).ending.id, 'master');
  } finally { setAppLanguage('en'); }
});
