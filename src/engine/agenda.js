import {
  activities, extraActivities, blockRate, breakHealth, canPlan, firstDay, fixedMeeting, frozenPlan, hearing, interruptedTask, invitationTime, lastDay, lastMonth, lockedAt,
  throughSlot, monthFor, nowTick, periodOf, planAt, planOrder, plans, planToken, programWeeks, tickFor, validAgenda, weeklyCopies, currentPresets,
} from '../data/agenda.js';
import { connection, requirement } from '../data/degree.js';
import { activeProject, activePeers, award, effects, firstName, hasPartner, lastName, log, say } from './state.js';
import { projectFriend } from '../data/household.js';
import { rulesOf,covers } from '../data/term-plans.js';
import { seasonalActivities } from '../data/agenda-activities.js';
import { origin,tradition } from '../data/tradition.js';
import { personalDate } from '../data/observances.js';
import { companion } from '../data/pets.js';
import { groceries,serves,storeById,storeVisits } from '../data/grocers.js';
import { blockBudget } from '../data/transport.js';
import { t } from '../i18n/index.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};
const extra=id=>typeof id==='string' && Object.hasOwn(extraActivities,id)?extraActivities[id]:null;
const named=id=>id==='exchange' || id==='coffee';
const projectTask=id=>id==='crunch' || id==='reproduce';

// Keep the same correspondent on an existing appointment. An old student
// from another school, an absent advisor or a faded contact cannot fill in.
export function activityWho(s,{id,ref}) {
  if(id==='coffee') {
    const peers=activePeers(s);
    if(ref!==undefined) return peers.find(p=>p.id===ref);
    return projectFriend(s)||peers[0];
  }
  if(id==='exchange') {
    const advisors=[s.advisor,...(s.formerAdvisors||[])].filter(Boolean);
    const live=(s.contacts||[]).filter(c=>c.status==='active' && !c.advisorId && c.name &&
      !advisors.some(a=>a.name===c.name || (c.kind==='prof' && c.labId===a.id)));
    if(ref!==undefined) return live.find(c=>c.id===ref);
    return live.reduce((a,b)=>!a || b.regard>a.regard?b:a,null);
  }
}

// A calendar entry keeps the store, not today's car or today's weather.
const planned=schedule=>schedule.store?storeById(schedule.store):extra(schedule.id);
const activity=(s,a,visits=0)=>a.store && a.id==='groceries'?groceries(s,a.store,monthFor(a.week),visits,a):extra(a.id);

function offered(s,block) {
  const {id,week}=block;
  const profile=s.player.profile;
  const month=monthFor(week);
  switch(id) {
    case 'groceries': return block.store===undefined || serves(s,block.store);
    case 'teach': return !!s.ta;
    case 'international': return s.program?.country==='CA'?origin(s)!=='ca' && !!origin(s):
      !!profile.international && !s.flags.permanentResident;
    case 'firstgen': return profile.firstGen==='yes';
    case 'coffee': case 'exchange': return !!activityWho(s,block);
    case 'carcare': {
      // The old bus-stop choice bought a car outright. It never subscribed
      // its owner to the new recurring parking and insurance charge.
      const event='firstyear_life_bus_schedule';
      return blockBudget({...s,month}).mode==='buy' ||
        s.journey?.pages.some(p=>p.kind==='event' && p.key===event && p.choice==='car') ||
        s.history?.some(e=>e.i18n?.ev===event && e.i18n.ch==='car');
    }
    case 'pet': return !!companion(s);
    case 'date': return hasPartner(s) && profile.household!=='partnerFar';
    case 'distance': return hasPartner(s) && profile.household==='partnerFar';
    case 'storytime': return profile.household==='kids';
    case 'parentcall': return profile.household==='parent';
    case 'hometown': return !!origin(s) && origin(s)!==(s.program?.country||'US').toLowerCase();
    case 'archive': return origin(s)===(s.program?.country||'US').toLowerCase();
    case 'potluck': return tradition(s)==='potluck';
  }
  if(!seasonalActivities.includes(id)) return true;
  const by=lastDay(s,week);
  const date=personalDate({...s,month},tradition(s),by);
  return date?.[0]===id && date[1]>=firstDay(week) && date[1]<=by;
}

export function visibleActivities(s,week=periodOf(s)) {
  return [...activities,...Object.keys(extraActivities).filter(id=>offered(s,{week,id}))];
}
const writeable=p=>p && !p.prior && ['Idea','Prototype','Experiments','Drafting'].includes(p.status);
// Share the actual work and the companion with the campus film.
export function paperWorkAt(s) {
  const active=activeProject(s);
  const project=writeable(active)?active:s.projects.find(writeable);
  return {project,writing:!!project && (project.progress>=40 || project.kind==='thesis')};
}
export function walkingWith(s) {
  const peers=activePeers(s);
  return peers.find(x=>x.id===s.story?.tablePeer) || peers[0];
}
const unfinished=p=>writeable(p) && ['main','side','thesis'].includes(p.kind) &&
  (p.draft<100 || (p.kind!=='thesis' && p.progress<100));

// A sprint commits the block to a specific draft. Do not silently redirect
// it to a new project if the original goes out for review in the meantime.
function manuscript(s,block) {
  const eligible=block.id==='reproduce'?p=>writeable(p) && ['main','side'].includes(p.kind) &&
    (p.evidence<100 || p.reproducibility<100):unfinished;
  if(block.project!==undefined) return s.projects.find(p=>p.id===block.project && eligible(p));
  const active=activeProject(s);
  return eligible(active)?active:s.projects.find(eligible);
}

export function blockLimits(id,slot=0) {
  const activity=extra(id);
  if(activity) return {health:activity.energy?20:0,energy:activity.energy};
  if(id==='crunch') return {health:40,energy:16};
  if(id==='shift') return {health:20,energy:6};
  if(['friend','break','clear'].includes(id)) return {health:0,energy:0};
  return {health:20,energy:id==='paper' && slot===2?5:id==='jobs'?4:3};
}

// Calendar conflicts are checked by lockedAt. These are the constraints
// that can change between booking a free slot and actually working it.
export function blockReason(s,block) {
  const {id,day,slot,week}=block;
  const task=activity(s,block);
  if((block.store!==undefined && (id!=='groceries'|| !task || !block.store)) || (task && !offered(s,block))) return 'context';
  const {health,energy}=blockLimits(id,slot);
  if(s.player.stats.health<health) return 'health';
  if(s.player.stats.energy<(task?.energy??energy)) return 'energy';
  if(task?.price) {
    // Reserve enough room for already booked outings, without charging
    // them until they happen. If funds run short, earlier plans go first.
    const existing=day!==undefined && slot!==undefined && planAt(s,week,day,slot);
    const held=plans(s).reduce((sum,a)=>a.result || a===existing || existing===block && planOrder(a,block)>0?
      sum:sum+(planned(a)?.price||0),0);
    if(s.player.stats.money-(s.debt||0)-held<task.price) return 'money';
  }
  if(projectTask(id) && !manuscript(s,block)) return 'paper';
  if(id==='crunch' && plans(s).some(a=>a.id==='crunch' && Math.abs(a.week-week)<=1 &&
    (a.week!==week || a.day!==day || a.slot!==slot) &&
    (!a.result || a.result==='done' || a.result==='short'))) return 'streak';
  return '';
}

// Saving a block never advances a turn. Coalesce only edits to the same
// slot on this page. Rewind preserves the original scope of older edits.
export function setPlan(state,{turn,week,day,slot,id,replay=false,page:at,rules,project,ref,store,bySlot,rule,skipped}) {
  if(!canPlan(state) || turn!==planToken(state) || !Number.isInteger(week) || week<0 ||
    monthFor(week)>lastMonth(state) || !Number.isInteger(day) || day<firstDay(week) ||
    day>lastDay(state,week) || !Number.isInteger(slot) || slot<0 || slot>2 ||
    (!activities.includes(id) && !extra(id) && id!=='clear')) return blocked();
  const legacy=replay && bySlot===undefined;
  const atTarget=s=>legacy?planAt(s,week):planAt(s,week,day,slot);
  const old=atTarget(state);
  if(old?.result || frozenPlan(state,old)) return blocked();
  if(id==='clear' && !(replay && skipped) && (!old || old.day!==day || old.slot!==slot)) return blocked();
  if(id!=='clear' && lockedAt(state,week,day,slot)) return blocked();
  const page=state.journey.pages.length;
  const task={page,week,day,slot,id};
  if(!legacy) task.bySlot=true;
  if(id!=='clear' && store!==undefined) {
    if(id!=='groceries' || !storeById(store)) return blocked();
    task.store=store;
  }
  if(named(id) && ref!==undefined) task.ref=ref;
  if(projectTask(id) && project!==undefined) task.project=project;
  if(replay) {
    // The rewind restores bookings before receipts from the same page. A
    // snack may have paid for the extra work between these two actions.
    if(at!==page || (!legacy && bySlot!==true) || (extra(id) && !offered(state,task))) return blocked();
    if(rules!==undefined) task.rules=rules;
    if(rule!==undefined) task.rule=rule;
    if(skipped!==undefined) task.skipped=skipped;
  } else {
    if(blockReason(state,task)) return blocked();
    task.rules=1;
    // Keep a one-date exception even when both edits happened on the
    // same page. Later rules can reuse the freed slot.
    if(id==='clear' && rulesOf(state).some(r=>covers(state,r,task))) task.skipped=rulesOf(state).length;
    if(projectTask(id)) task.project=manuscript(state,task).id;
    if(named(id)) task.ref=activityWho(state,task).id;
  }
  const s=structuredClone(state);
  if(s.summons?.from==='advisor' && !s.summons.answered) s.summons.block??=invitationTime(state);
  const list=s.journey.agenda??=[];
  const existing=list.findIndex(a=>a.page===page && a.week===week && a.bySlot===task.bySlot &&
    (legacy || a.day===day && a.slot===slot));
  if(existing>=0) list.splice(existing,1);
  if(id!=='clear' || task.skipped || atTarget(s)) list.push(task);
  if(!validAgenda(s)) return blocked();
  // Invalidate immediately so restoring an edited slot by hand can't
  // resurrect an old undo. Browsing and identical edits keep it intact.
  if(s.journey.presetUndo!==undefined) {
    const saved=currentPresets(s);
    if(saved.length) s.journey.presetUndo=saved;
    else delete s.journey.presetUndo;
  }
  return s;
}

// Both edits are private until the destination succeeds. Releasing the old
// slot first frees its reserved cash and any restriction on adjacent sprints.
export function movePlan(state,{turn,week,day,slot,toWeek,toDay,toSlot}) {
  const old=planAt(state,week,day,slot);
  if(!old || planAt(state,toWeek,toDay,toSlot)) return blocked();
  const draft=setPlan(state,{turn,week,day,slot,id:'clear'});
  return setPlan(draft,{turn:planToken(draft),week:toWeek,day:toDay,slot:toSlot,
    id:old.id,ref:old.ref,project:old.project,store:old.store});
}

// The confirmation can undo just the new dates. A stale UI must never
// remove an intervening edit, even one that left the agenda the same size.
export function repeatPlan(state,{turn,week,day,slot,id},undo=null) {
  const item=planAt(state,week,day,slot);
  if(!item || item.result || item.day!==day || item.slot!==slot || item.id!==id ||
      turn!==planToken(state) || lockedAt(state,week,day,slot)) return blocked();
  const copies=undo||weeklyCopies(state,item);
  if(!copies.length) return blocked();
  let next=state;
  const added=[];
  for(const copy of copies) {
    if(undo) {
      const old=planAt(state,copy.week,copy.day,copy.slot);
      if(!old || old.day!==copy.day || old.id!==id || old.slot!==slot || old.ref!==copy.ref || old.store!==copy.store ||
         old.project!==copy.project || old.page!==state.journey.pages.length ||
         copy.week<=week || monthFor(copy.week)!==monthFor(week) || copy.day!==day+7*(copy.week-week)) return blocked();
    } else if(blockReason(next,copy)) continue;
    next=setPlan(next,{...copy,id:undo?'clear':id,turn:planToken(next)});
    added.push(copy);
  }
  if(!added.length) return blocked();
  return {run:next,added:undo?null:added};
}

function doExtra(s,a,task,{value,repeat},kept) {
  const delta={energy:-task.energy};
  if(task.price) delta.money=-task.price;
  const skill={};
  const who=activityWho(s,a);
  for(const [key,n] of Object.entries(task.gain)) {
    const change=Math.sign(n)*value(Math.abs(n));
    if(Object.hasOwn(s.player.skills,key)) {
      // Repeating a workshop still has social value. The skill credit
      // belongs to the first visit of the month, as with interview prep.
      if(!repeat) skill[key]=change;
    } else if(key==='bond') who.bond=Math.min(100,who.bond+change);
    else if(key==='regard') {
      // Match the desktop's once-per-month conversation and soft ceiling.
      const month=monthFor(a.week);
      if(who.lastTalk!==month) {
        const room=Math.max(.18,1-Math.max(0,who.regard-40)/45);
        who.regard=Math.min(100,who.regard+change*room);
        who.talks=(who.talks||0)+1;
        who.lastContact=who.lastTalk=month;
      }
    } else if(key==='evidence' || key==='reproducibility') {
      const p=manuscript(s,a);
      p[key]=Math.min(100,p[key]+change);
    } else delta[key]=change;
  }
  effects(s,{...delta,skill});
  const name=who?.kind==='prof'?lastName(who.name):who?firstName(who.name):'';
  return (kept%2?task.again:task.line).map((text,i)=>{
    const cost=task.price?'−$'+task.price+' · ':'';
    const person=who?.kind==='prof'?(i?name+' 老师':'Prof. '+name):name;
    return cost+text.replace('{who}',()=>person);
  });
}

function doTask(s,a,calendar=plans(s)) {
  const rate=blockRate(s,a.week,a.id,a.day,a.slot);
  const {value,repeat}=rate;
  const energy=-blockLimits(a.id,a.slot).energy;
  const prior=calendar.filter(old=>old.id===a.id && old.result && planOrder(old,a)<0);
  const kept=a.store?storeVisits(s,a.store):prior.filter(old=>old.result==='done' || old.result==='short').length;
  if(extra(a.id)) return doExtra(s,a,activity(s,a,kept),rate,kept);
  const bumped=prior.at(-1)?.result==='lost';
  switch(a.id) {
    case 'shift':
      effects(s,{energy,money:44});
      return kept%2?
        ['You stack the chairs in the other direction. Another $44.','椅子从这头搬回了那头。又挣了 $44。']:
        ['Two hours at the student center, $44. The panel was on the cost of living.',
          '在学生活动中心摆了两小时椅子，挣了 $44。台上在讨论生活成本。'];
    case 'crunch': {
      const p=manuscript(s,a);
      const writing=p.kind==='thesis' || (p.progress>=40 && p.draft<100);
      const progress=p.progress,draft=p.draft;
      if(p.kind!=='thesis') p.progress=Math.min(100,progress+value(writing?5:14));
      p.draft=Math.min(100,draft+value(writing?16:4));
      effects(s,{energy,health:-7,stress:10});
      const work=Math.floor(p.progress)-Math.floor(progress),pages=Math.floor(p.draft)-Math.floor(draft);
      const gains=(en)=>[work && (en?'Experiments +':'实验 +')+work,pages && (en?'Draft +':'初稿 +')+pages].filter(Boolean).join(' · ');
      return [gains(true)+'. The lab lights switch off at two. This week you learn where the override is.',
        gains(false)+'。实验室凌晨两点自动熄灯。你找到了总闸。恭喜，今天解决了一个真问题。'];
    }
    case 'paper': {
      const {project:p,writing}=paperWorkAt(s);
      const late=a.slot===2;
      effects(s,{energy,health:late?-2:-1});
      if(!p) {
        const legacy=!a.bySlot && planAt(s,a.week,a.day,a.slot)===a;
        effects(s,{skill:{research:legacy?1:repeat?0:value(1)},readiness:legacy?2:value(2)});
        return ['Every draft is out of your hands. You do the reading you cited.','稿子都交出去了。你头一回从头到尾读完了那篇被你引用了三次的论文。'];
      }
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
        effects(s,{coursework:value(),energy,readiness:value(1)});
        if(repeat) return [`Coursework +${value()}. This time the answer key is wrong.`,
          `课程 +${value()}。这回还真是参考答案错了。`];
        return [`Coursework +${value()}. The solution is obvious now that you’ve seen it.`,
          `课程 +${value()}。看过答案之后，这题果然一眼就会。`];
      }
      effects(s,{readiness:value(),confidence:value(2),energy});
      if(repeat) return ['You teach the last two slides to an empty room. Nobody interrupts.','对着空教室讲了最后两页。头一次没人打断。'];
      return ['You rehearse a proof at the whiteboard. This time you can put the marker down.','在白板前把证明从头讲了一遍。这回，没把笔攥出汗。'];
    }
    case 'practice':
      effects(s,{skill:{communication:repeat?0:value(1)},readiness:value(3),trust:value(2),satisfaction:value(2),energy});
      if(bumped) return ['Under “Progress since last meeting” you put the minutes of the meeting.',
        '邮件里有一项「自上次会面以来的进展」。你贴了上次的会议纪要。'];
      if(kept===2) return ['“Could you put these in a shared doc?” You send the link again.',
        '“以后能不能写在共享文档里？”你又发了一遍链接。'];
      if(kept>=3 && kept%3===0) return ['The document now opens on page one. You hold down the End key.',
        '导师说共享文档终于能打开了。打开就是第一页。你请老师按一下 End 键，直接跳到今年。'];
      if(repeat) return ['“Thanks.” You get a second email. “Please see previous email.”','导师回了句“谢谢”。紧跟着又来一封，“请回复上一封邮件。”'];
      return ['You send a one-page update. Your advisor replies to a typo on line three.','你给导师发了一整页进度。导师秒回。“第三行，应该是‘地’。”'];
    case 'jobs':
      effects(s,{career:value(3),energy,skill:{coding:repeat?0:value(1)}});
      if(kept===2) return ['“Tell me about a time you disagreed with a manager.” Two hours to pick one.',
        '“能说一次你和上级意见不一致的经历吗？”两个小时，光用来挑了。'];
      if(kept%4===3) return ['You finish the problem in eleven minutes. You spend the rest practicing how to sound surprised.',
        '十一分钟就做完了。剩下的时间用来练习第一次见到这道题的表情。'];
      if(repeat) return ['The interviewer in your head asks about complexity. You ask for a minute.','你想象面试官追问时间复杂度。你请他稍等。他等了两小时。'];
      return ['One interview problem, two approaches. You can now explain one of them out loud.','一道面试题，两种解法。现在你能把其中一种讲明白了。'];
    case 'friend': {
      const friend=walkingWith(s);
      effects(s,{hope:value(),stress:-value(5),loneliness:-value(7)});
      if(!friend) return ['You call home from the bus stop. Two buses go by.','在车站给家里打电话。不知不觉错过了两班车。'];
      const name=firstName(friend.name);
      friend.bond=Math.min(100,friend.bond+value(2));
      if(bumped) return [`“I kept the good part of the walk,” says ${name}. It’s a block of houses with the lights on.`,
        `${name} 说，“上回你临时被叫去开会，错过了这段。”拐过街角，整条街的彩灯都亮着。`];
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
      const health=breakHealth(s,a.week,a.day,a.slot);
      effects(s,{health,energy:value(6),hope:value(2),stress:-value(6)});
      if(bumped) return ['This time the phone stays in your coat. When you check, it’s still only four minutes past the hour.',
        '这回手机留在了外套里。实在没忍住摸出来看了一眼，才过去四分钟。'];
      if(health<value() && !repeat) return [
        'It takes forty minutes to stop composing the email. You have eighty left.',
        '花了四十分钟，终于不在脑子里写邮件了。还剩八十分钟。'];
      if(kept===2) return ['Somebody asks what you have on. You look down at the calendar. “An appointment.”',
        '有人问你一会儿忙什么。你看了眼日历。“有个约会。”'];
      if(kept===3) return ['You arrive on time. So do you.','你如约躺下。枕头准时出席。'];
      if(kept>3 && kept%4===0) return ['It rains. For once you have time to wait for it to stop.',
        '下雨了。今天有时间等雨停。'];
      if(repeat) return ['You take your watch off. For a while, the only thing counting steps is the neighbor upstairs.',
        '你摘了手表。这两小时，只有楼上的邻居在计步。'];
      return a.slot===2?['You go to bed before the campus lights go out.','校园的灯还亮着，你已经睡着了。']:
        ['You sit in the sun. For two hours nobody has the link to this meeting.','在外面晒了两小时太阳。这场会没人拿得到链接。'];
    }
  }
}

// Quote the extra activity in isolation at today's values. Run the exact same
// caps, diminishing returns and project selection as settlement. Copy only
// the records doTask can write, never an entire six-year phone transcript.
export function forecast(s,block) {
  // Only an existing pre-upgrade booking skips the limits, as in useTime.
  // An unsaved proposal has no rules marker yet either.
  const legacy=block.rules===undefined && planAt(s,block.week,block.day,block.slot)===block;
  if((!activities.includes(block.id) && !extra(block.id)) || (!legacy && blockReason(s,block))) return {};
  const {player}=s;
  const draft={...s,
    player:{...player,stats:{...player.stats},hidden:{...player.hidden},skills:{...player.skills}},
    relationship:{...s.relationship},projects:s.projects.map(p=>({...p})),peers:s.peers.map(p=>({...p})),
    contacts:(s.contacts||[]).map(c=>({...c})),
  };
  doTask(draft,block);
  const delta={};
  function compare(a,b,keys) {
    for(const k of keys) {
      const diff=b[k]-a[k];
      if(diff) delta[k]=diff;
    }
  }
  compare(s,draft,['coursework','readiness','career']);
  compare(player.stats,draft.player.stats,['energy','health','hope','confidence','money']);
  compare(player.hidden,draft.player.hidden,['stress','loneliness']);
  compare(player.skills,draft.player.skills,Object.keys(player.skills));
  draft.projects.forEach((p,i)=>compare(s.projects[i],p,['progress','draft','writingQuality','evidence','reproducibility']));
  draft.peers.forEach((p,i)=>compare(s.peers[i],p,['bond']));
  draft.contacts.forEach((c,i)=>compare(s.contacts[i],c,['regard']));
  const advisor=connection(draft)-connection(s);
  if(advisor) delta.advisor=advisor;
  return delta;
}

function settle(s,a,result,pair) {
  a.note=s.history.length;
  a.result=result;
  const ref={pair};
  log(s,say(s,'',ref),false,ref);
}

const recovery={
  money:['The money had to go elsewhere. You keep the time and skip the purchase.','钱不够了，没扣款。这两个小时改成休息。'],
  context:['The plan no longer fits. You leave the time free.','这周没法赴约，原定的两小时改成休息。'],
  health:['Your body calls the meeting. The only item on the agenda is rest.','身体撑不住了。你只好取消安排，回去休息。'],
  energy:['You read the same line four times. The rest of the block goes to sleep.','同一行看了四遍。剩下的时间拿来补觉。'],
  paper:['That draft is out of your hands. You take the time off.','那份稿子现在改不了。你把空出来的时间留给了自己。'],
  streak:['One week on the night shift was enough. You stay home to rest.','上周已经熬过一轮了。这回留在家里休息。'],
  expired:['The slot passed before you could start. It stays empty.','还没开工，这两小时就过去了。今天连休息都没休上。'],
};
function recover(s,a,reason) {
  if(reason!=='expired') doTask(s,{...a,id:'break'});
  a.reason=reason;
  const [en,zh]=recovery[reason];
  settle(s,a,'rest',['Unplanned rest. '+en,'强制休息。'+zh]);
}

// Work through blocks in date and time order. Resolve only the time consumed
// by applyTurn, even in a partial deadline week or an interrupted season.
export function useTime(s,weeks,leave,through) {
  if(!s.journey?.agenda?.length) return;
  const start=nowTick(s),end=start+Math.round(weeks*5);
  const sm=s.summons;
  const hit=sm?.answered && sm.from==='advisor' && sm.move!=='decline' && interruptedTask(s);
  const calendar=plans(s);
  for(const a of calendar) {
    const when=tickFor(s,a.week,a.day);
    if(a.result || when>=end || through && !throughSlot(through,a)) continue;
    if(through) a.liveAt=s.journey.pages.length;
    if(when<start) {
      if(a.rules && (extra(a.id) || blockLimits(a.id,a.slot).energy)) recover(s,a,'expired');
      continue;
    }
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
      settle(s,a,'hearing',['The committee took the slot. The calendar sent you a thank-you.','委员会临时要开会，你的两小时没了。邀请函末尾写着「感谢您的灵活安排」。']);
      continue;
    }
    if(fixedMeeting(s,a.week,a.day,a.slot)) {
      settle(s,a,'moved',['The recurring invitation has changed. Yours was there first, for what it’s worth.',
        '例会改到这个时段。日历提醒你，原定的事得重排了。']);
      continue;
    }
    const reason=a.rules && blockReason(s,a);
    if(reason) {
      recover(s,a,reason);
      continue;
    }
    const lines=doTask(s,a,calendar);
    if(a.id==='exchange' && activityWho(s,a)?.talks>=6) award(s,'keptintouch');
    if(hit===a) settle(s,a,'short',['The meeting ends early. '+lines[0],'会提前结束了。'+lines[1]]);
    else settle(s,a,'done',lines);
  }
}

// A flight or a direct jump out of an exam cannot award work never done.
export function travelTime(s) {
  if(s.journey && periodOf(s)<programWeeks(s)) s.journey.awayWeek=periodOf(s);
  if(!s.journey?.agenda?.length) return;
  for(const a of plans(s)) if(!a.result && a.week===s.month*4+s.week) settle(s,a,'trip',
    ['You’re at the conference. The two-hour block stayed in your home time zone.','你在外地参会，没赶上原来的安排。日历倒是准点提醒了。']);
}

export function closeTime(s) {
  if(!s.journey?.agenda?.length) return;
  for(const a of plans(s)) if(!a.result) {
    if(s.thesis) settle(s,a,'closed',['You passed. The reminder retires before you do.','答辩过了，日程提醒先你一步退休。']);
    else if(a.week<4*(s.month+1)) settle(s,a,'moved',
      ['The exam took the rest of the week. You can put this back on the calendar.','考试把这周占完了。可以另找时间再排。']);
  }
}
