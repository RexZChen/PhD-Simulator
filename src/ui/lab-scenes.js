import { reportsOf,lowestIndex,memory,unsent,workTime } from './proof-copy.js';
import { t } from '../i18n/index.js';
import { pitchCards } from '../data/topic-cards.js';
import { manuscripts, manuscriptNo, folio, waiting } from '../data/manuscripts.js';
import { objectiveRun } from '../data/objectives.js';
import { currentObjective } from './defense.js';
import { requirement } from '../data/degree.js';
import { negotiating, openQuestion } from '../data/defense-talk.js';
import { shortLabel } from '../data/calendar.js';
import { longRun } from '../data/horizon.js';
import { selectivityLabel } from '../data/venues.js';
import { paperCutoff, replyMonth, submissionWindow } from '../data/submission-window.js';
import { firstName } from '../engine/state.js';
import { reviewView } from '../engine/paper.js';
import { rebuttals } from '../data/catalog.js';
import { tr, local, chapter, paperTitle, visits, rotate } from './reader-text.js';

const quotes=p=>tr('“'+p.title+'”','《'+paperTitle(p.title)+'》');

const replyTitles=[
  ['The reviews are in','还来得及回信'],
  ['“We thank the reviewers…”','“感谢审稿人的宝贵……”'],
  ['The draft I can actually send','请上传礼貌版'],
  ['The rebuttal deadline','最后一次申辩'],
];
const revisionTitles=[
  ['Keep this paper alive?','这篇还救吗？'],
  ['Guess who’s back in Drafts','稿子又回家了'],
  ['Back to the .tex file','又见面了，源文件'],
  ['Reopening “Final”','打开「终稿」文件夹'],
  ['Can we save Figure 2?','图二还救得回来吗？'],
  ['New draft or new project?','改稿，还是换题？'],
];

// Quote the actual report. The referee singled out here is the same one
// the response editor addresses when the player prioritizes one review.
export function reviewScene(s,{kind,info:p,options}) {
  const review=kind==='review';
  const note=options.find(o=>o.id==='note')?.detail;
  const attempt=p.submissionHistory.at(-1);
  const reports=reportsOf(p);
  const lowest=lowestIndex(reports);
  const r=reports[lowest];
  const critic=r && reviewView(r,lowest);
  const n=p.submissionHistory.length;
  const title=rotate(review?replyTitles:revisionTitles,visits(s,kind));
  const glance=review?memory(s,p,n):unsent(s,p,n);
  const status=review?tr('Tap a score to see the comments. How do you respond?','点分数看原评语。这轮怎么回？'):
    reports.length?tr('What can you fix by the next deadline?', '截稿前改哪儿？'):
    tr('Rejected without reviews. What now?', '稿子被退回，没附评语。接下来怎么办？');
  const body=quotes(p)+'\n'+(glance?glance+' ':'')+status+
    (note?tr('\nFriday notes · ','\n周五笔记 · ')+local(note.line):'');
  const cost=n=>tr('−'+n+' energy','精力 −'+n);
  const reply=(id,en,zh)=>{
    const n=rebuttals.find(a=>a.id===id).energy;
    return cost(n)+' · '+(s.player.stats.energy<n?tr('Too tired to make a strong case','精力透支，回复效果打折'):tr(en,zh));
  };
  return chapter('report',title,body,{
    note:note && [note.met?tr(review?'Draft a reply together':'Revise together',review?'和饭搭子一起回评语':'和饭搭子一起改稿'):tr(review?'Reply from my Friday notes':'Revise from Friday notes',review?'照周五笔记回评语':'照周五笔记改稿'),cost(note.cost)],
    revise:[tr('Rerun the test for the next draft','补一组实验再投'),cost(6)+tr(' · stronger evidence',' · 证据更扎实')],
    reframe:[tr('Rework the introduction for the next draft','重写引言，再投一次'),cost(4)+tr(' · clearer pitch, riskier claims',' · 更好读，也更容易夸大')],
    abandon:[tr('Shelve the paper and move on','封存这篇稿子，换课题'),tr('Less stress · project ends','封存课题 · 压力下降')],
    careful:[tr('Answer each reviewer point by point','逐条回应，每条附上原文页码'),reply('careful','Depends on writing and energy','越有精力，越有说服力')],
    experiments:[tr('Run a new test for the rebuttal','连夜补实验，用新结果回信'),reply('experiments','Stronger evidence','补强证据')],
    weakest:[tr('Reply only to '+(critic?.name||'the lowest scorer'),critic?'只回打分最低的'+critic.name:'只回给分最低的审稿人'),reply('weakest','Skip the other reviews','其他意见先不回')],
  },['OpenRegret',fileName(s,p),attempt?.venue,!review && t(attempt?.outcome||'')].filter(Boolean).join(' · '));
}

const questions={
  theory:['“What if you draw it?”','“画出来看看？”'],
  ml:['“How many runs?”','“一共跑了几次？”'],
  systems:['“Is the demo frozen?”','“演示卡死了？”'],
  nlp:['“Is that a compliment?”','“这句算夸人吗？”'],
  robotics:['“Another mug?”','“又摔了一个？”'],
  hci:['“Three seconds?”','“三秒就做完了？”'],
};
const mystery={
  theory:['Your proof works on every graph you’ve tried. Except this one. Four vertices.','你写了十页证明。反例只用了四个点。'],
  ml:['One seed beats the published result. The other nineteen suggest a different career.','二十个随机种子，一个打破纪录。其余十九个劝你转行。'],
  systems:['One request in ten thousand takes eleven seconds. Guess which one the demo picked.','万分之一的请求要等十一秒。刚才演示，抽中了。'],
  nlp:['Two annotators are fighting over a review that says “It’s fine.” One marked it positive. The other has met the reviewer.','两位标注员为一句「挺好的」吵起来了。一位标好评，一位标差评。'],
  robotics:['The arm drops the cup at 4 p.m. Every day. You’re running out of cups.','每天下午四点，机械臂准时摔杯子。组里快没杯子了。'],
  hci:['One participant finishes in three seconds without touching the screen.','有位受试者三秒通关。录像里，手都没碰过屏幕。'],
};

const nextStep={
  theory:['You draw those four vertices again on a napkin. You missed an edge.','你在餐巾纸上重画了一遍。四个点都在，少了一条边。'],
  ml:['A new student asks for your seed. You send all twenty.','新生来问随机种子。你发了二十个过去。'],
  systems:['Eleven seconds again. This time both machines left timestamps.','又是十一秒。这次两台机器上都有时间戳了。'],
  nlp:['A reviewer writes “fine” under Overall Assessment. You owe both annotators an apology.','评审在「总体评价」里填了句“挺好的”。'],
  robotics:['The sun hits the lens at four. You fold the last cup into a little hat for the camera.','四点，阳光刚好打在镜头上。你把最后一个纸杯剪成了遮光罩。'],
  hci:['The three-second participant is back. “You can just press Enter, right?”','那位三秒做完的受试者回来了。“直接按回车就行了吧？”'],
};

function revisiting(s,previous,partner) {
  const prior=s.projects.find(x=>x.id===previous.ref);
  const loops=s.journey.pages.filter(p=>p.kind==='labLoop');
  const repeats=loops.filter(p=>p.choice===previous.choice).length;
  if(prior?.pitch && (previous.choice==='check' || loops.length%2===0)) {
    const [object,issue,method]=pitchCards(prior.topic,prior.pitch);
    return rotate([
      [`Your advisor circles “${object.name[0]}” on last week’s slide. “Do we get a sequel?”`,
        `导师在上次的幻灯片上圈出「${object.name[1]}」。“接着做？还是换个题？”`],
      [`You finally close the folder marked “${method.name[0]}”. Your advisor asks you to duplicate it.`,
        `刚把「${method.name[1]}」文件夹关掉。导师让你复制一份，留着下一篇用。`],
      [`“${issue.name[0]}” is still on the whiteboard. You try the eraser. Permanent marker.`,
        `白板上还写着「${issue.name[1]}」。擦了两下，油性笔。`],
    ],loops.length-1);
  }
  if(previous.choice==='rush' && repeats===1) return tr('You open the “Future Work” section of your last paper. It’s due today.',
    '点开上回的「未来工作」。未来到了。');
  if(previous.choice==='rush' && repeats===2) return tr('The building unlocks at six. Lately you hear the click from inside.',
    '楼门早上六点解锁。最近几次，你都是在楼里听见那声响的。');
  if(previous.choice==='pair' && repeats<3) {
    const name=firstName(prior?.collaborators?.[1]||'');
    if(name && previous.result===partner?.id && repeats===2)
      return tr(`The pointer dies. ${name} finishes your sentence from the back row.`,
        `翻页笔没电了。坐在最后一排的 ${name} 替你说完了后半句。`);
    if(name && previous.result===partner?.id) return tr(`${name} highlights line 34. You open the file history to see who wrote it. Both of you.`,
      `${name} 标黄了第 34 行。你查了下谁写的。你俩一人一半。`);
    if(name) return tr(`${name}’s cursor disappears. Their last comment says “back in five.”`,
      `${name} 的光标不见了。最后一条批注还在，“五分钟就回”。`);
  }
  if(prior?.submissionHistory?.length>1 && loops.length<3) return tr('You can recite the last submission ID. Nobody in the room remembers the title.',
    '上篇的投稿编号你倒背如流。问起标题，满屋子都在翻记录。');
  const times=loops.length;
  if(times===1) return local(nextStep[s.player.profile.topic]);
  if(times===2) return tr('A new student uses your first paper as the baseline to beat.',
    '新生用上了你博一的图。介绍词是“传统方法”。');
  if(times===3) return tr('The projector dies on slide twelve. You redraw the whole thing from memory, typo included.',
    '讲到第十二页，投影仪坏了。你凭记忆把图画在白板上，拼错的单词也照旧。');
  if(times===4) return tr('A student asks what you’d do with another year. Your advisor looks up. You say “hypothetically” twice.',
    '新生问：“再给你一年，想做什么？”导师好像听进去了。你赶紧确认：“假设啊？”');
  if(times===5) return tr('You change the date. The slide master still says “First-year rotation.”',
    '你改了改右下角的日期。母版上还写着「新生轮转汇报」。');
  if(times===6) return tr('The new student is sitting where you sat. You pass them the pointer, batteries and all.',
    '新生坐的是你当年的位子。你把翻页笔递过去，连同那两节备用电池。');
  return times%2?tr('The lab has had three Wi-Fi passwords. Your hands remember all of them.',
    '这间会议室换过三次密码。新生来找你，你闭着眼报出了最新的那个。'):
    tr('You ask the new student, “If you did it twice, would you get the same answer?” You know where you got that one.',
      '你问新生：“照这个办法做两次，结果会一样吗？”问出口才发现，连语气都和导师一样。');
}

const labTitles=[
  ['“What did we miss?”','“我们漏了哪一步？”'],
  ['“What if we try it again?”','“再试一次呢？”'],
  ['“A small follow-up.”','“简单跟进一下。”'],
  ['“Let’s call this a pilot.”','“这就算预实验吧。”'],
  ['“Any progress?”','“有进展吗？”'],
  ['“One more for the thesis?”','“毕业论文再加一章？”'],
  ['“You’ve done this before. How long could it take?”','“熟练了，很快的。”'],
  ['“Last one. Probably.”','“最后一个。应该吧。”'],
];
function labObjective(s,first) {
  const g=currentObjective(s);
  if(!g) return '';
  if(g.kind==='prelim') {
    if(first) return s.story?.choices[0]===1?
      tr('“Find out why the part we circled keeps happening. I need a submission before your prelim. Keep your GPA at 3.5 or above.”',
        '“还记得我圈的那句吗？把原因查清楚，预考前投出一篇。GPA 别低于 3.5。”'):
      tr('“There’s your first paper. Submit it before the prelim. And keep your GPA at 3.5 or above.”',
        '“第一篇就写这个，预考前投出去。课也得上，GPA 别低于 3.5。”');
    return g.submitted?g.note:tr('“The committee wants a submission receipt. Please stop sending me screenshots of the PDF.”',
      '“委员要看投稿回执。PDF 的截图，不用再发我了。”');
  }
  if(g.kind==='proposal') {
    const n=g.need-g.have;
    if(g.condition || n<=0) return g.note;
    return n===1?tr('“Get one more first-author acceptance. Forward me the email and we’ll schedule your qual.”',
      '“还差一篇一作。下封录用信直接转给我，咱俩就能约资格考了。”'):
      tr(`“Two things I look at before we set a date. Is your name first? Is it accepted? You’re ${n} short.”`,
        `“约资格考，我就看两件事。你名字排第一吗？录用了吗？还差 ${n} 篇。”`);
  }
  if(g.kind!=='defense' || !g.agreed || g.bound) return g.note;
  const n=Math.max(0,g.minAccepted-g.accepted);
  return n?tr(`“Since the qual, ${g.accepted} accepted and ${g.review} under review. I still need ${n} more accepted.”`,
    `“开题后中了 ${g.accepted} 篇，在审 ${g.review} 篇。我还得看见 ${n} 封录用信。”`):
    tr(`“Of the ${g.need} we agreed on, ${g.have} count so far. Bring the submission receipts.”`,
      `“说好的 ${g.need} 篇，现在能算 ${g.have} 篇。在审的，别忘了留回执。”`);
}

export function labView(s,{gate,partner,previous,instinct}) {
  const first=!previous;
  const question=first?local(mystery[s.player.profile.topic]):revisiting(s,previous,partner);
  const stack=manuscripts(s).filter(waiting).length;
  const n=gate.need-gate.have;
  const guide=objectiveRun(s)?labObjective(s,first):openQuestion(s)?first?
    tr('“We’ll talk graduation later. First, what could explain this?”',
      '“毕业的条件，咱俩回头谈。先说说，你觉得是什么原因？”'):
    tr(`${gate.have} accepted · ${stack} in review. Your advisor still owes you a number.`,
      `已录用 ${gate.have} 篇，在审 ${stack} 篇。导师还欠你一个准信。`):
    first?tr(`“You need ${gate.need} accepted lead papers to defend. Can you make this the first?”`,
    `“答辩要有 ${gate.need} 篇你主导的论文被录用。第一篇就写这个，怎么样？”`):
    stack?tr(`${stack} in review. You still need ${n} more accepted.`,`${stack} 篇在审，离答辩还差 ${n} 篇录用。`):
    n===1?tr('One acceptance short. You just got added to next semester’s lab cleanup schedule.',
      '还差一封录用信。下学期的值日表已经排上了你。'):
    tr(`“How many left?” You write ${n} in the corner of the whiteboard.`,`“还差几篇？”你在白板角落写了个 ${n}。`);
  const repeat=visits(s,'labLoop');
  const name=firstName(partner?.name||'');
  const signed=s.topicDesk?.signed;
  const check=signed?tr('Run the study as pitched','按选题计划开工'):first?tr('Recheck the result from scratch','从头排查，找出原因'):tr('Run the full study','按原计划，做完全部实验');
  const rush=previous?.choice==='rush'?tr('Cut scope and pull another late night','再少做一部分，今晚接着熬'):tr('Cut scope and stay late','缩小研究范围，熬夜抢进度');
  const pair=partner && previous?.result===partner.id?tr(`Team up with ${name} again`,`再和 ${name} 搭档`):tr(`Team up with ${name}`,`拉上 ${name} 一起做`);
  const title=signed?tr('“Okay. What’s the plan?”','“题目有了，准备怎么做？”'):
    first?local(questions[s.player.profile.topic]):rotate(labTitles,repeat);
  return chapter('labSlide',title,signed?guide:question+'\n'+guide,{
    ...(instinct?{instinct:['✦ '+local(instinct.task),local(instinct.hint)]}:{}),
    check:[check,tr('Full study · regular hours','按部就班 · 正常作息')],
    rush:[rush,tr('Faster start · health −7 · energy −9','抢进度 · 健康 −7 · 精力 −9')],
    pair:[pair,tr('You lead · easier to reproduce · energy −7','你主导 · 更易复现 · 精力 −7')],
  },tr(`Wednesday · 10:00 a.m. · Lab meeting ${repeat+1}`,`周三 10:00 · 第 ${repeat+1}次选题组会`));
}

export const fileName=(s,p)=>tr('Paper ','稿件 ')+folio(manuscriptNo(s,p));

// None of these previews depends on the decision. A sequel gets another
// attempt number, not a year of the same "thank you for submitting".
const envelopes=[
  ['“We are…”','“我们很……”','Your lock screen stops there. Pleased? Sorry? Experiencing technical difficulties?','锁屏就显示到这儿。“高兴”和“遗憾”，字数都一样。'],
  ['“Dear authors,”','“尊敬的作者”','You move the coffee away from the laptop. Whatever happens, it’s out of warranty.','先把咖啡放稳。电脑已经够遭罪了。'],
  ['“On behalf of…”','“谨代表……”','You could recite the first paragraph. They all use the same one.','第一段你会背。所有会议都用这套。'],
  ['“Your submission…”','“您的论文……”','You mute the lab chat. Nobody’s breaking this news to you with a reaction GIF.','你把组群静音了。想亲自看结果。'],
  ['“Thank you for…”','“感谢您……”','You check how many words the preview shows. Exactly one too few.','今天有多少人和你一样，盯着这三个字发呆？'],
  ['“Please log in.”','“请先登录”','Your password manager offers to generate a strong password. You could use a strong stomach.','浏览器劝你先改密码。你都快想不起自己叫什么了。'],
  ['“After careful…”','“经过慎重……”','You’ve never scrolled so fast past the word “careful.”','“经过慎重”后面隔了半行。你先看有几个感叹号。'],
  ['“The committee…”','“评审委员会……”','You flip your phone facedown. Then back. The email has made no effort to leave.','手机扣下去，又翻过来。邮件还在。'],
  ['“A decision…”','“结果已……”','You stop sharing your screen. Good timing.','先关掉屏幕共享。好险。'],
  ['“This is an automated…”','“这是一封自动……”','Your watch suggests a breathing exercise.','手表恰到好处地提醒你，做一次深呼吸。'],
  ['“Regarding paper…”','“关于稿件……”','You cover the next line with your thumb. You read the first line again.','拇指挡住了下一行。拇指比你沉得住气。'],
  ['“Following review…”','“经同行评议……”','Your laptop’s at 2%. That sounds about right.','电脑还剩 2% 的电。你跟它差不多。'],
];
export function envelopeView(s,letters) {
  const {project:p,attempt,file}=letters[0];
  const count=visits(s,'paper');
  if(letters.length>1) {
    const stack=letters.map(({project,file})=>fileName(s,project)+' · '+file.venue);
    return chapter('letter',tr('Back-to-back decisions','同一分钟'),stack.join('\n')+'\n'+
      tr('A second notification lands before you can clear the first one.',
        '手机震了一下。还没来得及翻面，又震了一下。'),
      {open:tr('Read all decisions','拆开所有决定信')},'OpenRegret × '+letters.length);
  }
  const [en,zh,note,aside]=envelopes[((s.seed>>>0)+count)%envelopes.length];
  const open=attempt===1?tr('Open the decision','拆开决定信'):tr(`See how try ${attempt} went`,`看看第 ${attempt} 投的结果`);
  return chapter('letter',tr(en,zh),quotes(p)+'\n'+(unsent(s,p,attempt)||tr(note,aside)),{open},'OpenRegret · '+file.venue+' · '+workTime(s,p));
}

export function submissionView(s,{info:p,options}) {
  const attempt=p.submissionHistory.length+1;
  const venues=options.map(o=>o.detail);
  const prior=p.submissionHistory.at(-1);
  const title=prior?.venue?tr(`After ${prior.venue}, where next?`,`上次投了 ${prior.venue}，这次呢？`):
    attempt>1?tr(`Try ${attempt}. Where next?`,`第 ${attempt} 投，发给谁？`):
    p.kind==='side'?tr('Where should the side project go?','副项目也写完了，投哪儿？'):
    visits(s,'submit')?tr('Pick a venue for '+fileName(s,p),fileName(s,p)+' 写完了，投哪儿？'):
    tr('Where to submit?','这篇投哪儿？');
  const first=objectiveRun(s) && s.journey.pace==='quick' && !s.journey.pages.some(x=>x.venues);
  const body=submissionBody(s,quotes(p),venues)+(first?'\n'+tr(
    'Quick reuses your submission choices. Switch to Full to pick every venue.',
    '精简模式会记住投哪儿。想每篇都亲自选，点上方切到细玩。'):'');
  const labels=Object.fromEntries(venues.map(v=>[v.id,[v.name,venueHint(s,v)]]));
  const kicker=fileName(s,p)+(attempt>1?tr(' · Attempt '+attempt,' · 第 '+attempt+' 投'):'');
  return chapter('report',title,body,labels,kicker);
}

const cutoffLabels={
  condition:[['Conditional pass','补条件'],['after cutoff','赶不上预考补交期限']],
  proposal:[['Qual','资格考'],['after qual','晚于资格考']],
  defense:[['Defense','答辩'],['after defense','晚于答辩']],
  funding:[['Funding ends','资助截止'],['after funding','超过资助期']],
  enrollment:[['Enrollment ends','学籍到期'],['after enrollment','超过学籍期限']],
};
const cutoff=(s,gate)=>cutoffLabels[gate.kind==='funding' && longRun(s)?'enrollment':gate.kind];
const difficulty={
  'Very selective':['very tough','极严'],Selective:['tough','较严'],
  Competitive:['competitive','竞争大'],Welcoming:['less selective','较宽松'],
};

export function submissionBody(s,title,venues) {
  const {gate,none,split,receipts}=submissionWindow(s,venues);
  if(receipts && venues.some(v=>v.id==='longread')) return title+'\n'+tr(
    'Your PI forwarded a call for thesis chapters. A submission counts while it’s in review. If they reject it, you’ll need a replacement.',
    '导师转来一份学位论文特刊征稿。“在审时回执就算数，要是答辩前被拒，还得补。”');
  if(!gate || !split && !none && !venues.some(v=>replyMonth(v,s.month)===gate.date)) return title;
  const left=gate.need-gate.have,date=shortLabel(gate.date,s);
  const name=local(cutoff(s,gate)[0]);
  const pending=(gate.kind==='defense'||gate.kind==='funding') && openQuestion(s);
  if(objectiveRun(s) && gate.agreed) {
    const missing=Math.max(0,gate.minAccepted-gate.accepted);
    const claim=missing?tr(`At least ${missing} more must be accepted.`,`至少还需 ${missing} 篇录用。`):
      tr('A paper still in review can count.','这时在审的稿件也能计入。');
    const risk=missing && none?tr(' The earliest reply comes too late.','最快的回信也赶不上了。'):'';
    return title+'\n'+name+' · '+date+' · '+claim+risk;
  }
  const gap=pending?tr(`${name} · ${date}.`,`${date}${name}。`):
    tr(`${name} · ${date} · ${left} more acceptance${left===1?'':'s'} needed.`,
    `${date}${name}，还差 ${left} 篇录用。`);
  const timing=none?tr('Even the fastest reply here comes too late.','最快的回信也赶不上了。'):
    tr('That month still counts.','当月收到的录用信也算。');
  return title+'\n'+gap+tr(' ','')+timing;
}

export function venueHint(s,v,posted) {
  const when=replyMonth(v,posted??s.month);
  const date=shortLabel(when,s);
  if(posted!=null) return tr(`Expected in ${date}.`,`预计 ${date} 有消息。`);
  const level=v.tier===1?tr('Top venue','顶会'):v.tier===3?tr('Workshop','研讨会'):
    v.rolling?tr('Journal','期刊'):tr('Major venue','主会');
  const gate=paperCutoff(s);
  if(v.id==='longread') return tr('Journal · 12 months · No conference trip','长文期刊 · 12 个月回信 · 无需参会');
  const timing=!gate || gate.agreed && gate.accepted>=gate.minAccepted?'':when>gate.date?'⚠ '+local(cutoff(s,gate)[1]):
    gate.date-s.month<=5?tr('In time','赶得上'):'';
  return [timing,tr(`Est. decision ${date}`,`预计${date}回信`),level+tr(', ',' · ')+local(difficulty[selectivityLabel(v)])]
    .filter(Boolean).join(' · ');
}

const rejections=[
  ['You close the email and open the LaTeX file.','关掉邮件。打开源文件。'],
  ['They needed one word. You needed eight pages plus references.','你写了几千字。他们用了两个字。'],
  ['“We encourage you to submit again.” You take a lap around the building first.','“欢迎再次投稿。”你决定先下楼走走。'],
  ['The email asks you to rate your experience.','邮件底下有个按钮。“这封信对您有帮助吗？”'],
  ['You find the typo in “meticulous review.”','你在“经严谨评审”这句话里找到了一个错别字。'],
];

const acceptances=[
  ['You check the paper ID twice before you forward it.','转发之前，你把标题又读了一遍。'],
  ['You forget to check the camera-ready deadline for a full minute.','整整一分钟，你都没想起来要看日历。'],
  ['There’s a “Congratulations!” in the lab chat. Then twelve more.','群里有人发了句“恭喜”。消息瞬间变成了接龙。'],
  ['One new line on your CV. You hit Save three times.','简历多了一行。你特意给它上下各空了一点。'],
  ['You take a screenshot. Then another, with the time showing.','你截了张图。又截了一张，带时间的。'],
];

export function openedMail(s,page,f) {
  if(page.batch) {
    return [{id:page.ref,attempt:page.value},...page.batch].map(({id,attempt})=>{
      const p=s.projects.find(x=>x.id===id);
      const file=p.submissionHistory[attempt-1];
      return folio(manuscriptNo(s,p))+' · '+file.venue+' · '+t(file.outcome);
    }).join(' / ');
  }
  const rejected=f.outcome.endsWith('Reject');
  const lead=f.venue+' · '+t(f.outcome)+' · ';
  const count=page.papers==null?null:page.papers+(page.accepted||0);
  if(f.outcome==='Desk Reject') return lead+tr('No scores. You check the page limit again.',
    '评分栏是空的。你又去看了一遍页数限制。');
  if(f.outcome==='Phase-One Reject') return lead+tr('You made it to the end of round one. The paper didn’t.',
    '第二轮名单上没有你。');
  if(rejected) {
    const n=s.journey.pages.filter(p=>p.kind==='paper' && p.start<page.start && !p.accepted && !p.batch).length;
    return lead+(page.value>1?tr(`Try ${page.value}. `,`第 ${page.value} 投。`):'')+
      rotate(rejections,n);
  }
  if(page.value>1) return lead+tr(`It took ${page.value} tries. You send it to the person who read the first draft.`,
    `第 ${page.value} 投。你发给了读过初稿的那个人。`);
  // A later agreement can't tell the player what they knew when they
  // opened an earlier letter. Keep those receipts about the paper itself.
  if(!objectiveRun(s) && !negotiating(s) && count!=null && count===(page.target??requirement(s,'defense')?.need)) return lead+tr('You count the letters again. There are enough.',
    '你把录用信又数了一遍。够了。');
  return lead+rotate(acceptances,Math.max(0,count-1));
}

const responses={
  careful:[
    ['One reply per point. You thank them four times and mean it twice.','逐条回复。你每条都写了“感谢”，有两条是真心的。'],
    ['You replace “as we already said” with “see page 4.”','把“我们早就说过了”替换成了页码。'],
    ['The final draft contains zero exclamation marks. A personal best.','回复里一个感叹号都没剩。个人最好成绩。'],
  ],
  experiments:[
    ['The new result fits on one line. Getting it took a whole night.','新结果只有一行。写这一行花了一整夜。'],
    ['You add the new run to the table and sleep through breakfast.','表里补了一组实验。早饭直接睡过去了。'],
    ['At dawn you get the number. At 6:01 you check it again.','天亮时拿到了结果。一分钟后，你又核了一遍。'],
  ],
  weakest:[
    ['You spend the last characters on the lowest score. To make room, you thank everyone a little less profusely.','最后一个字也留给了最低分。其他几个标签页还开着。'],
    ['One reviewer gets an essay. The others get a group thank-you.','最低分收到一篇小作文。其他几位共享一句感谢。'],
    ['You run out of space just as you reach the second review.','回完最低分，还剩两个字的空间。谢谢。'],
  ],
  revise:[
    ['Another control goes into the table.','又补了一组对照。'],
    ['You add a row. The table spills onto the next page.','表格又长了，字号又小了。'],
    ['You cross one thing off “Future Work.”','“未来工作”少了一项。'],
    ['The appendix needs its own table of contents.','附录长到需要目录了。'],
  ],
  reframe:[
    ['Same numbers. The introduction now explains why they matter.','数字没变，第一段重写了。'],
    ['The point of the paper moves up six paragraphs.','把重点往前挪了六段。'],
    ['The title makes a promise the abstract is nervous about.','标题里多了个“首次”。你决定再搜一遍。'],
  ],
  expand:[['You pencil in another experiment.','多加了一组实验。']],
  abandon:[
    ['You move the project into “Archive.” You keep the backup.','封存了。文件夹没舍得删。'],
    ['You shelve it. For once you can see the color of your calendar.','封存了。日历上空出一小块。'],
  ],
};

export function responseLine(s,page) {
  const variants=responses[page.choice];
  if(!variants) return '';
  const count=s.journey.pages.filter(p=>p.kind===page.kind && p.choice===page.choice && p.start<page.start).length;
  return rotate(variants,count);
}
