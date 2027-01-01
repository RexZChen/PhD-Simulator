import { lastMonth, longRun } from '../data/horizon.js';
// The registrar can move a hearing. It cannot change a review or turn a
// submitted paper into an acceptance. Use the same calendar on both paths.
import { agency } from '../data/intervention.js';
import { creditedPapers,objectiveRun } from '../data/objectives.js';
import { requirement, connection, funded, past, took } from '../data/degree.js';
import { manuscripts, underway, waiting } from '../data/manuscripts.js';
import { quickRead, lastPage } from '../data/journey.js';
import { decision, narrate, requirementScene } from './terms.js';
import { projectFriend,sharedHistory } from '../data/household.js';
import { effects, finish, say, firstName, lastName } from './state.js';
import { milestoneOf } from './time.js';
import { writtenAgreement } from './promises.js';
import { clearTarget, syncProject } from './paper.js';
import { applyStoryDraft } from './story.js';
import { submissionPromise } from './deadline-meeting.js';

const onFile=(s,kind,key)=>s.journey.pages.findLast(p=>p.kind===kind && p.key===key);

function record(s,g) {
  const papers=manuscripts(s).filter(underway);
  const pending=papers.filter(p=>waiting(p) && Number.isInteger(p.timeline?.decision))
    .sort((a,b)=>a.timeline.decision-b.timeline.decision);
  const draft=papers.filter(p=>!waiting(p) && !p.wizardStep && p.status!=='Rejected' &&
    !(lastPage(s)?.kind==='submit' && lastPage(s).result==='waiting' && lastPage(s).ref===p.id))
    .sort((a,b)=>(b.progress+b.draft)-(a.progress+a.draft))[0];
  const shortfall=Math.max(0,g.need-g.have);
  // A manuscript already counting as a chapter cannot also fill another
  // missing slot by receiving an acceptance in the same round.
  const credited=creditedPapers(s,g,pending);
  const onTime=pending.filter(p=>!credited.has(p.id) && p.timeline.decision<=g.date).length;
  return {g,pending,shortfall,onTime,draft};
}

// A written agreement, portable funding and somebody who has actually read
// the work are different ways to get a person to co-sign the request.
function backing(s,g) {
  if(g.kind==='defense' && writtenAgreement(s)) return {id:'minutes'};
  if(funded(s)) return {id:'fellow'};
  const committee=past(s,'committee');
  if(committee && ['reader','ally'].includes(committee.choice) && s.committee.includes(committee.ref))
    return {id:'reader',name:lastName(committee.ref)};
  const prof=s.contacts?.find(c=>c.kind==='prof' && c.status==='active' && c.regard>=55 &&
    (c.talks || c.done) && c.letter!=='no');
  if(prof) return {id:'reader',name:lastName(prof.name),
    classmate:s.journey.pages.some(p=>p.kind==='course' && p.choice==='office' && p.ref===prof.id)};
  if(connection(s)>=65 && (s.advisor.caring>=45 || took(s,'fund','help')))
    return {id:'advisor',name:lastName(s.advisor.name)};
}

// A warning arrives before a gate, and again for the first week of a
// renegotiated deadline. Reading fast never delegates these decisions.
export function auditScene(s) {
  if(!agency(s) || s.journey.interactiveFrom==null || s.thesis || !s.program || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm) return;
  let g=requirement(s);
  if(g.kind==='prelim' && g.eligible!==undefined) return;
  if(g.kind==='proposal' && g.booked===false) return;
  const exam=milestoneOf(s);
  if(g.kind==='condition' && exam?.month<g.date) g=requirement(s,exam.kind);
  if(g.have>=g.need || s.month>g.date) return;
  const renewal=s.journey.pages.findLast(p=>p.key===g.kind &&
    (p.kind==='petition' && p.choice==='extend' || p.kind==='hearing' && p.nextExam!=null));
  const left=g.date-s.month;
  const forecast=g.kind==='defense' && !renewal && onFile(s,'audit','defense@first');
  // A forecast against the funding limit isn't a reminder for the actual
  // room booking. Give a last warning if the draft has had time to move on.
  const final=forecast && s.month-forecast.month>=3 && (left<=4 || s.month>=63);
  const key=g.kind+'@'+(renewal?(renewal.nextExam??g.date):final?'last':'first');
  if(onFile(s,'audit',key)) return;
  // Before the defense is booked, the first check is a forecast.
  const unbooked=g.kind==='defense' && s.milestones.defenseMonth==null;
  if(!renewal && (unbooked?s.month<58:left>(g.kind==='prelim'?3:6))) return;
  if(left===0 && g.metric==='papers') return;
  const info={...record(s,g),renewal,unbooked,final:!!final};
  if(final && (info.shortfall<=info.onTime || !info.draft)) return;
  const d=info.draft;
  // A personal history can make collaboration possible, once. This is
  // a fresh experiment on an existing draft, never a courtesy authorship.
  if(d && g.metric==='papers' && info.onTime<info.shortfall && left>0 &&
     !['Advisor Review','Ready'].includes(d.status) && d.progress>=25 && d.draft>=20 &&
     s.player.stats.energy>=19 && s.player.stats.health>=22 && !s.crunch &&
     !s.journey.pages.some(p=>p.kind==='audit' && p.choice==='together')) {
    const friend=projectFriend(s);
    if(friend && (sharedHistory(s,friend.id)==='slide' ||
        s.journey.pages.some(p=>p.kind==='circle' && p.ref===friend.id && ['friend','close'].includes(p.result)))) {
      info.partner=friend;
      info.pairDraft=d;
    }
  }
  const fixed=info.draft && submissionPromise(s,info.draft);
  // A manuscript already promised to a workshop cannot be cut twice.
  if(['short','workshop'].includes(fixed?.choice)) info.draft=undefined;
  if(!renewal && g.kind==='prelim' && info.shortfall<=5) return;
  const options=['plan'];
  if(g.metric==='course') options.push('study');
  else if(info.draft && (left>1 || info.draft.status==='Ready')) options.push('short');
  if(info.partner) options.push('together');
  if(final && options.length===1) return;
  const signer=!onFile(s,'hearing',g.kind) && !s.journey.pages.some(p=>p.kind==='audit' && p.key.split('@')[0]===g.kind && p.choice==='back') && backing(s,g);
  if(signer) { info.signer=signer; options.push('back'); }
  else if(g.metric!=='course' && options.length===1) {
    if(info.pending.length && info.onTime>=info.shortfall) options.push('practice');
    else if(renewal?.kind==='hearing') return;
    else options.push('rest');
  }
  return decision('audit',options,info,key);
}

function audit(s,p,info) {
  const {g,signer}=info;
  // The scene belongs to the previous immutable bookmark. Edit our copy.
  const draft=info.draft && s.projects.find(x=>x.id===info.draft.id);
  p.nextExam=g.date;
  if(draft && g.metric==='papers') p.result='draft';
  if(p.choice==='plan') {
    narrate(s,p,'You pin the deadline over the monitor. Every time you look up, it’s a day closer.',
      '把截止日期贴在屏幕上沿。每天抬头，它都近了一天。');
  } else if(p.choice==='study') {
    effects(s,{coursework:10,energy:-9,stress:5,progress:-5});
    narrate(s,p,'The makeup assignment earns ten points. The next person in office hours is your TA student.',
      '补交作业拿回十点课程进度。办公室门口排在你后面的，是你带的学生。');
  } else if(p.choice==='short') {
    p.ref=draft.id;
    p.value=draft.submissionHistory.length+1;
    s.activeProjectId=draft.id;
    clearTarget(s,draft);
    // Only trim work the student can still edit. A draft with a professor
    // stays there. The venue commitment still follows it when it comes back.
    if(!['Advisor Review','Ready'].includes(draft.status)) {
      effects(s,{draft:20,progress:15,scope:-12,novelty:-6,energy:-9,health:-4,stress:6});
      syncProject(s);
    }
    effects(s,{satisfaction:-6,trust:-3});
    narrate(s,p,'You move the second claim to a new file. The workshop gets the next submission. Your advisor replies “OK.” With the period.',
      '你把第二条结论剪出来另存。下次改投研讨会短文。导师回了个“好。”，带句号的。');
  } else if(p.choice==='together') {
    const peer=s.peers.find(x=>x.id===info.partner.id);
    const file=s.projects.find(x=>x.id===info.pairDraft.id);
    const name=firstName(peer.name);
    // Split the ablation and the write-up, then take a four-page version
    // through the normal submission wizard. The player remains lead.
    file.progress=Math.min(100,file.progress+15);
    file.draft=Math.min(100,file.draft+40);
    file.reproducibility=Math.min(100,file.reproducibility+7);
    if(!file.collaborators.includes(peer.name)) file.collaborators.push(peer.name);
    peer.bond=Math.min(100,peer.bond+6);
    fileRevision(s,p,{draft:file},true);
    p.result=peer.id;
    narrate(s,p,name+' runs the missing comparison. You cut the draft to four pages. At 11:57 the two of you check each other’s spelling on the author list.',
      name+' 补了对照实验，你把稿子压成四页。十一点五十七分，两个人对着作者栏，互相检查对方的名字有没有拼错。');
  } else if(p.choice==='back') {
    p.result=signer.id;
    if(signer.name) p.ref=signer.name;
    effects(s,{energy:-7,progress:-5,hope:4});
    if(signer.classmate) narrate(s,p,'Prof. '+signer.name+' pulls out the assignment you brought to office hours. Your diagram fits on the back of the petition.',
      signer.name+' 老师翻出你当年在答疑时间拿来的作业。上面那张图，正好能印在申请书背面。');
    else narrate(s,p,'Your copy comes back with a second signature. The original form has room for only one.',
      '材料寄回来，多了个签名。表格只印了一条横线。');
  } else if(p.choice==='rest') {
    effects(s,{health:6,energy:10,stress:-8,trust:-3});
    narrate(s,p,'You turn off new-mail alerts for the weekend. Your thumb opens the app twice anyway.',
      '你关了两天邮件提醒。拇指还是自己点进去了两次。');
  } else {
    effects(s,{energy:-8,readiness:9,confidence:4});
    narrate(s,p,'You practice saying “still under review” without making it sound like a confession.',
      '你练习怎么把“还在审”说得不像在认错。');
  }
}

// An unsuccessful final vote and a file that never reached the room are
// distinct. A second hearing is a last opportunity, not another automatic pass.
function hearing(s,g,reason) {
  const last=lastMonth(s);
  const info={...record(s,g),reason,degree:s.coursework>=55};
  const once=onFile(s,'hearing',g.kind);
  const filed=s.journey.pages.findLast(p=>p.kind==='audit' && p.key.split('@')[0]===g.kind && p.choice==='back');
  const signer=filed?{id:filed.result,name:filed.ref}:backing(s,g);
  const ids=[];
  const ceiling=g.kind==='defense'?last:Math.min(last-3,s.month+4);
  const review=info.pending[info.shortfall-1];
  if(reason==='clock' && !info.shortfall && (!objectiveRun(s) || g.agreed) && s.milestones.proposal==='pass' &&
    !s.pendingRelocation && s.projects.some(p=>p.kind==='thesis' && p.status==='Ready')) ids.push('room');
  if(!once && s.month<ceiling) {
    if(reason!=='vote' && g.metric==='papers' && review?.timeline.decision>s.month &&
      review.timeline.decision<=ceiling) {
      info.review=review;
      ids.push('wait');
    }
    // A short paper can be filed on the hearing day only with an existing
    // manuscript. No simultaneous submissions and no fabricated acceptance.
    const d=info.draft;
    const revised=d?.submissionHistory?.at(-1)?.outcome?.endsWith('Reject');
    if(reason==='short' && g.kind==='defense' && info.shortfall===1 && !info.review &&
       d && (d.status==='Ready' || ((revised || d.status==='Advisor Review') && d.progress>=40 && d.draft>=55)) &&
       !s.pendingRelocation && !s.leaveWeeks && (signer || d.status==='Ready' || revised))
      ids.push('file');
    // A student without a sponsor may buy one last term by taking a section.
    // Once the last summer arrives, there is no fall section to trade.
    const extra=Math.min(ceiling,s.month+(signer?4:3));
    if((signer || s.month<last-5) && (!info.review || extra>info.review.timeline.decision) &&
        (reason==='vote' || g.metric==='course' || (extra>s.month+1 &&
          (g.kind!=='defense' || info.shortfall<=extra-s.month+info.pending.length)))) {
      info.signer=signer;
      info.filed=!!filed;
      info.extra=extra;
      ids.push(signer?'cosign':'teach');
    }
  }
  info.canContinue=!!ids.length;
  // Where no hearing is possible, be explicit about what is settled and
  // what the student can still decide. Never label that as a voluntary MS.
  if(!ids.length) {
    info.friend=projectFriend(s);
    ids.push('credit','job');
  }
  else ids.push(info.degree?'master':'fail');
  return decision('hearing',ids,info,g.kind);
}

export function hearingScene(s) {
  const last=lastMonth(s);
  if(!agency(s) || s.phase!=='playing' || s.thesis) return;
  // A last-minute filing may settle the only remaining condition at the
  // start of the final month. Give the registrar the reply immediately.
  // Never offer to spend energy on a revision with no possible review date.
  if(s.stage==='plan' && s.month===last && lastPage(s)?.kind==='paper') {
    const hold=onFile(s,'hearing','defense');
    if(hold?.nextExam===last && ['file','wait'].includes(hold.choice)) {
      const g=requirement(s,'defense');
      if(g.have+record(s,g).onTime<g.need) return hearing(s,g,'short');
    }
  }
  if(s.stage==='report') {
    if(s.milestones.prelim==='conditional' && !s.counts.accepted && s.month>=(s.milestones.conditionMonth??35))
      return hearing(s,requirement(s,'condition'),'condition');
    if(s.month===last && milestoneOf(s)?.month!==last && s.milestones.defense!=='pass') {
      if(objectiveRun(s) && s.milestones.proposal!=='pass') return hearing(s,requirement(s),'short');
      return hearing(s,requirement(s,'defense'),'clock');
    }
    return;
  }
  if(s.stage!=='milestone') return;
  const key=s.milestoneKind;
  if(s.journey.vote) return hearing(s,requirement(s,key),'vote');
  if(key==='condition') return hearing(s,requirement(s,key),'condition');
  const gap=requirementScene(s);
  if(gap && !gap.info.months && s.journey.pages.length)
    return hearing(s,requirement(s,key),'short');
}

function closeFile(s,p,info) {
  const {degree,g,reason,canContinue}=info;
  const job=p.choice==='job';
  const credit=p.choice==='credit';
  const n=job && info.friend && firstName(info.friend.name);
  if(n) p.ref=info.friend.id;
  const heard=n && (sharedHistory(s,info.friend.id)==='slide' ||
    s.journey.pages.some(x=>x.kind==='circle' && x.ref===info.friend.id && x.choice==='trade'));
  const count=g.have+'/'+g.need;
  const pending=info.pending[0]?.submissionHistory?.at(-1)?.venue;
  const cause=reason==='vote'?
    ['The committee voted against a further attempt.','委员会没让你通过这次考试。']:
    reason==='clock' && !info.shortfall && longRun(s)?['Enrollment ended before the defense.','答辩还没办，学籍先到期了。']:
    reason==='clock' && !info.shortfall?['Funding ended before the defense.','答辩前，经费先到期了。']:
    g.metric==='course'?['Coursework at the deadline, '+count+'.','截止当天，课程进度 '+count+'。']:
    objectiveRun(s) && g.kind==='defense'?['New studies meeting the agreement, '+count+'.','截止时，开题后符合约定的工作 '+count+' 项。']:
    ['Lead papers accepted by the deadline, '+count+'.','截止当天，主导论文录用 '+count+' 篇。'];
  const title=degree?(credit?['The forwarding address','转寄地址']:job?['A one-page CV','一页简历']:['A smaller envelope','离校手续']):
    ['The last course','最后一门课'];
  const next=credit?(pending?
    ['You change the contact email on your '+pending+' paper. For the first time in years, it doesn’t end in .edu.',
      '你把投给 '+pending+' 的联系邮箱换掉了。这几年头一次，地址不以 .edu 结尾。']:
    ['You keep a copy of the work you can share. A new student emails about a figure. You send the script.',
      '你留了一份能公开的材料。新生来问图是怎么画的。你把脚本发了过去。']):
    heard?[n+' opens the old slides. “Remember slide six? First line of your résumé.” A recruiter gets the new copy before your train arrives.',
      n+' 打开以前那套幻灯片。“第六页还记得吗？简历第一行。”火车到站前，新版本已经发给招聘的人了。']:
    n?[n+' turns your research into three lines for a recruiter. You spend the train ride putting your name back at the top.',
      n+' 帮你把几年研究浓缩成三行，转给了招聘同事。回程的车上，你把名字放回第一行。']:
    job?['Career Services has a cancellation. A stranger spends forty minutes asking what you would like to do. You need all forty.',
      '就业中心临时有了空位。咨询师问你想做什么，留了四十分钟。你真的想了四十分钟。']:
    ['You pick up the envelope from the window that issued your first student card.',
      '领信封的窗口，就是当初给你办学生卡的那个。'];
  const degreeLine=degree?[' You leave with an MS. ',' 你拿到了硕士学位。']:[' You leave without a degree. ',' 你没能拿到学位。'];
  const body=cause.map((x,i)=>x+degreeLine[i]+next[i]);
  p.result=canContinue?'signed':'closed';
  effects(s,credit?{academicCapital:4,hope:2}:job?{career:12,confidence:3}:{stress:-10});
  const ending=reason==='clock' && degree?'abd':degree?'master':'fail';
  finish(s,ending,say(s,'',{pair:title}),say(s,'',{pair:body}));
  s.ending.pairs={title,body};
  narrate(s,p,...body);
}

// A revision has already been through the lab at least once. The advisor
// signs off on the short version on the spot. Upload through the same four
// checks as any other paper and let the normal workshop review decide.
function fileRevision(s,p,info,paired=false) {
  const d=s.projects.find(x=>x.id===info.draft.id);
  p.ref=d.id;
  p.value=d.submissionHistory.length+1;
  s.activeProjectId=d.id;
  clearTarget(s,d);
  effects(s,{energy:-15,health:-7,stress:10,trust:-6});
  d.draft=Math.max(60,d.draft);
  d.scope=Math.max(0,d.scope-12);
  d.novelty=Math.max(0,d.novelty-6);
  d.status='Ready';
  d.reviewDueWeek=null;
  s.stage='plan';
  applyStoryDraft(s,{type:'STORY',id:'submit-now',value:'workshop'});
  if(!paired) narrate(s,p,'Four pages, one result. You send it at 11:57. Your advisor signs the form in the car.',
    '四页，留一个结果。夜里十一点五十七分，投出去了。导师在车里签完了字。');
  return d.timeline.decision;
}

function answer(s,p,info) {
  delete s.journey.vote;
  if(['credit','job','master','fail'].includes(p.choice)) return closeFile(s,p,info);
  const {g,reason,review,signer,filed}=info;
  const room=p.choice==='room';
  const wait=p.choice==='wait';
  const date=room?s.month:wait?review.timeline.decision:p.choice==='file'?fileRevision(s,p,info):info.extra;
  p.nextExam=date;
  p.result=reason;
  s.milestones[g.kind+'Month']=date;
  if(g.kind==='defense') s.milestones.defensePetitionUsed=true;
  if(reason==='vote') s.milestones[g.kind]='retake';
  if(g.kind==='condition' && s.milestones.proposal!=='pass' && !objectiveRun(s))
    s.milestones.proposalMonth=Math.max(s.milestones.proposalMonth,date+1);
  // Stop a previously batched report from jumping across the new date.
  s.report={...s.report,monthsCovered:1,advanceMonths:1};
  s.stage='report';
  s.milestoneKind=null;
  if(p.choice==='file') return;
  if(room) {
    effects(s,{stress:12,readiness:-5});
    narrate(s,p,'A cancellation. The chair lends you an HDMI adapter and half a sandwich.',
      '前一场取消了。主席借你一个转接头，分了你半块三明治。');
  } else if(wait) {
    p.ref=review.id;
    p.value=review.submissionHistory.length;
    effects(s,{stress:8,hope:-3});
    narrate(s,p,'The registrar staples the submission receipt to your file. “Forward the decision. Either way.”',
      '教务员把投稿回执钉在档案上。“出了结果就转给我。什么结果都转。”');
  } else if(signer) {
    p.ref=signer.id;
    effects(s,filed?{hope:5,stress:-3}:{trust:-7,conflict:4,energy:-8,stress:7});
    narrate(s,p,...(filed?
      ['Your signed copy is still in the folder. The chair adds a date and hands it back.',
        '那张签过字的表还在文件夹里。主任填了日期，递还给你。']:
      ['The new date comes through. Your advisor forwards the same email with “Please see me.”',
        '新日期批下来了。导师把那封邮件原样转给你，多写了三个字。“来一下。”']));
  } else {
    s.ta=true;
    s.flags.extraTA=true;
    effects(s,{energy:-12,stress:10,skill:{teaching:4}});
    narrate(s,p,'The extension and the class roster arrive together. One hundred fourteen students.',
      '延期批复和班级名单一块儿到了。选课人数，一百一十四。');
  }
}

export function playIntervention(s,p,scene) {
  if(p.kind==='audit') return audit(s,p,scene.info);
  return answer(s,p,scene.info);
}

// A hold is against one particular submission, even when two decisions
// land in the same week. A rejection at screening also ends that attempt.
export function heldReview(s,id,attempt) {
  return agency(s) && s.journey.pages.some(p=>p.ref===id && p.value===attempt &&
    (p.kind==='hearing' && (p.choice==='wait' || p.choice==='file') ||
      p.kind==='audit' && p.choice==='together'));
}

// A long quiet stretch still belongs to the player. These are currently
// legal actions from the live calendar, not a second set of work bonuses.
export function intervalScene(s,opts,next) {
  if(!agency(s) || s.journey.interactiveFrom==null || s.thesis || !['month','season'].includes(s.tempo) || s.leaveWeeks || next.locked) return;
  const previous=s.journey.pages.findLast(p=>p.phase==='playing' && p.kind!=='campus' && (p.mode==null || p.mode&8));
  const elapsed=s.month-(previous?.month??0);
  const manual=lastPage(s)?.handsOn && !quickRead(s);
  const since=s.month-(past(s,'interval')?.month??-12);
  if(manual?since===0:elapsed<(quickRead(s)?7:4) || since<5) return;
  const choices=[next];
  const middle=s.month>=34?['career','network']:['coursework','network'];
  for(const band of [['write','research'],middle,['rest','life']]) {
    const f=opts.find(o=>band.includes(o.id));
    if(f && !choices.includes(f)) choices.push(f);
  }
  if(manual) {
    // Both halves of a paper matter. The player can trade one for the other.
    const other=opts.find(o=>['write','research'].includes(o.id) && !choices.includes(o));
    if(other && choices.length<4) choices.splice(1,0,other);
  }
  if(choices.length<2) return;
  if(!manual && choices.length>3) choices.splice(2,1);
  const options=choices.map(f=>({id:f.id,detail:f,action:{type:'STORY',id:'focus',value:f.id}}));
  return {kind:'interval',key:'span'+s.month,options,info:{elapsed,manual,season:s.tempo==='season'}};
}
