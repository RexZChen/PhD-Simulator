import { researchNote } from './future-work.js';
import { workStep } from '../engine/quick-actions.js';
import { objectiveRun } from '../data/objectives.js';
import { currentObjective } from './defense.js';
import { openQuestion, talks } from '../data/defense-talk.js';
import { requirement, transcript } from '../data/degree.js';
import { sealedPaper } from '../data/story.js';
import { lastPage } from '../data/journey.js';
import { manuscripts, manuscriptNo, folio, underway, waiting } from '../data/manuscripts.js';
import { shortLabel } from '../data/calendar.js';
import { finalBell, longRun, totalMonths } from '../data/horizon.js';
import { applicationProgress } from './application-progress.js';
import { applicationChecklist, delegateButton } from './application-pass.js';
import { paperTitle, tr } from './reader-text.js';
import { esc } from './helpers.js';
import { studentMood } from './student-mood.js';
import { gpaEstimate } from './course-load.js';

const marks=(n,max,active=false)=>Array.from({length:max},(_,i)=>
  `<i class="${i+1===n && active?'active':i<n?'full':''}"></i>`).join('');

export function applicantTrack(s,scene) {
  if(objectiveRun(s) && s.phase==='prep' && scene.kind!=='gift') return applicationChecklist(s,scene);
  if(scene.info?.app?.interview?.story && ['interviewPrep','interview'].includes(scene.kind)) {
    const calls=s.applications.filter(a=>a.interview);
    const index=calls.filter(a=>a.interview.done).length+1;
    const count=calls.length>1?index+'/'+calls.length:index;
    const stage=scene.info.q.round===2?tr('Round 2','复试'):tr('Round 1','初面');
    return `<div class="j-hud j-application j-call-progress">
      <span>${tr('School '+count,'第 '+count+' 所')} · <b>${stage}</b></span>
      ${delegateButton(s,scene,true)}
    </div>`;
  }
  const x=applicationProgress(s,scene);
  if(!x) return '';
  const count=x.current+' / '+x.total;
  return `<div class="j-hud j-application" data-step="${x.current}">
    <div><b>${esc(x.stage)}</b><span>${count}</span><span class="j-track" aria-hidden="true">${marks(x.current,x.total,true)}</span></div>
    <div>${esc(x.goal)}</div>
    ${delegateButton(s,scene)}
  </div>`;
}

const moodNames={
  happy:['Delighted','开心'],sick:['Unwell','不舒服'],tired:['Exhausted','困得睁不开眼'],
  anxious:['On edge','紧绷'],steady:['Getting by','日常'],relaxed:['Relieved','松了一口气'],
  low:['Deflated','有点丧'],waiting:['Holding my breath','屏住呼吸'],
};
const gateName=kind=>({
  prelim:tr('Prelim','预考'),proposal:tr('Qual','资格考'),defense:tr('Defense','答辩'),
  condition:tr('Probation','补条件'),deposit:tr('Deposit','提交终稿'),
})[kind];

const remaining=n=>n<=0?tr('this month','本月'):tr(`${n} mo left`,`还剩 ${n} 个月`);
const folder=(s,p)=>tr('Paper ','稿件 ')+folio(manuscriptNo(s,p));
export function manuscriptStatus(s,p) {
  const files=p.submissionHistory||[];
  const round=files.length;
  const venue=files.at(-1)?.venue;
  switch(p.status) {
    case 'Accepted': return tr('Accepted','录用')+(venue?' · '+venue:'');
    case 'Abandoned': return tr('Shelved','封存');
    case 'Rejected': return tr(`Rejected · round ${round}`,`第 ${round} 投被拒`);
    case 'Ready': return tr('Ready to submit','等投稿窗口');
    case 'Advisor Review': return tr(`Draft ${p.draftsSent||p.reviewCycle} with advisor`,`第 ${p.draftsSent||p.reviewCycle} 稿在导师手里`);
    case 'Rebuttal': return tr('Reply to reviewers','回复评审');
    case 'Submitted': return p.timeline?.decision!=null?tr('Expected · ','预计 · ')+shortLabel(p.timeline.decision,s):tr('Under review','在审');
  }
  if(p.progress<40 && p.kind!=='thesis') return tr(`Experiments ${Math.floor(p.progress)}/40`,`做实验 ${Math.floor(p.progress)}/40`);
  const draft=Math.floor(p.draft);
  const target=p.kind==='thesis'?90:60;
  if(draft>=target) return tr('Send draft to advisor','交导师审阅');
  return round?tr(`Revise · ${draft}/${target}`,`返修 ${draft}/${target}`):
    tr(`Draft · ${draft}/${target}`,`写初稿 ${draft}/${target}`);
}

function research(s,g) {
  const thesis=s.projects.find(p=>p.kind==='thesis');
  if(g.kind==='defense' && g.have>=g.need) {
    if(s.milestones.defenseMonth!=null) return tr('Rehearse for the defense','排练答辩报告');
    if(thesis?.status==='Ready') return tr('Get the defense date in writing','确认答辩日期，留下书面记录');
    if(thesis) return tr('Dissertation · ','毕业论文 · ')+manuscriptStatus(s,thesis);
    return tr('Prepare the dissertation','整理材料，准备写毕业论文');
  }
  const work=manuscripts(s).filter(underway);
  const p=work.find(x=>x.status==='Rebuttal' || x.status==='Rejected') ||
    work.find(x=>x.id===s.activeProjectId) || work.find(x=>!waiting(x)) || work[0];
  if(p) return folder(s,p)+' · '+manuscriptStatus(s,p);
  return tr('Start the next study','准备下一个课题');
}

function task(s,scene,g) {
  const {kind,key,info:b}=scene||{};
  switch(kind) {
    case 'defenseTalk': return key==='deal'?tr('Agree on a paper count','和导师定下毕业需要几篇论文'):tr('Ask about graduation','跟导师谈毕业条件');
    case 'labLoop': return tr(`Paper ${folio(b.no)} · Choose a plan`,`稿件 ${folio(b.no)} · 选一个做法`);
    case 'proof': return folder(s,b)+tr(' · Final edits',' · 改完这版就交');
    case 'review': return folder(s,b)+tr(' · Reply to reviews',' · 回复评审');
    case 'revise': return folder(s,b)+tr(` · Revise for round ${b.submissionHistory.length+1}`,` · 准备第 ${b.submissionHistory.length+1} 投`);
    case 'submit': return folder(s,b)+tr(' · Pick a venue',' · 选投稿去处');
    case 'deadline': return tr('Resolve the deadline clash','解决截稿日冲突');
    case 'circle': return tr('A message from '+b.who.name,b.who.name+' 发来一条消息');
    case 'payday': return tr('Decide what you can afford','算算钱够不够');
    case 'audit': return tr('Choose a plan before the cutoff','赶在截止前补材料或申请延期');
    case 'hearing': return b.canContinue?tr('Review your options before signing','先看还能不能申请复议'):tr('Choose what to take with you','决定离开时带走什么');
    case 'interval': return tr('Make a plan for the time you saved','决定这次要不要改日程');
    case 'negotiate': return tr('Reply to your advisor','回复导师的请求');
    case 'pushback': return tr('Answer the follow-up','回应导师的追问');
    case 'exam': return tr('Take the ','参加')+gateName(key);
    case 'petition': return tr('Short by ','还差 ')+(b.need-b.have)+(b.metric==='course'?tr(' credits',' 点课程进度'):tr(' first-author paper(s)',' 篇主导论文'));
    case 'corridor': return tr('Wait outside Room 214','在 214 室外等结果');
    case 'fileCheck': return tr('Complete the prelim file','补齐预考材料');
    case 'committee': return tr('Choose the final committee member','定下最后一位委员');
    case 'evaluation': return tr('Submit TA grades','处理学生的评教意见');
    case 'signature': case 'retention': return tr('Secure a defense date','争取一个确定的答辩日期');
    case 'crisis': case 'illness': case 'sickDay': return tr('Make time to recover','决定要不要请病假');
    case 'direction': return tr('Choose a career path or keep it open','选个去向，也可以再等等');
    case 'zoom': return tr('Faculty video interview','准备教职初面');
    case 'visit': return tr('Campus interview','准备到校面试');
    case 'deposit': return tr('Upload the final copy','上传最终版');
  }
  if(g.kind==='prelim') {
    if(g.have<g.need) return tr(`Classes ${g.have}/${g.need} · auto`,`课程 ${g.have}/${g.need} · 自动修读`);
    const f=transcript(s);
    if(f.teaching) return tr('TA grades still due','还有助教成绩没交');
    if(!g.advisorMet || !f.example) return research(s,g);
    return tr('Work sample ready · practice the Q&A','代表作备好了，准备预考问答');
  }
  if(g.kind==='deposit') return tr(`Revisions ${g.have}/${g.need}`,`毕业论文修改 ${g.have}/${g.need}`);
  if(g.kind==='proposal' && g.have>=g.need) return tr('Defend your plan for the next study','准备开题，讲清下一步做什么');
  return research(s,g);
}

function firstSubmission(s,scene) {
  if(scene?.kind==='submit') return tr('Pick a venue','选个会议或期刊，投出第一篇');
  if(scene?.kind==='course') return tr('Choose your courses','先把 GPA 稳住');
  const work=manuscripts(s).filter(underway);
  const p=work.find(x=>x.id===s.activeProjectId)||work[0];
  if(!p) return tr('Start your first study','从第一组实验开始');
  if(p.status==='Ready') return tr('Ready to submit','第一篇可以投了');
  if(p.status==='Advisor Review') return tr('Draft with PI','初稿在导师手里');
  if(p.progress<40) return tr('Running experiments','先跑完这组实验');
  if(p.draft>=60) return tr('Send draft to PI','把初稿交给导师');
  return tr('Writing the first draft','正在写第一版');
}

function stageProgress(s,scene) {
  // Hide even the current count while there is an unopened envelope.
  if(sealedPaper(s)) {
    const letters=s.story.mail.letters,letter=letters[0];
    const p=s.projects.find(p=>p.id===letter.id);
    return {kind:'sealed',name:tr('Decision letters','决定信到了'),hidden:true,
      task:letters.length>1?tr(`${letters.length} unopened letters`,`有 ${letters.length} 封信没拆`):
        folder(s,p)+tr(` · Try ${letter.attempt}`,` · 第 ${letter.attempt} 投`),
      count:tr('Sealed','待拆'),detail:tr('Read the decision to update progress','拆信后更新进度')};
  }
  const g=currentObjective(s);
  if(!g) return {kind:'complete',name:tr('Defense passed','答辩通过'),task:tr('Check your file','看看档案'),
    count:'✓',detail:tr('Defense passed','答辩通过')};
  // An unbooked defense or qual has no exam date. In the last term the
  // remaining time refers to enrollment, including the current month.
  const expiring=longRun(s) && g.date==null && s.month>=finalBell(s);
  const months=totalMonths(s)-s.month;
  const due=g.date!=null?' · '+remaining(g.date-s.month):'';
  const urgent=expiring || (g.date!=null && g.date-s.month<4 && !(g.eligible??(g.have>=g.need)));
  const result=(name,task,label)=>({...g,task,urgent,count:label+' '+Math.min(g.need,g.have)+'/'+g.need,
    name:expiring?tr(`Enrollment · ${months} mo left`,`${gateName(g.kind)} · 学籍余 ${months} 个月`):name});
  if(g.kind==='prelim') {
    const task=scene?.kind==='classwork'?tr('Protect your GPA','课业撞期，保住 GPA'):
      g.status==='missing'?firstSubmission(s,scene):
      g.gpa<3.5?g.caption+tr(' · Raise GPA',' · 先补 GPA'):
      g.status==='rejected'?tr('Rejected · Review together','拒稿也算，聊聊怎么改'):
      g.status==='accepted'?tr('Accepted · Rehearse','已录用，练问答'):
      tr('In review · Prep for Q&A','在审，准备被追问');
    return result(gateName('prelim')+due,task,tr('Sent','投稿'));
  }
  if(g.kind==='proposal') {
    const left=g.need-g.have;
    const task=g.condition?tr('Get one acceptance','先中一篇，补齐条件'):
      g.booked?tr('Rehearse your proposal','练习讲开题计划'):
      scene?.kind==='proposalTalk' && scene.key==='plan'?tr('Agree on a plan','敲定开题计划'):
      g.eligible?tr('Ask for a date','找导师约资格考'):
      scene?.kind==='review'?tr('Reply to the reviewers','给审稿人回信'):
      scene?.kind==='revise'?tr('Revise and resubmit','改稿，争取下一投'):
      tr(`${left} more to book the qual`,`再中 ${left} 篇就能约考`);
    return result(gateName(g.condition?'condition':'proposal')+due,task,tr('1st author','一作录用'));
  }
  if(g.kind==='deposit') return result(gateName('deposit')+due,
    g.have>=g.need?tr('Upload the final copy','上传最终版'):tr('Finish revisions','按意见改稿'),tr('Edits','修改'));
  const ready=g.have>=g.need;
  const approved=s.projects.some(p=>p.kind==='thesis' && p.status==='Ready');
  const phase=!g.agreed?tr('Terms pending','标准待谈'):!ready?tr('Agreed','已谈妥'):
    approved?tr('Set a date','等签字定日期'):tr('Thesis','准备毕业论文');
  const label=gateName('defense')+(due||' · '+phase);
  if(g.appendixDue) return result(label,tr('Finish the appendix','补完附录，缺的工作按章节算'),tr('New work','开题后'));
  if(g.bound) return result(label,research(s,g),g.chapters?
    tr(`Includes ${g.chapters} ch.`,`含 ${g.chapters} 章`):tr('New work','开题后'));
  const papers=tr(`${g.accepted} accepted · ${g.review} pending`,`录用 ${g.accepted} · 在审 ${g.review}`);
  const credited=tr(`${g.accepted} accepted + ${g.credited} pending`,`录用 ${g.accepted} + 在审抵 ${g.credited}`);
  const task=!g.agreed?papers:g.credited?credited:ready?research(s,g):
    g.accepted<g.minAccepted?tr(`Need ${g.minAccepted-g.accepted} more accepted`,`还得录用 ${g.minAccepted-g.accepted} 篇`):
      tr(`Submit ${g.need-g.have} more`,`再投 ${g.need-g.have} 篇，在审也算`);
  return result(label,task,tr('New work','开题后'));
}

function stageVitals(s,g) {
  const count=esc(g.count);
  if(g.kind==='prelim') {
    const estimate=gpaEstimate(s);
    const tone=g.gpa>=3.5?'done':estimate?'':'low';
    return `<b class="${g.submitted?'done':''}">${count}</b>
      <button type="button" class="j-stat-gpa" data-action="journey-stat" data-id="gpa" data-stat="gpa"
        aria-expanded="false" title="${tr('See actions for your GPA','查看提升 GPA 的办法')}"><b class="${tone}">${estimate?.label||'GPA'} ${g.gpa.toFixed(2)} ${g.gpa>=3.5?'≥':'&lt;'} 3.5</b></button>`;
  }
  if(!g.need) return '<b>'+count+'</b>';
  const slots=Math.min(g.need,5);
  const filled=g.kind==='deposit'?Math.floor(slots*g.have/g.need):g.have;
  const track=Array.from({length:slots},(_,i)=>
    `<i class="${i>=filled?'':g.chapters && i>=filled-g.chapters?'full chapter':g.credited && i>=g.accepted?'full credit':'full'}"></i>`).join('');
  return `<b class="${g.have>=g.need?'done':''}">${count}</b><span class="j-track" aria-hidden="true">${track}</span>`;
}

export function progressOf(s,scene) {
  if(objectiveRun(s)) return stageProgress(s,scene);
  const end=requirement(s,'defense');
  const need=openQuestion(s)?null:end.need;
  if(sealedPaper(s)) {
    const letters=s.story.mail.letters,letter=letters[0];
    const p=s.projects.find(p=>p.id===letter.id);
    const task=letters.length>1?tr(`${letters.length} decisions waiting`,`有 ${letters.length} 封信没拆`):
      folder(s,p)+tr(` · Submission ${letter.attempt}`,` · 第 ${letter.attempt} 投`);
    return {name:tr('Open the decision','拆开决定信'),task,
      have:lastPage(s)?.papers,need,hidden:true};
  }
  const g=scene?.kind==='audit' || scene?.kind==='hearing'?scene.info.g:requirement(s);
  const open=g.kind==='defense' && s.milestones.defenseMonth==null;
  const stage=(g.kind==='proposal' || g.kind==='condition') && g.have<g.need?` ${g.have}/${g.need}`:'';
  const name=open?(longRun(s)?tr('Enrollment','学籍'):tr('Funding','资助期'))+' · '+remaining(totalMonths(s)-s.month):
    gateName(g.kind)+stage+' · '+remaining(g.date-s.month);
  return {name,task:task(s,scene,g),have:end.have,need,urgent:(g.kind!=='defense' || need!=null) && g.date-s.month<4 && g.have<g.need};
}

function legacyVitals(s,g) {
  const pending=g.need==null;
  const count=g.have==null?'':pending?tr(`Papers ${g.have} / ?`,`主导 ${g.have} / ? 篇`):tr(`Papers ${g.have}/${g.need}`,`主导 ${g.have}/${g.need} 篇`);
  const n=pending?talks(s).length:0;
  const hint=pending?(n?tr(`Talk ${n} · open`,`已谈 ${n} 轮`):tr('Ask my PI','等导师确认毕业条件')):'';
  const detail=pending?tr('Still negotiating the paper count','答辩篇数尚未谈定'):tr('First-author acceptances for defense','答辩所需的主导论文录用数');
  return `<span class="j-vitals" title="${detail}">${count?`<b aria-label="${detail} · ${count}">${count}</b>${pending?'<small class="j-undecided">'+hint+'</small>':'<span class="j-track" aria-hidden="true">'+marks(g.have,g.need)+'</span>'}`:''}</span>`;
}

export function goalTrack(s,scene) {
  const g=progressOf(s,scene),mood=studentMood(s);
  const label=tr(...moodNames[mood]);
  const stage=objectiveRun(s);
  const evidence=stage?`<span class="j-vitals" title="${esc(g.detail)}">${stageVitals(s,g)}</span>`:legacyVitals(s,g);
  return `<span class="j-goal${g.urgent?' j-urgent':''}"${stage?` data-objective="${g.kind}"`:''}>
    <canvas width="40" height="40" data-mood="${mood}" role="img" aria-label="${label}" title="${label}"></canvas>
    <button type="button" class="j-show-goal j-mission" data-action="journey-file" aria-haspopup="dialog">
      <strong>${esc(g.name)}</strong><span>${esc(g.task)}</span>
    </button>
    ${evidence}
    <span class="j-more-file" aria-hidden="true">›</span>
  </span>`;
}

// Link only the work the player can actually advance. Past publications
// and other people's manuscripts are records, never instant rewards.
export function statLink(value,stat,origin) {
  if(!stat || value==='') return '<b>'+esc(value)+'</b>';
  return `<button type="button" class="j-stat-ref" data-action="journey-stat" data-id="${stat}" data-stat="${stat}"
    data-stat-origin="${origin}" aria-expanded="false" title="${tr('See actions','看看能做什么')}">${esc(value)}</button>`;
}

export function researchRecord(s) {
  const work=manuscripts(s);
  if(!work.length) return '';
  return `<details class="j-files" data-disclosure="reader-manuscripts"><summary>${tr('My manuscripts','我的稿件')} · ${work.length}</summary>${work.map(p=>{
    const rounds=(p.submissionHistory||[]).map((a,i)=>`<li><b>${i+1}</b> ${esc(a.venue)} · ${esc(shortLabel(a.month,s))} · ${esc(a.outcome==='Under review'?tr('In review','在审'):
      a.outcome?.endsWith('Reject')?tr('Rejected','被拒'):tr('Accepted','录用'))}</li>`);
    const key=p.id===s.activeProjectId?workStep(s):undefined;
    return `<section>${statLink(folder(s,p)+' · '+manuscriptStatus(s,p),key,'manuscript')}
      <p>${esc(paperTitle(p.title))}</p><small>${esc(shortLabel(p.startedMonth??0,s))} · ${esc((p.collaborators||[]).join(', '))}</small>
      ${researchNote(s,p)}${rounds.length?`<ul>${rounds.join('')}</ul>`:''}</section>`;
  }).join('')}</details>`;
}
