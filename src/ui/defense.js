import { negotiating, openQuestion, talks } from '../data/defense-talk.js';
import { newCohort, requirement } from '../data/degree.js';
import { dateLabel } from '../data/calendar.js';
import { tr } from './reader-text.js';

// The portal and manager show the same contract, including after a move.
export function defenseRecord(s) {
  const g = newCohort(s) && !s.thesis && s.milestones?.defense !== 'pass' && requirement(s, 'defense');
  if (!g) return '';
  if(negotiating(s)) {
    const n=talks(s).length;
    if(openQuestion(s)) return !n?tr('No fixed number. Ask your advisor at your next check-in.',
      '院里没写死篇数。下次见导师，记得把这个问题带上。'):
      tr(`You've raised it ${n} time${n===1?'':'s'}. Still open. Your next meeting will come up in the story.`,
        `谈了 ${n} 轮，篇数还没定。到时候会自动约下一次面谈。`);
    return tr(`Agreed after ${n} talks · ${g.have}/${g.need} accepted lead papers. Your dissertation still needs approval.`,
      `第 ${n} 轮谈妥 · 主导录用 ${g.have}/${g.need} 篇。毕业论文还需单独获批。`);
  }
  const stretch = g.desired > g.need
    ? tr(` Your advisor hopes for ${g.desired}. The extra paper is optional.`,
      ` 导师希望有 ${g.desired} 篇，多的那篇不影响答辩资格。`) : '';
  return tr(`Accepted lead papers during this PhD · ${g.have}/${g.need}. School minimum ${g.school}, lab minimum ${g.lab}.`,
    `读博期间主导的论文已录用 ${g.have}/${g.need} 篇。学院要求 ${g.school} 篇，课题组要求 ${g.lab} 篇。`) + stretch;
}

export function petitionCopy(s, petition) {
  const { have, need, months } = petition.info;
  const heading = tr('“We can’t open the hearing.”', '“今天开不了答辩会。”');
  const body = tr(
    `The room is booked. The registrar has ${have} of the ${need} required acceptances. Only papers you led during this PhD count. `,
    `会议室订好了。教务处要看 ${need} 封录用信，你有 ${have} 封。只算读博期间你主导的论文。`
  ) + (months
    ? tr('There is one extension. Funding still ends on the original date.', '可以延期一次，经费到期日不动。')
    : tr('No extension is available.', '这次没有延期名额。'));
  const choices = petition.options.map(({id}) => {
    if (id === 'extend') return [id, tr(`Take the ${months}-month extension`, `延期 ${months} 个月`),
      tr(`Next review · ${dateLabel(s.month + months, s)}`, `${dateLabel(s.month + months, s)}重新审核录用信。`)];
    if (id === 'master') return [id, tr('Leave with a master’s', '拿硕士学位离校'),
      tr('Your coursework qualifies. This ends the PhD.', '学分已经够了。博士阶段到此结束。')];
    return [id, tr('Close my file', '办理离校'),
      tr('You leave without a degree. A master’s requires 55 coursework points.', '课程进度未满 55，无法转硕士毕业。')];
  });
  return { heading, body, choices };
}
