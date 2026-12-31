import { schools } from './catalog.js';
import { interviewQuestions } from './threads.js';

// Each opening owns a follow-up. The last part of the student's answer
// becomes the next speaker's first line, even after changing languages.
export const cases={
  outlier:'overnight',credit:'sharedLead',budget:'teaching',
  replica:'erratum',handoff:'release',counterexample:'dueTonight',
};
export const closers=['absentPI','exit','supervision','politics','workload','otherOffer'];
export const callbacks={student:['queue','triage'],faculty:['scope','defend']};
export const invites={
  parent:['“Bring a result, including the bit you’d usually crop.”','“带张实验图来。平时汇报要裁掉的那半边，我最想看。”'],
  ghost:['The calendar invite has no subject. A second email says “Research. Yours.”',
    '日历邀请没写主题。第二封邮件补了四个字。“你的研究。”'],
  chaos:['“See you on Tuesday.” Both Tuesdays in the thread have passed. Then a working link arrives.',
    '“周二见。”已经过了两个周二，教授终于把会议链接发来了。'],
  star:['“I’ve got 15 minutes before boarding. Bring one thing that surprised you.”',
    '“登机前有十五分钟。讲一个让你意外的结果。”'],
  empire:['“Bring one project.” The invite lists more people than your project does.',
    '“挑个项目来讲。”会议邀请里的人比项目组还多。'],
  warlord:['“Pick your strongest claim. I’ll try to take it apart.”',
    '“挑一句你最有把握的结论。我来试试能不能推翻。”'],
};
// The drawing and the transcript must hash the same untranslated string.
// A callback from a lab member does not invent a name for the student.
export function interviewHost(s,app,round=app?.interview?.qs?.includes('returnCall')?2:1) {
  const speaker=round===2?app?.interview?.story?.caller:'advisor';
  const school=app?.schoolId;
  if(speaker==='student') return {speaker,seed:'lab student '+school};
  if(speaker==='faculty') {
    const person=s.advisors.find(a=>a.id!==app.poiId && a.schoolId===school);
    return {speaker,person,seed:person?.name||'faculty '+school};
  }
  const person=s.advisors.find(a=>a.id===app?.poiId);
  return {speaker:'advisor',person,seed:person?.name||'PI'};
}

export const cards={};
export function interviewIds(story,second=false) {
  const ids=['pack',story.lead,cases[story.lead]];
  if(story.closer) ids.push(story.closer);
  if(second) ids.push('returnCall',...callbacks[story.caller]);
  return ids;
}
export function secondInterview(app) {
  const v=app.interview;
  const {story}=v;
  if(!story.closer || (schools.find(x=>x.id===app.schoolId)?.prestige??0)<90) return false;
  const marks=v.questions.slice(1,4).filter(x=>x.ok).length;
  return marks>=(story.fit?2:3);
}

export const answerDelta=(round,ok)=>round===2 ? (ok ? .024 : -.018) : (ok ? .035 : -.032);

const text=x=>typeof x==='string' && x.length>0 && x.length<=1024;
const pair=x=>Array.isArray(x?.pair) && x.pair.length===2 && x.pair.every(text);
export function validInterviewStory(app) {
  const v=app?.interview;
  if(v?.story===undefined) return v?.qs?.[0]!=='pack';
  const {story,step,questions,done,qs,delta}=v;
  if(!story || story.version!==1 || ![story.lead,story.voice,story.caller].every(text) ||
    !Object.hasOwn(cases,story.lead) || !Object.hasOwn(invites,story.voice) ||
    !Object.hasOwn(callbacks,story.caller) || typeof story.fit!=='boolean' ||
    !(story.closer===null || closers.includes(story.closer)) ||
    !Array.isArray(qs) || qs.length>7 || !qs.every(text) || !Number.isInteger(step) || step<0 || step>qs.length ||
    !Array.isArray(questions) || step!==questions.length || done!==(step===qs.length) ||
    !Number.isFinite(delta) || Math.abs(delta)>.5) return false;
  let score=0;
  for(let i=0;i<step;i++) {
    const row=questions[i],card=cards[qs[i]];
    if(!row || !card?.options || row.id!==qs[i] || typeof row.ok!=='boolean' ||
      !(card.options.some(o=>o.id===row.choice) || !card.prep && row.choice==='timeout' && !row.ok) ||
      ![row.them,row.you,row.reply].every(text) || ![row.i18nThem,row.i18nYou,row.i18nReply].every(pair)) return false;
    if(!card.prep) score+=answerDelta(i<4?1:2,row.ok);
  }
  const expected=interviewIds(story,step>=4 && secondInterview(app));
  return score===delta && expected.length===qs.length && expected.every((id,i)=>qs[i]===id);
}

// A first-cycle journal outlives the applications. Only store the choices
// needed to rebuild this turn, even if an earlier answer happened at the desk.
const validAnswer=(card,id)=>Array.isArray(card?.options) &&
  (card.options.some(o=>o.id===id) || !card.prep && id==='timeout');
export function validInterviewReference(p) {
  const r=p?.call;
  if(r===undefined) return true;
  if(!r || p.again || p.phase!=='interviews' || !schools.some(x=>x.id===p.ref) ||
    !Number.isInteger(p.value) || p.value<0 || p.value>6 || !text(r.poi) || !r.poi.startsWith(p.ref+'-')) return false;
  if(p.round===undefined) {
    const opt=interviewQuestions.find(q=>q.id===p.key)?.options.find(o=>o.id===p.choice);
    return p.kind==='interview' && !!opt && (r.line===undefined ? text(r.reply) :
      ['goodReply','badReply'].includes(r.line) && !!opt[r.line] &&
      (r.hint===undefined || text(r.hint)));
  }
  if(![1,2].includes(p.round) || ![2,3].includes(r.total) ||
    p.round===2 && (r.total!==2 || !text(r.caller) || !Object.hasOwn(callbacks,r.caller)) ||
    !Number.isInteger(p.question) || p.question<0 || p.question>r.total ||
    p.value!==(p.round===1?p.question:p.question+4) ||
    p.kind!==(p.question?'interview':'interviewPrep') || !text(p.key) ||
    !validAnswer(cards[p.key],p.choice) || typeof r.ok!=='boolean' || r.ok && p.choice==='timeout') return false;
  if(!p.question && p.round===1) return p.key==='pack' && text(r.voice) && Object.hasOwn(invites,r.voice);
  if(p.question===3) return closers.includes(p.key);
  const c=r.cue;
  if(!text(c?.id) || !validAnswer(cards[c.id],c.choice)) return false;
  if(!p.question) return p.key==='returnCall' && Object.values(cases).includes(c.id);
  if(p.question===1) return p.round===1 ? c.id==='pack' && Object.hasOwn(cases,p.key) :
    c.id==='returnCall' && p.key===callbacks[r.caller][0];
  return p.round===1 ? cases[c.id]===p.key : c.id===callbacks[r.caller][0] && p.key===callbacks[r.caller][1];
}

const prep=(id,skill,label,hint,good,bad)=>({id,skill,label,hint,good,bad});
const answer=(id,skill,tool,label,good,bad,echo)=>({id,skill,tool,label,good,bad,echo});
const question=(them,...options)=>({them,options});
cards.pack={prep:true,options:[
  prep('slides','writing',['Make a backup slide','把异常结果做成备用页'],
    ['Show the awkward data too','被问到时可以直接给教授看原图'],
    ['You label the extra plot “if asked.” It’s now slide 37 of 4.','你给备用图起名“问了再放”。四页的汇报，页码已经到三十七了。'],
    ['Screen sharing opens on the notes. You hide “LOOK CONFIDENT.”','共享屏幕先露出了备注。你赶紧关掉“装得自信点”。']),
  prep('chalk','communication',['Practice on a whiteboard','不看稿，练一次白板讲解'],
    ['Walk through a decision live','一边画，一边解释为什么这么做'],
    ['You can draw the whole argument in six strokes. Seven if you include the arrowhead.',
      '整个思路六笔画完。箭头尖也算的话，七笔。'],
    ['You rehearse perfectly. In the camera preview every letter is backwards.',
      '彩排得很顺。打开摄像头一看，字全是反的。']),
  prep('read','research',['Read their latest paper','精读老师的近作'],
    ['Compare methods and ask back','想好一个能追问作者的问题'],
    ['You find a caveat in footnote six. The tab stays open.','第六条脚注藏着一句保留意见。这个网页先不关。'],
    ['The preprint and the journal disagree about Figure 2. You keep both open.',
      '预印本和期刊版的图二对不上。两个网页都得留着。']),
]};
cards.returnCall={prep:true,options:[
  prep('annotate','writing',['Annotate the evidence','给原始记录加批注'],
    ['Trace every number to its source','数字和出处一一对上'],
    ['One click now takes you from the claim to the raw record.','现在从结论点一下，就能翻到原始记录。'],
    ['You find two files called original. One is dated tomorrow.','两个文件都叫“原始版”。有一个的日期是明天。']),
  prep('rehearse','communication',['Try a hostile rehearsal','请朋友扮演最挑剔的教授'],
    ['Practice deciding under pressure','练到被打断也能接着讲'],
    ['Your friend interrupts before you finish the title. Perfect.','标题没念完朋友就打断了你。找对人了。'],
    ['Your friend says “looks fine.” You try to take that as a threat.','朋友说“挺好的”。你努力把这句话听出威胁的意思。']),
  prep('ask','research',['Check with a lab alumnus','找组里毕业的学生打听'],
    ['Ask about unwritten lab rules','打听组里没写下来的规矩'],
    ['“Call me.” The answer takes nine minutes and leaves no paper trail.',
      '“打电话说。”九分钟讲完，一点文字证据都没留。'],
    ['“Every cohort is different.” The typing dots vanish.','“每一届都不一样。”正在输入的提示消失了。']),
]};

// A concrete choice comes back in the next question. The second echo names
// what the committee forwarded, without pretending a bad answer went well.
cards.outlier=question(['You beat the baseline once in five runs. Which number goes in the abstract?',
  '跑了五次，只有一次赢过原来的方法。摘要里怎么写？'],
  answer('spread','math','slides',['All five, with the spread','五次都报，标上波动范围'],
    ['“Nice. Your error bar could impale a reviewer.”','“好。你这误差棒够把审稿人串起来了。”'],
    ['“That’s a range. Your caption calls it a confidence interval.”','“你标的是最高分和最低分吧？图注怎么写的置信区间？”'],
    ['You’re reporting all five.','五次都报是吧。']),
  answer('paired','research','read',['Compare like-for-like runs','把相同条件下的两组成绩逐次比'],
    ['“Same seeds, same budget. You read the fine print.”','“每次都给两个方法一样的数据和算力。小字你也看了。”'],
    ['“Check the baseline. Its settings changed in March.”','“看看基线。三月以后默认设置变了。”'],
    ['You want matched runs.','你想做配对比较。']),
  answer('failure','communication','chalk',['Lead with the four misses','先讲输掉的四次'],
    ['“A failure mode I can explain to my students. Keep going.”','“这个坑我能讲给学生听。继续。”'],
    ['“And your one win? Don’t bury that one either.”','“赢的那次呢？也别藏起来。”'],
    ['Back to those four misses.','说回输的四次。']));
cards.overnight=question(['You get one GPU until dawn. What runs tonight?','今晚只有一张显卡空着，天亮就得还。跑什么？'],
  answer('control','coding','chalk',['Isolate a single change','只改一个变量，跑对照'],
    ['“Good. I can debug one change. I can’t debug ambition.”','“行。这次只改一个。上届有个学生一口气改了六个，现在还在查是哪一个起了作用。”'],
    ['“You’ve changed the batch size too. Start over.”','“批大小也变了。重来。”'],
    ['the single-variable test','你设计的单变量对照']),
  answer('rerun','research','read',['Rerun the published baseline','按原论文的设置再跑一次'],
    ['“With our old settings? You may have just saved us a paper.”','“按我们当年的参数？你可能救了我们一篇论文。”'],
    ['“It takes eleven hours. Sunrise is in six.”','“跑一遍十一小时。离天亮还有六小时。”'],
    ['the baseline rerun','重跑基线的计划']),
  answer('small','math','slides',['Many seeds on a smaller sample','少用点数据，多换几次随机种子'],
    ['“Cheap and informative. Put that in a grant.”','“省钱还长见识。帮我写进经费申请里。”'],
    ['“That leaves two examples in the rare class.”','“这么一缩，小类就剩两个样本了。”'],
    ['the small-sample experiment','你的小样本实验']));

cards.credit=question(['You inherit six months of code. The author quit. I offer you first author. What do you ask?',
  '师兄退学，留下写了半年的代码。我让你当一作。你先问什么？'],
  answer('askAuthor','communication','chalk',['Can we call the author?','能请师兄一起谈吗？'],
    ['“Yes. He answers faster now he has a job.”','“行。他上班以后回消息快多了。”'],
    ['“Sure. What exactly are you asking him to agree to?”','“行啊。你想让他具体同意什么？”'],
    ['You’ve invited the author back.','你请师兄回来谈了。']),
  answer('ledger','writing','slides',['Who did which part?','能先列一张贡献表吗？'],
    ['“And there’s a whole column for data. Finally.”','“居然给整理数据单留一列。总算有人记得。”'],
    ['“No row for the idea? That part also took six months.”','“没写选题？想出题目也花了半年。”'],
    ['I’ve seen your contribution table.','贡献表我看过了。']),
  answer('norm','research','read',['When does this lab share first?','组里什么情况能并列一作？'],
    ['“You noticed the little daggers next to our names.”','“看到作者名后面那两个小十字了吧？意思是俩人都熬了夜。”'],
    ['“That was a different team. We never wrote a rule down.”','“那是另一拨人。我们组一直没写过规矩。”'],
    ['You brought up joint first authorship.','你提到了共同一作。']));
cards.sharedLead=question(['They write half. You agree to share first authorship. How does it go on your CV?',
  '他执笔写了半篇，你俩说好共一。简历上怎么写？'],
  answer('journal','research','read',['Keep print order, mark equal credit','保留发表顺序，标注同等贡献'],
    ['“Legible even to a committee skimming on a phone.”','“够清楚。评委拿手机扫一眼也能看懂。”'],
    ['“The venue drops footnotes. How will anyone know?”','“这家会议会删掉脚注。谁看得出来？”'],
    ['your equal-credit note','简历上的共一标记']),
  answer('split','writing','slides',['Add my exact role below the citation','按原顺序，另写一行我做的部分'],
    ['“That line tells me more than the entire author list.”','“这一行比整串作者名单有用。”'],
    ['“‘Helped with experiments’ could mean buying coffee.”','“‘协助实验’也可能是帮忙买咖啡。”'],
    ['the role statement on your CV','你在简历里写的分工']),
  answer('letter','communication','chalk',['Keep the order, have my PI explain','按发表顺序写，请导师在信里解释分工'],
    ['“I could defend that split in a letter.”','“这么分，我写推荐信也有底气。”'],
    ['“That assumes your PI remembers by December.”','“前提是你导师十二月还记得。”'],
    ['your referee’s account of the work','推荐信里那段分工']));

cards.budget=question(['My grant ends in June. The next one is “very likely.” What do you need in writing?',
  '我的经费六月到期，下一笔“八九不离十”。你想让我白纸黑字写什么？'],
  answer('gap','writing','slides',['List the unfunded months and amounts','列出缺口在哪几个月，差多少钱'],
    ['“You caught August. Payroll likes to pretend it’s a holiday.”','“八月，对。财务一直管那个月叫暑假，房东不认。”'],
    ['“You’ve counted rent but missed the summer fees.”','“算了房租，漏了暑期杂费。”'],
    ['You’ve priced the gap.','缺口你算过了。']),
  answer('backup','research','read',['Who covers me if it falls through?','新经费没批，系里能养我到几月？'],
    ['“Page 12. Yes, that promise includes tuition.”','“第十二页。对，学费也在保证范围里。”'],
    ['“Read the next clause. The guarantee ends in spring.”','“再读一句。保底只到春季学期。”'],
    ['You’d like the department to guarantee it.','你想让系里保底。']),
  answer('date','communication','chalk',['Agree when to switch to a TA line','约好最晚哪天转申助教岗'],
    ['“Before the TA deadline. Sensible. I should do that too.”','“赶在助教申请截止前。合理。我也该这么办。”'],
    ['“By then the TA slots will be gone.”','“到那时候助教名额都分完了。”'],
    ['About that TA slot.','说说那个助教岗。']));
cards.teaching=question(['A TA line opens. Eighty students, ten paid hours a week. How will you grade?',
  '助教岗有了。八十个学生，每周付十小时工资。作业怎么批？'],
  answer('seminar','teaching','chalk',['Work common mistakes in recitation','共性错误放到习题课讲'],
    ['“You just gave me back my Thursday.”','“我周四终于有救了。”'],
    ['“The students who need it most skip recitation.”','“最需要听的那几位从不来习题课。”'],
    ['the recitation plan','你安排的习题课']),
  answer('rubric','writing','slides',['Share a rubric and one worked example','发评分细则和一份批改样例'],
    ['“Good. Half my inbox is ‘where did that point go?’”','“好。我一半的邮件都在问‘这一分扣哪儿了’。”'],
    ['“You’ll need a line for correct solutions we didn’t expect.”','“得给没想到的正确解法也留一档。”'],
    ['the grading rubric','你写的评分细则']),
  answer('load','research','read',['Time one set before committing','先试批一轮，再谈工作量'],
    ['“Actual evidence for asking the chair for help. Thank you.”','“有工时记录了。终于能去找系主任要人了。”'],
    ['“You timed the easy week. Wait for project week.”','“你挑的是最轻松那周。等大作业交上来试试。”'],
    ['your estimate of the TA hours','你估的助教工时']));

cards.replica=question(['You can’t reproduce my most cited paper. You’ve got me on the call. Go on.',
  '我引用最高的论文，你复现不出来。正好本人在线，说吧。'],
  answer('diff','coding','slides',['Show where the two runs diverge','给您看从哪一步开始算得不一样'],
    ['“Line 91. I remember hating line 91.”','“第九十一行。我一直恨第九十一行。”'],
    ['“Scroll up. The input files don’t match.”','“往上翻。输入文件就不一样。”'],
    ['I checked your logs.','我查了你发的日志。']),
  answer('environment','research','read',['Ask which version made the table','论文里的数字是用哪版代码跑的？'],
    ['“You found the old release. So did our last reviewer.”','“你找到了那个老版本。上个审稿人也是。”'],
    ['“That version came out after the paper.”','“论文都发表了才有那个版本。”'],
    ['We tried the old release.','旧版本我们试了。']),
  answer('rebuild','math','chalk',['Walk through a tiny example','拿个最简单的例子，当场算给您看'],
    ['“That sign really is backwards.”','“这个符号好像真的反了。”'],
    ['“Try one more point. Your example is a special case.”','“再加一个点。你举的是个特例。”'],
    ['About the example you drew.','刚才你画的例子。']));
cards.erratum=question(['Our table is wrong. The conclusion survives. Where do we correct it?',
  '我们的表确实错了。结论还成立。去哪里改？'],
  answer('publisher','research','read',['Ask the editor for a linked correction','请期刊在原文旁登勘误'],
    ['“Right. The people citing the PDF need to see it.”','“对。只看原文的人也得能看见。”'],
    ['“The editor wants a list of every affected claim.”','“编辑要一份清单，列全受影响的结论。”'],
    ['the formal correction','正式勘误']),
  answer('before','writing','slides',['Publish both tables with a change log','新旧两表并列，逐项说明改动'],
    ['“Clear enough for the next person to check my arithmetic.”','“够清楚。后来人还能检查我的算术。”'],
    ['“Keep the old row numbers or nobody can cross-check.”','“旧行号得留着，不然没法核对。”'],
    ['the two versions of the table','你整理的新旧表格']),
  answer('outreach','communication','chalk',['Alert the teams building on the result','先通知正在用这组结果的人'],
    ['“There’s a student defending on Friday. Call her first.”','“有个学生周五答辩。先给她打电话。”'],
    ['“Who else? Most users never cite us.”','“还有谁？大多数用的人根本不引用我们。”'],
    ['the warning to other groups','你打算发给同行的提醒']));

cards.handoff=question(['An intern wrote the tool your thesis needs. Their badge expired yesterday. Can we use it?',
  '论文用的工具是实习生写的。人家的门卡昨天到期了。代码还能用吗？'],
  answer('terms','research','read',['Check the agreement before using it','先查实习协议怎么写'],
    ['“There’s the clause our sponsor hoped we’d miss.”','“就是这条。赞助方巴不得咱们看漏。”'],
    ['“We have the student agreement. Where’s the sponsor’s?”','“这是学生签的。赞助方那份呢？”'],
    ['The agreement is on my desk.','协议在我手里了。']),
  answer('map','coding','slides',['Separate public tools from lab code','查清哪些代码开源，哪些归公司'],
    ['“Good catch. That one library came from the company.”','“眼尖。那个库确实是公司给的。”'],
    ['“You’ve missed the private dependency in the last step.”','“最后一步还依赖一个私有库，漏了。”'],
    ['I see the boundary you drew.','代码归谁，我看明白了。']),
  answer('owners','communication','chalk',['Get all owners on a call for permission','约实习生和公司谈授权'],
    ['“Good. The intern knows whom to ask in legal.”','“好。实习生知道该找法务的谁。”'],
    ['“Our contact can approve a purchase, not a license.”','“联系人能签采购，签不了授权。”'],
    ['Legal finally called back.','法务总算回电话了。']));
cards.release=question(['We have permission to use it but can’t publish it. How can reviewers check the paper?',
  '只准用，不准公开。审稿人怎么验证论文？'],
  answer('toy','coding','chalk',['Build a small public substitute','做个能公开的最小替代版'],
    ['“I can run that before my coffee cools.”','“这版我咖啡没凉就能跑完。”'],
    ['“That version skips the step reviewers will question.”','“这版偏偏跳过了审稿人会质疑的那步。”'],
    ['the public demo','你做的公开演示版']),
  answer('audit','research','read',['Request a confidential audit','请第三方签保密协议后复核'],
    ['“That venue allows it. I’m glad one of us checked.”','“这家会议支持。还好咱俩有一个查过。”'],
    ['“An audit takes six weeks. Reviews are due in four.”','“核验六周，审稿四周。”'],
    ['the confidential audit','保密核验的方案']),
  answer('tests','writing','slides',['Publish test cases and expected outputs','公开测试用例和预期输出'],
    ['“Even a future rewrite can be checked against those.”','“以后别人重写也有东西能对照。”'],
    ['“Include a failure case. Even my printer passes this test.”','“加个失败案例。这点测试我家打印机都能过。”'],
    ['the public test cases','你的公开测试用例']));

cards.counterexample=question(['I can break your theorem with three dots and a line. Where would you look first?',
  '三个点一条线，我就能推翻你的定理。你先查哪儿？'],
  answer('domain','math','chalk',['Draw the boundary case','先画图，看看刚好取等号时会怎样'],
    ['“Exactly there. Equality is a dangerous little sign.”','“就是这儿。等号这小东西可危险了。”'],
    ['“You moved the third point. Put it back.”','“第三个点让你挪了。放回去。”'],
    ['Your drawing checks out.','你那张图我核过了。']),
  answer('trace','writing','slides',['Find the first unsupported step','找证明里第一处没依据的推断'],
    ['“The word ‘clearly’ was doing some heavy lifting.”','“这个‘显然’肩上的担子真不轻。”'],
    ['“That step’s fine. The next one less so.”','“这一步没事。下一步就难说了。”'],
    ['I’ve traced the proof too.','证明我也顺了一遍。']),
  answer('lemma','research','read',['Check the lemma I borrowed','核对引用的引理有哪些前提'],
    ['“The original needs strict inequality. Good.”','“原文要求严格不等。找到了。”'],
    ['“That lemma is fine. Check your use of it.”','“引理本身没错。看看你怎么用的。”'],
    ['About the missing assumption.','说回漏掉的条件。']));
cards.dueTonight=question(['The claim fails in one case. Submission closes in six hours. What survives?',
  '有一种情形结论不成立。离截稿六小时。这篇文章还能留下什么？'],
  answer('restrict','math','slides',['Narrow the theorem, show the exception','缩小定理范围，附上反例'],
    ['“Now the title fits on a slide too.”','“现在标题也能塞进一页幻灯片了。”'],
    ['“Change the abstract too. It still says ‘all’.”','“摘要也得改。那里还写着‘所有’。”'],
    ['the weaker theorem','缩小范围后的定理']),
  answer('delay','research','read',['Check the dependent claims, even if late','宁可错过截稿，也要查完哪些结论受影响'],
    ['“We can miss a deadline. We can’t uncite a theorem.”','“错过截稿还有下次。别人引走的定理可收不回来。”'],
    ['“Fine. Which claims depend on it? I need a list.”','“行。哪些结论受影响？给我列出来。”'],
    ['the plan to recheck the paper','你提出的全文排查']),
  answer('negative','communication','chalk',['Build the talk around the counterexample','把这个反例写成论文的主要发现'],
    ['“That’s the first thing today I’ll tell my group.”','“今天聊到现在，我最想把这个讲给组里听。”'],
    ['“Does it break anyone else’s claim, or only yours?”','“还能推翻别人的结论吗？还是只能推翻你自己的？”'],
    ['the counterexample as a result','你想主打的反例']));

// Longer calls end with a less technical question about the working relationship.
cards.absentPI=question(['Suppose I go quiet for a month. What do you send me on day eight?',
  '假设我失联一个月。第八天，你会给我发什么？'],
  answer('memo','writing','slides',['A decision with a reply deadline','发个方案，写明哪天前需要您拍板'],
    ['“I could answer that in the elevator.”','“坐个电梯的工夫我就能回完。”'],
    ['“Don’t count silence as approval for spending money.”','“花钱这事，可别把沉默当同意。”']),
  answer('reversible','communication','chalk',['What I can safely try meanwhile','列几件做错了也能重来的事，先试'],
    ['“Good. You’ll have a result when I resurface.”','“好。等我重新浮出水面就有结果看了。”'],
    ['“If it needs the last grant dollar, it’s hardly reversible.”','“花掉最后一块经费可撤不回来。”']),
  answer('proxy','research','read',['Ask which collaborator can advise','问能不能先找合作者商量'],
    ['“Copy them on that email. They actually read theirs.”','“抄送给对方。人家是真的看邮件。”'],
    ['“Check who’s away with me at the same conference.”','“先查查谁跟我一起去开会了。”']));
cards.exit=question(['How will you know the PhD is finished? The handbook says “sufficient.”',
  '怎么判断博士可以毕业了？手册上的原话是“达到要求”。'],
  answer('outline','communication','chalk',['Explain one complete line of work','几篇论文能合起来讲清一个问题'],
    ['“I can already see your chapter titles.”','“连章节标题我都想好了。”'],
    ['“You’ve pitched a research career. Where does the thesis end?”','“这是你一辈子的课题吧。学位论文在哪儿结束？”']),
  answer('precedent','research','read',['Compare two recent dissertations','对照组里最近两本博士论文'],
    ['“Good choices. Both graduated before their grant expired.”','“挑得好。这两位都赶在经费花完前毕业了。”'],
    ['“One of those students was here for nine years.”','“你选的其中一位在这儿待了九年。”']),
  answer('contract','writing','slides',['Agree on a finish line at proposal','开题时就和委员写清毕业条件'],
    ['“Get the committee to sign it while everyone’s fed.”','“趁委员们吃饱了，赶紧请他们签字。”'],
    ['“You’ll need a clause for the experiment that fails.”','“实验失败怎么算，得补一条。”']));
cards.supervision=question(['I return a draft covered in red, with one “interesting.” What do you do first?',
  '我把稿子批得满纸红，就写了一处“有意思”。你先做什么？'],
  answer('examples','research','read',['Check how your papers frame that idea','翻翻您论文里怎么讲这个点'],
    ['“You found the paragraph I should have sent you.”','“这段我本来就该发给你的。”'],
    ['“That paper was written by my coauthor. I’d ask her.”','“那篇是合作者执笔的。得问她。”']),
  answer('outline','writing','slides',['Sort major issues from copy edits','先把大修意见和改字分开'],
    ['“Thank you. I was fixing commas on the train.”','“谢谢。逗号那堆是我在火车上顺手改的。”'],
    ['“That one word in the title changes the entire claim.”','“标题里那个字改了，整篇结论都变了。”']),
  answer('meaning','communication','chalk',['Ask which kind of “interesting”','先问“有意思”是夸我还是让我改'],
    ['“The good kind. Sorry. British postdoc.”','“夸你的。抱歉，我在英国做过博后。”'],
    ['“Interesting enough to discuss. Bring two rewrites.”','“值得聊的那种。改两版来谈。”']));
cards.politics=question(['Your two supervisors give opposite advice. Whose experiment runs tomorrow?',
  '两个导师的意见正好相反。明天先跑谁的实验？'],
  answer('cheap','math','slides',['Compare costs and expected information','算算各要多久，能排除哪种解释'],
    ['“Good. Seniority is a terrible unit of measurement.”','“好。论资排辈算不出这个。”'],
    ['“Add the setup time. The cheap one needs a week.”','“加上准备时间。便宜那个要搭一周。”']),
  answer('joint','communication','chalk',['Ask both to agree on a tie-breaker','请两位一起定，什么结果算数'],
    ['“Put us in one room. Brave.”','“把我俩约进一个屋。胆子不小。”'],
    ['“We haven’t had a common free hour since 2019.”','“从二〇一九年起我俩就没同时空过一小时。”']),
  answer('prior','research','read',['Find which result the literature lacks','先补文献里缺的那个对照'],
    ['“That would answer a reviewer either way.”','“结果不管怎样都能答审稿人。”'],
    ['“Check the new workshop paper before you start.”','“先看看刚出的研讨会论文再开跑。”']));
cards.workload=question(['The group has six “top priorities.” What would you drop this week?',
  '组里有六件事“最优先”。这周你会先砍掉什么？'],
  answer('meeting','communication','chalk',['Turn a status meeting into a note','取消一次进度会，改发邮件'],
    ['“I’ll mourn the biscuits.”','“我会想念茶歇的饼干的。”'],
    ['“That’s our only overlap with the other time zone.”','“那是两边时区唯一能碰头的时候。”']),
  answer('repeat','research','read',['Check what another team already did','先查查有没有人在重复劳动'],
    ['“Two teams built the same thing last year. Different fonts.”','“去年两组做出了同一个东西。字体不同。”'],
    ['“They collect the data. We still have to clean it.”','“他们只负责采集。清理还得咱们来。”']),
  answer('polish','writing','slides',['Postpone polishing internal slides','内部汇报的图先不美化'],
    ['“The gradient can wait. Possibly forever.”','“渐变色可以等等。永远等下去也行。”'],
    ['“Fine. The axis labels do need to come back.”','“行。坐标轴标签还是得补回来。”']));
cards.otherOffer=question(['Another lab offers more money. What would you need to hear from us?',
  '另一个组给的钱更多。你还想听我们说点什么？'],
  answer('mentors','research','read',['May I speak with your students alone?','能和组里学生单独聊聊吗？'],
    ['“Yes. Ask them what happens when an experiment fails.”','“能。问问他们实验没做成的时候会怎样。”'],
    ['“I’ll put you in touch. They’re all on deadline.”','“我帮你牵线。他们都在赶截稿。”']),
  answer('budget','math','slides',['What’s left after local rent and fees?','扣掉当地房租和杂费还剩多少？'],
    ['“Finally someone asked about the mandatory optional fees.”','“终于有人问到强制缴纳的自选费用了。”'],
    ['“That rent assumes you own a car.”','“住那个价位的房，得先有辆车。”']),
  answer('scope','communication','chalk',['Which project could I lead here?','在这边，我能独立带哪个项目？'],
    ['“I’d start you on the one you just described.”','“我想让你从刚才聊的那个开始。”'],
    ['“We usually decide after rotations. Is that too late?”','“轮转完才定。对你来说会太晚吗？”']));

// Callbacks are conversations with either a future labmate or a second PI.
cards.queue=question(['It’s my last month here. Your job jumps ahead of mine in the queue. Did the PI promise you the machine?',
  '我下个月毕业，就差最后一组实验。你刚提交的任务怎么排到了我前面？导师给你插队了？'],
  answer('log','coding','annotate',['Check the scheduler log together','一起查是谁改了排队顺序'],
    ['“Ah. The PI gave your account my old priority.”','“懂了。老板把我原来的优先级给你了。”'],
    ['“We can see the queue. Only the admin can see why.”','“咱们看得到队列，只有管理员看得到原因。”'],
    ['We checked the queue.','队列也查过了。']),
  answer('pause','communication','rehearse',['Pause at my next checkpoint','我先保存进度，把机器让给你'],
    ['“Six minutes? I can wait that long.”','“六分钟？那我等得起。”'],
    ['“How much work do you lose by pausing now?”','“现在停，你得白跑多少？”'],
    ['Thanks for pausing.','谢了，你先暂停。']),
  answer('policy','research','ask',['Check the graduation exception','问问组里有没有毕业优先的规矩'],
    ['“Apparently I need to file a form to be in a hurry.”','“原来想着急还得先填张表。”'],
    ['“That policy expired with the last chair.”','“上任系主任走了，规矩也跟着走了。”'],
    ['We asked around.','规矩也问过了。']));
cards.triage=question(['There’s still only one slot. My defense or your rebuttal?',
  '时间只够跑一组实验。我等着答辩，你等着回审稿人。怎么办？'],
  answer('small','math','rehearse',['Scale my test down to run locally','我缩小实验，改用自己的电脑跑'],
    ['“I’ve got a spare desktop. Let me clear the mugs.”','“我有台闲电脑。等我把杯子挪开。”'],
    ['“Will the reviewer accept a test that small?”','“这么小的实验，审稿人会认吗？”']),
  answer('cached','coding','annotate',['Check what existing runs can answer','对一下旧数据，看哪组不用重跑'],
    ['“Wait. That’s the missing control from my appendix.”','“等等。这就是我附录里缺的对照。”'],
    ['“Our old runs don’t share a single setting.”','“咱俩的旧记录连一个参数都对不上。”']),
  answer('borrow','research','ask',['Ask our collaborator for a slot','找合作组借一晚机器'],
    ['“They owe us a night. Two, actually.”','“他们欠咱们一晚。准确说，两晚。”'],
    ['“Their cluster is down for maintenance.”','“他们的集群正在检修。”']));
cards.scope=question(['I’m on the funding panel. Cut your proposal in half. What do you keep?',
  '我是来评经费的。预算砍半，你留哪一半？'],
  answer('claim','communication','rehearse',['The one test that could sink my claim','留下最可能证明我们错了的实验'],
    ['“At least we’ll know when to stop paying for it.”','“至少咱们能知道什么时候该停拨款。”'],
    ['“A clean failure is still expensive. How expensive?”','“输得明白也要花钱。花多少？”'],
    ['That one test, then.','那就留这一个实验。']),
  answer('reuse','research','ask',['Use a dataset the lab already owns','改用组里已有的数据'],
    ['“Good. We paid for that dataset twice.”','“好。那批数据我们已经付过两次钱了。”'],
    ['“Did you check whether the license covers this use?”','“授权范围含你这个用途吗？”'],
    ['Back to the old dataset.','说回组里那批数据。']),
  answer('stages','writing','annotate',['Fund a pilot with a stop rule','先做个小实验，约好何时停手'],
    ['“I can defend that line item to the dean.”','“这笔钱我能跟院长解释。”'],
    ['“Your pilot needs most of the full setup.”','“你的小试已经把整套设备用得差不多了。”'],
    ['We funded your pilot.','小试的钱给你了。']));
cards.defend=question(['It fails. The sponsor visits tomorrow. What’s on slide one?',
  '实验失败了，明天资助方来访。第一页幻灯片放什么？'],
  answer('record','writing','annotate',['Prediction and result, side by side','把预计结果和实际结果放在一起'],
    ['“They’ll hate the result. They’ll understand it.”','“他们会讨厌这个结果。至少看得懂。”'],
    ['“Explain the units. The sponsor is an accountant.”','“先解释单位。资助方来的是会计。”']),
  answer('stopping','communication','rehearse',['What we can stop spending on','列出下次不用再花的冤枉钱'],
    ['“That’s one way to get invited back.”','“这么讲，明年人家还愿意见咱们。”'],
    ['“They’ll ask why we didn’t stop earlier.”','“人家会问为什么不早点停。”']),
  answer('consensus','research','ask',['Where this changes the field’s advice','指出行业里哪条建议该改了'],
    ['“Good. That gives them something they can actually use.”','“好。资助方明天就能带走一条能用的建议。”'],
    ['“One null result won’t settle that debate.”','“一次没做出来，还解决不了这场争论。”']));
