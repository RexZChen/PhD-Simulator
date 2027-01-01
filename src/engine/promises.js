// A student review, the minutes of a meeting and a missing signature can all
// turn into evidence years later. Their value depends on who was in the room.
import { past,took,connection,requirement } from '../data/degree.js';
import { finalBell, longRun, PUSH_MONTH } from '../data/horizon.js';
import { openQuestion, writtenDeal } from '../data/defense-talk.js';
import { quickRead } from '../data/journey.js';
import { decision,narrate } from './terms.js';
import { circumstance,directive } from './callbacks.js';
import { effects } from './state.js';
import { onSabbatical } from './advisor.js';
import { defensePaperGap, degreeTransferPending } from './thesis.js';
import { retentionSettled } from './retention.js';
import { contactWith,hasReferral } from '../data/placements.js';

export const promiseKinds=['evaluation','minutes','signature'];
const expedited=s=>longRun(s) && s.month>=PUSH_MONTH;
export function writtenAgreement(s) {
  const prior=past(s,'minutes');
  return writtenDeal(s) || took(s,'refusal','committee') && s.flags.committeeBacking ||
    prior?.choice==='copy' || (prior?.choice==='mail' && prior.ref===s.advisor.id && prior.result==='confirmed');
}

export function evidence(s) {
  const prior=past(s,'minutes');
  if(writtenAgreement(s)) return 'record';
  if(prior?.choice==='mail' && prior.ref===s.advisor.id) return 'sent';
  if(contactWith(s).some(c=>c.kind==='prof') || took(s,'portfolio','peer')) return 'ally';
  return 'alone';
}

export function promiseScene(s) {
  if(expedited(s) || s.leaveWeeks>0 || s.thesis || s.pendingRelocation) return;
  if(s.month>=5 && s.month<26 && s.counts.taSemesters && !past(s,'evaluation') &&
    (!quickRead(s) || s.player.profile.ambition==='academic') && circumstance(s,0x3371)<.72)
    return decision('evaluation',['hours','rubric','close']);
  if(!openQuestion(s) && !writtenDeal(s) && s.milestones.proposal==='pass' && !past(s,'minutes') && !s.milestones.defenseMonth &&
      !onSabbatical(s) && s.month<52 && (directive(s) || !quickRead(s) || connection(s)<50)) {
    const need=requirement(s,'defense').need;
    return decision('minutes',['mail','copy','verbal'],{need});
  }
}

// The PI doesn't get to cancel the defense by random draw. They can ask for
// another paper; the player picks who to involve and how much time to spend.
export function signatureScene(s) {
  if(expedited(s) || past(s,'signature') || s.flags.defenseCleared || s.flags.oneMorePaper || retentionSettled(s) || onSabbatical(s)) return;
  if(s.month>=finalBell(s) || s.milestones.defenseMonth!=null || degreeTransferPending(s) || defensePaperGap(s)) return;
  const wait=took(s,'joint','paper');
  const leverage=s.relationship.dependency>=60 || hasReferral(s);
  const difficult=directive(s) || connection(s)<38 || leverage;
  if(!difficult || !(wait || leverage || past(s,'clock')?.result==='refused')) return;
  const file=evidence(s);
  return decision('signature',['record',wait?'coauthor':'handover','agree'],{wait,file});
}

function evaluation(s,p) {
  if(p.choice==='hours') {
    effects(s,{skill:{teaching:7,communication:2},energy:-11,readiness:2,stress:5,progress:-7});
    s.player.personality.boundarySetter++;
    narrate(s,p,'At 7:04 a student comes straight from a shift, still wearing a name tag. You work through the example together.',
      '晚上七点零四分，有个学生刚下班，胸牌都没摘。你们一起把例题从头做了一遍。');
  } else if(p.choice==='rubric') {
    effects(s,{skill:{teaching:5,writing:3},energy:-6,progress:-3,hope:4});
    narrate(s,p,'You post an annotated solution. The next review says “finally, a textbook.” There is no textbook.',
      '你发了带批注的参考答案。下一条评价写着“终于有教材了”。这门课没有教材。');
  } else {
    effects(s,{stress:-5,progress:7,hope:-3});
    narrate(s,p,'You close the reviews tab. The paper finally has an abstract. The ungraded exams stay in your bag.',
      '你关掉评教页面。摘要终于写完了。没改的卷子还在包里。');
  }
}

function minutes(s,p) {
  p.ref=s.advisor.id;
  p.value=requirement(s,'defense').need;
  if(p.choice==='copy') {
    p.result='confirmed';
    effects(s,{trust:directive(s)?-9:-2,conflict:4,stress:4,dependency:-8});
    narrate(s,p,'The chair replies all. “Correct.” One word, twelve recipients. You print it out.',
      '主任回复了所有人。“属实。”两个字，十二个收件人。你把它打印了出来。');
  } else if(p.choice==='mail') {
    effects(s,{energy:-4,skill:{communication:3},dependency:-3});
    const earlier=past(s,'againPlease');
    const held=!directive(s) || connection(s)>=59 ||
      (earlier?.choice==='minutes' && earlier.ref===s.advisor.id);
    p.result=held?'confirmed':'seen';
    narrate(s,p,...(held?['“That matches my notes.” You save the message somewhere the university can’t log you out of.',
      '“跟我记的一样。”你把邮件存到毕业后也能登录的地方。']:
      ['Your email has been read. The only reply in the thread is an automatic reminder to rate the meeting.',
        '邮件已读。整条会话里唯一的回复来自系统，请你评价这次会议。']));
  } else {
    effects(s,{trust:9,satisfaction:7,stress:-6,dependency:8});
    narrate(s,p,'“We understand each other.” You both leave the room smiling. Nobody takes the whiteboard photo.',
      '“咱们心里都有数。”两个人笑着走出会议室。没人拍那块白板。');
  }
}

function signature(s,p) {
  p.ref=s.advisor.id;
  const file=evidence(s);
  const a=p.choice;
  const delay=a==='agree'?6:a==='record'?({record:0,sent:2,ally:1,alone:4})[file]:a==='coauthor'?1:2;
  p.result=file;
  const latest=finalBell(s)+1;
  p.value=Math.min(delay,Math.max(0,latest-1-s.month));
  // This is a minimum wait beyond the next available slot. Scheduling still
  // checks for a ready dissertation and the program's outer time limit.
  s.flags.defenseCleared=true;
  const booked=Number.isFinite(s.milestones.plannedDefense)?s.milestones.plannedDefense:
    s.milestones.targetGradYear===5?54:60;
  const ready=Math.max(s.month+2,booked);
  p.value=Math.max(0,Math.min(p.value,latest-ready));
  if(a==='agree') {
    effects(s,{satisfaction:10,trust:7,dependency:9,health:-10,stress:13,hope:-8});
    const offer=s.jobs.regional?.stage==='offer' || s.jobs.searches?.some(a=>a.stage==='offer') || s.jobs.apps?.some(a=>a.stage==='offer');
    narrate(s,p,...(offer?
      ['You take over the unfinished paper. The room request goes back into the queue. HR asks whether you meant this year.',
        '你接下那篇没收尾的论文，答辩室得重新排。人事来信确认：“你说的入职日期，是今年吗？”']:
      ['You take over the unfinished paper. The room request goes back into the queue. The registrar sends a reminder to renew your student ID.',
        '你接下那篇没收尾的论文。会议室重新排队。教务处发来《学生证续期提醒》。']));
  } else if(a==='record') {
    effects(s,{trust:file==='record'?-3:-9,conflict:5,dependency:-10,hope:file==='record'?8:-3});
    narrate(s,p,...({
      record:['The chair forwards the minutes, without adding a word. The booking link works again.',
        '系主任把纪要转过来，一个字都没加。订会议室的链接又能打开了。'],
      sent:['Your advisor never replied to your summary. The chair needs another meeting before signing.',
        '确认邮件一直没人回。主任说得再开一次会，才能补签。'],
      ally:['A professor who read your draft comes to the meeting. “Which requirement is missing?” The room goes quiet.',
        '读过你稿子的教授也来了。“还差的是哪一条规定？”会议室安静了。'],
      alone:['“Can you send us the agreement?” You send your calendar. It shows that a meeting took place.',
        '“能把当时的约定发来吗？”你发去了日历。它证明你们开过一次会。'],
    })[file]);
  } else if(a==='coauthor') {
    effects(s,{energy:-7,hope:4,academicCapital:3,trust:2});
    narrate(s,p,'Your coauthor replies in four minutes. They were waiting for your advisor. You were waiting for them.',
      '合作者四分钟就回了信。原来对方在等你导师。而你一直在等对方。');
  } else {
    effects(s,{energy:-10,trust:6,skill:{teaching:4},dependency:-5});
    narrate(s,p,'You record a handover. The new student asks the question you were too afraid to ask in year one.',
      '你录了段交接视频。新生问了句你博一时一直没敢问的：“要是照着做还跑不出来，算谁的？”');
  }
}

export function playPromise(s,p) {
  if(p.kind==='evaluation') return evaluation(s,p);
  if(p.kind==='minutes') return minutes(s,p);
  return signature(s,p);
}
