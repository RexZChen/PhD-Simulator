// The same little anomaly has been on slide twelve since the first Wednesday.
// Lines are reconstructed from the file at the time of the oral, never from
// translated save data or the committee that happens to be in office today.
import { slideQuestion } from './thesis-questions.js';
import { examConcerns } from '../data/degree.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';
import { hardQuestion } from '../engine/rites.js';
import { familyName } from '../i18n/people.js';
import { sideOfTable } from '../data/oral.js';
import { tr, local } from './reader-text.js';

export const secondsPerQuestion={prelim:12,proposal:18,defense:15};
const ask=(seat,line,b,h,r)=>({seat,line:local(line),replies:{b:local(b),h:local(h),r:local(r)}});

// The seats line up with the three faces in room214.js.
export function examiner(s,seat) {
  const who=sideOfTable(s)[seat];
  if(!who || /^member-\d-/.test(who)) return tr('Committee member','委员');
  const name=familyName(who);
  return tr('Prof. '+name,name+'老师');
}

function firstWednesday(topic) {
  const cases={
    theory:[
      ['“Four vertices. Where does your proof break?”','“一共就四个点。哪个点让你的证明不成立？”'],
      ['Draw the edge I missed','把漏掉的那条边画出来'],
      ['“It’s the edge. I missed it.”','“是边。我漏画了一条。”'],
      ['“Try a bigger graph. The bound holds.”','“这条结论只对大图成立。”'],
    ],
    ml:[
      ['“Great result. And the other nineteen seeds?”','“这次跑得不错。另外十九次呢？”'],
      ['Show all twenty runs','展示全部二十次结果'],
      ['“None beat the baseline.”','“都没跑赢旧方法。”'],
      ['“That run shows what’s possible.”','“至少证明有一次能赢。”'],
    ],
    systems:[
      ['“Eleven seconds for one request. Who timed it?”','“这十一秒，是服务器测的还是用户那边测的？”'],
      ['Compare client and server logs','比较两台机器的计时记录'],
      ['“We only timed the client.”','“我们只计了客户端的时间。”'],
      ['“One in ten thousand? I’d round down.”','“万分之一，可以忽略。”'],
    ],
    nlp:[
      ['“I said your paper was fine. How would you label that?”','“我要是说你这篇论文‘挺好的’，你怎么标？”'],
      ['Show both annotators’ labels','给他看两位标注员的答案'],
      ['“I’d need the rest of the review.”','“得看您后面还写了什么。”'],
      ['“I’ll take that as an accept.”','“我给您标个接收。”'],
    ],
    robotics:[
      ['“The robot drops a cup at four every day. Why four?”','“机械臂四点摔杯子。四点有什么特别？”'],
      ['Show where the lens catches glare','给他们看镜头里的反光'],
      ['“I can’t rule out the light yet.”','“还不知道是不是光照的影响。”'],
      ['“That’s why we demo it at three.”','“演示约在三点。”'],
    ],
    hci:[
      ['“Three seconds. They never touched the screen. How?”','“三秒就做完了。屏幕都没碰。怎么做到的？”'],
      ['Replay the keyboard input','放录像给委员看，手没碰屏幕，按了回车'],
      ['“We didn’t log the keyboard.”','“我们漏记了键盘输入。”'],
      ['“We set a lab record.”','“这是我们最快的受试者。”'],
    ],
  };
  return cases[topic] && ask(0,...cases[topic]);
}

function prelim({pages,again,concerns,topic},a) {
  if(!a) {
    if(again) return ask(0,
      ['“Six months on revisions. Which sentence came out?”','“给了你半年。上次那篇稿子，你删了哪句？”'],
      ['Show the two drafts side by side','对照两版，展示删掉的那句'],
      ['“The one with ‘always’ in it.”','“写着‘总是’的那句。”'],
      ['“I can defend it now.”','“我现在能证明它了。”']);
    if(concerns.includes('sample')) return ask(0,
      ['“There’s no work sample in your file. What can we see?”','“代表作这一栏是空的。我们看什么？”'],
      ['Show a reproducible failure','当场演示实验在哪一步失败'],
      ['“It failed. I kept the logs.”','“没做成。日志还在。”'],
      ['Pitch the paper I plan to write','讲讲打算怎么写这篇论文']);
    if(pages.some(p=>p.kind==='labLoop')) {
      const first=firstWednesday(topic);
      if(first) return first;
    }
    return ask(0,
      ['“Two years in the lab. What did you do yourself?”','“两年了。这里面哪部分是你自己做的？”'],
      ['Show the control experiment I ran','指出我做的那组对照实验'],
      ['“Just the last experiment.”','“只有最后一组实验。”'],
      ['Take credit for the whole idea','说整套思路都出自自己']);
  }
  if(a.length===1) return ask(2,{
    b:['“I can read the slide. What did you leave off it?”','“图我看得见。说件图上看不出来的事。”'],
    h:['“Okay. Now give me one thing you know for sure.”','“很好，答得够短。那你知道什么？”'],
    r:['“Can I quote you on that in the minutes?”','“好，我写进会议记录了啊。就照原话写？”'],
    _:['“Let me put it another way. Which part can we trust?”','“我换个问法。哪部分是我们可以信的？”'],
  }[a],
  ['Show where the results agree','圈出结果一致的地方'],
  ['Say where the claim falls short','“只在这组条件下成立。”'],
  ['Stand by the abstract','坚持摘要里写的结论']);
  if(concerns.includes('ta')) return ask(1,
    ['“One quick question. Where are my students’ grades?”','“哦对了。我那门课的成绩单呢？”'],
    ['Show the graded papers','交上批完的卷子'],
    ['“They’re late. I’ll finish Friday.”','“拖了。我的错。周五交。”'],
    ['Ask for another TA','请老师再派一名助教']);
  return ask(1,{
    b:topic==='ml' && !again && !concerns.includes('sample') && pages.some(p=>p.kind==='labLoop')?
      ['“What if seed twenty-one wins, too?”','“再换个随机种子，又赢了呢？”']:
      ['“And if the next result disagrees?”','“下一次如果不一样呢？”'],
    h:['“That’s a much smaller paper. What do you do Monday?”','“这么一改，文章就剩半篇了。周一先补什么？”'],
    r:['“Your abstract says ‘general.’ Can you prove yourself wrong?”','“摘要说‘普适’。我怎么证明你错了？”'],
    _:['“Start small. What would you try first?”','“从小处说。第一步你会试什么？”'],
  }[a[1]],
  ['Test a known failure case','拿以前失败的案例再测一次'],
  ['“I don’t know yet. I’d test the assumption.”','“还不知道。先验证那个假设。”'],
  ['Argue that the assumption holds','坚持原假设，不再验证']);
}

// The letter is closed. The committee can help write a stronger *next*
// submission. Their first suggestion follows the lab's actual workshop.
function workshop({pages,mood,again},a) {
  const prep=pages.findLast(p=>p.kind==='prelimPrep' && p.key==='rejected');
  if(!a) {
    const prompts={
      empirical:['“I’ll be Reviewer 2. Is that comparison fair?”','“我来当审稿人。这个对照公平吗？”'],
      theory:['“I’ll be Reviewer 2. Where do you use that assumption?”','“我来当审稿人。这个假设哪一步用到了？”'],
      repro:['“Let me try this on my machine. What do I need?”','“换我电脑上试试。得先装什么？”'],
      mild:['“Your abstract has three claims. Which one is new?”','“摘要里有三个结论。新的是哪个？”'],
      desk:['“No reviews? Fine, we’ll write one. What’s missing on page one?”','“没给评语？我们来当审稿人。第一页漏了什么？”'],
    };
    const line=again?['“We filled a board last time. Which idea did you keep?”','“上次写满了一块白板。后来用了哪条建议？”']:
      prompts[prep?.result]||prompts.desk;
    return ask(0,line,
      ['Work it out on the whiteboard','在白板上重做关键步骤'],
      ['“I should’ve shown that step.”','“这正是我没写清的地方。”'],
      ['“It’s in the appendix.”','“附录里写了。”']);
  }
  if(a.length===1) {
    const agree=prep?.choice==='model'?['“Good start. After ‘we agree,’ what do you promise to change?”','“‘我们同意’，开头挺好。那咱们改什么？”']:
      prep?.choice==='rewrite'?['“Hand me that red pen. What are we cutting?”','“红笔给我。咱们删哪句？”']:
      ['“I can run that before lunch. What would it prove?”','“这个检验我十分钟能做完。能说明什么？”'];
    return ask(2,{
      b:agree,
      h:['“I’ll take notes. Give me the line you wish they’d read.”','“好，我来记。说一句你希望他们读到的话。”'],
      r:['“I missed it too. Let’s move it to page one. What comes out?”','“我也没看见。挪到第一页吧。腾掉哪句？”'],
      _:['A second marker squeaks. “How about a one-line claim?”','另一支笔吱地响了。“先写一句结论，怎么样？”'],
    }[a],
    ['Rewrite the claim so we can test it','把摘要第一句改成能验证的结论'],
    ['“We can’t claim it works in every case.”','“还不能说所有情况都成立。”'],
    ['“I’d keep ‘universal’ in the title.”','“题目里还是保留‘通用’吧。”']);
  }
  return ask(1,{
    backs:['“I’ll take the rewrite. What do you need from the rest of us?”','“文字我来改。还需要大家帮你做什么？”'],
    neutral:['“Before I erase this, what goes into the next submission?”','“趁我还没擦白板，下次投稿要加什么？”'],
    cold:['“We just spent an hour on this. Why give you another term?”','“我们已经花了一小时。凭什么再给你一学期？”'],
  }[mood],
  ['Ask someone else to verify the result','请同门独立验证一次'],
  ['Name the weak spot I’ll fix','说明自己会补哪个实验'],
  ['“Could we get different reviewers?”','“换一批审稿人就行。”']);
}

function accepted({mood,again,topic},a) {
  if(!a) {
    const example={
      theory:['“That four-vertex example would make a lovely exam question. May I?”','“四个点的例子，正好拿来出考题。借我用用？”'],
      ml:['“Can I borrow the plot with all twenty seeds? My class insists on showing me one.”','“二十个种子那张图借我上课用用？我的学生只给我看一个。”'],
      systems:['“Can I borrow the two clocks for my lecture? I have eleven seconds to fill.”','“两只钟那个例子借我上课用用？正好还差十一秒。”'],
      nlp:['“May I show my class the slide about ‘fine’? It’s fine. In the good sense.”','“‘挺好的’那页借我上课用用？确实挺好的。”'],
      robotics:['“Could I show the cup video in class? I teach at four.”','“杯子那段视频借我上课放放？我的课正好在四点。”'],
      hci:['“Can I show my class what happened with the Enter key?”','“回车键的故事，能借我给学生讲讲吗？”'],
    };
    const line=again?['“Congratulations. May I keep this copy for my class?”','“恭喜。这份能给我留着上课用吗？”']:
      example[topic]||['“Congratulations. Can I show this figure in my class?”','“恭喜啊。这张图我能拿去上课用吗？”'];
    return ask(0,line,
      ['Offer to send the final version','答应发一份终稿'],
      ['“Of course. Let me add the credits.”','“当然。我把合作者名字补上。”'],
      ['Volunteer to give the lecture','答应下周替老师上那节课']);
  }
  if(a.length===1) return ask(2,{
    b:['“Thanks. Whose names go on the slide?”','“谢谢。幻灯片上写哪几位的名字？”'],
    h:['“Good point. Who else should I thank?”','“对了，还得谢哪几位？”'],
    r:['“Tuesday at eight, then. Who’s coming with you?”','“那就下周二早八。还有谁跟你来？”'],
    _:['“No hurry. Who should I ask?”','“不着急。这事我找谁？”'],
  }[a],
  ['Point to the author list','指给委员看论文的作者名单'],
  ['Name the people who helped','说说谁帮了什么忙'],
  ['“You only need me.”','“找我一个就够了。”']);
  return ask(1,{
    backs:['“I’m happy to keep working with you. Monday, same time?”','“我愿意接着带你。周一，老时间？”'],
    neutral:['“One last thing. What’s on our agenda for Monday?”','“最后一句。周一咱俩聊什么？”'],
    cold:['“They like the paper. What would we work on next?”','“他们喜欢这篇论文。咱俩还有什么能一起做的？”'],
  }[mood],
  ['Schedule a meeting to plan the next study','约周一讨论下个课题'],
  ['Pick one open question from the paper','带上论文没答完的一个问题'],
  ['Promise another paper this term','保证这学期再出一篇']);
}

function pressure(ctx,a) {
  if(ctx.status==='accepted') return accepted(ctx,a);
  if(ctx.status==='rejected') return workshop(ctx,a);
  if(!a && ctx.again) return ask(0,
    ['“Still under review. What’s changed since you were last in this room?”','“还是这间屋，还是在审。说件变了的事。”'],
    ['Show the control I added','展示新加的对照'],
    ['“I took out the word ‘always’.”','“我删掉了‘总是’两个字。”'],
    ['“Well, we’re closer to a decision.”','“离出结果更近了。”']);
  if(a.length<2) return prelim(ctx,a);
  return ask(1,{
    backs:['“I’ve seen the rest of the work. Tell them what happens if it’s rejected.”','“剩下的活我都看过了。告诉他们，被拒了你怎么办？”'],
    neutral:['“The reviewers have all semester. We vote today. Why should I vote yes?”','“审稿人能拖几个月，我今天就得投票。凭什么投你过？”'],
    cold:['“Under review buys you a seat here. Why keep a desk for you next year?”','“论文在审，够你参加预考。明年凭什么还给你留工位？”'],
  }[ctx.mood],
  ['Lay out the next experiment','列出下一组实验的步骤'],
  ['Explain what could go wrong and my backup','说清最怕哪儿出错，准备怎么补救'],
  ['“It won’t be rejected.”','“这篇不会被拒。”']);
}

function newStudies({again,pages,hard},a) {
  if(!a) {
    const plan=pages.findLast(p=>p.kind==='proposalTalk' && p.key==='plan')?.choice;
    const study={
      test:['“No counterexample so far. How do you find the limits and test a fix?”',
        '“要是一直找不到反例，你怎么证明这方法在哪儿管用？”'],
      bridge:['“You skip a step and the method works better. What do you test next?”',
        '“删一步效果反而更好。换到别的领域，你打算重做哪个版本？”'],
      field:['“The prototype survives the stress test. Nobody uses it. What’s study three?”',
        '“软件通过了压力测试，可没人肯用。第三项研究找谁做？”'],
    };
    const line=again?['“You’ve had time to redraw the plan. Where do the three studies end?”','“新方案有三项。每一项怎样才算做完？”']:
      study[plan]||(hard?['“Suppose study two fails. Where does that leave study three?”','“第二项做砸了。第三项怎么办？”']:
        ['“Three new papers. Convince me the last two can stand on their own.”','“再做三篇。要是第一篇没做成，后两篇还能成立吗？”']);
    const fallback={
      test:['List what works and test the extremes','列出已验证的情况，再测极端情况'],
      bridge:['Test both versions in a new setting','在新领域把两个版本各跑一遍'],
      field:['Interview the people who said no','去问试用者为什么不愿接着用'],
    };
    return ask(0,line,
      !again && fallback[plan]||['Give each study a test and a stopping point','说明三项各自怎么做、怎么验收'],
      ['Narrow the last study and explain why','缩小第三项的范围，说清理由'],
      ['“I can finish all three this year.”','“三篇今年肯定都能做完。”']);
  }
  return ask(2,{
    b:['“The third test is a tie. Do we need a fourth study?”','“第三项里两种方法效果一样。要再做第四项吗？”'],
    h:['“The part you just cut sounds promising. A fourth paper?”','“刚砍掉那部分不错啊。单独写第四篇？”'],
    r:['“A year to spare? Good. Room for a fourth paper.”','“这么快？那再写第四篇吧？”'],
    _:['The chair writes “4?” in the margin. “Where do you stop?”','主席在页边写下「4？」。“你准备做到哪儿停？”'],
  }[a],
  ['Show why three studies are enough','在白板上写明为什么三项就够了'],
  ['“I’d cover that in the discussion.”','“这点放进讨论部分，不另开一篇。”'],
  ['“Sure. Let’s make it a fourth paper.”','“行，这个能单独再写一篇。”']);
}

function proposal({again,pages,hard},a) {
  if(!a) {
    const plan=pages.findLast(p=>p.key==='thesis_decide')?.choice;
    const rush=pages.some(p=>p.kind==='labLoop' && p.choice==='rush');
    const line=again?['“What if the next result contradicts your first paper?”','“假如下组结果跟第一篇论文打架呢？”']:
      rush?['“It says ‘Future Work.’ What date should I put down for the future?”','“这页写的是‘未来工作’。具体是未来哪天？”']:
      hard?['“If the next experiment fails, what was the contribution?”','“下个实验要是失败了，贡献在哪儿？”']:
      plan==='artefact'?['“Nobody installs it. What can you still put in a thesis?”','“假如没人装这套系统，毕业论文里还能写什么？”']:
      plan==='method'?['“Where does your method break? How would you know?”','“你的方法到哪儿会失效？怎么判断？”']:
      ['“What result would actually change your mind?”','“什么结果能让你真的改变主意？”'];
    if(again) return ask(0,line,
      ['Publish both results side by side','把相互矛盾的结果一起写出来'],
      ['Narrow the first paper’s claim','缩小第一篇结论的适用范围'],
      ['Stake the thesis on a third test','再跑一次，以第三次结果为准']);
    if(rush) return ask(0,line,
      ['Schedule the test for Monday','把验证实验排进下周一'],
      ['Drop the last aim to make time','取消最后一项研究，腾时间验证'],
      ['Promise the whole thing this term','承诺这学期全部做完']);
    return ask(0,line,
      ['Design a test that could prove me wrong','设计一个能推翻假设的实验'],
      ['Scale back to one answerable question','只研究最有把握的那个问题'],
      ['Bet the thesis on one big experiment','押上整篇论文，做一次大实验']);
  }
  return ask(2,{
    b:['“Suppose both sides tie. Do you still get a Chapter Four?”','“最后打了个平手。你还有第四章吗？”'],
    h:['“The part you just cut was my favorite. Can I have it back?”','“你刚删掉的那段我最喜欢。能加回来吗？”'],
    r:['“I like it. You have half the time and one machine.”','“挺好。现在时间减半，机器只有一台。”'],
    _:['“Your last slide says ‘Questions?’ I have one. Where do you stop?”','“最后一页写‘有问题吗’。有。做到哪儿算完？”'],
  }[a],
  ['Write down when I’ll stop testing','写清做到哪一步就算完成'],
  ['Explain why a shorter chapter is enough','保留一个小章节，解释取舍'],
  ['“We could make that a second paper.”','“那个可以再写一篇。”']);
}

function defense({again,pages,hard,scope},a) {
  const snacks=pages.some(p=>p.kind==='eve' && p.choice==='snacks');
  if(!a) {
    if(again) return ask(2,
      ['“Can we go straight to the paragraph we asked you to change?”','“咱们直接看上次让你改的那一段吧？”'],
      ['Compare the original and revised pages','把新旧两页放在一起'],
      ['Explain why one line is still wrong','讲清哪一句还改不了'],
      ['Start from slide one','从第一页重讲，暂时绕开这段']);
    if(hard) return ask(2,
      ['“Back to slide twelve. Could this be a measurement error?”','“回到第十二页。有没有可能是测量误差？”'],
      ['Show the independent measurement','展示另一个人重做实验的结果'],
      ['“Maybe. Here’s the margin of error.”','“有可能。误差范围在这里。”'],
      ['“Two reviewers asked me that.”','“有两位审稿人也这么问。”']);
    return snacks?ask(2,
      ['“Sorry to interrupt. Is there a Diet Coke?”','“抱歉打断一下。有无糖的吗？”'],
      ['Point to the cooler','指给委员看冰桶里的饮料'],
      ['“Water. Sorry.”','“有水。不好意思。”'],
      ['Ask the front row to check','请第一排帮忙找无糖饮料']):
      ask(2,
      ['“Sorry. Are those for us?” A hand hovers over the plate.','“打断一下。这个可以吃吗？”手已经伸到盘子上了。'],
      ['Slide the plate over','把盘子递过去'],
      ['“I think so.”','“应该可以。”'],
      ['Call a five-minute snack break','提议中场休息五分钟']);
  }
  const promise=pages.findLast(p=>p.kind==='exam' && p.key==='proposal')?.answers?.at(-1);
  // A different member asks the last question. The cut between the two
  // voices is a sound in the room, not somebody else's line of dialogue.
  const reaction=again||hard?
    {b:['A pen taps the page.','笔尖在那页上点了两下。'],h:['Someone makes a note.','有人低头记了一笔。'],r:['A laptop snaps shut.','有台笔记本啪地合上了。'],_:['A page turns.','有人翻了一页。']}[a]:
    snacks?{b:['A can hisses open.','嗤的一声，拉环开了。'],h:['Water splashes into a cup.','有人往纸杯里倒水。'],r:['The front row starts digging.','第一排真的翻找起来。'],_:['A friend finds a can.','同门递过去一罐。']}[a]:
      {b:['The plate travels down the table.','纸盘沿着长桌传了下去。'],h:['A napkin unfolds.','有人抖开一张餐巾纸。'],r:['Chairs scrape the floor.','椅子腿在地板上刮了一阵。'],_:['A friend passes the plate.','同门把盘子递了过去。']}[a];
  const appendix=pages.findLast(p=>p.kind==='lastYear' && p.key==='appendix');
  if(appendix) {
    const scripts=appendix.choice==='replicate';
    const callback=scripts?['“My student got the same number with your script. What does that prove?”','“我学生跑了你的脚本，数一样。这能证明什么？”']:
      ['“Your appendix has six pages of failed runs. Which one would you keep?”','“附录里六页失败记录。只能留一条，你留哪条？”'];
    const line=reaction.map((text,i)=>text+(i?'':' ')+callback[i]);
    return scripts?ask(1,line,
      ['Show which claim the rerun supports','指出这次重跑证实了哪条结论'],
      ['“Same inputs. We still need fresh data.”','“输入也一样。还得换批数据试。”'],
      ['“Can we keep the machine exactly as is?”','申请把那台电脑封存']):
      ask(1,line,
      ['Show the run that proved me wrong','挑出推翻最初假设的那次实验'],
      ['Explain the failure I still can’t trace','挑出至今弄不懂的一次失败'],
      ['“The one that cost the most GPU hours.”','“最费显卡的那次实验。”']);
  }
  if(scope) {
    const callback=scope.need===4?['“That fourth paper we added at your proposal. Was it worth it?”','“开题时多加的第四项。现在看，值吗？”']:
      promise==='h'?['“You said you’d address that in the discussion. What did you conclude?”','“你说要留到讨论部分。现在有结论了吗？”']:
      ['“Three studies. Which result changed your mind?”','“三项研究做下来，哪条结果让你改了主意？”'];
    const question=reaction.map((text,i)=>text+(i?'':' ')+callback[i]);
    if(scope.need===4) return ask(1,question,
      ['“Yes. It showed where the method fails.”','“值。它证明了这方法在哪儿会失效。”'],
      ['“It took months. The conclusion held.”','“多做了几个月，结论没变。”'],
      ['“Ask me about a fifth after I graduate.”','“还够写第五篇。等我毕业再写。”']);
    if(promise==='h') return ask(1,question,
      ['Show the new paragraph and the data','翻到讨论那段，给他们看证据'],
      ['“We still need fresh data to tell.”','“还没定论，得换批数据再试。”'],
      ['“That deserves its own paper.”','“这问题值得再写一篇。”']);
    return ask(1,question,
      ['Show the result I didn’t expect','展示最出乎意料的结果'],
      ['Explain what I would do differently','讲讲重来一遍会怎么做'],
      ['Pull up all thirty backup slides','打开三十页备用幻灯片']);
  }
  const next=promise==='r'?['“You mentioned a second paper. How’s it coming?”','“你说也许还能写一篇。写到哪儿了？”']:
    promise==='b'?['“The stopping rule you wrote on that board. Have you met it?”','“资格考写在白板上的停止条件，达到了吗？”']:
    promise==='h'?['“You said Chapter Four would be short. How short?”','“你当时说第四章会很短。多短？”']:
    ['“So. What will you do next?”','“那，接下来干嘛？”'];
  const line=reaction.map((text,i)=>text+(i?'':' ')+next[i]);
  if(promise==='b') return ask(1,line,
    ['Match the results to the rule','逐条对照当时写下的条件'],
    ['“For this thesis, yes.”','“论文要求达到了，还能继续做。”'],
    ['Pull up all thirty backup slides','打开三十页备用幻灯片']);
  if(promise==='h') return ask(1,line,
    ['Open the table of contents','翻到目录那一页'],
    ['“Six pages. Two are figures.”','“六页。两页是图。”'],
    ['“Does the appendix count?”','“附录算吗？”']);
  if(promise==='r') return ask(1,line,
    ['Show the draft in the appendix','翻到附录里的草稿'],
    ['“It has a title.”','“题目起好了。”'],
    ['Promise a draft by Monday','答应周一发一版给他们']);
  return ask(1,line,
    ['Show my handoff notes','把交接笔记投到屏幕上'],
    ['“I don’t know yet.”','“我还没想好。”'],
    ['Open the backup slides','打开备用幻灯片']);
}

// A journal can be opened years after the exam, in the other language.
// Limit callbacks to choices that preceded this particular sitting.
export function oralQuestion(s,key,answers='',page) {
  const pages=page?s.journey.pages.slice(0,s.journey.pages.indexOf(page)):s.journey.pages;
  const again=page?page.value>1:s.milestones[key+'Attempts']>0;
  if(key==='prelim') {
    const concerns=page?page.result?.split(',')||[]:examConcerns(s);
    const ctx={pages,again,topic:s.player.profile.topic,concerns};
    if(!objectiveRun(s)) return prelim(ctx,answers);
    const {status,mood}=page?{status:concerns.at(-2),mood:concerns.at(-1)}:prelimRecord(s);
    return pressure({...ctx,status,mood},answers);
  }
  const slide=page?page.slide:s.journey.slide;
  if(slide?.key===key && !answers) return slideQuestion(s,slide,again,ask);
  const hard=page?.hard??(!!s.advisor && hardQuestion(s,key));
  if(key==='proposal') return (objectiveRun(s)?newStudies:proposal)({pages,again,hard},answers);
  return defense({pages,again,hard:hard || !!slide,scope:objectiveRun(s) && s.milestones.scope},answers);
}

export const silence=key=>({
  prelim:tr('You get as far as “I” before the next voice comes in.','你刚说了个“我”字，旁边已经有人开口了。'),
  proposal:tr('Someone writes “TBD” in the minutes and underlines it twice.','有人在页边写下「待定」，又描了一遍。'),
  defense:tr('The microphone picks up the ice settling in a cup.','麦克风收进了冰块滑到杯底的声音。'),
})[key];

export function minutes(s,p) {
  if(!p.answers) return [];
  return [...p.answers].map((id,i)=>{
    const {line,replies}=oralQuestion(s,p.key,p.answers.slice(0,i),p);
    return {line,reply:id==='_'?silence(p.key):replies[id]};
  });
}
