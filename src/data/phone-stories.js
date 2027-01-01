// The original message/decision anchors each story. Both replies matter again
// months later. Keep the text out of the save so old replies change language.
const choice=(en,zh,effects,line,translation)=>({label:[en,zh],effects,note:[line,translation]});
const question=(en,zh,a,b)=>({body:[en,zh],options:[a,b]});
const arc=(service,action,wait,title,first,a,b)=>({service,action,wait,title,first,after:[a,b]});
export const phoneStories={
  payroll:arc('outlook','forms',2,['First paycheck, take two','新生的第一笔工资'],
    question('“My stipend finally hit! Four other first-years got pay stubs for $0. Can we put your email on the orientation slides?”',
      '“钱到账了！新生群里还有四个人，工资条上写着零。迎新会上能把你的邮箱发给大家吗？”',
      choice('Let them share my email for questions','留邮箱，我来答疑',{skill:{networking:2},stress:1},
        'The first email starts “Dear Payroll.” You check your own pay stub. Still one job.','第一封邮件开头是“财务老师好”。你查了下工资条，还是一份工资。'),
      choice('Write an anonymous payroll guide','写份攻略，不留名字',{skill:{writing:2}},
        'You put the form on page one. Payroll had it on page 47.','你把那张表挪到了第一页。财务处原来放在第 47 页。')),
    question('The grad coordinator forwards your own advice back to you. “Could you walk the incoming class through payroll next fall?”',
      '研究生秘书把你自己的邮件转给了你。“既然一直是你在答疑，下次培训你来讲？”',
      choice('Ask for TA hours to run the session','答应主讲，要求算进助教工时',{career:3,skill:{teaching:2}},
        'They put you on the training schedule. This time, the hours are on the timesheet too.','培训排进了课表。这次工时表上也有你的名字。'),
      choice('Send payroll questions back to Payroll','把问题转回财务处',{stress:-5},
        'For the first time in months, somebody else is “happy to help.”','几个月来，终于轮到别人“竭诚为您服务”了。')),
    question('They adopted your guide. The PDF now has a cover page, a foreword and a broken link to the form.',
      '学校采用了你的指南。新版加了封面、前言，领钱的链接也坏了。',
      choice('Send the new hires a working link','把能用的链接发给新生',{hope:4,skill:{networking:2}},
        'Four students send screenshots of their first deposits. Best feedback you’ve had all semester.','四张工资到账截图。这学期收到过最好的评教。'),
      choice('Report the broken link to IT','给学校报修链接',{confidence:3,stress:-3},
        '“How to reproduce the issue? Be broke. Click here.” IT fixes it before lunch.','复现步骤就两条。没钱，点这里。午饭前就修好了。'))),
  sheet:arc('slack','rejections',2,['The rejection spreadsheet','小群里的拒稿表'],
    question('“Can we show recruits the rejection spreadsheet on Visit Day?” Someone added a column for research area. There are two theory students. So much for anonymity.',
      '“访校日能给申请人看看拒稿表吗？”表里新加了一列研究方向。全组做理论的就俩，名字打码也白搭。',
      choice('Share only the median rejection count','只公布全组拒稿次数的中位数',{skill:{communication:2}},
        '“Okay, but what’s the record?” asks a recruit. Suddenly everybody’s checking the carpet.',
        '幻灯片上只有中位数。有个申请人问最高纪录。大家同时低头。'),
      choice('Keep it private and invite a first-year','不公开，只拉一位新生进小群',{hope:3},
        'A new cursor hovers over the zero. “Do desk rejects count?”','新来的把光标停在零上。“没送审就被拒的算吗？”')),
    question('The department turned your median into a poster titled “Resilience.” They need a student quote.',
      '系里把中位数印在了“逆境成长”海报上，还缺一句学生感言。',
      choice('Quote the resubmission deadline','把下次截稿日期写上去',{skill:{writing:2},stress:-2},
        'It is the first useful poster in the hallway.','整条走廊第一张有用的海报。'),
      choice('Ask for a revision workshop instead','请系里开一次改稿会',{readiness:4,skill:{research:1}},
        'Six people bring reviews. Three of you have the exact same typo in Reviewer 2’s report.',
        '六个人带来评语。有三个人的二号审稿人连错别字都一样。')),
    question('The student you invited got a first acceptance. “Do we delete the old row now?”',
      '你拉进群的新生第一次中了。“那我之前那行可以删了吗？”',
      choice('Keep it and link the accepted version','留下拒稿记录，附上录用版',{hope:5},
        'The spreadsheet finally shows how long a paper takes.','这张表终于能看出写一篇论文到底要多久了。'),
      choice('Ask them to lead a rewrite session','请对方给大家讲讲怎么改的',{skill:{research:2},career:2},
        'They spend half the meeting on a paragraph they deleted. You ask for a copy.','对方从删掉的那一段讲起。这一段讲了半场会。'))),
  reviewer:arc('openreview','review',3,['A private comment went public','私密评语发错了'],
    question('The area chair writes, “We fixed a bug in the review form.” Your private note on the main claim went to the authors. All it says is “Is this true??”',
      '领域主席来信：“审稿系统的故障已经修复。”你写给自己看的那句“这结论真的假的？？”已经发给作者了。',
      choice('Check the claim and send a correction','核对原文，补一条更正',{skill:{research:2},stress:2},
        'The proof is on page six. You send an apology with a very precise citation.','证明就在第六页。你发了封道歉信，引用精确到行号。'),
      choice('Ask the chair to reopen the discussion','请主席重开讨论',{skill:{communication:2}},
        'Five reviewers join. The one who read the appendix spots a bug in the authors’ code.','五位审稿人进了讨论区。唯一看完附录的那位，在作者的代码里发现了一个错。')),
    question('The same chair asks you to lead a reviewer training. The first slide is your correction, anonymized except for your email.',
      '主席请你给新审稿人做培训。第一张就是你那条更正，匿名处理得只剩下你的邮箱。',
      choice('Teach the workshop using my mistake','拿自己的失误当教学案例',{skill:{teaching:3},career:2},
        'Nobody checks their phone during the slide on private comments.','讲到“私人评语”这一页，台下没一个人在看手机。'),
      choice('Decline and send a two-step checklist','不去主讲，发两条自查提醒',{stress:-4},
        'Check the page. Check the recipient. The chair pins it.','先核对页码，再核对收件人。主席置顶了。')),
    question('The authors fixed the code you discussed. They sent the committee a test that catches the error. Who should put it online?',
      '作者改好了代码，还把能测出这个错误的例子发给了委员会。公开之前，你打算怎么处理？',
      choice('Ask the authors to publish it themselves','建议作者自己发布，署自己的名',{hope:4,skill:{communication:1}},
        'They do. The changelog thanks “a reviewer who asked twice.”','作者发了。更新记录里感谢“一位问了两遍的审稿人”。'),
      choice('Test it on a clean machine first','先在干净环境里测一遍',{skill:{coding:3},readiness:2},
        'It needs a library that’s missing from the instructions. You catch it before anyone else tries to run it.','说明里漏写了一个依赖包。幸亏没直接挂上网。'))),
  home:arc('scholar','share',2,['The family group chat','家里人看了你的引用'],
    question('Your family forwarded the citation screenshot to a cousin applying to college. “Can you explain your paper in a voice memo?”',
      '你妈把引用截图转给了准备申请大学的表弟。“他问你到底研究啥，能发条语音讲讲吗？”',
      choice('Record the one-minute version','录一分钟语音',{skill:{communication:2}},
        'Take seven. Sixty seconds, zero uses of “basically.” You save the other six takes.','第七遍，整整一分钟，终于没说“简单来说”。前六遍也没舍得删。'),
      choice('Draw it on a grocery receipt','在超市小票背面画给对方看',{skill:{teaching:2}},
        'Your family asks if the $8.99 eggs are part of the proof.','家里问，八块九毛九一盒的鸡蛋也是证明的一部分吗？')),
    question('Your cousin played the recording at science club. Twelve kids want a Q&A. They have already voted to ban slides.',
      '表弟把你的语音放给科学社听。十二个孩子想跟你连线，还投票通过了一条规定：不许带 PPT。',
      choice('Take their questions over video','开视频听他们提问',{readiness:5,stress:1},
        '“Why?” Five times in a row. Excellent practice for your committee.','连问五个“为什么”。比组里模拟答辩还管用。'),
      choice('Send them the blooper reel','把录坏的几遍发过去',{hope:4,stress:-2},
        'They send their own outtakes back. You laugh through office hours.','他们也发来了自己的口误合集。你在答疑时间笑到下课。')),
    question('A photo arrives. Your diagram is on a science fair board, eggs and all. They left a blank line for your job title.',
      '表弟发来一张照片。他把你画的图誊上了科学展板，连鸡蛋价格都抄了。你的职业那栏还空着。',
      choice('Write “researcher”','填“研究员”',{confidence:4,career:2},
        'You look at the word for a while before you hit Send.','点发送之前，你盯着那三个字看了好一会儿。'),
      choice('Credit the kid who redrew it','让重新画图的孩子署名',{hope:5},
        'They put your name under “consulting, unpaid.” They get it.','孩子把你写在“无偿顾问”一栏。看来是真懂了。'))),
  alumni:arc('linkedin','post',3,['Your paper hit a paywall','论文链接打不开'],
    question('An alum clicks your paper link from work. “Any chance you have a PDF? Apparently I need a PhD and $39.95 to read this.”',
      '校友发来你论文的截图。公司账号能读到的最后一行是“支付 39.95 美元”。',
      choice('Send the public author copy','发一份可以公开的作者版',{skill:{networking:2}},
        '“Thanks! Mind if I put this on our team’s reading list?” Your paper just got a second reader.','“谢了！能放进我们组的阅读清单吗？”终于有人主动要读你的论文了。'),
      choice('Offer a ten-minute walkthrough','约十分钟，直接讲给对方听',{career:3,stress:1},
        'At minute nine they ask what breaks at scale. You pull up a photo of the whiteboard from the week you found out.','第九分钟，对方问规模大了哪一步会崩。你翻出当年排错时拍的白板照片。')),
    question('The alum put your paper on the team reading list. They want one question to ask candidates about it.',
      '校友把你的论文加进组里的阅读清单，想拿它出一道面试题。',
      choice('Send a debugging exercise','发一道排错题',{career:4,skill:{coding:1}},
        'You send the bug that cost you a semester. The interview rubric allows twenty minutes.','你选了个自己查了一学期的漏洞。对方限时二十分钟。'),
      choice('Ask them to let candidates bring notes','建议允许候选人看笔记',{hope:4,skill:{teaching:1}},
        '“Reasonable,” they say. You save the email in case you interview there.','对方回了“合理”。万一以后去那儿面试，你把这封邮件存好了。')),
    question('They liked the ten-minute version. Now they want it again, this time in front of the hiring manager.',
      '上次十分钟讲得不错。对方想请你再讲一次，这回招聘经理也来听。',
      choice('Give the talk and take questions','去讲，留时间回答问题',{career:5,stress:2},
        'The manager wants the story behind the whiteboard photo. That alone takes ten minutes.','经理问那张白板照片是怎么回事。光讲当年怎么排错，就讲了十分钟。'),
      choice('Ask for a private mock interview','改约一次私下面试练习',{career:3,confidence:2},
        'Your first answer takes seven minutes. Your second takes forty seconds.','同一个问题，第一遍答了七分钟。第二遍四十秒。'))),
};
phoneStories.outtakes=arc('slack',null,3,['The failed runs','没写进论文的实验'],
  question('A first-year is trying the method from the paper you revised. “I got the same awful result three times. Did that ever happen to you?”',
    '新生在试你改稿时用过的方法。“我跑了三遍，结果一次比一次差。你那时候也这样吗？”',
    choice('Share the failed runs and the log','把失败的数据和日志都发过去',{skill:{research:2}},
      'You share a folder called DELETE_ME. It is the only one with a README.','你把“用完就删”文件夹发了过去。只有它写了说明。'),
    choice('Reproduce the failure together','约新生一起复现一次失败',{skill:{teaching:2},stress:1},
      'You reproduce nine weeks of frustration in twelve minutes. They ask if they can use the plot in lab meeting.','你用十二分钟复现了当年卡了九周的错误。新生问能不能把这张图放进组会报告。')),
  question('“Your log says the library changed defaults in March. That explains half my plots.” They want to cite the folder.',
    '“日志里说三月更新后默认值改了。我有一半的图都解释得通了。”新生问能不能引用那个文件夹。',
    choice('Write a public reproduction guide','整理成公开的复现指南',{skill:{writing:3},career:2},
      'DELETE_ME is now version 1.0. Your actual dissertation is still called draft.','“用完就删”正式发布 1.0。你的学位论文还叫“草稿”。'),
    choice('Show them where to cite the release notes','教对方引用软件的更新记录',{hope:4,skill:{teaching:2}},
      'They cite the release notes and thank you by name. You keep the PDF.','对方引用了更新记录，在致谢里写了你的名字。你把 PDF 存了下来。')),
  question('“Could you come to my first lab talk?” They’ve put your plot on a slide titled “What We Tried Before It Worked.”',
    '“我第一次上台讲组会，你能来吗？”那张图已经放进去了，标题叫“跑通之前踩过的坑”。',
    choice('Play the skeptical reviewer in rehearsal','彩排时扮个挑剔的审稿人',{readiness:5},
      'You hear yourself ask “Compared to what?” with your advisor’s exact intonation.','你问了句“跟谁比？”语气和导师一模一样。'),
    choice('Sit in the front row for moral support','坐第一排给对方壮胆',{hope:4,stress:-3},
      'They look at you once, then finish the talk without looking down.','新生看了你一眼，后半场再也没低头读稿。')));

const origin=(s,story)=>story.action?
  s.journey.phone?.actions.find(a=>a.id===story.action && a.service===story.service):
  s.journey.pages.find(p=>p.kind==='revise' && p.choice!=='abandon');
export function storyAt(s,service,month=s.month,log=s.journey.phone?.followups||[]) {
  if(s.journey.phone?.actions.some(a=>a.month===month && a.service===service) ||
     log.some(a=>a.month===month && a.service===service)) return;
  for(const [key,story] of Object.entries(phoneStories)) {
    if(service!==story.service) continue;
    const past=log.filter(a=>a.key===key);
    const prev=past[0];
    const start=origin(s,story);
    if(!start || past.length>=2 || month<(prev||start).month+story.wait) continue;
    const prompt=prev?story.after[prev.pick]:story.first;
    return {key,title:story.title,previous:prev && story.first.options[prev.pick].label,
      since:(prev||start).month,body:prompt.body,choices:prompt.options.map((o,i)=>({...o,id:'story-'+key+'-'+past.length+'-'+i}))};
  }
}
export function validFollowups(s) {
  const log=s.journey.phone?.followups;
  if(log===undefined) return true;
  return Array.isArray(log) && log.length<=Object.keys(phoneStories).length*2 &&
    log.every((a,i)=>{
      if(!a || !Number.isInteger(a.page) || a.page<0 || a.page>s.journey.pages.length ||
        !Number.isInteger(a.month) || a.month<0 || a.month>s.month ||
        !Number.isInteger(a.note) || s.history[a.note]?.phase!=='playing' ||
        s.history[a.note]?.month!==a.month || ![0,1].includes(a.pick) ||
        (i && (log[i-1].note>=a.note || log[i-1].month>a.month || log[i-1].page>a.page))) return false;
      const offer=storyAt(s,a.service,a.month,log.slice(0,i));
      return !!offer && offer.key===a.key && offer.choices[a.pick].id===a.id;
    });
}
