// Fast spoken prompts for the three "what next?" buttons. Name the action
// first. The exact academic title and its cards live in the optional editor.
import { local } from './reader-text.js';
import { openingWords } from '../data/pitch.js';
import { axes, followHand, startingPaper, tried, openPlan } from '../data/future-work.js';
import { draftSlide, canPresent } from '../data/thesis-story.js';

const ideas={
  robotics:[
    [['Borrow a robot arm','借台机械臂'],['Give it softer fingers','换只软爪'],['Send it to the warehouse','换仓库机器人'],['Let the kitchen bot try','让厨房机器人试试']],
    [['Point it at the sun','对着太阳试'],['Get it wet','往上洒水'],['Shake the camera','晃晃镜头'],['Make a mess','把桌子弄乱']],
    [['Watch it in slow-mo','慢放找破绽'],['Try a hundred times','再抓一百遍'],['Check the grip sensor','查查握力计'],['Let a labmate set a trap','让同门出盲题']],
  ],
  ml:[
    [['Run a tiny model','跑个小模型'],['Try cats vs. dogs','让模型认猫狗'],['Let the models vote','让模型投票'],['Predict my next click','猜我下一次点啥']],
    [['Reroll the seed','换个随机种子'],['Mix up the labels','故意标错几条'],['Use a tiny dataset','只给一点数据'],['Try next month’s data','换下个月的数据']],
    [['Read the mistakes','翻翻错题本'],['Run it from scratch','从头重跑'],['Remove a part','拆掉一个组件'],['Hide the model names','匿名打擂台']],
  ],
  nlp:[
    [['Ask if it’s a compliment','让模型分好坏话'],['Ask a chatbot','丢给聊天机器人'],['Translate the joke','试试翻译软件'],['Summarize the reviews','让模型总结差评']],
    [['Try sarcasm','说句反话'],['Cut out the context','只留最后一句'],['Switch languages mid-chat','中途换门语言'],['Add a smiley','加个微笑']],
    [['Ask two humans','找两人打分'],['Recheck the labels','重查标签'],['Change one word','只换一个词'],['Hide the author’s name','蒙上作者名']],
  ],
  systems:[
    [['Try the web server','换网站服务器'],['Check the queue','查查请求队列'],['Try the cache','测一下缓存'],['Try the cloud database','换云数据库']],
    [['Send everyone at once','让用户一起涌入'],['Unplug the cable','拔掉网线'],['Slow down one client','故意让一台卡住'],['Start it cold','刚开机就测']],
    [['Track a slow request','盯住最慢那条'],['Replay yesterday','重放昨天的流量'],['Add users until it breaks','加人加到崩'],['Try it on the lab site','拿组里网站试']],
  ],
  theory:[
    [['Color the dots','给点涂色'],['Pair the dots','给点配对'],['Find a path','换寻路算法'],['Split the graph','给图分组']],
    [['Erase one edge','擦掉一条边'],['Make two weights tie','让两条边同权'],['Renumber the dots','给点重新编号'],['Draw one extra edge','多画一条边']],
    [['Try four dots','先画四个点'],['List the cases','逐个情况试'],['Try the worst case','专挑最坏情况'],['Hunt for a counterexample','专找反例']],
  ],
  hci:[
    [['Have them check out','让人结个账'],['Have them search','让人搜篇论文'],['Have them book a room','让人订会议室'],['Send a survey','发份问卷']],
    [['Give them a shortcut','教个快捷键'],['Try a tiny screen','换块小屏'],['Interrupt them','中途打个岔'],['Turn on a screen reader','开读屏软件']],
    [['Watch a user','请真人上手'],['Replay the clicks','回放操作录像'],['Time each step','分步掐表'],['Follow them outside','去现场看看']],
  ],
};

const asides={
  robotics:[
    [['Refundable deposit, right?','押金能退吧？'],['The egg got a vote.','鸡蛋投了赞成票。'],['Free labor, plus shipping.','快递费能报销吗？'],['Hide the good china.','先收好碗。']],
    [['The lab has one window. Book it.','抢到靠窗的工位了。'],['Paper towels count as cheating.','擦干算作弊。'],['Coffee number six should do it.','第六杯咖啡没白喝。'],['Just use my desk.','用我工位，现成的。']],
    [['Lose a day to two seconds.','两秒的录像看一天。'],['Order more mugs.','杯子得批发了。'],['The sensor has tenure.','它比我先入组。'],['They brought a traffic cone.','他扛来个路锥。']],
  ],
  ml:[
    [['Fits on the GPU we actually own.','组里那张卡也跑得动。'],['Finally, a cute dataset.','看猫也算上班了。'],['The GPU bill is unanimous.','电费全票通过。'],['It’s “refresh.”','多半是刷新。']],
    [['Run 19 wants a recount.','第十九次申请复议。'],['My old spreadsheet will do.','用我原来那份就行。'],['Learn all twelve by name.','十二个样本全认识。'],['Tuesday was a great month.','上个月赢麻了。']],
    [['All of them.','看一眼就下班。骗你的。'],['See you after the weekend.','周末见。下个周末。'],['Please be an expensive part.','最好拆掉最贵那个。'],['No peeking at GitHub stars.','不准偷看星数。']],
  ],
  nlp:[
    [['Start with “interesting.”','先试试“很有想法”。'],['It’s already apologizing.','它先道了个歉。'],['Check if anybody laughs.','看还有谁笑。'],['Keep it under one sigh.','看完只能叹一口气。']],
    [['“Love a 7 a.m. meeting.”','“早八组会真好。”'],['Just “fine.”','就剩句“行吧”。'],['Half the lab does this.','组里每天都这样。'],['Make “Thanks” a threat.','把“收到”变成威胁。']],
    [['Roommates count, right?','室友算吗？'],['Past me was very confident.','当时的我可真敢标。'],['“A minor revision.”','把“改”换成“重写”。'],['Now grade your PI.','这回敢给导师打分了。']],
  ],
  systems:[
    [['It still lists me as a visitor.','我还是网页上的访客。'],['Find out who cut in line.','到底谁插队了？'],['Give yesterday another shot.','昨天的答案还能用吗？'],['Get the invoice first.','先看一眼账单。']],
    [['Conference deadline simulator.','模拟截稿前十秒。'],['On the test rig. Please.','记住，拔测试机的。'],['My laptop volunteers.','我电脑自愿报名。'],['No warm-up lap.','第一次也得算。']],
    [['Eleven seconds to kill.','有十一秒可以追。'],['Yesterday had a plot.','昨天那场有戏。'],['One more user, for science.','为了科学再加一个。'],['Avoid admissions week.','避开招生季就行。']],
  ],
  theory:[
    [['The marker budget clears.','经费刚够买彩笔。'],['At least they have dates.','点都有对象了。'],['Can it find the exit?','能找到毕业的路吗？'],['No group chat needed.','不用再建群。']],
    [['Call it a minor edit.','算一次小修。'],['Let the appendix decide.','附录又多一页。'],['Vertex 2 gets a fresh start.','二号点重新做人。'],['Tiny line. Huge appendix.','短短一横，附录十页。']],
    [['One napkin should do.','一张餐巾纸够了。'],['Famous last words.','“总共就两种。”'],['My specialty.','做最坏打算，我熟。'],['Ruin your own Friday.','亲手毁掉周五。']],
  ],
  hci:[
    [['Use the fake credit card.','记得用假卡。'],['Free PDF if they win.','找到就奖励全文。'],['Thursday has a 6 a.m. slot.','周四早六还有空。'],['Estimated time, allegedly.','“只需两分钟。”']],
    [['Whose time did we save?','省了谁的时间？'],['Find the hidden button.','按钮藏哪儿了？'],['“Got a sec?”','“在吗？”'],['“Button. Button. Button.”','“按钮、按钮、按钮。”']],
    [['Try not to point.','忍住，别指路。'],['Every single rage click.','看看连点了几次。'],['Lunch breaks excluded.','午休先掐掉。'],['The bus is now a lab.','公交车也算实验室。']],
  ],
};

export const quickTest=(s,words,i)=>local(ideas[s.player.profile.topic][i][words[i]]);
export const punchline=(s,words,i)=>local(asides[s.player.profile.topic][i][words[i]]);

// One handy default, including for people who never open the editor. A
// proposal trumps rotation. Otherwise avoid repeating the same comparison.
export function nextIdea(s) {
  const parent=!s.topicDesk && startingPaper(s);
  if(!parent) return;
  const hand=followHand(s,parent),start=((s.seed>>>0)+(s.journey?.sceneSet||0)+s.projects.length)%3;
  const fresh=axes.map(i=>hand[(start+i)%3]);
  const chosen=hand.find(i=>i.promised)||fresh.find(i=>!tried(s,i.words))||fresh[0];
  const automatic=!!(parent.pitch || openPlan(s));
  return {...chosen,from:parent.id,automatic};
}

// Use the very idea shown on screen. Never fill in, sign or overwrite
// an unfinished draft, and keep the player's signed choice authoritative.
export function suggestedPitch(s) {
  const idea=nextIdea(s);
  if(idea?.automatic) return {pitch:idea.words+'0',fromPaper:idea.from};
  const words=!idea && openingWords(s);
  return words?{pitch:words+'0'}:{};
}

// A player who has used pitch cards gets a ready-to-read opening. The
// underlying old save stays untouched until they actually take the exam.
export function preparedTalk(s) {
  const key=s.milestoneKind;
  if(s.stage!=='milestone' || !s.journey?.active || s.journey.slide!==undefined || !['proposal','defense'].includes(key) ||
    !s.projects.some(p=>p.pitch) || !canPresent(s,key)) return s;
  return {...s,journey:{...s.journey,slide:draftSlide(s,key)}};
}
