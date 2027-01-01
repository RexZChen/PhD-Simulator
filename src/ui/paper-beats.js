import { tr, local } from './reader-text.js';
import { temperTypes } from '../data/temperament.js';
import { shortLabel } from '../data/calendar.js';
import { objectiveRun,prelimRecord } from '../data/objectives.js';
import { firstName } from '../engine/state.js';
import { finding, looseEnd } from '../data/loose-ends.js';
import { sourceOf } from '../data/future-work.js';
import { openingWords } from '../data/pitch.js';
import { nextIdea, quickTest } from './coffee-break.js';
import { folio, manuscriptNo } from '../data/manuscripts.js';

// The fast version fits on a phone. Keep the full manuscript, trade-offs
// and the original dialogue available under the little page icon.
const nights={
  abstract:[['“Always”?','“一定”？'],['The cursor has been blinking on that word for twenty minutes.','光标在这两个字后面闪了二十分钟。']],
  figure:[['Figure 2, take nine','图二，第九版'],['Four curves. The printer picked one shade of gray.','四条线，打印出来一个灰。']],
  revision:[['One page to fix it','只能改一页'],['The rejection is still open in the next tab.','左边拒信，右边新稿。先改哪儿？']],
  cuts:[['One line too long','超了一行'],['The font is already small enough to be a vision test.','字已经小到能拿去测视力了。']],
  assumption:[['“Obviously.”','“显然可得。”'],['Your PI left a comment. “To whom?”','导师批了四个字。“对谁显然？”']],
  notebook:[['It runs on my laptop','我电脑上能跑'],['Do we submit the laptop?','投稿的时候把电脑也寄过去？']],
  outlier:[['Run 17 won big','第 17 次赢麻了'],['The other runs would like a word.','剩下那几次有话要说。']],
  coauthor:[['Two people, one verb','一个词，两派人'],['Your coauthors are editing the same sentence. Live.','两位合作者在线抢同一句话。']],
  overlap:[['Someone beat us to it','被人抢发了'],['Their preprint looks a lot like your dissertation.','点开别人的预印本，怎么这么像我写的？']],
  coldRead:[['“What did you do?”','“你到底做了啥？”'],['Your friend made it to page four before asking.','朋友读到第四页才问。挺给面子。']],
};
const edits={
  trim:['Delete “always”','删掉“一定”'],range:['Show the best and worst','好坏结果都写'],lead:['Lead with the surprise','先讲意外发现'],
  axes:['Label the lines','给曲线贴标签'],spread:['Show every point','画出每个数据点'],script:['Share the plotting code','附上画图代码'],
  own:['Admit the weak spot','先交代短板'],rerun:['Add a comparison','补组对照'],recipe:['List every step','写清复现步骤'],
  intro:['Cut the history lesson','砍掉半页背景'],table:['Make it a table','改成一张表'],proof:['Cut the example','删掉例子'],
  expand:['Fill in the missing steps','补上省略的步骤'],restrict:['State the assumptions','先写成立条件'],worked:['Give an example','举个小例子'],
  fresh:['Try a clean computer','换台电脑重跑'],sample:['Add a tiny demo','附上小样例'],document:['List the files I used','列清用过的文件'],
  median:['Add the median','加上中位数'],repeatRun:['Run ten more trials','再跑十次'],trace:['Publish the logs','公开运行日志'],
  quantify:['Use the actual number','直接报数字'],contrast:['Compare wins and losses','对照成败条件'],mechanism:['Explain why it changed','解释变动原因'],
  scope:['Cite them. Say what’s new.','引用对方，写明新意'],benchmark:['Race on the same task','做同题对比'],difference:['Find where we disagree','找出不同结果'],
  headline:['Say it in line one','开头就说贡献'],diagram:['Draw what changed','画出改动'],isolate:['Remove our part and rerun','拆掉新组件再测'],
};
const shifts=[
  ['Another paper?','又要写一篇？'],['“A quick follow-up.”','“顺手再做一个。”'],
  ['“Just one more plot.”','“再补一张图就行。”'],['Does this count as a sequel?','这算续集吗？'],
  ['The lab is out of Fridays','这周还有几个周五？'],['New folder, same pajamas','新文件夹，旧睡衣'],
];
const tips=[
  ['Your PI says this one should be quick.','导师说这次很快。上次也是这么说的。'],
  ['New file. Same three people typing in the title.','刚建文档，标题栏里已经挤了三个光标。'],
  ['“Final” is available as a filename again.','新项目又能用一遍「终稿」了。'],
];
const reviews=[
  ['“Thanks for the feedback.”','“感谢您的宝贵意见。”'],['Reviewer 2 is typing','二号审稿人正在输入'],
  ['Time to sound grateful','轮到我表演感恩了'],['Do they mean my paper?','他看的真是我那篇？'],
];
const approach=[
  ['Reply to everyone','逐条回信'],['Run another test','补个实验'],['Answer the harshest','只回最低分'],['Use my notes','翻出笔记'],
];
const firstLine=t=>t?.split('\n')[0]||'';
export function paperBeat(s,scene,view) {
  const {kind,key,info,options}=scene;
  const labels={...view.labels};
  const next=(title,body)=>({...view,title,body,labels});
  const short=(id,pair)=>{
    const original=labels[id];
    if(Array.isArray(original)) labels[id]=[(original[0].startsWith('✦ ')?'✦ ':'')+local(pair),original[1]];
  };
  if(kind==='nextPaper') {
    labels.replicate=tr('Run it tonight','今晚就跑');
    labels.own=tr('Pitch my idea','换我的点子');
    labels.rest=tr('Start Monday','周一再说');
    return next(tr('“Enjoy the weekend!”','“周末好好休息。”'),tr('Friday, 11 p.m. “Any results yet?”','周五夜里十一点。“新实验跑完了吗？”'));
  }
  if(kind==='labLoop') {
    const idea=nextIdea(s);
    const opening=!idea && openingWords(s);
    const signed=!!s.topicDesk?.signed;
    const i=info.no-1;
    const instinct=info.instinct;
    if(instinct && labels.instinct) {
      const task=instinct===temperTypes.build?tr('Demo it','演示给同门'):
        instinct===temperTypes.mix?tr('Ask next door','去隔壁取经'):
        instinct===temperTypes.teach?tr('Teach it','教给新生'):tr('Test one case','找个反例');
      labels.instinct=['✦ '+task,labels.instinct[1]];
    }
    const heading=idea?.promised?tr('Remember that promise?','还记得开题时吹的牛吗？'):
      signed?tr('When do we start?','准备怎么开工？'):i?local(shifts[(i-1)%shifts.length]):view.title;
    const body=idea?.automatic?local(looseEnd(sourceOf(s,idea.from),idea.axis)):signed?local(tips[i%tips.length]):
      opening?tr('“'+quickTest(s,opening,1)+'. How hard can it be?”','“先'+quickTest(s,opening,1)+'。这能有多难？”'):
      info.previous?firstLine(view.body):tr('“Pick a topic. Or I’ll pick one for you.”','“你想做什么？没想好我可就点菜了。”');
    labels.check=[idea?.automatic || opening?tr('Run it. Leave at five.','照这个做，五点下班'):tr('Work regular hours','按部就班，准点下班'),tr('Full study','做完全部实验')];
    labels.rush=[tr('Pull an all-nighter','砍点内容，熬个夜'),tr('Faster · Health −7 · Energy −9','抢进度 · 健康 −7 · 精力 −9')];
    if(info.partner) labels.pair=[tr('Team up with ','拉上 ')+firstName(info.partner.name),tr('You lead · Energy −7','你当一作 · 精力 −7')];
    return next(heading,body);
  }
  if(kind==='proof' && nights[key]) {
    const [title,body]=nights[key];
    for(const {id} of options) if(edits[id]) short(id,edits[id]);
    const fig=info.pitch && !info.submissionHistory.length?tr('Fig. 2 · ','图二 · ')+local(finding(s,info)):'';
    return next(local(title),[local(body),fig].filter(Boolean).join(' '));
  }
  if(kind==='review') {
    for(const [i,id] of ['careful','experiments','weakest','note'].entries()) short(id,approach[i]);
    return next(local(reviews[(manuscriptNo(s,info)+info.submissionHistory.length-2)%reviews.length]),
      tr('Tap a score. Take a breath.','点分数看评语。先吸气，再回信。'));
  }
  if(kind==='revise') {
    short('revise',['Add one more test','补实验再投']);
    short('reframe',['Rewrite the intro','换个开头再投']);
    short('abandon',['Shelve this paper','封存这篇']);
    short('note',['Revise from my notes','照笔记改']);
    return next(view.title,tr('Another round, or let it go?','再投一次，还是放它一马？'));
  }
  if(kind==='submit') {
    const n=folio(manuscriptNo(s,info));
    return next(tr(`Send #${n} where?`,`稿件 ${n}，投哪儿？`),
      s.journey.pace==='quick'?tr('Quick remembers your pick. Full asks each time.','精简模式记住你的选择。细玩模式每篇都问。'):
        tr('Your inbox is about to become a slot machine.','选好投哪儿，接下来就靠刷新邮箱了。'));
  }
  if(kind==='proposalTalk' && key==='plan') {
    short('test',['Find a counterexample','找出反例，修正方法']);
    short('bridge',['Test why it works','拆开来看哪步管用']);
    short('field',['Have users try it','请人试用原型']);
    const when=shortLabel(info.date,s);
    const change=info.changed || info.moved?firstLine(view.body)+' ':'';
    return next(tr('Three more?!','还要三篇？！'),change+tr(
      `“I can hold ${when} for your qual. Now pitch the next three papers.”`,
      `“${when}的考位先给你留着。说说接下来三篇写啥？”`));
  }
  if(kind==='exam' && key==='prelim' && objectiveRun(s)) {
    const {status,mood}=prelimRecord(s);
    const file=status==='accepted'?tr('Paper accepted. “One figure, then lunch.”','论文已中。“讲张图，吃饭去。”'):
      status==='rejected'?tr('They project the rejection. “What do we fix?”','拒信投上大屏。“一起改。先补哪儿？”'):
      tr('“Two years and it’s still in review?”','“两年了，还在审？”');
    const vote=local({backs:['Your PI nods.','导师点头。'],neutral:['Your PI waits.','导师没接话。'],cold:['Your PI checks the clock.','导师看了眼表。']}[mood]);
    return next(view.title,file+' '+vote);
  }
  if(kind==='exam' && s.journey.slide?.key===key) {
    return next(view.title,key==='proposal'?tr('“Three more studies. Unless you’d like four?”','“再做三篇。你要是想做四篇也行。”'):
      tr('Someone kept your proposal. Of course they did.','居然真有人带了当年的开题报告。'));
  }
  return view;
}
