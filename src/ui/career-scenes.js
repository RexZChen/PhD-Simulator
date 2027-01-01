import { companyName } from '../i18n/companies.js';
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
    direction:['After graduation','读完以后呢？'],portfolio:['Delete “we”','把“我们”删掉'],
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
    case 'direction': return chapter('lab',title,tr('Two invites for Thursday at six. A coding interview group and a faculty job workshop. Where do you want to spend your evenings?',
      '周四六点，刷题小组第一次碰头，系里也请了校友讲怎么找教职。想先试哪条路？以后还能改。'),{
        academic:tr('Prep for faculty jobs','听校友讲座，准备申请教职'),
        industry:tr('Look for an industry internship','去刷题，准备找企业实习'),
        open:tr('Keep both options open','先不定求职方向'),
      },s.month>=36?tr('Year four','博四'):tr('Year three','博三'));
    case 'portfolio': return chapter('lab',title,tr('Your research statement asks which ideas were yours. Page one says “we” seventeen times. You search for “I.” One hit. “Appendix I.”',
      '研究陈述要写清哪些想法属于你。第一页里，“我们”出现了十七次。'),{
        research:tr('Rewrite the statement around my own ideas','写自己的独立研究计划'),
        teach:tr('Build a teaching portfolio for one course','选一门想教的课，写教案、备试讲'),
        peer:b?tr('Send my talk to ','把试讲稿发给 ')+prof(b):tr('Ask the guest speaker to review my talk','请特邀报告人帮忙看稿'),
      },tr('Faculty search','教职申请'));
    case 'internSearch': return chapter('lab',title,tr('An internship recruiter wants to “hop on a quick call.” Your PI has you down for a June paper deadline. You can squeeze the interview in between meetings.',
      '招聘方想和你聊聊。导师已经在六月写上了论文截止日。两次组会中间刚好够面一轮。'),{
        tell:tr('Tell my PI before I apply','先和导师打个招呼再投'),
        private:tr('Interview on my own time without telling my PI','先面试，拿到录用再跟导师说'),
        pass:tr('Skip the internship this summer','这个暑假不去实习'),
      },tr('Recruiting','实习招聘'));
    case 'practice': return chapter('lab',title,b?
      tr('Four lines to explain one experiment. One page for the whole résumé. The interview, if you get there, involves reversing a linked list in public.',
        '简历限一页。光解释一个实验就用了四行。要是能过筛，下一轮得上白板写代码。'):
      tr('The résumé template fits neatly on one page. Then you put your projects in.',
        '简历模板正好一页。你把做过的项目填了进去。第二页冒出来了。'),{
        problems:tr('Do a timed mock interview','计时练编程面试题'),resume:tr('Cut the CV down to one page','把学术履历改成一页简历'),
        network:tr('Find an alum who works there','找组里的校友打听面试'),
      },b?tr('Internship applications','实习申请'):tr('Industry prep','业界求职'));
    case 'internOffer': return chapter('lab',title,b.secret?tr('Your advisor still doesn’t know. A signature is due Friday. Which letter will you bring to their office?',
      '实习得在周五前签。导师还不知道你投过简历。选哪份录用去谈？'):tr('The recruiter needs an answer by Friday. Your advisor needs a draft by Thursday. Which offer will you take to them?',
      '公司等你周五前答复，导师等你周四交稿。拿哪份录用去跟导师谈？'),{
        ...Object.fromEntries(b.offers.map(o=>[o.id,[companyName(o.employer),money(o.salary)+tr(' / month',' / 月')+' · '+o.mentor]])),
        decline:tr('Turn down the internship and stay in the lab','拒绝实习，暑假留组'),
      },tr('Summer offer','实习录用'));
    case 'summerTalk': {
      const strict=['hijack','forbid'].includes(b.talk.stance);
      const body=strict?tr('“No. Who’s going to finish the paper while you’re away?” Your offer expires tomorrow.',
        '“不行。你走了，那篇论文谁来写？”门还关着。offer 明天到期。'):
        tr('“I’ll need a handoff plan and a submission date.” Your PI has found a way for you to work two jobs this summer.',
          '“你要真想去，先交接，再给个投稿日期。”暑假一下多了两份工作。');
      return chapter('office',title,body,{
        plan:tr('Write a handoff plan with deadlines','拿出书面交接计划和时间表'),
        money:tr('Explain why I need the summer pay','告诉导师这笔实习工资能顶几个月房租'),
        go:[tr('Accept without my PI’s blessing','不顾导师反对，照签实习合同'),strict?tr('Risk a weaker reference','导师将来未必肯写好话'):tr('May strain our relationship','会有摩擦')],
        decline:tr('Stay and finish the paper','放弃实习，留下赶论文'),
      },a+' · '+companyName(b.offer.employer));
    }
    case 'package': return chapter('lab',title,b.academic?tr('Three statements, four references. A strong letter from outside the lab could carry more weight than another line on your CV.',
      '三份陈述，四封推荐信。组外的一封强推，也许比履历上再多一行管用。'):tr('Applications close Friday. Your résumé still runs to two pages. Your last practice interview ended at “invert a binary tree.”',
      '第一批岗位周五截止。简历还没压进一页。上回模拟面试，你卡在了“翻转二叉树”。'),{
        polish:b.academic?tr('Finish the statements and rehearse my job talk','完善材料，排练试讲'):tr('Finish the résumé and drill algorithms','补齐简历，集中刷题'),
        external:b.contact?tr('Send the packet to ','把求职材料发给 ')+prof(b.contact):tr('Ask the seminar speaker for a letter','拿材料去请报告人写推荐信'),
        alumni:b.intro?tr(`Ask ${firstName(b.intro.to.name)} to pass my résumé along`,
          `请 ${firstName(b.intro.to.name)} 转发简历`):tr('Ask an alum to forward my résumé','请校友帮忙内推'),
        delay:tr('Spend the week on my paper instead','把这周留给论文'),
      },tr('Applications open soon','求职季前夕'));
    case 'region': return chapter('lab',title,b==='tenure_track'?
      tr('“Willing to relocate?” You check yes. The next box wants a ZIP code.','“是否愿意搬迁？”你勾了愿意。下一个框问，搬去哪儿。'):
      tr('Where should we send your first applications? You can still apply elsewhere.',
      '第一批重点投哪儿？其他渠道投出的申请仍会保留。'),
      Object.fromEntries(Object.entries(destinations).map(([k,v])=>[k,local(v)])),local(roles[b]));
    case 'referral': return chapter('office',title,s.jobs.track==='tenure_track'?
      tr('“Pick a department. I’ll call someone.” You glance at the list. “At any of them?” Your advisor nods.',
        '“你挑好系，我给那边打个电话。”你瞄了一眼清单。“哪家都行？”导师点点头。'):
      tr('“My former student is on that team. We still meet every Friday. Shall I put in a word?”',
      '“我以前的学生就在那边。我们现在每周五还开会。要我替你说一声吗？”'),{
        call:tr('Accept my PI’s referral','请导师打电话推荐我'),
        own:tr('“Thanks. I’ll apply on my own.”','“谢谢，我想自己试试。”'),
      },a);
    case 'clock': {
      const memo=agreement(s);
      // The PI may have signed the paper count moments ago. Now the blank
      // on the form is a date, so don't ask to reveal the same offer twice.
      if(memo?.ref===s.advisor.id && (memo.choice==='show' || memo.hadOffer)) return chapter('lab',title,tr(
        'You finally have the paper count in writing. You slide the form back. “You missed a box. Expected Defense Date.”',
        '篇数谈妥了。你把表格推回去。“老师，下面还有一栏。预计答辩日期。”'),{
          show:tr('Work backward from my start date','按入职日倒推，今天就填'),
          ask:tr('Estimate a date from the work I have left','先估完工时间，再填答辩日'),
          wait:tr('Ask to push back my start date','我去跟单位谈推迟入职'),
        },b.region?placementView(s,b).name:companyName(b.orgName||b.name));
      return chapter('lab',title,b.orgName?
      tr('They need a start date. You need a defense date. Putting the offer on your advisor’s desk might get you one.',
        '对方要入职日期。你要答辩日期。把 offer 放在导师桌上，也许就有了。'):
      tr('They can wait until graduation for your signature. They would like an estimated defense date now. So would you.',
        '签约可以等到毕业。对方想先知道预计哪天答辩。你也想。'),{
        show:tr('Show the offer and get a date in writing','拿出录用信，请导师写下答辩日'),
        ask:tr('Argue I’m ready without mentioning the offer','只谈研究进度，争取定日期'),
        wait:tr('Ask the employer to wait','请用人单位再等几天'),
      },b.region?placementView(s,b).name:companyName(b.orgName||b.name));
    }
    case 'refusal': {
      const request={
        handover:tr('“Has anybody else actually run your code?”','“你的代码，换个学生跑得起来吗？”'),
        onepaper:tr('“Come back when the next paper gets in.”','“等下一篇中了，再来说这个。”'),
        submitted:tr('“Get one more paper out the door first.”','“先再投一篇吧。”'),
        draft:tr('“Where’s the full draft of the dissertation?”','“那你大论文的完整初稿呢？”'),
      }[b.condition?.id] || tr('“One more result” is still on the whiteboard. You can tell it’s from last year. The marker won’t come off.',
        '白板上写着“再做一个实验”。去年的笔迹。');
      const answer=b.choice==='show'?tr('“Congratulations on the job. Now tell me why you’re ready to defend.”',
        '“那是你拿了博士之后自己的安排，跟你现在能不能毕业没关系。”'):
        tr('“Didn’t we agree on this last time?”','“咱们上次说好的呀。”');
      return chapter('office',title,answer+'\n'+request,{
        committee:tr('Ask the committee to document our agreement','请委员把答辩日期写进会议记录'),
        notes:tr('Test the handoff plan with my lab','写下交接步骤，陪同门跑一遍'),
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
      thank:tr('Send a thank-you note','回信谢谢导师'),
      honest:tr('Tell them what it was like for me','把当年没敢说的话写进回信'),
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
    yes:b.review?tr('Say how my advisor helped me','写下我得到过的帮助'):tr('Let the lab post my new job title','同意把新职位登在招生页'),
    student:tr('Offer to talk to applicants privately','只愿意私下和申请者聊聊'),
    no:tr('Say no and leave it at that','婉拒，不解释'),
  },a);
}
