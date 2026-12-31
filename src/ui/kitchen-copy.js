import { tr,local } from './reader-text.js';
import { firstName,labmateById } from '../engine/state.js';

const house={
  knock:['The walls were thin enough to hear a whispered “go left.” You fell asleep before you found out if they did.',
    '午夜过后，隔壁只剩一声气音。“往左。”那局最后赢没赢，你睡着了。'],
  plugs:['Eight dollars bought you earplugs. You could still hear the exact moment the team lost.',
    '八美元的耳塞，听不清队里怎么商量战术了。倒是听得出哪边赢了。'],
  nights:['You had a favorite day of the week. On Mondays the good towel hook was yours.',
    '一周里最喜欢周一。早上进卫生间，挂毛巾最顺手的那个钩子一定空着。'],
  split:['Two names on the lease. Three toothbrushes. The third one paid $18.',
    '合同上两个名字，洗手台上三支牙刷。第三支牙刷本月交了 18 美元水电费。'],
  compare:['The price of your roommate’s home server came to $12 and an evening of hearing how much cheaper it was.',
    '室友自建服务器的成本，分摊到你头上是 12 美元，外加听了一晚上它有多省钱。'],
  pay:['For $46 you were offered half a hard drive. You’d have preferred half a shelf in the freezer.',
    '花了 46 美元，室友说可以分你一半硬盘。你其实更想要一半冷冻室。'],
  home:['“I owe you one.” You tried to peel the note off the fridge in one piece.',
    '冰箱上那张“欠你一次！”是上次帮室友开门换来的。纸边卷起来了，你没舍得扔。'],
  office:['The key hook went up the day your roommate paid $35 to get in. You remember what it cost without knowing the price of the hook.',
    '室友在门边装了个钥匙钩。钩子多少钱你忘了，忘带钥匙请人开门要 35 美元，你记得很清楚。'],
  laundry:['You went home to let your roommate in. They did your laundry. You still wear two different black socks together.',
    '你赶回去给室友开过一次门，室友替你洗过一次衣服。那两只不一样的黑袜子，从此就算一双了。'],
  dinner:['For once you both ate at the table. To make room, you stacked your laptops like two closed books.',
    '那天室友做了两人份的饭。为了腾出地方，你们把两台笔记本合上，像两本书一样摞在一起。'],
};

function groceries(s,p) {
  const who=p.ref && labmateById(s,p.ref);
  const name=who && firstName(who.name);
  if(p.key==='return' && name) {
    if(p.choice==='listen') return {
      title:tr('Slide six','第六页'),
      body:tr(`${name} cleared the passenger seat so you could buy rice. A few months later, the two of you started calling slide six “slide one.”`,
        `那天 ${name} 把副驾让给你和那袋米。几个月后，你们一起练报告。开场白改了三遍，最后把第六页搬到最前面，成了。`),
    };
    if(p.choice==='dinner') return {
      title:tr('Dinner, delivered','送到工位的晚饭'),
      body:tr(`${name} once gave you a lift. You sent dinner on rehearsal night. Of all the photos in that chat, you kept the one of the empty box.`,
        `以前 ${name} 开车捎你去买米。试讲那晚，你给对方点了晚饭。聊天记录里还留着一张空饭盒的照片。`),
    };
    if(p.choice==='pass') return {
      title:tr('“No worries”','“没事没事”'),
      body:tr(`${name} had made room for you in the car. That night you couldn’t make room in your calendar. Somebody in the group chat typed for a long time.`,
        `当初 ${name} 特地给你腾了个座位。这回轮到你帮忙彩排，你却没空。聊天框里那句“没事没事”，对方打了两分钟。`),
    };
  }
  if(p.choice==='carry') return {title:tr('Halfway home','半路那条长椅'),
    body:tr('The bags left two red lines across each palm. You waited on the bench until the lines faded, then picked up the bags again.',
      '两只手心都勒出了红印。你坐在长椅上，看着它们慢慢变浅，又把袋子拎了起来。')};
  if(p.choice==='delivery') return {title:tr('You saved $1.20','本单已省 1.20 美元'),
    body:tr('Delivery was $18. The first thing you did with the hour you bought was sit on the kitchen floor.',
      '配送花了 18 美元。省下来的那一个钟头，你先在厨房地上坐了一会儿。')};
  if(p.result==='full') return {title:tr('Four seats','四个座位'),
    body:tr('There was no room in the car. There was room for a small bag of rice on your lap, all the way home.',
      '车里坐满了。回程的公交上，膝盖上刚好放得下一小袋米。')};
  if(p.result==='lift' && name) return {title:tr('The passenger seat','副驾'),
    body:tr(`${name} cleared a seat for you. You bought a bag of rice that lasted longer than some of your projects.`,
      `${name} 那天捎你买了袋大米。米还没吃完，组里已经砍掉了三个项目。`)};
}

export function kitchenCopy(s,p) {
  if(p.kind==='groceries') return groceries(s,p);
  if(p.kind==='flatmate' && Object.hasOwn(house,p.choice)) return {
    title:p.key==='favor'?tr('I owe you one','欠你一次'):tr('Rent, divided by two','合租以后'),
    body:local(house[p.choice]),
  };
  if(p.kind==='neighbor') {
    const body=p.choice==='manager' && p.result==='awake'?
      tr('At nine the office asked if the music was still playing. In your head, yes. You knew both verses by then.',
        '早九点，物业问音乐还在放吗。还在。在你脑子里。第二段歌词也会背了。'):
      p.result==='quiet'?tr('When the music stopped you could hear the fridge again. You never knew how fond you were of that sound.',
        '音乐停了。又能听见冰箱的动静了。原来自己还挺喜欢这个声音。'):
      p.choice==='avoid'?tr('You took a pillow to the couch. The bass got there first.',
        '你抱着枕头去了沙发。低音已经先到了。'):
      tr('You forgot the title of your morning presentation. You still know the chorus from upstairs.',
        '第二天早上汇报的题目，早忘了。楼上那首歌的副歌，倒是还会唱。');
    return {title:tr('1:43 a.m.','凌晨 1:43'),body};
  }
}
