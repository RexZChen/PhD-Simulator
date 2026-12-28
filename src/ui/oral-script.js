// The same little anomaly has been on slide twelve since the first Wednesday.
// Lines are reconstructed from the file at the time of the oral, never from
// translated save data or the committee that happens to be in office today.
import { examConcerns } from '../data/degree.js';
import { hardQuestion } from '../engine/rites.js';
import { lastName } from '../engine/state.js';
import { sideOfTable } from '../data/oral.js';
import { tr, local } from './reader-text.js';

export const secondsPerQuestion={prelim:12,proposal:18,defense:15};
const ask=(seat,line,b,h,r)=>({seat,line:local(line),replies:{b:local(b),h:local(h),r:local(r)}});

// The seats line up with the three faces in room214.js.
export function examiner(s,seat) {
  const who=sideOfTable(s)[seat];
  if(!who || /^member-\d-/.test(who)) return tr('Committee member','委员');
  const name=lastName(who);
  return tr('Prof. '+name,name+' 老师');
}

function firstWednesday(topic) {
  const cases={
    theory:[
      ['“Four vertices. Which one breaks your proof?”','“一共就四个点。哪个点让你的证明不成立？”'],
      ['Draw the missing edge','把漏掉的那条边画出来'],
      ['“It’s the edge. I missed it.”','“是边。我漏画了一条。”'],
      ['“The bound holds for large graphs.”','“图够大，上界就成立。”'],
    ],
    ml:[
      ['“Lovely result. How did the other nineteen seeds do?”','“跑得不错。另外十九个种子呢？”'],
      ['Put up all twenty runs','投出全部二十次的结果'],
      ['“None beat the baseline.”','“都没跑赢基线。”'],
      ['“This one shows what’s possible.”','“这次说明了潜力。”'],
    ],
    systems:[
      ['“Eleven seconds for one request. Whose clock?”','“那次请求等了十一秒。看的是谁的钟？”'],
      ['Line up both logs','把两端的日志对齐'],
      ['“We only timed the client.”','“我们只计了客户端的时间。”'],
      ['“One in ten thousand is negligible.”','“万分之一，可以忽略。”'],
    ],
    nlp:[
      ['“So when I say this paper is fine, what did I mean?”','“我要是说你这篇论文‘挺好的’，你怎么标？”'],
      ['Show both annotators’ labels','给他看两位标注员的答案'],
      ['“I’d need the rest of the review.”','“得看您后面还写了什么。”'],
      ['“I’d put you down as an accept.”','“我给您标个接收。”'],
    ],
    robotics:[
      ['“The arm drops the cup at four. What happens at four?”','“机械臂四点摔杯子。四点有什么特别？”'],
      ['Show the glare on the lens','给他们看镜头里的反光'],
      ['“I can’t rule out the light yet.”','“目前还排除不了光照。”'],
      ['“Our demo is at three.”','“演示约在三点。”'],
    ],
    hci:[
      ['“Three seconds. They never touched the screen. How?”','“三秒就做完了。屏幕都没碰。怎么做到的？”'],
      ['Replay the Enter keystroke','回放那次回车键记录'],
      ['“We didn’t log the keyboard.”','“我们漏记了键盘输入。”'],
      ['“Our fastest participant.”','“这是我们最快的受试者。”'],
    ],
  };
  return cases[topic] && ask(0,...cases[topic]);
}

function prelim({pages,again,concerns,topic},a) {
  if(!a) {
    if(again) return ask(0,
      ['“You’ve had six months. Which sentence did you take out?”','“给了你半年。上次那句话，删了哪句？”'],
      ['Show the two drafts side by side','两版并排，投出删改记录'],
      ['“The one that said ‘always’.”','“写着‘总是’的那句。”'],
      ['“I can defend it now.”','“我现在能证明它了。”']);
    if(concerns.includes('sample')) return ask(0,
      ['“The slot for a work sample is blank. What can we look at?”','“代表作这一栏是空的。我们看什么？”'],
      ['Show a reproducible failure','演示怎么稳定地复现失败'],
      ['“It failed. I kept the logs.”','“没做成。日志还在。”'],
      ['Pitch the paper you might write','讲讲打算怎么写这篇论文']);
    if(pages.some(p=>p.kind==='labLoop')) {
      const first=firstWednesday(topic);
      if(first) return first;
    }
    return ask(0,
      ['“Two years. What here did you do yourself?”','“两年了。这里面哪部分是你自己做的？”'],
      ['Point to the control','指给他看那组对照'],
      ['“Just the last experiment.”','“只有最后一组实验。”'],
      ['Claim the idea behind all of it','说整套思路都出自自己']);
  }
  if(a.length===1) return ask(2,{
    b:['“I can see the slide. What can’t it tell me?”','“图我看得见。说件图上看不出来的事。”'],
    h:['“Good. A short answer. Now, what DO you know?”','“很好，答得够短。那你知道什么？”'],
    r:['“Fine. I’ll put that in the minutes. Word for word?”','“好，我写进会议记录了啊。就照原话写？”'],
    _:['“Let me put it another way. Which part can we trust?”','“我换个问法。哪部分是我们可以信的？”'],
  }[a],
  ['Show where the results agree','圈出结果一致的地方'],
  ['Qualify the claim, out loud','当着他们的面，补上限定条件'],
  ['Stand by the abstract','摘要怎么写的，就怎么说']);
  if(concerns.includes('ta')) return ask(1,
    ['“One more thing. Where are my students’ grades?”','“哦对了。我那门课的成绩单呢？”'],
    ['Show the marked stack','拿出已经改完的那一摞'],
    ['“Late. My fault. Friday.”','“拖了。我的错。周五交。”'],
    ['Ask for another TA','再要一个助教']);
  return ask(1,{
    b:topic==='ml' && !again && !concerns.includes('sample') && pages.some(p=>p.kind==='labLoop')?
      ['“What if seed twenty-one wins, too?”','“第二十一个种子也赢了呢？”']:
      ['“And if the next result disagrees?”','“下一次如果不一样呢？”'],
    h:['“That’s a much smaller paper. What do you do Monday?”','“这么一改，文章就剩半篇了。周一干嘛？”'],
    r:['“Your abstract says ‘general’. How would I prove you wrong?”','“摘要说‘普适’。我怎么证明你错了？”'],
    _:['“Start small. What would you try first?”','“从小处说。第一步你会试什么？”'],
  }[a[1]],
  ['Test a known failure case','拿一个已知会失败的例子试试'],
  ['“I don’t know yet. I’d test the assumption.”','“还不知道。先验证那个假设。”'],
  ['Defend the assumption itself','坚持这个假设没问题']);
}

function proposal({again,pages,hard},a) {
  if(!a) {
    const plan=pages.findLast(p=>p.key==='thesis_decide')?.choice;
    const rush=pages.some(p=>p.kind==='labLoop' && p.choice==='rush');
    const line=again?['“What if the next result contradicts your first paper?”','“假如下组结果跟第一篇论文打架呢？”']:
      rush?['“You put this under Future Work. When exactly is the future?”','“这页写的是‘未来工作’。具体是未来哪天？”']:
      hard?['“If the next experiment fails, what was the contribution?”','“下个实验要是失败了，贡献在哪儿？”']:
      plan==='artefact'?['“Nobody installs it. What can you still put in a thesis?”','“假如没人装这套系统，毕业论文里还能写什么？”']:
      plan==='method'?['“Where does your method break? How would you know?”','“你的方法到哪儿会失效？怎么判断？”']:
      ['“What result would actually change your mind?”','“什么结果能让你真的改变主意？”'];
    if(again) return ask(0,line,
      ['Publish the disagreement','把相互矛盾的结果一起写出来'],
      ['Narrow the first paper’s claim','缩小第一篇结论的适用范围'],
      ['Stake the thesis on a third test','再做一次，把论文押在第三次上']);
    if(rush) return ask(0,line,
      ['Put a test on next Monday’s calendar','把验证实验排进下周一'],
      ['Cut the last aim to make room','砍掉最后一项，腾时间做它'],
      ['Promise the whole thing this term','承诺这学期全部做完']);
    return ask(0,line,
      ['Specify a test that could rule it out','给出一个能推翻它的检验'],
      ['Scale back to one answerable question','收窄到一个能回答的问题'],
      ['Bet the thesis on one big experiment','押在那个最大的实验上']);
  }
  return ask(2,{
    b:['“Suppose both sides tie. Do you still get a Chapter Four?”','“最后打了个平手。你还有第四章吗？”'],
    h:['“The part you just cut was my favorite. Can I have it back?”','“你刚删掉的那段我最喜欢。能加回来吗？”'],
    r:['“I like it. You have half the time and one machine.”','“挺好。现在时间减半，机器只有一台。”'],
    _:['“Your last slide says ‘Questions?’ I have one. Where do you stop?”','“最后一页写‘有问题吗’。有。做到哪儿算完？”'],
  }[a],
  ['Draw a stopping rule on the board','在白板上写下停止条件'],
  ['Keep a smaller chapter. Say why.','保留一个小章节，解释取舍'],
  ['“We could make that a second paper.”','“那个可以再写一篇。”']);
}

function defense({again,pages,hard},a) {
  const snacks=pages.some(p=>p.kind==='eve' && p.choice==='snacks');
  if(!a) {
    if(again) return ask(2,
      ['“Can we go straight to the paragraph we asked you to change?”','“咱们直接看上次让你改的那一段吧？”'],
      ['Put the old and new pages together','把新旧两页放在一起'],
      ['Explain the line you couldn’t fix','讲清哪一句还改不了'],
      ['Start from slide one','从第一页开始铺垫']);
    if(hard) return ask(2,
      ['“Back to slide twelve. Could this be a measurement error?”','“回到第十二页。有没有可能是测量误差？”'],
      ['Show the independent check','亮出独立验证的结果'],
      ['“It could. Here’s the margin.”','“有可能。误差范围在这里。”'],
      ['“Two reviewers asked me that.”','“有两位审稿人也这么问。”']);
    return snacks?ask(2,
      ['“Sorry to interrupt. Is there a diet one?”','“抱歉打断一下。有无糖的吗？”'],
      ['Point to the cooler','指指冰桶'],
      ['“Water. Sorry.”','“有水。不好意思。”'],
      ['Ask the front row to check','请第一排帮忙翻翻']):
      ask(2,
      ['“Sorry. Are those for us?” A hand hovers over the plate.','“打断一下。这个可以吃吗？”手已经伸到盘子上了。'],
      ['Slide the plate over','把盘子递过去'],
      ['“I think so.”','“应该可以。”'],
      ['Call a five-minute break','提议中场休息五分钟']);
  }
  const promise=pages.findLast(p=>p.kind==='exam' && p.key==='proposal')?.answers?.at(-1);
  // A different member asks the last question. The cut between the two
  // voices is a sound in the room, not somebody else's line of dialogue.
  const reaction=again||hard?
    {b:['A pen taps the page.','笔尖在那页上点了两下。'],h:['Someone makes a note.','有人低头记了一笔。'],r:['A laptop snaps shut.','有台笔记本啪地合上了。'],_:['A page turns.','有人翻了一页。']}[a]:
    snacks?{b:['A can hisses open.','嗤的一声，拉环开了。'],h:['Water splashes into a cup.','有人往纸杯里倒水。'],r:['The front row starts digging.','第一排真的翻找起来。'],_:['A friend finds a can.','同门递过去一罐。']}[a]:
      {b:['The plate travels down the table.','纸盘沿着长桌传了下去。'],h:['A napkin unfolds.','有人抖开一张餐巾纸。'],r:['Chairs scrape the floor.','椅子腿在地板上刮了一阵。'],_:['A friend passes the plate.','同门把盘子递了过去。']}[a];
  const next=promise==='r'?['“You mentioned a second paper. How’s it coming?”','“你说也许还能写一篇。写到哪儿了？”']:
    promise==='b'?['“The stopping rule you wrote on that board. Have you met it?”','“资格考写在白板上的停止条件，达到了吗？”']:
    promise==='h'?['“You said Chapter Four would be short. How short?”','“你当时说第四章会很短。多短？”']:
    ['“So. What will you do next?”','“那，接下来干嘛？”'];
  const line=reaction.map((text,i)=>text+(i?'':' ')+next[i]);
  if(promise==='b') return ask(1,line,
    ['Match the results to the rule','把结果一条条对上去'],
    ['“For this thesis, yes.”','“对这本论文来说，达到了。”'],
    ['Open thirty backup slides','打开备用的三十页']);
  if(promise==='h') return ask(1,line,
    ['Open the table of contents','翻到目录那一页'],
    ['“Six pages. Two are figures.”','“六页。两页是图。”'],
    ['“Does the appendix count?”','“附录算吗？”']);
  if(promise==='r') return ask(1,line,
    ['Show the draft in the appendix','翻到附录里的草稿'],
    ['“It has a title.”','“题目起好了。”'],
    ['Offer to send a draft on Monday','答应周一发一版给他们']);
  return ask(1,line,
    ['Show the handover notes','把交接笔记投到屏幕上'],
    ['“I don’t know yet.”','“我还没想好。”'],
    ['Open the backup slides','打开备用幻灯片']);
}

// A journal can be opened years after the exam, in the other language.
// Limit callbacks to choices that preceded this particular sitting.
export function oralQuestion(s,key,answers='',page) {
  const pages=page?s.journey.pages.slice(0,s.journey.pages.indexOf(page)):s.journey.pages;
  const again=page?page.value>1:s.milestones[key+'Attempts']>0;
  if(key==='prelim') return prelim({pages,again,topic:s.player.profile.topic,
    concerns:page?page.result?.split(',')||[]:examConcerns(s)},answers);
  const hard=page?.hard??(!!s.advisor && hardQuestion(s,key));
  return (key==='proposal'?proposal:defense)({pages,again,hard},answers);
}

export const silence=key=>({
  prelim:tr('You get as far as “I” before the next voice comes in.','你刚说了个“我”字，旁边已经有人开口了。'),
  proposal:tr('Someone writes “TBD” in the margin. Twice.','有人在页边写下「待定」，又描了一遍。'),
  defense:tr('The microphone picks up the ice settling in a cup.','麦克风收进了冰块滑到杯底的声音。'),
})[key];

export function minutes(s,p) {
  if(!p.answers) return [];
  return [...p.answers].map((id,i)=>{
    const {line,replies}=oralQuestion(s,p.key,p.answers.slice(0,i),p);
    return {line,reply:id==='_'?silence(p.key):replies[id]};
  });
}
