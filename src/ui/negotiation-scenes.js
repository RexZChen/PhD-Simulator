import { t } from '../i18n/index.js';
import { pushbacks } from '../data/minigames.js';
import { requestById } from '../data/requests.js';
import { chatBody, requestText } from '../engine/state.js';
import { chapter, local, prof, tr } from './reader-text.js';

const tasks={
  grant:{
    name:['The renewal','续经费'],
    beat:['Your results are preliminary until they go in a grant.','你的结果还不够发论文，写进经费申请倒刚好。'],
    do:['Write the two paragraphs','把结果写进申请书'],
    gain:['Build trust','争取信任'],
    done:['The results are now in the grant. The money is still up for review.','结果写进去了。经费还得等评审。'],
  },
  cover:{
    name:['Guest lecturer','代课'],
    beat:['The syllabus lists one instructor.','课程大纲上只有一位授课老师。'],
    do:['Take the class','这节课我来上'],
    gain:['Teaching practice','积累教学经验'],
    done:['You give the lecture. The students call you Professor. Just for today.','你上完了课。学生叫了你一声教授。仅限今天。'],
  },
  review:{
    name:['Two reviews','两份审稿'],
    beat:['Their name on the invitation. Your weekend on the line.','邀请函上是导师的名字，要搭进去的是你的周末。'],
    do:['Read both papers','两篇都审'],
    gain:['Research practice','练习评审'],
    done:['You send two reports. Both start with something kind.','两份审稿意见发出去了。你给两篇都写了句好话开头。'],
  },
  slides:{
    name:['The speaker line','主讲人一栏'],
    beat:['The title slide is done. So is the speaker line.','第一页已经做好了，主讲人也填好了。'],
    do:['Make the slides','做好发过去'],
    gain:['Presentation practice','练习汇报'],
    done:['Your figures have a speaking engagement. You don’t.','你的图接到了报告邀请。你没有。'],
  },
  reschedule:{
    name:['A free square','日历上的空格'],
    beat:['You had mistaken a blank square on the calendar for time off.','你一直以为日历上空着的地方归自己。'],
    do:['Make the new time work','按新时间开会'],
    gain:['Keep the peace','让导师满意'],
    done:['You rearrange your day. The meeting still takes one square.','你重新排了一天的事。日历上，会议还是只占一格。'],
  },
  babysit:{
    name:['On call','替机器值夜班'],
    beat:['The cluster has an alert system. You are the second half of it.','集群有自动报警系统。你负责醒。'],
    do:['Watch the runs','我来盯着'],
    gain:['Keep the runs going','守住实验进度'],
    done:['You sleep with the laptop open. In the morning it gets a restart.','你开着电脑睡了。早上，电脑获准重启。'],
  },
  seeds:{
    name:['Five seeds','五个随机种子'],
    beat:['The table gets four more rows. Your week stays the same size.','表格多了四行。这周没多一天。'],
    do:['Rerun all five','五组都跑'],
    gain:['Stronger evidence','补足实验依据'],
    done:['There are error bars now. You know exactly what they cost.','现在有误差棒了。你很清楚那两小截线花了多少工夫。'],
  },
  letter_draft:{
    name:['A reference','推荐信'],
    done:['You write the letter. Your advisor edits the signature.','推荐信写完了。导师改了一处，落款。'],
  },
};

const questions={
  timeline:{
    name:['Put a date on it','给个准日子'],
    date:[['Give a date I can meet','报个能兑现的日期'],['More trust and pressure','争取信任，压力也上来']],
    soon:[['“Soon.”','“快了。”'],['Leave room at a cost to trust','给自己留余地，损失信任']],
    their:[['Promise their date','照导师的日期交'],['Approval now, stress later','导师满意，自己焦虑']],
  },
  evidence:{
    name:['The other column','另一列数据'],
    show:[['Show the whole table','把整张表给导师看'],['Build trust and confidence','争取信任，也给自己点底气']],
    partial:[['Show the better half','只给好看的一半'],['Approval at a cost to trust','导师满意，信任下降']],
    later:[['“I’ll send it later.”','“晚点发您。”'],['More stress tonight','今晚压力更大']],
  },
  why:{
    name:['Why this problem?','为什么做这个？'],
    defend:[['Make the case','讲清为什么值得做'],['Build trust and confidence','争取信任，增强信心']],
    honest:[['“I’m not sure anymore.”','“我也开始怀疑了。”'],['More trust, less hope','多点信任，少点希望']],
    freeze:[['Talk around the question','绕开问题说几句'],['Confidence takes a hit','信心受挫']],
  },
  more:{
    name:['One more experiment','再做一个实验'],
    scope:[['Name one specific addition','说清只加哪一项'],['4 energy · more work','消耗 4 精力，增加工作量']],
    push:[['Explain why it’s enough','坚持已经够了，讲清理由'],['Stand my ground','给自己一点底气']],
    fold:[['Agree to the whole list','整份清单都接下'],['8 energy · more stress','消耗 8 精力，压力上升']],
  },
};

export function negotiationName(p) {
  return local((p.kind==='pushback'?questions:tasks)[p.key]?.name);
}

function meetingView(s,scene) {
  const {advisor:a}=s;
  const line=a.toxicity>55?tr('You get halfway through your progress report.','你刚汇报到一半，导师打断了你。'):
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
    r.pushed?tr('The due date stays put.','截止日期没动。'):local(task.beat);
  const decline=spec.penalty.trust?tr('Protect the time · trust at risk','保住时间，可能损失信任'):
    s.advisor.toxicity>55?tr('Keep the time · expect friction','保住时间，关系可能变僵'):
    tr('Keep the time · risk disapproval','保住时间，导师可能不满');
  const ask=r.tone==='sharp'?tr('“What can I move?”','“那哪件事可以往后挪？”'):
    s.advisor.caring>=65?tr('“I’m at capacity. Later?”','“我这周排满了，能缓缓吗？”'):
    tr('“Could this wait?”','“这件事能往后挪吗？”');
  return chapter('chat',prof(s.advisor),quote+'\n'+detail,{
    do:[local(task.do),tr(`${cost} energy · `,`消耗 ${cost} 精力，`)+local(task.gain)],
    push:[ask,tr('One try · a no adds stress','只能商量一次，谈不拢会更焦虑')],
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
  if(p.result==='deferred') return tr('They agree to wait. You keep the time you had set aside.','导师同意往后挪。原本留给自己的时间保住了。')+delta;
  if(p.result==='open') return tr('They won’t move the deadline. The exchange costs you some calm.','导师不肯改期。光是开口商量，已经让你有点焦虑。');
  if(p.result==='declined') return tr('You send the no before you can add “unless.”','趁自己还没补上“要不我还是……”，你按了发送。')+delta;
}
