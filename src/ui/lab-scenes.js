import { t } from '../i18n/index.js';
import { manuscripts, manuscriptNo, folio, waiting } from '../data/manuscripts.js';
import { requirement } from '../data/degree.js';
import { monthOf, shortLabel } from '../data/calendar.js';
import { timelineFor } from '../data/venues.js';
import { firstName } from '../engine/state.js';
import { tr, local, chapter } from './reader-text.js';

const mystery={
  theory:['One graph breaks your bound. It has four vertices.','有一张图不满足你的上界。一共四个顶点。'],
  ml:['One seed beats the published result. The other nineteen don’t.','有一个随机种子跑赢了论文里的结果。剩下十九个都没赢。'],
  systems:['One request in ten thousand takes eleven seconds.','每一万次请求里，有一次要等十一秒。'],
  nlp:['Two annotators agree on everything except the word “fine.”','两位标注员只在一个词上有分歧。“挺好的”。'],
  robotics:['The arm drops the cup at 4 p.m. Every day at 4 p.m.','机械臂下午四点会摔杯子。每天下午四点。'],
  hci:['One participant finishes in three seconds. They never touched the screen.','有位受试者三秒就完成了任务。全程没碰过屏幕。'],
};

const nextStep={
  theory:['A student drew the four vertices on a napkin. There’s an edge you missed.','有人把那四个点画在餐巾纸上。你漏了一条边。'],
  ml:['A new student asks for your seed. You send all twenty.','新生来问随机种子。你发了二十个过去。'],
  systems:['The eleven seconds are back. This time there’s a timestamp on both machines.','又是十一秒。这次两台机器上都有时间戳了。'],
  nlp:['A reviewer writes “fine” in the box marked “Overall assessment.”','评审在「总体评价」那栏填了句“挺好的”。'],
  robotics:['At four the sun hits the camera. Someone has put a tiny hat on it.','四点，阳光刚好打在摄像头上。有人给它戴了顶小帽子。'],
  hci:['The three-second participant is back. “You can just press Enter, right?”','那位三秒做完的受试者回来了。“直接按回车就行了吧？”'],
};

function revisiting(s,previous,partner) {
  const prior=s.projects.find(x=>x.id===previous.ref);
  const loops=s.journey.pages.filter(p=>p.kind==='labLoop');
  const repeats=loops.filter(p=>p.choice===previous.choice).length;
  if(previous.choice==='rush' && repeats===1) return tr('You open last time’s “Future Work”. It’s due now.',
    '点开上回的「未来工作」。未来到了。');
  if(previous.choice==='rush' && repeats===2) return tr('The building unlocks at six. Lately you hear the click from inside.',
    '楼门早上六点解锁。最近几次，你都是在楼里听见那声响的。');
  if(previous.choice==='pair' && repeats<3) {
    const name=firstName(prior?.collaborators?.[1]||'');
    if(name && previous.result===partner?.id && repeats===2)
      return tr(`The pointer dies. ${name} finishes your sentence from the back row.`,
        `翻页笔没电了。坐在最后一排的 ${name} 替你说完了后半句。`);
    if(name && previous.result===partner?.id) return tr(`${name} has drawn a circle around the same point. Yours is the faint circle underneath.`,
      `${name} 给那个点画了个圈。底下还有个浅一点的，是你画的。`);
    if(name) return tr(`${name}’s cursor is gone. Their last comment still says “back in five”.`,
      `${name} 的光标不见了。最后一条批注还在，“五分钟就回”。`);
  }
  if(prior?.submissionHistory?.length>1 && loops.length<3) return tr('You know the submission ID of the last one by heart. The new form asks for a title.',
    '上篇的投稿编号你已经会背了。新的一张表，第一栏还是标题。');
  const times=loops.length;
  if(times===1) return local(nextStep[s.player.profile.topic]);
  if(times===2) return tr('Your first slide turns up in a new student’s talk. They call it the standard baseline.',
    '新生的汇报里出现了你第一年的图。讲到它时，新生说“常用的基线”。');
  if(times===3) return tr('The room has a new projector. You can still point to the dot with your back to the screen.',
    '会议室换了投影仪。背对着幕布，你还是能指中那个点。');
  if(times===4) return tr('A student asks what you’d do with another year. You look at the dot. It’s a very good question.',
    '新生问，多给你一年会做什么。你看了看那个点。问得真好。');
  if(times===5) return tr('You change the date in the corner. The template still says “First-year rotation”.',
    '你改了改右下角的日期。母版上还写着「新生轮转汇报」。');
  if(times===6) return tr('The new student is sitting where you sat. You pass them the pointer, batteries and all.',
    '新生坐的是你当年的位子。你把翻页笔递过去，连同那两节备用电池。');
  return times%2?tr('The room has had three Wi-Fi passwords. You can recite the current one in your sleep.',
    '这间会议室换过三次密码。新生来找你，你闭着眼报出了最新的那个。'):
    tr('You hear yourself ask a new student, “What about that point on the right?”',
      '你听见自己问新生，“右边那个点怎么回事？”');
}

export function labView(s,{no,gate,partner,previous}) {
  const first=!previous;
  const question=first?local(mystery[s.player.profile.topic]):revisiting(s,previous,partner);
  const stack=manuscripts(s).filter(waiting).length;
  const n=gate.need-gate.have;
  const guide=first?tr(`“You’ll need ${gate.need} accepted lead papers to defend. Start with that dot on the right.”`,
    `“答辩前要中 ${gate.need} 篇你主导的论文。先看看右边那个点。”`):
    stack?tr(`${stack} still in review. “So, what’s next?”`,`还有 ${stack} 篇在审。“那，下一篇呢？”`):
    n===1?tr('One acceptance short. Somebody has already put your name on next term’s rota.',
      '还差一封录用信。下学期的值日表已经排上了你的名字。'):
    tr(`“How many left?” You write ${n} in the corner of the whiteboard.`,`“还差几篇？”你在白板角落写了个 ${n}。`);
  const repeat=s.journey.pages.filter(p=>p.kind==='labLoop').length;
  return chapter('labSlide',first?tr('“See that dot?”','“看见那个点了吗？”'):tr('“Any progress?”','“有什么进展？”'),
    question+'\n'+guide,{
      check:[first?tr('Check it from scratch','从头核一遍'):tr('Give it the full experiment','按原计划把实验做完'),tr('Regular hours · full study','正常作息，做完这一轮')],
      rush:[tr('Cut the scope and work late','砍掉一半，今晚就做'),tr('Head start · health −7 · narrower claim','起步更快，健康 −7，结论范围变小')],
      pair:[tr(`Write it with ${firstName(partner?.name||'')}`,`拉上 ${firstName(partner?.name||'')} 一起做`),tr('Share the setup · you still lead','先花时间磨合，往后更快，你仍主导')],
    },tr(`Wednesday · 10:00 a.m. · Lab meeting ${repeat+1}`,`周三 10:00 · 第 ${repeat+1} 次开题组会`));
}

export const fileName=(s,p)=>tr('Paper ','稿件 ')+folio(manuscriptNo(s,p));
export function envelopeView(s,letters) {
  const {project:p,attempt,file}=letters[0];
  const count=s.journey.pages.filter(p=>p.kind==='paper').length;
  const title=attempt>1?tr('“Thank you for…”','“感谢您……”'):
    [tr('“We are…”','“我们很……”'),tr('“On behalf of…”','“谨代表……”'),tr('“Dear authors,”','“尊敬的作者：”')][count%3];
  if(letters.length>1) {
    const stack=letters.map(({project,file})=>fileName(s,project)+' · '+file.venue);
    return chapter('letter',tr('In the same minute','同一分钟'),stack.join('\n')+'\n'+
      tr('Your phone buzzes before you can turn it over. Then it buzzes again.',
        '手机震了一下。还没来得及翻面，又震了一下。'),
      {open:tr('Read all decisions','拆开所有决定信')},'OpenRegret × '+letters.length);
  }
  const note=attempt>1?tr('Same paper. Different submission number. You turn the phone over.',
    '又是这份稿子。投稿编号换了。你把手机翻了个面。'):
    [tr('That’s where the notification cuts off.','锁屏预览刚好停在这里。'),
      tr('Your thumb covers the next line.','你的拇指刚好挡住了下一行。'),
      tr('You put down your coffee first.','你先把咖啡放稳了。')][count%3];
  return chapter('letter',title,tr(`“${p.title}”`,`《${p.title}》`)+'\n'+note,
    {open:letters.length>1?tr('Read all decisions','拆开所有决定信'):tr('Open the decision','拆开决定信')},
    'OpenRegret · '+file.venue);
}

export function venueHint(s,v,posted) {
  const when=timelineFor(v,posted??s.month,monthOf).decision;
  const date=shortLabel(when,s);
  if(posted!=null) return tr(`Expected in ${date}.`,`预计 ${date} 有消息。`);
  const level=[null,tr('Top venue','顶会'),tr('Major venue','主会'),tr('Workshop','研讨会')][v.tier];
  const gate=requirement(s);
  const late=gate?.metric==='papers' && gate.have<gate.need && gate.date<when;
  const warning=gate?.kind==='proposal'?tr('after qual','晚于资格考'):tr('past deadline','赶不上期限');
  return (late?'⚠ '+warning:level)+' · '+tr(`Est. ${date}`,`预计 ${date}`);
}

export function openedMail(s,page,f) {
  if(page.batch) {
    return [{id:page.ref,attempt:page.value},...page.batch].map(({id,attempt})=>{
      const p=s.projects.find(x=>x.id===id);
      const file=p.submissionHistory[attempt-1];
      return folio(manuscriptNo(s,p))+' · '+file.venue+' · '+t(file.outcome);
    }).join(' / ');
  }
  const gate=requirement(s,'defense');
  const rejected=f.outcome.endsWith('Reject');
  const lead=f.venue+' · '+t(f.outcome)+'   ';
  const count=page.papers==null?null:page.papers+(page.accepted||0);
  if(f.outcome==='Desk Reject') return lead+tr('The score boxes are blank. You check the page limit again.',
    '评分栏是空的。你又去看了一遍页数限制。');
  if(f.outcome==='Phase-One Reject') return lead+tr('The second round will proceed without you.',
    '第二轮名单上没有你。');
  if(rejected) return lead+(page.value>1?
    tr(`Attempt ${page.value}. The PDF still opens on the page they meant.`,
      `第 ${page.value} 次。PDF 一打开，就停在评审说的那一页。`):
    tr('You close the email and open the source file.','关掉邮件。打开源文件。'));
  if(page.value>1) return lead+tr(`It took ${page.value} tries. You send it to the person who read the first draft.`,
    `第 ${page.value} 投。你发给了读过初稿的那个人。`);
  if(count!=null && count===(page.target??gate?.need)) return lead+tr('You count the letters again. There are enough.',
    '你把录用信又数了一遍。够了。');
  if(count===1) return lead+tr('You read the subject twice before forwarding it.','转发之前，你把标题又读了一遍。');
  return lead+tr('For a whole minute you forget to open the calendar.','整整一分钟，你都没想起来要看日历。');
}
