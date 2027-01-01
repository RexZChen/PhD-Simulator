// Some favours might go nowhere. Only the cost is shown before the tap.
// Outcome 0 is a hit, 1 falls flat, 2 backfires. Nothing touches a review,
// a submission or an offer, even when the student gets a little carried away.
const gamble=(id,name,energy,outcomes)=>({id,name,effects:{energy:-energy},outcomes,
  risk:['Might backfire','可能翻车']});
export const flattery=[
  gamble('obscure',['Compliment my PI’s obscure early paper','组会上猛夸导师的冷门论文'],4,[
    [{trust:11,satisfaction:15},'“You read the appendix?” Your PI digs out the original notebook. You get forty uninterrupted minutes. This has never happened.',
      '“你连附录都读了？”导师翻出当年的实验本，单独给你讲了四十分钟。'],
    [{},'“Oh, that one. I was sixth author.” Next slide.',
      '“哦，那篇。我是六作。”下一页。'],
    [{trust:-6,satisfaction:-4,stress:4},'“Then what did you think of the correction?” You had stopped at the abstract.',
      '“那你觉得后面那份勘误怎么样？”你只读了摘要。'],
  ]),
  gamble('quote',['Quote my PI on the title slide','把导师名言印在组会幻灯片首页'],3,[
    [{trust:10,satisfaction:14},'Your advisor takes a photo. That afternoon the quote goes up on the lab website, with your diagram.',
      '导师掏出手机拍照。下午那句话就上了课题组主页，配的是你的图。'],
    [{},'“Did I say that?” Nobody risks answering.',
      '“这话是我说的？”满屋子人，没一个敢接。'],
    [{trust:-4,satisfaction:-6},'“That was a referee report. I was reading it out loud because it made me angry.”',
      '“那是审稿人说的。我当时念给你听，是觉得太离谱了。”'],
  ]),
  gamble('tribute',['Nominate my PI for a mentoring award','提名导师拿最佳指导奖'],5,[
    [{trust:12,satisfaction:14},'You mention the day they stayed to fix the demo. They send you a photo of that duct-taped cable, still in use.',
      '你写了导师帮你抢修演示的事。导师拍了张照片发来。那根缠满胶带的线还在用。'],
    [{},'The nomination is anonymous. A detail you wish you’d noticed before you wrote three pages.',
      '提交完，你才看到页脚那行小字。「本次提名全程匿名。」三页马屁，白拍了。'],
    [{trust:-3,satisfaction:-5,stress:4},'The award requires a teaching statement. Your PI has to write six pages by Friday.',
      '评奖还要交教学理念。导师本人得在周五前写满六页。'],
  ]),
  gamble('fan',['Ask the first question at my PI’s talk','导师讲完就举手，先夸再问'],4,[
    [{trust:11,satisfaction:13},'You ask about the result they ran out of time to show. Your PI has six backup slides ready, starting with “Glad you asked.”',
      '你问起刚才超时没讲完的结果。导师等的就是这句，连翻六页备用幻灯片。'],
    [{},'The moderator stops you after the compliment. “Let’s take a question from outside the lab.”',
      '夸完刚要提问，主持人抢了麦。“我们留一点时间给外组同学。”'],
    [{trust:-5,satisfaction:-5},'Your PI leans into the microphone. “We went over this on Tuesday.”',
      '导师凑近话筒。“周二组会讲过这个。”'],
  ]),
];
export const chances={
  thread:[
    [{academicCapital:11},'Three labs bookmark the notes. One invites you to present the next paper.',
      '三个组收藏了你的笔记。有个组请你下次过去讲。'],
    [{},'Two likes. Both from accounts you use for testing.','两个赞，都是你自己用来测试的小号。'],
    [{stress:4},'The author replies with a correction. The correction gets shared 80 times.',
      '原作者来纠错了。那条纠错被转了八十次。'],
  ],
  praise:[
    [{hope:8},'“Beautiful argument.” You print it out and put it on the fridge.',
      '“这个证明真漂亮。”你打印出来贴上冰箱。'],
    [{},'No results. You search “fine” and find six parking tickets.',
      '没搜到。改搜“不错”，跳出一封“成绩不错，但很遗憾”。'],
    [{hope:-3},'“Good writing, wrong answer.” You clear the search history.',
      '“写得好，可惜结论是错的。”你清掉了搜索记录。'],
  ],
  study:[
    [{money:64},'A participant cancels. You get the spot, the $64, and a lingering distrust of red squares.',
      '有人临时放鸽子，你替补上场，挣了 64 美元。从此看见红方块就想按空格。'],
    [{},'You are in the same department as the researcher. Excluded for knowing too much.',
      '跟主试同一个系，知情太多，被排除了。'],
    [{money:10},'You don’t qualify. The lab pays $10 for the screening.',
      '筛查没通过。实验室还是给了十美元跑腿费。'],
  ],
};
