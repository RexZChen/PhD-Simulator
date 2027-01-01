import { tr, local, prof, chapter, examName } from './reader-text.js';
import { past,took,transcript,examConcerns } from '../data/degree.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';
import { lastName } from '../engine/state.js';
import { hardQuestion } from '../engine/rites.js';
import { cold } from '../engine/callbacks.js';

export function riteName(kind) {
  return local({
    fileCheck:['One blank in the file','材料还差一项'],
    eve:['11:48 p.m.','深夜十一点四十八分'],
    corridor:['Please step outside','请你先出去一下'],
    photoExit:['For the photograph','合影留念'],
    sunday:['The first free Sunday','毕业后第一个不用交周报的周日'],
  }[kind]);
}

const leave=()=>tr('Take the master’s and leave','拿硕士学位离校，不再读博');

function pressure(s,again) {
  const {status,mood}=prelimRecord(s);
  const vote=local({
    backs:['“Are you willing to keep funding this student?” “Yes. They’re already in next year’s budget.”','“明年还带这个学生吗？”导师说：“带。名字已经写进明年计划里了。”'],
    neutral:['“Will you keep this student?” Your PI says, “Let’s hear them out.”','“明年还带这个学生吗？”导师说：“先听听今天怎么答。”'],
    cold:['“Do you still want this student?” Your PI turns to you. “Well?”','“这学生还留吗？”导师把脸转向你。“你说呢？”'],
  }[mood]);
  const view=(line,question,labels)=>chapter('exam',examName('prelim'),
    line+tr(' ','')+vote+'\n'+question,{...labels,master:leave()},tr('Prelim · Room 214','预考 · 214 室'));
  if(status==='accepted') return view(
    tr('The chair passes your acceptance letter around. Two committee members close their folders.','录用信传了一圈。两位委员合上了文件夹。'),
    tr('“Congratulations. Pick a figure and tell us what you did. I hear there’s still lunch upstairs.”',
      '“恭喜。挑一张图讲讲你做了什么。讲完咱们去吃饭。”'),{
      balanced:tr('Walk them through my figure','展示自己做的那张图'),
      honest:tr('Explain who did what and give credit','讲清自己和同伴各做了什么'),
      bold:tr('Claim the whole idea as mine','把整个思路都算在自己头上'),
    });
  if(status==='rejected') return view(
    tr('The chair projects your rejection email. “All right. Let’s write the rebuttal you wish you’d sent.”','主席把拒信投到大屏幕上。“今天换个考法。我们一起改这篇。”'),
    tr('A committee member grabs a marker. “We can’t change the decision. What can we fix before you resubmit?”',
      '一位委员拿起白板笔。“这轮没戏了。下次投稿前，最该补什么？”'),{
      balanced:tr('Ask which experiment to add','请委员推荐最值得补的实验'),
      honest:tr('Admit I oversold it and rewrite the claim','承认结论夸大了，当场改写'),
      bold:tr('Point out the line the reviewer misread','找出原文，说明审稿人误会了'),
    });
  return view(tr('“Still under review?” Your title slide lasts two seconds.','“还在审？”你的标题页只活了两秒。'),
    again?tr('“I still have your old draft. Which page should I compare first?”','“上次的稿子我留着呢。先对照哪一页？”'):
      tr('“Two years. One submission. Take away your strongest assumption. What’s left?”',
        '“两年才投一篇？把最关键的假设拿掉，还能证明什么？”'),{
      balanced:tr('Show a counterexample and a control','展示失败案例和对照实验'),
      honest:tr('Admit the limitation and propose a test','指出没证实的地方，提出验证办法'),
      bold:tr('Defend every word in the abstract','坚持摘要里的结论都成立'),
    });
}

function scope(s,again) {
  const line=again?tr('“Three new papers. We almost made it four last time. Where do you draw the line?”',
    '“上次差点给你加到四篇。今天说清楚，为什么三篇就够了？”'):
    tr('“Three first-author papers got you in the door. Now propose three more.” The chair uncaps a pen. “If you leave a gap, we can always add a fourth.”',
      '“你发的三篇一作够开题了。毕业前还得做三篇。”主席拔掉笔帽。“说不清楚的地方，可能得单写一篇。”');
  const question=hardQuestion(s,'proposal')?
    tr('“Experiment two tanks. How much of that chapter can you still use?”','“第二个实验失败了。毕业论文里还能写什么？”'):
    tr('“You’ve put a whole paper under Future Work. Does that fit inside these three?”',
      '“‘未来工作’这一页就够写一篇。你算进这三篇了吗？”');
  return chapter('exam',examName('proposal'),line+'\n'+question,{
    balanced:tr('Set a clear finish line for each paper','列出三篇论文各自的完成标准'),
    honest:tr('Replace the riskiest study with a smaller one','把最难的实验换成小规模测试'),
    bold:tr('Offer to write a fourth paper','主动提议再写第四篇'),
    master:leave(),
  },tr('Qual · Three new studies','资格考 · 开题后再做三篇'));
}

function prelim(s,again) {
  if(objectiveRun(s)) return pressure(s,again);
  const worries=examConcerns(s),f=transcript(s);
  const warning=worries.includes('payroll')?tr('In the hall the chair asks your PI about next year’s funding. In here the question is whether you belong in the program.',
    '门外，主任问导师明年的预算。门内，他们问你适不适合读博。'):
    worries.includes('fit')?tr('Your advisor takes a seat at the far end of the table. “Today you have to convince them yourself.”',
      '导师坐到长桌最远的一头。“今天你得自己说服他们。”'):
    tr('Your advisor stops you at the door. “If they let you finish a sentence, let me know.”',
      '导师替你扶了下门。“别怕，去年有个学生还完整讲完过一句话。”');
  const ask=again?tr('Same table. “Remember the flaw we pointed out last time? What did you do about it?”',
    '还是那张长桌。“上次指出的漏洞，你怎么处理的？”'):
    f.example?tr('“This took two years?” A second voice cuts in. “Remove that one assumption. What’s left?”',
      '“两年就做了这个？”另一位打断你。“把这个假设拿掉。你还剩什么？”'):
      tr('“Show us one thing that works.” You turn to the negative results. Someone closes the binder.',
        '“给我们看一个做成的东西。”你翻到实验失败那页。第一排传来合文件夹的声音。');
  return chapter('exam',examName('prelim'),warning+'\n'+ask,{
    balanced:tr('Show the failure case and a new control','展示失败案例和对照实验'),
    honest:took(s,'course','class')?tr('Admit I don’t know yet and stop there','承认暂时不会，强调“暂时”'):tr('Admit I don’t know and lay out a test','承认还不会，讲清验证办法'),
    bold:tr('Argue that the assumption is necessary','解释为什么不能去掉这个假设'),
    master:leave(),
  },tr('Rite I · Room 214','预考 · 214 室'));
}

function qualify(s,again) {
  if(objectiveRun(s)) return scope(s,again);
  const n=s.counts.accepted;
  const prior=s.journey.pages.findLast(p=>p.key==='thesis_decide')?.choice;
  const line=again?tr('Your advisor taps a sentence. “They’ve heard the first version.”',
    '导师点了点那句话。“上一版，他们听过了。”'):
    tr('The chair waves you past '+(n===1?'your paper':n+' papers')+'. “We’ve read those slides.” Three hands go up at Future Work.',
      '“这几页都看过了。”主席示意你跳过那 '+n+' 篇论文。翻到「未来工作」，底下齐刷刷举起三只手。');
  const ask=again?tr('“Say the next result contradicts your first paper. Which one goes in the dissertation?”',
    '“下一组实验要是推翻了第一篇的结论，你毕业论文里准备写哪一个？”'):
    hardQuestion(s,'proposal')?tr('“You call this a contribution? What would anyone learn if your next experiment failed?”',
    '“这也算贡献？下一组实验要是失败了，别人能学到什么？”'):
    prior==='artefact'?tr('“If nobody installs your system, what will you have proved?”','“要是没人装这套系统，你到底证明了什么？”'):
    prior==='method'?tr('“Where does your method break? How would you know?”','“你的方法到哪儿会失效？怎么知道它失效了？”'):
    tr('“What would make you abandon your hypothesis?” The sandwich wrapper finally stops crackling.',
      '“出现什么结果，你就肯放弃自己的假设？”撕三明治包装的声音终于停了。');
  return chapter('exam',examName('proposal'),line+'\n'+ask,{
    balanced:tr('Name a result that would change my mind','说明什么结果能推翻自己的假设'),
    honest:tr('Drop the weakest aim and explain my backup','砍掉把握最小的实验，改用备选方案'),
    bold:tr('Make the riskiest experiment the whole proposal','坚持做风险最高的实验'),
    master:leave(),
  },tr('Rite II · The proposal','资格考 · 开题'));
}

function defend(s,again) {
  const prepared=took(s,'eve','snacks');
  const room=again?tr('Your revised chapter is open on every laptop. So is everyone’s email.',
    '每台电脑都打开了你改过的那一章。也都开着邮箱。'):
    !past(s,'eve')?tr('“I’ve seen people fail on the day,” your advisor said. Your friends are coding. The chair is answering email.',
      '导师说“我见过最后一天没过的”。台下同学在写代码，主席在回邮件。'):
    took(s,'eve','slides')?tr('At 4:18 a.m. you moved that legend two pixels. At 3 p.m. you’re the only person in the room looking at it.',
      '凌晨四点十八分，你把那个图例挪了两像素。下午三点，整间屋子只有你在看它。'):
    took(s,'eve','sleep')?tr('You beat all three alarms. Your friends are coding. The first hand goes up before you finish the title.',
      '三个闹钟都没响你就醒了。台下同学在写代码。题目还没念完，已经有人举手。'):
    tr('Your friends are coding. The chair types a long email, looks up and frowns. You stop talking.',
      '同学们在写代码。主席回了一封很长的邮件，忽然抬头，皱眉。你停了下来。');
  const question=hardQuestion(s,'defense')?tr('“Back to slide twelve. Could this be a measurement artifact?” Someone quietly keeps pouring coffee.',
    '“回到第十二页。会不会是测量误差？”旁边的人还在倒咖啡。'):
    prepared?tr('“Do we have any Diet Coke?” You point to the cooler. “Thank you. Please continue.”',
      '“有无糖的吗？”你指指冰桶。“谢谢。请继续。”'):
    tr('“Is that cake for us?” A labmate nods. You still have twenty slides.',
      '“那块蛋糕是给我们的吗？”同门点了点头。你还剩二十页。');
  return chapter('exam',examName('defense'),room+'\n'+question,{
    balanced:tr('Show the control and wrap up','拿出对照结果，直接讲结论'),
    honest:tr('Explain what the results can’t show','说清哪些结论还缺实验验证'),
    bold:tr('Open the backup slides','展开三十页备用幻灯片，逐项解释'),
  },tr('Rite III · Room 214','答辩 · 214 室'));
}

export function examView(s,key) {
  const again=s.milestones[key+'Attempts']>0;
  const view=key==='prelim'?prelim(s,again):key==='proposal'?qualify(s,again):defend(s,again);
  if(again && key!=='defense') {
    const final=s.journey.pages.some(p=>p.kind==='hearing' && p.key===key);
    view.kicker+=final?tr(' · Last attempt',' · 最后一次机会'):tr(' · Retake',' · 重考');
  }
  return view;
}

export function riteView(s,{kind,info:b}) {
  const title=riteName(kind);
  if(kind==='fileCheck') {
    const f=transcript(s);
    const missing=[f.teaching&&tr('unreturned grades','你带的课还有成绩没录入'),!f.example&&tr('no work sample','还没上传研究成果'),
      f.gpa<3&&'GPA '+f.gpa.toFixed(2)].filter(Boolean);
    return chapter('report',missing.length>1?tr('One evening left','今晚只够补一项'):title,
      missing.join(tr(' · ','，'))+tr('. The upload box closes at midnight.','。系统午夜关闭。'),{
        mark:tr('Finish grading the last exam','改完余下的卷子，录入成绩'),
        marks:tr('Redo the assignment for partial credit','重做自己的作业，争取补分'),
        sample:tr('Write up the failed experiment','把失败的实验写成报告交上去'),
        submit:tr('Submit it as is','不补材料，直接提交'),
      },tr('Prelim · File review','预考 · 材料核对'));
  }
  if(kind==='eve') {
    const message=cold(s)?tr('“Don’t assume you’ll pass. I’ve seen people fail on the last day.”',
      '“别觉得稳了。我见过最后一天没过的。”'):
      tr('“Sleep well. Also, could you rerun slide twelve? I’d hate for them to find a mistake tomorrow.”',
        '“早点睡。对了，第十二页那个实验再跑一遍吧。别让他们明天挑出毛病来。”');
    return chapter('lab',title,message+'\n'+tr('Your heart is racing. The department email says refreshments are optional. A second email asks what you’re bringing.',
      '心跳快得睡不着。系里说茶点自愿提供。第二封邮件问你准备带什么。'),{
        snacks:tr('Buy drinks and a cake · $36','去买饮料和蛋糕 · $36'),
        slides:tr('Rehearse one last time','熬夜再练一遍答辩'),
        sleep:tr('Leave food to the lab and go to bed','请同门准备茶点，定好闹钟去睡'),
      },prof(s.advisor)+' · '+tr('Tomorrow’s defense','明天答辩'));
  }
  if(kind==='corridor') return chapter('hall',title,tr(
    'The latch clicks. Years of answers disappear from your head. The custodian asks if Room 214 is still using the coffee urn.\nYou have no idea.',
    '委员们关上门，开始讨论你能不能毕业。保洁员问你，214 室还用不用咖啡壶。\n你背了三十页问答，偏偏没准备这一题。'),{
      wait:tr('Sit by the door and wait','坐在门口等结果'),
      phone:tr('Check my phone again','掏手机，假装有消息要回'),
    },tr('Outside 214 · 3:12 p.m.','214 室门外 · 15:12'));
  if(kind==='photoExit') return chapter('photoExit',tr('“Congratulations, Dr. '+lastName(s.player.name)+'.”',
    '“恭喜，'+lastName(s.player.name)+' 博士。”'),tr(
    'The chair says it first. Everyone tries it out. “Shake hands again. I missed the shot.”\nYou’re waiting to feel something. You reach for your laptop out of habit.',
    '主席第一个改口叫你博士。同门举着相机喊：“再握一次手，刚才没拍到！”\n你还没反应过来，手先去摸电脑了。接下来干嘛？'),{
      eat:tr('Share the last piece of cake','和同门分掉最后一块蛋糕'),
      list:tr('Start a new to-do list','新建一张待办清单'),
      rest:tr('Leave my laptop packed and go home','收好电脑，直接回家'),
    },tr('Back in 214 · 3:19 p.m.','回到 214 室 · 15:19'));
  const last=past(s,'photoExit')?.choice;
  const before=past(s,'lastYear')?tr('On Friday the clerk typed your ID into the renewal form from memory. “Actually, I’m here to turn in my keycard.”',
    '周五，窗口老师凭记忆把你的学号敲进了续期表。你说：“这回是来退卡的。”'):
    last==='list'?tr('The list you started after your defense is still open. Item one is still blank.',
    '答辩那天建的待办清单还开着。第一条仍然是空的。'):
    last==='eat'?tr('The photos hit the lab chat. You’re still clutching the slide clicker as you cut the cake.',
      '组群里发来了答辩合照。你连切蛋糕都没把翻页笔放下。'):
      tr('You thought the hard part would be going home that afternoon.','答辩那天下午，你就那么回家了。后来发现，周日早上更难熬。');
  const after=!past(s,'lastYear') && b.overtime>=2?tr('You wake up at 7:04 in a cold sweat. It takes a full minute to remember you graduated.',
    '周日早上七点零四分，你又打开了周报。第一行，「本周进展」。你试着填了两个字。毕业。'):
    tr('You slept in. You feel awful. You’ve already typed “This week I made progress on” into a blank email.',
      '睡到自然醒，第一反应是心虚。回过神来，周报都新建好了。收件人还是导师。');
  return chapter('lab',title,before+'\n'+after,{
    later:tr('Leave the report in Drafts until Monday','把周报留在草稿箱里，周一再说'),
    send:tr('Send my old advisor an update','给以前的导师发周报'),
    walk:tr('Go for a walk with nowhere to be','关掉电脑，出门散步'),
  },tr('No meetings today','今天没有会议'));
}
