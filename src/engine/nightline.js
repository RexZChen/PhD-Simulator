import { lines, later, deskNotes } from '../data/nightline.js';
import { meetContact } from './network.js';
import { effects, entryCycle } from './state.js';
import { t } from '../i18n/index.js';

// Independent of the simulation RNG. Looking at a message can't reroll an offer.
export const nightIndex = s => (s.seed >>> 0) % lines.length;
export const nightLine = s => lines[nightIndex(s)];
export const validNightItems = items => items === undefined || (Array.isArray(items) && items.length <= lines.length &&
  items.every(i => Number.isInteger(i) && i >= 0 && i < lines.length) && new Set(items).size === items.length);
export const lineLength = later.length + 2;
const phases = ['prep', 'application', 'interviews', 'admissions', 'playing'];
export function validNightLine(entries) {
  if (entries === undefined) return true;
  return Array.isArray(entries) && entries.length <= lineLength && entries.every((e, i) =>
    e && [0, 1].includes(e.answer) && phases.includes(e.phase) && Number.isInteger(e.month) && e.month >= 0
    && (i < 2 || e.phase === 'playing') && (i < 3 || e.month > entries[i - 1].month)
    && ['yes', 'no', null].includes(e.verdict) && e.delta && typeof e.delta === 'object'
    && !Array.isArray(e.delta) && Object.entries(e.delta).every(([k, v]) =>
      ['energy', 'hope', 'confidence', 'health'].includes(k) && Number.isFinite(v) && Math.abs(v) <= 5));
}

const verdict = s => s.counts.accepted ? 'yes' : s.counts.rejected ? 'no' : null;
export function nightMessage(s, i) {
  const thread = nightLine(s), entries = s.nightLine || [];
  if (!i) return thread.start;
  const previous = entries[i - 1].answer;
  if (i === 1) return thread.second(previous);
  if (i === 2) return later[0](thread.arrival(previous, entries[0].answer));
  return later[i - 2](previous, entries[i] ? entries[i].verdict : verdict(s));
}

// One call per milestone. Late readers can catch up without getting a whole
// degree's worth of calls (or stat changes) in a single turn.
export function nightWait(s) {
  const entries = s.nightLine || [], i = entries.length;
  if (i >= lineLength || !phases.includes(s.phase)) return ['Line closed', '夜线已关闭'];
  if (i === 0) return null;
  if (i === 1) return s.phase !== 'prep' || s.prep?.sopSteps?.includes('draft') ? null : ['After your first draft', '写完文书初稿后'];
  if (s.phase !== 'playing') return ['After enrolment', '入学后'];
  if (i === 2) return null;
  if (s.month <= entries.at(-1).month) return ['Next month at the earliest', '最快下个月'];
  if (i === 3 && s.month < 2 && !s.projects.length) return ['First project or month 3', '启动项目或第 3 个月'];
  if (i === 4 && !verdict(s) && s.month < 12) return ['First paper decision or year 2', '收到审稿结果或博二'];
  if (i === 5 && !s.milestones.prelimAttempts && s.month < 24) return ['Prelim or year 3', '参加预考后或博三'];
  if (i === 6 && s.milestones.proposal !== 'pass' && s.month < 36) return ['Proposal or year 4', '开题通过或博四'];
  if (i === 7 && !s.milestones.thesisStarted && s.month < 48) return ['Dissertation or year 5', '开始写毕业论文或博五'];
  return null;
}

// The stat model applies caps and diminishing returns. Use it for previews
// and receipts too. Keep floating point noise out of the save format.
function receipt(before, after, change) {
  return Object.fromEntries(Object.keys(change).map(k => [k, Number((after[k] - before[k]).toFixed(1))]));
}
export function nightPreview(s, change) {
  const stats = { ...s.player.stats };
  effects({ ...s, player: { ...s.player, stats } }, change);
  return receipt(s.player.stats, stats, change);
}

export function answerNightLine(s, index, answer) {
  if (s.stage !== 'plan' || s.event || s.pushback || nightWait(s) ||
      index !== (s.nightLine?.length || 0) || ![0, 1].includes(answer)) throw new Error(t('That action is unavailable.'));
  const change = nightMessage(s, index).choices[answer].effects;
  const before = { ...s.player.stats };
  if (before.energy < -(change.energy || 0)) throw new Error(t('Not enough Energy.'));
  // The caller can become a real colleague, with the usual contact limit,
  // collaboration deadlines and risk of drifting apart. Only an explicit
  // exchange of names makes a contact and consumes network generation rolls.
  if (index === 4 && answer === 1) meetContact(s, { kind:'student', where:'nightLine' });
  effects(s, change);
  const delta = receipt(before, s.player.stats, change);
  (s.nightLine ||= []).push({ answer, phase: s.phase, month: s.month, ...entryCycle(s), verdict: verdict(s), delta });
}

export const validDeskNote = note => note === undefined || (note !== null && typeof note === 'object'
  && typeof note.from === 'string' && note.from.length <= 40
  && Number.isInteger(note.id) && !!deskNotes[note.id]
  && (note.kept === undefined || typeof note.kept === 'boolean'));

export function leaveDeskNote(s, meta, id) {
  if (s?.phase !== 'ending' || !Number.isInteger(id) || !deskNotes[id]) return;
  meta.nextNote = { id, from: s.player.name };
}

export function deliverDeskNote(s, meta) {
  if (s.phase !== 'prep' || s.deskNote || !meta.nextNote) return;
  s.deskNote = { ...meta.nextNote, kept: false };
  delete meta.nextNote;
}

export function keepDeskNote(s) {
  if (!s.deskNote || s.deskNote.kept || s.phase !== 'prep' || s.stage !== 'plan' || s.event)
    throw new Error(t('That action is unavailable.'));
  effects(s, deskNotes[s.deskNote.id].effects);
  s.deskNote.kept = true;
}

// History is append-only. Refer to the original entries so a saved clipping
// still follows language changes and never needs a second copy of the text.
export const MAX_MOMENTS = 3;
const canPin = (s, i) => Number.isInteger(i) && !!s.history[i] && !s.history[i].routine;
export function validMoments(s) {
  const pins = s.pinnedMoments;
  return pins === undefined || (Array.isArray(pins) && pins.length <= MAX_MOMENTS &&
    new Set(pins).size === pins.length && pins.every(i => canPin(s, i)));
}

export function toggleMoment(s, i) {
  if (!canPin(s, i)) throw new Error(t('That action is unavailable.'));
  const pins = s.pinnedMoments ||= [];
  if (pins.includes(i)) pins.splice(pins.indexOf(i), 1);
  else if (pins.length < MAX_MOMENTS) pins.push(i);
  else throw new Error(t('That action is unavailable.'));
}
