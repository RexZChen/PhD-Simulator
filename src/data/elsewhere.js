// Paths beyond the placement survey. The second decision determines the
// ending, so two people who leave with the same blank form can diverge.
export const lifeAfter={
  inherit:{
    name:['Take over the family business','回家接班'],
    arrival:['Your mother knocks on the door of your corner office. “Got a minute, Doctor? I need this to print on both sides.”',
      '靠窗那间办公室，家里真给你留着。“博士，忙吗？”你妈敲敲门，“帮我把这个打成双面的。”'],
    question:['One spreadsheet holds twelve years of factory orders. At dinner you ask if you can delete the “Ask Lin” column. Your family thinks it over. Better ask Lin.',
      '厂里十二年的订单都在一张表上。有一列叫“问林姐”。吃饭时你问这列能不能删，一桌人想了想，说这得问问林姐。'],
    choices:{
      run:[['Start on the factory floor','跟林姐进车间，先学怎么管厂'],
        ['First shift with Lin','跟林姐上早班'],
        ['You give Lin a raise and put her in charge of the new system. At six on Monday she hands you a hard hat. “Ride along today. A truck can’t make that turn on your map.”',
          '你请林姐管新系统，给她涨了工资。周一早晨六点，她递给你一顶安全帽：“今天跟车跑一趟。你图上那个弯，卡车拐不过去。”']],
      hand:[['Hire a manager and take a smaller cut','请人管厂，少拿分红做研究'],
        ['Independent researcher','独立研究员'],
        ['Your dividends fund the study the grant panel turned down. You call home for the factory’s full name to put in the acknowledgments. “Hang on, let me ask Lin.”',
          '你拿分红把当年没批下经费的课题做完了。论文写到致谢，打回家问厂子的英文全称。你妈说：“等会儿啊，我问问林姐。”']],
    },
  },
  travel:{
    name:['Buy a one-way ticket','去旅行，先买单程票'],
    arrival:['At the gate you take a photo of your boarding pass for the expense report. It takes you a minute to remember who paid for this trip.',
      '到了登机口，你照例把登机牌拍下来准备报销。点开邮箱才想起来，这趟是自己掏的钱。'],
    question:['Three countries in, you and another guest get the same bunk. You let slip that you could probably fix the booking site. The owner holds out a key. “Private room for a month?”',
      '走到第三个国家，青旅把你那张床又订给了别人。你随口说了句“这网站我大概能修”，老板摸出一把钥匙：“单间，住一个月，行吗？”'],
    choices:{
      stay:[['Fix the site and stay a month','帮青旅修网站，换一个月住宿'],
        ['No return flight','返程日期待定'],
        ['The night clerk texts, “Can you look at this in the morning?” A year ago you’d have gone straight downstairs. Now you go back to sleep and bring your laptop to breakfast.',
          '你在青旅住到了第二年。以前前台发来一句“明早帮我看一下”，你当晚就会下楼。如今你翻个身，第二天吃早饭时把电脑带下去。']],
      home:[['Buy the return ticket','买张回程票'],
        ['The long way home','绕远路回家'],
        ['Beside your lighthouse sketch is the hostel cook’s recipe for fried eggs. You send her a photo of your third try. Her voice note starts with a laugh. “Oil, honey. More oil.”',
          '本子上画着灯塔，旁边抄了青旅的煎蛋做法。回家试了三回都不像，你拍了张照发过去。阿姨笑着回了条语音：“油啊，你倒是舍得放点油啊。”']],
    },
  },
  pivot:{
    name:['Try a different line of work','转行去科技馆做展览'],
    arrival:['During your interview at the science museum, the model solar system jams. You crouch down to look. Half a dozen kids crouch down beside you.',
      '去科技馆面试那天，太阳系模型转到一半卡住了。你刚蹲下去，身边就蹲了一圈小孩。'],
    question:['“One trip around the Sun takes a year,” says the sign. “Whose year?” asks a nine-year-old. You go get a pen to fix it. She follows you. “Where does my name go?”',
      '一个九岁的小姑娘指着牌子上那句“绕太阳一圈是一年”，问：“谁的一年呀？”你去拿笔改，她跟过来：“那我的名字写哪儿？”'],
    choices:{
      maker:[['Redo the exhibit together','请小姑娘一起改展牌，给她署名'],
        ['The shortest paper','最短的一篇论文'],
        ['The new sign is sixty words long. Her name comes first. You’re changing a battery when she brings her fourth-grade class over. “That’s the scientist who helped me.”',
          '新展牌六十个字，她的名字排在前面。春游那天你蹲在旁边换电池，听见四年级的小合作者跟全班介绍：“喏，这就是我请来帮忙的博士。”']],
      write:[['Pitch it to a kids’ magazine','把这件事写给少儿杂志'],
        ['A monthly column','给小朋友写专栏'],
        ['A kids’ magazine runs “Whose Year?” You split the fee. The editor would love a monthly column and wonders, very politely, how many other signs you wrote.',
          '少儿杂志登了《谁的一年？》，稿费一人一半。编辑来约下期的稿，委婉地问，馆里还有哪几块牌子是你写的。']],
    },
  },
  care:{
    name:['Take care of family','回家照顾家人'],
    arrival:['You take over the family calendar on the fridge. Out of habit, you start looking for an hour when everyone can make lab meeting.',
      '冰箱上贴着全家的日程表，往后归你管。你对着表看了半天，发现自己还在凑大家都能来开组会的时间。'],
    question:['Once you’ve penciled in rides and appointments, Tuesday and Thursday mornings are yours. An old classmate calls about a remote gig. “It’s just two mornings a week. Interested?”',
      '把接送、买菜、陪诊排开，刚好空出周二和周四上午。老同学说有个活儿在家就能干：“一周就占你两个上午，行吗？”'],
    choices:{
      flex:[['Negotiate for one morning a week','接这个活，但每周只做一个上午'],
        ['Tuesdays','每周二上午'],
        ['At 11:59 you’re typing an apology for leaving the call. “Hey, you’re off at noon,” your classmate says. “See you Tuesday.” You delete all three lines and close the laptop.',
          '十一点五十九分，你还在聊天框里解释为什么得先走。老同学说：“你怎么还在？下周二见啊。”你把打好的三行字删了，合上电脑。']],
      hold:[['Keep both mornings','不接活，两个上午都留给自己'],
        ['The gap on your résumé','履历上的空档'],
        ['The next job application gives you fifty words to explain the gap in your résumé. You put the kettle on and dig out last year’s calendar. You get as far as the first Wednesday.',
          '来年找工作，网站请你用五十个字说明这一年的空档。你泡了杯茶，把去年的日历翻出来，写到第一个星期三，字就用完了。']],
    },
  },
  looking:{
    name:['Graduate without a job','毕业后先待业'],
    arrival:['Under “Other,” you type “Looking.” The form wants at least ten characters. You add “Still.”',
      '你在“其他”一栏填了“待业”。系统提示至少四个字，你在后面补上了“青年”。'],
    question:['A classmate sends a three-month contract that covers the rent. You’re wondering what a “temporary specialist” does when the university emails. Any good news?',
      '老同学发来一份三个月的合同，薪水够付房租。你正琢磨“临时专员”是干什么的，系里又来催就业统计了。'],
    choices:{
      temp:[['Take the contract','先接三个月的短工'],
        ['Employed on census day','统计当天已就业'],
        ['On the day the survey closes, you check “Employed.” The next day your badge stops working. The department asks when you’re free for an alumni careers panel. Any day is fine.',
          '就业统计截止那天，你勾了“已就业”。第二天，工牌刷不开了。系里请你回去讲讲求职经验，问哪天方便。你说都行。']],
      wait:[['Keep looking at my own pace','先不签短约，继续找工作'],
        ['Still looking','待业青年'],
        ['At eight on Wednesday morning you’re frying an egg when you call a friend back. “How much time have you got?” You turn the heat down. “Start at the beginning.”',
          '周三早上八点，你一边煎蛋，一边给朋友回了个电话。那头问：“你有几分钟？”你把火调小了点。“从头讲吧。”']],
    },
  },
};

export function validOtherLife(s) {
  const {outside,nextLife,noSearch}=s.jobs;
  if(noSearch!=null && typeof noSearch!=='boolean') return false;
  if(outside==null) return nextLife==null;
  return typeof outside==='string' && Object.hasOwn(lifeAfter,outside) &&
    (nextLife==null || typeof nextLife==='string' && Object.hasOwn(lifeAfter[outside].choices,nextLife));
}

export function otherEnding(s) {
  const life=s.jobs?.outside;
  if(!life) return null;
  const choice=lifeAfter[life]?.choices[s.jobs.nextLife];
  return choice?{id:'phd_'+life+'_'+s.jobs.nextLife,title:choice[1],body:choice[2]}:null;
}
