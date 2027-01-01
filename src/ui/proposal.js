import { temperament } from '../data/temperament.js';
import { shortLabel } from '../data/calendar.js';
import { folio, manuscriptNo } from '../data/manuscripts.js';
import { outlines } from '../engine/proposal.js';
import { chapter, local, prof, tr } from './reader-text.js';

const titles={
  clinic:['The three-paper problem','三篇一作，卡在哪儿？'],
  ask:['“Can I book my qual?”','“老师，能约资格考了吗？”'],
  plan:['Three blank chapters','开题以后，还要做哪三篇？'],
};
export const proposalTitle=p=>local(titles[p.key]);

const response={
  parent:['“You earned this. Pick a date before I find another typo.”','“够了。趁我还没看出下一处错别字，赶紧约。”'],
  ghost:['The typing dots appear. Then a reply. Take a screenshot.','对话框里出现了“正在输入”。居然还发出来了。快截图。'],
  chaos:['“We haven’t done that yet?” You show them the calendar. Twice.','“咱们还没考过吗？”你把日历翻给导师看。翻了两遍。'],
  star:['“Boarding now. Send me a date before they close the door.”','“在登机。舱门关之前把时间发我。”'],
  empire:['“Take any open slot.” Your advisor shares a calendar that looks like a Tetris endgame.',
    '“有空就约。”导师共享了日历。像俄罗斯方块临死前的样子。'],
  warlord:['“And you’re ready for them to ask where the next three are?”','“想好了？他们第一句就会问，后面三篇在哪儿？”'],
};

function clinic(s,info,view) {
  const draft=info.draft && s.projects.find(d=>d.id===info.draft);
  const status=tr(`${info.have}/${info.need} first-author papers accepted. `,`一作录用 ${info.have}/${info.need}。`);
  if(draft) {
    const n=folio(manuscriptNo(s,draft));
    return view(status+tr(`Your advisor opens file ${n}. “What would get this out the door?”\nYou both reach for Delete.`,
      `导师点开稿件 ${n}。“这篇怎么才能送出去？”\n你俩的手同时伸向了删除键。`),{
      edit:[tr('Revise the draft with my advisor','请导师现在就帮我改稿'),tr('Clearer draft · Energy −6','改善写作，精力 −6')],
      mock:[tr('Ask the lab which experiments are missing','请同门挑出还缺哪些实验'),tr('Stronger evidence · Energy −8','补实验和证据，精力 −8')],
      cut:[tr('Cut the paper down to one claim','删掉次要结论，加快投稿'),tr('Faster draft · Less novelty','成稿更快，创新性下降')],
    });
  }
  return view(status+tr('“Refreshing the portal isn’t a method.” Your advisor closes one of your seven identical tabs.',
    '“刷新投稿系统不算研究方法。”导师帮你关掉了七个相同标签页里的一个。'),{
    edit:[tr('Compare a labmate’s first and final drafts','对照同门改稿前后的两个版本'),tr('Better writing · Energy −5','提升写作，精力 −5')],
    mock:[tr('Pitch the next idea to the lab','用下个课题给组里试讲'),tr('Exam practice · Energy −6','备考，精力 −6')],
    cut:[tr('Skip the extra meeting and catch up on sleep','推掉一次额外会议，补觉'),tr('Energy +14 · Trust −3','精力 +14，信任 −3')],
  });
}

export function proposalView(s,{key,info}) {
  const view=(body,labels)=>chapter('office',proposalTitle({key}),body,labels,
    prof(s.advisor)+tr(' · Qualifying exam',' · 资格考'));
  if(key==='clinic') return clinic(s,info,view);
  if(key==='ask') {
    const date=id=>shortLabel(info.dates[id],s)+' · ';
    return view(tr('3/3 first-author acceptances. For once, you start the meeting.','一作录用 3/3。这回开会，你先开口。')+
      '\n'+local(response[s.advisor.archetype]||response.parent),{
      slot:[tr('Book the qual slot that just opened','接下隔壁组刚退的考位'),date('slot')+tr('Rush · Energy −7','赶工，精力 −7')],
      rehearse:[tr('Ask for a mock exam first','请组里先模拟一场资格考'),date('rehearse')+tr('More practice · Energy −5','备考提升，精力 −5')],
      chair:[tr('CC the chair on my scheduling email','发约考邮件时抄送委员会主席'),date('chair')+tr('Get guidance · Trust −4','换来指点，信任 −4')],
    });
  }
  const when=shortLabel(info.date,s);
  const lead=info.changed?tr('Your new advisor checks the old invitation.','新导师核对了旧邀请。'):
    info.moved?tr('The old slot expired. A new one just opened.','原来的档期过了，刚好有人退订。'):
    tr('You paste in three acceptance letters. Your advisor scrolls past all three.',
      '你贴上三封录用信。导师滚轮一拨，全划过去了。');
  const question=tr(`“For ${when}, pitch three NEW papers. What ties them together?”`,
    `“${when}开题。再提三篇新论文，想用什么把它们串起来？”`);
  const pitch=local(({
    question:['Your old statement promised to solve one puzzle.','你想起那顿饭。朋友问你为什么读博，你说没搞懂的事会让你睡不着。'],
    build:['You once wrote, “Something people will actually use.”','你想起那顿饭。你说想做个真有人用的东西。'],
    teach:['You once pitched an entire course. Now it needs a syllabus.','当初跟朋友说想当老师。现在轮到你给自己排三门课了。'],
  })[s.journey.pages.find(p=>p.kind==='motivation')?.choice]);
  const match=temperament(s)?.pitch;
  const choice=(id,title,trade)=>[(match===id?'✦ ':'')+title,local(outlines[id].chapters)+' · '+trade+
    (match===id?tr(' · Fit bonus +4 prep',' · 性格契合，备考 +4'):'')];
  return view([lead,question,pitch].filter(Boolean).join('\n'),{
    test:choice('test',tr('Find out where the method fails','找出这套方法在哪些情况下会失败'),tr('Exam prep ↑ · Stress ↑','备考 ↑，压力 ↑')),
    bridge:choice('bridge',tr('Test which steps make the method work','解释这套方法为什么有效'),tr('Trust ↑ · Energy −4','信任 ↑，精力 −4')),
    field:choice('field',tr('Try the prototype with real users','让人试用，看看实际能帮上什么'),tr('Skills ↑ · Energy −6','技能 ↑，精力 −6')),
  });
}
