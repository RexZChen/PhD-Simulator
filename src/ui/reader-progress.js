import { openQuestion, talks } from '../data/defense-talk.js';
import { requirement, transcript } from '../data/degree.js';
import { sealedPaper } from '../data/story.js';
import { lastPage } from '../data/journey.js';
import { manuscripts, manuscriptNo, folio, underway, waiting } from '../data/manuscripts.js';
import { shortLabel } from '../data/calendar.js';
import { applicationProgress } from './application-progress.js';
import { delegateButton } from './application-pass.js';
import { paperTitle, tr } from './reader-text.js';
import { esc } from './helpers.js';
import { studentMood } from './student-mood.js';

const marks=(n,max,active=false)=>Array.from({length:max},(_,i)=>
  `<i class="${i+1===n && active?'active':i<n?'full':''}"></i>`).join('');

export function applicantTrack(s,scene) {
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
    case 'Rejected': return tr(`Rejected · try ${round}`,`第 ${round} 投被拒`);
    case 'Ready': return tr('Ready to submit','等投稿窗口');
    case 'Advisor Review': return tr(`Draft ${p.draftsSent||p.reviewCycle} with advisor`,`第 ${p.draftsSent||p.reviewCycle} 稿在导师手里`);
    case 'Rebuttal': return tr('Reply to reviewers','回复评审');
    case 'Submitted': return p.timeline?.decision!=null?tr('Expected · ','预计 · ')+shortLabel(p.timeline.decision,s):tr('In review','在审');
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
    case 'defenseTalk': return key==='deal'?tr('Agree on a number','谈定答辩篇数'):tr('Ask about graduation','跟导师谈毕业条件');
    case 'labLoop': return tr(`Paper ${folio(b.no)} · Choose a plan`,`稿件 ${folio(b.no)} · 选一个做法`);
    case 'review': return folder(s,b)+tr(' · Reply to reviews',' · 回复评审');
    case 'revise': return folder(s,b)+tr(` · Revise for try ${b.submissionHistory.length+1}`,` · 准备第 ${b.submissionHistory.length+1} 投`);
    case 'submit': return folder(s,b)+tr(' · Pick a venue',' · 选投稿去处');
    case 'deadline': return tr('Resolve the deadline clash','解决截稿日冲突');
    case 'circle': return tr('A message from '+b.who.name,b.who.name+' 发来一条消息');
    case 'payday': return tr('Decide what you can afford','算清这笔账');
    case 'audit': return tr('Choose a plan before the cutoff','截止之前，留一条后路');
    case 'hearing': return b.canContinue?tr('Review your options before signing','签字之前，看看复议机会'):tr('Decide what to take with you','决定离开时带走什么');
    case 'interval': return tr('Choose what gets your time','决定把时间留给谁');
    case 'negotiate': return tr('Reply to your advisor','回复导师的请求');
    case 'pushback': return tr('Answer the follow-up','回应导师的追问');
    case 'exam': return tr('Take the ','参加')+gateName(key);
    case 'petition': return tr('Short by ','还差 ')+(b.need-b.have)+(b.metric==='course'?tr(' credits',' 点课程进度'):tr(' lead paper(s)',' 篇主导论文'));
    case 'corridor': return tr('Wait outside Room 214','在 214 室外等结果');
    case 'fileCheck': return tr('Complete the prelim file','补齐预考材料');
    case 'committee': return tr('Choose the final committee member','定下最后一位委员');
    case 'evaluation': return tr('File your teaching grades','处理助教评分');
    case 'signature': case 'retention': return tr('Secure a defense date','争取一个确定的答辩日期');
    case 'crisis': case 'illness': case 'sickDay': return tr('Make room for recovery','给身体留点时间');
    case 'direction': return tr('Choose a path or leave it open','选个去向，也可以再等等');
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

export function progressOf(s,scene) {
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
  const name=open?tr(`Funding · ${remaining(72-s.month)}`,`资助期 · ${remaining(72-s.month)}`):
    gateName(g.kind)+stage+' · '+remaining(g.date-s.month);
  return {name,task:task(s,scene,g),have:end.have,need,urgent:(g.kind!=='defense' || need!=null) && g.date-s.month<4 && g.have<g.need};
}

export function goalTrack(s,scene) {
  const g=progressOf(s,scene),mood=studentMood(s);
  const label=tr(...moodNames[mood]);
  const pending=g.need==null;
  const count=g.have==null?'':pending?tr(`Papers ${g.have} / ?`,`主导 ${g.have} / ? 篇`):tr(`Papers ${g.have}/${g.need}`,`主导 ${g.have}/${g.need} 篇`);
  const n=pending?talks(s).length:0;
  const hint=pending?(n?tr(`Talk ${n} · open`,`已谈 ${n} 轮`):tr('Ask advisor','等导师松口')):'';
  const detail=pending?tr('Graduation target under discussion','答辩篇数尚未谈定'):tr('Lead papers accepted for defense','答辩所需的主导论文录用数');
  return `<span class="j-goal${g.urgent?' j-urgent':''}">
    <canvas width="40" height="40" data-mood="${mood}" role="img" aria-label="${label}" title="${label}"></canvas>
    <span class="j-mission"><strong>${esc(g.name)}</strong><span>${esc(g.task)}</span></span>
    <span class="j-vitals" title="${detail}">${count?`<b aria-label="${detail} · ${count}">${count}</b>${pending?'<small class="j-undecided">'+hint+'</small>':'<span class="j-track" aria-hidden="true">'+marks(g.have,g.need)+'</span>'}`:''}</span>
    <span class="j-more-file" aria-hidden="true">›</span>
  </span>`;
}

export function researchRecord(s) {
  const work=manuscripts(s);
  if(!work.length) return '';
  return `<details class="j-files"><summary>${tr('My manuscripts','我的稿件')} · ${work.length}</summary>${work.map(p=>{
    const rounds=(p.submissionHistory||[]).map((a,i)=>`<li><b>${i+1}</b> ${esc(a.venue)} · ${esc(shortLabel(a.month,s))} · ${esc(a.outcome==='Under review'?tr('In review','在审'):
      a.outcome?.endsWith('Reject')?tr('Rejected','被拒'):tr('Accepted','录用'))}</li>`);
    return `<section><b>${esc(folder(s,p))} · ${esc(manuscriptStatus(s,p))}</b>
      <p>${esc(paperTitle(p.title))}</p><small>${esc(shortLabel(p.startedMonth??0,s))} · ${esc((p.collaborators||[]).join(', '))}</small>
      ${rounds.length?`<ul>${rounds.join('')}</ul>`:''}</section>`;
  }).join('')}</details>`;
}
