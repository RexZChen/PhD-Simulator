import { monthOf } from '../data/calendar.js';
import { local } from './reader-text.js';
import { past } from '../data/degree.js';
import { esc } from './helpers.js';

// One other subject line in Overlook. Nothing here can collect a fee,
// disclose an unopened decision, or require acknowledgment to advance.
const sources={
  housing:['Leasing office','公寓管理处'],intl:['International office','国际学生办公室'],
  dept:['Department list','全系邮件组'],parking:['Parking services','停车管理处'],
  library:['Library','图书馆'],facilities:['Facilities','后勤处'],payroll:['Payroll','工资科'],
  home:['Home','家里'],flat:['Your roommate','室友'],friend:['Friday lunch','周五饭搭子'],
};
const inbox=[
  ['housing','Renew by Friday for next summer. Your summer funding letter is due in May.',
    '房东要你周五前决定明年暑假续不续租。系里说，暑假发不发工资，明年五月才知道。'],
  ['facilities','Sorry for the interruption. The fire alarm test scheduled for 8 a.m. will now take place at 7:50.',
    '原定上午八点测试消防警报。为了不打扰大家，提前到七点五十。'],
  ['parking','Your waitlist position has improved. You are now 351st for a space near the lab.',
    '您在实验楼停车证候补名单上的位置有变动。恭喜，现排在第 351 位。'],
  ['dept','Has anybody seen the seminar clicker? The little red dot works but the rest of the clicker is missing.',
    '谁拿了报告厅的翻页笔？接收器还插着。今晚的主讲人每换一页都得拍一下手，请第一排同学按键盘。'],
  ['housing','A package was left at your door. The photo shows a door with a wreath. You don’t have a wreath.',
    '包裹已送达。照片里门上挂着一个花环。你家门上没有花环。'],
  ['library','The book you requested in September is available. You have until 4 p.m. to collect it. Sent at 3:58.',
    '九月预约的书到了。请于今日 16:00 前领取。发送时间 15:58。'],
  ['dept','Our campus has earned a third star for student happiness. The two new benches were a big help.',
    '本校学生幸福度升至三星。感谢大家上月投票，在两栋楼间增设了两条长椅。另附《禁止在长椅上躺卧的通知》。'],
  ['payroll','Your direct deposit was approved. We’ve mailed a check to confirm.',
    '工资已改为银行直存。为确认变更，首笔仍以纸质支票寄出。'],
  ['facilities','The “Door open too long” alarm on the accessible entrance has been fixed. The door is next.',
    '无障碍入口的警报器修好了，门打不开就会响。下周修门。'],
  ['library','You’re first in line for Study Room B. Estimated wait time · 1 dissertation.',
    'B 自习室，您前面还有 1 人。对方在写毕业论文。'],
  ['home','“Is that the same mug? You had that mug the last time you called.”',
    '“还用那个杯子呢？上回视频也是那个杯子。”'],
  ['dept','The fridge has been cleaned. A key, two forks and a USB drive are with the front desk.',
    '公共冰箱已清理。请失主来前台领取钥匙一把、叉子两枚、U 盘一个。'],
  ['housing','A maintenance worker may enter between 9 a.m. Monday and 5 p.m. Thursday. Thank you for narrowing down a time.',
    '维修师傅将在周一上午九点至周四下午五点之间上门。感谢您预约具体时段。'],
  ['parking','The bus stop outside the lab has moved. The map is on the sign at the new stop.',
    '实验楼外的校车站搬了。新地址请看新站牌上贴的路线图。'],
  ['dept','Remaining pizza in Room 214. Correction · remaining pizza boxes in Room 214.',
    '214 室还有披萨。更正，214 室还有披萨盒。'],
  ['home','“We planted the seeds you sent. Look.” Three photos. The last one is a thumb.',
    '“你寄来的种子长出来啦，快看。”三张照片。最后一张是手指头。'],
];
const away=[
  ['intl','“If your address hasn’t changed, confirm it here.” Two minutes later, “Please only use this form if your address has changed.”',
    '“住址没变也请点此确认。”两分钟后，“没有变更的同学，请勿填写此表。”'],
  ['intl','Please write your name exactly as it appears in your passport. This field accepts 12 characters.',
    '请按照护照上的拼写填写姓名。此栏最多接受 12 个字符。'],
  ['intl','Travel signatures moved to the new building. The old office still has the little globe you used to spin while waiting.',
    '办出入境签字的窗口搬走了。旧办公室还摆着那个小地球仪，以前每排十分钟队，都够你转一圈世界。'],
  ['payroll','The portal wants the dates of your last three entries. Your camera roll has a photo of airport carpet for each one.',
    '系统要填最近三次入境日期。你翻开相册就找到了。每回落地报平安，你拍的都是机场那张花地毯。'],
  ['intl','Welcome back from break. Today’s drop-in hours are by appointment.',
    '欢迎返校。今天的免预约咨询，请提前预约。'],
  ['home','“Send the dates when you know. I won’t buy a ticket. I’m just looking.”',
    '“你哪天能回来，定了就说一声。我不买票，就看看。”'],
  ['intl','Bring a printed copy of the barcode. The printer in the lobby works again, but it can’t do the black stripes.',
    '请携带纸质条形码。大厅的打印机可以用了，就是印不出黑条。'],
  ['intl','Your document is ready for pickup. Someone has added “yes, in person” to the subject line.',
    '文件已备好，请来领取。标题手动加了一句“是的，得本人来”。'],
];

export function sideLetter(s) {
  if(s.phase!=='playing' || !s.program) return '';
  const n=s.month, winter=[12,1].includes(monthOf(n));
  const shared=s.flags.roommate || s.lifeCooldowns?.roommate;
  const recent=past(s,'flatmate');
  if(shared && recent?.key==='wall' && n>recent.month && n<=recent.month+4)
    return ['flat','“Tyler just got the job!!” You know Tyler entirely through a wall.',
      '“泰勒找到工作了！！”室友打了几个月游戏，你隔着墙认识了整支队伍。看见消息也跟着高兴了。'];
  if(shared && n%7===4) return ['flat','“Which chili crisp is yours? Never mind. Found my initials.”',
    '“哪瓶老干妈是你的？哦没事，看见我名字了。”'];
  if(s.flags.dog && n%6===4) return ['housing','“Can Major come downstairs? The maintenance team misses him.”',
    '“大修能下楼一趟吗？维修组的人想它了。”'];
  if(s.flags.cat && n%6===4) return ['housing','“Photo attached. Is this your cat in the window of 3B?” You live in 2B.',
    '“见附件。3B 窗口这只猫是你家的吗？”你住 2B。'];
  if(s.player.profile.international && !s.program.country && !s.flags.remoteTerm && !s.program.visiting && (n+s.seed)%3===1)
    return away[(Math.floor(n/3)+s.seed)%away.length];
  if(s.story?.choices?.[0]===0 && winter && n>10 && n%4===0)
    return ['friend','“If you’re staying over break, we have a table. Bring a bowl.”',
      '“假期留校的来我这儿吃饭。桌子够大，碗得自带。”'];
  const options=n<4?inbox.filter(m=>!['library','home'].includes(m[0])):inbox;
  return options[(n+Math.imul(s.seed,7)>>>0)%options.length];
}

export function everydayMail(s) {
  const item=sideLetter(s);
  if(!item) return '';
  const [from,en,zh]=item;
  const role=from==='home'?'home':from==='friend'||from==='flat'?'friend':'office';
  return `<p class="j-feed-line j-other-mail"><strong class="ink-${role}">${esc(local(sources[from]))}</strong> ${esc(local([en,zh]))}</p>`;
}
