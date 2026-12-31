import { appointment } from '../data/appointments.js';
import { past, funded, connection } from '../data/degree.js';
import { decision, narrate } from './terms.js';
import { activePeers, activeProject, editable, effects, lastName, award, chat, say } from './state.js';
import { newAdvisor, onSabbatical } from './advisor.js';
import { arrangeRetirement } from './supervision.js';
import { openTenureEvent, resolveTenureChoice } from './tenure.js';
import { relocationQuote, commitRelocation } from './relocation.js';
import { roll } from './probability.js';

export const successionKinds=['absence','timezone','rupture','mediation','departure','successor'];
const current=(s,kind)=>s.journey.pages.findLast(p=>p.kind===kind && p.ref===s.advisor.id);
const senior=s=>s.month>=36 || s.milestones.proposal==='pass';
const closed=(s,id)=>s.formerAdvisors?.some(a=>a.id===id);
const handoff=s=>s.journey.pages.findLast(p=>p.ref===s.advisor.id && p.result==='search' &&
  (p.kind==='departure' || p.kind==='mediation'));

// A real introduction comes from a professor or a student in that group.
// Knowing somebody at a conference does not put them on this campus.
function introduction(s) {
  const faculty=s.advisors.filter(a=>a.schoolId===s.program.id && a.id!==s.advisor.id && !closed(s,a.id));
  const course=past(s,'course');
  const contact=s.contacts?.find(c=>c.id===course?.ref && c.status==='active' && c.schoolId===s.program.id);
  if(contact) {
    const host=faculty.find(a=>a.id===contact.labId);
    if(host) return {host,by:contact.name,kind:contact.kind,contactId:contact.id};
  }
  const peer=activePeers(s).find(p=>p.bond>=58 && faculty.some(a=>a.name===p.labOf));
  if(peer) return {host:faculty.find(a=>a.name===peer.labOf),by:peer.name,kind:'peer'};
  if(s.advisorTenure?.advisorId===s.advisor.id && s.advisorTenure.response==='contact' && faculty.length)
    return {host:faculty[0],kind:'reader'};
}

// Keep a fellowship as a way out when supervision breaks down, not a
// permanent, consequence-free button for rerolling professors.
function replacement(s,source) {
  const lead=introduction(s);
  const guaranteed=senior(s);
  const quote=funded(s) && source.key!=='deceased' && s.month<54 ? relocationQuote(s,{independent:true}) : null;
  const ids=[];
  if(lead) ids.push('intro');
  if(guaranteed) ids.push('chair');
  else if(funded(s)) ids.push('funded');
  else ids.push('rotation');
  if(quote) ids.push('campus');
  if(ids.length===1) ids.push('teach');
  return decision('successor',ids,{source,lead,guaranteed,quote},source.key);
}

function recruiting(s,plan) {
  const quote=relocationQuote(s,{abroad:plan.abroad});
  if(!quote) return;
  const a=s.advisor;
  const goodwill=(connection(s)-50)/125 + (a.caring-a.toxicity)/460
    + ({attentive:.12,pressed:-.08,checkedOut:-.18,grant:-.07}[s.advisorMode?.id]||0);
  const invited=funded(s) || plan.willing<.56+goodwill;
  const visitor=senior(s) && invited;
  const follow=invited && !plan.admissionsClosed;
  const ids=[...(follow?['follow']:[]),'stay',...(visitor?['visitor']:[])];
  if(ids.length===1) ids.push('minutes');
  return decision('departure',ids,{quote,abroad:plan.abroad,invited,visitor,follow,
    portable:funded(s),notice:s.advisorTenure?.status==='notice'},'move');
}

function transition(s) {
  const plan=appointment(s);
  if(s.advisorTenure?.status==='notice' && s.advisorTenure.advisorId===s.advisor.id) {
    if(s.month<s.advisorTenure.departureMonth) return;
    if(!plan.exitsAcademia && relocationQuote(s)) return recruiting(s,plan);
    return decision('departure',['archive','lastRead'],null,'denied');
  }
  // No random carousel of disasters. A later PI can still have an actual
  // conflict with the player, and existing notices are honored above.
  if(s.formerAdvisors?.length || s.flags.movedWithAdvisor || current(s,'departure') ||
      s.flags.remoteAdvisor || s.advisorTenure || s.advisorDeparture) return;
  if(plan.sabbatical && s.month>=12 && s.month<=17 && !past(s,'absence') && !s.seen.sabbatical_start)
    return decision('absence',['reader','solo']);
  if(s.month<plan.month || s.month>51) return;
  switch(plan.change) {
    case 'deceased': return decision('departure',['lab','quiet'],null,'deceased');
    case 'retired': {
      const transfer=editable(activeProject(s));
      return decision('departure',transfer?['reader','handover','release']:['reader','release'],null,'retired');
    }
    case 'move': return recruiting(s,plan);
    case 'industry': return decision('departure',['reference','data'],null,'industry');
    case 'tenure': {
      // Preview on a private copy. The real vote is committed once, with
      // the same random stream, when the student answers the letter.
      const copy={...s,advisor:{...s.advisor},advisors:[],flags:{...s.flags}};
      const vote=openTenureEvent(copy,'tenure_result');
      if(!vote) return;
      return decision('departure',vote.outcome==='denied'?['contact','paper']:['rest','work'],vote,'tenure');
    }
  }
}

function breakdown(s) {
  const rel=s.relationship;
  const arrived=s.formerAdvisors?.at(-1)?.departedMonth??0;
  // A departmental improvement plan can survive reassignment. It cannot
  // immediately trigger a second breakdown with somebody just appointed.
  if(s.month<arrived+4) return false;
  // A formal warning or a serious confrontation is already documented.
  // Otherwise require a bad relationship in two different periods, both
  // under the same PI. A single difficult week of coursework cannot do it.
  if(s.probation || s.standing<25 || (rel.conflict>=46 && connection(s)<39)) return true;
  if(s.month<12 || connection(s)>39) return false;
  const persistent=s.journey.pages.some(p=>p.month>arrived && p.month>=s.month-10 &&
    p.month<=s.month-3 && p.before?.advisor<36);
  const defied=s.journey.pages.some(p=>p.month>arrived &&
    ((p.kind==='summerTalk' && p.choice==='go') || (p.kind==='refusal' && p.choice==='committee')));
  return (persistent && (rel.conflict>=18 || connection(s)<25)) ||
    (defied && rel.conflict>=25);
}

export function successionScene(s) {
  if(s.stage!=='plan' || s.phase!=='playing' || s.pendingRelocation || s.leaveWeeks>0) return;
  if(s.program.visiting && s.milestones.defenseMonth!=null && !s.program.visiting.flight && !s.thesis)
    return decision('departure',['book','earlier'],s.program.visiting,'return');
  const source=handoff(s);
  if(source) return replacement(s,source);
  const broken=current(s,'rupture');
  if(broken?.result==='filed' && !current(s,'mediation'))
    return decision('mediation',['terms','release'],broken,'breakdown');
  if(s.thesis || s.milestones.defenseMonth!=null || s.journey.returning ||
     (s.intern?.talk && !s.intern.talk.settled) || (past(s,'clock')?.result==='refused' && !past(s,'refusal'))) return;
  if(onSabbatical(s)) {
    const away=current(s,'absence');
    if(away && s.month>=away.month+2 && !current(s,'timezone'))
      return decision('timezone',away.choice==='reader'?['morning','now','forward']:['morning','now'],away);
    return;
  }
  const change=transition(s);
  if(change) return change;
  // A PI who dislikes one weekend plan cannot, on that alone, drive a
  // transfer. There must be a real breakdown and an unsuccessful mediation.
  if(!broken && s.month>=6 && s.month<60 && !s.advisorTenure?.departureMonth && breakdown(s))
    return decision('rupture',['repair','file'],null,'breakdown');
}

function away(s,p) {
  if(p.kind==='absence') {
    const reader=p.choice==='reader';
    s.flags.sabbaticalUntil=s.month+6;
    s.flags.remoteAdvisor=true;
    s.seen.sabbatical_start=1;
    s.advisorMode={id:'checkedOut',since:s.month,until:s.flags.sabbaticalUntil};
    effects(s,reader?{readiness:5,progress:-4,energy:-5}:{novelty:9,dependency:-8,stress:5});
    narrate(s,p,...(reader?
      ['A committee member agrees to read your draft. They schedule a check-in. The invitation has an end date.',
        '一位委员答应帮你看稿，还约了定期碰头。这份邀请居然有结束日期。']:
      ['You take the recurring meeting off the calendar. Six months of Thursdays appear.',
        '你把这半年的周四例会从日历里删了。终于能试试那个拖了好几周的点子。']));
    return;
  }
  const pair=['Did I miss an update? I have ten minutes now.','我漏看了你的进度汇报？我现在有十分钟。'];
  chat(s,'advisor',s.advisor.name,say(s,'',{pair}),{i18n:{pair},allowedReplyIds:[]});
  if(p.choice==='forward') {
    effects(s,{trust:4,readiness:4,hope:3});
    narrate(s,p,'You forward the notes, copied to your second reader. At 2:19 a.m. the typing indicator disappears.',
      '你转发了纪要，抄送帮你看稿的委员。凌晨两点十九分，“正在输入”消失了。');
  } else if(p.choice==='now') {
    effects(s,{trust:8,satisfaction:6,health:-6,energy:-8,progress:6});
    narrate(s,p,'The call ends at 3:46. Their breakfast arrives. Your alarm goes off.',
      '电话打到三点四十六分。导师的早餐送到了。你的闹钟响了。');
  } else {
    effects(s,{health:6,trust:s.advisor.caring>60?-1:-6,stress:3});
    narrate(s,p,'You send the update at nine. An automatic reply arrives before you can close the tab.',
      '九点整发出汇报。还没来得及关页面，自动回复到了。');
  }
}

function mediate(s,p) {
  if(p.kind==='rupture') {
    if(p.choice==='repair') {
      effects(s,{trust:7,satisfaction:10,conflict:-15,energy:-9,stress:6,standing:8});
      narrate(s,p,'You put your name on a weekly progress sheet. It has a column for Sundays.',
        '你在每周进度表上签了字。表上专门有一栏填星期天。');
    } else {
      p.result='filed';
      effects(s,{conflict:22,trust:-10,stress:9});
      narrate(s,p,'“I can’t keep working like this.” You copy the graduate director. The reply copies the chair.',
        '“这样下去我没法再跟您合作了。”你抄送了研究生主任。导师回信抄送了系主任。');
    }
    return;
  }
  if(p.choice==='terms' && s.relationship.conflict<55 && s.advisor.toxicity<65) {
    effects(s,{standing:15,trust:7,satisfaction:8,conflict:-24,readiness:4});
    p.result='settled';
    narrate(s,p,'One project. A named second reader. Everyone signs. For once the meeting ends before the hour.',
      '只保留一个课题，另指定一位老师看稿。三方签字。难得有场会没开满一小时。');
  } else {
    p.result='search';
    effects(s,{hope:-7,stress:6});
    narrate(s,p,'The department records that neither side will sign. Your advisor hands back your draft.',
      '学院记录在案，双方无法达成协议。导师把你的初稿还给了你。');
  }
}

function departure(s,p) {
  switch(p.key) {
    case 'return': {
      const early=p.choice==='earlier';
      s.program.visiting.flight=early?'early':'direct';
      effects(s,early?{money:-520,readiness:6,stress:-6}:{money:-215,health:-4,energy:-5});
      narrate(s,p,`You book a flight back to ${s.program.name}. Your student ID still works on the room reservation system.`,
        `订了回 ${s.program.name} 答辩的机票。你原来的学号居然还能借教室。`);
      return;
    }
    case 'tenure': {
      const vote=openTenureEvent(s,'tenure_result');
      resolveTenureChoice(s,'tenure_result',p.choice);
      s.seen.tenure_result=(s.seen.tenure_result||0)+1;
      p.result=vote.outcome;
      const lines={
        contact:['Before the twelve months run out, the director will introduce you to another lab.',
          '研究生主任答应，趁这十二个月聘期还在，替你联系另一个组。'],
        paper:['You narrow the last experiment. You have a year to finish the paper together.',
          '你们缩小了最后一个实验的范围。还有一年时间把这篇论文一起写完。'],
        rest:['The lab gets Friday off. On Thursday night someone checks whether the offer was in writing.',
          '全组周五放假。周四晚上，有人翻聊天记录确认有没有白纸黑字。'],
        work:['You volunteer to finish the revision. The tenure clock stops. The submission clock keeps running.',
          '你主动接下返修。长聘的倒计时停了，投稿的倒计时还在走。'],
      };
      effects(s,({contact:{energy:-5,hope:5},paper:{draft:10,trust:7,energy:-7},rest:{health:6,hope:4},work:{progress:8,trust:5,energy:-5}})[p.choice]);
      narrate(s,p,...lines[p.choice]);
      return;
    }
    case 'move': {
      if(['follow','visitor'].includes(p.choice)) {
        const {abroad}=appointment(s);
        if(!commitRelocation(s,{abroad})) throw new Error('The transfer is no longer available.');
        const visitor=p.choice==='visitor';
        if(visitor) s.pendingRelocation.visitor=true;
        const to=s.pendingRelocation.schoolName;
        p.result=visitor?'visiting':'moving';
        s.flags.followedAdvisor=true;
        effects(s,{hope:4,energy:-9,stress:12,trust:6,dependency:8});
        narrate(s,p,...(visitor?[
          `You pack for ${to}. Your old registrar keeps your file open until the defense.`,
          `你收拾行李去 ${to}。原校教务处会把档案留到你回来答辩。`]:[
          `Next month at ${to}. The entire lab is in a group chat called “Free furniture.”`,
          `下个月去 ${to}。全实验室进了同一个群，群名叫“家具免费自取”。`]));
        return;
      }
      if(p.choice==='minutes') effects(s,{readiness:4,stress:4,energy:-3});
      narrate(s,p,...(p.choice==='minutes'?
        ['You get a signed record of your work before the lab drive changes owners.','趁共享盘还没易主，你拿到了导师签字的研究记录。']:
        ['Your address stays the same. The department opens a search for a new supervisor.','你的地址没变。系里开始替你找新导师。']));
      break;
    }
    case 'deceased':
      effects(s,{hope:-12,stress:14,energy:-7,loneliness:p.choice==='lab'?-14:4});
      narrate(s,p,...(p.choice==='lab'?
        ['Everyone sits together in the seminar room. Nobody erases the board.','大家在研讨室里坐了一会儿。没人擦那块白板。']:
        ['A labmate leaves your bag outside your door. There is a note inside. “Call when you want.”',
          '同门把你的书包放在家门口，里面有张纸条。“想说话的时候给我打电话。”']));
      break;
    case 'retired':
      effects(s,{stress:4,energy:-5});
      if(p.choice==='handover') {
        // The archive, team and project stay intact under a named successor.
        // Accepting the funded agreement rules out a simultaneous new TA load.
        arrangeRetirement(s,'handover',true,newAdvisor);
        award(s,'labinheritor');
        s.standing=60;
        p.result=s.advisor.id;
        const name=lastName(s.advisor.name);
        narrate(s,p,`Prof. ${name} takes over the lab. You sign for its records. The department signs for three months of funding.`,
          `${name} 老师接管了实验室。你签字接手组里的资料，学院签字提供三个月经费。`);
        return;
      }
      narrate(s,p,...(p.choice==='reader'?
        ['You ask to keep the occasional meeting. The department still needs a new signature.',
          '你请导师退休后偶尔帮忙看稿。学院还需要另一位老师签字。']:
        ['You take your name off the recurring meeting. The last invitation stays in the archive.',
          '你退出了每周例会。最后一份邀请留在了归档邮件里。']));
      break;
    case 'industry':
      effects(s,p.choice==='reference'?{career:9,trust:4}:{evidence:8,draft:6,energy:-4});
      narrate(s,p,...(p.choice==='reference'?
        ['Your advisor sends a personal email address. You save it before the directory changes.',
          '导师发来一个私人邮箱。趁通讯录还没更新，你把它存了下来。']:
        ['You get the data agreement signed before the company lawyers arrive.',
          '趁公司法务还没来，你先拿到了数据使用协议上的签字。']));
      break;
    case 'denied':
      effects(s,p.choice==='archive'?{readiness:5,hope:-3}:{draft:9,energy:-6,stress:5});
      narrate(s,p,...(p.choice==='archive'?
        ['You download the shared folder. For the first time, it fits on one drive.',
          '你下载了共享文件夹。头一次，这些东西装得进一块硬盘了。']:
        ['The last draft comes back with a handwritten “keep going” on the first page.',
          '最后一版稿子退回来了。第一页手写着“继续做下去”。']));
      break;
  }
  p.result='search';
}

function appoint(s,p) {
  const source=handoff(s);
  const offer=source && replacement(s,source);
  if(!offer?.options.some(o=>o.id===p.choice))
    throw new Error('No matching mentorship arrangement.');
  const {lead}=offer.info;
  const reason=source.key==='move'?'advisor_moves':source.key;
  if(p.choice==='campus') {
    if(!commitRelocation(s,{independent:true})) throw new Error('The transfer is no longer available.');
    Object.assign(s.pendingRelocation,{independent:true,reason});
    effects(s,{progress:-8,readiness:-5,stress:7});
    p.result='moving';
    narrate(s,p,`Next month at ${s.pendingRelocation.schoolName}, under a different advisor. The fellowship travels with you.`,
      `下个月转到 ${s.pendingRelocation.schoolName}，换一位导师。独立奖学金跟你走。`);
    return;
  }
  const intro=p.choice==='intro';
  const assign=(s,why)=>newAdvisor(s,why,{nomineeId:intro?lead.host.id:null,changeGroup:true,
    classmateId:intro && lead.kind==='student'?lead.contactId:null});
  if(reason==='retired') {
    const arrangement=source.choice==='reader'?'coadvise':'local';
    const keep=arrangement==='coadvise' && roll(s,.22+connection(s)/120);
    arrangeRetirement(s,arrangement,keep,assign);
    if(keep) award(s,'keptemeritus');
  } else assign(s,reason);
  const a=lastName(s.advisor.name);
  s.standing=60;
  p.result=s.advisor.id;
  let outcome;
  if(intro) {
    effects(s,{trust:12,satisfaction:7,hope:8,readiness:5,stress:-7});
    outcome=lead.kind==='student' || lead.kind==='peer'?
      [`${lead.by} sends directions to your new desk. Prof. ${a} has already read your draft.`,
        `${lead.by} 发来新工位的位置。${a} 老师已经读过你的初稿。`]:
      [`Prof. ${a} knows your work. The first meeting starts on page seven.`,
        `${a} 老师知道你的研究。第一次见面，直接从第七页讲起。`];
  } else if(p.choice==='chair') {
    s.flags.committeeBacking=true;
    effects(s,{readiness:6,stress:-9,hope:4});
    outcome=[`The chair signs off on your milestones. Prof. ${a} gets a copy of the agreed timeline.`,
      `系主任签了字。以前考过的都算数。${a} 老师也收到了一份双方谈好的时间表。`];
  } else if(p.choice==='funded') {
    effects(s,{progress:-4,stress:-5,hope:6});
    outcome=[`Prof. ${a} finds room for one more desk as soon as the fellowship office replies.`,
      `奖学金办公室一回信，${a} 老师就腾出了一个工位。`];
  } else if(p.choice==='teach') {
    s.ta=true;
    effects(s,{energy:-11,readiness:-3,stress:8,skill:{teaching:7}});
    outcome=[`Prof. ${a} signs. You open the teaching roster and find your name beside the 8 a.m. section.`,
      `${a} 老师签了字。你打开助教排班表，早八那栏写着你的名字。`];
  } else {
    effects(s,{energy:-9,progress:-15,readiness:-7,stress:8});
    s.turnBite=Math.max(s.turnBite||0,.25);
    outcome=[`Prof. ${a} takes you on. Your first assignment is to reproduce a paper you cited.`,
      `${a} 老师接收了你。第一项任务是复现一篇你引用过的论文。`];
  }
  if(reason==='retired' && source.choice==='reader') {
    if(s.supervision?.kind==='coadvised') {
      outcome[0]+=' Your former advisor will still read a draft each month.';
      outcome[1]+='退休的导师答应每月再看一次稿。';
    } else {
      outcome[0]+=' Your former advisor declines regular meetings.';
      outcome[1]+='退休的导师婉拒了定期开会的请求。';
    }
  }
  narrate(s,p,...outcome);
}

export function playSuccession(s,p) {
  p.ref=s.advisor.id;
  switch(p.kind) {
    case 'absence':
    case 'timezone': return away(s,p);
    case 'rupture':
    case 'mediation': return mediate(s,p);
    case 'departure': return departure(s,p);
    case 'successor': return appoint(s,p);
    default: throw new Error('Unknown supervision choice');
  }
}
