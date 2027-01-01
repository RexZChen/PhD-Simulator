import { sealedPaper } from '../data/story.js';
import { shortLabel } from '../data/calendar.js';
import { activePeers, effects } from '../engine/state.js';
import { myProfile, otherProfiles } from '../engine/scholar.js';
import { reviewView } from '../engine/paper.js';
import { t } from '../i18n/index.js';
import { esc } from './helpers.js';
import { local, paperTitle, tr } from './reader-text.js';

const line=(heading,body='',detail='')=>
  `<p class="j-feed-line"><strong>${esc(heading)}</strong> ${detail?`<small>${esc(detail)}</small> `:''}${esc(body)}</p>`;
const allowed=s=>s.journey?.active && s.phase==='playing' && s.stage==='plan' && !s.event &&
  !s.pushback && !s.milestones?.graduated;
const used=(s,service,id)=>s.journey?.phone?.actions?.some(a=>a.service===service && a.id===id);

// The application may already list a paper. Only a submission in this
// doctorate can unlock either service. Never render even an old score while
// there's another unopened decision in the packet.
export function submissions(s) {
  if(sealedPaper(s)) return [];
  return s.projects.filter(p=>!p.prior && p.kind!=='prior' && p.kind!=='thesis' && Array.isArray(p.submissionHistory))
    .map(project=>({project,file:project.submissionHistory.at(-1)}))
    .filter(({file})=>file?.month>=0 && file.month<=s.month && typeof file.outcome==='string')
    .sort((a,b)=>b.file.month-a.file.month);
}
const accepted=({project,file})=>project.status==='Accepted' &&
  ['Accept','Oral','Spotlight','Award nomination'].includes(file.outcome);

// Scholar groups citations by the year of the paper they refer to.
// There is no time series of incoming citations in a v1 save.
export function chart(byYear) {
  const values=Object.entries(byYear).slice(-7);
  const max=Math.max(...values.map(([,n])=>n));
  if(!max) return '';
  const label=tr('Citations by paper year','按论文年份统计被引次数');
  const alt=label+' · '+values.map(([y,n])=>`${y} (${n})`).join(', ');
  const step=Math.min(62,264/values.length);
  return `<svg width="100%" height="68" viewBox="0 0 264 68" role="img" aria-label="${esc(alt)}"
    fill="currentColor" text-anchor="middle" font-size="12">
    <rect x="0" y="48" width="264" height="1" opacity=".25"/>
    ${values.map(([year,n],i)=>{
      const x=Math.round(132+(i-(values.length-1)/2)*step),y=48-(n?Math.max(1,Math.round(31*n/max)):0);
      return `<rect x="${x-11}" y="${y}" width="22" height="${48-y}" rx="2" fill="#68c7bd"/>
        <text x="${x}" y="${y-4}">${esc(n)}</text><text x="${x}" y="64" opacity=".8">${esc(year)}</text>`;
    }).join('')}
  </svg>`;
}

function scholarAction(s,published) {
  if(!allowed(s)) return;
  if(!used(s,'scholar','share') && published.some(({project:p})=>s.citations?.[p.id]>0)) {
    return {id:'share',label:tr('Text my family a screenshot of the citation','把引用截图发给家里'),hint:tr('Hope ↑','希望 ↑')};
  }
  if(!used(s,'scholar','compare') && activePeers(s).length) {
    return {id:'compare',label:tr('Compare my citations with a classmate’s','偷偷看一眼同届的主页'),
      hint:tr('Stress +2 · Research +1','压力 +2 · 研究能力 +1')};
  }
}

export function scholar(s) {
  const published=submissions(s).filter(accepted);
  if(!published.length) return null;
  const me=myProfile(s);
  const preview=tr(`Cited by ${me.total} · h-index ${me.h}`,`被引 ${me.total} 次 · h 指数 ${me.h}`);
  const papers=me.papers.slice(0,2).map(p=>{
    const venue=p.status==='Accepted'?p.venue:tr('Preprint','预印本');
    return line(paperTitle(p.title),'',`${venue} · ${p.year} · `+tr(`Cited by ${p.n}`,`被引 ${p.n} 次`));
  }).join('');
  const summary=me.total?chart(me.byYear):
    line(tr('Citation alerts','引用提醒'),tr('You check the email address again. Tragically, it’s correct.',
      '你又核对了一遍邮箱。很遗憾，没填错。'));
  return {preview,html:summary+papers,action:scholarAction(s,published)};
}

// The original game records reviewing opportunities as events, including
// the ones a player politely declined.
function reviewed(s) {
  return s.counts?.reviewed>0 || used(s,'openreview','review') ||
    s.history?.some(({i18n:r})=>r && (r.ev==='ac_duty' || r.ev==='mid_reviewer2' ||
      (r.ev==='review_request' && ['careful','fast'].includes(r.ch))));
}

function reviewAction(s,current,invite) {
  if(!allowed(s)) return;
  if(current.file.outcome==='Under review' && current.project.status==='Submitted' && !used(s,'openreview','pray')) {
    return {id:'pray',label:tr('Cross your fingers','许个愿，求录用'),
      hint:tr('Stress −2 · Same odds','压力 −2 · 录用概率不变')};
  }
  if(invite && !s.leaveWeeks && !reviewed(s)) {
    return {id:'review',label:tr('Review a paper for '+invite.file.venue,'给 '+invite.file.venue+' 审一篇稿'),
      hint:tr('Stress +3 · Service on your CV','压力 +3 · 简历添一笔审稿经历')};
  }
}

// Quote the actual report with the lowest score. A resubmission gets its
// own scores, and desk rejections never inherit the previous round's text.
function excerpt(reports) {
  if(!reports?.length) return '';
  const i=reports.reduce((low,r,j)=>r.score<reports[low].score?j:low,0);
  const review=reports[i],view=reviewView(review,i);
  const scores=reports.map(r=>r.score).join(' / ');
  return line(`${view.name} · ${review.score}/10`,view.text,tr('All scores','全部评分')+' · '+scores);
}

const refresh=[
  ['The PDF opens. You try the link again in a private window.','链接能打开。你又开了个无痕窗口，点了一遍。'],
  ['You hit refresh. The only thing that changes is your screen time.','猛刷十次，只有屏幕使用时长更新了。'],
  ['“Your session has expired.” At least one of you got a break.','“会话已过期。”你和系统，总得有一个下班。'],
  ['The site remembers your password. So does your left hand.','网站记住了密码，你的左手也是。'],
];

export function submissionStatus(p,file) {
  if(p.status==='Rebuttal') return tr('Reviews are in','审稿意见已出');
  if(file.outcome==='Under review' && p.afterRebuttal)
    return p.rebuttalDone?tr('Response sent','已提交回复'):tr('Response window closed','回复已截止');
  return t(file.outcome);
}

export function openreview(s) {
  const cases=submissions(s);
  if(!cases.length) return null;
  const current=cases.find(a=>a.project.status==='Rebuttal') || cases[0];
  const {project:p,file}=current;
  const attempt=p.submissionHistory.length;
  const invite=cases.find(accepted);
  const action=reviewAction(s,current,invite);
  const pending=file.outcome==='Under review';
  const status=submissionStatus(p,file);
  const preview=`${file.venue} · ${status}`;
  const dates=[tr(`Submission #${attempt}`,`第 ${attempt} 次投稿`),shortLabel(file.month,s)];
  if(pending && Number.isInteger(p.timeline?.decision)) dates.push(tr('Decision expected ','预计出结果 ')+shortLabel(p.timeline.decision,s));
  let html=line(paperTitle(p.title),'',dates.join(' · '));
  if(file.reviewers?.length) html+=excerpt(file.reviewers);
  else if(pending) {
    html+=line(tr('Author console','作者端'),local(refresh[(s.month-file.month)%refresh.length]));
    const prev=p.submissionHistory.at(-2);
    if(prev?.reviewers?.length) html+=line(tr('Previous round','上一轮')+' · '+prev.venue)+excerpt(prev.reviewers);
  } else if(file.outcome.endsWith('Reject')) {
    html+=line(tr('Reports','审稿意见'),tr('No reports attached.','未附审稿意见。'));
  }
  const invitation=action?.id==='review'?line(tr('Reviewer invitation','审稿邀请')+' · '+invite.file.venue,tr(
    '“Could you do one by Sunday? Just eight pages.” The appendix starts on page nine and ends on page 73.',
    '“周日能交吗？就八页。”附录从第九页开始，到第七十三页结束。')):'';
  return {preview,html:html+invitation,action,invitation,hasReviews:p.status==='Rebuttal',record:p.id+'/'+attempt};
}

export function researchAction(s,service,id) {
  const app=service==='scholar'?scholar:service==='openreview'?openreview:null;
  if(!app || !id || app(s)?.action?.id!==id) return null;
  switch(id) {
    case 'pray':
      effects(s,{stress:-2});
      return ['You close your eyes. The phone buzzes. Your laundry is ready.',
        '刚许完愿，手机震了一下。楼下的洗衣机说衣服洗好了。'];
    case 'review':
      effects(s,{stress:3});
      s.counts.reviewed=1;
      return ['You replace “unclear motivation” with “Page four, second paragraph. Could you open with this? It made the whole thing click.”',
        '你删掉了“动机不明”，换成“第四页第二段，能不能挪到开头？我读到这儿才看懂你们为什么要做这个。”'];
    case 'share':
      effects(s,{hope:2});
      return ['A photo comes back. They’ve zoomed in until your name fills the monitor.',
        '家里回了张照片。电脑屏幕上是你的论文，放大到只剩你名字那一行。'];
    case 'compare': {
      // otherProfiles seeds missing entries. A phone glance must not alter
      // the desktop's profile cache or consume a simulation draw.
      const [peer]=otherProfiles({...s,scholar:{...s.scholar},advisor:null,labmates:[],peers:activePeers(s)});
      const mine=myProfile(s).total;
      effects(s,{stress:2,skill:{research:1}});
      return [`${peer.name} has ${peer.total} citations. You have ${mine}. You save a survey from their references. Both numbers stick.`,
        `${peer.name} 被引 ${peer.total} 次，你 ${mine} 次。你存了篇对方引用的综述。关了页面，两个数都记住了。`];
    }
  }
}
