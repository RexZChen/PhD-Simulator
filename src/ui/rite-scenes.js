import { tr, local, prof, chapter, examName } from './reader-text.js';
import { past,took,transcript,examConcerns } from '../data/degree.js';
import { lastName } from '../engine/state.js';
import { hardQuestion } from '../engine/rites.js';
import { cold } from '../engine/callbacks.js';

export function riteName(kind) {
  return local({
    fileCheck:['One blank in the file','材料还差一项'],
    eve:['11:48 p.m.','深夜十一点四十八分'],
    corridor:['Please step outside','请你先出去一下'],
    photoExit:['For the photograph','合影留念'],
    sunday:['The first free Sunday','第一个空着的周日'],
  }[kind]);
}

const leave=()=>tr('Take the master’s and leave','拿硕士学位，结束读博');

function prelim(s,again) {
  const worries=examConcerns(s),f=transcript(s);
  const warning=worries.includes('payroll')?tr('Outside, the chair asks your advisor about next year’s budget. Inside, they ask if you belong here.',
    '门外，主任问导师明年的预算。门内，他们问你适不适合读博。'):
    worries.includes('fit')?tr('Your advisor takes a seat at the far end of the table. “Today you have to convince them yourself.”',
      '导师坐到长桌最远的一头。“今天你得自己说服他们。”'):
    tr('Your advisor stops you at the door. “If they let you finish a sentence, let me know.”',
      '导师替你扶了下门。“别怕，去年有个学生还完整讲完过一句话。”');
  const ask=again?tr('Same table. Same question. “What did you do about the flaw we pointed out?”',
    '还是那张长桌。“上次指出的漏洞，你怎么处理的？”'):
    f.example?tr('“This took two years?” A second voice cuts in. “Remove that one assumption. What’s left?”',
      '“两年就做了这个？”另一位打断你。“把这个假设拿掉。你还剩什么？”'):
      tr('“Show us one thing that works.” You turn to the negative results. Someone closes the binder.',
        '“给我们看一个做成的东西。”你翻到负结果那页。有人合上了文件夹。');
  return chapter('exam',examName('prelim'),warning+'\n'+ask,{
    balanced:tr('Show the failure case and a new control','展示反例，补一组对照实验'),
    honest:took(s,'course','class')?tr('“I don’t know yet.” Stress the “yet.”','“我暂时不知道。”重读“暂时”'):tr('“I don’t know yet. Here’s how I’d find out.”','“我暂时不知道。可以这样验证。”'),
    bold:tr('Argue that the assumption is necessary','坚持那个假设有必要'),
    master:leave(),
  },tr('Rite I · Room 214','第一道仪式 · 214 室'));
}

function qualify(s,again) {
  const n=s.counts.accepted;
  const prior=s.journey.pages.findLast(p=>p.key==='thesis_decide')?.choice;
  const line=again?tr('Your advisor taps a sentence. “They’ve heard the first version.”',
    '导师点了点那句话。“上一版，他们听过了。”'):
    tr('The chair waves you past '+(n===1?'your paper':n+' papers')+'. “We’ve read those slides.” Three hands go up at Future Work.',
      '“这几页都看过了。”主席示意你跳过那 '+n+' 篇论文。翻到「未来工作」，底下齐刷刷举起三只手。');
  const ask=again?tr('“Suppose the next result contradicts your first paper. Which one goes in the thesis?”',
    '“假如下组结果跟第一篇论文打架，毕业论文里放哪个？”'):
    hardQuestion(s,'proposal')?tr('“You call this a contribution? What would anyone learn if your next experiment failed?”',
    '“这也算贡献？下一组实验要是失败了，别人能学到什么？”'):
    prior==='artefact'?tr('“If nobody installs your system, what will you have proved?”','“要是没人装这套系统，你到底证明了什么？”'):
    prior==='method'?tr('“Where does your method break? How would you know?”','“你的方法到哪儿会失效？怎么知道它失效了？”'):
    tr('“What would make you abandon your hypothesis?” The sandwich wrapper finally stops crackling.',
      '“出现什么结果，你就肯放弃自己的假设？”撕三明治包装的声音终于停了。');
  return chapter('exam',examName('proposal'),line+'\n'+ask,{
    balanced:tr('Name a result that would change my mind','给出一个足以推翻假设的结果'),
    honest:tr('Cut the weakest aim. Explain the fallback.','砍掉最虚的一项，讲清备选方案'),
    bold:tr('Make the riskiest experiment the whole proposal','押上风险最大的那个实验'),
    master:leave(),
  },tr('Rite II · The proposal','第二道仪式 · 开题'));
}

function defend(s,again) {
  const prepared=took(s,'eve','snacks');
  const room=again?tr('Your revised chapter is open on every laptop. So is everyone’s email.',
    '每台电脑都打开了你改过的那一章。也都开着邮箱。'):
    !past(s,'eve')?tr('“I’ve seen people fail on the day,” your advisor said. Your friends are coding. The chair is answering email.',
      '导师说“我见过最后一天没过的”。台下同学在写代码，主席在回邮件。'):
    took(s,'eve','slides')?tr('At 4:18 a.m. you moved that legend two pixels. At 3 p.m. you’re the only person looking at it.',
      '凌晨四点十八分，你把那个图例挪了两像素。下午三点，整间屋子只有你在看它。'):
    took(s,'eve','sleep')?tr('You beat all three alarms. Your friends are coding. The first hand goes up before you finish the title.',
      '三个闹钟都没响你就醒了。台下同学在写代码。题目还没念完，已经有人举手。'):
    tr('Your friends are coding. The chair types a long email, looks up and frowns. You stop talking.',
      '同学们在写代码。主席回了一封很长的邮件，忽然抬头，皱眉。你停了下来。');
  const question=hardQuestion(s,'defense')?tr('“Back to slide twelve. Could this be a measurement artifact?” Someone quietly keeps pouring coffee.',
    '“回到第十二页。会不会是测量误差？”旁边的人还在倒咖啡。'):
    prepared?tr('“Is there a diet one?” You point to the cooler. “Thank you. Please continue.”',
      '“有无糖的吗？”你指指冰桶。“谢谢。请继续。”'):
    tr('“Is that cake for us?” A labmate nods. You still have twenty slides.',
      '“那块蛋糕是给我们的吗？”同门点了点头。你还剩二十页。');
  return chapter('exam',examName('defense'),room+'\n'+question,{
    balanced:tr('Show the control. Wrap up.','讲完对照，翻到结论'),
    honest:tr('Talk through the limitations','讲讲实验回答不了的问题'),
    bold:tr('Open the backup slides','打开备用的三十页'),
  },tr('Rite III · Room 214','第三道仪式 · 214 室'));
}

export function examView(s,key) {
  const again=s.milestones[key+'Attempts']>0;
  const view=key==='prelim'?prelim(s,again):key==='proposal'?qualify(s,again):defend(s,again);
  if(again && key!=='defense') {
    const final=s.journey.pages.some(p=>p.kind==='hearing' && p.key===key);
    view.kicker+=final?tr(' · Final sitting',' · 最后一次机会'):tr(' · Retake',' · 重考');
  }
  return view;
}

export function riteView(s,{kind,info:b}) {
  const title=riteName(kind);
  if(kind==='fileCheck') {
    const f=transcript(s);
    const missing=[f.teaching&&tr('unreturned grades','没交的助教成绩单'),!f.example&&tr('no work sample','代表作空着'),
      f.gpa<3&&'GPA '+f.gpa.toFixed(2)].filter(Boolean);
    return chapter('report',missing.length>1?tr('One evening left','今晚只够补一项'):title,
      missing.join(tr(' · ','，'))+tr('. The upload box closes at midnight.','。系统午夜关闭。'),{
        mark:tr('Finish grading the last exam','改完最后几份卷子'),
        marks:tr('Redo the assignment for partial credit','补交作业，争取部分学分'),
        sample:tr('Write up the failed experiment','把失败的实验整理成报告'),
        submit:tr('Send it as it stands','就按现有的交'),
      },tr('Prelim · File review','预考 · 材料核对'));
  }
  if(kind==='eve') {
    const message=cold(s)?tr('“Don’t assume you’ll pass. I’ve seen people fail on the last day.”',
      '“别觉得稳了。我见过最后一天没过的。”'):
      tr('“Sleep well. Also, could you rerun slide twelve? I’d hate for them to find a mistake tomorrow.”',
        '“早点睡。对了，第十二页再跑一遍吧。明天被他们发现问题就麻烦了。”');
    return chapter('lab',title,message+'\n'+tr('Your heart is racing. The department email says refreshments are optional. A second email asks what you’re bringing.',
      '心跳快得睡不着。系里说茶点自愿提供。第二封邮件问你准备带什么。'),{
        snacks:tr('Buy drinks and a cake · $36','去买饮料和蛋糕 · $36'),
        slides:tr('One last run-through','再过最后一遍幻灯片'),
        sleep:tr('Let the lab cater. Go to bed.','请同门帮忙，定闹钟睡觉'),
      },prof(s.advisor)+' · '+tr('Tomorrow’s defense','明天答辩'));
  }
  if(kind==='corridor') return chapter('hall',title,tr(
    'The latch clicks. Years of answers disappear from your head. The custodian asks if Room 214 is still using the coffee urn.\nYou have no idea.',
    '门锁咔哒一声。背了几年的答案突然都没了。保洁员问你，214 室还用不用咖啡壶。\n你不知道。'),{
      wait:tr('Sit by the door and wait','靠墙坐下，等门开'),
      phone:tr('Check a phone that hasn’t buzzed','看一眼根本没响的手机'),
    },tr('Outside 214 · 3:12 p.m.','214 室门外 · 15:12'));
  if(kind==='photoExit') return chapter('photoExit',tr('“Congratulations, Dr. '+lastName(s.player.name)+'.”',
    '“恭喜，'+lastName(s.player.name)+' 博士。”'),tr(
    'The chair says it first. The others try it out. “Shake hands again. I missed the shot.”\nYou feel nothing yet. Your hand reaches for the laptop. What’s next?',
    '主席先叫了一声，其他人也跟着叫。“握手再来一次，刚才没拍到。”\n你还没反应过来，手先去摸电脑了。接下来干嘛？'),{
      eat:tr('Share the last piece of cake','和同门分掉最后一块蛋糕'),
      list:tr('Start a new to-do list','新建一张待办清单'),
      rest:tr('Leave the laptop in the bag. Go home.','电脑就留在包里，回家'),
    },tr('Back in 214 · 3:19 p.m.','回到 214 室 · 15:19'));
  const last=past(s,'photoExit')?.choice;
  const before=last==='list'?tr('The list you started after your defense is still open. Item one is still blank.',
    '答辩那天建的待办清单还开着。第一条仍然是空的。'):
    last==='eat'?tr('Someone sends the blurry photo of you eating cake on defense day. You look very young.',
      '有人发来答辩那天你吃蛋糕的糊照。照片里的人好年轻。'):
      tr('You thought the hard part would be going home that afternoon.','你以为最难的是那天下午直接回家。');
  const after=b.overtime>=2?tr('You pushed the boulder to the top. At 7:04 a.m. you are already halfway down the hill looking for it.',
    '石头明明已经推到山顶了。早上七点零四分，你又下山去找它。'):
    tr('You wake up guilty for sleeping in. Your hands have opened a blank weekly report.',
      '睡到自然醒，第一反应竟然是心虚。回过神来，周报已经建好了。');
  return chapter('lab',title,before+'\n'+after,{
    later:tr('Leave the report in Drafts until Monday','把周报留在草稿箱里，周一再说'),
    send:tr('Send my old advisor an update','给以前的导师发个近况'),
    walk:tr('Go out without a destination','出去走走，去哪儿都行'),
  },tr('No meetings today','今天没有会议'));
}
