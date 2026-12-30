import { extras, weekends, requirement } from '../data/degree.js';
import { objectiveRun } from '../data/objectives.js';
import { careerPath } from '../data/placements.js';
import { contactLabel } from '../engine/network.js';
import { cold } from '../engine/callbacks.js';
import { currentHousehold } from '../engine/state.js';
import { tr, local, prof, chapter, examName } from './reader-text.js';

export function termName(kind,index) {
  if(kind==='term' && plans[index]) return local(plans[index].title);
  const title={
    petition:['The unsigned form','空着的签字栏'],course:['Room 214','记住 214 教室'],
    term:['A square on the calendar','日历上的空格'],interrupt:['“Are you free?”','“现在方便吗？”'],
    fund:['Two forms due tonight','今晚交，两份'],
    gap:['Next semester’s payroll','下学期的工资表'],joint:['“A small collaboration”','“帮个小忙”'],
    illness:['The thermometer beeps','体温计响了'],sickDay:['Wednesday, 9:58 a.m.','周三，上午 9:58'],
    nextPaper:['Re: Congratulations!', '回复：恭喜！'],againPlease:['“Let me rephrase.”','“我换个问法。”'],
    key:['“Still there?”','“还在吗？”'],
  }[kind];
  return local(title);
}

// Keep the six occasions distinct, while the options always follow the
// same order: a skill, a sprint, or weekends away from the lab.
const plans=[
  {
    title:['Required reading?','附录也要读吗？'],
    prompt:['Two Saturday premieres. The film you’ve waited a year for, and a reading group with a 90-page appendix.',
      '周六两场首映。等了一年的电影，和读书会上九十页的附录。'],
    activity:['Join the reading group','去读书会'],
    benefit:['+7 course points · exam prep','课程进度 +7 · 备考'],
    sprint:['Skip both and work weekends','两边都鸽，周末赶论文'],
    weekend:['See the film · $16','去看电影 · $16'],
  },
  {
    title:['“It works on my machine.”','“我电脑上能跑啊。”'],
    prompt:['A workshop offers to try your code on a second machine. The hiking club offers a mountain with no reception.',
      '复现工作坊想换台电脑试试你的代码。徒步社想带你上山，山上没信号。'],
    activity:['Test it at the workshop','去工作坊复现实验'],
    benefit:['Stronger evidence · progress +10','补强证据 · 研究进度 +10'],
    sprint:['Spend weekends on new results','周末留给新实验'],
    weekend:['Hike with friends · $85','跟朋友上山 · $85'],
  },
  {
    title:['Two hours to the coast','海边的末班车'],
    prompt:['The visiting professor has two hours before the airport shuttle. You have a draft and two hours before the last train to the beach.',
      '离机场大巴发车还有两小时，来访教授正好有空。去海边的末班车也在两小时后开。'],
    activity:['Ask the professor to read my draft','请教授看看我的初稿'],
    benefit:['Meet a professor · practice pitching','认识教授 · 练表达'],
    sprint:['Spend weekends finishing the paper','周末都用来收尾'],
    weekend:['Catch the train · $155','赶火车去海边 · $155'],
  },
  {
    title:['The new kid found your code','祖传代码'],
    prompt:['“Who wrote this?” The new student sends a screenshot. You did. A dinner invitation arrives at a very good time.',
      '新生发来截图。“这代码谁写的？”你写的。朋友约饭的消息来得正是时候。'],
    activity:['Own up and mentor them','认领代码，带带新生'],
    benefit:['Teaching +6 · closer to the lab','教学 +6 · 拉近同门关系'],
    sprint:['Hide in the lab on weekends','周末躲进实验室赶稿'],
    weekend:['Go to dinner · $47','去吃饭 · $47'],
  },
  {
    title:['Sleep debt, plus interest','睡眠债开始算利息了'],
    prompt:['The lab needs a volunteer for a mock job talk. Three people volunteer you.',
      '组里想找个人模拟求职报告。三位同门都踊跃地替你报了名。'],
    activity:['Rehearse my job talk','排练求职报告'],
    benefit:['Exam prep +10 · confidence +5','备考 +10 · 信心 +5'],
    sprint:['Set a weekend alarm for the lab','设好周末闹钟，去赶稿'],
    weekend:['Sleep in','睡到自然醒'],
  },
  {
    title:['One last edit','真的只改最后一遍'],
    prompt:['The library editor offers a Friday slot. Your draft has three bibliographies. There’s also a bus to the coast.',
      '图书馆的论文编辑周五有空。你的毕业论文有三份参考文献。去海边的大巴正好有票。'],
    activity:['Take the draft to the editor','带着论文找编辑'],
    benefit:['Draft +15 · less stress','初稿 +15 · 压力下降'],
    sprint:['Work through the weekends myself','自己周末加班改稿'],
    weekend:['Spend a weekend by the sea · $180','去海边过周末 · $180'],
  },
];

function term(s,i) {
  const plan=plans[i];
  const defense=i===4 && (s.jobs.noSearch || careerPath(s)!=='academic');
  const prompt=defense?tr('Your lab can make forty minutes for a mock defense. Your pillow can make nine hours.',
    '同门凑出四十分钟，陪你模拟答辩。枕头说它能给你九小时。'):local(plan.prompt);
  const activity=defense?tr('Rehearse the defense with the lab','找同门排练答辩'):local(plan.activity);
  return chapter('lab',termName('term',i),prompt,{
    [extras[i]]:[activity,local(plan.benefit)],
    sprint:[local(plan.sprint),tr('Faster progress · health −9 · energy −9','抢进度 · 健康 −9 · 精力 −9')],
    [weekends[i]]:[local(plan.weekend),tr('Keep weekends free · slower research','留住周末 · 研究放慢')],
  },tr('This term','这学期'));
}

function sickAtHome(s) {
  const scene={
    alone:['The thermometer says 101.8°F. You check the fridge. Half a lemon.', '体温计显示 101.8°F。你查了下，38.8 度。又查了一遍冰箱，只剩半个柠檬。'],
    partner:['Your partner leaves a glass of water on the nightstand and takes the laptop off the bed. The charger’s still warm.', '你又烧起来了。枕边多了杯水，电脑被爱人收走了。被窝里那截充电线还是热的。'],
    partnerFar:['You hold the thermometer up to the camera. “I can’t read it. Flip the camera. Oh, honey.”', '你把体温计举到镜头前。电话那头说，“反了，看不清。翻过来……哎哟。”'],
    kids:['A small hand checks your forehead. “You can have my dinosaur. Just for today.”', '一只小手来摸你的额头。“那我的恐龙借你。只能借一天哦。”'],
    parent:['You mute the call to cough. On the other end, someone asks if you’ve been getting enough sleep.', '跟家里打电话，咳嗽就按静音。按第三次的时候，那头说，“你是不是又病了？”'],
  }[currentHousehold(s)];
  return (local(scene)||tr('You wake up with a fever.','一觉醒来，发烧了。'))+'\n'+
    tr('You’re presenting at group meeting on Wednesday.','周三组会，轮到你讲。');
}

export function termView(s,{kind,info:b}) {
  const title=termName(kind);
  const a=prof(s.advisor);
  switch(kind) {
    case 'term': return term(s,b.i);
    case 'course': {
      if(objectiveRun(s))return chapter('lab',title,tr(
        '“Room 214. That’s where I took my prelim.” A fifth-year points to the syllabus. “Watch the grading. You need a 3.5 GPA to get in.”\nOne course slot left.',
        '“214，我预考就在这儿。”师姐指了指你手里的课表。“最后这门先看怎么给分。GPA 不到 3.5，预考都不让进。”'),{
        class:[tr('Take the foundations class','选基础课，专心刷分'),tr('Best for GPA · energy −6 · slower research','最能拉高 GPA · 精力 −6 · 研究放慢')],
        pair:[tr('Find a partner for the project','找个搭档做课设'),tr('Meet a classmate · boost research','认识同学 · 推进研究')],
        office:[tr('Take the small seminar','选小班研讨课'),tr('Meet a professor · prep for the oral · energy −5','认识教授 · 练口试 · 精力 −5')],
      },s.program.name);
      const g=requirement(s,'prelim');
      return chapter('lab',title,tr(`A fifth-year circles one room on your map. “Prelim, qual, defense. You’ll be back.”\nOne course slot left. You need ${g.need} points for the prelim.`,
        `师姐在地图上圈了间教室。“预考、资格考、答辩，你还会回来的。”\n预考要修满 ${g.need} 点。最后一门选什么？`),{
        class:tr('Foundations · +15 points','基础课 · 进度 +15'),
        pair:tr('Team project · +7 and a classmate','双人课设 · 进度 +7，认识同学'),
        office:tr('Seminar · +7 and a faculty contact','研讨课 · 进度 +7，认识教授'),
      },s.program.name);
    }
    case 'fund': return chapter('lab',title,tr('Your advisor’s grant or your own fellowship? Both forms ask how you manage your time.',
      '导师的基金申请和你的奖学金申请，都问了同一个问题。“你如何管理时间？”'),{
        apply:[tr('Apply for my own fellowship','申请独立奖学金'),tr('Funding I can take with me · energy −14','经费跟人走 · 精力 −14')],
        help:[tr('Write up results for the grant','替导师写基金申请'),tr('Build trust · energy −14','导师信任上升 · 精力 −14')],
        paper:[tr('Finish my own figure','画完自己论文里的图'),tr('Draft +12 · energy −7','初稿 +12 · 精力 −7')],
      },tr('Research office','科研处'));
    case 'gap': return chapter('lab',title,b.safe?tr('Your advisor’s award ends in June. A line with your fellowship number sits beneath the empty payroll row.',
      '导师的经费六月到期了。空白工资栏下面，印着你的奖学金编号。'):tr('The grant is gone. Graduate Studies needs proof of support to renew your appointment.',
      '经费断了。学院说，要续聘就得交下学期的经费证明。'),{
        cover:tr('Use my fellowship','用自己的奖学金保住学籍'),
        teach:tr('Take the guaranteed teaching section','接下有保障的助教课'),
        bridge:[tr('Petition the chair for bridge funding','向系主任申请过渡经费'),tr('A refusal ends your PhD','被拒会结束读博')],
        exit:tr('Leave when funding ends','经费到期就离开'),
      },tr('Payroll','工资办公室'));
    case 'joint': return chapter('lab',title,tr(`${contactLabel(b)} sends a spreadsheet. “A couple of hours, tops.” It has a table of contents.`,
      `${b.kind==='prof'?prof(b):contactLabel(b)}发来一个表格。“最多两小时。”你头一回见到带目录的表格。`),{
        paper:[tr('Sign on as a coauthor','接下合作论文'),tr('Middle author · my own draft loses a month','中间作者 · 自己的稿子停一个月')],
        intro:tr('Ask for an industry introduction','请对方引荐业界朋友'),
        pass:tr('Keep this month for my own work','这个月留给自己的课题'),
      },tr('Inbox','收件箱'));
    case 'interrupt': return chapter('lab',title,tr('Saturday, 8:03. “Ten minutes to go over slides?” Four files arrive. All four say FINAL.',
      '周六 8:03。“花十分钟过一下幻灯片？”导师发来四份文件。全叫终稿。'),{
        protect:tr('“How about Monday?” Keep my plans.','“周一行吗？”照原计划过周末'),
        cancel:tr('Cancel my plans and join','取消安排，现在就上线'),
        delay:tr('Send comments and try for next weekend','先发批注，争取下周末再休'),
      },a+' · LabChat');
    case 'illness': return chapter('lab',title,sickAtHome(s),{
        tell:tr('Ask my advisor for a few days off','跟导师说病了，休息几天'),
        quiet:tr('Turn off the phone. Explain later.','关掉手机，晚点再解释'),
        work:tr('Finish the slides in bed','躺在床上把组会幻灯片做完'),
      },tr('Monday morning','周一早晨'));
    case 'sickDay': return chapter('lab',title,b.choice==='quiet'?
      tr('“Haven’t seen you. Can you present first?” The call has started.','“两天没见你了。你先讲吧？”会议已经开始。'):
      cold(s)?tr('“How’re you feeling? Better? Good. Can we see the results?”\nYour mic is still on mute.',
        '“好些了吧？那就好。来，看下这周的结果。”\n你刚找到开麦的按钮。'):
      tr('“Hope you’re getting some rest. We can do your update first so you can go right back to bed.”',
        '“怕耽误你休息，今天让你第一个讲。讲完就能接着睡了。”'),{
        rest:tr('“Still sick. I’ll be back Friday.”','“还在发烧。周五回来。”'),
        send:tr('Forward last week’s slide','转发上周那页幻灯片'),
        join:tr('Join with the camera off','关摄像头进去讲'),
      },a+' · LabChat');
    case 'nextPaper': return chapter('lab',title,tr('Monday · “It’s in! Go celebrate. Take a few days.”\nWednesday · “Thoughts on the next one? Two baselines in the shared folder.”',
      '周一　“中了！去吃顿好的，歇两天。”\n周三　“两天了。下一篇呢？共享盘放了俩对照实验。”'),{
        replicate:tr('“I’ll run it tonight.”','“今晚就跑。”'),own:tr('Pitch my own question','说说自己想做的题目'),
        rest:tr('“Can we talk on Monday?”','“能等到下周一再聊吗？”'),
      },a+' · LabChat');
    case 'againPlease': return chapter('lab',title,tr('“Of the two baselines I sent you, which one did you want to run first?”',
      '“共享盘那两个对照实验，你想先跑哪个？”'),{
        plan:tr('Pick one and get started','挑一个，开工'),
        refuse:tr('“I meant what I said.”','“我还是刚才那个意思。”'),
        minutes:tr('Get a smaller run and a date in writing','少跑几组，白纸黑字约好交付日'),
      },a);
    case 'key': return chapter('lab',title,tr('“Forgot my keys. Could you let me in?” The sensor lights have just gone out.',
      '“忘带钥匙了。能来开个门吗？”走廊的感应灯刚灭。'),{
        open:tr('Go back and open the door','回去给导师开门'),
        offline:tr('Head down the stairs without replying','没回消息，走楼梯离开'),
      },a+' · 23:47');
    case 'petition': return chapter('office',title,
      (b.months?tr('“We can hold this for '+b.months+' more months.” The registrar keeps a finger on the signature line. “Once.”',
        '“可以再给你 '+b.months+' 个月。”教务员的手指还按在签字栏上。“就一次。”'):tr('No further extension is available. The committee won’t hear the case.',
        '学院没有批准延期，委员会不予受理。')),{
        extend:[tr('Take the extension','接受延期'),tr('Keep working · no extra funding','争取补齐材料，经费照常到期')],
        master:[tr('Leave with a master’s','以硕士学位离开'),tr('End this PhD','结束博士生涯')],
        fail:tr('Return the key','交还钥匙，结束学业'),
      },examName(b.kind)+' · '+tr('Graduate Studies','研究生院'));
  }
}
