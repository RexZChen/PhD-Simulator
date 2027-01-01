import { lastDecision } from '../data/journey.js';
import { talks } from '../data/defense-talk.js';
import { objectiveRun } from '../data/objectives.js';
import { shortLabel } from '../data/calendar.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { tr, chapter, prof, local } from './reader-text.js';

const titles={
  ask:['“How many papers?”','“老师，几篇能毕业？”'],
  proof:['“What’s the story?”','“你先说说，这几篇怎么放进一本论文？”'],
  delay:['“One more thing.”','“还差点儿。”到底差几篇？'],
  deal:['A number in writing','终于有个数了'],
  offer:['The offer has a start date','拿到录用信，再谈毕业条件'],
};

const reasons={
  offer:['“They’ve set a start date? Hand me the pen.”','“入职日都定了？笔给我。”'],
  lean:['Your advisor prices out one more semester of your stipend. You can see the calculator from here.','导师按了一遍多留你一学期要发的津贴。计算器没收起来。'],
  funded:['“Well, we have funding for a little longer.” You were afraid of that.','“组里还能再养你一阵。”你就怕这句话。'],
  answer:['“Remember the open question from your proposal?” Somebody put it in the minutes.','“记得开题时没答完那题吗？”会议纪要替你记得。'],
  warm:['“I’ve read the drafts. I’m ready to sign before Reviewer 2 is.”','“稿子我看过了。审稿人那边，咱们也不用等到白头。”'],
  known:['“Two people asked me about your work over lunch.” The poster session finally pays off.','“中午有两个人问起你的工作。”头一次，八卦帮了忙。'],
  cautious:['Your advisor counts the chapters, then counts the acceptance letters.','导师数了遍章节，又数了遍录用信。手指停在了不同的地方。'],
};

const split=(n,k)=>k?tr(`${n} accepted + ${k} in review`,`${n} 篇录用 + ${k} 篇在投`):
  tr(`${n} accepted`,`${n} 篇全录用`);

function scopeDeal(view,key,b) {
  const n=b.bid,k=b.need-n;
  const current=split(n,k),counter=split(n-1,k+1);
  if(key==='offer') return view(tr(
    `Your offer has a start date. Reviewer 2 has tenure. Ask your PI to count one more paper still under review?`,
    '入职通知上写了日期。审稿人没签这份合同。要不要拿它去换一篇“在投也算”？'),{
    show:[tr('Use the offer to renegotiate','拿入职通知跟导师谈，少等一篇录用'),counter],
    keep:[tr('Keep the agreement we signed','保留原来的约定'),current],
  });
  const line=k?tr(`“For the ${b.need} new studies, get ${n} accepted. The rest can be in review.”`,
    `“开题后的 ${b.need} 项，至少 ${n} 篇录用。剩下的，有投稿回执就算。”`):
    tr(`“I want an acceptance for all ${n} new studies.”`,`“开题后的 ${n} 项，我想每篇都看到录用信。”`);
  return view(local(reasons[b.reason])+'\n'+line,{
    agree:[tr('Accept my advisor’s terms','接受导师的毕业条件'),current+tr(' · Trust ↑',' · 信任 ↑')],
    cut:[tr('Ask to count one more paper in review','争取再用一篇在审抵录用'),counter+(b.backing?
      tr(' · Energy −4',' · 精力 −4'):tr(' · Trust −8',' · 信任 −8'))],
    witness:[tr('Get the terms in the committee minutes','请委员把毕业条件写进纪要'),tr('Protect my timeline · Trust −3','以后好催签字 · 信任 −3')],
  });
}
export const talkTitle=p=>local(titles[p.key]);

const opening={
  ghost:['Your PI gave you a 15-minute slot. Fourteen minutes in, you get a message. “Could this have been an email?”',
    '日历上约了十五分钟。第十四分钟，导师发来一句：“方便邮件说吗？”'],
  chaos:['“Great question.” Your PI opens a shared doc and types “Graduation requirements.” You watch the cursor blink until the meeting ends.',
    '“问得好。”导师新建了一个共享文档。光标闪了几下。导师又新建了一个。'],
  star:['“I’ve got until boarding.” You hear “final call” and your advisor’s full name.',
    '“登机前都可以聊。”电话那头已经在广播最后一次登机。'],
  empire:['Your PI pulls up a spreadsheet of former students. Every row has a graduation date. None of them say what it took.',
    '导师发来一张历届学生表。里面有“什么时候毕业”，没有“为什么能毕业”。'],
  warlord:['“Why? Are you planning to leave?” You thought that was what a degree was for.',
    '“怎么，已经打算走了？”你一直以为这是读博的正常结局。'],
  parent:['“Let me show you what a finished dissertation looks like.” You leave with four hardcovers and a sore shoulder.',
    '“来，看看毕业论文长什么样。”导师拉开柜门。你接住了四位师姐的青春。'],
};

const memory={
  date:['You put “How many papers?” at the top of the agenda. In bold. Sixteen point.','导师打开议程。第一行，粗体，十六号字。“几篇能毕业？”'],
  sample:['You lay out three dissertations from the lab. “Well, those were all different projects.”','你摊开三本往届论文。“他们的课题都不一样嘛。”'],
  listen:['You explain your paper in one walk home. “Great. Now do the whole dissertation.”','回家路上，你讲完了整篇论文。“好。现在把整本毕业论文讲一遍。”'],
  outline:['Your PI crossed out a chapter. You spent last semester on that chapter.','导师退回你的大纲。“这章删了也行吧？”你上学期只干了这一章。'],
  work:['You brought the result. Your advisor is already asking what comes next.','你带来了上次要的结果。导师已经开始问下一步了。'],
  chair:['The department chair joins the meeting. Suddenly everybody’s willing to talk dates.','系主任也来了。导师说了句“回头再说”，看了眼系主任，又翻开了日历。'],
  ally:['A committee member asks for a number in the minutes.','委员敲敲桌面，要求把数字写进纪要。'],
  minutes:['You project the email. Everyone has time to read the entire reply. “Agreed.”','你把旧邮件投上大屏。光标在“对”字旁边停了很久。'],
  wait:['Same office, same question. You’ve moved up a year on the parking waitlist.','又一学期。办公室没换，问题也没换。'],
};
export function talkView(s,{key,info:b}) {
  const title=objectiveRun(s) && key==='deal'?tr('What counts as done?','怎样才算做完？'):talkTitle({key});
  const name=prof(s.advisor);
  const label=tr(`${name} · Graduation talk ${b.round}`,`${name} · 第 ${b.round} 次谈毕业`);
  const lead=b.changed?tr('New advisor. You start by handing over your old meeting notes.','换了导师。你把以前的谈话记录摊在桌上。'):
    local(memory[b.previous]);
  const view=(body,labels)=>chapter('office',title,body,labels,label);
  if(objectiveRun(s) && ['deal','offer'].includes(key)) return scopeDeal(view,key,b);
  if(key==='ask') return view(local(opening[s.advisor.archetype]||opening.chaos),{
    date:[tr('Schedule the next meeting now','现在就约下次谈毕业的时间'),tr('Meet sooner · Energy −3','早点追问 · 精力 −3')],
    sample:[tr('Bring dissertations from this lab','借几本往届博士论文作参照'),tr('Show past requirements · Energy −4','攒谈判筹码 · 精力 −4')],
    listen:[tr('“What counts as a good paper?”','“那您觉得，什么算好论文？”'),tr('Build trust','先攒点信任')],
  });
  if(key==='proof') return view(lead+'\n'+tr('“Show me how the papers fit together.”','“你这几篇，怎么串成一本毕业论文？”'),{
    outline:[tr('Outline how my chapters fit together','把论文排成章节，拿着大纲谈'),tr('Stronger case · Energy −6','攒谈判筹码 · 精力 −6')],
    chair:[tr('Invite the department chair','下次请系主任一起谈'),tr('Quicker answer · Trust −6','早点定下来 · 信任 −6')],
    work:[tr('Get one more result before asking again','先补实验，下次拿结果再谈'),tr('Build trust · May take longer','导师满意，可能还得等')],
  });
  if(key==='delay') return view(lead+'\n'+tr('“Let’s circle back.” You’ve been circling for a semester.','“咱们回头再谈。”你已经回了两次头。'),{
    minutes:[tr('Quote my PI’s earlier promises','发邮件逐条核对前两次的说法'),tr('Written evidence · Energy −4','留下证据 · 精力 −4')],
    ally:[tr('Bring in a committee member','请委员出面，定下次面谈日期'),tr('Meet sooner · Trust −4','早点定下来 · 信任 −4')],
    wait:[tr('Wait a semester before asking again','下学期再问毕业条件'),tr('Less stress · Longer wait','少点压力，多等一阵')],
  });
  const n=b.bid;
  const intro=b.venue?tr(`The ${b.venue} acceptance is on top of the pile.`,`${b.venue} 的录用信摆在最上面。`):lead;
  return view(intro+'\n'+tr(`“Let’s say ${n} accepted papers you led, plus an approved dissertation.”`,
    `“这样吧，你当一作的论文录用 ${n} 篇，毕业论文也批下来，就可以约答辩。”`),{
    agree:[tr(`Shake on ${n}`,`就 ${n} 篇，成交`),tr('Build trust · Verbal deal','信任上升，口头约定')],
    cut:[tr(`Counter with ${n-1} and confirm by email`,`还到 ${n-1} 篇，邮件确认`),b.backing?
      tr('Cite past work · Energy −4','用上谈判筹码 · 精力 −4'):
      tr('Push hard · Trust −8','硬着头皮谈 · 信任 −8')],
    witness:[tr(`Put ${n} in the committee minutes`,`请委员把 ${n} 篇写进纪要`),tr('Protect my timeline · Trust −3','以后好催签字 · 信任 −3')],
  });
}

export function meetingNotes(s) {
  const history=talks(s);
  if(!history.length) return '';
  const row=p=>{
    const text=entryText(s,s.history[p.note]);
    return `<li><strong>${esc(shortLabel(p.month,s))} · ${esc(talkTitle(p))}</strong><p>${esc(text)}</p></li>`;
  };
  return `<details class="j-minutes"><summary>${tr('Meeting notes','查看历次谈话记录')} · ${history.length}</summary>
    <ol>${history.map(row).join('')}</ol></details>`;
}

export function dealReceipt(s) {
  const p=lastDecision(s);
  if(p?.kind!=='defenseTalk' || p.result!=='signed') return '';
  const n=p.value;
  if(objectiveRun(s)) {
    const form=p.choice==='agree'?tr('Verbal agreement','口头约定'):p.choice==='witness'?
      tr('Committee minutes','委员见证'):tr('Confirmed in writing','邮件存证');
    return `<button type="button" class="j-deal" data-action="journey-file" aria-haspopup="dialog">
      <strong>${tr('Agreed','谈妥')} ✓</strong><span><b>${split(n,p.target-n)}</b>
        <small>${tr(`Talk ${talks(s).length} · ${form}`,`第 ${talks(s).length} 轮 · ${form}`)} · ${tr('or more acceptances','多中也算')}</small>
      </span><i aria-hidden="true">›</i></button>`;
  }
  const path=p.choice==='cut'?tr(`Email confirms · ${n+1} → ${n}`,`邮件存证 · ${n+1} → ${n} 篇`):
    p.choice==='witness'?tr('In the minutes','委员见证'):tr('Verbal agreement','口头约定');
  return `<button type="button" class="j-deal" data-action="journey-file" aria-haspopup="dialog">
    <strong>${tr('Agreed','谈妥')} ✓</strong>
    <span><b>${tr(`${n} accepted lead papers`,`答辩目标 · 主导录用 ${n} 篇`)}</b>
      <small>${tr('Talk '+talks(s).length,'第 '+talks(s).length+' 轮')} · ${path}</small></span><i aria-hidden="true">›</i>
  </button>`;
}
