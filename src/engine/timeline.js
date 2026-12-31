// The graduation timeline negotiation. From year four, the player has to ask — and the
// answer turns on the advisor's willingness at least as much as on the record.
import { t } from '../i18n/index.js';
import { stances, conditions, moves, secondOpinions } from '../data/timeline.js';
import { dateLabel, phdYear } from '../data/calendar.js';
import { random, roll, clamp, pick } from './probability.js';
import { lastMonth, longRun, PUSH_MONTH } from '../data/horizon.js';
import { effects, log, message, chat, award, lastName, vars, activeProject, activeLabmates, joined, say } from './state.js';
import { manuscripts,submissions } from '../data/manuscripts.js';
import { paperQuality } from './paper.js';
import { timelyOffers } from '../data/placements.js';
import { markSearchDisclosed } from './jobsearch.js';

export const TALK_OPENS = 36;          // year four
export const DEFENSE_WINDOW = { 5: 57, 6: 69 };   // month a target year defends in

// A target is an estimate, not a booked defense or a waiver of degree requirements.
export function feasibleGraduationTarget(s, requestedYear = 5) {
  const last = lastMonth(s);
  if (s.month >= last) return null;
  const notice = longRun(s) && s.month >= PUSH_MONTH ? 1 : 2;
  const month = Math.min(last, Math.max(DEFENSE_WINDOW[requestedYear] ?? DEFENSE_WINDOW[6], s.month + notice));
  return { month, year: phdYear(month) };
}
export const agreedGraduationMonth = s => Number.isFinite(s.grad?.targetMonth) ? s.grad.targetMonth
  : Number.isFinite(s.milestones?.plannedDefense) ? s.milestones.plannedDefense
    : s.grad?.settled ? DEFENSE_WINDOW[s.grad.targetYear] ?? null : null;
export const graduationTargetMissed = s => s.grad?.settled && Number.isFinite(agreedGraduationMonth(s))
  && agreedGraduationMonth(s) < s.month && s.milestones.defense !== 'pass' && !s.milestones.graduated;
export const closedTarget = s => longRun(s)
  ? say(s, '', {pair:['No new defense date fits before enrollment ends. An agreement cannot move that deadline.',
    '学籍到期前已经排不下新的答辩了。和导师约定日期也无法延长学籍。']})
  : t('No new defense target fits before funding ends. An agreement cannot extend the funding window.');
function contextualMove(s, id) {
  const base = moves[id], target = feasibleGraduationTarget(s, id === 'accept' ? 6 : 5);
  if (!base || !target) return base;
  if (id === 'date') return { ...base,
    line: t('“I propose {month} as a defense target, subject to the dissertation being approved. Can we work backwards from that?”', { month: dateLabel(target.month, s) }),
    good: t('“Let us work backwards from that date.” It is a planning agreement. The room is not booked yet.') };
  if (id === 'offer') return { ...base, good: t('They open the calendar beside the offer. You agree on a feasible target; the offer does not waive the degree requirements.') };
  if (id === 'accept') return { ...base, label: t('Accept the later feasible target'), hint: t('Target {month}; approval and a booked defense are still required.', { month: dateLabel(target.month, s) }),
    line: t('You accept the later feasible target, with the dissertation and committee approval still to complete.') };
  return base;
}


// How strong the objective case is, 0-100. This is the part that is actually about the work.
export function gradRecord(s) {
  const best = manuscripts(s).reduce((m, p) => Math.max(m, p.progress * .5 + paperQuality(p) * .5), 0);
  const submitted = s.projects.some(p => ['Submitted', 'Rebuttal'].includes(p.status)) ? 8 : 0;
  return clamp(s.counts.accepted * 26 + (s.milestones.proposal === 'pass' ? 18 : 0) + s.readiness * .22 + best * .14 + submitted);
}
// How willing they are to let go of a productive, cheap, trained pair of hands.
export function gradWillingness(s) {
  const a = s.advisor, r = s.relationship;
  return clamp(50 + (a.caring - 50) * .5 + (r.trust - 50) * .4 + (r.satisfaction - 50) * .3
    - (a.ambition - 50) * .45 - (a.toxicity - 40) * .5 + ((s.standing ?? 60) - 60) * .2
    - (a.funding > 70 ? 6 : 0)
    + Math.min(12, (s.grad?.rounds || 0) * 4)          // asking again, later, genuinely moves them
    + (s.flags.committeeBacking ? 10 : 0));
}
// Whether the objection, when it comes, is about the work or about them.
export const objectionIsFair = s => gradRecord(s) < 45 || gradWillingness(s) >= 45;

export const ASK_COOLDOWN = 3;   // you cannot ask every month; a term has to pass
export const canAskTimeline = s => s.phase === 'playing' && s.month >= TALK_OPENS && !s.milestones.graduated
  && !!feasibleGraduationTarget(s) && (!s.grad?.settled || graduationTargetMissed(s)) && (!s.grad || !s.grad.asked || s.month - s.grad.askedMonth >= (s.grad.burned ? ASK_COOLDOWN * 2 : ASK_COOLDOWN));
export const askAgainIn = s => (s.grad && s.grad.asked && (!s.grad.settled || graduationTargetMissed(s))) ? Math.max(0, (s.grad.burned ? ASK_COOLDOWN * 2 : ASK_COOLDOWN) - (s.month - s.grad.askedMonth)) : 0;

export const HANDOVER_ENERGY = 6;
const submissionCount = submissions;
const handoverProject = s => {
  const candidates = manuscripts(s).filter(p => p.progress >= 35 && p.status !== 'Abandoned');
  return candidates.find(p => p.id === s.activeProjectId) || candidates[0];
};
const availableConditions = s => conditions.filter(c => c.id !== 'handover' || (handoverProject(s) && activeLabmates(s).length));
function assignCondition(s, condition) {
  s.grad.condition = condition;
  s.grad.conditionBaseline = { accepted: s.counts.accepted, submitted: submissionCount(s) };
  s.grad.acceptedAt = s.counts.accepted;
  s.grad.conditionProjectId = condition === 'handover' ? handoverProject(s)?.id || null : null;
  s.grad.conditionHandover = null;
  s.grad.conditionLegacy = false;
}

// Old saves did not record enough evidence to reconstruct every agreement. Preserve a known
// acceptance baseline; otherwise start counting on resume, before the next player action.
// Rendering only reads this record. It must never establish or reset a baseline.
export function reviewTimelineCondition(s) {
  const g = s.grad;
  if (!g || g.settled || g.stance !== 'conditional' || !g.condition) return;
  if (!g.conditionBaseline) {
    g.conditionBaseline = { accepted: Number.isFinite(g.acceptedAt) ? g.acceptedAt : s.counts.accepted, submitted: submissionCount(s) };
    g.conditionLegacy = g.condition !== 'draft' && !(g.condition === 'onepaper' && Number.isFinite(g.acceptedAt));
  }
  if (g.condition === 'handover' && !g.conditionProjectId) g.conditionProjectId = handoverProject(s)?.id || null;
}

export function timelineCondition(s) {
  const g = s.grad, c = conditions.find(c => c.id === g?.condition);
  if (!c || g.settled || g.stance !== 'conditional') return null;
  const base = g.conditionBaseline;
  const project = s.projects.find(p => p.id === g.conditionProjectId);
  const recipient = activeLabmates(s)[0];
  const current = {
    accepted: Math.max(0, s.counts.accepted - (base?.accepted ?? g.acceptedAt ?? s.counts.accepted)),
    submitted: Math.max(0, submissionCount(s) - (base?.submitted ?? submissionCount(s))),
    draft: s.projects.filter(p => p.kind === 'thesis').reduce((best, p) => Math.max(best, p.draft), 0),
    handover: g.conditionHandover?.projectId === project?.id && !!project && !!g.conditionHandover?.recipientId ? 1 : 0,
  }[c.check];
  const required = c.check === 'draft' ? 90 : 1;
  const blocked = c.check !== 'handover' ? null
    : s.phase !== 'playing' || s.stage !== 'plan' ? t('You can do this work when you are planning a turn.')
      : !feasibleGraduationTarget(s) ? closedTarget(s)
        : !project ? t('Start a research project and reach 35 Research before preparing a handover.')
          : !recipient ? t('There is no active labmate to receive this handover. You can still negotiate another finishing target.')
            : s.player.stats.energy < HANDOVER_ENERGY ? t('Not enough Energy ({n} needed).', { n: HANDOVER_ENERGY }) : null;
  return { ...c, current, required, met: current >= required, legacy: !!g.conditionLegacy,
    projectId: project?.id || null, projectTitle: project?.title || null,
    recipientId: recipient?.id || null, recipientName: recipient?.name || null, energy: HANDOVER_ENERGY, blocked };
}

export function documentTimelineHandover(s, projectId, recipientId) {
  const c = timelineCondition(s);
  if (!c || c.id !== 'handover' || c.met) throw new Error(t('There is no unfinished handover condition.'));
  if (c.blocked) throw new Error(c.blocked);
  if (c.projectId !== projectId || c.recipientId !== recipientId) throw new Error(t('The handover details changed. Review the project and recipient before continuing.'));
  const recipient = activeLabmates(s).find(l => l.id === recipientId);
  effects(s, { energy: -HANDOVER_ENERGY });
  recipient.bond = clamp(recipient.bond + 4);
  s.grad.conditionHandover = { projectId, recipientId, recipientName: recipient.name, month: s.month, week: s.week };
  const line = t('You document the commands, dependencies and known failures for “{title}”, then walk {name} through the notes. The README finally contains more than the project title.', { title: c.projectTitle, name: recipient.name });
  log(s, line);
  chat(s, `dm:${recipient.id}`, s.player.name, t('I shared the handover notes for “{title}”, including the parts that still need work.', { title: c.projectTitle }), { mine: true });
  chat(s, `dm:${recipient.id}`, recipient.name, t('Got the notes. If something only works on your laptop, I will have a more specific question now.'));
  checkCondition(s);
}

export function openTimeline(s) {
  // A pre-fix save can contain a fulfilled promise that the monthly check missed. Honor it
  // before a stale "Raise it again" button charges for and replaces that agreement.
  if (timelineCondition(s)?.met) {
    checkCondition(s);
    if (s.grad.settled) return s.grad;
  }
  if (!feasibleGraduationTarget(s)) throw new Error(closedTarget(s));
  if (!canAskTimeline(s)) throw new Error(t('Too early to ask, or already settled. The question keeps.'));
  const record = gradRecord(s), willing = gradWillingness(s);
  const id = record < 35 ? 'notReady' : willing > 62 ? 'yes' : willing > 40 ? 'conditional' : 'deflect';
  const cond = id === 'conditional' ? pick(s, availableConditions(s)) : null;
  const prior = s.grad || {};
  s.grad = {
    ...prior,
    asked: true, askedMonth: s.month, rounds: (prior.rounds || 0) + 1,
    stance: id, condition: cond ? cond.id : null,
    record: Math.round(record), willing: Math.round(willing),
    line: vars(t(pick(s, stances[id].lines)), { condition: cond ? t(cond.text) : '' }),
    settled: id === 'yes', targetYear: id === 'yes' ? 5 : null,
    used: [], targetMonth: null, burned: false,
    conditionBaseline: null, conditionProjectId: null, conditionHandover: null, conditionLegacy: false,
  };
  if (cond) assignCondition(s, cond.id);
  if (id === 'yes') s.grad.line = t('They open the calendar. “Yes, we can agree a target. The draft still needs approval, and the defense still needs booking.”');
  effects(s, { energy: -4, stress: id === 'yes' ? -8 : 6 });
  log(s, joined(t('You asked about finishing.'), ' ', s.grad.line));
  if (id === 'yes') settle(s, 5, t('They agreed in the room, without being pushed.'));
  return s.grad;
}

function settle(s, year, how) {
  const target = feasibleGraduationTarget(s, year);
  if (!target) return false;
  s.grad = { ...(s.grad || {}), settled: true, targetYear: target.year, targetMonth: target.month, how };
  s.milestones.targetGradYear = target.year;
  s.milestones.plannedDefense = target.month;
  log(s, t('Agreed defense target: {month}, in year {year}. This is not a booking; the dissertation still needs approval. {how}', { month: dateLabel(target.month, s), year: target.year, how }));
  message(s, t('Graduate Studies'), t('Expected completion updated'),
    t('Your planning record now targets {month}. The defense must be booked separately after draft approval; revisions and deposit follow a pass.', { month: dateLabel(target.month, s) }), 'portal', 'inbox', 'policies');
  chat(s, 'advisor', s.advisor.name, t('“{month}, as a target. Send me the draft and we will see what still needs doing.”', { month: dateLabel(target.month, s) }));
  // Preserve the negotiation trade-off: agreeing to the advisor's later target still costs
  // hope, even when both feasible dates fall inside the final year.
  effects(s, year === 5 ? { hope: 14, confidence: 8, stress: -6 } : { hope: -8, stress: 4, satisfaction: 4 });
  if (target.year === 5) award(s, 'ontime');
  return true;
}

export function timelineMoves(s) {
  const g = s.grad;
  if (!g || g.settled || g.burned || !feasibleGraduationTarget(s)) return [];
  const used = g.used || [];
  const list = [];
  if (g.stance !== 'notReady') {
    list.push({ ...moves.evidence, done: used.includes('evidence') });
    list.push({ ...contextualMove(s, 'date'), done: used.includes('date') });
    list.push({ ...moves.committee, done: used.includes('committee') });
  }
  // The offer move only exists if there is an offer, and only once in a run.
  if (!s.flags.usedOfferAsLeverage && !used.includes('offer') && timelyOffers(s).length)
    list.push({ ...contextualMove(s, 'offer'), done: false, danger: true });
  list.push({ ...moves.second, done: used.includes('second') });
  list.push({ ...contextualMove(s, 'accept'), done: false });
  return list;
}

export function playTimelineMove(s, id) {
  const g = s.grad;
  if (!g || g.settled) throw new Error(t('That conversation is over for now.'));
  if (g.burned) throw new Error(t('Not after that. You will have to let a term pass and come back to it.'));
  if (!feasibleGraduationTarget(s)) throw new Error(closedTarget(s));
  const move = contextualMove(s, id);
  if (!move) throw new Error(t('That is not something you could say.'));
  if ((g.used || []).includes(id) && id !== 'accept') throw new Error(t('You have tried that. Trying it again is just repeating yourself.'));
  if (id === 'offer' && s.flags.usedOfferAsLeverage) throw new Error(t('You already put an offer on the table earlier this run.'));
  if (id === 'offer' && !timelyOffers(s).length) throw new Error(t('You have no offer to put on the table.'));
  if (!timelineMoves(s).some(m => m.id === id && !m.done)) throw new Error(t('That is not something you could say.'));
  g.used = [...(g.used || []), id];

  if (id === 'accept') {
    settle(s, 6, t('You accepted the later feasible target.'));
    return { id, line: t(move.line), outcome: 'settled' };
  }

  if (id === 'second') {
    // The only move that buys information rather than ground.
    const fair = objectionIsFair(s);
    const line = t(pick(s, fair ? secondOpinions.fair : secondOpinions.unfair));
    g.knowsTruth = fair ? 'fair' : 'unfair';
    effects(s, { hope: fair ? -2 : 6, stress: fair ? 2 : -4 });
    award(s, 'askedaround');
    log(s, joined(t(move.line), ' ', line));
    return { id, line: joined(t(move.line), ' ', line), outcome: 'informed', fair };
  }

  if (id === 'offer') {
    const o = timelyOffers(s)[0];
    if (!o) throw new Error(t('You have no offer to put on the table.'));
    const legible = { tenure_track: 1, teaching_faculty: .9, abroad: .8, postdoc: .8, national_lab: .7, soft_money: .7, policy: .6, industry_research: .6, quant: .45, product_eng: .5, founder: .35 }[o.track] ?? .6;
    const clock = (o.deadlineMonth - s.month) <= 1 ? .18 : (o.deadlineMonth - s.month) <= 2 ? .10 : 0;
    const strength = clamp(legible * (.45 + Math.min(100, gradRecord(s)) / 100 * .55) + clock, 0, 1);
    const odds = clamp(.26 + strength * .40 + (gradWillingness(s) - 45) / 280 + gradRecord(s) / 600
      - (gradRecord(s) < 35 ? .16 : 0) - (s.advisor.ambition - 50) / 280 - (s.advisor.toxicity - 40) / 220
      - s.relationship.dependency / 500 + (s.flags.committeeBacking ? .07 : 0)
      + (s.jobs?.secret?.disclosed ? .05 : -.05), .12, .86);
    // One shadow roll, evaluated whether you win or lose. It is never shown.
    const shadow = roll(s, clamp(.34 - (s.advisor.caring - 50) * .008 + (s.advisor.toxicity - 40) * .010
      + (s.advisor.ambition - 50) * .006 - (s.relationship.trust - 50) * .006 + (s.relationship.dependency - 20) * .004
      - (s.jobs?.secret?.disclosed ? .10 : 0) - (s.flags.committeeBacking ? .05 : 0), .04, .74));
    const won = roll(s, odds);
    // The advisor may have been surprised by the offer on this roll only.
    markSearchDisclosed(s);
    const text = joined(t(move.line), ' ', t(won ? move.good : move.bad));
    log(s, text);
    s.flags.usedOfferAsLeverage = true;
    if (shadow) s.letterDrag = (s.letterDrag || 0) + (won ? 1 : 2);
    award(s, 'leverage');
    if (won) {
      effects(s, { trust: shadow ? 0 : 4, hope: 16 });
      settle(s, 5, t('You put an offer on the table and the table moved.'));
      return { id, line: text, outcome: 'settled', won: true };
    }
    effects(s, { satisfaction: shadow ? -14 : -8, conflict: shadow ? 18 : 6, hope: -10, stress: shadow ? 12 : 4, ...(shadow ? { trust: -6 } : {}) });
    if (shadow) { g.burned = true; s.standing = clamp((s.standing ?? 60) - 4); }
    return { id, line: text, outcome: 'open', won: false };
  }

  const record = gradRecord(s), willing = gradWillingness(s);
  const base = {
    evidence: .28 + record / 260 + s.player.skills.communication / 300 + s.player.skills.writing / 400,
    date: .22 + (s.player.stats.confidence - 45) / 240 + record / 400,
    committee: .24 + s.player.skills.networking / 260 + (s.relationship.conflict < 40 ? .08 : -.08) + (s.counts.accepted ? .1 : -.06),
  }[id];
  const odds = clamp(base + (willing - 45) / 260 - (s.advisor.toxicity - 40) / 320, .08, .88);
  const won = roll(s, odds);
  const text = joined(t(move.line), ' ', t(won ? move.good : move.bad));
  log(s, text);

  if (won) {
    if (id === 'committee') { s.flags.committeeBacking = true; effects(s, { academicCapital: 4, satisfaction: -5, conflict: 6 }); }
    if (id === 'date') { s.player.personality.boundarySetter++; effects(s, { confidence: 6 }); }
    if (id === 'evidence') { s.player.personality.independent++; effects(s, { trust: 5 }); }
    // A won move upgrades the stance one step; two wins from a deflection still gets you out.
    if (g.stance === 'deflect') {
      g.stance = 'conditional';
      const condition = pick(s, availableConditions(s));
      assignCondition(s, condition.id);
      g.line = t('They finally name the remaining work: {condition}. You put it in the shared plan before closing the calendar.', { condition: t(condition.text) });
      log(s, g.line);
      effects(s, { hope: 8 });
    }
    else { settle(s, 5, t('You made the case and it landed.')); award(s, 'heldthedate'); return { id, line: text, outcome: 'settled', won }; }
  } else {
    effects(s, { satisfaction: id === 'committee' ? -10 : -5, stress: 6, hope: -4, ...(id === 'committee' ? { conflict: 10 } : {}) });
  }
  return { id, line: text, outcome: g.settled ? 'settled' : 'open', won };
}

// Check the agreed condition after progress changes. Meeting it settles the target.
export function checkCondition(s) {
  const g = s.grad;
  if (s.phase !== 'playing' || s.milestones.graduated || !g || g.settled || g.stance !== 'conditional' || !g.condition || !feasibleGraduationTarget(s)) return;
  reviewTimelineCondition(s);
  if (timelineCondition(s)?.met) {
    settle(s, 5, t('You met the condition they set, and they kept their word.'));
    award(s, 'metthebar');
  }
}

// If the player never asks, the default is the long road — stated once, without judgement.
export function timelineDrift(s) {
  if (s.phase !== 'playing' || s.milestones.graduated) return;
  checkCondition(s);
  if (s.month === TALK_OPENS && !s.grad?.asked) {
    chat(s, 'advisor', s.advisor.name, t('Year four. At some point we should talk about what finishing looks like. Whenever you are ready.'));
    log(s, t('Year four begins. The invitation is there; you still have to put a date on the agenda.'));
  }
  if (s.month === 52 && !s.grad?.settled) {
    log(s, t('There is still no agreed finishing date. The sixth year is arriving by default, which is how most sixth years arrive.'));
    s.milestones.targetGradYear = s.milestones.targetGradYear || 6;
  }
}
