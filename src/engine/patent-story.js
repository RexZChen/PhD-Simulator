import { PATENT, officeAction } from '../data/patent.js';
import { sealedPaper } from '../data/story.js';
import { past } from '../data/degree.js';
import { decision, narrate } from './terms.js';
import { absWeek, award, effects } from './state.js';
import { ventureProject, resolveVentureChoice } from './venture.js';
import { patentReader, openPatent, nextPatentMeeting, doPatentMeeting, answerOfficeAction,
  finishPatentAfterDegree } from './patent.js';

const meetings = ['patentExplain', 'patentUse', 'patentClaims'];
export const patentKinds = ['patentDisclosure', ...meetings, 'patentAction', 'patentDecision'];

function firstPaper(s) {
  const date = p => p.submissionHistory?.at(-1)?.decided ?? s.month;
  return s.projects.filter(p => p.status === 'Accepted' && !p.prior && !['prior', 'thesis'].includes(p.kind))
    .sort((a, b) => date(a) - date(b))[0];
}

const finishingDegree = s => s.milestones.thesisStarted || s.thesis || s.milestones.graduated;
const examDue = s => ['prelim', 'proposal', 'defense'].some(k => {
  const month = s.milestones[k + 'Month'];
  return month != null && s.milestones[k] !== 'pass' && month >= s.month && month <= s.month + 1;
});

// Waiting is calendar time. Reopening the inbox, changing pace or turning
// several other pages this month never schedules another patent meeting.
export function patentScene(s) {
  if (!patentReader(s) || s.phase !== 'playing' || s.stage !== 'plan' || s.event || sealedPaper(s) ||
      s.leaveWeeks || s.pendingRelocation || finishingDegree(s) || examDue(s)) return;
  const pt = s.patent;
  const energy = s.player.stats.energy;
  if (!pt) {
    if (past(s, 'patentDisclosure') || s.seen.spin_disclosure || s.flags.ipIgnored || energy < 5) return;
    const project = firstPaper(s);
    if (!project) return;
    const startup = !s.venture && ventureProject(s)?.id === project.id;
    return decision('patentDisclosure', ['file', 'read', 'ignore'], { project, startup }, project.id);
  }
  if (pt.stage === 'meetings') {
    const m = nextPatentMeeting(s);
    const prev = pt.meeting ? past(s, meetings[pt.meeting - 1]) : null;
    if (!m || s.month <= (prev?.month ?? pt.startedMonth)) return;
    const options = m.choices.filter(c => energy >= -c.effects.energy &&
      (c.id !== 'advisor' || pt.inventor?.id === s.advisor.id));
    if (options.length < 2) return;
    return decision(meetings[pt.meeting], options.map(c => c.id), { options }, m.id);
  }
  if (pt.stage === 'action') {
    const options = officeAction.choices.filter(c => energy >= -c.effects.energy);
    if (options.length < 2) return;
    return decision('patentAction', options.map(c => c.id), { options });
  }
  if (pt.outcome && !past(s, 'patentDecision')) return closingScene(pt, pt.outcome);
}

function disclose(s, p, { project, startup }) {
  // Retire the once-only desktop invitation too. A disclosure does not
  // authorize the separate company proposal unless the player asks for it.
  s.seen.spin_disclosure = 1;
  p.ref = project.id;
  if (p.choice === 'ignore') {
    s.flags.ipIgnored = true;
    effects(s, { energy: 1 });
    narrate(s, p, 'The paper stays on your CV. Three calendar invites disappear. You may have just invented a free afternoon.',
      '论文留在简历上，三场会从日历上消失了。你发明了一个不用开会的下午。');
    return;
  }
  const read = p.choice === 'read';
  if (read) {
    s.flags.ipInformed = true;
    award(s, 'readthepolicy');
    if (startup) {
      resolveVentureChoice(s, 'spin_disclosure', 'read');
      s.scheduled.push({ id: 'spin_advisor_idea', week: absWeek(s) + 8 });
    }
  }
  effects(s, read ? { energy: -4, career: 3, skill: { writing: 1 } } :
    { energy: -5, academicCapital: 4, career: 5 });
  openPatent(s, project.id);
  if (read && startup) narrate(s, p,
    'Disclosure filed. You ask for a startup proposal too. The licensing split has nothing to do with company equity. You underline that twice.',
    '已提交发明说明，也约了聊创业。专利分成和公司股权是两笔账。你用两种颜色画了线。');
  else if (read) narrate(s, p,
    'You find the split on page 38 and file the disclosure. Your share of the inventors’ royalties is 30%. So far that comes to $0.',
    '翻到第 38 页才找到分成条款。你交了发明说明。发明人收益里你拿三成，目前合计零元。');
  else narrate(s, p,
    'The university gets your disclosure. The patent office hasn’t seen it yet. First, three short meetings. The first is booked for two hours.',
    '学校收到了发明说明。离正式申请还差三场“短会”。第一场约了两个小时。');
}

const minutes = {
  plain: ['You cut the abstract down to two sentences. The attorney pastes both into the draft. That took ninety minutes.',
    '九十分钟后，你把摘要讲成两句话。律师原封不动粘进了草稿。'],
  precise: ['You get “usually” removed from the draft. The attorney bills another quarter hour. Your definition now fits.',
    '律师删掉了“大概”，又记了十五分钟工时。定义终于写准了。'],
  defer: ['The summary is 80% right. The missing 20% is what you invented.',
    '律师概括对了八成。漏掉的两成刚好是你发明的。'],
  use: ['Three examples. The attorney crosses out “further research” and keeps the other two.',
    '举了三个用途。律师划掉“继续做研究”，留下了另外两个。'],
  honest: ['“That’s fair. I still need something for the box.” You both watch the cursor blink.',
    '“可以理解。可这栏是必填的。”你俩看着光标一闪一闪。'],
  ask: ['The attorney shows you what sank a similar application. You add a worked example before lunch.',
    '律师翻出一件类似申请被驳回的理由。午饭前，你照着补了个实例。'],
  push: ['You narrow Claim 1 and widen Claim 7. A competitor now has to do more than rename a variable.',
    '第一条收窄，第七条放宽。对手想绕过去，光改个变量名不够了。'],
  sign: ['You sign draft four. Draft five arrives with one change. Your signature is on page six now.',
    '你签了第四稿。第五稿只改了一处，签名挪到了第六页。'],
  advisor: ['Your PI catches two real errors before dinner. You briefly stop doing the math on that 70%.',
    '晚饭前导师挑出两处真错。你暂时不计较那七成了。'],
};

const replies = {
  fight: ['Three weekends later you find the step their 1998 patent needs and yours skips. Counsel sends the comparison.',
    '搭进去三个周末，终于找到旧专利必须做、你的方法能跳过的那一步。律师交了对照表。'],
  lawyer: ['Counsel files on time. You read the response twice and recognize one sentence from your abstract.',
    '律师按时交了答复。你读了两遍，认出一句自己写的摘要。'],
  narrow: ['The reply limits the claim to your exact setup. You check that the lab still owns that laptop.',
    '答复把保护范围缩到你这套实验配置。你赶紧确认实验室还没把那台电脑报废。'],
};

export function playPatent(s, page, scene) {
  if (page.kind === 'patentDisclosure') return disclose(s, page, scene.info);
  page.ref = s.patent.project?.id;
  if (meetings.includes(page.kind)) {
    const pt = doPatentMeeting(s, page.choice);
    page.value = pt.quality;
    const [en, zh] = minutes[page.choice];
    if (pt.stage === 'drafting') narrate(s, page,
      en + ' The university expects to file in ' + PATENT.fileAfter + ' months.',
      zh + '学校预计 ' + PATENT.fileAfter + ' 个月后正式递交。');
    else narrate(s, page, en, zh);
  } else if (page.kind === 'patentAction') {
    answerOfficeAction(s, page.choice);
    const [en, zh] = replies[page.choice];
    narrate(s, page, en + ' Expect a decision in ' + PATENT.grantAfter + ' months.',
      zh + '预计 ' + PATENT.grantAfter + ' 个月后出结果。');
  } else {
    page.result = s.patent.outcome;
    narrate(s, page, ...recordDecision(s, page.choice));
  }
}

function closingScene(pt, outcome, after = false) {
  const filed = pt.filedMonth != null;
  const ids = outcome === 'granted' ? ['frame', 'ask'] : filed ? ['list', 'archive'] : ['keep', 'archive'];
  return decision('patentDecision', ids, { after, outcome, filed }, outcome);
}

const closing = {
  frame: [{ hope: 4 }, ['You hang the certificate above your desk. Your name is in the same font size as your PI’s. A first.',
    '证书挂好了。你的名字和导师的名字字号一样大。头一遭。']],
  ask: [{ career: 3 }, ['The licensing office confirms the split. You get 30% of the inventors’ share if someone pays. Nobody has.',
    '许可办公室确认，有人付费，发明人收益里才有你的三成。现在还没人付。']],
  list: [{ career: 2 }, ['You list the application separately on your CV. The patent office turned you down. The paper is still accepted.',
    '你在简历里单列“专利申请”。申请没过，论文录用依然算数。']],
  keep: [{ skill: { writing: 1 } }, ['You save the two-sentence explanation. It finally answers the question your family asks at Thanksgiving.',
    '你留下了那份大白话说明。亲戚再问你到底研究什么，终于能说清了。']],
  archive: [{ stress: -3 }, ['The file goes into the archive. Your calendar loses its last recurring meeting with a lawyer.',
    '材料归档。日历上终于没有和律师的例会了。']],
};
function recordDecision(s, id) {
  const [change, pair] = closing[id];
  effects(s, change);
  return pair;
}

// The existing three-year epilogue slot catches cases interrupted by the
// defense. A response already sent gets its original result, never a free win.
export function patentEpilogue(s) {
  const pt = s.patent;
  if (pt.stage === 'meetings') return closingScene(pt, 'abandoned', true);
  if (pt.stage === 'responded' || pt.outcome)
    return closingScene(pt, pt.outcome || (pt.wonAction ? 'granted' : 'abandoned'), true);
  return decision('patentAction', officeAction.choices.map(c => c.id), { after: true, options: officeAction.choices });
}

export function playPatentEpilogue(s, id) {
  finishPatentAfterDegree(s, id);
  if (closing[id]) return recordDecision(s, id);
  return s.patent.outcome === 'granted' ?
    ['Eight months after the reply, the patent clears. Your old department asks where to mail the certificate.',
      '答复后八个月，专利获批。原来的系里问你，证书该寄去哪儿。'] :
    ['Eight months after the reply, the university stops paying the fees. Scholar lists an abandoned application.',
      '答复后八个月，学校决定不再付费。学术主页上多了一条已放弃的专利申请。'];
}
