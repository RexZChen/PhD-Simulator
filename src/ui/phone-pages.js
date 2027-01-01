// The reader never boots the desktop, even offline. These pages use the
// same run, mail, channel messages, reviews and counters as the desktop.
import { buddyHistory } from './buddy-post.js';
import { phoneStories } from '../data/phone-stories.js';
import { shortLabel } from '../data/calendar.js';
import { editFor, responseFor } from '../data/proofs.js';
import { researchNote } from './future-work.js';
import { pitchCards, pitchStyles } from '../data/topic-cards.js';
import { sealedPaper } from '../data/story.js';
import { activePeers, chatBody, entryText, mailBody, mailSender, mailSubject } from '../engine/state.js';
import { journeyMoment } from '../engine/journey.js';
import { appListings } from '../engine/app-work.js';
import { efforts,portals } from '../data/portals.js';
import { jobTitle, searchTracker } from './search-tracker.js';
import { companyName } from '../i18n/companies.js';
import { planAt, monthFor, slots } from '../data/agenda.js';
import { taskName } from './weekly.js';
import { tags } from './quick-actions.js';
import { activeLabmates } from '../engine/state.js';
import { unlockedPhones } from '../data/phone.js';
import { myProfile, otherProfiles } from '../engine/scholar.js';
import { indexedPatent } from './patent-index.js';
import { reviewView } from '../engine/paper.js';
import { t } from '../i18n/index.js';
import { personName, playerName } from '../i18n/people.js';
import { appMark } from './app-marks.js';
import { avatar } from './avatars.js';
import { everydayMail } from './everyday-mail.js';
import { esc } from './helpers.js';
import { chart, submissionStatus, submissions } from './phone-research.js';
import { unsent } from './proof-copy.js';
import { paperTitle, tr, local } from './reader-text.js';

const label={
  outlook:['Mail','邮件'], slack:['Chat','群聊'], openreview:['Reviews','审稿'],
  scholar:['Scholar','查引用'], linkedin:['Network','职场'],
};

export function appDock(available) {
  if(!available.length) return '';
  const row=available.map(([id,name,unread])=>{
    const title=tr('Open ','打开 ')+name;
    return `<button type="button" data-action="journey-phone" data-service="${id}" aria-haspopup="dialog"
      aria-label="${title}" title="${title}"><span>${appMark(id)}${unread?'<i aria-hidden="true"></i>':''}</span>${tr(...label[id])}</button>`;
  }).join('');
  return `<nav class="j-app-dock" aria-label="${tr('Apps','应用')}">${row}</nav>`;
}

const group=(title,body,open=false)=>body?`<details class="pa-group" data-app-item${open?' open':''}>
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

// Some apps place a live decision above today's message. Keep the header
// visible when the destination already fits, and scroll only the app if not.
const destinations={
  mail:'.pa-mail .pa-group[open]',chat:'.pa-chat .pa-group[open]',dm:'.buddy-history',
  reply:'.j-feed-response',follow:'.pa-callback',paper:'.pa-record[open]',reviews:'.pa-record[open]',
  invite:'.pa-review',sealed:'.pa-sealed',citations:'.pa-citation',authors:'.pa-author',
  profile:'.pa-scholar',network:'.pa-post',
};
export function revealNotice(app,kind) {
  const panel=app?.querySelector('.pa-scroll');
  const target=panel?.querySelector(destinations[kind]);
  if(!target) return;
  if(kind==='dm') target.open=true;
  const r=target.getBoundingClientRect(),frame=panel.getBoundingClientRect();
  if(kind==='dm' || r.top+Math.min(r.height,144)>frame.bottom)
    panel.scrollTop+=r.top-frame.top-8;
}

// Search is local to the visible mailbox/channel/profile. Text hidden inside
// other services (in particular sealed decisions) never enters the index.
export function filterAppRows(input) {
  const box=input.closest('.pa-content');
  const term=input.value.trim().toLowerCase();
  let matches=0;
  for(const row of box.querySelectorAll('[data-app-item]')) {
    row.hidden=!!term && !row.textContent.toLowerCase().includes(term);
    if(!row.hidden) matches++;
  }
  box.querySelector('.pa-zero').hidden=!term || !!matches;
}
const search=title=>`<label class="pa-search"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
  <input type="search" data-app-search placeholder="${title}" aria-label="${title}" autocomplete="off"></label>
  <p class="pa-zero" role="status" hidden>${tr('No matches here.','这里没有匹配项。')}</p>`;
const tabs=(current,items)=>`<nav class="pa-tabs" aria-label="${tr('Sections','栏目')}">${items.map(([id,text])=>
  `<button type="button" data-action="journey-app-view" data-id="${id}" aria-pressed="${id===current}">${text}</button>`).join('')}</nav>`;
const link=(service,id,text,record='')=>`<button type="button" class="pa-route" data-action="journey-app-view" data-service="${service}"
  data-id="${id}" data-record="${esc(record)}">${esc(text)} →</button>`;
const empty=text=>`<p class="pa-empty">${text}</p>`;
function sent(s,k) {
  const phone=s.journey.phone;
  const replies=phone?.followups||[];
  return [...(phone?.actions||[]),...replies].filter(a=>a.service===k).sort((a,b)=>b.note-a.note)
    .filter((a,i)=>i<8 || a.key)
    .map(a=>{
      let title='';
      if(a.key) {
        const story=phoneStories[a.key];
        const first=replies.find(r=>r.key===a.key);
        const prompt=first===a?story.first:story.after[first.pick];
        title='<b>'+esc(local(story.title))+'</b><p>'+esc(local(prompt.options[a.pick].label))+'</p>';
      }
      return `<article data-app-item>${stamp(s,a.month)}${title}<p>${esc(entryText(s,s.history[a.note]))}</p></article>`;
    }).join('');
}
function outlook(s,{v},{reply,work:w,tab='inbox'}) {
  tab=tab||'inbox';
  const recent=s.phase==='playing'?mail(s,['decisionAccept','decisionReject','citation','reviewsIn','cfp'],15):'';
  const junk=s.phase==='playing'?mail(s,['spam'],6):'';
  const other=everydayMail(s);
  const receipts=sent(s,'outlook')+w.history;
  const folders=[['inbox',tr('Inbox','收件箱')],['campus',tr('Campus','校园')],['sent',tr('Activity','已处理')]];
  if(junk) folders.push(['junk',tr('Junk','垃圾箱')]);
  const mailout=group(`<span><small>${tr('Now','现在')}</small><b>${esc(v.preview)}</b></span>`,
    `<div class="pa-note">${v.html}${reply}</div>`,true);
  const inbox=`${search(tr('Search mail','搜索邮件'))}
    <h3>${tr('Focused','重点邮件')}</h3>${mailout}${recent?'<h4>'+tr('Earlier','更早')+'</h4>'+recent:''}`;
  const content=tab==='campus'?other||empty(tr('No campus notices.','暂无校园通知。')):
    tab==='sent'?receipts||empty(tr('No mail actions yet. Enjoy it while it lasts.','还没处理过邮件。这种清静很短暂。')):
    tab==='junk'?junk:inbox;
  return `<div class="pa-mail">${tabs(tab,folders)}<main>${w.live}${content}</main><aside>${w.now}${w.calendar}</aside></div>`;
}

function chat(s,{v},{reply,work:w,tab,ask,archive}) {
  tab=tab||'today';
  const since=s.formerAdvisors?.at(-1)?.departedMonth??-1;
  const rooms=[['today',tr('Activity','动态')],['general','# general'],['papers','# papers'],['cohort','# cohort'],['dm',tr('DMs','私信')]];
  const rows=(s.chatMessages||[]).filter(m=>m.channel===tab && m.phase==='playing' &&
    m.month>since && m.month<s.month && !m.buddy).slice(-20);
  const messages=rows.map(m=>`<article data-app-item>${avatar(m.sender,34)}<div><b>${esc(m.sender)}</b> ${stamp(s,m.month)}
    <p>${esc(chatBody(s,m))}</p></div></article>`).join('');
  const people=activePeers(s).map(p=>`<article data-app-item>${avatar(p.id,36)}
    <div><b class="ink-friend">${esc(personName(p))}</b>${w.peers.get(p.id)||''}</div></article>`).join('');
  const live=group('<span>'+esc(v.preview)+'</span>',`<div class="pa-thread">${v.html}${reply}</div>`,true);
  const chat=tab==='dm'?(ask||'')+buddyHistory(s)+people+archive:tab==='today'?
    w.live+live+(ask||'')+link('slack','dm',tr('See DMs & invite a friend for coffee','查私信，约同学喝咖啡'))+
      group(tr('My replies','我的回复'),sent(s,'slack'))+w.history:
    `<h3># ${esc(tab)}</h3>${messages?search(tr('Find a message','搜索本频道'))+messages:
      empty(tr('No earlier messages here.','频道里还没有往期消息。'))}`;
  return `<div class="pa-chat"><div class="pa-rail"><b>${esc(s.program.name)}</b>${tabs(tab,rooms)}</div>
    <main>${chat}</main><aside>${w.now}${w.calendar}</aside></div>`;
}

function jobList(s) {
  const effort=efforts.standard;
  const scene=journeyMoment(s);
  const tracker=searchTracker(s,scene);
  if(s.milestones.graduated || s.stage==='commencement') return tracker;
  // Sending a competing application here can redraw the shortlist under
  // the player's finger. Keep the interview choices and tracker in view.
  if(scene.kind==='companyList') return tracker+empty(tr(
    'Pick a team or skip this round first. Other listings will be back after this choice.',
    '先选一家面试，或跳过这轮。选完就能继续浏览其他职位。'));
  const listings=appListings(s,scene);
  const cards=listings.map(e=>{
    const title=jobTitle(e.track)||t(e.track);
    const reason=e.gate.blocked?e.gate.why:s.player.stats.energy<effort.energy?tr('Not enough energy','精力不足'):'';
    const salary=e.salary?.length?tr('Base pay ','底薪 ')+'$'+Math.round(e.salary[0]/1000)+'k – $'+Math.round(e.salary[1]/1000)+'k':'';
    return `<article data-app-item class="pa-listing"><div><b>${esc(title)}</b><p>${esc(companyName(e.name))}</p>
      <small>${salary}</small>${e.sponsorBlocked?'<p>'+tr('Does not sponsor your work visa.','该岗位不为你提供工作签证担保。')+'</p>':''}</div>
      ${reason?'<small>'+esc(reason)+'</small>':`<button type="button" data-action="journey-app-task" data-kind="apply"
        data-id="${esc(e.id)}" data-turn="${esc(scene.token)}" data-service="linkedin">${tr('Send application','投递简历')}
        <small>${tr('Energy −4 · Stress +1','精力 −4 · 压力 +1')}</small></button>`}</article>`;
  }).join('');
  const explain=s.month>=portals.linkedout.minMonth?tr('No applications available in this scene.','当前场景没有可以投递的职位。'):
    tr('Recruiting opens in month 31. You can practice before then.','读博第 31 个月开放投递，现在可以先练面试。');
  return `<div class="pa-post">${search(tr('Search jobs and employers','搜索职位或雇主'))}
    ${tracker}
    <h3>${tr('Jobs for you','推荐职位')}</h3>${cards||empty(explain)}</div>`;
}
function network(s,{v,action},{reply,work:w,tab}) {
  tab=tab||'feed';
  const posts=submissions(s).filter(a=>a.project.status==='Accepted')
    .map(({file,project})=>`<article data-app-item><b>${esc(paperTitle(project.title))}</b>
      <p>${esc(file.venue)} · ${esc(t(file.outcome))}</p></article>`).join('');
  const people=activePeers(s).map(p=>`<article data-app-item>${avatar(p.id,38)}<div><b class="ink-friend">${esc(personName(p))}</b>
    <p>${tr('Same entering class','同届博士生')}</p></div></article>`).join('');
  const contacts=(s.contacts||[]).filter(c=>c.status==='active').map(c=>`<article data-app-item>${avatar(c.id,38)}<div>
    <b>${esc(personName(c))}</b><p>${esc(companyName(c.org)||c.venue||'')}</p></div></article>`).join('');
  const tabsBar=tabs(tab,[['feed',tr('Home','首页')],['contacts',tr('My Network','人脉')],['jobs',tr('Jobs','职位')]]);
  const feed=`<div class="pa-post"><h3>${esc(v.preview)}</h3>${v.html}${reply}</div>
    ${group(tr('My publications','我的论文'),posts,action?.id!=='post')}
    ${group(tr('My network','我的人脉'),people||contacts)}
    ${group(tr('My activity','我的动态'),sent(s,'linkedin')+w.history)}
    ${link('linkedin','jobs',tr('Browse jobs and track applications','找工作，查申请状态'))}`;
  const body=tab==='jobs'?jobList(s):tab==='contacts'?`<div class="pa-post">${search(tr('Find a connection','搜索人脉'))}
    ${contacts+people||empty(tr('No connections yet.','还没有联系人。'))}${link('slack','dm',tr('Message my cohort','联系同届同学'))}</div>`:feed;
  return tabsBar+`<div class="pa-career"><div class="pa-profile"><div class="pa-cover"></div>${player(s)}</div>
    <main>${w.live}${body}</main><aside>${w.now}${w.calendar}</aside></div>`;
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
function pitchNote(s,p) {
  if(!p.pitch) return '';
  const cards=pitchCards(p.topic,p.pitch);
  return `<div class="pa-private pitch-notebook">
    <b>${tr('My pitch cards','我的选题卡')} · ${local(pitchStyles[p.pitch[3]].label)}</b>
    <p>${cards.map(c=>'<span>'+esc(local(c.name))+'</span>').join('')}</p>
    ${esc(local(cards[2].hint))}${researchNote(s,p)}
  </div>`;
}

function article(s,p,record,hasPatent) {
  const project=s.projects.find(x=>x.id===p.id);
  const venue=p.status==='Accepted'?p.venue:tr('Preprint','预印本');
  const people=[playerName(s),...(project.collaborators||[]).map(name=>personName(name))];
  const attempts=project.prior?'':project.submissionHistory.map((f,i)=>f.month>=0 && f.month<=s.month?
    `<li>${shortLabel(f.month,s)} · ${esc(f.venue)} · ${esc(t(f.outcome))}${privateNote(s,project,i+1)}</li>`:'').join('');
  return `<details class="pa-article"${record===p.id?' data-linked-record open':''} data-app-item><summary class="pa-paper">
    <span><b>${esc(paperTitle(p.title))}</b><small>${esc(venue)}</small></span>
    <span>${p.n}</span><span>${p.year}</span></summary>
    <div><p>${esc(people.join(tr(', ','、')))}</p>
      ${hasPatent?link('scholar','articles',tr('View the patent filing','查看这篇论文的专利申请'),'patent'):''}
      ${attempts && unlockedPhones(s).includes('openreview')?link('openreview','papers',tr('Read reviews in OpenRegret','在 OpenRegret 看评语'),project.id):''}
      ${attempts?`<strong>${tr('My submission history','我的投稿记录')}</strong><ol>${attempts}</ol>`:''}
      <p>${tr('Cited by '+p.n,'被引 '+p.n+' 次')}</p></div></details>`;
}

function patentRow(p,record,source) {
  const unavailable=tr('Patent citations are not tracked','专利不统计被引次数');
  return `<details class="pa-article pa-patent"${record==='patent'?' data-linked-record open':''} data-app-item><summary class="pa-paper">
    <span><span class="pa-patent-tag">${esc(p.venue)}</span>
      <b>${esc(p.title)}</b><small>${esc(p.inventors)}</small>
      ${p.status?`<span class="pa-patent-status">${esc(p.status)}</span>`:''}</span>
    <span aria-label="${unavailable}">—</span><span>${p.year}</span></summary>
    <div><dl>${p.details.map(([label,value])=>`<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('')}</dl>
      ${source?link('scholar','articles',tr('Read the original paper record','查看原论文和投稿记录'),source.id):''}
      <p>${tr('Only papers count toward your citation metrics.','被引总数和两个引用指数只统计论文。')}</p></div></details>`;
}

function scholar(s,item,{sort='cites',reply,work:w,tab,record}) {
  tab=tab||'articles';
  const sections=tabs(tab,[['articles',tr('My profile','我的主页')],['authors',tr('Authors','学者')],['alerts',tr('Alerts','引用提醒')]]);
  if(tab==='authors') {
    // Match the desktop numbers without creating profiles just by viewing them.
    const all=otherProfiles({...s,scholar:{...s.scholar},peers:activePeers(s),labmates:activeLabmates(s).filter(a=>a.role!=='phantom')});
    return sections+search(tr('Search authors','搜索学者'))+all.map(a=>`<article class="pa-author" data-app-item>
      ${avatar(a.key,50)}<div><b>${esc(a.name)}</b><p>${esc(a.role)} · ${esc(s.program.name)}</p>
      <small>${tr('Cited by ','被引 ')}${a.total} · h-index ${a.h} · ${a.papers} ${tr('papers','篇论文')}</small></div></article>`).join('')+reply+w.calendar;
  }
  const me=myProfile(s);
  const heading=(id,title)=>`<button type="button" data-action="journey-sort" data-id="${id}"
    aria-pressed="${sort===id}">${title}${sort===id?' ↓':''}</button>`;
  const alerts=mail(s,['citation'],4);
  if(tab==='alerts') return sections+
    (item.action?.id==='share'?`<section class="pa-citation"><h3>${esc(item.v.preview)}</h3>${item.v.html}${reply}</section>`:'')+
    (alerts||empty(tr('No earlier citation emails yet.','暂时还没有往期引用邮件。')))+
    group(tr('My replies','我的回复'),sent(s,'scholar'))+w.history+w.now;
  const patent=indexedPatent(s);
  const entries=patent?[patent,...me.papers]:me.papers;
  if(sort==='year') entries.sort((a,b)=>b.year-a.year);
  const source=patent && me.papers.find(p=>p.id===s.patent.project?.id);
  const papers=entries.map(p=>p===patent?patentRow(p,record,source):article(s,p,record,p===source)).join('');
  const find=patent?tr('Search articles and patents','搜索论文和专利'):tr('Search my articles','搜索我的论文');
  return sections+`<div class="pa-scholar">
    ${player(s)}
    <aside><div class="pa-metrics">
      <span>${tr('Citations','总被引')}<b>${me.total}</b></span>
      <span>${tr('h-index','h 指数')}<b>${me.h}</b></span>
      <span>${tr('i10-index','i10 指数')}<b>${me.i10}</b></span>
    </div>
    ${me.total?`<small>${tr('Citations by publication year','按发表年份统计被引次数')}</small>${chart(me.byYear)}`:
      `<p>${tr('No citations yet. You check that your alerts are on. For the third time today.','暂时没人引用。你检查了一下引用提醒有没有开。今天第三次。')}</p>`}
    ${group(tr('Past citation alerts','过往引用提醒'),alerts)}${w.now}${w.calendar}</aside>
    <section>${w.live}${search(find)}<div class="pa-paper pa-head"><span>${tr('Title','标题')}</span>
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
  return `<section class="pa-attempt" data-attempt="${index+1}" tabindex="-1">
    <strong>${tr('Submission #'+(index+1),'第 '+(index+1)+' 次投稿')} · ${esc(f.venue)}</strong>
    <p>${shortLabel(f.month,s)} · ${esc(status)}</p>
    ${due?`<p>${tr('Decision expected ','预计出结果 ')+shortLabel(p.timeline.decision,s)}</p>`:''}
    ${privateNote(s,p,index+1)}${reviews || '<p>'+waiting+'</p>'}
  </section>`;
}
function review(s,{v,action},{reply,work:w,tab,record}) {
  if(sealedPaper(s)) return `<div class="pa-sealed">${appMark('openreview')}
    <h3>${esc(v.preview)}</h3>${v.html}${reply}${w.live}
    <button type="button" data-action="journey-close">${tr('Leave it sealed','先不拆，回到故事')} →</button></div>`;
  tab=tab||'papers';
  const files=submissions(s);
  const sections=tabs(tab,[['papers',tr('Author console','作者中心')+' · '+files.length],['reviewer',tr('Reviewing','审稿任务')],['private',tr('Notebook','私人笔记')]]);
  const invite=action?.id==='review'?'<p>'+tr('Review invitation · Due Sunday','审稿邀请 · 周日前提交意见')+'</p>':'';
  if(tab==='reviewer') return sections+`<div class="pa-review"><h3>${tr('Reviewer console','审稿人中心')}</h3>
    ${v.invitation||empty(tr('No pending invitations.','暂无待处理的审稿邀请。'))}${invite?reply:''}${sent(s,'openreview')}</div>`;
  if(tab==='private') return sections+(files.map(({project:p})=>{
    const notes=p.submissionHistory.map((f,i)=>privateNote(s,p,i+1)).filter(Boolean);
    if(p.pitch) notes.unshift(pitchNote(s,p));
    return notes.length?group(esc(paperTitle(p.title)),notes.join('')):'';
  }).join('')||empty(tr('Your private editing notes will appear here.','这里记录你投稿前改过的地方。')))+w.history;
  const lead=files.find(a=>a.project.id===record)||files.find(a=>a.project.status==='Rebuttal')||files[0];
  const papers=[lead,...files.filter(a=>a!==lead)].map(({project:p,file},i)=>{
    const attempts=p.submissionHistory.map((f,n)=>f.month>=0 && f.month<=s.month?reports(s,p,f,n):'').reverse().join('');
    return `<details data-app-item class="pa-group pa-record"${i?'':' open'}>
      <summary><span><b>${esc(paperTitle(p.title))}</b>
      <small>${esc(file.venue)} · ${esc(submissionStatus(p,file))}</small></span></summary>
      <div>${attempts}${unlockedPhones(s).includes('scholar') && (p.status==='Accepted'||p.preprint)?
        link('scholar','articles',tr('View in Scholar','去 Scholar 看引用'),p.id):''}</div></details>`;
  }).join('');
  return sections+`<div class="pa-review"><main>${search(tr('Search submissions and reviews','搜索投稿和评语'))}
    ${papers}</main><aside>${w.live}${invite}${reply}${w.now}${w.calendar}</aside></div>`;
}

function resultLine(s,result) {
  if(!result || sealedPaper(s)) return '';
  let text='';
  if(result.employer) {
    const a=s.jobs.apps.find(x=>x.employerId===result.employer);
    if(a) text=esc(companyName(a.name))+' · '+(a.why==='sponsorship'?tr('Rejected · no visa sponsorship','已拒绝 · 不提供签证担保'):
      tr('Application sent · Track it under Jobs','申请已发出，可在「职位」查进度'));
  } else if(result.week!==undefined) {
    const a=planAt(s,result.week,result.day,result.slot);
    if(a) text=tr('On your calendar · ','已加入日历 · ')+esc(taskName(s,a))+' · '+shortLabel(monthFor(a.week),s)+' · '+a.day+' · '+slots[a.slot];
  } else if(s.history[result.note]) {
    text=esc(entryText(s,s.history[result.note]))+'<div>'+tags(result.changes)+'</div>';
  }
  return text?'<div class="pa-result" role="status" tabindex="-1">'+text+'</div>':'';
}
const pages={scholar,openreview:review,outlook,slack:chat,linkedin:network};
function brand(k,name) {
  if(k!=='scholar') return name;
  return '<span class="pa-wordmark"><i>G</i><i>a</i><i>g</i><i>g</i><i>l</i><i>e</i></span> Scholar';
}
export function appScreen(s,item,name,{lines,ask,response,...controls},warning) {
  const k=item?.key;
  const archive=group(tr('Earlier DMs','之前的私聊'),lines?.map(([m,pair])=>stamp(s,m)+pair).join(''));
  const page=item?pages[k](s,item,{...controls,ask,archive}):tr('Return to notifications.','回到消息页再试。');
  return phoneFrame(k,name,controls,`${warning}${item?resultLine(s,controls.result):''}${response||''}${page}
    ${k==='slack'?'':(ask||'')+archive}`);
}

const previewCopy={
  outlook:[
    ['Inbox','收件箱'],
    ['Start your statement of purpose to open your inbox','开始写个人陈述（SOP），就能收邮件了'],
    ['Enjoy this moment. It’s the last time you’ll have inbox zero.','珍惜现在。以后想清空收件箱，最快的办法是毕业。'],
  ],
  slack:[
    ['Workspace','实验室群聊'],
    ['Join a lab to see your channels','入学后就能进实验室群'],
    ['One channel for what the PI said. One for figuring out what the PI meant.','组会几点开，看大群。导师那句“随便做做”是什么意思，去小群问。'],
  ],
  openreview:[
    ['Author console','作者中心'],
    ['Submit your first PhD paper to track it here','读博后投出第一篇论文，就能在这里查进度'],
    ['For now, only your PI can ask for one more experiment.','趁二号审稿人还没上班，先睡一觉。'],
  ],
  scholar:[
    ['My profile','我的主页'],
    ['Your first acceptance in grad school unlocks citation tracking','读博后第一篇论文被录用，就能查引用'],
    ['Your parents can download the PDF all they want. It still won’t count as a citation.','家族群里的转发，暂时不计入被引次数。'],
  ],
  linkedin:[
    ['My network','我的人脉'],
    ['Pass your prelim or get a PhD paper accepted to join','通过预考，或读博后有论文被录用，就能加入'],
    ['You can draft “I’m humbled and thrilled” now. Fill in the news later.','可以先把“很荣幸地宣布”打好。后半句等有事了再填。'],
  ],
  sealed:[
    ['Previews off','预览已关闭'],
    ['Open the decision letter first','先拆信，再看消息'],
    ['Head back to the story when you’re ready. Even the notification dots are sworn to secrecy.','准备好了就回到故事，亲手拆开论文回信。连小红点都得保密。'],
  ],
  moving:[
    ['Workspace on hold','群聊暂停开放'],
    ['Finish the conversation about your lab','先谈妥实验室的安排'],
    ['Once that’s settled, check back here. Nobody needs a group chat for this part.','回到故事里把去留谈清楚，再来看群聊。这事暂时不用全组旁听。'],
  ],
  pending:[
    ['Account setup','账号开通中'],
    ['Check back after your next choice','回到故事，做完下一次选择再来'],
    ['You’ve done your part. For once, nobody needs another form.','你该做的都做了。难得，这次不用再填表。'],
  ],
};

// The illustrations are stationery, not blurred copies of private records.
const envelope=`<rect x="45" y="35" width="82" height="52" rx="6" fill="var(--paper)"/>
  <path d="m47 84 34-28h10l34 28" fill="var(--pa-wash)"/>
  <path d="m47 38 35 27q4 3 8 0l35-27" fill="var(--shade)"/>`;
const previewArt={
  outlook:envelope+`<path d="M37 48H21m12 9H15m24 9H28"/><circle cx="126" cy="33" r="13" fill="var(--spark)"/>
    <path d="M126 26v8l5 3"/>`,
  slack:`<path d="M72 44h56q8 0 8 8v22q0 8-8 8h-4v12l-15-12H72q-8 0-8-8V52q0-8 8-8Z" fill="var(--shade)"/>
    <path d="M47 24h48q8 0 8 8v23q0 8-8 8H66L51 75V63h-4q-8 0-8-8V32q0-8 8-8Z" fill="var(--paper)"/>
    <path d="M58 43h.2M71 43h.2m13 0h.2" stroke-width="6"/><path d="M112 54h14m-14 9h9"/>`,
  openreview:`<g transform="rotate(-7 81 57)"><path d="M51 17h45l15 15v58H51Z" fill="var(--paper)"/>
    <path d="M96 17v15h15" fill="var(--shade)"/><path d="M61 35h23m-23 9h38m-38 9h25m-25 9h32m-32 9h16"/></g>
    <path d="m92 85 5-15 33-33 10 10-33 33Z" fill="var(--spark)"/><path d="m97 70 10 10m16-36 10 10"/>`,
  scholar:`<path d="M49 81h70v10H49q-8-5 0-10Zm13-10h64v10H62q-8-5 0-10Z" fill="var(--paper)"/>
    <path d="M54 43v18q23 10 45 0V43Z" fill="var(--shade)"/>
    <path d="m34 38 42-16 42 16-42 16Z" fill="var(--paper)"/><path d="M41 41v20"/><circle cx="41" cy="64" r="3" fill="var(--spark)"/>
    <path d="m121 66 16 17" stroke-width="7"/><circle cx="110" cy="56" r="16" fill="var(--spark)"/>
    <path d="M102 55q2-7 9-7" stroke="white" stroke-width="4"/>`,
  linkedin:`<rect x="72" y="23" width="28" height="20" rx="5" fill="none" stroke-width="5"/>
    <rect x="43" y="35" width="86" height="54" rx="6" fill="var(--shade)"/>
    <path d="M43 40q0-5 5-5h76q5 0 5 5v19q-43 13-86 0Z" fill="var(--paper)"/>
    <rect x="79" y="58" width="14" height="14" rx="3" fill="var(--spark)"/><path d="M86 63v3"/>`,
  sealed:envelope+`<path d="M108 68V57a10 10 0 0 1 20 0v11" fill="none" stroke-width="5"/>
    <rect x="101" y="64" width="34" height="28" rx="5" fill="var(--spark)"/><path d="M118 74v7" stroke-width="4"/>`,
};
function previewPicture(key,reason) {
  return `<svg viewBox="0 0 172 110" aria-hidden="true">
    <ellipse cx="86" cy="54" rx="68" ry="48" fill="var(--pa-wash)"/>
    <ellipse cx="86" cy="94" rx="50" ry="4" fill="var(--shade)" opacity=".32"/>
    <g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 25h10m-5-5v10m112 40h8m-4-4v8" stroke="var(--spark)" stroke-width="3.5"/>
      ${reason==='sealed'?previewArt.sealed:previewArt[key]}
    </g></svg>`;
}

// Preview pages have the real app shell but no access to the run.
export function appPreview(key,name,reason) {
  const text=previewCopy[reason]||previewCopy[key];
  return phoneFrame(key,name,{fromFan:true},`<section class="pa-preview" data-state="${reason}">
      ${previewPicture(key,reason)}
      <small>${esc(local(text[0]))}</small>
      <h3>${esc(local(text[1]))}</h3>
      <p>${esc(local(text[2]))}</p>
    </section>`);
}
export function phoneFrame(k,name,controls,body) {
  const back=controls.back || (controls.fromBook?tr('Back to yearbook','返回年鉴'):controls.fromExtra?tr('Back to the previous app','返回上一个应用'):controls.fromFan?tr('Back to apps','返回应用菜单'):
    controls.fromTimeline?tr('Back to my PhD timeline','回到读博时间轴'):tr('Back to notifications','返回消息页'));
  const close=controls.fromBook?tr('Close travel log','收起足迹簿'):tr('Back to the story','回到故事');
  return `<div class="modal j-phone-app${controls.extra?' j-extra-app':''}" data-service="${k||''}">
    <section class="j-phone-page" role="dialog" aria-modal="true" aria-labelledby="pa-heading">
      <header class="pa-top"><div>
        <button type="button" data-action="journey-phone-back" aria-label="${back}" title="${back}"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <h2 id="pa-heading">${k && k!=='scholar'?appMark(k):''}${brand(k,name)||back}</h2>
        <button type="button" data-action="journey-close" aria-label="${close}" title="${close}">×</button>
      </div></header>
      <div class="j-sheet-body ${controls.extra?'xa-scroll':'pa-scroll'}"><div class="${controls.extra?'xa-content':'pa-content'}">
        ${body}
      </div></div>
    </section>
  </div>`;
}
