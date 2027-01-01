import { facultyTargets, merit, payFor,rankFile,rankTalk,rankVisit } from '../data/faculty.js';
import { LETTERS_REQUIRED,supervisorSigned } from '../data/letters.js';
import { placement,hasReferral,placementGoals,facultySearch,searchLanes } from '../data/placements.js';
import { past,took } from '../data/degree.js';
import { packetStrength,closeLetters } from './letters.js';
import { effects,award,lastName } from './state.js';
import { localAlly } from './network-echo.js';
import { recordLateOffer } from './epilogue.js';
import { decision,narrate } from './terms.js';
import { circumstance } from './callbacks.js';

export const facultyKinds=['target','zoom','visit','shortlist'];
const archived=f=>f.stage==='passed'||f.stage==='offered';
export function nextRound(s) {
  const f=s.jobs.faculty;
  return !!f && ['sent','waiting','voting'].includes(f.stage) &&
    (s.stage==='commencement' || f.due<=s.month || s.month>=65 || !!s.thesis || s.milestones.defenseMonth!=null && s.milestones.defenseMonth<=s.month+1);
}

function alternatives(s,f) {
  if(s.journey.searchFrom!=null && !searchLanes(s).includes('postdoc')) return ['labs','leave'];
  if(!f.packet.complete) return ['leave'];
  const teach=took(s,'portfolio','teach') || ((s.counts.taSemesters||0)>=2 &&
    (took(s,'evaluation','hours') || took(s,'evaluation','rubric')));
  const sponsor=took(s,'joint','paper') || f.ally || f.referred ||
    (took(s,'portfolio','peer') && past(s,'package')?.result==='yes');
  const list=[];
  if(teach) list.push('teach');
  if(sponsor && s.journey.searchFrom==null) list.push('lab');
  return [...list,'leave'];
}

export function facultyScene(s) {
  if(!facultySearch(s) || s.jobs.regional || !past(s,'region')) return;
  const f=s.jobs.faculty;
  if(!f) {
    if(s.jobs.apps?.some(a=>a.track==='tenure_track')) return;
    const schools=facultyTargets(s);
    return decision('target',schools.map(t=>t.level),schools);
  }
  if(archived(f)) return;
  if(f.stage==='zoom') return decision('zoom',['next','show','teach'],f);
  if(f.stage==='campus') return decision('visit',['lunch','board','tour'],f);
  if(f.stage==='closed') return decision('shortlist',alternatives(s,f),f,f.round);
}

function onFile(s,p) {
  const target=facultyTargets(s).find(t=>t.level===p.choice);
  const local=target.ally && s.contacts.find(c=>c.id===target.ally);
  p.value=target.size;
  if(local) p.ref=local.id;
  s.jobs.faculty={...target,stage:'sent',filed:s.month,due:s.month+2};
  if(local) narrate(s,p,
    `${local.name} forwards the ad to you. “I can explain the work. I can’t be in the room when they vote.”`,
    `${local.name} 给你转来招聘启事。“我能帮忙解释你做的东西。投票的时候我得回避。”`);
  else narrate(s,p,`${target.org} asks you to enter your CV into seven text boxes. The eighth says “Attach CV.”`,
    `${target.org} 要你把简历拆开填进七个框。第八个框叫“上传简历”。`);
}

function video(s,p,f) {
  const id=p.choice;
  const strong=id==='next'?took(s,'portfolio','research') || past(s,'fund')?.choice==='help':
    id==='show'?!!s.counts.collabPapers:took(s,'portfolio','teach') || (s.counts.taSemesters||0)>1;
  const fit=id==='teach'?(f.level==='regional'?4:-1):f.level!=='regional'?2:0;
  const bonus=fit+(strong?3:0)+(s.player.skills.communication-68)*.12;
  f.videoBonus=bonus;
  f.stage='waiting';
  f.due=s.month+1;
  effects(s,{energy:-4,stress:5});
  const line={
    next:['You describe the first project you’d start with a student. Somebody, briefly, stops typing.',
      '你讲了讲以后想带第一个学生做什么。面试官停下打字，示意你接着说。'],
    show:['“Which part was yours?” This time you point to the exact line on the slide.',
      '“哪部分是你做的？”这一次，你指给他们看，幻灯片上就是这一行。'],
    teach:['You start with a mistake your students make. One of the squares unmutes. “Mine too.”',
      '你从学生常犯的一个错讲起。有个小方框开了麦。“我们班也是。”'],
  };
  narrate(s,p,...line[id]);
}

function visit(s,p,f) {
  const id=p.choice;
  const fit=id==='lunch'?((s.counts.taSemesters||0)>0 || took(s,'evaluation','hours')?4:2):
    id==='board'?(f.level==='regional'?1:4):
      past(s,'fund')?.choice==='help'?4:1;
  f.visitBonus=fit+(s.player.skills.communication-66)*.12+(took(s,'term','rehearsal')?3:0);
  f.stage='voting';
  f.due=s.month+1;
  effects(s,{energy:-9,stress:6,academicCapital:3});
  const line={
    lunch:['Over lunch you ask the students what they’d change here. On the way out you see the feedback forms. They have one for you, too.',
      '午饭时你问学生最想改系里的哪件事。出门才看见他们手里的评价表，上头印着你的名字。'],
    board:['You finish at the board. The next speaker waits while three people photograph the arrows.',
      '你讲完最后一块白板。下一位等着擦，三个人还在拍上面的箭头。'],
    tour:['The lab has four windows and no outlets. The dean asks how much it would cost to get started. You start with outlets.',
      '实验室四扇窗，没有插座。院长问你要多少启动经费。你先算了插座。'],
  };
  narrate(s,p,...line[id]);
}

function consolation(s,p,f) {
  const id=p.choice;
  f.stage='passed';
  const missing=placementGoals(s).filter(g=>!g.met).map(g=>g.id);
  s.jobs.regional={stage:'rejected',region:f.region,missing};
  if(id==='labs') return narrate(s,p,'Three labs list start dates. Two have already posted the grant number.','三家实验室写了入职时间，两家连基金编号都贴了。');
  if(id==='leave') {
    if(!f.packet.complete && !missing.includes('letters')) s.jobs.regional.missing.push('letters');
    narrate(s,p,...(f.round==='campus'?
      ['You file for reimbursement. For the first time in this search, somebody replies in six minutes.',
       '你提交了差旅报销。这轮求职以来，头一回有人六分钟就回了信。']:
      ['You remove one more city from the weather app.', '天气预报里，又删掉一座城。']));
    return;
  }
  const lab=id==='lab';
  const ally=lab && localAlly(s,f);
  if(ally) p.ref=ally.id;
  const odds=(lab?.44:.37)+(f.packet.score-50)/160+(f.referred?.13:0)+
    (lab?(took(s,'joint','paper')?.09:0):(took(s,'portfolio','teach')?.20:0));
  if(circumstance(s,lab?0xeb26d:0x9d569)>=Math.min(.91,odds)) {
    if(ally) return narrate(s,p,
      `Prof. ${lastName(ally.name)} checks. The grant’s still pending. “Try this one. They’ve got the money.”`,
      `${lastName(ally.name)} 老师帮你问了，经费还没批。又发来一条链接。“试试这家，钱到了。”`);
    narrate(s,p,...(lab?
      ['“If the grant comes through.” The next email is a link to a different opening.',
        '“等经费批下来。”下一封邮件是另一个岗位的链接。']:
      ['The courses are still on the schedule. They’ve been split among existing faculty.',
        '课表里那几门课还在，分给了系里原有的老师。']));
    return;
  }
  const offer=placement(s,lab?'postdoc':'teaching_faculty');
  s.jobs.regional=offer;
  recordLateOffer(s,offer);
  award(s,'anoffer');
  effects(s,{hope:6,confidence:4});
  if(ally) return narrate(s,p,
    `The lead from Prof. ${lastName(ally.name)} turns into a postdoc offer. You read the end date first.`,
    `顺着 ${lastName(ally.name)} 老师给的线索，拿到了博士后录用信。你先翻到合同到期那一行。`);
  narrate(s,p,...(lab?
    ['A postdoc offer arrives. Two years of funding. A new office key. A familiar end date.',
      '收到博士后录用。两年经费，一把新钥匙，和一个眼熟的截止日。']:
    ['An offer to teach, with your own course number. A student has already asked for a seat.',
      '教学岗录用信里附了门新课，课号归你。已经有学生来问能不能加课。']));
}

export function playFaculty(s,p) {
  const f=s.jobs.faculty;
  if(p.kind==='target') return onFile(s,p);
  if(p.kind==='zoom') return video(s,p,f);
  if(p.kind==='visit') return visit(s,p,f);
  if(p.kind==='shortlist') return consolation(s,p,f);
}

function miss(s,f,round) {
  f.stage='closed';
  f.round=round;
  effects(s,{hope:round==='campus'?-10:-5,stress:3});
}
export function facultyResult(s) {
  const f=s.jobs.faculty;
  if(f.stage==='sent') {
    const signed=(s.letters?.asked||[]).filter(l=>l.status==='yes');
    const complete=signed.length>=LETTERS_REQUIRED && supervisorSigned(s,signed);
    const packet=complete?closeLetters(s):packetStrength(s);
    const advisor=signed.find(l=>l.advisorId===s.advisor.id) || signed.find(l=>l.kind==='advisor');
    f.packet={ids:signed.map(l=>l.id),score:Math.round(packet.score),complete,advisorId:s.advisor.id};
    f.referred=hasReferral(s);
    if(!complete) return miss(s,f,'letters');
    f.pool=rankFile(s,f,{merit:merit(s,f,packet,advisor),letters:packet.score});
    if(f.pool.rank>f.interviews) return miss(s,f,'file');
    f.stage='zoom';
    effects(s,{hope:6});
  } else if(f.stage==='waiting') {
    f.talk=rankTalk(f,f.videoBonus);
    if(f.talk.place>f.visitors) return miss(s,f,'video');
    f.stage='campus';
    effects(s,{hope:7});
  } else if(f.stage==='voting') {
    f.vote=rankVisit(f,f.visitBonus);
    if(f.vote!==1) return miss(s,f,'campus');
    const offer=placement(s,'tenure_track');
    Object.assign(offer,{orgName:f.org,prestige:f.prestige,salary:Math.round(payFor(f.level)*offer.salary/105000000)*1000,
      referred:f.referred,advisorId:f.referred?f.packet.advisorId:null});
    f.stage='offered';
    s.jobs.regional=offer;
    recordLateOffer(s,offer);
    effects(s,{hope:15,confidence:8});
    award(s,'anoffer');
    const receipt={};
    narrate(s,receipt,`${f.org}. “We would like to offer you…” You sit down on the stairs to read the rest.`,
      `${f.org}。“我们很高兴地通知您……”你在楼梯上坐了下来，把邮件读完。`);
    s.journey.pages.at(-1).aside=receipt.note;
  }
}
