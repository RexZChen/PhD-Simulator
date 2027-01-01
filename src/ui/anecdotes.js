// Compact reader copy. The event template still owns the cast, choices and effects.
import { activeProject, fill } from '../engine/state.js';
import { local } from './reader-text.js';

const edits = {
  cs_reviewer3: {
    title: ['Reviewer 3 hasn’t read your reply', '三号审稿人还没点开'],
    body: ['Reviewer 3 gave you 2/10 for missing a paper published nine days after you submitted. Your reply is unread. Discussion closes Friday.',
      '三号给了 2 分，理由是没做对照。那篇对照论文比你投稿晚了九天才发表。周五讨论结束，你的回复至今未读。'],
    labels: {
      refresh: ['Refresh the page', '再刷新一次'],
      ac: ['Ask the area chair to check the dates', '写信请领域主席核对发表日期'],
      close: ['Close the tab and wait', '关掉网页，等结果'],
    },
  },
  cs_two_seconds: {
    title: ['Two seconds of silence', '沉默的两秒'],
    body: ['You ask for more startup money. The chair goes silent. Two seconds later, you’re up $40,000. Turns out they were looking for a pen.',
      '你开口多要点启动经费。电话那头沉默两秒，给你加了四万美元。那两秒，原来对方在记笔记。'],
    labels: {
      again: ['Negotiate a signing bonus and start date', '接着谈签字费和入职时间'],
      tell: ['Tell two classmates what they offered', '把谈下来的金额告诉两位同学'],
      accept: ['Sign before they change their minds', '趁对方没改主意，签了'],
    },
  },
  cs_annual_review: {
    title: ['“Satisfactory”', '“进展合格”'],
    body: ['Nine days after the faculty meeting, your review arrives. “Satisfactory.” One box down is “Satisfactory with concerns.” Same adjective. Very different email.',
      '等了九天，年度评语就四个字，“进展合格”。下面还有两栏，毕业时间和改进建议，都空着。'],
    alternate: ['{advisor} forwards your annual review. Progress looks good. Your expected graduation date is “as discussed.” You’ve never discussed it.',
      '{advisor}转发了年度评估。进展合格。预计毕业日期，“按此前商定”。你们压根没商量过。'],
    labels: {
      file: ['File the letter and keep working', '归档，接着干活'],
      meaning: ['Ask my PI what I still need to do', '问导师还差什么、何时能毕业'],
      write: ['Write my own progress report for next year', '下次评估前先交一份进度总结'],
    },
  },
  fund_biosketch_reformat: {
    title: ['Five CVs, four formats', '五份简历，四种格式'],
    body: ['The agency changed its biosketch template. {advisor} forwards five bios. “When you get a minute.” You have until Monday.',
      '基金申请又换了模板。{advisor}转来五份合作者的简历。邮件标题是“抽空看一眼”。'],
    alternate: ['Two PDFs, a CV from 2019 and a faculty website with a photo of a mountain. All five biosketches are due Monday.',
      '五份简历周一交。两份 PDF 改不了，一份停在 2019 年，一份没署名。最后一位发了个主页链接，点开只有一座山。'],
    labels: {
      do_all: ['Reformat all five by hand', '手动重排五份简历'],
      minimum: ['Fix the two files holding up submission', '只改卡住提交的两份'],
      split: ['Split the work. Ask a labmate to take three.', '请同门接手三份'],
    },
  },
  fund_encouraged_to_resubmit: {
    title: ['“We encourage you to resubmit”', '“欢迎再次申请”'],
    body: ['The panel turned down the grant. Resubmissions are due in seven weeks. So is your paper for {venue}. {advisor} writes, “This is actually pretty encouraging.”',
      '基金没批。评审鼓励你们七周后重投，正撞上 {venue} 截稿。{advisor}转发时附了句“也算个好消息”。'],
    alternate: ['Same eleven pages. New biosketches. New budget. A point-by-point reply to people who won’t be on the next panel.',
      '基金要重投。十一页申请书要改，简历要重排，预算要重算。还得写封回信，答上一轮评委的问题，给下一轮评委看。'],
    labels: {
      take: ['Write the budget and broader impacts', '帮写预算和社会影响两节'],
      partial: ['Contribute one figure and related work', '只交一张图和一段文献综述'],
      decline: ['Save the time for my paper', '先赶自己论文的截稿日'],
    },
  },
  cage_warlord_second_drawer: {
    title: ['Under the stapler', '订书机底下'],
    body: ['You find your advisor’s 1996 draft. “NOT YET A CONTRIBUTION.” {advisor} calls it a gift. Your own draft comes back in the same shade of red.',
      '订书机下压着导师 1996 年的初稿。“还谈不上贡献。”{advisor}说这行红字帮了大忙。你接过自己的稿子，同一种红。'],
    alternate: ['Thirty years later, {advisorFirst} still has that paper. “The reviewer was right.” You look down at the red ink on your own draft.',
      '三十年过去，{advisorFirst} 还留着那份稿子。“那位评审说得对。”你低头看着自己稿上的红笔。'],
    labels: {
      put_back: ['Put it back quietly', '悄悄放回去'],
      ask: ['Ask if the red ink actually helped', '问那行批注究竟有没有用'],
      vow: ['Vow to give my own students better feedback', '记下来，以后给学生写具体改法'],
    },
  },
  cage_warlord_memorial_lecture: {
    title: ['At the memorial lecture', '纪念讲座'],
    body: ['{advisor} remembers a mentor who made them rewrite one paper eleven times. “The kindest thing anyone ever did for me.” Two rows up, {labmate} is on draft nine.',
      '{advisor}回忆恩师让自己改了十一遍稿。“这辈子没人对我这么好。”前两排的 {labmate} 刚改到第九稿。'],
    alternate: ['“He never once told me it was good,” says {advisor}. The faculty laugh. The grad students check who else is laughing.',
      '“他一次也没夸过我。”{advisor}说完，台下笑了。你旁边的学生翻开了刚拿回来的第九稿。'],
    labels: {
      applaud: ['Join the applause', '跟大家一起鼓掌'],
      ask_after: ['Ask afterward why it took eleven drafts', '散会后问，非得改十一遍吗？'],
      labmate: ['Check in on my labmate after the talk', '晚上找同门聊聊'],
    },
  },
  cage_ghost_folder: {
    title: ['The spring you heard nothing', '没有回信的那个春天'],
    body: ['A retiring administrator hands you a folder. Eleven emails from {advisor} fighting for your funding. Dated the spring you couldn’t get a single reply.',
      '快退休的系秘书递来一个文件夹。十一封邮件，全是{advisor}在替你争取经费。日期，恰好是你等不到一封回信的那个春天。'],
    alternate: ['“{advisor} spent an hour on the phone fighting for your funding,” a program officer says. You check the date. You sent three follow-ups that week.',
      '项目主管说：“{advisor}在评审会上替你争了整整一个钟头。”你往回一算，正是导师几个月没理你的时候。'],
    labels: {
      thank: ['Send a very late thank-you', '补一句迟了两年的谢谢'],
      both: ['Remember the help. And the missed emails.', '承认导师帮过我，也确实晾了我几个月'],
      pocket: ['Say nothing about what I learned', '先不提这件事'],
    },
  },
  cage_empire_cleared_desk: {
    title: ['The desk by the window', '靠窗那张空桌子'],
    body: ['The desk is empty. {advisor} says the project is “on hold.” Nobody mentions the student. Two new machines arrive on another grant.',
      '靠窗的桌子空了。{advisor}说项目“暂停了”。没人提那个学生。两台新机器倒是到了，走的另一笔经费。'],
    alternate: ['{labmateFirst} took an industry job. One grant expired in March. None of the other three could pay for that project. {advisor} checked twice.',
      '{labmateFirst} 去了企业。三月一笔经费到期，余下三笔都不能付这个项目的工资。{advisor}替人问过两次。'],
    labels: {
      text: ['Text my labmate to check in', '发消息问离组的同学过得怎样'],
      ask: ['Ask which grant ran out', '问导师断了哪笔经费'],
      quiet: ['Stay quiet at the meeting', '组会上先不开口'],
    },
  },
  advisor_industry: {
    title: ['Two years away', '导师要离开两年'],
    body: ['Your advisor’s taking two years off to join a company. Nobody mentions the salary. Everyone’s done the math. You have until five to find someone to advise you.',
      '导师要去公司干两年。薪水没人说，人人都算过。今天下午你得决定，这两年谁来带你。'],
    labels: {
      follow_intern: ['Take a summer internship with them', '跟导师去做暑期实习'],
      remote: ['Keep my advisor and meet remotely', '保留原导师，改成远程开会'],
      reassign: ['Accept a new advisor', '接受重新分配的导师'],
    },
  },
  advisor_dies: {
    title: ['The 7:40 a.m. email', '清晨七点四十的邮件'],
    body: ['The chair writes to say your advisor has died. At eleven the lab gathers in the meeting room. Their handwriting is still on the whiteboard. Nobody reaches for the eraser.',
      '系主任来信，导师去世了。十一点，大家聚在会议室。白板上还留着导师的字。没人去拿板擦。'],
    labels: {
      committee: ['Ask the committee to help me continue', '请委员帮我找人接着带'],
      finish_it: ['Return to the paper we started together', '接着写我们一起开头的那篇论文'],
      leave: ['Leave the program', '离开博士项目'],
    },
  },
  next_project: {
    title: ['One question before you go', '散会前再问一句'],
    body: ['The paper is out. For eleven minutes nobody has said “deadline.” Then your advisor smiles. “So what are you curious about next?”',
      '论文发了。整整十一分钟，没人说“截稿”。导师笑眯眯地问：“那接下来，你对什么好奇？”'],
    alternate: ['“Now that it’s published…” Half a second passes. Hope you enjoyed your vacation. “What are we doing next?”',
      '“既然这篇已经发了……”导师停了半秒。你的假期结束了。“下一题做什么？”'],
    labels: {
      ready: ['Pitch the idea I’ve been saving', '讲讲早就想好的新点子'],
      blank: ['Tell them I just finished the last one', '“周二刚交完，能让我想几天吗？”'],
      rest: ['Ask for a month before starting again', '“能不能先休息一个月？”'],
      their: ['Ask what project they’d suggest', '问问导师有什么想法'],
    },
  },
  fired_after: {
    title: ['An unsent text', '草稿里那四个字'],
    body: ['Their code still runs every day. Their initials are in the comments. You type four words into a text. “How have you been?”',
      '离组的同门留了几行代码，每晚准时给你发一份运行报告。你点开那个人的头像，打了句“最近好吗？”'],
    labels: {
      message: ['Send the message', '发消息问问近况'],
      draft: ['Save it as a draft', '存成草稿，改天再发'],
      let: ['Delete the draft and move on', '删掉草稿，不联系了'],
    },
  },
  export_control: {
    title: ['Access pending', '新集群，你还不能用'],
    body: ['Your labmate can sign in to the new cluster. You can’t. A compliance check flagged your nationality. The officer apologizes. You’re still in the queue.',
      '同门能登录新集群，你却进不去。合规审查卡在了国籍一栏。工作人员向你道歉。页面依然显示排队中。'],
    labels: {
      appeal: ['Apply for an exception', '申请特批使用新集群'],
      reroute: ['Move the work to the old cluster', '迁回老集群重跑'],
      cede: ['Ask a labmate to run the big jobs', '把吃算力的实验交给同门'],
    },
  },
  opt_countdown: {
    title: ['The OPT clock', '工作许可倒计时'],
    body: ['You filed for OPT on the first possible day. Your spreadsheet now tracks work authorization, days without a job, and which employers will sponsor you for the visa lottery.',
      '你第一天就申请了毕业后的工作许可（OPT）。求职表多了三列。哪天到期，还能失业几天，哪家公司肯办签证。'],
    labels: {
      bigco: ['Focus on employers that sponsor visas', '优先投常给员工办签证的公司'],
      sprint: ['Take the best job and risk the visa lottery', '选最好的工作，承担抽签风险'],
      postdoc: ['Apply for a backup postdoc', '先找个博后作备选'],
      home: ['Start looking for jobs back home', '开始看回国的工作'],
    },
  },
  removal_hearing: {
    title: ['Nine minutes in court', '九分钟的听证'],
    body: ['Ninety cases this afternoon. Yours takes nine minutes. Neither letter from campus is read aloud. Your lawyer says the outcome is still uncertain.',
      '一下午九十个案子。轮到你，九分钟。系里和导师的信都没被当庭宣读。律师说，结果仍很难预料。'],
    labels: {
      fight: ['Fight the ruling in court', '留下，继续请律师抗辩'],
      depart: ['Choose voluntary departure', '选择自愿离境'],
    },
  },
  perpetual: {
    title: ['The badge still works', '门禁卡还能刷'],
    body: ['The year-seven form takes two signatures. A new student asks if you work here. You’ve outlasted the coffee machine and two of your three examiners.',
      '第七年的表格只差两个签名。新生问你是不是教职工。你在这栋楼里待的时间，确实比咖啡机和三位委员中的两位都长。'],
    labels: {
      stay: ['Sign up for another year', '签延期表，接着读博'],
      go: ['Turn in my badge and leave the program', '交还门禁卡，退学'],
    },
  },
  candidacy_hangover: {
    title: ['The registrar has news', '系统终于更新了'],
    body: ['The registrar emails you about a change in student status. You log in, authenticate twice and download a PDF certifying that you’re a student.',
      '教务处发来邮件，说学籍信息已更新。你特意登录看了一眼。“学生状态”一栏，还是“在读”。'],
    alternate: ['A new PDF appears in your file. Your mother asks if it means you’re nearly done. It’s a form for the next exam.',
      '档案里多了张盖章的表。妈妈问是不是快毕业了。你放大标题念给她听，又得解释还剩几场考试。'],
    labels: {
      celebrate: ['Take the lab out to dinner', '请同门吃顿好的'],
      plan: ['Plan years three to five', '排一排后三年的日程'],
      nothing: ['Go back to my research', '不庆祝，回去接着写'],
    },
    after: {
      celebrate: ['Dinner for six. By dessert nobody’s talking about work. You order a second dessert to see how long this lasts.', '六个人一桌。吃到甜点，终于没人聊科研了。你又要了一份。'],
      plan: ['You map out the next three years in pencil. The eraser gets its own line in the budget.', '你用铅笔排好了三年。橡皮没丢。'],
      nothing: ['One job finally made it past 1%. You check which one.', '进度条往前挪了一点。你去看这是哪个任务。'],
    },
  },
  life_ongoing_wedding_unaffordable: {
    title: ['Plus one?', '携伴出席？'],
    body: ['Your college roommate is getting married. The hotel discount expires Friday. You add up airfare, a suit and two nights in Ohio. $840.',
      '本科室友要结婚了。酒店团购价周五截止。你算了下，机票、西装、在俄亥俄住两晚。840 美元。'],
    alternate: ['Your college roommate’s wedding invitation has been on the fridge for months. Today the magnet gives out. It’s the last day to RSVP.',
      '本科室友的喜帖在冰箱上贴了几个月。今天冰箱贴突然掉了。巧了，今天是回执的最后一天。'],
    labels: {
      go: ['Book my flight to the wedding', '订机票去参加婚礼'],
      letter: ['Send a gift and a letter', '寄份礼物，再写封信'],
      video: ['Send a video toast', '录一段祝词'],
    },
    after: {
      go: ['The photographer asks for family only. Your old roommate grabs your sleeve.', '摄影师说，接下来只拍家人。室友一把拽住了你的袖子。'],
      letter: ['They send a photo from the kitchen. Your letter’s on the fridge.', '对方从厨房拍来一张照片。冰箱上贴着你的信。'],
      video: ['In the wedding photos you’re twelve feet tall, mid-blink, behind the happy couple.', '婚礼照片上，新人身后的大屏里，你闭着眼，足有三米高。'],
    },
  },
  mid_their_idea: {
    title: ['“I had a thought.”', '“我刚想到个事。”'],
    body: ['At lab meeting, {advisor} sketches a new direction. You know what goes in the empty box. You drew this diagram in November.',
      '组会上，{advisor}在白板上画了个新方向。你知道空框里该填什么。去年十一月，你画过这张图。'],
    labels: {
      claim: ['“Is that the sketch I sent in November?”', '当场提醒导师，十一月我提过'],
      let: ['Volunteer to lead the project', '先接下项目，暂时不提是谁的主意'],
      write: ['Resurface my November email', '回复十一月的旧邮件，提醒导师'],
    },
  },
  firstyear_lab_cohort_panic: {
    title: ['Everyone’s behind', '大家都说自己落后了'],
    body: ['At 1 a.m. someone posts a fellowship link in the cohort chat. Eleven days left. “I’m so behind.” Three people reply “same.” You check who’s read it without replying.',
      '凌晨一点，同届群里有人发了个奖学金申请链接，还剩十一天截止。“完了，我还没动。”底下连着三个“我也”。你点开已读名单，看谁没说话。'],
    alternate: ['“Apparently someone has to get a paper out by December.” By Sunday three people have changed their plans. Nobody can remember whose advisor said it.',
      '“听说有个组十二月就得交一篇论文。”到了周日，三个人重排了进度。没一个记得这是哪位导师说的。'],
    labels: {
      study: ['Organize a Sunday work session in 2A', '约同届周日碰头，一起理进度'],
      mute: ['Mute the chat for a week', '群消息免打扰一周'],
      match: ['Match the fastest student in my cohort', '照着同届最快的那个人赶进度'],
    },
    after: {
      study: ['Six coffees, six laptops. Someone finally asks, “Wait. Who are we behind?”', '六杯咖啡摆好。有人问，“等会儿，咱们到底比谁慢啊？”'],
      mute: ['You sleep well. On Friday someone asks why you missed lunch.', '这几天睡得挺好。周五有人问你怎么没来聚餐。'],
      match: ['You catch up by working through dinner. You check the chat again before bed.', '晚饭没顾上吃，算是赶上了。睡前你又看了一眼群。'],
    },
  },
  gym: {
    title: ['Seven in the morning', '早上七点'],
    body: ['The campus gym is free. You’ve walked past it 61 times. A labmate invites you to the 7 a.m. running group. Last time you saw 7 a.m., you were heading home.',
      '学校健身房免费。你已经路过六十一次了。同门约你早上七点一起跑步。上次这个点出门，你正准备从实验室回家。'],
    labels: {
      run: ['Set a weekly alarm and go running', '设个每周闹钟，跟大家跑步'],
      no: ['Skip it. Count the walk to the printer.', '不跑了，去打印机那趟算运动'],
    },
    after: {
      run: ['On the way back you slow to a walk. Your labmate slows down too. “Same time next week?”', '回程你跑不动了，改成走。同门也慢了下来。“下周还这个点？”'],
      no: ['You print the appendix separately. Two trips.', '你把附录单独打了一份。这样能走两趟。'],
    },
  },
  reorg: {
    title: ['The department has moved', '院系调整'],
    body: ['The new School of Computational Sciences and Data Futures needs proof of enrollment. They’ve retired the old form. To get the new form, fill out this form.',
      '新成立的计算科学与数据未来学院要你确认学籍。原来的表格下架了，原处挂着一张《表格申领表》。'],
    alternate: ['{advisor} has moved offices. The department has moved buildings. You’re holding a form that still sends you to room 302 of the old building.',
      '{advisor}换了办公室，系里也搬了楼。你手里的表格还让你去老楼 302 盖章。'],
    labels: {
      navigate: ['Track down the new office in person', '跑一趟新楼，找人确认学籍'],
      ignore: ['Ignore the request until the system updates', '先放一放，等系统更新'],
    },
    after: {
      navigate: ['The fifth person you ask fixes it in two minutes. You save their extension under “Actual Registrar.”', '问到第五个人，事情两分钟就办完了。你把这个分机号存进了手机。'],
      ignore: ['You leave the tab open. The little red dot stays there.', '那个网页一直开着。右上角的小红点也一直在。'],
    },
  },
  firstyear_life_empty_apartment: {
    title: ['Four hundred square feet, unfurnished', '四百平方英尺，不带家具'],
    body: ['Your lease started on the 15th. The mattress comes on the 28th. Your suitcase makes a decent nightstand. The parking lot light shines straight into your eyes.',
      '十五号起租，二十八号才送床垫。行李箱倒是挺适合当床头柜。躺下才发现，停车场的灯正好照在眼睛上。'],
    alternate: ['Nine nights on the floor, under the glow of the parking lot lights. When people ask, you say it’s fine. For the first four nights it was.',
      '借着停车场的灯光，你在地板上睡了九晚。别人问起来，你都说还行。头四晚确实还行。'],
    labels: {
      curtains: ['Buy curtains, a lamp and one plate', '买窗帘、一盏台灯和一个盘子'],
      wait: ['Wait for the mattress. Sleep on the floor.', '再打几天地铺，等送货'],
      lab: ['Stay at the lab until bedtime', '在实验室多干会儿，回家只管睡觉'],
    },
    after: {
      curtains: ['You switch off the lamp. The room actually gets dark.', '你拉上窗帘，头一回能分清几点天亮。'],
      wait: ['The delivery window is 8 a.m. to 8 p.m. By six you’re already up.', '预计早八点到晚八点送达。早上六点你就睡不着了。'],
      lab: ['You get a lot done. Back home you fall asleep with your badge still on.', '手上的活儿赶出来不少。回家睡着时，工牌还挂在脖子上。'],
    },
  },
  coursework_midnight_pset: {
    title: ['Problem set 3, question 5', '第三次作业，第五题'],
    body: ['It’s 1:40 a.m. You spent twenty minutes on the first nine points. Four hours into the last eight, you’re still on the same line of the proof.',
      '凌晨一点四十。前面九分的题花了二十分钟，最后这八分做了四个小时，证明还卡在同一行。'],
    alternate: ['It’s 11:41 p.m. You have eighteen minutes to prove one small lemma for the last eight points. You’ve written “clearly” twice and crossed it out twice.',
      '晚上十一点四十一，离截止还有十八分钟。最后八分差一条小引理。“显然”写了两次，又划掉两次。'],
    labels: {
      finish: ['Stay up and finish the proof', '再熬一会儿，把证明补上'],
      partial: ['Give up the eight points and get some sleep', '交现成的，八分不要了，睡觉'],
      forum: ['Ask the class forum about the missing step', '把卡住的那一步发到课程论坛'],
    },
    after: {
      finish: ['The missing step takes two lines. You set an alarm. Your phone asks if you meant tomorrow.', '补上的那一步只占两行。你抄完，设了个几小时后的闹钟。'],
      partial: ['“Submission received.” You shut the laptop before you can change your mind.', '“作业已收到。”趁自己还没后悔，你把电脑合上了。'],
      forum: ['By morning someone has drawn a diagram. Underneath, seven versions of “Thanks, I was stuck there too.”', '早上有人回了一张图。底下七条“谢谢，我也卡这儿了”。'],
    },
  },
  midphd_scooped_industry: {
    title: ['Six authors and a press release', '六个作者，一篇新闻稿'],
    body: ['On Tuesday {company} posts the result you’ve been working toward. Six authors, a benchmark suite, even a nice illustration for the blog. Your run finishes Thursday.',
      '周二，{company} 发了你正想做的结果。六个作者，一整套测试，连博客配图都画好了。你的实验周四才跑完。'],
    alternate: ['{labmate} forwards a link. “Uh oh.” It’s your result at four times the scale. You read it twice looking for a mistake.',
      '{labmate} 转来一个链接。“坏了。”和你做的一样，规模大四倍。你仔细挑了两遍，没挑出错。'],
    labels: {
      narrow: ['Test something they missed', '补做他们没试过的实验'],
      followup: ['Cite them and pitch mine as a follow-up', '引用他们，把稿子改成后续工作'],
      study: ['Spend two days studying their paper', '花两天，连附录一起读完'],
    },
    after: {
      narrow: ['You find a case they missed. The title now has a very specific “when” in it.', '真有一组条件没人试过。你在标题里添了一句“在特定条件下”。'],
      followup: ['You delete “to the best of our knowledge, we are the first” and add a citation. That frees up a line and a half.', '删掉“首次”，补上一条引用。接下来的引言写得出奇地快。'],
      study: ['On page 37 you find the detail that’s been costing you entire weekends. You print that page.', '第三十七页有个细节，你为它搭进去好几个周末。你把那一页打了出来。'],
    },
  },
  firstyear_life_cooking_for_one: {
    title: ['Serves four', '四人份'],
    body: ['The recipes from home feed four. So does one bag of spinach. On Thursday you fish another soggy bag out of the fridge. That makes three since September.',
      '家里发来的菜谱都是四人份。菠菜也只卖大袋的。周四，你从冰箱抽屉里拎出一袋烂菠菜。九月以来第三袋。'],
    alternate: ['Tuesday’s seminar comes with pizza. You’ve started checking the room number before the speaker’s name.',
      '周二的讲座有披萨。你现在点开通知，先看教室在哪儿，再看谁来讲。'],
    labels: {
      sunday: ['Spend Sunday afternoon meal prepping', '周日花三小时，做出一周的饭'],
      seminar: ['Pick seminars by the free lunch', '跟着有免费午餐的讲座跑'],
      delivery: ['Order takeout and keep my evenings free', '晚饭叫外卖，给自己腾点时间'],
    },
    after: {
      sunday: ['You save $120. Five neat boxes go in the fridge. There goes another Sunday afternoon.', '饭钱省下 120 美元。五个饭盒码得整整齐齐，一个周日下午也用完了。'],
      seminar: ['You save $90. The next department puts “Lunch provided” in the subject line. The talk title is in the attachment.', '午饭省下 90 美元。隔壁系发来了下周菜单，报告题目在附件里。'],
      delivery: ['You finish dinner on the couch. It’s still light out.', '在沙发上慢慢吃完晚饭。外面天还亮着。'],
    },
  },
  firstyear_life_fifthyear_sale: {
    title: ['A fifth-year is selling everything', '博五师姐出闲置'],
    body: ['She defends in March and is leaving academia. Eleven things for sale, plus a free bookcase by the curb. Desk $40, chair $25. Twice she says it’s a good chair.',
      '师姐三月答辩，准备转行。群里挂了十一件闲置，另有一个书架在路边自取。桌子 40 美元，椅子 25。“椅子真的很好”写了两遍。'],
    alternate: ['Outside grad housing there’s a bookcase, free to take. A fifth-year is loading boxes into a car. She’s leaving research. “Forty for the desk, twenty-five for the chair.”',
      '学生公寓楼下摆着一个免费书架。博五师姐正往车里搬箱子。她说以后不做研究了。“桌子四十，椅子二十五。”'],
    labels: {
      buy: ['Buy the desk and chair', '买下桌子和椅子'],
      curb: ['Carry the free bookcase home', '把免费书架扛回去'],
      ask: ['Ask how she decided to leave research', '问问她怎么决定转行的'],
    },
    after: {
      buy: ['You sit down. It’s a really good chair.', '你坐了下去。椅子真的很好。'],
      curb: ['At the first corner you switch shoulders. At the second you start counting the blocks.', '拐第一个弯时，你换了个肩膀。第二个弯，开始数还剩几条街。'],
      ask: ['“One day I realized how much I was looking forward to selling this desk.” She tears off another strip of tape.', '“有一天我发现，我最盼着的事就是把这张桌子卖掉。”她又撕了截胶带。'],
    },
  },
  tenure_push: {
    title: ['Two papers by spring', '春天前投两篇'],
    body: ['“My tenure review is this year. Every paper counts. Workshops too.” {advisor} turns the calendar toward you. “Shall we put down two submissions by spring?”',
      '“我今年评终身教职。每篇都算，研讨会的也算。”{advisor}把日历转向你。“春天前投两篇，咱们就这么定了？”'],
    labels: {
      commit: ['Pick deadlines for two submissions', '答应交两篇，排好投稿日期'],
      one: ['Push for one stronger paper instead', '试着说服导师，集中写好一篇'],
    },
    after: {
      commit: ['“I knew I could count on you.” On your way back you work out how many weekends are left.', '“我就知道你没问题。”回去的路上，你开始算还剩几个周末。'],
    },
  },
  coursework_requirement_class: {
    title: ['The class you took for the credits', '凑学分选的那门课'],
    body: ['Five weeks into numerical methods, the professor writes a stability condition on the board. For the first time in this class, you open your lab notebook.',
      '为了凑够跨方向学分，你选了数值方法。第五周，老师写下一个稳定性条件。上这门课以来，你第一次翻开了实验记录。'],
    alternate: ['On slide 26 of a course you picked for the credits, you spot a way around a problem that’s held up your research for weeks.',
      '为了学分才选的课，讲到第二十六页。你突然想到，困了你好几周的那个问题，或许能换个做法。'],
    labels: {
      lean: ['Take the problem to office hours', '去找老师答疑，把这一步弄懂'],
      take: ['Try the formula and get back to work', '只记下公式，回去试试'],
      committee: ['Ask if they’d serve on my committee', '邀请老师当我的学位委员'],
    },
    after: {
      lean: ['The professor stays an extra half hour. Back at the lab, {advisor} asks where you’ve been.', '老师多讲了半小时。回到实验室，{advisor}问你去哪儿了。'],
      take: ['It works. You leave a comment in the code. “Do not touch until I understand this.”', '跑通了。你在代码里留了条注释，问自己为什么。'],
      committee: ['“Come see me when you’ve settled on a topic.” You put a star on the email.', '“等你定了题再来找我聊聊。”你给这封回信标了颗星。'],
    },
  },
  labmate_side: {
    body: ['{labmate} sends you a dataset. “Give it two weekends and we can send this to a workshop. No need to ask.” The download has three days left.',
      '{labmate} 发来一个数据集。“咱俩周末抽空弄弄，投个研讨会呗。不用问导师。”下载还要三天。'],
    labels: {
      yes: ['Start a workshop paper with my labmate', '和同门另开一个小项目'],
      no: ['Stick to my own project', '先顾好手上这个项目'],
    },
    after: {
      yes: ['{labmate} creates a folder called “two_weekends.” You add a README with today’s date, for the record.', '{labmateFirst} 建了个共享文件夹，叫 two_weekends。你往里放了个 README。'],
      no: ['“Fair enough.” {labmate} asks if you still want the dataset.', '“行。”过了一会儿，{labmate} 又问你数据还要不要。'],
    },
  },
  meet_pivot: {
    body: ['Over lunch {advisor} sketches the next six months on a napkin. You turn it around to read it. Somewhere between the two arrows, your research topic has changed.',
      '吃午饭时，{advisor}在餐巾纸上画了接下来的半年。你把纸转过来看了看。两根箭头一连，课题换了。'],
    alternate: ['“Forget what I said last time.” {advisor} reaches for a napkin. You still have the last one.',
      '“上回说的先忘了。”{advisor}又抽了张餐巾纸。上一张还夹在你本子里。'],
    labels: {
      follow: ['Shelve my draft and try the new idea', '搁下手头的稿子，换方向'],
      hold: ['Make the case for my original project', '争取按原计划做下去'],
    },
    after: {
      follow: ['The napkin goes up on the wall. Weeks of work go into a folder called “old.”', '餐巾纸贴上了墙。几周的工作收进了“旧版”文件夹。'],
    },
  },
  money_trouble: {
    body: ['The bursar has put your balance in bold. Under “Resources” there’s a hardship fund and a link to a budgeting worksheet.',
      '财务处把欠款金额加粗了。下方的“可用资源”里，有困难补助，还有一张教你记账的表。'],
    alternate: ['The bursar suggests four ways to settle your overdue balance. The first is “Pay in full.”',
      '财务处列了四种解决欠款的办法。第一条，“一次性付清”。'],
    labels: {
      hardship: ['Apply for $400/month and interest relief', '申请每月 400 美元补助，外加免息'],
      lean: ['Cut the food budget again', '再砍一轮伙食费'],
      family: ['Ask family for $2,500', '开口向家里要 2,500 美元'],
      ignore: ['Ignore the overdue bill', '先不处理欠款'],
    },
    after: {
      lean: ['Next month’s budget balances better on paper. You’re already hungry.', '下个月的账好看些了。你现在就有点饿。'],
      family: ['The $2,500 arrives before you hang up. You spend the rest of the call saying you’re fine.', '电话还没挂，2,500 美元就到了。后半通电话，你一直在说“我挺好的”。'],
      ignore: ['You know the balance by heart now. You can read it with the drawer shut.', '你已经背下了欠款金额。抽屉关着也看得见。'],
    },
  },
  cage_relief_unexplained: {
    title: ['What got into my advisor?', '周二出了什么好事'],
    body: ['On Tuesday {advisor} shows up twenty minutes early. “How was your week?” You open your slides. “No, I mean you. How are you?” You close your slides.',
      '周二，{advisor}提前二十分钟到了。“这周怎么样？”你打开幻灯片。“我是问你。你最近怎么样？”'],
    alternate: ['On Tuesday {advisor} buys lunch for the lab. “What’s the occasion?” asks {labmate}. “Oh, nothing.” There’s enough food for everyone to have seconds.',
      '周二，{advisor}请全组吃饭。{labmate} 问庆祝什么。“没什么。”每个人都够再添一份。'],
    labels: {
      ask_now: ['Follow up on my six-week-old request', '趁导师心情好，催六周前那封邮件'],
      ask_what: ['Ask what happened on Tuesday', '直接问导师今天有什么喜事'],
      note_date: ['Make a note of this in case it happens again', '不多问，享受这一天'],
    },
    after: {
      ask_now: ['{advisor} searches your name in the inbox. “Six weeks? I’m sorry.” You get a reply before you leave.', '{advisor}在邮箱里搜了你的名字。“六周了？对不起啊。”你还没出门，回信就到了。'],
      ask_what: ['“Nothing important.” The smile lasts all the way back to the office.', '“没什么大事。”回办公室的一路上，笑意都没散。'],
      note_date: ['You put a star next to Tuesday. You leave room for a second data point.', '你给周二画了颗星。那一页没记别的。'],
    },
  },
  firstyear_life_first_winter: {
    title: ['The first real winter', '第一次在这里过冬'],
    body: ['Between engineering and the parking garage, the wind finds every seam in your coat. A labmate takes one look. “Is that your fall jacket?”',
      '从工程楼走到停车场，风直往袖口里钻。同门看了你一眼。“你还穿这件啊？”'],
    alternate: ['By the library your fingers won’t bend. “You get used to it,” says someone wearing what looks like a queen-size comforter.',
      '走到图书馆，手指已经弯不动了。旁边有人把羽绒服拉到鼻尖，说“习惯就好”。'],
    labels: {
      coat: ['Buy a winter coat', '买件能过冬的大衣'],
      layers: ['Layer up with what I own', '再套一层保暖衣'],
      indoors: ['Make fewer trips outside', '攒够几件事再出一趟门'],
    },
    after: {
      coat: ['For the first time in weeks you take the long way to the lab, past the trees.', '去实验室时，你绕了点路。好久没走过有树的那一边了。'],
      layers: ['You can feel your fingers now. Mostly, they hurt.', '手指恢复知觉了。主要是疼。'],
      indoors: ['You stay warm. Your friends start saving you a seat less often.', '屋里倒是暖和。朋友吃饭时，渐渐不再给你占座了。'],
    },
  },
  cage_panel_other_side: {
    title: ['How the grant panel voted', '评审散会后'],
    body: ['{advisor} spent three days reviewing 41 grant proposals. “Four got funded.” You start to ask which ones. “Four,” they say again.',
      '{advisor}花了三天评完 41 份基金申请。“中了四份。”你刚想问是哪几份。“四份。”导师又说了一遍。'],
    alternate: ['“I was on the grant panel.” {advisor} folds a paper cup flat. “There were people in that pile I’ve known for twenty years.”',
      '“这轮基金我是评委。”{advisor}把纸杯捏扁了。“那一摞里，有些人我认识了二十年。”'],
    labels: {
      ask_room: ['Ask how they chose the winners', '问最后是怎么选的'],
      ask_teach: ['Study the panel’s score sheet', '请导师教我看评分表'],
      notice: ['Check how late my PI was up reviewing', '查查评审那几天导师几点回的信'],
    },
    after: {
      ask_room: ['“We ran out of money before we ran out of good proposals.” You write it down and wish you hadn’t asked.', '“钱分完了，好本子还剩一摞。”你记下这句话，又有点后悔问了。'],
      ask_teach: ['You take the scoring sheet home and rewrite the first paragraph of your own proposal.', '你带着评分表回了家，当晚就把自己那份申请的开头重写了。'],
      notice: ['Three nights in a row, around 3 a.m. You stop taking the short replies personally.', '连着三个晚上，都是凌晨三点左右。回信只有几个字，看来也不全是你的问题。'],
    },
  },
  potluck: {
    body: ['{labmate} sends the lab potluck signup sheet. Under “What I’m bringing,” somebody has put “this spreadsheet.”',
      '{labmate} 发来组里聚餐的接龙表。“带什么菜”那一栏，有人填了“这张表”。'],
    alternate: ['Eight people have signed up to bring rice to the lab potluck. A postdoc quietly edits their entry to “rice cooker.”',
      '组里聚餐，接龙里已经有八个人说带米饭了。博后默默把自己那一栏改成了“电饭锅”。'],
    labels: {
      cook: ['Cook enough for the lab', '下厨做一道拿手菜'],
      chips: ['Bring a bag of chips', '带一袋薯片'],
      skip: ['Skip the potluck to finish my plot', '留在工位上赶进度'],
    },
    after: {
      cook: ['Your dish comes home empty. Three people ask for the recipe, one in the group chat and two in private.', '你端着空盘子回家。三个人来要菜谱，一个在群里，两个私聊。'],
      chips: ['You get the bag back empty. You’ve also learned which faculty members are no longer on speaking terms.', '薯片传了一圈。传回你手里的时候，你已经听懂他们在笑什么了。'],
      skip: ['You finish another plot. In the group photo, your chair is holding coats.', '你又画完一张图。聚餐合照里，你的椅子上堆满了外套。'],
    },
  },
  labmate_needs_help: {
    title: ['{labmateFirst} needs a hand', '{labmateFirst} 说有个小忙'],
    body: ['“Could you check one proof tonight?” {labmate} sends fourteen pages. The last line says “obvious.”',
      '“今晚能帮我看个证明吗？”{labmate} 发来十四页。最后一行写着“显然”。'],
    alternate: ['{labmate} has run out of GPU hours. “Any chance I could run one baseline on yours tonight?” Your own job is next in the queue.',
      '{labmate} 的 GPU 额度用完了。“今晚能借你的跑个基线吗？”队列里，下一个就轮到你了。'],
    labels: {
      help: ['Help my labmate now. My work can wait.', '今晚先帮同门'],
      later: ['Offer to help tomorrow morning', '约明早一起看'],
      no: ['Say no. I’m swamped too.', '说我也忙不过来了'],
    },
    after: {
      help: ['“I owe you one,” writes {labmate}. You reopen your own work where you left it hours ago.', '“欠你一次。”{labmate} 发来消息。你的工作还停在几小时前。'],
      later: ['“How’s eight?” asks {labmate}. You set the alarm a little earlier.', '“那明早八点？”{labmate} 问。你把闹钟往前拨了一点。'],
      no: ['“No worries.” A minute later the same question appears in the lab chat.', '“没事没事。”一分钟后，组群里出现了同一个问题。'],
    },
  },

  cage_not_really_asked: {
    title: ['“Would you be willing to…”', '礼貌性的问号'],
    body: ['“Can you cover the demo booth on Sunday?” {advisor} attaches the schedule. Your name is in the Sunday column. The file is dated Friday.',
      '“周日能帮忙看展台吗？”{advisor}附了排班表。周日那栏已经填了你的名字。文件是周五改的。'],
    alternate: ['“Only if you’re free.” Two people have turned down Sunday’s shift. In the email {advisor} forwards, “all day” has become “pop by.”',
      '“有空再来。”周日的班已经有两个人推掉了。{advisor}转来的邮件里，“值班一天”改成了“顺路来一趟”。'],
    labels: {
      yes: ['Take the Sunday shift', '周日我来值班'],
      no: ['Tell my PI I can’t work Sunday', '“周日我来不了。”'],
      who_asked: ['Ask who signed us up for Sunday', '追问谁把我填进了排班表'],
    },
    after: {
      yes: ['{advisor} replies “Lifesaver.” No changes to the schedule.', '{advisor}回了句“帮大忙了”。排班表一个字也不用改。'],
      no: ['Your name comes off the schedule. The smiley face comes off the emails from {advisor}.', '新版排班表发来了，你的周日空出来了。{advisor}的邮件里也少了个笑脸。'],
      who_asked: ['Three forwards up, the dean asks for “a volunteer.” You find out who volunteered you. You still work Sunday.', '往上翻了三层转发，院长要“一名志愿者”。周日，你戴上了那块胸牌。'],
    },
  },
  peer_struggle: {
    title: ['On the walk home', '一起回去的路上'],
    body: ['{peer} failed the qualifying exam. {peerLab} hasn’t replied since. On the way out, your friend asks, almost in passing, “How are you holding up?”',
      '{peer} 资格考没过，{peerLab}一直没回信。你俩一路都没说话。快到门口时，朋友才问你，“你平时都怎么熬过来的？”'],
    labels: {
      listen: ['Stay and listen to my friend', '今晚留下，听听发生了什么'],
      advice: ['Send the campus counseling link', '发去学校心理咨询的链接'],
      busy: ['Admit I’m barely coping too', '坦白我也快顾不上自己了'],
    },
    after: {
      listen: ['The café closes. You and {peer} sit on the steps until the lights go out.', '咖啡馆打烊了。你和 {peer} 坐在门口的台阶上，一直聊到熄灯。'],
      advice: ['“Thanks, I’ll save it.” You bookmark the same page.', '“谢了，我存一下。”你也把那页加进了收藏夹。'],
      busy: ['“Right. Of course.” You both check your phones for most of the walk home.', '“嗯，明白。”剩下那段路，你们都在看手机。'],
    },
  },
  the_decision: {
    body: ['Someone you trust asks, “Do you still want this?” You hear yourself say, “Well, I’ve already put in all these years…” They wait. You try again.',
      '家里人问你：“你还想读下去吗？”你说：“可是，我都已经读了这么多年……”电话那头等了半天。你明白了，人家问的是以后。'],
    alternate: ['Two in the morning. The cluster job fails again. You ask an empty room, “Do I still want this PhD?”',
      '凌晨两点，实验又跑崩了。你问了句：“我还想读下去吗？”实验室就你一个人，没法指望别人先答。'],
    labels: {
      stay: ['Stay in the program. Take tonight off.', '想读下去。今晚先歇一歇'],
      walk: ['Quit the PhD and make a fresh start', '主动退学，另找出路'],
      health: ['Leave the program for my health', '为了身体，退出博士项目'],
      money: ['Quit and take the job', '退学去上班，别再借钱读书'],
    },
    after: {
      stay: ['“I still want to do this.” You say it again. It’s been a while since you heard yourself say it.', '“我想读。”你又说了一遍。好久没听见自己这么说了。'],
      walk: ['You send a four-sentence resignation before you can change “leaving” to “taking a break.”', '退学邮件写了四句。趁自己还没把最后一句改委婉，按下发送。'],
      health: ['You take medical leave. When it’s time to re-enroll, you let the deadline pass.', '你先办了休学。收到复学通知时，决定不回去了。'],
      money: ['You take the job. The first payday goes on the calendar where the next deadline used to be.', '你接下了工作。日历上原来标着截稿日的位置，换成了第一次发薪。'],
    },
  },
  peer_leave: {
    title: ['Thursday’s farewell', '周四的送别会'],
    body: ['{peer} has a job at {company} and is leaving with a master’s. You can see the grin even in the tiny photo on Thursday’s party invitation.',
      '{peer} 要拿硕士离校，去 {company} 上班。周四送别会的请柬上，头像缩得再小，也看得出在笑。'],
    labels: {
      party: ['Go and say I’ll miss them', '去送行，说句舍不得'],
      envy: ['Go and ask about the salary', '也去，悄悄打听薪水'],
      skip: ['Stay behind to work', '留在实验室赶进度'],
    },
    after: {
      party: ['{peer} gives you a new email address. You write from yours before you leave the party.', '{peer} 把新邮箱给了你。散场前，你就发去了第一封信。'],
      envy: ['You divide the salary by twelve on the walk home. Then you check whether your calculator added a zero.', '回去的路上，你把年薪除以十二，又数了一遍有几个零。'],
      skip: ['The draft grows by a paragraph. You watch the toast in a six-second clip.', '初稿多了一段。你在一段六秒的视频里看完了大家举杯。'],
    },
  },
  meet_deadline: {
    body: ['“We’re submitting to {venue}.” {advisor} shares the deadline page. Your draft is {draft}% complete.',
      '“这篇投 {venue}。”{advisor}共享了截稿倒计时。你的初稿写到了 {draft}%。'],
    alternate: ['{advisor} opens the call for papers at {venue}. “This is exactly our paper.” You scroll down to the dates.',
      '{advisor}打开 {venue} 的征稿页。“简直是给我们这篇量身定做的。”你往下翻到了日期。'],
    labels: {
      sprint: ['Commit to this submission deadline', '答应赶这轮截稿'],
      next: ['Ask to wait for the next deadline', '争取推到下一轮'],
      workshop: ['Propose a shorter workshop paper', '提议先投一篇研讨会短文'],
    },
    after: {
      sprint: ['{advisor} looks relieved. You move the rest of the week to a to-do list called “After.”', '{advisor}松了口气。你把这周的其他事都挪到了“投完再说”清单。'],
      workshop: ['You sketch a shorter paper. {advisor} underlines the word “first.”', '你列出短文提纲。{advisor}在“先投个研讨会”的“先”字下画了道线。'],
    },
  },
  funding: {
    body: ['The grant came up short. The department can keep you at the same pay if you teach a section three mornings a week.',
      '课题组经费差了一截。系里愿意把助研岗换成助教岗。工资照旧，每周三个上午要去上课。'],
    labels: {
      teach: ['Take the teaching assignment', '转做助教，保住工资'],
      bridge: ['Ask my advisor to find bridge funding', '请导师帮忙找过渡经费'],
    },
    after: {
      teach: ['You find a mistake in the first answer key. A student has already posted about it.', '第一份参考答案就有错。你点开课程论坛，已经有学生问了。'],
    },
  },
  cage_dean_ratio: {
    body: ['On the dean’s slide, {school} ranks eleventh in students per faculty member. {advisor} closes the file. “We’re taking two more in the fall.”',
      '院长放了一张生师比排名表，{school} 排第十一。{advisor}关掉文件。“秋天再招两个。”'],
    alternate: ['“Two more students this fall,” says {advisor}. Every desk is taken. So is every Thursday afternoon on the lab calendar.',
      '“秋天再招两个。”{advisor}说。组里每张桌子都坐满了。日历上每个周四下午也排满了。'],
    labels: {
      mentor: ['Offer to mentor one of them', '主动带一个新生'],
      ask_money: ['Ask who’ll pay for two more desks', '问添两张桌子的钱从哪儿来'],
      arithmetic: ['Recalculate the student-to-faculty ratio', '算算多招两人后每位老师要带几个学生'],
    },
    after: {
      mentor: ['You book a weekly check-in. The calendar asks if you want to move “Writing time” just this once or every week.', '你约好每周见一次。日历问，“写论文”只改这一次，还是以后每周都改？'],
      ask_money: ['{advisor} shows you the budget. The answer starts with “If we get the grant.”', '{advisor}把预算表给你看。回答的头一句是“如果基金能中”。'],
      arithmetic: ['You get the same number as the dean. You still need two desks.', '你算出了和院长一样的数字。还是差两张桌子。'],
    },
  },
  cage_tenure_denied_corridor: {
    title: ['Two doors down', '隔壁的门牌'],
    body: ['The professor two doors down was denied tenure. The department wishes them well in their “next pursuit.” {advisor} now answers emails in four words.',
      '走廊那头的老师没评上长聘。系里发了封邮件，祝人家“前程似锦”。这周，{advisor}的回信都很短。'],
    alternate: ['The nameplate two doors down comes off after the tenure vote. {advisor} looks straight ahead on the way to the printer. So do you.',
      '长聘结果出来了，走廊那头的门牌也摘了。去打印机的路上，{advisor}没往那间办公室看。你也没有。'],
    labels: {
      ask: ['Ask my advisor what happened', '直接问导师发生了什么'],
      quiet: ['Skip the questions. Send my figures early.', '不多问，提前交图'],
      count: ['Count the years from hire to tenure vote', '算算这位老师为长聘熬了几年'],
    },
    after: {
      ask: ['{advisor} closes the door. “We had lunch on Friday. Neither of us knew yet.”', '{advisor}起身把门关上了。“周五还一块儿吃饭呢。那时候谁也不知道。”'],
      quiet: ['Your figures are two days early. A fifth word appears in the reply. “Thanks.”', '图提前两天发了过去。回信比平常多了两个字。“谢谢。”'],
      count: ['You draw a line from the hire date to the decision. Underneath, you start a second line from the year you arrived.', '纸上画了条线，从入职画到今年。下面又起了一行，从你入学那年开始。'],
    },
  },
  fund_progress_report: {
    body: ['The grant report is due on the 15th. {advisor} wants three paragraphs on Aim 2 by Thursday. Last year’s “broader impacts” need a new verb.',
      '基金年报 15 号截止。{advisor}要你周四前写三段“研究目标二”。去年那段“社会影响”，得换个动词。'],
    alternate: ['The annual grant report counts you once under “Personnel” and again under “Students Trained.” {advisor} still needs three paragraphs on Aim 2.',
      '基金年报里，“受资助人员”算了你一次，“培养学生”又算了一次。{advisor}还缺三段“研究目标二”。'],
    labels: {
      write: ['Spend the week on the grant report', '停写论文一周，专心写年报'],
      named: ['Write the report and ask for credit', '写，但要求在贡献人一栏署名'],
      recycle: ['Reuse last year’s report with new dates', '沿用去年那版，改个日期'],
    },
    after: {
      write: ['{advisor} forwards your three paragraphs unchanged. Your own draft is unchanged too.', '{advisor}把三段话原封不动转交了。你自己的初稿也原封不动。'],
      named: ['You lose a week of writing and gain a line on your CV, this time under your own name.', '论文停了一周，履历多了一行。这回写的是你自己的名字。'],
      recycle: ['You get the evening back. In the morning, a comment appears next to last year’s paper. “Still forthcoming?”', '晚上省下来了。早上收到一条批注。“还在‘即将发表’？”'],
    },
  },
  fund_panel_summary: {
    title: ['6:40 a.m.', '早上六点四十'],
    body: ['{advisor} forwards the grant reviews. “Just the right scope.” “Too narrow.” The third reviewer loves a study you didn’t propose.',
      '{advisor}转来基金评审意见。一位说“范围恰当”，一位嫌窄。第三位很喜欢你们压根没打算做的那个实验。'],
    alternate: ['Eleven weeks on a grant. Four sentences back. By nine, {advisor} is at your door. “Any idea what they meant by the second one?”',
      '基金申请写了十一周，评审意见四句话。九点不到，{advisor}就站在门口了。“第二句，你看懂了没？”'],
    labels: {
      read: ['Spend the afternoon decoding the reviews', '花一下午弄懂评委要改什么'],
      salvage: ['Reuse the literature review in my paper', '把申请书里的文献综述用到论文里'],
      close: ['Close the reviews and go back to my draft', '关掉网页，接着干活'],
    },
    after: {
      read: ['By four you can quote all three reviewers. You think you know which paragraph to fix.', '四点，三位评委的话都快背下来了。大概知道该改哪一段了。'],
      salvage: ['Two days later you catch the last “if funded” in Section 2 of your paper.', '改了两天，在论文第二节里又抓到一个“本项目拟”。'],
      close: ['When you switch back to your draft, the cursor is still in the middle of a sentence.', '切回论文，光标还停在半句话中间。'],
    },
  },
  cage_lineage: {
    title: ['An old lab rule', '原来是同门'],
    body: ['“No draft, no meeting.” You hear it every Tuesday. So does {peer}, two buildings over. Your advisors learned it from the same person.',
      '“没初稿就别来见我。”你每周二都听一遍。隔壁楼的 {peer} 也一样。一问，你俩的导师当年是同门。'],
    alternate: ['“Bring me a draft I can…” “Disagree with,” says {peer}. Your advisors were labmates. Apparently that line goes back a generation.',
      '“先给我一版，我才好……” “改。”{peer} 接得太快了。你俩导师的导师，原来是同一个人。'],
    labels: {
      compare: ['Compare our advisors’ rules over coffee', '和朋友对对两位导师的口头禅'],
      ask: ['Ask my advisor who said it first', '问导师这话跟谁学的'],
      decide: ['Pick a rule I won’t pass on to my students', '想想以后带学生时，哪些话我绝不说'],
    },
    after: {
      compare: ['You and {peer} count eleven identical lines before the coffee gets cold.', '咖啡还没凉，你和 {peer} 已经对上了十一条。'],
      ask: ['“Oh, my advisor.” {advisor} smiles. “I used to hate it.”', '“我导师啊。”{advisor}笑了。“我当年最烦这句话。”'],
      decide: ['“Send whatever you have.” You try it out loud, just to hear how it sounds.', '“写了多少就发多少吧。”你小声说了一遍，听听什么感觉。'],
    },
  },
  fund_renewal_declined: {
    title: ['Grant not renewed', '经费没续上'],
    body: ['After eleven days, {advisor} writes, “We have options.” Two summer TA jobs. Three of you. You’d like a definition of “we.”',
      '等了十一天，{advisor}终于回信了。“有几个办法。”暑期助教岗两个，等着发工资的学生三个。'],
    alternate: ['Two out of three reviewers wanted to renew the grant. It ends in August. Three of you need summer pay. There are two TA jobs.',
      '三位评委有两位建议续资助。经费还是到八月为止。你们三个人，暑期助教岗只批了两个。'],
    labels: {
      ta: ['Teach this summer · +$4,800', '暑假当助教，挣 $4,800'],
      unfunded: ['Work on my paper without pay', '自掏生活费，留校写论文'],
      ask: ['Ask my PI to find summer pay', '追问导师，钱到底去哪儿了'],
    },
    after: {
      ta: ['Rent is covered. You spend the summer writing “Show your work” in the margins.', '房租有着落了。这个夏天写得最多的一句话是“请补全解题过程”。'],
      unfunded: ['You spend the day on your paper. That night you check your balance twice.', '白天盯着论文。晚上打开银行 App，把余额看了两遍。'],
      ask: ['“I thought we’d discussed this.” {advisor} forwards a spreadsheet you’ve never seen.', '“这事儿不是讲过吗？”{advisor}转来一张你从没见过的预算表。'],
    },
  },
  fund_single_pi_award: {
    title: ['$480,000 over three years', '三年，48 万美元'],
    body: ['“We got the grant,” says {advisor}. You know which part of “we” you are. Page six, Related Work. Four nights in October.',
      '“咱们的基金中了。”{advisor}说的是“咱们”。翻到第六页，十月熬的四个晚上都在“相关工作”那一节。'],
    alternate: ['The grant came through. In the budget you’re “Graduate Research Assistant, 12 months.” The public abstract lists one name.',
      '基金批了。内部预算表上那行“研究助理，12 个月”是你。公开的项目简介上只写了导师的名字。'],
    labels: {
      abstract: ['Ask to be listed on the grant', '请导师把我也写进项目简介'],
      next: ['Help write the next grant · 2 months', '答应帮导师写下份申请，花两个月'],
      relief: ['Celebrate without asking for more work', '不接新活，先庆祝'],
    },
    after: {
      abstract: ['You refresh the public page. Under “Project personnel,” there you are.', '刷新了一下网页。“项目成员”一栏里，有你了。'],
      next: ['Two months next fall are spoken for. {advisor} shares a folder called “New proposal.”', '明年秋天有两个月排满了。{advisor}发来一个共享文件夹，叫“新申请”。'],
      relief: ['You call home. The CV can wait until tomorrow.', '你还没打开简历，先给家里打了个电话。'],
    },
  },
  dismissal: {
    title: ['Notice of dismissal', '退学通知'],
    body: ['Four months are up. The director turns the letter over. “If your appeal fails, this is your last term.”',
      '四个月的整改期到了。研究生主任把桌上那封信翻过来。“申诉要是没通过，你就只能读到这学期末。”'],
    alternate: ['Your advisor is here too. The director points to a box. “You can appeal. If we say no, you have to leave.”',
      '导师也在。主任指着表格最下面那一栏。“可以申诉。没通过的话，就得办退学了。”'],
    labels: {
      appeal: ['Appeal for one more term', '申诉，再争取一学期'],
      accept: ['Accept dismissal and leave', '接受退学决定'],
      master: ['Leave with a master’s', '拿硕士学位离校'],
    },
    after: {
      accept: ['You sign beside “Received.” The director slides a copy across the table.', '你在“已收悉”旁边签了字。主任把其中一份递给你。'],
      master: ['The director pulls up your transcript and reaches for a different form.', '主任调出你的成绩单，换了张表。'],
    },
  },
  fund_resubmission: {
    title: ['Try again?', '再投一轮？'],
    body: ['The grant got turned down. Too safe for one reviewer, too risky for another. Eleven weeks to rewrite it. Your paper’s due then too.',
      '基金没中。一位评委嫌保守，另一位嫌冒险。离下一轮还有十一周，跟你论文同一天截止。'],
    alternate: ['“Our score went up.” {advisor} sounds pleased. Still no grant. Eleven weeks till the next deadline.',
      '“分数比上回高了。”听得出{advisor}是真高兴。基金没中，下一轮十一周后截止。'],
    labels: {
      again: ['Help rewrite the whole proposal', '和导师重写基金申请，暂停论文'],
      one_section: ['Offer to rewrite one section', '只负责重写其中一节'],
      sit_out: ['Skip the rewrite and finish my paper', '这轮不帮了，先写自己的论文'],
    },
    after: {
      again: ['The proposal gets a new outline. Your paper still opens to the same unfinished figure.', '申请书有了新提纲。再打开论文，还是那张没画完的图。'],
      one_section: ['You send your section on Friday. On Monday it comes back with a single “Thanks.”', '周五交了你负责的那一节。周一收到两个字，“谢谢”。'],
      sit_out: ['“Understood.” You get a few good pages done that week.', '“知道了。”这一周，你踏踏实实写了几页论文。'],
    },
  },
  fund_notice_of_award: {
    title: ['Notice of award', '立项通知'],
    body: ['$2.4 million over four years. Five schools, six PIs. On page 31, {labmateFirst} finds your name. “Hey, look.”',
      '四年 240 万美元，五所学校，六位负责人。翻到第 31 页，{labmateFirst} 把屏幕转过来。“哎，有你。”'],
    alternate: ['The joint grant came through. By four you have a folder called “Reports” with sixteen empty subfolders. One per quarter.',
      '联合基金批了。下午四点，共享盘里多了个叫“报告”的文件夹。点进去，每个季度一个空文件夹。'],
    labels: {
      report: ['Spend a week on the first report', '花一周写第一份季报'],
      cv: ['Ask for the award number for my CV', '要个项目编号，写进简历'],
      back: ['Get back to my experiment', '道声恭喜，接着做实验'],
    },
    after: {
      report: ['Your name goes in the acknowledgments. You save a copy of that page.', '致谢里多了你的名字。你把那一页单独存了下来。'],
      cv: ['After a long pause, {advisor} sends the award number and page 31.', '过了一阵，{advisor}把项目编号和第 31 页一起发了过来。'],
      back: ['The congratulations are still coming in when your next experiment finishes.', '下一组实验跑完了，群里还在刷“恭喜”。'],
    },
  },
  fund_below_the_line: {
    title: ['Just below the cut', '差了三名'],
    body: ['They funded eleven proposals. Yours ranked fourteenth. The email says, “Please consider applying again.”',
      '这轮资助前十一名。你们排第十四。邮件末尾还特地写了句“欢迎下次继续申报”。'],
    alternate: ['“Very Good,” {advisor} reads aloud at lab meeting. The grant ranked fourteenth. The money ran out at eleven.',
      '组会上，{advisor}念出评审等级：“很好。”你们排第十四，经费发到第十一名。'],
    labels: {
      ask: ['Ask how many proposals we beat', '问导师，第十四算什么水平'],
      cv: ['List it on my CV as unfunded', '写进简历，注明未获资助'],
      work: ['Return to my experiment', '回去做自己的实验'],
    },
    after: {
      ask: ['{advisor} pulls up the list. “There were fifty-eight. We did quite well.”', '{advisor}调出名单。“一共五十八份呢。咱们算挺好的。”'],
      cv: ['You spend a while choosing between “Submitted” and “Submitted, unfunded.” You keep the second.', '你在“已提交”后面停了一会儿，还是加上了“未获资助”。'],
      work: ['By dinner you have a result you can use.', '晚饭前，跑出了一组能用的结果。'],
    },
  },
  cs_aoe: {
    body: ['11:40 p.m. The abstract is blank. Someone checks the deadline at {venue}. “Anywhere on Earth.” Three people quietly close their time zone converters.',
      '晚上 11 点 40 分，摘要还是空的。有人查了 {venue} 的截稿时区。“按地球上最晚的时区算。”三个人默默关掉了换算网页。'],
    alternate: ['The countdown at {venue} says 27 hours. A new student asks how a day can have 27 hours. The lab explains “Anywhere on Earth” three times. The abstract is due first.',
      '{venue} 倒计时还剩 27 小时。新生问一天怎么有 27 小时。大家轮流解释了三遍 AoE 时区。最先截止的是摘要。'],
    labels: {
      extra: ['Keep writing until the AoE deadline', '按最晚时区交，继续改稿'],
      abstract: ['Register the abstract before it’s polished', '趁现在先交一版摘要'],
      midnight: ['Submit by local midnight and go home', '按本地零点交稿，回家睡觉'],
    },
  },
  cs_fourth_name: {
    body: ['“Accepted!!” You open the attachment to see what got in. You’re fourth author. Section 5 has your plots in new colors. The caveat you wrote is gone.',
      '“中了！！”点开附件才知道中的是哪篇。你排第四。第五节是你博二做的图，配色改了。那句“消融实验尚不足以下结论”删了。'],
    labels: {
      cv: ['Add it to my CV and celebrate', '写进履历，高兴一下'],
      reply: ['Ask about the next experiment', '回信问下一步实验怎么做'],
      order: ['Figure out why I’m fourth author', '核对贡献，琢磨为什么我排第四'],
    },
  },
  firstyear_advisor_email_habits: {
    title: ['Four emails after midnight', '半夜连回四封信'],
    body: ['Ten days pass. After midnight {advisor} replies four times in ninety seconds. The last email says “yes.” You can’t find the question it answers.',
      '等了十天。半夜，{advisor}在九十秒里连回四封邮件。最后一封只写了“行”。你找不到对应的问题。'],
    alternate: ['At the coffee maker, {labmateFirst} explains how to reach {advisor}. “After eleven. Never Friday. One question per email. Only the last one gets answered.”',
      '等水烧开时，{labmateFirst} 教你怎么给 {advisor}写信。“十一点以后，避开周五。一封只问一件事。每次只回最后一个问题。”'],
    labels: {
      one_question: ['Ask one question per email', '一封信只问一件事'],
      flood: ['Send all my questions in one email', '把所有问题列成一封邮件发过去'],
      start_doc: ['Keep a shared list of unanswered questions', '建个共享文档，记下没解决的问题'],
    },
    after: {
      one_question: ['The next “yes” takes just as long. You know exactly what to do with it.', '下一句“行”也等了很久。这次你知道该怎么做了。'],
      flood: ['Your outbox is clear. The reply covers item seven. There were seven items.', '清单发出去了。回信只答了第七条。一共七条。'],
      start_doc: ['You can finally see what’s still missing. Under “Last edited by,” it’s you all the way down.', '总算看清还差什么了。“最后编辑人”那一列，从头到尾只有你。'],
    },
  },
};

export function anecdote(s, e, bindings = null) {
  const scene = edits[e?.id];
  if (!scene) return null;
  const title = scene.title ? fill(s, local(scene.title), bindings) : null;
  const labels = Object.fromEntries(Object.entries(scene.labels).map(([id, pair]) => [id, local(pair)]));
  const paragraph = scene.alternate && s.eventVariant % 2 ? scene.alternate : scene.body;
  const body = fill(s, local(paragraph), bindings).replace('{draft}', String(Math.round(activeProject(s)?.draft || 0)));
  return { title, body, labels };
}

export function anecdoteReceipt(s, p, ref) {
  const line = edits[p.key]?.after?.[p.choice];
  return line ? fill(s, local(line), ref?.b) : '';
}
