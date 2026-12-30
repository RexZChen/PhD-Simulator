import { schools } from '../data/catalog.js';
import { dreamSchool } from '../data/school-list.js';
import { effects, message, say } from './state.js';
import { random, roll, clamp } from './probability.js';
import { decision, narrate } from './terms.js';
import { unopenedDecisions } from './apply.js';

const corrected=s=>s.journey.pages.some(p=>p.kind==='correction' && p.again===!!s.flags.secondCycle);

// The letter has already been opened. Keep exactly what the player saw:
// otherwise an April result, withdrawal or new cycle rewrites March's journal.
export function recordLetters(s,p,letters) {
  const packet=new Set(letters.map(a=>a.schoolId));
  const opened=s.applications.filter(a=>a.opened && packet.has(a.schoolId));
  const dream=opened.find(a=>a.schoolId===dreamSchool(s));
  if(dream) p.dreamResult=dream.status;
  p.value=opened.length;
  p.result=p.value===1 ? opened[0].status :
    ['admitted','waitlisted','rejected'].map(status=>opened.filter(a=>a.status===status).length).join(',');

  // No visible or hidden result changes mid-packet. A second email can arrive
  // only once per cycle, and only for an offer that actually exists.
  if(unopenedDecisions(s).length || corrected(s) || s.applications.some(a=>a.status==='withdrawn')) return;
  for(const app of s.applications) {
    if(!s.offers.includes(app.schoolId) || app.funding==='fellowship') continue;
    const advisor=s.advisors.find(a=>a.id===app.poiId);
    if(!advisor) continue;
    const odds=.065+(advisor.openings===0 ? .065 : 0)+(advisor.funding<52 ? .045 : 0)+(app.fromWaitlist ? .09 : 0);
    // Local to the year and school so opening one by one, changing language
    // and holding another offer cannot reroll this school's budget.
    const index=schools.findIndex(sc=>sc.id===app.schoolId);
    const rng={rng:(s.seed^Math.imul(index+1,0x24ad2995)^(p.again?0x5ca637c7:0))>>>0};
    if(random(rng)>=odds) continue;
    app.revision=app.fromWaitlist ? 'april' : random(rng)<.38 ? 'seat' : app.funding==='RA' ? 'grant' : 'section';
    app.status='withdrawn';
    app.accepted=false;
    app.funding=null;
    s.offers=s.offers.filter(id=>id!==app.schoolId);
    break;
  }
}

export function admissionScene(s) {
  if(s.phase!=='admissions' || corrected(s) || unopenedDecisions(s).length) return;
  const app=s.applications.find(a=>a.status==='withdrawn' && ['seat','grant','section','april'].includes(a.revision));
  if(!app) return;
  const school=schools.find(sc=>sc.id===app.schoolId);
  const advisor=s.advisors.find(a=>a.id===app.poiId);
  if(!school || !advisor) return;
  const reason=app.revision;
  return decision('correction',['chair','lab','release'],{app,school,advisor,reason},reason);
}

export function playAdmission(s,p) {
  const {app,school,advisor,reason}=admissionScene(s).info;
  const {name}=school;
  p.ref=app.schoolId;
  const {teaching,communication,research}=s.player.skills;
  const fit=advisor.topic===s.player.profile.topic;
  const interview=app.interview?.delta || 0;
  const seat=reason==='seat';
  const ask=p.choice!=='release';
  const chair=p.choice==='chair';
  const support=chair?
    .40+(teaching-40)/140+(communication-50)/220:
    .13+advisor.funding/270+(research-50)/180+(fit ? .12 : 0)+interview*.7;
  const restored=ask && roll(s,clamp(support-(seat ? .14 : 0),.09,.84));
  if(restored) {
    app.status='admitted';
    app.accepted=true;
    app.funding=chair?'TA':'RA';
    s.offers.push(app.schoolId);
    p.result=app.funding;
    effects(s,{hope:3,stress:5,energy:-5});
    if(chair) narrate(s,p,
      `${name} sends a new offer. You’ll teach at 8 a.m. You save the PDF before replying.`,
      `${name} 补发了录取信。代价是早八的助教课。你先把 PDF 存了，才敢回信。`);
    else narrate(s,p,
      `${name} finds you an RA line. Your new offer comes with a reading list. You present on Friday.`,
      `${name} 腾出了一个有经费的项目。补发的助研合同附了书单。周五就得讲第一篇。`);
  } else {
    p.result=ask?'denied':'released';
    effects(s,{hope:ask?-13:-8,stress:ask?13:7,energy:ask?-5:0});
    if(reason==='april' && ask) narrate(s,p,
      `${name} can’t restore the offer. You check the timestamps again. Would clicking sooner have helped?`,
      `${name} 没能保住名额。你把两封邮件的时间又对了一遍。要是早点按下「接受」呢？`);
    else if(ask) narrate(s,p,
      `${name} can’t restore the offer. The housing office still thinks you’re coming.`,
      `${name} 没能恢复录取。住宿办倒是还在问你要单间还是双人间。`);
    else narrate(s,p,
      `You close the file at ${name}. The portal asks whether you would recommend the experience.`,
      `你关掉了 ${name} 的申请页面。弹窗问你愿不愿意把这次体验推荐给朋友。`);
  }
  // The original letter in the inbox remains intact, including its funding.
  // Leave the correction alongside it for players returning to the desktop.
  const subject={pair:['Regarding your offer','关于你的录取通知']};
  const replies={
    TA:['We have secured a teaching assistantship for your first year. Please see the revised letter attached.','学院已为你落实第一年的助教岗。更新的录取信见附件。'],
    RA:['Your supervisor has confirmed a research assistantship. Please disregard our previous message.','导师已确认可以提供助研岗。请忽略上一封邮件。'],
    denied:['We regret that we cannot reinstate the funded place. This decision is final.','很遗憾，我们无法恢复原先提供资助的名额。此为最终决定。'],
    released:['We confirm the closure of your file. We wish you every success.','确认你的申请档案已关闭。祝一切顺利。'],
  };
  const body={pair:replies[p.result]};
  message(s,name,say(s,'',subject),say(s,'',body));
  Object.assign(s.inbox[0],{read:true,i18nSubject:subject,i18nBody:body});
}
