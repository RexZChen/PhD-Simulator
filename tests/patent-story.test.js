import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { choosePage, journeyMoment, newJourney } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { currentBeat, answerBeat } from '../src/engine/epilogue.js';
import { patentEntry, patentMonth, responseOdds } from '../src/engine/patent.js';
import { patentScene, patentKinds, playPatent } from '../src/engine/patent-story.js';
import { officeAction, PATENT } from '../src/data/patent.js';
import { chapterView, consequence, historyTitle } from '../src/ui/chapter.js';
import { patentTitle } from '../src/ui/patent-scenes.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { rewind } from '../src/ui/rewind.js';

// A real round from the first application through commencement. Keep each
// immutable bookmark so branch tests don't have to simulate the degree again.
let run;
function read() {
  if (run) return run;
  const turns = {};
  let s = newJourney(prepareRun(drawApplicant(4)));
  for (let i = 0; i < 250 && s.phase !== 'ending'; i++) {
    const scene = journeyMoment(s);
    const option = scene.options.find(o => !o.detail?.ending && !o.detail?.endingOnFail) || scene.options[0];
    const next = choosePage(s, option.id);
    if (patentKinds.includes(scene.kind)) {
      assert.ok(!turns[scene.kind]);
      assert.ok(validRun(next));
      turns[scene.kind] = { s, scene, next, page: next.journey.pages.at(-1) };
    }
    s = next;
  }
  assert.equal(s.phase, 'ending');
  run = { turns, final: s };
  return run;
}

test('the first PhD paper opens a six-page patent story with its own calendar', () => {
  const { turns, final } = read();
  assert.deepEqual(Object.keys(turns), patentKinds);
  const { scene, page, next } = turns.patentDisclosure;
  assert.equal(scene.info.project.status, 'Accepted');
  assert.ok(!scene.info.project.prior);
  assert.equal(next.patent.project.id, scene.info.project.id);
  assert.equal(page.month, next.patent.startedMonth);
  assert.ok(page.month < 30);
  const dates = patentKinds.map(kind => turns[kind].page.month);
  assert.ok(dates.every((m, i) => !i || m > dates[i - 1]));
  const pt = final.patent;
  assert.equal(pt.meeting, 3);
  assert.equal(pt.quality, 4);
  assert.equal(pt.filedMonth, dates[3] + PATENT.fileAfter);
  assert.equal(pt.actionMonth, pt.filedMonth + PATENT.actionAfter);
  assert.ok(dates[4] >= pt.actionMonth);
  assert.equal(pt.decidedMonth, dates[4] + PATENT.grantAfter);
  assert.ok(dates[5] >= pt.decidedMonth);
  assert.equal(pt.stage, pt.wonAction ? 'granted' : 'abandoned');
  assert.equal(final.achievements.includes('patentgranted'), pt.wonAction);
  assert.ok(final.achievements.includes('namedinventor'));
  assert.ok(!final.epilogue.beats.includes('patent_granted'), 'no second ending for the same application');
  assert.ok(!final.journey.pages.some(p => p.key === 'spin_disclosure'));
  assert.equal(patentTitle({ kind: 'exam' }), '');
});

test('both languages have actions, receipts and journal titles, without consuming a draw', () => {
  const { turns } = read();
  try {
    for (const language of ['zh', 'en']) {
      setAppLanguage(language);
      const expected = language === 'zh' ? /[\u4e00-\u9fff]/ : /[a-z]/i;
      for (const { s, scene, next, page } of Object.values(turns)) {
        const before = structuredClone(s);
        const view = chapterView(s, scene);
        for (const text of [view.title, view.body, historyTitle(next, page), consequence(next, page)])
          assert.match(text, expected);
        for (const { id } of scene.options) {
          const label = view.labels[id];
          assert.match(Array.isArray(label) ? label[0] : label, expected);
        }
        assert.deepEqual(s, before);
      }
    }
  } finally { setAppLanguage('en'); }
});

test('an applicant can skip, file alone, or ask about a company without agreeing to equity', () => {
  const { s, next } = read().turns.patentDisclosure;
  const ignored = choosePage(s, 'ignore');
  assert.ok(!ignored.patent && !ignored.venture && ignored.flags.ipIgnored);
  assert.equal(patentScene(ignored), undefined);
  assert.ok(!next.venture);
  const copy = structuredClone(s);
  const project = copy.projects.find(p => p.id === next.patent.project.id);
  project.novelty = project.evidence = 90;
  const readPolicy = choosePage(copy, 'read');
  assert.ok(readPolicy.achievements.includes('readthepolicy'));
  assert.equal(readPolicy.venture.project.id, readPolicy.patent.project.id);
  assert.equal(readPolicy.venture.terms, null);
  assert.deepEqual(readPolicy.patent.share, { advisor: 70, you: 30 });
});

test('quiet time, unopened decisions, older bookmarks and prior-school work never open the patent office', () => {
  const { s } = read().turns.patentDisclosure;
  assert.ok(patentScene(s));
  for (const pause of [
    d => { delete d.journey.patentEdition; },
    d => { d.journey.active = false; },
    d => { d.story.mail = { open: false, letters: [] }; },
    d => { d.leaveWeeks = 2; },
    d => { d.milestones.thesisStarted = true; },
    d => { Object.assign(d.milestones, { prelim: null, prelimMonth: d.month + 1 }); },
    d => { d.stage = 'milestone'; },
    d => { d.projects.forEach(p => { p.prior = true; }); },
    d => { d.player.stats.energy = 1; },
  ]) {
    const copy = structuredClone(s);
    pause(copy);
    assert.equal(patentScene(copy), undefined);
  }
  const broke = structuredClone(read().turns.patentExplain.s);
  broke.player.stats.energy = 6;
  assert.deepEqual(patentScene(broke).options.map(o => o.id), ['plain', 'defer']);
  const successor = structuredClone(read().turns.patentClaims.s);
  successor.advisor.id = 'successor';
  assert.ok(!patentScene(successor).options.some(o => o.id === 'advisor'));
});

test('the meeting choices change the odds and Scholar reports a stable entry only after filing', () => {
  const { turns, final } = read();
  const weak = structuredClone(turns.patentExplain.s);
  for (const [i, id] of ['defer', 'honest', 'sign'].entries()) {
    weak.month = turns[patentKinds[i + 1]].s.month;
    const scene = patentScene(weak);
    const page = { kind: scene.kind, choice: id, month: weak.month };
    playPatent(weak, page, scene);
    weak.journey.pages.push(page);
    assert.ok(!patentScene(weak));
  }
  assert.equal(weak.patent.quality, 1);
  const fight = officeAction.choices.find(o => o.id === 'fight');
  assert.ok(responseOdds(weak.patent, fight) < responseOdds(final.patent, fight));
  weak.month = weak.patent.filedMonth - 1;
  patentMonth(weak);
  assert.equal(patentEntry(weak), null);
  weak.month++;
  patentMonth(weak);
  assert.match(patentEntry(weak).venue, /pending/);
  const snapshot = structuredClone(final);
  assert.deepEqual(patentEntry(final), patentEntry(final));
  assert.deepEqual(final, snapshot);
});

function afterDegree(s) {
  const d = structuredClone(s);
  d.phase = d.stage = 'epilogue';
  d.epilogue = { beats: ['patent_granted'], index: 0, done: [], year: 0 };
  return d;
}

test('one examiner, two drafts: a strong case wins on a draw that loses the thin one', () => {
  const { turns } = read();
  for (const quality of [1, 4]) {
    const s = structuredClone(turns.patentAction.s);
    s.patent.quality = quality;
    s.rng = 6; // same examiner draw (0.526) between the 37% and 58% cases
    const page = { kind: 'patentAction', choice: 'fight', month: s.month };
    const papers = structuredClone(s.projects);
    playPatent(s, page, patentScene(s));
    assert.deepEqual(s.projects, papers);
    assert.equal(s.patent.stage, 'responded');
    assert.equal(s.patent.outcome, null);
    assert.match(consequence(s, page), /decision in 8 months/);
    s.month = s.patent.decidedMonth - 1;
    patentMonth(s);
    assert.equal(s.patent.stage, 'responded');
    s.month++;
    patentMonth(s);
    assert.equal(s.patent.outcome, quality === 4 ? 'granted' : 'abandoned');
  }
});

test('the three-year callback honors the previous draw, including rejection, and never grants an unfiled draft', () => {
  const { turns } = read();
  for (const won of [false, true]) {
    const s = afterDegree(turns.patentAction.next);
    assert.equal(s.patent.stage, 'responded');
    s.patent.wonAction = won;
    const before = s.rng;
    const beat = currentBeat(s);
    const scene = { kind: 'after', key: beat.id, info: beat, options: beat.choices };
    assert.match(chapterView(s, scene).title, won ? /granted/ : /abandoned/);
    answerBeat(s, beat.choices[0].id);
    assert.equal(s.patent.stage, won ? 'granted' : 'abandoned');
    assert.equal(s.rng, before);
    assert.ok(consequence(s, { kind: 'after', key: beat.id }));
  }
  const unfinished = afterDegree(turns.patentExplain.s);
  answerBeat(unfinished, currentBeat(unfinished).choices[0].id);
  assert.equal(unfinished.patent.stage, 'abandoned');
  assert.equal(patentEntry(unfinished), null);
  const late = afterDegree(turns.patentClaims.next);
  const month = late.month;
  assert.deepEqual(currentBeat(late).choices.map(c => c.id), ['fight', 'lawyer', 'narrow']);
  answerBeat(late, 'narrow');
  assert.equal(late.month, month);
  assert.equal(late.patent.responded, 'narrow');
  assert.ok(late.patent.outcome);
  assert.ok(patentEntry(late));
  const desktop = afterDegree(turns.patentClaims.next);
  delete desktop.journey.patentEdition;
  assert.deepEqual(currentBeat(desktop).choices.map(c => c.id), ['frame', 'ask', 'nothing']);
});

test('rewind can return to the office action with the original claims and a different response', () => {
  const { turns, final } = read();
  const at = final.journey.pages.findIndex(p => p.kind === 'patentAction');
  const back = rewind(final, 0, at);
  let result = back.next();
  while (!result.done) result = back.next();
  const old = result.value;
  assert.equal(journeyMoment(old).kind, 'patentAction');
  assert.deepEqual(old.patent, turns.patentAction.s.patent);
  assert.equal(choosePage(old, 'lawyer').patent.responded, 'lawyer');
});
