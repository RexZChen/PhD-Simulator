// Being in the channel: reacting, answering one person rather than the room, and the DMs that
// are not with your advisor.
import { t, readSource } from '../i18n/index.js';
import { reactions, reactionById, replyKinds, replyKindById, repliesFor, dmOpeners, DM_NOTE } from '../data/slack.js';
import { random, roll, clamp, pick } from './probability.js';
import { effects, log, chat, award, firstName, labmateById, joined, activeLabmates } from './state.js';
import { isConversationNote, isAutomaticReply } from './conversation.js';

export const REACT_COST = 0;

const canDm = (s, p) => p && (p.status === 'active' || p.status === 'remote' && (s.peers || []).some(x => x.id === p.id));
function messageSender(s, m) {
  // Early saves and the original welcome posts have names only.
  const id = m.senderId || (m.channel?.startsWith('dm:') && m.channel.slice(3));
  if (id) return labmateById(s, id);
  return s.labmates?.find(p => p.name === m.sender) || s.peers?.find(p => p.name === m.sender);
}

function audience(s, channel) {
  if (channel === 'general') return activeLabmates(s);
  if (channel === 'cohort') return (s.peers || []).filter(p => canDm(s, p));
  return []; // A private conversation has no onlookers.
}

function messageEffects(s, m, { labBond, ...rest }) {
  if (labBond && m.channel === 'general') rest.labBond = labBond;
  if (labBond && m.channel === 'cohort') rest.peerBond = labBond;
  if (labBond && m.channel?.startsWith('dm:')) {
    const recipient = messageSender(s, m);
    if (recipient) recipient.bond = clamp(recipient.bond + labBond);
  }
  effects(s, rest);
}

// React to one message. Free, quick, and the smallest real thing you can do for someone.
export function react(s, messageId, reactionId) {
  const m = s.chatMessages.find(x => x.id === messageId);
  const r = reactionById(reactionId);
  if (!m || !r) throw new Error(t('That message is gone.'));
  if (isConversationNote(m) || isAutomaticReply(m)) throw new Error(t('This is a conversation note, not a message to answer.'));
  if (archivedMessage(s, m)) throw new Error(t('Archived message · replies closed'));
  if (m.mine) throw new Error(t('Reacting to your own message is a choice, and not one this game supports.'));
  m.reacts = m.reacts || [];
  if (m.reacts.some(x => x.id === reactionId && x.mine)) {
    m.reacts = m.reacts.filter(x => !(x.id === reactionId && x.mine));
    return { removed: true };
  }
  m.reacts.push({ id: reactionId, mine: true });
  const who = messageSender(s, m);
  messageEffects(s, m, r.effects);
  if (r.personality) s.player.personality[r.personality]++;
  // Sometimes someone piles on, which is the whole social physics of a channel.
  const others = audience(s, m.channel).filter(x => x !== who);
  if (others.length && roll(s, .35)) m.reacts.push({ id: reactionId, by: firstName(pick(s, others).name) });
  s.counts.reactions = (s.counts.reactions || 0) + 1;
  if (s.counts.reactions === 25) award(s, 'reactor');
  return { added: true, who: who?.name };
}

// Answer one person. Most messages invite nothing; the ones that do are worth the energy.
export function archivedMessage(s, m) {
  if (!m || m.mine) return false;
  if ((s.formerAdvisors || []).some(a => m.senderId ? a.id === m.senderId : a.name === m.sender)) return true;
  const sender = messageSender(s, m);
  return !!sender && !canDm(s, sender);
}
export const replyOptionsFor = (s, m) => (m && !m.mine && !m.repliedWith && !isConversationNote(m) && !isAutomaticReply(m) && !archivedMessage(s, m))
  ? (Array.isArray(m.allowedReplyIds) ? m.allowedReplyIds : repliesFor(readSource(m.body, m.i18n)))
    .map(id => replyKinds[id]).filter(Boolean) : [];

export function replyTo(s, messageId, kindId, composed = '') {
  const m = s.chatMessages.find(x => x.id === messageId);
  const kind = replyKindById(kindId);
  if (!m || !kind) throw new Error(t('There is nothing to answer there.'));
  if (m.repliedWith) throw new Error(t('You already answered that one.'));
  if (!replyOptionsFor(s, m).some(k => k.id === kindId)) throw new Error(t('That is not something that message invites.'));
  if (s.player.stats.energy < kind.energy) throw new Error(t('Not enough Energy.'));
  m.repliedWith = kindId;

  messageEffects(s, m, kind.effects);
  if (kind.personality) s.player.personality[kind.personality]++;
  chat(s, m.channel, s.player.name, composed || t(pick(s, kind.drafts)), { mine: true, replyTo: m.id });
  const n = kind.quietReply ? 0 : roomReacts(s, kindId, m.channel);
  const back = t(pick(s, kind.replies));
  chat(s, m.channel, m.sender, back, {
    ...(m.senderId ? { senderId: m.senderId } : {}),
    ...(kind.quietReply ? { allowedReplyIds: [] } : {}),
  });
  return { line: back, reacts: n };
}

// The room answering you, in chips rather than in prose.
//
// Posting used to produce a sentence about the reaction — "Four reactions. The senior student asks
// a real question about it" — printed under a message that visibly had none. The sentence is the
// tell that the room is scenery. So the room reacts for real now, on your own message, and the
// number of people who do is about how well you are known and how well you are doing.
//
// Silence is one of the outcomes and it is the whole joke. It is not an error state and it does
// not get a consolation chip: a post nobody answers looks exactly like a post nobody answered.
const REACT_FOR = {
  boast: ['fire', 'plus1', 'eyes'], help: ['heart', 'plus1', 'fire'],
  support: ['heart', 'sob'], ask: ['eyes', 'plus1'], vent: ['sob', 'heart', 'laugh'],
};
export function roomReacts(s, kindId, channel) {
  const mine = [...s.chatMessages].reverse().find(m => m.mine && m.channel === channel);
  if (!mine) return 0;
  const room = audience(s, channel);
  if (!room.length) return 0;
  const bond = room.reduce((a, x) => a + (x.bond || 50), 0) / room.length;
  // A well-liked person in a good month gets three or four; a stranger in a bad one gets nothing,
  // and that is a real thing that happens in a real channel on a real Tuesday.
  const warmth = clamp((bond - 34) / 66 + ((s.standing ?? 60) - 50) / 220, .05, .92);
  const glyphs = REACT_FOR[kindId] || ['plus1', 'eyes'];
  mine.reacts = mine.reacts || [];
  let n = 0;
  for (const who of room) {
    if (n >= 4) break;
    if (!roll(s, warmth * (n === 0 ? 1 : .55))) continue;
    mine.reacts.push({ id: pick(s, glyphs), by: firstName(who.name) });
    n++;
  }
  return n;
}

// ── Direct messages with people who are not your advisor ──────────────────────
export const dmChannel = id => `dm:${id}`;
export const dmPeople = s => [...(s.labmates || []), ...(s.peers || [])]
  .filter(p => canDm(s, p) && (dmOpeners[p.role] || dmOpeners[p.fate ? 'peer' : 'peer']))
  .map(p => ({ ...p, channel: dmChannel(p.id), kind: dmOpeners[p.role] ? p.role : 'peer' }));

export function dmOptions(s, personId) {
  const who = labmateById(s, personId);
  if (!canDm(s, who)) return [];
  const kind = dmOpeners[who.role] ? who.role : 'peer';
  const used = s.dmUsed?.[personId] || [];
  const milestones = s.milestones || {};
  const pastQualifier = ['pass', 'conditional'].includes(milestones.prelim);
  const stage = milestones.defense === 'pass' ? 'finished'
    : milestones.proposal === 'pass' ? 'defense' : pastQualifier ? 'proposal' : 'qualifier';
  return (dmOpeners[kind] || []).filter(o => !o.stage || o.stage === stage)
    .map(o => ({ ...o, done: used.includes(o.id) }));
}

export function sendDm(s, personId, openerId, composed = '') {
  const who = labmateById(s, personId);
  if (!canDm(s, who)) throw new Error(t('You cannot message them.'));
  const opts = dmOptions(s, personId);
  const o = opts.find(x => x.id === openerId);
  if (!o) throw new Error(t('That is not something you would ask them.'));
  if (o.done) throw new Error(t('You have already asked them that.'));
  if (s.player.stats.energy < o.energy) throw new Error(t('Not enough Energy.'));
  s.dmUsed = s.dmUsed || {};
  s.dmUsed[personId] = [...(s.dmUsed[personId] || []), openerId];

  effects(s, { energy: -o.energy });
  const { labBond, peerBond, ...rest } = o.effects;
  effects(s, rest);
  if (labBond || peerBond) who.bond = clamp(who.bond + (labBond || peerBond));
  const ch = dmChannel(personId);
  chat(s, ch, s.player.name, composed || t(o.draft), { mine: true });
  chat(s, ch, who.name, t(o.reply));
  if (!s.flags.firstDm) { s.flags.firstDm = true; log(s, t(DM_NOTE)); award(s, 'sidebar'); }
  return { reply: t(o.reply) };
}
