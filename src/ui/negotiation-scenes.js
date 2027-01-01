import { t } from '../i18n/index.js';
import { pushbacks } from '../data/minigames.js';
import { requestById } from '../data/requests.js';
import { chatBody, requestText } from '../engine/state.js';
import { chapter, local, prof, tr } from './reader-text.js';

const tasks={
  grant:{
    name:['The grant renewal','帮导师续经费'],
    beat:['Your results are “preliminary” until someone needs them for a grant.','你的结果还不够发论文，写进经费申请倒刚好。'],
    do:['Write two paragraphs for the grant','把结果写进申请书'],
    gain:['Build trust','争取信任'],
    done:['Your results made the proposal. Now they just have to survive the panel.','结果写进去了。经费还得等评审。'],
  },
  cover:{
    name:['Guest lecturer','代课'],
    beat:['You check the syllabus. Only one person gets listed as the instructor.','课表上还是导师的名字。站上讲台的可能是你。'],
    do:['Cover the lecture','替导师上这节课'],
    gain:['Teaching practice','积累教学经验'],
    done:['You give the lecture. For fifty minutes, students call you Professor.','你上完了课。学生叫了你一声教授。仅限今天。'],
  },
  review:{
    name:['Two reviews','替导师审两篇论文'],
    beat:['Your PI got the invitation. You got the weekend assignment.','邀请函上是导师的名字，要搭进去的是你的周末。'],
    do:['Review both submissions','周末帮导师审完两篇'],
    gain:['Research practice','练习评审'],
    done:['You send two reports. Both start with something kind.','两份审稿意见发出去了。你给两篇都写了句好话开头。'],
  },
  slides:{
    name:['The title slide','替导师做报告幻灯片'],
    beat:['Your PI filled in the title and the speaker’s name. That leaves you slides 2 through 48.','导师已经做完了最重要的一页。封面，主讲人是导师自己。'],
    do:['Build the slide deck','把剩下的幻灯片做完发给导师'],
    gain:['Practice presenting research','练习汇报'],
    done:['Your figures have a speaking engagement. You don’t.','导师出门作报告，带上了你的图，没带你。'],
  },
  reschedule:{
    name:['The empty calendar slot','导师临时改了开会时间'],
    beat:['You thought the blank space on your calendar meant you had the afternoon off.','你一直以为日历上空着的地方归自己。'],
    do:['Move my plans and accept the new time','按新时间开会'],
    gain:['Keep the peace','让导师满意'],
    done:['You rearrange your day. Your PI sends a 15-minute invite.','你重新排了一天的事。日历上，会议还是只占一格。'],
  },
  babysit:{
    name:['On call','周末守着实验跑完'],
    beat:['If a job dies at 3 a.m., the cluster sends an alert. You’re the part of the system that gets out of bed.','集群有自动报警系统。你负责醒。'],
    do:['Monitor the runs overnight','设好闹钟，半夜起来查实验'],
    gain:['Keep the runs going','守住实验进度'],
    done:['You sleep next to an open laptop. In the morning one of you gets to restart.','你抱着电脑睡了。早上醒来，电脑倒是享受了八小时的系统更新。'],
  },
  seeds:{
    name:['Five seeds','同一套实验再跑五遍'],
    beat:['The table gets four more rows. Your week stays the same size.','导师想看换五个随机种子，结果还能不能复现。电脑有五个任务，你只有一个周末。'],
    do:['Rerun the test with all five seeds','换五个随机种子，重跑实验'],
    gain:['Stronger evidence','补足实验依据'],
    done:['There are error bars now. You know exactly what they cost.','五次结果都标在图上。上下两截误差线，值你一个周末。'],
  },
  letter_draft:{
    name:['Your own recommendation letter','推荐信'],
    done:['You write the letter. Your advisor edits the signature.','推荐信写完了。导师改了一处，落款。'],
  },
};

const questions={
  timeline:{
    name:['When can you send it?','导师追问进度'],
    date:[['Give a realistic deadline','给个我能兑现的交稿日期'],['More trust and pressure','争取信任，压力也上来']],
    soon:[['Say “soon” and avoid a date','“快了。”先不承诺具体日期'],['Stay flexible · lose trust','给自己留余地，损失信任']],
    their:[['Commit to my PI’s deadline','答应按导师定的日期交'],['Approval now, stress later','导师满意，自己焦虑']],
  },
  evidence:{
    name:['The rest of the results','难看的数据给不给导师看？'],
    show:[['Show the whole table','好坏都说，把完整结果给导师看'],['Build trust and confidence','争取信任，也给自己点底气']],
    partial:[['Show only the good results','只展示效果好的几组实验'],['Gain approval · lose trust','导师满意，信任下降']],
    later:[['Promise to send the numbers later','“晚点发您。”今晚再整理一次'],['More stress tonight','今晚压力更大']],
  },
  why:{
    name:['Why this problem?','导师问，为什么值得做这道题？'],
    defend:[['Explain why this question matters','举个实际例子，说明这题值得做'],['Build trust and confidence','导师更信任你，你也更有底气']],
    honest:[['“I’m not sure anymore.”','“我也开始怀疑这题值不值得做了。”'],['More trust, less hope','多点信任，少点希望']],
    freeze:[['Dodge the question','避开选题，接着讲实验细节'],['Confidence takes a hit','信心受挫']],
  },
  more:{
    name:['One more experiment','导师嫌实验不够'],
    scope:[['Offer one specific experiment','只补一个关键实验，约好日期'],['4 energy · more work','消耗 4 精力，增加工作量']],
    push:[['Defend the evidence I have','拿现有结果说服导师，不加实验'],['Push back on more work','给自己一点底气']],
    fold:[['Agree to run everything','导师想加的实验，全都答应'],['8 energy · more stress','消耗 8 精力，压力上升']],
  },
};

export function negotiationName(p) {
  return local((p.kind==='pushback'?questions:tasks)[p.key]?.name);
}

function meetingView(s,scene) {
  const {advisor:a}=s;
  const line=a.toxicity>55?tr('You get halfway through your update before your PI cuts in.','你刚讲到一半，导师把你叫停了。'):
    a.caring>=65?tr('They let you finish your update and put down their pen.','导师听你讲完进展，搁下了笔。'):
    tr('You finish your update and reach to close your notebook.','进展汇报完了，你伸手去合笔记本。');
  const labels=Object.fromEntries(scene.options.map(({id})=>[id,questions[scene.key][id].map(local)]));
  return chapter('office',prof(a),line+'\n'+t(scene.info.text),labels,tr('One more question','再问一句'));
}

export function negotiationView(s,scene) {
  if(scene.kind==='pushback') return meetingView(s,scene);
  const r=scene.info,task=tasks[r.templateId],spec=requestById[r.templateId];
  const energy=Math.floor(s.player.stats.energy),cost=spec.cost.energy;
  const short=energy<cost;
  const reply=s.chatMessages.at(-1);
  const answered=r.pushed && reply?.channel==='advisor' && !reply.mine &&
    reply.senderId===s.advisor.id && reply.month===s.month && reply.week===s.week;
  const quote=answered?chatBody(s,reply):requestText(s,r);
  const detail=short?tr(`This takes ${cost} energy. You have ${energy}.`,`这件事要 ${cost} 点精力。你还剩 ${energy} 点。`):
    r.pushed?tr('The due date stays put.','导师不同意延期。现在得决定接不接。'):local(task.beat);
  const decline=spec.penalty.trust?tr('Protect my time · trust at risk','腾出时间，可能损失导师信任'):
    s.advisor.toxicity>55?tr('Protect my time · expect friction','保住时间，关系可能变僵'):
    tr('Protect my time · risk disapproval','保住时间，导师可能不满');
  const ask=r.tone==='sharp'?tr('“Which deadline should I move?”','“要按时交这个，能把别的任务往后挪吗？”'):
    s.advisor.caring>=65?tr('“Can I do this next week instead?”','“我这周排满了，能缓缓吗？”'):
    tr('“Can we push this back?”','“这件事能往后挪吗？”');
  return chapter('chat',prof(s.advisor),quote+'\n'+detail,{
    do:[local(task.do),tr(`${cost} energy · `,`消耗 ${cost} 精力，`)+local(task.gain)],
    push:[ask,tr('One chance · refusal adds stress','只能商量一次，谈不拢会更焦虑')],
    no:[r.pushed?tr('“I still can’t.”','“抱歉，我还是接不了。”'):tr('“I can’t take this on.”','“这次我接不了。”'),decline],
  },'LabChat · '+local(task.name));
}

export function negotiationReceipt(s,p) {
  const delta=p.value?tr(' · Advisor ',' · 导师关系 ')+(p.value>0?'+':'')+p.value:'';
  if(p.kind==='pushback') {
    const option=pushbacks.find(b=>b.id===p.key)?.options.find(o=>o.id===p.choice);
    if(option) return t(option.line)+delta;
    return;
  }
  const key=p.kind==='request'?'letter_draft':p.key;
  if(!tasks[key] || !p.result) return;
  if(p.result==='done') {
    const cost=requestById[key].cost.energy;
    return local(tasks[key].done)+tr(` · −${cost} energy`,` · 精力 −${cost}`)+delta;
  }
  if(p.result==='deferred') return tr('They agree to wait. Your writing time stays on the calendar.','导师同意延期。原本打算熬夜干的活，留给下周的自己了。')+delta;
  if(p.result==='open') return tr('The deadline stands. It took more out of you to ask than you expected.','导师不肯改期。光是开口商量，已经让你有点焦虑。');
  if(p.result==='declined') return tr('You hit Send before you can add “unless.”','趁自己还没补上“要不我还是……”，你按了发送。')+delta;
}
