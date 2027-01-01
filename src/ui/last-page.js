import { tr, local } from './reader-text.js';
import { companion } from '../data/pets.js';
import { turningPoint } from '../data/yearbook.js';

// English and Chinese keep the same memory, but can let a different word
// do the work. The line underneath the photograph stays small.
const lines={
  revision:[
    ['Please disregard','请以此封为准'],
    ['You can still recite the first line of both emails.','那两封邮件的第一句话，你到现在都背得出。'],
  ],
  withdrawn:[
    ['Fourteen minutes','十四分钟'],
    ['Long enough to tell everyone. You still have the first attachment.','足够往家里打一个电话。第一封信的附件，你没舍得删。'],
  ],
  answer:[
    ['The second interview','第二场面试'],
    ['You’d prepped for that question. The good answer came to you on the way home.','题目见过，答案也背熟了。回去的路上，你忽然想到另一种答法。'],
  ],
  application:[
    ['Weather in another city','另一座城市的天气'],
    ['You deleted the city from your weather app. You still know what a room costs there.','你把那座城从天气里删了。那边一间卧室的月租，你还记得。'],
  ],
  late:[
    ['The start date','入职那天'],
    ['You were still enrolled. Someone else was finding the break room at the job you’d accepted.','原定入职那天，你还没毕业。接了这份工作的人大概已经知道茶水间在哪儿了。'],
  ],
  offer:[
    ['An opening','空出来的位置'],
    ['You gave up the offer. The calendar kept the start date.','那份工作你没去成。到了那天，日历还是准时提醒了你。'],
  ],
  split:[
    ['A number you know','删掉的联系人'],
    ['You can still type their phone number without looking.','分开后你换过几次手机。那串号码，闭着眼也按得出来。'],
  ],
  fund:[
    ['The last paycheck','最后一张工资单'],
    ['For years you checked the amount. Near the end you checked the pay period first.','以前只看最右边的数字。后来，每次都先看起止日期。'],
  ],
  border:[
    ['The return ticket','返程票'],
    ['The reservation says round trip. Your desk is still set up for Monday.','机票上写的是往返。周一要用的东西，还在工位上。'],
  ],
  move:[
    ['The other office','换导师那天'],
    ['You rehearsed the introduction in the elevator. Was there someone else you could have asked?','上楼找新导师时，你在电梯里背了三遍自我介绍。那层楼还有几位老师也在招人。'],
  ],
  vote:[
    ['Outside 214','214 室外'],
    ['On the stairs you finally have an answer short enough to say in one breath.',
      '走到楼梯口，你终于想到了一个能一口气说完的答案。'],
  ],
  cutoff:[
    ['Two dates','截稿日和放榜日'],
    ['You put the submission deadline on the fridge in big letters. The decision date was in fine print.',
      '冰箱上贴了截稿日期。你当初要是也把下面那行“预计公布结果”圈起来就好了。'],
  ],
  short:[
    ['A deadline in ink','最后期限'],
    ['You used to have to scroll for a while to find this date on your calendar.','刚把这个日期存进日历的时候，往后翻了好久才翻到。'],
  ],
  masters:[
    ['One word shorter','少一个字'],
    ['You wrote “just a master’s.” Then you crossed out the first word.','你写下“只拿了个硕士”。然后把“只”字划掉了。'],
  ],
  favor:[
    ['Still on the list','名单里还有你'],
    ['The first call got you the job. The second put you back on duty at Friday lab meetings.','一通电话，帮你找到了工作。又一通，把你排回了组会的值日表。'],
  ],
  disclosed:[
    ['Off the record','这事就咱俩知道'],
    ['You remember what you told your advisor in confidence. You also remember which parts they quoted.','那次跟导师说的悄悄话，你还记得。导师挑了哪几句讲给别人听，你记得更清楚。'],
  ],
  letters:[
    ['One more reminder','最后一次催信'],
    ['You could refresh the portal all day. It still took a professor to check that last box.','系统里还差一封推荐信。催信已经发到第三封了。'],
  ],
  withheld:[
    ['Two signature lines','两处签名'],
    ['You found someone to sign the first one. You knew exactly whose name was missing from the second.',
      '换了答辩主席，总算有人给你签了字。求职材料里，还是少了导师那封推荐信。'],
  ],
  file:[
    ['The other tabs','另外两个标签页'],
    ['Your browser offers to restore all three tabs. For a moment it’s still November.',
      '浏览器问，要恢复上次关闭的三个标签页吗？有那么一秒钟，又是十一月。'],
  ],
  video:[
    ['The twenty-first minute','第二十一分钟'],
    ['About a minute after everyone left the call, you had the perfect answer to question one.',
      '六个小方框都消失了。过了一分钟，你忽然知道第一道题该怎么答。'],
  ],
  campus:[
    ['One free hour','空出来的那一小时'],
    ['For an hour you walked around campus knowing which door would be yours. You still know the room number.',
      '到校面试那天，你把校园逛了一圈。要是真来这儿上班，连办公室的门牌号都记好了。'],
  ],
  second:[
    ['The other job title','另一个职称'],
    ['The application folder still says “Assistant Professor.” For a while, so did the shipping label on your boxes.',
      '投简历的文件夹还叫「助理教授」。搬家时，差点照着写在纸箱上。'],
  ],
  weekend:[
    ['That Saturday','那一个周六'],
    ['The plan fell through. You’d kept the whole afternoon free.','那天没能赴约。翻回日历，整个下午还给对方留着。'],
  ],
  leash:[
    ['The six o’clock bus','六点那班车'],
    ['You kept the photo from the dog walker. Major was looking for you.','帮你遛狗的人发了张照片。你家大修坐在车站，盯着每个下车的人。'],
  ],
  call:[
    ['“After the deadline”','“等交完这篇”'],
    ['You know exactly which paper you meant. You’re less sure they do.','你记得当时说的是哪一篇。对方还记得吗？'],
  ],
  sunday:[
    ['Sent on Sunday','发于星期天'],
    ['The degree was already yours. Who were you still writing that update for?','学位都到手了。那封周报，你到底还在写给谁看？'],
  ],
  list:[
    ['1.','一、'],
    ['Your first act as a doctor was to start another to-do list.','当上博士以后，你做的第一件事，是新建了一张待办清单。'],
  ],
  rest:[
    ['An empty Saturday','一整个空白的周六'],
    ['You could finally sleep in. You woke up at the usual time.','那天终于可以睡懒觉了。你还是在原来那个点醒了。'],
  ],
  open:[
    ['“Other”','「其他」'],
    ['The exit survey gave you one line to describe the rest of your life.','去向调查只给“其他”留了一行。你删了三遍，还是没把打算干的事写完。'],
  ],
  elsewhere:[
    ['A different address','另一个寄件地址'],
    ['You still have the offer letter. Sometimes you picture the view from that desk.','录用信还留着。好几年里，你都能想象出那张办公桌望出去的样子。'],
  ],
  chair:[
    ['“At one.”','“一点可以。”'],
    ['You’d already typed “Sure, I can come now.” Changing it to “At one” got you to lunch.','导师回了“一点可以”。你把打好的“我这就来”删掉，安心吃完午饭。'],
  ],
  stairs:[
    ['A coat on a chair','椅背上的外套'],
    ['You went upstairs. For the rest of that first lunch, somebody saved you a seat.','你上楼找导师了。朋友把外套搭在空椅子上，一直替你占到散席。'],
  ],
  desk:[
    ['The key','那把钥匙'],
    ['For a while, almost everything you owned would fit under a desk.','有一阵子，你的全部家当几乎都塞得进一张桌子底下。'],
  ],
};
export function reflection(s) {
  const {theme,index}=turningPoint(s);
  if(theme==='animal') {
    const name=local(companion(s)?.name);
    return {theme,index,title:name,body:tr(`${name} never learned what you studied. You got a welcome every time you came home.`,
      `${name} 至今也没搞明白你研究什么。可你每次回家，照样有人来迎。`)};
  }
  const [title,body]=lines[theme];
  return {theme,index,title:local(title),body:local(body)};
}
