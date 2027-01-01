import { companyName } from '../i18n/companies.js';
import { tr, local, prof, chapter } from './reader-text.js';
import { money } from './helpers.js';

export function successionName(kind,key) {
  const title={
    absence:['Out of office','自动回复'],
    timezone:['2:17 a.m.','凌晨两点十七分'],
    rupture:['“This isn’t working.”','“这样不行。”'],
    mediation:['Three chairs, two signatures','转组调解会'],
    departure:['The other side of the desk','找谁接着带我？'],
    successor:['A second signature','下一位签字的人'],
  }[kind];
  if(kind!=='departure') return local(title);
  return local(({
    move:['The attachment','转学名单'],retired:['The last group meeting','最后一次组会'],
    tenure:['The vote','表决结果'],denied:['The last office hour','最后一次答疑'],
    deceased:['7:40 a.m.','早上七点四十分'],industry:['An indefinite leave','导师去企业了'],
    return:['One last flight','最后一段航程'],
  })[key]||title);
}

function recruiting(s,info) {
  const {quote:q,invited,visitor,follow,abroad,portable,notice:afterVote}=info;
  const place=q.schoolName+(abroad?tr(' in Canada','（加拿大）'):'');
  const summary=(afterVote?tr('A year after the vote, ','长聘表决一年后，'):'')+
    tr(`${prof(s.advisor)} is moving to ${place}. `,`${prof(s.advisor)} 要去 ${place}。`);
  const notice=!invited ?
    tr('The email attachment lists the students moving with your PI. You search twice. Your name isn’t there.',
      '附件列着要带走的学生。你搜了两遍，没有你的名字。'):
    !follow && !visitor ?
      tr('Your PI asks for one more spot. The other school replies, “Transfers closed.”',
        '导师替你争取了一个名额。新学校回信，“本年度不接收转学生。”'):
      (!follow?tr('The host allows visitors only. ','新校只收访问生。'):
        tr('Your name is on the list. ','名单上有你。'))+
      tr(`${money(q.cost)} to move. ${q.supportMonths} months funded at ${money(q.stipend)}, rent ${money(q.rent)}.`,
        `搬家 ${money(q.cost)}。资助 ${q.supportMonths} 个月，月薪 ${money(q.stipend)}，房租 ${money(q.rent)}。`);
  return chapter('letter',successionName('departure','move'),summary+notice,{
    follow:tr('Transfer with my PI and bring my credits','随导师转学，保留学分'),
    stay:portable?tr('Find a different advisor','另找一位导师'):tr('Stay here and find a new advisor','留校，另找导师'),
    minutes:tr('Get sign-off on my draft before switching','先让导师签字确认已有成果，再转组'),
    visitor:tr('Visit the new lab and defend here','保留学籍去访问，回原校答辩'),
  },abroad?tr('Faculty move · USD equivalent','导师调动 · 美元等值'):s.program.name);
}

function departure(s,key,info,title) {
  const a=prof(s.advisor);
  switch(key) {
    case 'move': return recruiting(s,info);
    case 'retired': return chapter('office',title,
      tr(`${a} packs up the office. The department already has an “Emeritus” sign for the door. Your new advisor’s name is still blank.`,
        `${a} 在收拾办公室。门上已经换了“荣休教授”的牌子，你的导师变更表还是空的。`),{
        reader:tr('Ask my retiring PI to keep reading my drafts','请导师退休后偶尔帮忙看稿'),
        handover:tr('Manage lab records for three months of funding','接手实验室资料，换三个月经费'),
        release:tr('Thank them and start fresh','向导师道别，不再请教'),
      },s.program.name);
    case 'industry': return chapter('office',title,
      tr(`${a} is leaving to run research at ${s.company}. The university calls it a leave. Your lab is being reassigned this Thursday.`,
        `${a} 要去${companyName(s.company)}带研究团队。学校管这叫“休假”。组里的学生这周四就要换导师。`),{
        reference:tr('Ask how to reach my PI after the move','问导师以后往哪个邮箱写信'),
        data:tr('Get permission to finish the project','先拿到继续使用数据的授权'),
      },s.program.name);
    case 'deceased': return chapter('letter',title,
      tr(`A message from the chair. ${a} died unexpectedly last night. The last line says the seminar room is open if you need company.`,
        `系主任来信。${a} 昨夜意外离世。最后一行说，想找人待一会儿的话，研讨室开着门。`),{
        lab:tr('Sit with my labmates','去陪同门坐一会儿'),
        quiet:tr('Ask a friend to bring my things home','请朋友帮我拿回东西，今天先不出门'),
      },s.program.name);
    case 'tenure':
      if(info.outcome==='denied') return chapter('office',title,
        tr(`${a} slides you the letter. Tenure denied. Twelve months left on the contract. You turn it over looking for the paragraph about students.`,
          `${a} 把信推给你。长聘没过，聘期还剩十二个月。你把纸翻到背面，找那段写学生怎么办的。`),{
          contact:tr('Ask the director for a backup advisor','先请研究生主任介绍一位备选导师'),
          paper:tr('Finish the paper together while we can','趁这一年还在一起，先把论文写完'),
        },s.program.name);
      return chapter('office',title,
        tr(`Tenure granted. ${a} smiles, closes the file, and asks whether you have plans for Friday.`,
          `长聘通过了。${a} 笑了笑，合上文件夹，问你周五有没有安排。`),{
          rest:tr('Suggest a day off for everyone','提议全组放一天假'),
          work:tr('Ask about our unfinished revision','提起那篇没改完的返修稿'),
        },s.program.name);
    case 'denied': return chapter('office',title,
      tr(`Twelve months after the vote, ${a} is leaving academia. The moving boxes say “kitchen” and “books.” Your folder is still on the desk.`,
        `距长聘表决整整十二个月，${a} 决定离开学界。纸箱上写着“厨房”“书”。你的文件夹还放在桌上。`),{
        archive:tr('Ask for a copy of the lab records','拷走一份实验记录'),
        lastRead:tr('Ask for one last read of my draft','请导师最后再看一次稿'),
      },s.program.name);
    case 'return': return chapter('travel',title,
      tr(`Your lab is at ${info.host}. Your defense room is at ${s.program.name}. You open a second tab to check flights.`,
        `实验室在 ${info.host}。答辩教室在 ${s.program.name}。你打开第二个窗口查机票。`),{
        book:tr('Take the red-eye · $215','坐夜班飞机回校 · $215'),
        earlier:tr('Arrive early and rehearse · $520','提早到校，排练一次 · $520'),
      },tr('Visiting appointment','访问生'));
  }
}

function successor(s,info,title) {
  const {lead,guaranteed,quote}=info;
  const basis=guaranteed ?
    tr('The chair checks how long you’ve been here. “We can’t make you start over.” Your work will still count.',
      '系主任看了一眼你读了几年。“总不能让你从头来。”已完成的部分全部认。'):
    tr('The department needs a faculty signature before payroll closes. The form calls this a “student preference.”',
      '下次发工资前，学院需要一位教授签字。表上写的是“学生个人意愿”。');
  let intro;
  if(lead) {
    const host=prof(lead.host);
    intro=lead.kind==='prof'?tr(`Ask ${host} from office hours for help`,`找答疑时认识的 ${host}`):
      lead.kind==='reader'?tr(`Call ${host}, my backup advisor`,`联系备选导师 ${host}`):
      tr(`Ask ${lead.by} to take me to ${host}`,`请 ${lead.by} 引荐给 ${host}`);
  }
  return chapter('file',title,basis,{
    intro,chair:tr('Ask the chair to keep my graduation date','请系主任出面，保住原定毕业时间'),
    funded:tr('Bring my fellowship to another lab here','带着独立奖学金在校内转组'),
    rotation:[tr('Start a rotation in a new lab','先去新组轮转'),tr('Lose time on the draft','自己的研究暂时放慢')],
    campus:quote&&tr(`Take the fellowship to ${quote.schoolName} · ${money(quote.cost)}`,
      `带奖学金转到 ${quote.schoolName} · ${money(quote.cost)}`),
    teach:tr('TA a course for a funded spot','接下助教岗，换一个有资助的名额'),
  },s.program.name);
}

export function successionView(s,{kind,key,info}) {
  const title=successionName(kind,key);
  const a=prof(s.advisor);
  switch(kind) {
    case 'departure': return departure(s,key,info,title);
    case 'successor': return successor(s,info,title);
    case 'absence': return chapter('letter',title,
      tr(`“I’m on sabbatical for six months. For urgent matters, contact my graduate student.” The address below is yours.`,
        '“学术休假六个月。紧急事务请联系我的博士生。”下面留的是你的邮箱。'),{
        reader:tr('Line up a second reader before my PI leaves','趁导师还没走，约一位委员帮忙看稿'),
        solo:tr('Try the idea my PI keeps putting off','试试一直被导师往后推的想法'),
      },a);
    case 'timezone': return chapter('chat',title,
      tr('After eight weeks without a meeting, your PI emails at 2:17 a.m. “Did I miss an update? I have ten minutes now.”',
        '八周没开例会了。“我漏看了你的进度汇报？我现在有十分钟。”'),{
        morning:tr('Schedule my reply for 9 a.m.','写好回信，定时早九点发'),
        now:tr('Get out of bed and meet now','现在爬起来跟导师开会'),
        forward:tr('Forward the minutes and CC my second reader','转发纪要，抄送帮忙看稿的委员'),
      },a);
    case 'rupture': return chapter('office',title,
      tr(`${a} removes your name from next month’s plan. “We need to talk about whether you still belong in this lab.”`,
        `${a} 把你的名字从下月计划里划掉。“我们得谈谈你还适不适合留在这个组。”`),{
        repair:tr('Offer weekly progress reports','提议每周写进度报告，争取留组'),
        file:tr('Ask for mediation to leave the lab','请学院介入，调解师生矛盾'),
      },s.program.name);
    case 'mediation': return chapter('office',title,
      tr('The graduate director proposes one project and a second reader. Your advisor adds “and related tasks.” The pen stops moving.',
        '研究生主任提出只留一个课题，再找一位老师帮忙。导师在后面添了“及相关任务”。笔停住了。'),{
        terms:tr('Ask for a written limit on my workload','再谈一次，写清以后只做哪些事'),
        release:tr('Reject the terms and ask to leave the lab','拒绝这份协议，请学院确认调解失败'),
      },s.program.name);
  }
}
