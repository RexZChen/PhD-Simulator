import { pitchCards } from './topic-cards.js';

// The method comes back when the work starts. A different part of the pitch,
// the condition we chose to test, comes back when the first reports arrive.
const notebooks={
  robotics:[
    ['At one frame per click, it takes all morning to watch two seconds of video.',
      '按一下，放一帧。两秒的录像，看到午饭时间。'],
    ['Trial 100 is a success. The bin labeled “unsuccessful” won’t close.',
      '第一百次，抓稳了。装失败样品的箱子已经盖不上了。'],
    ['“Grip confirmed,” says the sensor. You rewind the video. The hand is empty.',
      '传感器说抓稳了。你倒回去看了一遍录像，手里是空的。'],
    ['You ask a labmate to set up a blind trial. They bring a traffic cone.',
      '让同门准备盲测，没说拿什么。人家扛回来一个路锥。'],
  ],
  ml:[
    ['You open the mistakes one by one. By lunch you can guess the wrong answer too.',
      '一条一条看错例。到中午，连模型会答错成什么你都猜得出来了。'],
    ['You delete the cache and run it again. Welcome back, baseline.',
      '清空缓存，从头重跑。熟悉的基线成绩又回来了。'],
    ['You take out the component you spent a semester on. The score goes up.',
      '拆掉做了一学期的那个组件。分数涨了。'],
    ['The winner is Model B. You check the key twice. Nobody in this lab wrote Model B.',
      '盲测赢的是 B。你核对了两遍，B 是隔壁组的。'],
  ],
  systems:[
    ['You trace one request across five machines. Four are waiting for the fifth. The fifth is on a different clock.',
      '一条请求跑过五台机器。四台等第五台，第五台的表慢了十秒。'],
    ['You replay yesterday’s traffic at 2 a.m. The on-call engineer texts, “Again?”',
      '凌晨两点重放昨天的流量。值班同学发来两个字：“又来？”'],
    ['The service survives ten thousand users. The dashboard gives up at nine hundred.',
      '服务扛住了一万名用户。监控面板撑到九百就挂了。'],
    ['You test on the lab website. Your advisor checks it for the first time in three years.',
      '拿实验室网站试一下。导师三年来第一次点开主页，赶上了。'],
  ],
  nlp:[
    ['Your two readers disagree. The tie-breaking vote costs another $15 gift card.',
      '两个人给了相反的分。请第三个人来裁决，又得掏十五刀礼品卡。'],
    ['You check who labeled the hardest example. It was you, on both sides of the dispute.',
      '翻出争议最大的那条。两次标注都是你做的，隔了个周末。'],
    ['You change one word. The prediction flips. You change it back. It stays flipped.',
      '换一个词，预测结果反了。把词换回去，结果没回来。'],
    ['You strip the names for the blind test. Someone recognizes your em dash.',
      '盲测前把名字全删了。有人凭那个破折号认出了你。'],
  ],
  theory:[
    ['You try four vertices before lunch. You’re still on four vertices after dinner.',
      '午饭前，先拿四个点试试。晚饭后，纸上还是这四个点。'],
    ['You label the cases A through D. At midnight you draw a small, expensive E.',
      '一开始分了甲乙丙丁四种情况。半夜，你在旁边补了个“戊”。'],
    ['You spend a day drawing the worst graph you can think of. Your advisor draws a worse one in the margin.',
      '花一天画出最坏的情况。导师在页边顺手画了个更坏的。'],
    ['You offer coffee for a counterexample. Before the meeting ends, you owe two coffees.',
      '你说谁找到反例就请谁喝咖啡。组会还没散，已经欠了两杯。'],
  ],
  hci:[
    ['The first participant asks if they failed. You explain that the interface is taking the test.',
      '第一位受试者问自己是不是没及格。你赶紧解释，今天考的是界面。'],
    ['You watch a cursor hover for eight seconds. At second nine, the participant closes the tab.',
      '鼠标在按钮上悬停了八秒。第九秒，受试者把网页关了。'],
    ['Step one takes twelve seconds. Ten of them are spent finding step one.',
      '第一步用了十二秒。前十秒在找第一步在哪。'],
    ['You take the study off campus. Your first participant asks why anyone would use this.',
      '终于把实验搬出校园。第一个路人就问：“这东西谁会用啊？”'],
  ],
};
const promises={
  ml:['beat the baseline','能超过基线'],
  systems:['respond on time','能及时响应'],
  theory:['give a valid result','能给出正确结果'],
  nlp:['get the tone right','能判断对语气'],
  robotics:['get a firm grip','能抓稳'],
  hci:['save time','能节省时间'],
};
export function firstCheck(p) {
  return notebooks[p.topic][p.pitch[2]];
}
export function pitchClaim(p) {
  const [subject,issue]=pitchCards(p.topic,p.pitch);
  const [en,zh]=promises[p.topic];
  return [
    `${subject.name[0]} always ${en} ${issue.when.toLowerCase()}.`,
    `${issue.context}，${subject.name[1]}一定${zh}。`,
  ];
}
