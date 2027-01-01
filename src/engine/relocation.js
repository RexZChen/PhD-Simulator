import { negotiating, openQuestion } from '../data/defense-talk.js';
import { expandedIds } from '../data/expanded-schools.js';
import { schools,originalSchools } from '../data/catalog.js';
import { monthOf } from '../data/calendar.js';
import { requirement } from '../data/degree.js';
import { isReading } from '../data/journey.js';
import { t } from '../i18n/index.js';
import { lastMonth } from '../data/horizon.js';
import { effects, log, say, award, newName, lastName, preserveStoryCast } from './state.js';
import { newAdvisor } from './advisor.js';
import { completeTenureDeparture } from './tenure.js';
import { endSupervision } from './supervision.js';

// A partner program available through a faculty move only. The original
// calendar, completed credits and US-dollar-equivalent ledger carry over.
const partner = {
  id:'northquay', name:'North Quay University', country:'CA', prestige:78, rent:1350, stipend:2890,
  difficulty:68, structure:'project', climate:'cold', tax:.15, topic:'systems',
  topics:['ml','nlp','systems','theory','hci','robotics'],
  crest:{symbol:'tower',motto:'The lake is frozen. The budget too.',c1:'navy',c2:'gold'},
};

// A guarantee ending in July cannot answer a request about August's rent.
export function transferCoversRemainingSummer(s) {
  const month = monthOf(s.month), support = s.transferSupport;
  if (month < 3 || month > 8 || !support || support.schoolId !== s.program?.id) return false;
  const first = s.month + Math.max(0, 6 - month);
  const last = s.month + 8 - month;
  return support.from <= first && support.until > last;
}

const hash = text => {
  let n = 2166136261;
  for (const char of text) n = Math.imul(n ^ char.charCodeAt(0), 16777619) >>> 0;
  return n;
};

// Rendering a quote must never consume the run's random stream.
export function relocationQuote(s, { abroad = false, independent = false } = {}) {
  if (s.pendingRelocation) return structuredClone(s.pendingRelocation);
  if (s.phase !== 'playing' || !s.advisor || !s.program || s.month >= lastMonth(s)) return null;
  const poolOfSchools=expandedIds.has(s.program.id)?schools:originalSchools;
  const others = poolOfSchools.filter(x => x.id !== s.program.id);
  const matching = others.filter(x => x.topics.includes(s.player.profile.topic));
  const pool = matching.length ? matching : others;
  if (!pool.length) return null;
  const index=hash(`${s.advisor.id}|${s.seed}`) + Number(independent);
  const destination = abroad && s.program.id !== partner.id ? partner : pool[index % pool.length];
  return { advisorId: s.advisor.id, advisorName: s.advisor.name, fromSchoolId: s.program.id,
    schoolId: destination.id, schoolName: destination.name, moveMonth: s.month + 1,
    cost: destination.country ? 2600 : 1600, stipend: destination.stipend, rent: destination.rent,
    supportMonths: Math.min(12, lastMonth(s) - s.month) };
}

export function commitRelocation(s, options) {
  if (s.pendingRelocation) return false;
  const quote = relocationQuote(s, options);
  if (!quote) return false;
  const debtBefore = s.debt || 0;
  effects(s, { money: -quote.cost });
  s.pendingRelocation = { ...quote, committedMonth: s.month, borrowed: (s.debt || 0) - debtBefore };
  log(s, t('Transfer arranged to {school}. Moving deposit: ${cost}. Arrival is next month; the new stipend and rent begin then.', { school: quote.schoolName, cost: quote.cost }));
  return true;
}

export const transferSupportActive = s => !!s.transferSupport
  && s.transferSupport.schoolId === s.program?.id
  && s.month >= s.transferSupport.from && s.month < s.transferSupport.until;

// Keep the signed minutes in the journal. A new registrar can change the
// publication minimum even when the same people sit on the committee.
function transferReceipt(s,before) {
  if (!isReading(s)) return;
  const after = requirement(s, 'defense').need;
  const ref = { pair: s.journey?.objectives ? (openQuestion(s)?[
    'You move. The committee stays. Your question about graduation is still on the agenda.',
    '学籍转了，委员会照旧。毕业条件还在议程上。',
  ]:[
    `The committee carries over the signed terms for all ${after} proposed studies.`,
    `委员会把开题的 ${after} 项工作和谈好的认定方式原样转了过去。`,
  ]) : negotiating(s) ? openQuestion(s) ? [
    'New address, same committee. How many papers? Still up for discussion.',
    '学籍转了，委员会照旧。几篇能毕业？还得接着谈。',
  ] : [
    `The committee carries over your agreement for ${after} accepted lead papers.`,
    `委员会把之前谈好的条件一并转了过去，主导录用 ${after} 篇。`,
  ] : before === after ? [
    `Your committee comes with you. ${s.program.name} also requires ${after} accepted lead papers to defend.`,
    `答辩委员照旧。新校也要求 ${after} 篇主导论文获录用。`,
  ] : [
    `Your committee comes with you. To defend at ${s.program.name} you need ${after} accepted lead papers. It used to be ${before}.`,
    `学籍转了，答辩委员没换。新校要求 ${after} 篇主导论文获录用，原校是 ${before} 篇。`,
  ] };
  // Another event can intervene between signing the transfer and moving.
  const page = s.journey.pages.at(-1);
  if (page && page.end == null) page.aside ??= s.history.length;
  log(s, say(s, '', ref), false, ref);
}

export function processRelocation(s) {
  const pending = s.pendingRelocation;
  if (!pending) return false;
  const destination = pending.schoolId === partner.id ? partner : schools.find(x => x.id === pending.schoolId);
  if (s.advisor?.id !== pending.advisorId || s.program?.id !== pending.fromSchoolId || !destination) {
    const debtRefund = Math.min(s.debt || 0, pending.borrowed || 0);
    s.debt = (s.debt || 0) - debtRefund;
    effects(s, { money: pending.cost - debtRefund });
    s.relocationHistory ||= [];
    s.relocationHistory.push({ ...pending, status: 'cancelled', resolvedMonth: s.month, refunded: pending.cost });
    s.pendingRelocation = null;
    log(s, t('The transfer arrangement no longer matches your advisor or program. The move is cancelled and the ${cost} deposit is refunded.', { cost: pending.cost }));
    return false;
  }
  if (s.month < pending.moveMonth) return false;
  const previousMinimum = requirement(s,'defense').need;
  completeTenureDeparture(s, pending.independent ? 'reassigned' : 'relocated');
  if (s.supervision?.kind === 'handover') endSupervision(s, 'relocated');
  preserveStoryCast(s);
  s.relocationHistory ||= [];
  s.relocationHistory.push({ ...pending, status: 'completed', resolvedMonth: s.month,
    previousProgram: structuredClone(s.program), previousHousing: structuredClone(s.housing),
    previousTeaching: { ta: s.ta, raLost: structuredClone(s.raLost || null) }, committee: [...(s.committee || [])] });
  // Visitors work at the host, pay local rent and draw the host stipend.
  // Degree rules and the name printed on the diploma belong to the registrar.
  s.program = pending.visitor ? {
    ...s.program, id:destination.id, rent:destination.rent, stipend:destination.stipend,
    tax:destination.tax, country:destination.country, climate:destination.climate,
    visiting:{ homeId:s.program.id, host:destination.name, since:s.month },
  } : structuredClone(destination);
  if (pending.independent) {
    s.pendingRelocation = null;
    newAdvisor(s, pending.reason || 'fellowship', { changeGroup: true });
  } else {
    s.advisor.schoolId = destination.id;
    const catalogAdvisor = s.advisors.find(a => a.id === s.advisor.id);
    if (catalogAdvisor) catalogAdvisor.schoolId = destination.id;
  }
  s.housing = { ...s.housing, rentDelta: 0, commute: 0 };
  for (const key of ['roommate', 'further', 'closer']) delete s.lifeCooldowns?.[key];
  delete s.flags.roommate;
  s.scheduled=s.scheduled.filter(e=>e.id!=='roommate');
  for (const key of ['remoteAdvisor', 'hardTA', 'extraTA', 'summerTA', 'summerCovered', 'fundingGap', 'raise']) delete s.flags[key];
  s.raLost = null;
  s.ta = false;
  s.transferSupport = { advisorId: s.advisor.id, schoolId: destination.id, from: s.month, until: s.month + pending.supportMonths };
  for (const mate of s.labmates || []) if (mate.status === 'active') mate.schoolId = destination.id;
  for (const peer of s.peers || []) {
    peer.schoolId ||= pending.fromSchoolId;
    if (peer.status === 'active') peer.status = 'remote';
  }
  const faculty = s.advisors.filter(a => a.schoolId === destination.id && a.id !== s.advisor.id);
  for (let i = 0; i < 2; i++) {
    const professor = faculty[i];
    s.peers.push({ id: `peer-transfer-${s.relocationHistory.length}-${i}`, name: newName(s),
      labOf: professor?.name || newName(s), archetype: professor?.archetype || 'parent',
      fate: i ? 'struggle' : 'thrive', bond: 35, status: 'active', schoolId: destination.id });
  }
  if (pending.independent) {
    const name=lastName(s.advisor.name);
    const ref={pair:[`You arrive at ${destination.name}. Prof. ${name} hands you a key. The old lab still has your name on its door.`,
      `你到了 ${destination.name}。${name} 老师递来新钥匙。原来那间实验室的门上还贴着你的名字。`]};
    log(s,say(s,'',ref),false,ref);
    transferReceipt(s,previousMinimum);
    return true;
  }
  s.flags.movedWithAdvisor = true;
  award(s, 'wentwiththem');
  s.pendingRelocation = null;
  if(pending.visitor) {
    const ref={pair:[`You arrive at ${destination.name} as a visitor. ${s.program.name} keeps your registration and will host the defense. Both IT departments send you a password reset.`,
      `你以访问生身份到了 ${destination.name}。学籍和答辩都留在 ${s.program.name}。两所学校的网管同时发来了密码重置邮件。`]};
    log(s,say(s,'',ref),false,ref);
    return true;
  }
  log(s, t('Arrived at {school} with your advisor and lab. The new housing starts at ${rent} a month, with a ${stipend} gross monthly stipend and {months} months of RA support. Completed academic work and your continuing committee are preserved; your former cohort stays in touch remotely.', { school: destination.name, rent: destination.rent, stipend: destination.stipend, months: pending.supportMonths }));
  transferReceipt(s,previousMinimum);
  return true;
}
