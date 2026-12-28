import { extras, weekends, requirement } from '../data/degree.js';
import { careerPath } from '../data/placements.js';
import { contactLabel } from '../engine/network.js';
import { cold } from '../engine/callbacks.js';
import { currentHousehold } from '../engine/state.js';
import { tr, local, prof, chapter, examName } from './reader-text.js';

export function termName(kind) {
  const title={
    petition:['The unsigned form','空着的签字栏'],course:['The last course slot','最后一个选课名额'],
    term:['A square on the calendar','日历上的空格'],interrupt:['“Are you free?”','“现在方便吗？”'],
    fund:['One night, two deadlines','同一晚，两个截止日期'],
    gap:['Next semester’s payroll','下学期的工资表'],joint:['“A small collaboration”','“帮个小忙”'],
    illness:['The thermometer beeps','体温计响了'],sickDay:['Wednesday, 9:58 a.m.','周三，上午 9:58'],
    nextPaper:['Re: Congratulations!', '回复：恭喜！'],againPlease:['“Let me rephrase.”','“我换个问法。”'],
    key:['“Still there?”','“还在吗？”'],
  }[kind];
  return local(title);
}

const planText=[
  ['The reading group meets on Saturdays. The cinema next door is screening a film you’ve been waiting a year to see.',
    '读书会改到了周六。隔壁影院在放你等了一年的那部电影。'],
  ['Your code works on your laptop. There’s a reproduction workshop this term. The hiking club leaves at the same time.',
    '代码在你电脑上能跑。这学期有个复现工作坊，徒步社也在同一时间出发。'],
  ['An invited speaker has two hours before the airport shuttle. You have a draft. The last train to the coast leaves at four.',
    '特邀报告人离赶机场大巴还有两小时。你手里有份初稿。去海边的末班火车四点开。'],
  ['A new student has inherited your old code. A friend has managed to book a table for six. Both need an answer.',
    '新生接手了你以前的代码。朋友终于订到了六人桌。两边都等你回话。'],
  ['They want a volunteer for a mock job talk. You have a half-written thesis and a sleep debt with compound interest.',
    '系里找人试讲求职报告。你有半本毕业论文，和一笔开始算复利的睡眠债。'],
  ['The library has a dissertation editor on Fridays. You could also get out of town before your keycard expires.',
    '周五图书馆有毕业论文编辑坐班。你也可以趁门禁卡还没失效，离开这座城几天。'],
];
const normal=[
  ['Keep a morning for the reading group','每周留半天给读书会'],
  ['Make the result reproducible','留出时间复现实验'],
  ['Show the speaker your draft','请报告人看看你的初稿'],
  ['Mentor the new student','每周带一次新生'],
  ['Rehearse the talk with your lab','找同门排练求职报告'],
  ['Take the dissertation to the editor','带着论文去找编辑'],
];
const leisure=[
  ['See the film · $16','去看电影 · $16'],['Hike with friends · $85','周末去徒步 · $85'],
  ['Take the train · $155','坐火车去海边 · $155'],['Keep the dinner date · $47','去赴那顿晚饭 · $47'],
  ['Sleep in','睡到自然醒'],['Spend the weekend by the sea · $180','去海边过周末 · $180'],
];
function term(s,i) {
  const defense=i===4 && (s.jobs.noSearch || careerPath(s)!=='academic');
  const prompt=defense?tr('Your lab can give you forty minutes for a mock defense. Your sleep debt is accruing compound interest.',
    '同门凑出了四十分钟，能陪你模拟一次答辩。你的睡眠债已经开始算复利了。'):local(planText[i]);
  return chapter('lab',termName('term'),prompt,{
    [extras[i]]:defense?tr('Rehearse the defense with the lab','找同门排练答辩'):local(normal[i]),
    sprint:[tr('Work weekends on the paper','把周末也拿来赶论文'),tr('Faster progress · less sleep','进度快，身体吃不消')],
    [weekends[i]]:[local(leisure[i]),tr('Keep weekends free this term','这学期留住周末')],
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
      const g=requirement(s,'prelim');
      return chapter('lab',title,tr(`A fifth-year scribbles on the back of your map. “Prelim, qual, defense. Same room. Keep this.”\nFor the prelim, you need ${g.need} course points.`,
        `师姐在校园地图背面写了三行。预考、资格考、答辩。“都在 214。地图别扔。”\n预考前，学院要求课程进度达到 ${g.need}。`),{
        class:tr('Foundations · 15 points','基础课 · 15 点进度'),
        pair:tr('Team project · 7 points and a classmate','双人课设 · 7 点，认识同学'),
        office:tr('Seminar · 7 points and faculty office hours','研讨课 · 7 点，认识授课教授'),
      },s.program.name);
    }
    case 'fund': return chapter('lab',title,tr('Your advisor needs the preliminary results section. A fellowship in your own name closes at midnight. Both forms ask how you manage your time.',
      '导师的基金本子缺前期成果。你自己的独立奖学金午夜截止。两份表都问你如何管理时间。'),{
        apply:tr('Apply for the portable fellowship','申请能带走的独立奖学金'),
        help:tr('Write the grant section for my advisor','替导师写基金申请'),
        paper:tr('Finish my own figure instead','留给自己的论文插图'),
      },tr('Research office','科研处'));
    case 'gap': return chapter('lab',title,b.safe?tr('Your advisor’s award ends in June. A line with your fellowship number sits beneath the empty payroll row.',
      '导师的经费六月到期了。空白工资栏下面，印着你的奖学金编号。'):tr('The grant is gone. Graduate Studies needs proof of support to renew your appointment.',
      '经费断了。学院说，要续聘就得交下学期的经费证明。'),{
        cover:tr('Use my fellowship','用自己的奖学金保住学籍'),
        teach:tr('Take the guaranteed teaching section','接下有保障的助教课'),
        bridge:[tr('Petition the chair for bridge funding','向系主任申请过渡经费'),tr('A refusal ends your PhD','被拒会结束读博')],
        exit:tr('Leave when funding ends','经费到期就离开'),
      },tr('Payroll','工资办公室'));
    case 'joint': return chapter('lab',title,tr(`${contactLabel(b)} sends a spreadsheet. “Maybe a few hours?” The first tab is called README_FINAL_7.`,
      `${contactLabel(b)} 发来一张表。“大概几个小时？”第一张工作表叫 README_FINAL_7。`),{
        paper:[tr('Sign on as a coauthor','一起写合作论文'),tr('Visibility and citations · costs research time','增加曝光和引用，占用自己课题的时间')],
        intro:tr('Ask for an industry introduction','请对方引荐业界朋友'),
        pass:tr('Keep this month for my own work','这个月留给自己的课题'),
      },tr('Inbox','收件箱'));
    case 'interrupt': return chapter('lab',title,tr('Saturday, 8:03. “Could we go through the slides? Ten minutes.” A shared folder appears. It contains four versions.',
      '周六 8:03。“方便过一下幻灯片吗？十分钟。”共享文件夹弹了出来。里面有四个版本。'),{
        protect:tr('Keep my plans. Offer Monday.','按原计划过周末，约导师周一聊'),
        cancel:tr('Cancel everything and join','取消安排，现在就上线'),
        delay:tr('Send comments now. Try again next weekend.','先发批注，自己的安排推迟一周'),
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
    case 'nextPaper': return chapter('lab',title,tr('Monday · “Just saw the decision! So happy for you. Go celebrate. Take a few days.”\nWednesday · “Any thoughts on the next one? I put a couple of baselines in the shared folder.”',
      '周一　“刚看到！太好了！这两天歇歇，去吃顿好的。”\n周三　“下一篇有想法了吗？我往共享盘里放了俩 baseline。”'),{
        replicate:tr('“I’ll run it tonight.”','“今晚就跑。”'),own:tr('Pitch my own question','说说自己想做的题目'),
        rest:tr('“Can we talk on Monday?”','“能等到下周一再聊吗？”'),
      },a+' · LabChat');
    case 'againPlease': return chapter('lab',title,tr('“Of the two baselines I sent you, which one did you want to run first?”',
      '“共享盘里我放了两个 baseline。你想先跑哪个？”'),{
        plan:tr('Pick one and get started','挑一个，开工'),
        refuse:tr('“I meant what I said.”','“我还是刚才那个意思。”'),
        minutes:tr('Put a smaller run and a date in writing','写下缩小的实验范围和交付日'),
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
