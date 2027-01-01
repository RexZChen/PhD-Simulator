import { temperament, temperTypes } from '../data/temperament.js';
import { sealedPaper } from '../data/story.js';
import { plans } from '../data/agenda.js';
import { courseworkTarget } from '../data/objectives.js';
import { tr } from './reader-text.js';
import { esc } from './helpers.js';

// Match a visible fact, never a roll, future outcome or hidden PI trait.
// A cue is a reminder, not extra points. Actual bonuses stay on their own labels.
export function choiceCue(s,scene) {
  const {kind,options}=scene;
  if(!s.journey?.active || options.length<2 || sealedPaper(s) ||
     ['interview','exam','temper','motivation','proposal','paper'].includes(kind)) return;
  const {skills,stats,profile}=s.player;
  const pages=s.journey.pages;
  const did=(k,id)=>pages.some(p=>p.kind===k && p.choice===id);
  const recent=k=>pages.findLast(p=>p.kind===k);
  const fit=temperament(s);
  const type=Object.keys(temperTypes).find(k=>fit===temperTypes[k]);
  let found;
  const mark=(id,reason,en,zh)=>{
    if(!found && id && options.some(o=>o.id===id)) found={id,reason,text:tr(en,zh)};
  };
  const path=(id,en,zh)=>mark(id,'past',en,zh);
  const now=(id,en,zh)=>mark(id,'now',en,zh);
  const skill=(id,en,zh)=>mark(id,'skill',en,zh);

  switch(kind) {
    case 'cv':
      if(profile.background==='theory') skill('proof','Theory background','理论出身');
      if(skills.coding>=60) skill('portfolio','Coding is your thing','拿手的是写代码');
      break;
    case 'statement':
      if(profile.style==='collaborative') skill('friend','You like a second reader','你习惯找人一起改');
      if(profile.experience==='extensive') skill('specific','Prior research','做过研究');
      break;
    case 'route':
      if(did('statement','specific')) path('topic','Matches your SOP','呼应文书里的研究方向');
      break;
    case 'interviewPrep':
      if(did('cv','proof')) path('chalk','The proof on your CV','简历上有你的证明');
      if(did('cv','portfolio')) path('slides','Your CV has a demo','简历里有演示链接');
      break;
    case 'course':
      if(s.program && s.coursework<courseworkTarget(s)) now('class','Credits still short','学分还没修够');
      if(did('statement','friend')) path('pair','You asked for edits, too','你也找人改过文书');
      break;
    case 'classwork': {
      const {costs,ready,due}=scene.info;
      const below=options.filter(o=>costs[o.id]?.grade<3.5);
      if(below.length===1) now(below[0].id,'Below the prelim GPA cutoff','会低于预考 GPA 线');
      if(scene.key==='springLab' && due) path('rebuild','You owe last term’s project','上学期申请了缓交');
      if(scene.key==='springLab' && did('course','pair')) path('exchange','You already have a partner','上学期组过队');
      if(scene.key==='secondFall' && ready) {
        const last=recent('classwork')?.month??-1;
        if(s.journey.phone?.actions?.some(a=>a.id==='pastExam' && a.month>last))
          path('study','A classmate sent a practice exam','同学发过往年考题');
        if(did('classwork','exchange')) path('study','You traded notes','之前互换过笔记');
        if(did('course','office')) path('appeal','You took the small seminar','选过小班研讨课');
      }
      break;
    }
    case 'patentDisclosure':
      if(profile.ambition==='industry') path('file','Useful for industry interviews','企业面试时可以聊');
      if(scene.info.startup) now('read','There’s a startup option','还可以谈创业');
      break;
    case 'patentExplain':
      if(skills.communication>=65) skill('plain','You explain things well','擅长讲解');
      if(did('cv','proof')) path('precise','Your CV led with a proof','简历主打理论证明');
      break;
    case 'patentUse':
      if(s.counts?.internships) path('use','You’ve done an internship','做过企业实习');
      if(did('patentExplain','defer')) path('ask','They wrote the first draft','初稿是律师写的');
      break;
    case 'patentClaims':
      if(did('patentUse','ask')) path('push','You asked for examples','上回问过获批先例');
      if(s.relationship?.trust>=70) now('advisor','Your PI trusts you','导师信任你');
      break;
    case 'patentAction':
      if(did('patentClaims','push')) path('fight','You helped write those claims','这些条款你参与改过');
      if(s.player.hidden?.stress>=75) now('lawyer','You’re under a lot of stress','现在压力很大');
      break;
    case 'labLoop':
      if(stats.energy<26 || stats.health<38) now('rush','Already running on fumes','身体已经在抗议了');
      if(recent('labLoop')?.choice==='pair') path('pair','You teamed up last time','上次也找人搭档');
      if(profile.style==='collaborative') skill('pair','You like working in pairs','习惯跟人搭档');
      if(recent('labLoop')?.choice==='rush') path('check','Last run was rushed','上次赶工了');
      break;
    case 'term':
      if(stats.health<45) now('sprint','Low health','身体还没缓过来');
      if((s.counts?.taSemesters||0)>0) path('mentor','You’ve been a TA','带过课');
      break;
    case 'meeting':
      if(plans(s).some(p=>!p.result && p.id==='practice')) now('go','PI update on your calendar','日历里排了进度汇报');
      if(stats.energy<35) now('late','Low energy','精力告急');
      break;
    case 'request': case 'negotiate':
      if(recent(kind)?.choice==='do') path('push','You took the last one','上次已经接了活');
      if(stats.energy<35) now('no','Low energy','精力告急');
      break;
    case 'proof': {
      const code={notebook:'fresh',figure:'script',revision:'recipe',outlier:'trace'};
      const prose={abstract:'trim',cuts:'intro',overlap:'scope',coauthor:'quantify',coldRead:'headline'};
      if(scene.key==='assumption' && skills.math>=62) skill('expand','Strong math background','数学是强项');
      if(skills.coding>=62) skill(code[scene.key],'Comfortable with code','擅长写代码');
      if(skills.writing>=62) skill(prose[scene.key],'Strong writing','写作拿手');
      if(stats.energy<20) {
        const low={abstract:'trim',figure:'axes',cuts:'intro',revision:'own',assumption:'restrict',
          notebook:'document',outlier:'median',coauthor:'quantify',overlap:'scope',coldRead:'headline'};
        now(low[scene.key],'Saves energy','能省点精力');
      }
      break;
    }
    case 'boarding':
      if(recent('boarding')?.choice==='video') path('video','You presented online last time','上次远程参会');
      if(did('returning','remote') || did('returning','leave')) path('video','You had trouble getting back','上次返校不顺利');
      break;
    case 'review':
      if(s.journey.boosts?.some(a=>a.id==='baseline' && a.month===s.month)) path('experiments','You ran a baseline','这月跑过对照实验');
      if(skills.writing>=70) skill('careful','Strong writing','写作拿手');
      if(stats.energy<25) now('weakest','Low energy','精力不多了');
      break;
    case 'revise':
      if(recent('review')?.choice==='experiments' && recent('review')?.ref===recent('paper')?.ref && recent('paper')?.ref)
        path('revise','You added an experiment','回复时补过实验');
      if(skills.writing>=65) skill('reframe','Strong writing','擅长改稿');
      break;
    case 'nextPaper':
      if(stats.health<45 || stats.energy<20) now('rest','You’re exhausted','你已经很累了');
      if(did('labLoop','instinct')) path('own','You trusted your gut before','上次也按自己的想法做了');
      break;
    case 'trip':
      if(skills.networking>55) skill('meet','Good at working a room','擅长跟陌生人聊天');
      if(did('course','office')) path('learn','You liked the seminar route','选过研讨课');
      break;
    case 'joint':
      if(did('direction','industry')) path('intro','You picked industry','之前想去业界');
      if(did('trip','meet')) path('paper','You made time to network','开会时特意去认识同行');
      break;
    case 'minutes':
      if(s.relationship?.conflict>=25) now('mail','You’ve had disagreements','和导师有过分歧');
      break;
    case 'signature':
      if(did('minutes','copy')) path('record','You involved the chair','之前找过主席改记录');
      break;
    case 'direction':
      if(profile.ambition==='academic') path('academic','Your original plan','入学时就想留高校');
      if(profile.ambition==='industry') path('industry','Your original plan','入学时就想去业界');
      break;
    case 'portfolio':
      if(did('evaluation','hours') || did('evaluation','rubric')) path('teach','You worked on teaching','认真处理过评教');
      if(did('direction','academic')) path('research','Your academic track','你选过学术路线');
      break;
    case 'package':
      if(did('portfolio','peer')) path('external','You sought outside feedback','之前请组外的人看过');
      break;
    case 'pdProject':
      if(did('proposalTalk','field')) path('demo','You built a prototype','开题做过原型');
      if(did('portfolio','teach')) path('team','You prepared a teaching portfolio','准备过教学材料');
      break;
    case 'pdSign':
      if(scene.info.patent===2) path(scene.info.firm,'Granted patent','手里有授权专利');
      if(scene.info.published) path(scene.info.school,'New papers from the postdoc','博后有新论文');
      if(did('pdProject','demo')) path(scene.info.firm,'You have a working demo','带了原型去面试');
      break;
    case 'labList':
      if(did('fund','help') || s.funding?.helped) path('pd-research','You’ve written a grant','参与过基金撰写');
      if(s.counts?.taSemesters) path('pd-regional','You’ve taught before','有带课经验');
      if(s.counts?.accepted>=4) path('pd-frontier','Strong publication record','论文积累够厚');
      break;
    case 'labCall': case 'companyCall':
      for(const a of scene.info.lead.answers) if(a.cue) path(a.id,...a.cue);
      break;
    case 'zoom':
      if(did('portfolio','teach')) path('teach','In your teaching portfolio','你准备过教学材料');
      if(did('joint','paper')) path('show','You coauthored the paper','你参与了那篇合作论文');
      break;
    case 'interval':
      if(stats.energy<25) now('rest','Low energy','精力告急');
      if(did('trip','meet') && skills.networking>55) skill('network','Conference regular','开会攒下的社交经验');
      break;
    case 'event': {
      if(scene.key==='conflict' && did('event','mediate'))
        path('pact','You’ve tried mediation','上回请主任调解过');
      // Only flag an actual resource cost. Never infer what will succeed.
      const cost=o=>o.detail?.effects||o.effects||{};
      for(const o of options) {
        const {money,energy}=cost(o);
        if(money<0 && stats.money+money<0) now(o.id,'More than your balance','余额不够支付');
        else if(energy<0 && stats.energy+energy<10) now(o.id,'Nearly out of energy','做完快没精力了');
      }
      break;
    }
  }
  if(!found && type) {
    const pick={
      cv:{build:'portfolio',question:'proof',teach:'record'},
      statement:{mix:'friend',question:'specific'},
      interviewPrep:{question:'read',teach:'chalk',build:'slides'},
      course:{mix:'pair',question:'class',teach:'office'},
      labLoop:{mix:'pair',question:'check'},
      fund:{teach:'help',build:'paper'},
      review:{question:'experiments',teach:'careful',build:'experiments'},
      revise:{build:'revise',teach:'reframe'},
      committee:{question:'reader'},trip:{mix:'meet',teach:'enter',question:'learn'},
      nextPaper:{build:'replicate',question:'own'},interval:{mix:'network',question:'research'},
      portfolio:{teach:'teach',mix:'peer'},zoom:{teach:'teach'},
    }[kind]?.[type];
    const why={
      question:['You check the details','习惯刨根问底'],build:['You learn by building','习惯先动手试试'],
      mix:['You connect people','喜欢牵线搭桥'],teach:['You like explaining','喜欢给人讲明白'],
    }[type];
    if(pick && !options.some(o=>o.id==='instinct')) mark(pick,'fit',...why);
  }
  // With the same menu twice in a row the old reminder gets out of the way.
  if(found && pages.at(-1)?.kind===kind && pages.at(-1)?.choice===found.id) return;
  return found;
}

export const cueLabel=(cue,id)=>cue?.id===id?
  '<span class="j-reason" data-why="'+cue.reason+'"><i aria-hidden="true">'+
    ({past:'↩',fit:'✦',now:'◷',skill:'◆'})[cue.reason]+'</i> '+esc(cue.text)+'</span>':'';
