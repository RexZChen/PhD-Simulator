import { past,took } from '../data/degree.js';
import { sharedHistory } from '../data/household.js';
import { isReading,lastDecision } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { activePeers,activeLabmates,effects,firstName,hasPartner } from './state.js';
import { onSabbatical } from './advisor.js';
import { circumstance,cold,directive } from './callbacks.js';
import { decision,narrate } from './terms.js';

export const personalKinds=['together','confide','reachOut'];

// Proximity is not friendship. A regular lunch, time spent together
// outside the lab or an established bond all count, but only for that person.
function listeners(s) {
  const people=[...activePeers(s),...activeLabmates(s).filter(w=>w.role!=='phantom' &&
    (!w.schoolId || w.schoolId===s.program.id))];
  const known=w=>sharedHistory(s,w.id) || w.id===s.story?.tablePeer && s.story.choices[0]===0 ||
    s.chatMessages.some(m=>m.senderId===w.id && m.buddy?.answer==='yes') ||
    s.journey.pages.some(p=>p.kind==='petCare' && p.ref===w.id);
  const close=w=>known(w) || w.bond>=56;
  const friend=people.find(known) || people.filter(close).sort((a,b)=>b.bond-a.bond)[0];
  const peer=people.find(w=>w.trait==='competitive' && !close(w)) || people.find(w=>!close(w));
  return {friend,peer,people};
}

const available=s=>s.advisor && !onSabbatical(s) && !s.flags.remoteAdvisor && !s.advisorDeparture;
const relationship=id=>id?.startsWith('relationship_');

function strained(s,key) {
  const pressure=(key==='far'?.16:0)+(s.player.hidden.stress>=65?.12:0)+
    (took(s,'deadline','work')?.12:0)+(s.journey.rhythm==='work'?.11:0);
  return circumstance(s,0x3c7a)<.29+pressure;
}

function home(s) {
  if(past(s,'together') || s.flags.relationshipChanged || s.flags.strainIgnored || s.flags.strainHandled ||
    s.seen.relationship_start || s.seen.relationship_end || s.seen.relationship_strain ||
    s.scheduled.some(e=>relationship(e.id)) || s.eventQueue.some(relationship)) return;
  if(s.month<6+Math.floor(circumstance(s,0x4981b)*15) || s.month>=34) return;
  const household=s.player.profile.household;
  const partner=hasPartner(s);
  const key=household==='parent'?'parent':household==='kids'?'family':
    !partner?'date':household==='partnerFar'?'far':'near';
  if(circumstance(s,0x918c)>=(key==='date'?.54:.72)) return;
  if(key==='date') return decision('together',['yes','friends','solo'],null,key);

  const hard=strained(s,key);
  const choices=hard && partner && key!=='parent'?['time','work','apart']:['time','work'];
  return decision('together',choices,{hard,partner},key);
}

function trouble(s) {
  const recent=p=>p && p.month===s.month;
  const us=past(s,'together');
  if(recent(us) && us.result==='split') return 'split';
  if(recent(us) && us.result==='strain') return 'struggle';
  const previous=past(s,'event');
  if(recent(previous) && previous.key==='relationship_end' && !hasPartner(s)) return 'split';
  const setback=past(s,'setback');
  if(recent(setback) && ['car','bus','breakin','low','leak'].includes(setback.key)) return setback.key;
  const sick=past(s,'sickDay');
  if(recent(sick) && sick.choice==='rest' && past(s,'illness')?.choice==='quiet') return 'illness';
}

export function personalScene(s) {
  if(s.phase!=='playing' || s.stage!=='plan' || !isReading(s) || s.event || s.leaveWeeks ||
    s.pendingRelocation || s.flags.remoteTerm || s.thesis || s.crunch || s.milestones.defenseMonth!=null ||
    s.trip || s.pendingTrip || s.summons || s.eventQueue.length || sealedPaper(s) ||
    s.internship && s.month>=s.internship.start && s.month<=s.internship.end) return;
  const told=past(s,'confide');
  if(told && !past(s,'reachOut')) {
    const age=s.month-told.month;
    if(told.result==='friend' && age===0) {
      const who=listeners(s).people.find(w=>w.id===told.ref);
      if(who) return decision('reachOut',['food','walk','later'],{who,source:told.key},'friend');
    }
    if(told.result==='noted' && age>=2 && age<=5 && available(s) && told.ref===s.advisor.id)
      return decision('reachOut',['correct','record','private'],told,'advisor');
  }
  const key=!told && trouble(s);
  if(key) {
    const {friend,peer}=listeners(s);
    const choices=[];
    if(friend) choices.push('friend');
    if(peer) choices.push('peer');
    // At Wednesday's meeting a person taking the sick day has already
    // said they have a fever. Keep that conversation out of the list.
    if(available(s) && key!=='illness') choices.push('advisor');
    if(choices.length) {
      if(!friend) choices.unshift('private');
      else choices.push('private');
      return decision('confide',choices,{friend,peer,home:past(s,'together')?.key},key);
    }
  }
  // Give a separate family decision room to breathe after another thread.
  if(lastDecision(s)?.month===s.month || s.turnBite || s.month-(s.lastCrisisMonth??-99)<3) return;
  return home(s);
}

function together(s,p) {
  const id=p.choice;
  if(p.key==='date') {
    p.result=id==='yes'?'started':id;
    if(id==='yes') {
      s.flags.partner=true;
      s.flags.relationshipChanged=true;
      effects(s,{hope:7,stress:-5,loneliness:-7,progress:-2});
      narrate(s,p,'You agree to call it dating. For once the two of you leave with dry clothes.',
        '你们开始交往了。第一次约会结束前，你俩终于记得把衣服从洗衣机挪到烘干机里。');
    } else if(id==='friends') {
      effects(s,{hope:3,loneliness:-4});
      narrate(s,p,'“Friends works.” They text you a photo of a dryer that actually works, too.',
        '“做朋友挺好的。”对方发来一张照片，圈出了全店唯一好用的烘干机。');
    } else {
      effects(s,{energy:4,stress:-4});
      narrate(s,p,'You keep Saturday for yourself. Nobody gets a calendar invite.','你说想自己过周六。点开日历一看，这次真的一整天都是空白。');
    }
    return;
  }
  if(id==='apart') {
    s.flags.partner=false;
    s.flags.relationshipChanged=true;
    s.flags.strainIgnored=false;
    p.result='split';
    effects(s,{hope:-9,stress:7,loneliness:9,energy:-4});
    narrate(s,p,...(p.key==='family'?
      ['You agree to separate. The first thing on the new shared calendar is pickup on Thursday.',
        '你们决定分开。新建的共享日历里，第一件事是周四谁去接孩子。']:
      ['You agree to end it. The shared grocery list is still there. Someone has checked off the milk.',
        '你们决定分开。共享购物清单还在。牛奶那一栏，刚刚有人打了个勾。']));
    return;
  }
  const hard=strained(s,p.key);
  if(id==='work') {
    p.result=hard?'strain':'held';
    effects(s,{progress:5,stress:hard?6:2,hope:hard?-5:-1,energy:-4});
    narrate(s,p,...(hard?
      ['You finish the figure. You open the message, type “after this one,” and delete it again.',
        '图画完了。你点开消息，打下“忙完这次就陪你”，输入法连后半句都记熟了。']:
      ['You finish the figure. The evening is shorter than you hoped, but you still have a little time together.',
        '图画完了。比原计划晚了些，好在还来得及陪一会儿。']));
    return;
  }
  s.turnBite=Math.max(s.turnBite||0,.11);
  effects(s,{stress:-6,hope:5,loneliness:-4});
  p.result=hard?'strain':'held';
  const line={
    near:['You close the laptop. For once the two bowls go into the sink at the same time.',
      '你合上电脑。两只碗难得一起进了水池。'],
    far:['You stay on the call while you both do the dishes. For a minute it sounds like one kitchen.',
      '电话没挂，各洗各的碗。有那么一分钟，听起来像是同一间厨房。'],
    family:['You read the story twice. On the third reading your child corrects every word you try to skip.',
      '故事讲了两遍。第三遍，你想跳过的每个字都被小朋友逮住了。'],
    parent:['You make the calls together. While you’re on hold, you hear the whole story about the neighbors.',
      '你陪家里打完那几通电话。等转人工的工夫，隔壁那点事儿全听完了。'],
  }[p.key];
  narrate(s,p,...(hard?[line[0]+' Next week is still a question.',line[1]+'只是谁也没提，下周又赶稿怎么办。']:line));
}

function confide(s,p) {
  const id=p.choice;
  if(id==='private') {
    p.result='private';
    effects(s,{stress:-2});
    narrate(s,p,'You close the draft. There’s no deadline for telling someone.','你关掉草稿。这回没有截止时间，哪天想说了再说。');
    return;
  }
  if(id==='advisor') {
    p.ref=s.advisor.id;
    const covers=!cold(s) && (!directive(s) || s.advisor.caring>=72);
    p.result=covers?'cover':'noted';
    if(covers) {
      effects(s,{energy:6,hope:4,stress:-7,pressure:-4,trust:3});
      narrate(s,p,'“I’ll take your update this week.” A revised agenda arrives. Your name is off it.',
        '“这周你那部分我来讲。”新版议程发过来，你的名字真不在上面了。');
    } else {
      effects(s,{stress:-1});
      narrate(s,p,'“I’m glad you told me. Take the time you need.” The cursor moves to a box marked Notes.',
        '“谢谢你愿意告诉我。你先缓一缓。”导师边说，边把共享文档翻到「进度缓慢的原因」那一栏。');
    }
    return;
  }
  const who=listeners(s)[id];
  p.ref=who.id;
  p.result=id;
  const name=firstName(who.name);
  if(id==='friend') {
    effects(s,{bond:4,loneliness:-5,stress:-4},who);
    const reply={
      split:['“I’m so sorry. Are you at home?”','“抱抱。你现在在家吗？”'],
      illness:['“Have you got a thermometer? Mine’s in my desk.”','“你有体温计吗？我工位抽屉里有一支。”'],
      breakin:['“I’ll call. You can check the lock with me on the line.”','“我给你打电话吧。你去看门锁的时候我先不挂。”'],
      low:['“I’m glad you told me. Want to stay on the line? You don’t have to say anything.”','“还好你跟我说了。要不要通个电话？不用说话，挂着就行。”'],
      leak:['“My couch folds out. Want to sleep here tonight?”','“我家沙发能拉开当床。今晚来我这儿睡？”'],
      bus:['“Where did you end up getting off? Did you make it in time?”','“你最后是从哪儿下车的？赶上了吗？”'],
      car:['“You made it home okay? Call me if it happens again. I’ve got jumper cables.”','“人到家了吧？下次再碰上就叫我，我有搭电线。”'],
      struggle:['“I can take a call. Give me a sec to get out of the lab.”','“能接电话。等我从实验室出来，马上。”'],
    }[p.key];
    narrate(s,p,`${name} texts back. ${reply[0]}`,`${name} 回了消息。${reply[1]}`);
  } else {
    narrate(s,p,...(p.key==='low'?
      [`${name} is on the way to class. “Sorry. I don’t know what to say.”`,
        `${name} 正赶着去上课。“抱歉，我也不知道该说什么。”`]:
      [`${name} replies “oh no” and starts typing again. “Are you still using GPU 2?”`,
        `${name} 先回了句“天哪”。输入了半天，第二条是“对了，二号显卡你还用吗？”`]));
  }
}

function followUp(s,p) {
  const told=past(s,'confide');
  p.ref=told.ref;
  const id=p.choice;
  if(p.key==='friend') {
    const who=listeners(s).people.find(w=>w.id===p.ref);
    const name=firstName(who.name);
    effects(s,{bond:3,hope:3,loneliness:id==='later'?-2:-5,energy:id==='food'?5:0,stress:id==='walk'?-6:-2},who);
    narrate(s,p,...({
      food:told.key==='leak'?
        [`${name} brings enough for three meals. The empty pot goes in the cupboard under the desk, just in case.`,
          `${name} 送来的汤够喝三天。喝完你把锅洗干净，放在天花板漏水的地方。`]:
        [`${name} brings soup in a jam jar. The label says “return whenever.”`,
        `${name} 用果酱罐盛了汤。标签上写着“哪天想起来再还”。`],
      walk:told.key==='illness'?
        [`“Whenever you feel up to it.” ${name} sends a map with a bench marked halfway.`,
          `“等退烧再去。”${name} 发来一张散步路线图，连中途能歇脚的长椅都标好了。`]:
        told.key==='bus'?
        [`${name} was right about the shortcut. You reach the next stop before the bus.`,
          `${name} 说的近路真能走。你俩赶在公交车前面到了下一站。`]:
        told.key==='car'?
        [`You pass the supermarket with ${name}. “Next time, popsicles. We can eat those in the parking lot.”`,
          `你和 ${name} 路过超市。朋友说：“下回买冰棍，咱俩就在停车场吃完。管它车发动不发动。”`]:
        told.key==='low'?
        [`${name} walks at your pace. You go all the way around the library without having to explain anything.`,
          `${name} 跟着你的步子走。绕了图书馆一整圈，你一句话也不用解释。`]:
        [`You and ${name} take the long way around the library. You talk about a very fat squirrel.`,
          `你和 ${name} 绕着图书馆走了一大圈。一路聊的都是那只胖松鼠。`],
      later:[`“Okay. No need to answer.” ${name} sends a picture of a dog waiting outside the library.`,
        `“行，不用回消息。”${name} 又发了一张图书馆门口小狗的照片。你差点破例。`],
    })[id]);
  } else {
    if(id==='correct') effects(s,{confidence:4,stress:2,dependency:-3});
    if(id==='record') effects(s,{energy:-3,readiness:2,dependency:-5});
    narrate(s,p,...({
      correct:['“Fair enough.” They delete the sentence. You wait until the document says Saved.',
        '“也是。”导师删掉了那句话。你盯着文档右上角，直到「正在保存」变成「已保存」。'],
      record:['You send the dated drafts. The reply is one word. “Received.”','你把带日期的几版稿子发过去。回信两个字。“收到。”'],
      private:['You say nothing more about home. You ask which figure they want to see next.',
        '你没再讲自己的事，问导师接下来想看哪张图。'],
    })[id]);
  }
}

export function playPersonal(s,p) {
  if(p.kind==='together') return together(s,p);
  if(p.kind==='confide') return confide(s,p);
  if(p.kind==='reachOut') return followUp(s,p);
  throw new Error('Unknown personal decision');
}
