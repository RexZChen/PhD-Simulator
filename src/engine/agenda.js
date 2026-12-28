import {
  activities, blockValue, breakHealth, canPlan, firstDay, fixedMeeting, frozenPlan, hearing, interruptedTask, invitationTime, lastDay, lastMonth, lockedAt,
  monthFor, nowTick, periodOf, planAt, plans, planToken, tickFor, validAgenda, weeklyCopies,
} from '../data/agenda.js';
import { requirement } from '../data/degree.js';
import { activeProject, activePeers, effects, firstName, log, say } from './state.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};

// Saving a block never advances a turn. In-page edits coalesce to one
// instruction per week, so dragging the same block around cannot fill a save.
export function setPlan(state,{turn,week,day,slot,id}) {
  if(!canPlan(state) || turn!==planToken(state) || !Number.isInteger(week) || week<0 ||
    monthFor(week)>lastMonth(state) || !Number.isInteger(day) || day<firstDay(week) ||
    day>lastDay(state,week) || !Number.isInteger(slot) || slot<0 || slot>2 ||
    (!activities.includes(id) && id!=='clear')) return blocked();
  const old=planAt(state,week);
  if(old?.result || frozenPlan(state,old)) return blocked();
  if(id==='clear' && (!old || old.day!==day || old.slot!==slot)) return blocked();
  if(id!=='clear' && lockedAt(state,week,day,slot)) return blocked();
  const s=structuredClone(state),page=s.journey.pages.length;
  if(s.summons?.from==='advisor' && !s.summons.answered) s.summons.block??=invitationTime(state);
  const list=s.journey.agenda??=[];
  const existing=list.findIndex(a=>a.week===week && a.page===page);
  if(existing>=0) list.splice(existing,1);
  if(id!=='clear' || planAt(s,week)) list.push({page,week,day,slot,id});
  if(!validAgenda(s)) return blocked();
  return s;
}

// The confirmation can undo just the new dates. A stale UI must never
// remove an intervening edit, even one that left the agenda the same size.
export function repeatPlan(state,{turn,week,day,slot,id},undo=null) {
  const item=planAt(state,week);
  if(!item || item.result || item.day!==day || item.slot!==slot || item.id!==id ||
      turn!==planToken(state) || lockedAt(state,week,day,slot)) return blocked();
  const copies=undo||weeklyCopies(state,item);
  if(!copies.length) return blocked();
  let next=state;
  for(const copy of copies) {
    if(undo) {
      const old=planAt(state,copy.week);
      if(!old || old.day!==copy.day || old.id!==id || old.slot!==slot || old.page!==state.journey.pages.length ||
         copy.week<=week || monthFor(copy.week)!==monthFor(week) || copy.day!==day+7*(copy.week-week)) return blocked();
    }
    next=setPlan(next,{...copy,id:undo?'clear':id,turn:planToken(next)});
  }
  return {run:next,added:undo?null:copies};
}

const writeable=p=>p && !p.prior && ['Idea','Prototype','Experiments','Drafting'].includes(p.status);
function doTask(s,a) {
  const value=n=>blockValue(s,a.week,a.id,n);
  const repeat=value()<4;
  const prior=plans(s).filter(old=>old.week<a.week && old.id===a.id && old.result);
  const kept=prior.filter(old=>old.result==='done' || old.result==='short').length;
  const bumped=prior.at(-1)?.result==='lost';
  switch(a.id) {
    case 'paper': {
      const current=activeProject(s);
      const p=writeable(current)?current:s.projects.find(writeable);
      const late=a.slot===2;
      effects(s,{energy:late?-5:-3,health:late?-2:-1});
      if(!p) {
        effects(s,{skill:{research:1},readiness:2});
        return ['Every draft is out of your hands. You do the reading you cited.','手上没有能改的稿子。你把引用过的那篇论文读了一遍。'];
      }
      const writing=p.progress>=40 || p.kind==='thesis';
      const key=writing?'draft':'progress';
      const old=p[key];
      p[key]=Math.min(100,old+value(writing?6:4));
      const n=Math.floor(p[key])-Math.floor(old);
      if(!n) {
        p.writingQuality=Math.min(100,p.writingQuality+value(3));
        return ['You fix three captions and leave the title alone.','改了三条图注。标题总算没动。'];
      }
      if(repeat && late) return [`${writing?'Draft':'Experiments'} +${n}. The lights turn off. You wave both arms.`,
        `${writing?'初稿':'实验'} +${n}。感应灯又灭了。你熟练地挥了挥胳膊。`];
      return writing?[`Draft +${n}. The empty page is on the other side of a paragraph now.`,
        `初稿 +${n}。那一页终于有了第一段。`]:
        [`Experiments +${n}. You get the same answer twice. You take a screenshot.`,
          `实验 +${n}。连跑两次，结果一致。你赶紧截了个图。`];
    }
    case 'study': {
      const gate=requirement(s);
      if(gate?.kind==='prelim' && gate.have<gate.need) {
        effects(s,{coursework:value(),energy:-3,readiness:1});
        if(repeat) return [`Coursework +${value()}. This time the answer key is wrong.`,
          `课程 +${value()}。这回还真是参考答案错了。`];
        return ['Coursework +4. The solution is obvious now that you’ve seen it.','课程 +4。看过答案之后，这题果然一眼就会。'];
      }
      effects(s,{readiness:value(),confidence:value(2),energy:-3});
      if(repeat) return ['You teach the last two slides to an empty room. Nobody interrupts.','对着空教室讲了最后两页。头一次没人打断。'];
      return ['You rehearse a proof at the whiteboard. This time you can put the marker down.','在白板前把证明从头讲了一遍。这回，没把笔攥出汗。'];
    }
    case 'practice':
      effects(s,{skill:{communication:Number(!repeat)},readiness:value(3),trust:value(2),satisfaction:value(2),energy:-3});
      if(bumped) return ['Under “Progress since last meeting” you put the minutes of the meeting.',
        '邮件里有一项「自上次会面以来的进展」。你贴了上次的会议纪要。'];
      if(kept===2) return ['“Could you put these in a shared doc?” You send the link again.',
        '“以后能不能写在共享文档里？”你又发了一遍链接。'];
      if(kept>=3 && kept%3===0) return ['The document now opens on page one. You hold down the End key.',
        '进度文档默认从第一页打开。你按下了 End 键。'];
      if(repeat) return ['“Thanks.” You get a second email. “Please see previous email.”','回了句“谢谢”。第二封紧跟着进来，“请看上一封邮件。”'];
      return ['You send a one-page update. Your advisor replies to a typo on line three.','你给导师发了一页进度。老师回了第三行的一个错字。'];
    case 'jobs':
      effects(s,{career:value(3),energy:-4,skill:{coding:Number(!repeat)}});
      if(kept===2) return ['“Tell me about a time you disagreed with a manager.” Two hours to pick one.',
        '“能说一次你和上级意见不一致的经历吗？”两个小时，光用来挑了。'];
      if(kept%4===3) return ['You finish the problem in eleven minutes. You spend the rest practicing how to sound surprised.',
        '十一分钟就做完了。剩下的时间用来练习第一次见到这道题的表情。'];
      if(repeat) return ['The interviewer in your head asks about complexity. You ask for a minute.','脑海里的面试官追问复杂度。你请他稍等。'];
      return ['One interview problem, two approaches. You can now explain one of them out loud.','一道面试题，两种解法。现在你能把其中一种讲明白了。'];
    case 'friend': {
      const peers=activePeers(s);
      const friend=peers.find(x=>x.id===s.story?.tablePeer) || peers[0];
      effects(s,{hope:value(),stress:-value(5),loneliness:-value(7)});
      if(!friend) return ['You call home from the bus stop. Two buses go by.','在车站给家里打电话。不知不觉错过了两班车。'];
      const name=firstName(friend.name);
      friend.bond=Math.min(100,friend.bond+value(2));
      if(bumped) return [`“I kept the good part of the walk,” says ${name}. It’s a block of houses with the lights on.`,
        `${name} 说，“好看的那一段路给你留着了。”一排房子，窗户都亮着。`];
      if(kept===2) return [`${name} stops by a porch. The cat comes down the steps when it hears your shoes.`,
        `${name} 在门廊前停了脚。猫一听见你的鞋响，自己走下了台阶。`];
      if(kept===3) return [`The porch cat has a name. ${name} insists on calling it by the name you gave it.`,
        `今天才看清门廊那只猫的名牌。${name} 坚持还用你起的名字叫它。`];
      if(kept>3 && kept%3===1) return [`“Thesis?” ${name} calls. An orange tail appears under the porch.`,
        `“大论文！”${name} 喊了一声。门廊底下伸出半截橘色尾巴。`];
      if(repeat) return [`“Same route?” ${name} asks. You take the turn with the porch cat.`,
        `${name} 问，“老路线？”你们拐进了有猫趴在门廊上的那条街。`];
      return [`You and ${name} walk the long way home. Nobody asks about the paper.`,
        `你跟 ${name} 绕远路回家。一路上，谁都没提论文。`];
    }
    case 'break': {
      const health=breakHealth(s,a.week);
      effects(s,{health,energy:value(6),hope:value(2),stress:-value(6)});
      if(bumped) return ['This time the phone stays in your coat. When you check, it’s still only four minutes past the hour.',
        '这回手机留在了外套里。实在没忍住摸出来看了一眼，才过去四分钟。'];
      if(health<value() && !repeat) return [
        'It takes forty minutes to stop composing the email. You have eighty left.',
        '花了四十分钟，终于不在脑子里写邮件了。还剩八十分钟。'];
      if(kept===2) return ['Somebody asks what you have on. You look down at the calendar. “An appointment.”',
        '有人问你一会儿忙什么。你低头看了一眼日历。“约了人。”'];
      if(kept===3) return ['You arrive on time. So do you.','你准时赴约了。对方也是你。'];
      if(kept>3 && kept%4===0) return ['It rains. For once you have time to wait for it to stop.',
        '下雨了。今天有时间等雨停。'];
      if(repeat) return ['You take your watch off. For a while, the only thing counting steps is the neighbor upstairs.',
        '你摘了手表。这两小时，只有楼上的邻居在计步。'];
      return a.slot===2?['You go to bed before the campus lights go out.','校园的灯还亮着，你已经睡着了。']:
        ['You sit in the sun. For two hours nobody has the link to this meeting.','在外面晒了两小时太阳。这场会没人拿得到链接。'];
    }
  }
}

function settle(s,a,result,pair) {
  a.note=s.history.length;
  a.result=result;
  const ref={pair};
  log(s,say(s,'',ref),false,ref);
}

// The planner overlays a single two-hour discretionary block per period.
// Resolve only the time actually consumed by applyTurn, including a partial
// deadline week and the first month of a season interrupted by an event.
export function useTime(s,weeks,leave) {
  if(!s.journey?.agenda?.length) return;
  const start=nowTick(s),end=start+Math.round(weeks*5);
  const sm=s.summons;
  const hit=sm?.answered && sm.from==='advisor' && sm.move!=='decline' && interruptedTask(s);
  for(const a of plans(s)) {
    const when=tickFor(s,a.week,a.day);
    if(a.result || when<start || when>=end) continue;
    if(when<start+Math.round(leave*5)) {
      settle(s,a,'leave',['On leave. The block stays empty.','休假。那两小时空着就好。']);
      continue;
    }
    if(hit===a && sm.keep<.7) {
      effects(s,{stress:5,hope:-3});
      settle(s,a,'lost',['“Five minutes?” You arrive home two hours late. The box stays unchecked.',
        '“就五分钟。”你晚了两小时到家。待办前的方框还是空的。']);
      continue;
    }
    const exam=hearing(s,monthFor(a.week));
    if(exam?.day===a.day && a.slot===1) {
      settle(s,a,'hearing',['The committee took the slot. The calendar sent you a thank-you.','委员会征用了这两小时。日历发来一句感谢。']);
      continue;
    }
    if(fixedMeeting(s,a.week,a.day,a.slot)) {
      settle(s,a,'moved',['The recurring invitation has changed. Yours was there first, for what it’s worth.',
        '例会改了时间。翻了翻记录，这个时段确实是你先约的。']);
      continue;
    }
    const lines=doTask(s,a);
    if(hit===a) settle(s,a,'short',['The meeting ends early. '+lines[0],'会提前结束了。'+lines[1]]);
    else settle(s,a,'done',lines);
  }
}

// A flight or a direct jump out of an exam cannot award work never done.
export function travelTime(s) {
  if(s.journey && periodOf(s)<288) s.journey.awayWeek=periodOf(s);
  if(!s.journey?.agenda?.length) return;
  for(const a of plans(s)) if(!a.result && a.week===s.month*4+s.week) settle(s,a,'trip',
    ['You’re at the conference. The two-hour block stayed in your home time zone.','人到了会场，原来的安排还在另一个时区。']);
}

export function closeTime(s) {
  if(!s.journey?.agenda?.length) return;
  for(const a of plans(s)) if(!a.result) {
    if(s.thesis) settle(s,a,'closed',['You passed. The reminder retires before you do.','答辩过了，日程提醒先你一步退休。']);
    else if(a.week<4*(s.month+1)) settle(s,a,'moved',
      ['The exam took the rest of the week. You can put this back on the calendar.','考试把这周占完了。可以另找时间再排。']);
  }
}
