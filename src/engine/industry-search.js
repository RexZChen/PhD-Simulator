import { patentCredit } from '../data/patent-credit.js';
import { industryTracks, roles, destinations, regionalSalary } from '../data/placements.js';
import { past, took } from '../data/degree.js';
import { companyName } from '../i18n/companies.js';
import { employers, gateFor } from './market.js';
import { sponsorPosture } from './jobsearch.js';

// These are live interviews, after the résumé screen. The interviewer wants
// one concrete example. A class, a paper or a summer job can supply it.
function experience(s, intern) {
  const skill = s.player.skills;
  const company = s.flags.internCompany || s.lastInternship?.company;
  const internship = company ? ['Interned at ' + company, '在' + companyName(company, 'zh') + '实习过'] :
    ['You’ve done an internship', '有实习经历'];
  const papers = s.projects.filter(p => p.status === 'Accepted').length;
  const tested = s.projects.some(p => p.reproducibility >= 75);
  const practiced = took(s, 'practice', 'problems') ||
    (past(s, 'package')?.ref === 'industry' && took(s, 'package', 'polish'));
  const signal = (score, cue, extra = false) => ({ score: score ?? 0, cue: score >= 68 || extra ? cue : undefined });
  return {
    code: signal(skill.coding, practiced ? ['You practiced coding interviews', '练过编程面试'] :
      ['Strong coding skills', '编程是你的强项'], practiced),
    check: signal(skill.research, tested ? ['You have a reproducible project', '有复现性强的项目'] :
      ['Strong research skills', '研究功底扎实'], tested),
    stats: signal(skill.math, ['Strong math skills', '数学是你的强项']),
    teach: signal(skill.teaching, s.counts.taSemesters >= 2 ? ['Two or more terms as a TA', '当过至少两学期助教'] :
      ['Strong teaching skills', '擅长讲解'], s.counts.taSemesters >= 2),
    pitch: signal(skill.communication, took(s, 'practice', 'resume') ? ['You worked on your résumé', '打磨过简历'] :
      ['Strong communication skills', '擅长沟通'], took(s, 'practice', 'resume')),
    write: signal(skill.writing, papers >= 2 ? ['Multiple papers accepted', '已有多篇论文录用'] :
      ['Strong writing skills', '擅长写作'], papers >= 2),
    ship: signal(skill.coding, intern ? internship :
      ['Strong coding skills', '编程是你的强项'], intern),
  };
}

function answer(id, skill, label, detail, win, loss) {
  return { id, skill, label, detail, win, loss };
}

const interviews = {
  eng_everquery: {
    pitch: ['Keep search working when a summer project turns into infrastructure.', '把暑期实习生留下的搜索原型，维护成全公司都能用的服务。'],
    question: ['“Our intern wrote a search tool. Twenty teams use it. The intern went back to school and the README says ‘ask me.’ What’s your first move?”',
      '“实习生写的搜索工具有二十个组在用。人已经返校了，使用说明就一句‘有问题问我’。你先做什么？”'],
    answers: [
      answer('trace', 'code', ['Trace a real search from start to finish', '跟踪一次真实搜索的全过程'],
        ['Find out which services it calls before changing anything.', '动代码前，查清它依赖哪些服务。'],
        ['You find the service running on a personal account. “Good catch. That account expires Friday.”', '你发现服务挂在个人账号下。“还好你看了。周五账号就到期。”'],
        ['You map every dependency. “Great. Who’s answering the pager tonight?” You’d assumed that was a separate job.', '依赖全理清了。对方问今晚报警谁接。你一直以为公司会另招个人。']),
      answer('handoff', 'ship', ['Rehearse a handoff with the intern', '约实习生演练一次交接'],
        ['Try a clean install while the original author watches.', '让原作者看着，你从零装一遍。'],
        ['One missing file. The intern sends it between classes. You’ve just saved twenty teams from registration week.', '果然缺了个文件。实习生趁课间发过来，二十个组终于不用等人家选完课了。'],
        ['The intern is in finals. “What do you do until next Tuesday?” Your handoff plan starts next Tuesday.', '实习生正在期末考。“下周二之前怎么办？”你的交接方案从下周二开始。']),
      answer('users', 'teach', ['Have two teams show me how they use it', '请两个组现场演示平时怎么用'],
        ['Document the workflows that would hurt most to break.', '记下最不能出错的用法。'],
        ['One team uses a typo as a shortcut. “You’re the first candidate who’d have kept payroll running.”', '一个组靠输错单词触发快捷操作。“你是唯一能保住工资系统的候选人。”'],
        ['The demos go well. Then they ask how to restore a broken index. You’re still on the user guide.', '演示很顺。对方追问索引坏了怎么恢复，你还在写用户手册。']),
    ],
  },
  eng_northline: {
    pitch: ['Write dispatch software for trucks full of frozen food.', '给冷链货车写调度软件。'],
    question: ['“Our optimizer saved twelve minutes per trip. Drivers keep turning it off. A truck full of ice cream just missed its slot. What do you check?”',
      '“新算法每趟能省十二分钟，司机却总把它关掉。刚有一车冰淇淋错过卸货时间。你先查什么？”'],
    answers: [
      answer('ride', 'pitch', ['Ask the driver about the missed delivery', '请司机复盘这趟送货'],
        ['Compare the route on screen with the route a truck can take.', '查地图上的近路能不能走货车。'],
        ['“That bridge is eleven feet.” Your truck is thirteen. The interviewer flips the map over. There’s the height limit.', '“桥洞限高三米三。”车高四米。面试官把地图翻过来，背面正是限高牌。'],
        ['The driver knows the bad turn. The panel wants a way to find the other hundred by Monday.', '司机指出一个问题路口。面试官想知道周一前怎么找出另外一百个。']),
      answer('measure', 'stats', ['Measure on-time deliveries instead', '重新算准时送达率'],
        ['A faster trip can still miss a loading window.', '路上快了，到了也可能排不上卸货。'],
        ['Average time fell. Late deliveries doubled. “How soon can you explain that to our VP?”', '平均车程缩短，迟到次数翻倍。“你最快哪天能给副总讲讲？”'],
        ['You find the right metric. The dispatcher still needs a route for the 6 a.m. truck.', '指标找对了，调度员还等着你给早上六点的车安排路线。']),
      answer('fallback', 'ship', ['Restore the old routes for this depot', '先让这个仓库恢复旧路线'],
        ['Keep deliveries moving while you investigate.', '先保证送货，再排查原因。'],
        ['You give dispatch a fallback and a date to try again. “The last guy offered us a white paper.”', '你给出应急路线和下次测试日期。“上个人说写份白皮书给我们。”'],
        ['The old routes work here. They need someone to fix the optimizer before the next depot opens.', '旧路线在这里管用。下一个仓库马上开张，他们要的是能及时修好算法的人。']),
    ],
  },
  eng_tessellate: {
    pitch: ['Join a small team that owns the dashboard and its 2 a.m. alerts.', '小团队招人管数据看板。半夜两点的报警也归你。'],
    question: ['“The CEO wants an AI assistant. A customer wants the dashboard to load in under a minute. You have a week. What do you build?”',
      '“老板要 AI 助手，客户只求看板能在一分钟内打开。给你一周，做什么？”'],
    answers: [
      answer('profile', 'code', ['Find and fix the slowest database query', '找出最慢的数据库查询，先修它'],
        ['Time each step of the customer’s usual report.', '把客户常用报表的每一步都计时。'],
        ['One index later the dashboard loads in two seconds. “Can we call that AI?” asks the CEO.', '加完索引，看板两秒打开。老板问：“这能算 AI 吗？”'],
        ['Your query is fast. Downloading the result still takes a minute. They needed someone who’d time the whole page.', '查询很快，下载结果还是要一分钟。他们希望你把整页加载都测一遍。']),
      answer('pilot', 'ship', ['Ship a small assistant for one report', '先给一张报表做个小助手'],
        ['Answer the most common question from saved results.', '用已存结果回答客户最常问的问题。'],
        ['One question accounts for half the tickets. They book a paid pilot before the interview ends.', '一半的工单都在问同一个问题。面试还没结束，客户就同意付费试用。'],
        ['“How fresh are those numbers?” The cache is from last quarter. So is their enthusiasm.', '“数据有多新？”缓存还是上季度的。客户的热情也停在上季度了。']),
      answer('scope', 'pitch', ['Ask which report the customer needs first', '先问客户最急着看哪张报表'],
        ['Get both sides to agree on a smaller first release.', '跟双方敲定一个更小的首版。'],
        ['The customer needs one number by 9 a.m. A scheduled email does it. Your interviewer closes the AI slide deck.', '客户只要每天九点前拿到一个数字。定时邮件就够了。面试官关掉了 AI 方案。'],
        ['You get a clear request. The panel wanted to see you sketch the implementation too.', '需求问清了，面试官还想看看你打算怎么实现。']),
    ],
  },
  eng_basalt: {
    pitch: ['Maintain the test code for chips older than your PhD.', '维护芯片测试程序。这批芯片比你的博龄还长。'],
    question: ['“A test fails once every 8,000 runs. The only engineer who remembers this board retires Friday. How do you spend Thursday?”',
      '“这项测试跑八千次才错一次。唯一熟悉这块板子的工程师周五退休。周四你怎么安排？”'],
    answers: [
      answer('capture', 'code', ['Log the inputs around every failure', '记录每次出错前后的输入'],
        ['Save enough context to replay the rare case.', '留下复现偶发故障所需的线索。'],
        ['You catch the counter rolling over. The engineer says, “Huh. I filed that in 2014.”', '你抓到计数器溢出了。老工程师说：“咦，这个我 2014 年就报过了。”'],
        ['Extra logging slows the test just enough to hide the failure. They ask for a second approach.', '日志拖慢了测试，故障反而消失了。他们还想听个备选方案。']),
      answer('shadow', 'teach', ['Run a test alongside the retiring engineer', '跟着老工程师把测试跑一遍'],
        ['Write down the steps missing from the manual.', '把手册里没写的步骤记下来。'],
        ['They tap the board twice before every run. “Oh. We never wrote that down.” Your first task is already clear.', '老工程师每次启动前都要敲两下板子。“哦，这个确实没写。”你知道上班第一件事该干什么了。'],
        ['The walkthrough makes a great training video. Nobody can reproduce the failure on cue.', '录出了很好的培训视频，故障却一次也没出现。']),
      answer('compare', 'stats', ['Compare failure rates across test benches', '比较不同测试台的故障率'],
        ['Look for a pattern in the logs you already have.', '用现有日志找规律。'],
        ['Every failure came from the bench by the heater. They add a temperature sensor to your offer call agenda.', '全是暖气边那台出错。录用电话里顺便商量了温度传感器买哪款。'],
        ['The logs lost the bench IDs in a migration. They need a plan that starts with less data.', '迁移时测试台编号丢了。他们需要一个数据不全也能用的方案。']),
    ],
  },
  eng_chesapeake: {
    pitch: ['Build internal tools for teams that can’t show each other their screens.', '给不能互相看屏幕的团队开发内部工具。'],
    question: ['“Two teams report the same bug. Neither can share its data with you. How do you get enough information to fix it?”',
      '“两个组都报了同样的错，谁也不能把数据发给你。怎么查？”'],
    answers: [
      answer('sample', 'check', ['Reproduce it with made-up sample data', '用虚构的样本数据复现'],
        ['Match the shape of the inputs without using anyone’s records.', '只模仿输入格式，不使用实际记录。'],
        ['A blank middle name breaks both imports. The panel asks if you can start the paperwork Monday.', '两个组都栽在空白的中间名上。面试官问周一能不能开始办入职手续。'],
        ['The fake records all pass. A teammate found the missing condition while you were building the sample.', '虚构记录全部通过。你还在做样本，另一位工程师已经找到了漏掉的条件。']),
      answer('checklist', 'write', ['Write a checklist both teams can run', '写份清单让两组分别自查'],
        ['Ask for the first step that fails.', '只让对方报出错的步骤。'],
        ['Both teams stop at step six. Your interviewer circles the word “both.”', '两组都停在第六步。面试官在“都”字底下画了两道线。'],
        ['Two different people read step four two different ways. They wanted a test they could automate.', '第四步被读出了两种意思。对方更想要一项自动测试。']),
      answer('pair', 'pitch', ['Talk each team through one failed run', '分别跟两组通话复盘故障'],
        ['Compare the steps that led up to the error.', '对照出错之前的操作。'],
        ['Both teams upgraded on Tuesday. The recruiter calls back before lunch.', '两组都在周二更新了版本。还没吃午饭，招聘经理就来电了。'],
        ['You can schedule both calls in three weeks. The next release is Tuesday.', '两场电话会最早排在三周后。下次发版是周二。']),
    ],
  },
  bellhaven: {
    pitch: ['Pick your own research question. Once a year, defend the entire lab’s budget.', '研究方向自己选。每年替整个实验室答辩一次预算。'],
    question: ['“I found your main result in an internal memo from 1987. It comes with a floppy disk. We have ten minutes left. What can you tell me?”',
      '“我在一份 1987 年的内部备忘录里找到了你的主要结论，还附了一张软盘。面试剩十分钟，你想说什么？”'],
    answers: [
      answer('compare', 'check', ['Compare the assumptions line by line', '逐条对照两套方法的假设'],
        ['Find out where the older result still holds.', '看旧结论在什么条件下成立。'],
        ['The memo assumes perfect measurements. You pull up your noise experiment. “Okay. Now I want the paper.”', '旧方法假设测量没有误差。你调出噪声实验。“行，这篇我想读了。”'],
        ['Same assumptions, same result. They appreciate the honesty and hire someone for a different problem.', '假设相同，结论也一样。对方感谢你的坦诚，转头招了研究另一个问题的人。']),
      answer('repeat', 'code', ['Rebuild the old method from the memo', '照备忘录重写旧方法'],
        ['Sketch a test that can run on a modern machine.', '设计一个今天的电脑也能跑的测试。'],
        ['Your sketch fits on the whiteboard. “Great. Procurement denied the floppy drive.”', '你在白板上写完方案。“太好了，采购刚驳回了买软驱的申请。”'],
        ['The memo refers to Appendix C. There’s no Appendix C. The panel wants a result they can test today.', '备忘录让你查附录 C。根本没有附录 C。对方想今天就能测。']),
      answer('credit', 'write', ['Give the memo credit and rewrite the claim', '补上引用，缩小自己的创新点'],
        ['Explain what a reader can learn from your version.', '说清读者从你的版本里能学到什么。'],
        ['“That’s the first honest related work section I’ve seen all year.” Someone asks for your start date.', '“今年头一回看到这么实在的相关工作。”有人问起了入职日期。'],
        ['Your revision is accurate. The director wants a bigger reason to fund another year.', '说法很严谨。主任还想听听凭什么再给一年经费。']),
    ],
  },
  fenwick: {
    pitch: ['Test field robots at sunrise. The benchmark is measured in bushels.', '天亮下田测机器人。年底考核看粮食收了多少。'],
    question: ['“Our crop detector scores 98% in the lab. At sunrise it counts shadows as corn. The farmer gives you one more morning. What do you test?”',
      '“玉米识别准确率在实验室有 98%，一到日出就把影子也算进去。农场主只肯再借你一个早晨。测什么？”'],
    answers: [
      answer('light', 'check', ['Photograph the same row as the sun rises', '日出前后反复拍同一垄玉米'],
        ['Hold the crop still and let the lighting change.', '固定作物，只改变光照。'],
        ['Your error plot follows the sun. “We can fix that with a hood.” The hood costs $14.', '误差曲线跟着太阳走。“加个遮光罩就行。”十四美元。'],
        ['Clouds roll in. They ask what you’d do with a morning of identical photos.', '云把太阳遮住了。面对一早上一模一样的照片，你没准备后手。']),
      answer('count', 'stats', ['Compare the detector with a hand count', '人工清点一遍，跟模型结果对账'],
        ['Estimate how much the false positives cost per acre.', '估算每英亩多算了多少。'],
        ['One extra plant in ten changes the equipment order. Your interviewer invites the farm manager onto the call.', '每十株多算一株，就得改设备订单。面试官把农场经理拉进了电话会。'],
        ['Your estimate is convincing. The farmer already knows the count is off and needs someone to fix it.', '估算很扎实。农场主早就知道数错了，急着找人修。']),
      answer('patch', 'ship', ['Test a camera adjustment on one tractor', '先在一台拖拉机上调相机'],
        ['Try a cheap fix with the old settings ready to restore.', '试个便宜办法，保留原设置随时切回。'],
        ['The second tractor still counts shadows. Yours doesn’t. “Can you get here by planting season?”', '隔壁那台还在数影子，你这台正常了。“播种前能上班吗？”'],
        ['The shadows disappear. So do the seedlings. They put the settings back.', '影子消失了。幼苗也消失了。设置被调了回去。']),
    ],
  },
  trellis: {
    pitch: ['Run experiments on a product used by a hundred million people.', '给一亿人在用的产品做实验。'],
    question: ['“The new feed gets 12% more clicks. Cancellations are up too. We announce results at noon. What goes on slide one?”',
      '“新版信息流的点击多了 12%，退订的人也多了。中午公布实验结果，第一页放什么？”'],
    answers: [
      answer('cohort', 'stats', ['Split the results by customer type', '把新老用户的数据分开看'],
        ['Check whether the same people click more and quit.', '看多点的人和退订的人是不是同一批。'],
        ['New users clicked. Paying users left. The product lead crosses out “unqualified success.”', '新用户在点，付费用户在跑。产品经理默默删掉了“大获全胜”。'],
        ['One group has seven users. The panel asks how much faith you’d put in that split.', '一组只有七个人。面试官追问这个分组有多可信。']),
      answer('guard', 'ship', ['Recommend pausing the rollout', '建议暂停扩大上线范围'],
        ['Set a cancellation limit for restarting the test.', '明确退订率降到多少才能继续。'],
        ['“You’ve been in a launch meeting before, haven’t you?” Someone sends the next one to your calendar.', '“你参加过上线会吧？”下一场的邀请进了你的日历。'],
        ['The team can live with the lost subscriptions. They wanted you to put a price on them first.', '团队能承受一部分退订。他们想先听你算清损失。']),
      answer('brief', 'pitch', ['Show both numbers and ask for a decision', '两个数字一起放，请负责人拍板'],
        ['Explain the tradeoff in one minute with no appendix.', '用一分钟讲清取舍，不翻附录。'],
        ['The VP gets it in forty seconds. The interviewer looks genuinely startled. “You really have a PhD?”', '副总四十秒就听懂了。面试官很意外。“你真是博士？”'],
        ['Everyone understands the tradeoff. “Which option would you sign your name to?” They’re still waiting.', '利弊都讲清了。“那你自己愿意签字支持哪个方案？”对方还在等。']),
    ],
  },
  horizon_two: {
    pitch: ['Take over research projects left behind after a reorg.', '接手部门重组后没人管的研究项目。'],
    question: ['“Three people left. We have two weeks of compute, one deadline and six folders called final. Which project do you save?”',
      '“三个人走了。还剩两周算力、一个截稿日、六个名叫 final 的文件夹。你救哪个项目？”'],
    answers: [
      answer('rerun', 'code', ['Rerun the smallest experiment first', '先重跑最小的实验'],
        ['See which results you can reproduce by lunch.', '午饭前查清哪些结果能复现。'],
        ['Only final_old works. You find the missing setup step and revive a second project by dinner.', '只有 final_old 能跑。你找到漏掉的配置步骤，晚饭前又救活了一个项目。'],
        ['The easiest run works beautifully. It answers a question the team stopped asking last year.', '最容易的实验跑得很漂亮。可惜这个问题团队去年就不研究了。']),
      answer('claims', 'write', ['Find the paper with the strongest evidence', '选证据最能撑住结论的那篇'],
        ['Match the drafts to the results already on disk.', '逐篇检查现有结果能支撑什么。'],
        ['You cut two claims and keep a paper alive. “Our last hire would’ve asked for six more GPUs.”', '你砍掉两个结论，救活一篇论文。“上次招的那位只会再要六张显卡。”'],
        ['The draft is sound. The dataset license expired with the original project. They needed someone to catch that.', '稿子没问题。数据许可跟着原项目一起到期了。团队希望你能看出这一点。']),
      answer('handover', 'pitch', ['Ask the team what still gets used', '问留下的同事哪些成果还在用'],
        ['Prioritize the project with a user waiting for it.', '优先救有人等着用的项目。'],
        ['A quiet engineer says, “I run that every morning.” The director asks you both to stay on the call.', '一直没开口的工程师说：“这个我每天早上跑。”主任请你俩先别挂。'],
        ['Three coworkers name three different projects. Someone still has to make the cut.', '三位同事各选了一个项目。最后还是得有人做取舍。']),
    ],
  },
  alcove_trust: {
    pitch: ['Release open research that other people can actually run.', '把开放研究做成别人也能跑起来的工具。'],
    question: ['“A community college wants to teach your paper on twenty old laptops. The demo needs four GPUs. What can their students run by Monday?”',
      '“社区大学想拿你的论文上课。机房有二十台旧笔记本，演示却要四张显卡。周一能让学生跑什么？”'],
    answers: [
      answer('lesson', 'teach', ['Build a tiny example they can change', '做个学生能动手改的小例子'],
        ['Teach one finding on a dataset that fits in memory.', '用小数据讲清一个发现。'],
        ['A student changes one line and breaks the result. “Excellent. That’s Tuesday’s lesson.”', '有个学生改了一行，结论就不成立了。“好，周二的课也有了。”'],
        ['The toy example runs on every laptop. It also removes the effect the professor wanted to teach.', '每台电脑都跑通了。简化掉的恰好是老师想讲的现象。']),
      answer('cache', 'code', ['Save model outputs for offline analysis', '存好模型输出，让学生本地分析'],
        ['Let the class compare mistakes without retraining.', '免去重新训练，每组都能比较错误。'],
        ['The whole exercise runs offline. “Even in Room 214?” Especially in Room 214.', '整节课都能离线做。“214 教室也行？”专门给 214 准备的。'],
        ['The class needs to change the model itself. Saved outputs can’t answer their next question.', '这节课需要学生亲手改模型。存好的结果没法回答下一个问题。']),
      answer('audit', 'check', ['Give students a result to verify by hand', '挑一个结果让学生手算核实'],
        ['Hand out raw examples and a short scoring sheet.', '把原始样例和评分表发给学生。'],
        ['The first group finds a mislabeled example. The director offers you a desk and a stack of other datasets.', '第一组就发现一个标错的样本。主任给你安排了工位，还有一摞别的数据集。'],
        ['The instructor likes the assignment. The grant requires a working software demo too.', '老师喜欢这份作业。可经费条款还要求交一个能跑的软件演示。']),
    ],
  },
  empyreal: {
    pitch: ['Train frontier models. Clear each public result with legal.', '做前沿大模型。每项公开结果都要过法务。'],
    question: ['“You beat the benchmark. A teammate found test questions in the training data. The paper deadline is tomorrow. What do you send the authors tonight?”',
      '“你刷出了榜首。同事却在训练数据里找到了测试题。论文明天截止。今晚给合作者发什么？”'],
    answers: [
      answer('clean', 'check', ['Rerun on a clean test set', '换一批没泄漏的测试题重跑'],
        ['Replace the headline score with a result you can defend.', '用经得起追问的结果替换榜首分数。'],
        ['The lead shrinks to half a point. It holds. “Keep the email. We’ll need that audit trail.”', '优势缩到半分，仍然成立。“邮件留着，审核时用得上。”'],
        ['The fresh set is too small to settle the ranking. The team needed an estimate across the whole benchmark.', '新题太少，排不出高下。团队想知道整个榜单受影响的程度。']),
      answer('estimate', 'stats', ['Estimate how much the leaked questions helped', '估算泄题让分数虚高多少'],
        ['Report both scores and the uncertainty.', '并列两组分数，标明误差范围。'],
        ['Half the gain came from overlap. Your table survives legal review without a single adjective.', '一半提升来自泄题。表里一个形容词都没有，法务直接放行。'],
        ['You count exact matches. The interviewer shows you a paraphrase. You wish you’d left more time for that.', '你只数了完全重复的题。面试官拿出一道换了说法的。']),
      answer('rewrite', 'write', ['Drop the ranking and publish the failure case', '撤掉排名，改写成泄题案例'],
        ['Explain how the contamination slipped past earlier checks.', '讲清早先的检查为什么漏掉这些题。'],
        ['The lab already has a leaderboard team. They’ve been trying to hire someone to catch exactly this.', '冲榜的团队早就有了。他们一直在招能发现这种问题的人。'],
        ['The note is clear. The paper team still wants someone who can salvage a reliable score overnight.', '情况说明写得很清楚。团队更需要能连夜救回一个可靠分数的人。']),
    ],
  },
};

// A stored interview stays addressable by employer even after an application,
// a language change, or a fresh set of listings. Salary is fixed at first sight.
const regionFor=s=>past(s,'region')?.choice || 'us';
export function industryLead(s, id) {
  const e = employers.find(e => e.id === id);
  const scene = interviews[id];
  if (!scene || !e) return null;
  const region = regionFor(s);
  const salary = regionalSalary((e.salary[0] + e.salary[1]) / 2,region);
  const pay = '$' + salary.toLocaleString('en-US');
  const intern = !!(s.counts.internships || s.flags.internDone);
  const skills = experience(s, intern);
  const internFit = intern && e.internPref;
  const sponsor = s.player.profile.international && !s.flags.permanentResident && sponsorPosture(s, e) === 'yes';
  const role = roles[e.track];
  const answers = scene.answers.map(({skill, ...answer}) => {
    const { score, cue } = skills[skill];
    // At 50 skill an interview starts at 67%. Exceptional performance
    // (above 80) can close the gap all the way to a guaranteed offer.
    const points = 60 + patentCredit(s)*5 + Math.round(score * .14) + (cue ? 6 : 0)
      + (internFit ? 4 : 0) + (s.career >= 65 ? 4 : 0) + Math.max(0, score - 80);
    return { ...answer, ...(cue ? { cue } : {}), odds: Math.min(100, points) / 100 };
  });
  const fit = internFit ? ['They value your internship', '看重你的实习经历'] :
    answers.find(a => a.cue)?.cue;
  const location = region!=='us' ? destinations[region] :
    sponsor ? ['US visa sponsorship', '美国，提供签证担保'] : ['US', '美国'];
  return {
    id, salary, region,
    label: [e.name + ' · ' + role[0], companyName(e.name, 'zh') + ' · ' + role[1]],
    detail: [pay + '/yr', '年薪 ' + pay].map((rate, i) =>
      [rate, location[i], scene.pitch[i], fit?.[i]].filter(Boolean).join(' · ')),
    question: scene.question, answers,
  };
}

// A deterministic shortlist, even when the page is opened more than once.
// A candidate can try both research and engineering without submitting twice
// to the same company. An unchecked sponsorship box is not work authorization.
export function industryLeads(s) {
  const seen = new Set([...(s.jobs?.apps || []), ...(s.jobs?.market || [])].map(o => o.employerId));
  const international = s.player.profile.international;
  const us = regionFor(s)==='us';
  const needsSponsor = us && international && !s.flags.permanentResident;
  // The regional interview is for the local office. The US job board
  // keeps its own work authorization questions and eligibility checks.
  const eligible = employers.filter(e => interviews[e.id] && industryTracks.includes(e.track) &&
    !seen.has(e.id) && !e.noSelection && e.cap > 0 && !gateFor(s, us?e:{...e,sponsors:true}).blocked &&
    !((!us || international) && e.gate === 'citizen') && (!needsSponsor || sponsorPosture(s, e) === 'yes'));
  const preferred = industryTracks.includes(s.jobs?.track) ? s.jobs.track : 'industry_research';
  const pool = track => {
    const entries = eligible.filter(e => e.track === track);
    if (!entries.length) return [];
    const start = (s.seed >>> 0) % entries.length;
    return entries.slice(start).concat(entries.slice(0, start));
  };
  const main = pool(preferred);
  const other = pool(industryTracks.find(t => t !== preferred));
  return [main.shift(), other.shift(), ...main, ...other].filter(Boolean).slice(0, 3).map(e => industryLead(s, e.id));
}
