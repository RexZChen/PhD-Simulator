import { toteVisit } from '../data/grocers.js';
import { castTranslator, playerName } from '../i18n/people.js';
import { tableMemory } from './roots.js';
import { tr,local } from './reader-text.js';
import { caseFor } from '../data/thesis-story.js';
import { numberOf, labelOf } from './future-work.js';
import { stripOf } from './thesis-copy.js';
import { pitchCards } from '../data/topic-cards.js';
import { money } from './helpers.js';
import { travelCard } from './footprint.js';
import { recordOf } from '../data/yearbook.js';
import { fridayEnding } from '../data/story.js';
import { companion } from '../data/pets.js';
import { kitchenMemory } from '../data/kitchen.js';
import { purchaseMemory } from '../data/purchase-memory.js';
import { kitchenCopy } from './kitchen-copy.js';
import { shortLabel, SHORT } from '../data/calendar.js';
import { applicantReply } from '../data/ordinary.js';
import { schools } from '../data/catalog.js';
import { schoolName } from '../i18n/companies.js';
import { reflection } from './last-page.js';
import { endingCopy } from './ending-copy.js';
import { endingEcho } from './echoes.js';
import { applicationReview } from './references.js';
import { historyTitle } from './chapter.js';

function mail(s,k) {
  const count=k.schools;
  const note=k.corrected?tr('One of the people who wrote “Congratulations!” would like to recall their message.',
    '给你发过“恭喜”的人，想撤回一条消息。'):
    k.reused?tr(`You used an old answer ${k.reused===1?'once':k.reused+' times'}. You even practiced the pause to think.`,
      `有 ${k.reused} 道题照上次答了。连“嗯，我想想”都练过。`):
    k.interviews?tr('You learned to make eye contact with a tiny green light.', '练了好久，终于能深情地望着摄像头旁边的绿点。'):
    tr('For a while you knew the exact minute the mail app stopped syncing.', '有一阵子，你知道邮箱上一次同步是几点几分。');
  return {kind:'mail',label:tr('Sent mail','已发送'),big:count,
    title:tr(count===1?'application':'applications','份申请'),body:note,stats:[
      ['talk',k.interviews,tr('Interviews','面试')],
      ['question',k.questions+k.reused,tr('Questions','面试题')],
      k.schools && s.journey.pages.some(p=>p.paid!=null)?['cash',money(k.fees),tr('Fees paid','实付申请费')]:
        ['mail',k.mail,tr('Letters read','拆开的信')],
    ]};
}
function slideMemory(s) {
  const slide=s.journey.pages.findLast(p=>p.kind==='exam' && p.key==='defense')?.slide;
  if(!slide) return '';
  const {prior,answer,contrast}=caseFor(s,slide);
  if(answer && slide.ids.includes(answer.id)) {
    const start=labelOf(s,prior.ids[2]),end=numberOf(s,answer);
    return tr(`The footnote in ${start} grew up to be ${end}. At the defense you put the two figures side by side.`,
      `${start} 里没讲完的那句话，后来写成了 ${end}。答辩那天，两张图终于放在了一起。`);
  }
  if(contrast && slide.lens===1) {
    const [a,b]=contrast.map(p=>numberOf(s,p));
    return tr(`${a} and ${b} disagreed. You gave them equal time. The author of both studies was in the room.`,
      `${a} 和 ${b} 的结论打了一架。两边的一作都到了场。占了一个座位。`);
  }
  const numbers=stripOf(s,slide);
  return prior?tr(`${numbers}. You kept the first slide from your qual. It made a great “What changed?” slide.`,
    `${numbers}。你留着开题报告第一页。答辩时换了个标题，「后来为什么改题」。`):
    tr(`${numbers}. It took years to fit those three papers on one slide.`,
      `${numbers}。把这三篇塞进一页幻灯片，用了好几年。`);
}
function work(s,k) {
  const revisions=k.again;
  const studies=s.journey.pages.filter(p=>p.kind==='labLoop');
  const pin=s.journey.purchases?.some(o=>o.id==='pin');
  const idea=s.projects.find(p=>p.pitch && p.status==='Accepted') || s.projects.find(p=>p.pitch);
  const cards=idea && pitchCards(idea.topic,idea.pitch);
  const note=cards?tr(
    `“${cards[0].name[0]}.” “${cards[1].name[0]}.” “${cards[2].name[0]}.” Three index cards. That’s how it started.`,
    `「${cards[0].name[1]}」「${cards[1].name[1]}」「${cards[2].name[1]}」。当时只占三张小卡片，后来占满了一块硬盘。`):
    pin?tr('The little red dot followed you out of the building. For six dollars, they made it a pin.',
      '那个红点跟着你走出了这栋楼。花了六美元，做成了一枚徽章。'):
    studies.length>1 && s.milestones.graduated?
      studies.some(x=>x.choice==='rush')?tr('Slide twelve. The red dot under “Future Work.” For once that section can stay empty.',
        '第一次组会那张图里有个红点。你到答辩那天才把它挪进“未来工作”。'):
      tr('There it was on the last slide, the red dot from your first lab meeting. Nobody asked you about it.',
        '答辩那天，第一次组会上的红点还在。散会了，居然没人问。'):
    studies.length>1 && !s.milestones.graduated?
      tr('The red dot is still in the top right corner. Someone else will get the pointer on Wednesday.',
        '红点还在右上角。下个星期三，翻页笔会递到别人手里。'):
    revisions?
    tr(`${revisions===1?'One of them took':revisions+' of them took'} more than one try. On your CV each gets exactly one line.`,
       `其中有 ${revisions} 篇投了不止一次。写进简历，每篇刚好一行。`):
    k.accepted && k.rejected?tr('Acceptances and rejections both open with “Thank you for your submission.”',
      '两种来信的第一句都一样。“感谢您的投稿。”'):
    k.accepted?tr('The final version is on your laptop. So is final_v2_USE_THIS_ONE.',
      '电脑里有个终稿。旁边还有个「终稿2_交这个」。'):
    k.rejected?tr('You can spot a rejection from the length of the email preview.',
      '后来，光看锁屏通知有几行，你就知道是拒信。'):
    tr('The form asked how many papers got in. It left no space for how much work you did.',
      '你做过的那些事，这一栏没问。');
  return {kind:'work',label:'OpenRegret',big:k.accepted,title:tr(k.accepted===1?'paper accepted':'papers accepted','篇录用'),
    body:slideMemory(s)||note,stats:[
      ['cross',k.rejected,tr('Rejections','拒稿')],
      ['together',k.collaborations,tr('Joint papers','合写论文')],
      ['cite',k.cites,tr('Citations','总引用')],
    ]};
}
function unspent({id,month,day,time}) {
  const date=tr(`${SHORT[month-1]} ${day}, ${time}. `,`${month} 月 ${day} 日，${time}。`);
  if(id==='friend') return date+tr('The walk is still on the calendar. You copy it to your personal account.',
    '约好的散步还在日历里。你把它转到了私人邮箱。');
  if(id==='break') return date+tr('Your last appointment says “Time off.” You delete the end time.',
    '日历上还留了一格「留给自己」。你把结束时间删了。');
  if(id==='practice') return date+tr('“Send progress update.” You let the reminder ring all the way through.',
    '「写进度邮件」。第一次听完了整段提示音。');
  return date+tr('Your file closed before the next reminder. The calendar gave you two hours back.',
    '学籍已经到期。两小时后，日历提醒你去实验室。');
}
function meetings(k) {
  const note=k.unspent?unspent(k.unspent):k.lost?tr(`“Five minutes?” You lost ${k.lost*2} hours you’d set aside for something else.`,
      `导师说“就五分钟”。这些年，因为这句话取消的私人安排一共 ${k.lost*2} 小时。`):
    k.free?tr(`You kept ${k.free*2} hours for walks and time off by marking yourself busy.`,
      `你给散步和休息留住了 ${k.free*2} 小时。日历把这几格标成了「忙碌」。`):
    k.cancelled>k.meetings?
    tr('The meeting you could always count on was the one that got canceled.', '日历上最稳定的一项是“本周例会取消”。'):
    k.summons?tr('“Got a minute?” didn’t always make it onto the calendar.', '日历还没算上那句“现在方便吗”。'):
    tr('By the end you could tell the day of the week from the room number.', '后来，光听会议室的门牌号，就知道星期几。');
  return {kind:'time',label:tr('Your calendar','你的日历'),big:k.meetings,
    title:tr(k.meetings===1?'meeting held':'meetings held','次例会照常召开'),body:note,
    stats:[['cancel',k.cancelled,tr('Canceled','取消例会')],['bolt',k.summons,tr('Last-minute','临时召唤')],
      k.blocks?['cup',k.keptHours,tr('Hours saved','留给自己的小时数')]:['cup',k.requests,tr('Tasks done','完成交办')]]};
}
function life(s,k) {
  const pet=companion(s);
  const order=purchaseMemory(s);
  let home=tableMemory(s);
  if(!home && order?.id==='sofa') home={title:tr('Your end of the couch','沙发那头'),
    body:tr('They turn the phone toward the TV. “Can you read the subtitles?”',
      '家里打视频，把手机搁在你常坐的那头，镜头对着电视。“这么远看得清字幕吗？”')};
  else if(!home && order?.id==='till') home={title:tr('The next key','收银机上'),
    body:tr('“Have you eaten?” rings up at $0.00. So does “Yes, I have.”',
      '店里一直留着零元的「吃饭了吗」。后来旁边多了个键，叫「吃了」。')};
  else if(!home && order?.id==='parcel') home={title:tr('The same box','原箱寄回'),
    body:tr('Dad sent snacks. Under the shipping label you found your own handwriting.',
      '爸装了一箱零食寄来。新面单没贴牢，掀开一角，底下是你写的「爸收」。')};
  else if(!home && order?.id==='dinner') {
    const guest=order.name.split(' ')[0];
    home={title:tr('A paper boat','小纸船'),
      body:tr(`${guest} folded the receipt into a boat. It had a pocket to itself all the way home.`,
        `那顿饭你买的单。${guest} 把小票折成一只纸船。一路上，你都没敢把手插进兜里。`)};
  } else if(!home && k.trader>=6) {
    home={title:tr('Acknowledgments','致谢'),
      body:tr('The cashier at Trader Jokes asked how the paper turned out. You cut “the anonymous reviewers” from the acknowledgments to make room for her.',
        'Trader Jokes 收银员还惦记着你那篇论文。回家改致谢时，你把「匿名审稿人」换成了她的名字。')};
  } else if(!home) {
    const memory=kitchenMemory(s);
    home=memory && kitchenCopy(s,memory);
  }
  const people=s.journey.pages.filter(p=>p.kind==='buddy' && p.choice==='yes').length;
  const table=fridayEnding(s.story.choices);
  const name=local(pet?.name);
  const petText=s.flags.dog?tr('Major can’t read a clock. At six on the dot, there was the leash.',
    '狗子大修不会看钟。到了六点，照样把牵引绳叼给你。'):
    tr('In every photo of your desk since then, Chair has been sitting on the important part.',
      '后来每张书桌的照片里，你家的猫主任都坐在最要紧的那一页上。');
  return {kind:'life',label:tr('Left off the CV','简历上没写的事'),
    title:home?.title || (pet?tr(`Home to ${name}`,`回家，${name}在等`):table?tr('Friday, 12:04','周五，12:04'):tr('After hours','下班以后')),
    body:home?.body || (pet?petText:local(table).replace(/^Friday, 12:04\. |^周五 12:04，/,'')||tr('Your keys wore a hole in the lining of your coat pocket.', '那串钥匙，把外套口袋磨出了一个洞。')),
    stats:[['moon',k.sprints,tr('Crunch terms','爆肝学期')],
      k.weekends?['heart',k.kept+'/'+k.weekends,tr('Plans kept','没加班的周末')]:['ticket',k.trips,tr('Conference trips','出门参会')],
      k.trader>=toteVisit?['cup',k.trader,tr('Trader Jokes runs','逛 Trader Jokes')]:
      k.dinners>=3?['cup',k.dinners,tr('Bowls of noodles','加蛋热汤面')]:['together',people,tr('Invites accepted','答应赴约')]]};
}

// Keep just enough dates to tell this particular story. Invitations, failed
// petitions and moves compete for space with papers and ceremony photographs.
function highlights(s,k) {
  const pages=s.journey.pages;
  const picks=new Map();
  function take(test,icon,text,reverse=false) {
    const p=reverse?pages.findLast(test):pages.find(test);
    if(!p || picks.has(p)) return;
    const label=typeof text==='function'?text(p):text;
    picks.set(p,[icon,label||historyTitle(s,p)]);
  }
  const uses=(...kinds)=>p=>kinds.includes(p.kind);
  take(uses('correction'),'mail',p=>['TA','RA'].includes(p.result)?
    tr('Funding restored · '+p.result,'拿回了资助 · '+p.result):tr('Offer withdrawn','录取被撤回'));
  if(!s.program) {
    take(uses('statement','writer'),'pen',tr('The first draft','第一版文书'));
    take(uses('interview'),'talk',tr('The first interview','第一次面试'));
    take(p=>p.kind==='again' && !p.again,'reload',tr('One more application season','再试一年'));
    take(uses('reuse'),'question',p=>p.choice==='same'?tr('A familiar question','似曾相识的题'):tr('A new answer','换个答法'));
    take(uses('letters'),'mail',tr('The last envelope','最后一封信'),true);
  } else {
    take(p=>p.kind==='offer' && p.choice!=='wait','key',p=>schoolName(schools.find(a=>a.id===p.choice)?.name));
    take(uses('successor','departure','mediation','returning','gap','petition'),'bolt');
    take(p=>(p.kind==='together' && ['split','started'].includes(p.result)) || p.kind==='reachOut' ||
         p.kind==='roommate' && p.choice!=='post' || p.kind==='flatmate' && p.key==='favor',
      'heart',p=>p.kind==='roommate'?tr('A new roommate','接它回家的那天'):
        p.result==='split'?tr('Going separate ways','分开那天'):
        p.result==='started'?tr('A date outside the laundromat','第一次去洗衣店以外的地方约会'):
        p.key==='friend'?tr('Someone checked in','有人还惦记着你'):null);
    take(p=>p.kind==='corridor' && p.ref==='pass' || p.kind==='exam' && p.key==='defense' && p.ref==='pass',
      'cap',tr('“Congratulations, Doctor.”','“恭喜你，博士。”'));
    if(picks.size<5) take(uses('retention','refusal','referral','internOffer','signature','visit','otherLife'),'pen');
    // A verdict can arrive during an automatic jump, or inside a sealed
    // envelope. Stamp the actual decision, never the preceding tap.
    const accepted=k.files.filter(a=>Number.isInteger(a.decided) && a.decided>=0 && a.decided<=s.month &&
      ['Accept','Oral','Spotlight','Award nomination'].includes(a.outcome)).sort((a,b)=>a.decided-b.decided)[0];
    if(picks.size<5 && accepted) {
      const month=accepted.decided;
      picks.set({phase:'playing',month,again:!!s.flags.secondCycle},['paper',tr('First acceptance','第一篇录用')]);
    }
    if(picks.size<5) take(uses('setback','paperwork','flatmate','petCare','holiday','interrupt','deadline','together'),'heart',p=>{
      if(p.kind==='holiday' && p.choice==='stay') return tr('The trip home you skipped','那次没能回的家');
      if(p.kind!=='together') return null;
      if(p.choice==='work') return tr('“After this deadline”','“等我交了这篇稿就……”');
      if(p.choice!=='time') return null;
      return {parent:tr('Family news on hold','一边等转人工，一边听家里唠嗑'),near:tr('Dinner for two','一起热饭'),
        far:tr('Dinner together from two kitchens','两间厨房，一通电话'),family:tr('A third bedtime story','第三遍睡前故事')}[p.key];
    });
    if(picks.size<5) take(uses('friday','course'),'cup');
    if(picks.size<4) take(uses('exam','crisis','fund'),'paper');
  }
  const order=p=>p.phase==='epilogue'?100+p.value:p.phase==='playing'?p.month:-20+pages.indexOf(p)/pages.length;
  return [...picks.keys()].sort((a,b)=>order(a)-order(b)).slice(0,5).map(p=>{
    const [icon,text]=picks.get(p);
    const offset=({prep:-11,application:-9,interviews:-7,admissions:p.april?-5:-6})[p.phase];
    const date=p.phase==='epilogue'?tr('Year +','毕业后第 ')+p.value+tr('',' 年'):
      shortLabel(offset??p.month,{secondCycle:p.again});
    return {date,icon,text};
  });
}
export function bookPages(s) {
  const k=recordOf(s);
  const end=endingCopy(s);
  const rows=highlights(s,k);
  const answer=s.journey.pages.findLast(p=>p.key==='student_email' && p.kind==='after');
  const final=reflection(s);
  const cards=[{
    kind:'cover',label:playerName(s)+(s.milestones.graduated?', Ph.D.':''),
    title:end.title,body:end.text.split('\n')[0],caption:k.span,choices:k.choices,
  }];
  if(k.schools) cards.push(mail(s,k));
  if(s.program && (k.files.length || k.months>=10)) cards.push(work(s,k));
  if(s.program && (k.meetings || k.cancelled || k.blocks || k.unspent)) cards.push(meetings(k));
  const search=applicationReview(s);
  if(search) cards.push(search);
  if(s.program && (k.fridays || companion(s) || k.months)) cards.push(life(s,k));
  if(k.travel.regions.length) cards.push(travelCard(k.travel));
  if(rows.length>=2) cards.push({kind:'timeline',label:k.span,title:tr('Dates you kept','圈起来的日子'),rows});
  if(answer) cards.push({kind:'reply',label:tr('Five years later · Sent','毕业五年后 · 已发送'),
    title:tr('“Would you do it again?”','“换您还会读吗？”'),body:local(applicantReply(s,answer.choice))});
  const echo=endingEcho(s).split('\n')[0];
  cards.push({kind:'final',label:tr('One last question','还有一件小事'),title:final.title,body:final.body,echo});
  const display=castTranslator(s);
  for(const card of cards) {
    for(const key of ['title','body','echo']) if(card[key]) card[key]=display(card[key]);
    if(card.rows) card.rows=card.rows.map(row=>({...row,text:display(row.text)}));
  }
  return cards;
}
