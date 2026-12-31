import { t } from '../i18n/index.js';
import { destinations, roles, placementView } from '../data/placements.js';
import { agreement } from '../data/defense-talk.js';
import { past } from '../data/degree.js';
import { letterMemory } from '../engine/careers.js';
import { tr, local, prof, chapter } from './reader-text.js';
import { money } from './helpers.js';
import { firstName } from '../engine/state.js';

export function careerName(kind) {
  return local({
    direction:['After this, what?','读完以后呢？'],portfolio:['Delete “we”','把“我们”删掉'],
    internSearch:['Twelve weeks next summer','明年暑假的十二周'],practice:['One page','限一页'],
    internOffer:['They want you this summer','暑期实习拿到录用了'],summerTalk:['Behind a closed door','导师肯放你去实习吗？'],
    package:['A folder called “future”','求职材料还差什么？'],region:['Where would you go?','你想去哪儿？'],
    referral:['“I could make a call.”','“我可以打个电话。”'],clock:['Two dates, one blank','答辩日和入职日'],
    refusal:['“You’re not ready.”','“你还没准备好。”'],letterHome:['No subject','无主题'],
    alumni:['Your new title','你的新头衔'],
  }[kind]);
}

export function careerView(s,{kind,info:b}) {
  const title=careerName(kind),a=prof(s.advisor);
  switch(kind) {
    case 'direction': return chapter('lab',title,tr('Two invites for Thursday at six. A coding interview group and a workshop on getting your first teaching job. Which calendar gets your evenings for now?',
      '周四六点，刷题小组第一次碰头，系里也请了校友讲怎么找教职。想先试哪条路？以后还能改。'),{
        academic:tr('Start an academic portfolio','听校友讲座，准备申请教职'),
        industry:tr('Try an industry internship','去刷题，准备找企业实习'),
        open:tr('Leave it open','先不定求职方向'),
      },s.month>=36?tr('Year four','博四'):tr('Year three','博三'));
    case 'portfolio': return chapter('lab',title,tr('The research statement asks which ideas were yours. The first page says “we” seventeen times.',
      '研究陈述要写清哪些想法属于你。第一页里，“我们”出现了十七次。'),{
        research:tr('Build the case for my own research','写自己的独立研究计划'),
        teach:tr('Build a teaching portfolio around one course','选一门想教的课，写教案、备试讲'),
        peer:b?tr('Send my talk to ','把试讲稿发给 ')+prof(b):tr('Ask the invited speaker to read it','请特邀报告人帮忙看稿'),
      },tr('Faculty search','教职申请'));
    case 'internSearch': return chapter('lab',title,tr('The recruiter wants to chat. Your advisor has already put a paper deadline in June. The interview fits between two meetings.',
      '招聘方想和你聊聊。导师已经在六月写上了论文截止日。两次组会中间刚好够面一轮。'),{
        tell:tr('Mention it to my advisor before applying','先和导师打个招呼再投'),
        private:tr('Interview quietly on my own time','先面试，拿到录用再跟导师说'),
        pass:tr('Skip this summer','这个暑假不去实习'),
      },tr('Recruiting','实习招聘'));
    case 'practice': return chapter('lab',title,b?
      tr('One page for the résumé. You spend four lines explaining one experiment. The next round, if you get there, involves a whiteboard.',
        '简历限一页。光解释一个实验就用了四行。要是能过筛，下一轮得上白板写代码。'):
      tr('The résumé template fits neatly on one page. Then you put your projects in.',
        '简历模板正好一页。你把做过的项目填了进去。第二页冒出来了。'),{
        problems:tr('Practice under a timer','计时练编程面试题'),resume:tr('Cut the CV down to one page','把学术履历改成一页简历'),
        network:tr('Find an alum on the team','找组里的校友打听面试'),
      },b?tr('Internship applications','实习申请'):tr('Industry prep','业界求职'));
    case 'internOffer': return chapter('lab',title,b.secret?tr('Your advisor still doesn’t know. A signature is due Friday. Which letter will you bring to their office?',
      '实习得在周五前签。导师还不知道你投过简历。选哪份录用去谈？'):tr('The recruiter needs an answer by Friday. Your advisor needs a draft by Thursday. Which offer will you take to them?',
      '公司等你周五前答复，导师等你周四交稿。拿哪份录用去跟导师谈？'),{
        ...Object.fromEntries(b.offers.map(o=>[o.id,[o.employer,money(o.salary)+tr(' / month',' / 月')+' · '+o.mentor]])),
        decline:tr('Turn them down quietly','拒绝实习，暑假留组'),
      },tr('Summer offer','实习录用'));
    case 'summerTalk': {
      const strict=['hijack','forbid'].includes(b.talk.stance);
      const body=strict?tr('“No. Who’s going to finish the paper while you’re away?” The door stays shut. Your offer expires tomorrow.',
        '“不行。你走了，那篇论文谁来写？”门还关着。offer 明天到期。'):
        tr('“If this really matters to you, I need a handover plan and a submission date.” Your summer has acquired a second job.',
          '“你要真想去，先交接，再给个投稿日期。”暑假一下多了两份工作。');
      return chapter('office',title,body,{
        plan:tr('Offer a written handover and deadlines','拿出书面交接计划和时间表'),
        money:tr('Explain what the salary would cover','告诉导师这笔实习工资能顶几个月房租'),
        go:[tr('Sign anyway','不顾导师反对，照签实习合同'),strict?tr('May hurt your reference','导师将来未必肯写好话'):tr('Expect friction','会有摩擦')],
        decline:tr('Stay and finish the paper','放弃实习，留下赶论文'),
      },a+' · '+b.offer.employer);
    }
    case 'package': return chapter('lab',title,b.academic?tr('Three statements, four references. A strong letter from outside the lab could carry more weight than another line on your CV.',
      '三份陈述，四封推荐信。组外的一封强推，也许比履历上再多一行管用。'):tr('Applications close Friday. Your résumé still runs to two pages. Your last practice interview ended at “invert a binary tree.”',
      '第一批岗位周五截止。简历还没压进一页。上回模拟面试，你卡在了“翻转二叉树”。'),{
        polish:b.academic?tr('Finish the statements and practice the talk','完善材料，排练试讲'):tr('Finish the résumé and drill algorithms','补齐简历，集中刷题'),
        external:b.contact?tr('Send the packet to ','把求职材料发给 ')+prof(b.contact):tr('Ask the seminar speaker to write','拿材料去请报告人写推荐信'),
        alumni:b.intro?tr(`Ask ${firstName(b.intro.to.name)} to pass my résumé along`,
          `请 ${firstName(b.intro.to.name)} 转发简历`):tr('Ask an alum to forward my résumé','请校友帮忙内推'),
        delay:tr('Give the week to my paper','把这周留给论文'),
      },tr('Applications open soon','求职季前夕'));
    case 'region': return chapter('lab',title,b==='tenure_track'?
      tr('“Willing to relocate?” You tick yes. The next box wants a place.','“是否愿意搬迁？”你勾了愿意。下一个框问，搬去哪儿。'):
      tr('Where should the first round go? Your other applications will stay open.',
      '第一批重点投哪儿？其他渠道投出的申请仍会保留。'),
      Object.fromEntries(Object.entries(destinations).map(([k,v])=>[k,local(v)])),local(roles[b]));
    case 'referral': return chapter('office',title,s.jobs.track==='tenure_track'?
      tr('“Pick a department. I’ll call someone.” You glance at the list. “At any of them?” Your advisor nods.',
        '“你挑好系，我给那边打个电话。”你瞄了一眼清单。“哪家都行？”导师点点头。'):
      tr('“My former student is on that team. We still meet every Friday. Shall I put in a word?”',
      '“我以前的学生就在那边。我们现在每周五还开会。要我替你说一声吗？”'),{
        call:tr('Let them put in a strong word','请导师打电话推荐我'),
        own:tr('“Thanks. I’ll apply on my own.”','“谢谢，我想自己试试。”'),
      },a);
    case 'clock': {
      const memo=agreement(s);
      // The PI may have signed the paper count moments ago. Now the blank
      // on the form is a date, so don't ask to reveal the same offer twice.
      if(memo?.ref===s.advisor.id && (memo.choice==='show' || memo.hadOffer)) return chapter('lab',title,tr(
        'The new paper count is in writing. You slide the form back. “You skipped the box marked Expected Defense Date.”',
        '篇数谈妥了。你把表格推回去。“老师，下面还有一栏。预计答辩日期。”'),{
          show:tr('Work backward from my start date','按入职日倒推，今天就填'),
          ask:tr('Propose a date based on the work left','先估完工时间，再填答辩日'),
          wait:tr('Ask for more time to start the job','我去跟单位谈推迟入职'),
        },b.orgName?placementView(s,b).name:t(b.name));
      return chapter('lab',title,b.orgName?
      tr('They need a start date. You need a defense date. Putting the offer on your advisor’s desk might get you one.',
        '对方要入职日期。你要答辩日期。把 offer 放在导师桌上，也许就有了。'):
      tr('They can wait until graduation for your signature. They would like an estimated defense date now. So would you.',
        '签约可以等到毕业。对方想先知道预计哪天答辩。你也想。'),{
        show:tr('Show the offer. Ask for a date in writing.','拿出录用信，请导师写下答辩日'),
        ask:tr('Make the case with my research alone','只谈研究进度，争取定日期'),
        wait:tr('Ask the employer to wait','请用人单位再等几天'),
      },b.orgName?placementView(s,b).name:t(b.name));
    }
    case 'refusal': {
      const request={
        handover:tr('“Has anybody else actually run your code?”','“你的代码，换个学生跑得起来吗？”'),
        onepaper:tr('“Come back when the next paper gets in.”','“等下一篇中了，再来说这个。”'),
        submitted:tr('“Get one more paper out the door first.”','“先再投一篇吧。”'),
        draft:tr('“Where’s the full draft of the dissertation?”','“那你大论文的完整初稿呢？”'),
      }[b.condition?.id] || tr('The whiteboard says “one more result.” In last year’s handwriting.',
        '白板上写着“再做一个实验”。去年的笔迹。');
      const answer=b.choice==='show'?tr('“The job is your plan for after the PhD. It has nothing to do with whether you’re ready.”',
        '“那是你拿了博士之后自己的安排，跟你现在能不能毕业没关系。”'):
        tr('“Didn’t we agree on this last time?”','“咱们上次说好的呀。”');
      return chapter('office',title,answer+'\n'+request,{
        committee:tr('Ask the committee to put it on record','请委员把答辩日期写进会议记录'),
        notes:tr('Write up the handover and test it together','写下交接步骤，陪同门跑一遍'),
        wait:tr('Negotiate a later start','申请延后入职'),
        leave:tr('Turn down the offer','放弃这份工作'),
      },a);
    }
  }
  return graduateView(s,kind,b,title,a);
}

function graduateView(s,kind,b,title,a) {
  if(kind==='letterHome') {
    const body=local({
      key:['“Locked myself out again. Almost called you out of habit. I hope you’re home by now. I miss you.”',
        '“又忘带钥匙了。顺手就要给你打电话，才想起来。这个点你应该到家了吧。挺想你的。”'],
      covered:['“Remember when you had that fever and I gave your talk? I had to read your slides twice. You made it look easy. How have you been?”',
        '“还记得你发烧那回，我替你讲组会吗？那几页幻灯片我读了两遍才懂。以前听你讲总觉得很简单。最近怎么样？”'],
      fever:['“Everyone in the department is sick again. I remember the week you had that fever. I should have covered for you. How are you these days?”',
        '“楼里又开始流行感冒了。记得有一周你也是，烧成那样还惦记着组会。那天该我来讲的。最近怎么样？”'],
      desk:['“Your old desk is still empty. I keep showing people the figure you made. I don’t think I ever told you how proud I am of you.”',
        '“你那张桌子还空着呢。开组会我还老拿你那张图给大家看。有句话好像一直没当面说，我挺为你骄傲的。”'],
      draft:['“Found a copy of your first draft. I’m still thinking about that question in the margin. Come by for lunch next time you’re in town.”',
        '“翻到你第一版稿子了。页边那个问题我还没想明白。哪天回来提前说一声，咱俩去吃饭。”'],
    }[letterMemory(s)]);
    return chapter('lab',title,body+'\n'+tr('You scroll down. That’s the whole email.','你习惯性地往下划。信就到这儿了。'),{
      thank:tr('Write a thank-you','回信谢谢导师'),
      honest:tr('Tell them what it felt like','把当年没敢说的话写进回信'),
      keep:tr('Star the email and close it','星标保存，暂时不回'),
    },a);
  }
  const body=b.referred?tr('“I hear the new job is going well. Remember the colleague I called? We have a grant due Friday. Could you take the results section?”',
    '“听说你在那边干得很好。还记得我当时打电话找的那位吗？我们周五交基金。前期成果那段，能帮忙写一下吗？”'):
    b.review?tr('Your former department wants a letter about your advisor’s mentoring for the tenure review. You recognize the form. This time the confidential box is yours.',
      '原来的系里请你给导师的长聘评审写一封指导评价。表格很熟悉。这回，保密栏归你填。'):
      tr('Your advisor asks to put your name and new position on the recruiting page. A prospective student also wants a private call.',
        '导师希望把你和新职位放在招生页上。还有位申请者想私下找你聊聊。');
  const fund=past(s,'fund');
  const helped=fund?.choice==='help' && fund.ref===s.advisor.id ||
    s.requests?.some(r=>r.templateId==='grant' && r.status==='done' && r.advisorId===s.advisor.id);
  return chapter('future',title,body,{
    help:helped?tr('Write the grant section again','再帮导师写一段基金申请'):
      tr('Write the results section','帮忙写前期成果'),
    yes:b.review?tr('Describe the help I received','写下我得到过的帮助'):tr('Let the lab list my new title','同意把新职位登在招生页'),
    student:tr('Offer to talk to applicants privately','只愿意私下和申请者聊聊'),
    no:tr('Decline without an explanation','婉拒，不解释'),
  },a);
}
