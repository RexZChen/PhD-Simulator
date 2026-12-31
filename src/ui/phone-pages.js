// The reader never boots the desktop, even offline. These pages use the
// same run, mail, channel messages, reviews and counters as the desktop.
import { shortLabel } from '../data/calendar.js';
import { editFor, responseFor } from '../data/proofs.js';
import { sealedPaper } from '../data/story.js';
import { activePeers, chatBody, entryText, mailBody, mailSender, mailSubject } from '../engine/state.js';
import { myProfile } from '../engine/scholar.js';
import { reviewView } from '../engine/paper.js';
import { t } from '../i18n/index.js';
import { personName, playerName } from '../i18n/people.js';
import { appMark } from './app-marks.js';
import { avatar } from './avatars.js';
import { everydayMail } from './everyday-mail.js';
import { esc } from './helpers.js';
import { chart, submissionStatus, submissions } from './phone-research.js';
import { unsent } from './proof-copy.js';
import { paperTitle, tr } from './reader-text.js';

const label={
  outlook:['Mail','邮件'], slack:['Chat','群聊'], openreview:['Reviews','审稿'],
  scholar:['Scholar','查引用'], linkedin:['Network','职场'],
};

export function appDock(available) {
  if(!available.length) return '';
  const row=available.map(([id,name])=>{
    const title=tr('Open ','打开 ')+name;
    return `<button type="button" data-action="journey-phone" data-service="${id}" aria-haspopup="dialog"
      aria-label="${title}" title="${title}"><span>${appMark(id)}</span>${tr(...label[id])}</button>`;
  }).join('');
  return `<nav class="j-app-dock" aria-label="${tr('Apps','应用')}">${row}</nav>`;
}

const group=(title,body,open=false)=>body?`<details class="pa-group"${open?' open':''}>
  <summary>${title}</summary><div>${body}</div></details>`:'';
const stamp=(s,m)=>`<small>${shortLabel(m,s)}</small>`;
const player=s=>`<div class="pa-user">${avatar(s.player.name,64)}
  <div><h3>${esc(playerName(s))}</h3><span>${s.milestones.proposal==='pass'?tr('PhD candidate','博士候选人'):tr('PhD student','博士生')}</span>
    <p>${esc(s.program.name)}</p></div></div>`;

// Only past correspondence of known kinds is safe here. A player's desktop
// inbox can already contain an admission, decision or offer awaiting a scene.
function mail(s,kinds,limit) {
  return (s.inbox||[]).filter(m=>m.phase==='playing' && m.month<s.month && kinds.includes(m.kind)).slice(0,limit)
    .map(m=>group(`<span><b>${esc(mailSender(s,m))}</b>${stamp(s,m.month)}<br>${esc(mailSubject(s,m))}</span>`,
      `<p class="pa-letter">${esc(mailBody(s,m))}</p>`)).join('');
}

function outlook(s,{v},{reply}) {
  const other=everydayMail(s);
  const recent=s.phase==='playing'?mail(s,['decisionAccept','decisionReject','citation','reviewsIn','cfp'],7):'';
  const junk=s.phase==='playing'?mail(s,['spam'],3):'';
  return `<div class="pa-mail"><h3>${tr('Inbox','收件箱')}</h3>
    ${group(`<b>${esc(v.preview)}</b>`,`<div class="pa-note">${v.html}${reply}</div>`,true)}
    ${other?group(tr('Campus & home','校园和生活'),other,true):''}
    ${recent?'<h4>'+tr('Earlier research mail','之前的科研邮件')+'</h4>'+recent:''}
    ${group(tr('Junk email','垃圾邮件'),junk)}</div>`;
}

function chat(s,{v},{reply}) {
  // A move to a new lab does not give the new lab access to the old one.
  const since=s.formerAdvisors?.at(-1)?.departedMonth??-1;
  const rooms=[['general',tr('Lab','全组')],['papers',tr('Papers','论文')],['cohort',tr('Cohort','同届')]];
  const history=rooms.map(([id,topic])=>{
    const rows=(s.chatMessages||[]).filter(m=>m.channel===id && m.phase==='playing' &&
      m.month>since && m.month<s.month && !m.buddy).slice(-8);
    const notes=rows.map(m=>`<article>${avatar(m.sender,34)}<div><b>${esc(m.sender)}</b> ${stamp(s,m.month)}
      <p>${esc(chatBody(s,m))}</p></div></article>`).join('');
    return group(`#${id} · ${topic}`,notes);
  }).join('');
  return `<div class="pa-chat"><h3>${esc(v.preview)}</h3>
    <div class="pa-thread">${v.html}${reply}</div>
    ${history?'<h4>'+tr('Channel history','群聊记录')+'</h4>'+history:''}</div>`;
}

function network(s,{v,action},{reply}) {
  const posts=submissions(s).filter(a=>a.project.status==='Accepted')
    .map(({file,project})=>`<article><b>${esc(paperTitle(project.title))}</b>
      <p>${esc(file.venue)} · ${esc(t(file.outcome))}</p></article>`).join('');
  const people=activePeers(s).map(p=>`<article>${avatar(p.id,38)}<div><b class="ink-friend">${esc(personName(p))}</b>
    <p>${tr('Same entering class','同届博士生')}</p></div></article>`).join('');
  return `<div class="pa-career"><div class="pa-cover"></div>${player(s)}
    <div class="pa-post"><h3>${esc(v.preview)}</h3>${v.html}${reply}</div>
    ${group(tr('My publications','我的论文'),posts,action?.id!=='post')}
    ${group(tr('My network','我的人脉'),people)}</div>`;
}

// A resubmission remembers its own final edit. Private notes never become
// part of a public profile, the citation alert, or another paper's review.
function privateNote(s,p,n) {
  const edit=editFor(s,p.id,n);
  if(!edit) return '';
  const doubt=responseFor(s,p.id,n) && unsent(s,p,n);
  return `<div class="pa-private"><b>${tr('Private notes','仅自己可见')}</b>
    <p>${tr('Final edit · ','投稿前 · ')}${esc(entryText(s,s.history[edit.note]))}</p>
    ${doubt?`<p>${tr('After rebuttal · ','回复评审后 · ')}${esc(doubt)}</p>`:''}</div>`;
}

function article(s,p) {
  const project=s.projects.find(x=>x.id===p.id);
  const venue=p.status==='Accepted'?p.venue:tr('Preprint','预印本');
  const people=[playerName(s),...(project.collaborators||[]).map(name=>personName(name))];
  const attempts=project.prior?'':project.submissionHistory.map((f,i)=>f.month>=0 && f.month<=s.month?
    `<li>${shortLabel(f.month,s)} · ${esc(f.venue)} · ${esc(t(f.outcome))}${privateNote(s,project,i+1)}</li>`:'').join('');
  return `<details class="pa-article"><summary class="pa-paper">
    <span><b>${esc(paperTitle(p.title))}</b><small>${esc(venue)}</small></span>
    <span>${p.n}</span><span>${p.year}</span></summary>
    <div><p>${esc(people.join(tr(', ','、')))}</p>
      ${attempts?`<strong>${tr('My submission history','我的投稿记录')}</strong><ol>${attempts}</ol>`:''}
      <p>${tr('Cited by '+p.n,'被引 '+p.n+' 次')}</p></div></details>`;
}

function scholar(s,item,{sort,reply}) {
  const me=myProfile(s);
  const heading=(id,title)=>`<button type="button" data-action="journey-sort" data-id="${id}"
    aria-pressed="${sort===id}">${title}${sort===id?' ↓':''}</button>`;
  if(sort==='year') me.papers.sort((a,b)=>b.year-a.year);
  const papers=me.papers.map(p=>article(s,p)).join('');
  const alerts=mail(s,['citation'],4);
  return `<div class="pa-scholar">
    ${player(s)}
    <aside><div class="pa-metrics">
      <span>${tr('Citations','总被引')}<b>${me.total}</b></span>
      <span>${tr('h-index','h 指数')}<b>${me.h}</b></span>
      <span>${tr('i10-index','i10 指数')}<b>${me.i10}</b></span>
    </div>
    ${me.total?`<small>${tr('Citations by publication year','按发表年份统计被引次数')}</small>${chart(me.byYear)}`:
      `<p>${tr('No citations yet. You check that your alerts are on. For the third time today.','暂时没人引用。你检查了一下引用提醒有没有开。今天第三次。')}</p>`}
    ${group(tr('Past citation alerts','过往引用提醒'),alerts)}</aside>
    <section><div class="pa-paper pa-head"><span>${tr('Title','标题')}</span>
      ${heading('cites',tr('Cited by','被引'))}${heading('year',tr('Year','年份'))}</div>${papers}
    ${reply}</section>
  </div>`;
}

function reports(s,p,f,index) {
  const current=f===p.submissionHistory.at(-1);
  const status=current?submissionStatus(p,f):t(f.outcome);
  const due=current && f.outcome==='Under review' && Number.isInteger(p.timeline?.decision);
  const reviews=f.reviewers?.map((r,i)=>{
    const {name,text}=reviewView(r,i);
    return `<article><b>${esc(name)}</b><strong>${esc(r.score)}/10</strong><p>${esc(text)}</p></article>`;
  }).join('');
  const waiting=f.outcome==='Under review'?tr('No reports yet.','审稿人还没交意见。'):tr('No reports attached.','未附审稿意见。');
  return `<section class="pa-attempt">
    <strong>${tr('Submission #'+(index+1),'第 '+(index+1)+' 次投稿')} · ${esc(f.venue)}</strong>
    <p>${shortLabel(f.month,s)} · ${esc(status)}</p>
    ${due?`<p>${tr('Decision expected ','预计出结果 ')+shortLabel(p.timeline.decision,s)}</p>`:''}
    ${privateNote(s,p,index+1)}${reviews || '<p>'+waiting+'</p>'}
  </section>`;
}
function review(s,{v,action},{reply}) {
  if(sealedPaper(s)) return `<div class="pa-sealed">${appMark('openreview')}
    <h3>${esc(v.preview)}</h3>${v.html}${reply}
    <button type="button" data-action="journey-close">${tr('Return to the story to open it','回到故事，亲手拆信')} →</button></div>`;
  const files=submissions(s);
  const lead=files.find(a=>a.project.status==='Rebuttal') || files[0];
  const papers=[lead,...files.filter(a=>a!==lead)].map(({project:p,file},i)=>{
    const attempts=p.submissionHistory.map((f,n)=>f.month>=0 && f.month<=s.month?reports(s,p,f,n):'').reverse().join('');
    return group(`<span><b>${esc(paperTitle(p.title))}</b><small>${esc(file.venue)} · ${esc(submissionStatus(p,file))}</small></span>`,attempts,!i);
  }).join('');
  return `<div class="pa-review"><h3>${tr('Author console','作者中心')}</h3>
    ${action?.id==='review'?'<p>'+tr('Review invitation · Due Sunday','审稿邀请 · 周日前提交意见')+'</p>':''}
    ${reply}${papers}</div>`;
}

const pages={scholar,openreview:review,outlook,slack:chat,linkedin:network};
function brand(k,name) {
  if(k!=='scholar') return name;
  return '<span class="pa-wordmark"><i>G</i><i>a</i><i>g</i><i>g</i><i>l</i><i>e</i></span> Scholar';
}
export function appScreen(s,item,name,{lines,ask,response,...controls},warning) {
  const k=item?.key;
  const archive=lines?.map(([m,pair])=>stamp(s,m)+pair).join('');
  const page=item?pages[k](s,item,controls):tr('Return to notifications.','回到消息页再试。');
  const back=tr('Back to notifications','返回消息页');
  const close=tr('Back to the story','回到故事');
  return `<div class="modal j-phone-app" data-service="${k||''}">
    <section class="j-phone-page" role="dialog" aria-modal="true" aria-labelledby="pa-heading">
      <header class="pa-top"><div>
        <button type="button" data-action="journey-phone-back" aria-label="${back}" title="${back}"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <h2 id="pa-heading">${brand(k,name)||back}</h2>
        <button type="button" data-action="journey-close" aria-label="${close}" title="${close}">×</button>
      </div></header>
      <div class="j-sheet-body pa-scroll"><div class="pa-content">
        ${warning}${response||''}${page}
        ${ask||''}${group(tr('Earlier DMs','之前的私聊'),archive)}
      </div></div>
    </section>
  </div>`;
}
