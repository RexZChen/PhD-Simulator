import { meeting } from '../data/last-year.js';
import { negotiating, openQuestion, talks } from '../data/defense-talk.js';
import { newCohort, requirement } from '../data/degree.js';
import { dateLabel } from '../data/calendar.js';
import { longRun } from '../data/horizon.js';
import { tr } from './reader-text.js';
import { objectiveRun, prelimRecord, proposalRecord, defenseRecord as defenseWork } from '../data/objectives.js';
import { sealedPaper } from '../data/story.js';

// The same current goal drives the little readout, the student's file and
// the portal. A sealed envelope must never change even a single checkmark.
export function currentObjective(s) {
  if(!objectiveRun(s) || !s.program || !s.advisor || sealedPaper(s)) return;
  const g=requirement(s);
  if(g.kind==='prelim') {
    const p=prelimRecord(s);
    const status={
      missing:tr('Not submitted','还没投'),accepted:tr('Accepted','已录用'),
      review:tr('In review','在审'),rejected:tr('Rejected','被拒'),
    }[p.status];
    const note={
      missing:tr('“Send it out. You can’t take your drafts folder into the prelim.”',
        '“得真投出去。预考要看投稿回执，草稿箱截图不行。”'),
      accepted:tr('“Bring the acceptance letter. That usually takes the wind out of their first five questions.”',
        '“把录用信放第一页。委员备好的头五个问题，差不多都能划掉。”'),
      review:tr('“You’re still under review. Lucky you. You get a live preview of the reviews.”',
        '“还在审？挺好。预考那天，提前听一遍现场版审稿意见。”'),
      rejected:tr('“Bring the rejection. We’ll take turns drafting a reply. We can delete the first one.”',
        '“拒信也带上。我们一起琢磨怎么回。第一版写完，记得删。”'),
    }[p.status];
    const detail=tr(`Prelim · One submission (${status.toLowerCase()}) and GPA ≥ 3.5. Current GPA ${p.gpa.toFixed(2)}.`,
      `预考要投出 1 篇（${status}），GPA 至少 3.5。当前 ${p.gpa.toFixed(2)}。`);
    return {kind:'prelim',have:Number(p.submitted),need:1,date:g.date,submitted:p.submitted,gpa:p.gpa,
      eligible:p.eligible,status:p.status,caption:status,detail,note};
  }
  if(g.kind==='proposal' || g.kind==='condition') {
    const p=proposalRecord(s);
    const note=g.kind==='condition'?tr('“They gave you a conditional pass. Get one paper accepted before the deadline. It counts toward the three.”',
      '“预考有条件通过。限期内得先中一篇，这篇也算在资格考要的三篇里。”'):p.booked?tr('“The room is booked. I’ve read your papers. Tell me what you’ll do next.”',
      '“会议室订好了。那几篇我读过。来讲讲接下来准备干什么。”'):
      p.eligible?tr('“Three letters. All with your name first. Bring your calendar.”',
        '“三封录用信，第一作者都是你。来，咱俩对一下日历。”'):
        tr('“Get three first-author papers accepted, then ask me for a date. A submission ID won’t reserve a room.”',
          '“你当一作的论文，录用三篇就来找我约资格考。投稿编号订不了会议室。”');
    const detail=tr(`Qual · ${p.have}/${p.need} accepted first-author papers. Ask your advisor for a date once you have three.`,
      `资格考 · 一作录用 ${p.have}/${p.need} 篇，满三篇就能找导师约考。`);
    return {...p,kind:'proposal',condition:g.kind==='condition',
      date:g.kind==='condition'?g.date:p.booked?s.milestones.proposalMonth:null,detail,note};
  }
  if(g.kind==='deposit') return {...g,detail:tr('Final dissertation revisions','毕业论文最后修改'),
    note:tr('“One more upload. It’s safe to call this file final.”','“再传一次。这次文件名可以放心写‘终稿’了。”')};
  if(g.kind!=='defense' || s.milestones.defense==='pass') return;
  const d=defenseWork(s);
  if(d.agreed && d.have<d.need && meeting(s,'push')?.choice==='bind') {
    const n=d.need-d.have;
    const note=tr('“Put the missing work in the appendix. I’ll count it once I can read it.”',
      '“剩下的工作，补进附录。得让我看见写出来的东西，才能给你算。”');
    const detail=tr(`After the qual · ${d.have}/${d.need}. Finish the appendix to count ${n} more as chapters.`,
      `开题后工作量 ${d.have}/${d.need}。补完附录，剩下的 ${n} 项就能按章节算。`);
    return {...d,kind:'defense',date:s.milestones.defenseMonth,appendixDue:true,minAccepted:null,detail,note};
  }
  if(d.bound) {
    const note=d.chapters?tr(
      '“Those chapters count. Your dissertation still needs my signature. At least I answer faster than Reviewer 2.”',
      '“这几章算数了。毕业论文还得我签字。放心，我比二号审稿人回得快。”'):
      tr('“That covers the work. Save the next revision for your dissertation.”',
        '“工作量已经够了。下一轮修改，留给毕业论文吧。”');
    const chapters=d.chapters?tr(` + ${d.chapters} dissertation chapter${d.chapters===1?'':'s'}`,` + 毕业论文抵 ${d.chapters} 章`):'';
    const detail=tr(`After the qual · ${Math.min(d.have,d.need)}/${d.need} studies. ${d.accepted} accepted + ${d.credited} review receipt${d.credited===1?'':'s'}`,
      `开题后工作量 ${Math.min(d.have,d.need)}/${d.need} · 录用 ${d.accepted} 篇 + 在审抵 ${d.credited} 篇`)+chapters+tr('.','。');
    return {...d,kind:'defense',date:s.milestones.defenseMonth,minAccepted:null,detail,note};
  }
  const note=d.agreed?d.minAccepted<d.need?
    tr(`“For these ${d.need} new papers, I need at least ${d.minAccepted} accepted. Show me the review receipts for the rest.”`,
      `“开题后的 ${d.need} 篇，至少 ${d.minAccepted} 篇录用。剩下的，拿在审的回执来。”`):
    tr(`“I’ll sign off on the papers when all ${d.need} new ones are accepted.”`,
      `“开题后的 ${d.need} 篇，录用信收齐了我才认。”`):
    d.extra?tr('“Remember saying ‘future work’ during the Q&A? The committee wrote it down. Now it’s paper four.”',
      '“开题那天你说‘以后再验证’。委员记下来了。第四篇就是这么来的。”'):
    tr('“You proposed three new papers. Bring me the latest drafts. We’ll talk about what counts as finished.”',
      '“开题时你自己提了三篇新工作。把进展带来，咱们谈谈怎样才算做完。”');
  const detail=tr(`After the qual · ${Math.min(d.have,d.need)}/${d.need} new papers. ${d.accepted} accepted, ${d.review} in review. `,
    `开题后新作 ${Math.min(d.have,d.need)}/${d.need} · 录用 ${d.accepted} 篇，在审 ${d.review} 篇。`)+
    (d.agreed?tr(`Of those in review, ${d.credited} count toward the ${d.need}.`,`在审中有 ${d.credited} 篇计入这 ${d.need} 篇。`):
      tr('Your advisor hasn’t agreed to count work in review yet.','在审算不算，还得和导师谈。'));
  return {...d,kind:'defense',date:s.milestones.defenseMonth,
    minAccepted:d.agreed?d.minAccepted:null,detail,note};
}

// The portal and manager show the same contract, including after a move.
export function defenseRecord(s) {
  if(objectiveRun(s)) {
    const current=currentObjective(s);
    return current && current.kind!=='deposit'?current.detail:'';
  }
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
  const current=objectiveRun(s) && currentObjective(s);
  const body = (current?.kind==='defense'?current.detail+' ':tr(
    `The room is booked. The registrar has ${have} of the ${need} required acceptances. Only papers you led during this PhD count. `,
    `会议室订好了。教务处要看 ${need} 封录用信，你有 ${have} 封。只算读博期间你主导的论文。`
  )) + (months
    ? longRun(s)?tr('One extension is available. The enrollment deadline stays put.','可以推迟一次答辩，学籍到期日不动。')
      : tr('There is one extension. Funding still ends on the original date.', '可以延期一次，经费到期日不动。')
    : tr('No extension is available.', '这次没有延期名额。'));
  const choices = petition.options.map(({id}) => {
    if (id === 'extend') return [id, tr(`Take the ${months}-month extension`, `延期 ${months} 个月`),
      tr(`Next review · ${dateLabel(s.month + months, s)}`, `${dateLabel(s.month + months, s)}复核答辩材料。`)];
    if (id === 'master') return [id, tr('Leave with a master’s', '拿硕士学位离校'),
      tr('Your coursework qualifies. This ends the PhD.', '学分已经够了。博士阶段到此结束。')];
    return [id, tr('Close my file', '办理离校'),
      tr('You leave without a degree. A master’s requires 55 coursework points.', '课程进度未满 55，无法转硕士毕业。')];
  });
  return { heading, body, choices };
}
