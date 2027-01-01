import { contactsBook } from './circle.js';
import { appMark } from './app-marks.js';
import { avatar } from './avatars.js';
import { storyAt } from '../data/phone-stories.js';
import { availablePhones, services, unlockedPhones } from '../data/phone.js';
import { canPlan, planToken, plans } from '../data/agenda.js';
import { sealedPaper } from '../data/story.js';
import { exchanges } from '../data/buddy.js';
import { buddy } from '../engine/buddy.js';
import { activeLabmates, activePeers, effects, entryText } from '../engine/state.js';
import { castText,givenName,personName } from '../i18n/people.js';
import { journeyMoment } from '../engine/journey.js';
import { asideText, canRespond, correspondent, phoneChoice, relocating } from '../engine/phone.js';
import { outlook, linkedin, networkAction } from './phone-network.js';
import { everydayMail } from './everyday-mail.js';
import { slack, labAction } from './phone-lab.js';
import { openreview, scholar, researchAction } from './phone-research.js';
import { workFor } from './phone-work.js';
import { appDock, appPreview, appScreen } from './phone-pages.js';
import { tr, local, prof, rotate } from './reader-text.js';
import { esc } from './helpers.js';
import { t } from '../i18n/index.js';
import { spanText } from './passage.js';

const apps={
  outlook:['Overlook',outlook,networkAction],
  slack:['LabChat',slack,labAction],
  openreview:['OpenRegret',openreview,researchAction],
  scholar:['Gaggle Scholar',scholar,researchAction],
  linkedin:['LockedIn',linkedin,networkAction],
};
const mark=key=>`<span class="j-feed-mark" aria-hidden="true">${appMark(key)}</span>`;
const bell='<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h14l-2-3V8a5 5 0 0 0-10 0v3z M8 17q2 2 4 0 M10 2v1"/></svg>';
export const feedTitle=()=>tr('Notifications','通知');
// Automatic days may go by before the next place a tour can be read.
// Keep the introduction until the next real question, including fast-forward.
function introduction(s,scene,ids) {
  const start=s.journey.pages.findLastIndex(p=>p.kind!=='campus')+1;
  const end=s.journey.pages.length;
  const k=ids.find(k=>{
    const first=s.journey.phone?.first[k];
    if(first==null || first<start || first>end) return false;
    return !['actions','followups','threads'].some(key=>(s.journey.phone?.[key]?.at(-1)?.page??-1)>=first);
  });
  if(k && (!sealedPaper(s) || k==='openreview') && !(k==='slack' && relocating(scene))) return k;
}
const answeredHere=s=>['actions','followups','threads'].some(key=>s.journey?.phone?.[key]?.at(-1)?.page===s.journey?.pages.length);
const seenHere=(s,scene,ui)=>ui.phoneRead===scene.token || answeredHere(s) ||
  ui.phoneRead!=null && ui.phonePage!=null && ui.phonePage<=s.journey.pages.length &&
  s.journey.pages.at(-1)?.kind==='campus' &&
  ui.phonePage>s.journey.pages.findLastIndex(p=>p.kind!=='campus') &&
  !Object.values(s.journey.phone?.first||{}).some(i=>i>ui.phonePage);

// The first message predates the lab. Its sender is a prospective reference,
// never a promise to write. Later messages use the lab and DM rosters.
function guide(s,scene,k) {
  const faculty=person=>({name:prof(person),id:person.id,faculty:true});
  if(k==='outlook') {
    const former=s.prep?.letters?.find(l=>l.name?.startsWith('Prof. '));
    return former?faculty(former):{name:tr('A senior student','学长')};
  }
  const away=relocating(scene) || s.pendingRelocation;
  if(k==='slack' && s.advisor && !away && !s.flags.remoteAdvisor && !(s.flags.sabbaticalUntil>s.month) &&
      !['traveling','checkedOut'].includes(s.advisorMode?.id)) return faculty(s.advisor);
  const lab=away?[]:activeLabmates(s).filter(p=>p.role!=='phantom' && (!p.schoolId || p.schoolId===s.program?.id));
  const senior=lab.find(p=>p.role==='senior') || lab[0];
  const friend=!away && buddy(s);
  const person=k==='scholar'?friend || senior:senior || friend;
  if(!person) return {name:tr('An alum','校友')};
  const role=person===friend?tr('Classmate','同届'):person.role==='senior'?tr('Senior labmate','同组高年级生'):tr('Labmate','同门');
  return {name:givenName(person),id:person.id,role};
}

// The small lock-screen preview and the line inside the notification both
// describe things that are actually available on this particular page.
function intro(s,k,offer,dm) {
  switch(k) {
    case 'outlook': return [tr('Still a draft?','信还没发？'),
      s.program?tr('“Tap Inbox to check your mail. Yes, I checked. Your email is still a draft.”',
        '“点「消息」能查邮件。查了，没收到。你那封还在草稿箱里。”'):
      tr('“Tap the bell or pull down on the picture for mail. I can’t reply to a draft.”',
        '“点铃铛，或者在插画上往下拉，就能查邮件。你那封还在草稿箱里，我怎么回？”')];
    case 'slack': return [tr('Another chat?','还有个群？'),dm?
      tr('“One lab, one group chat. Officially.”',
        '“一个组就一个群。对外都这么说。”'):
      tr('“Check here if the lab meeting moves. The meeting about moving it has moved.”',
        '“组会改期看这里。讨论改期的会，也改期了。”')];
    case 'openreview': return sealedPaper(s)?
      [tr('Tap. It stays sealed.','看收件箱不会自动拆信。'),tr('“No spoilers here. You open the decision back on the story page, when you’re ready.”',
        '“放心，这里不剧透。想看结果的时候，回到故事里亲手拆信。”')]:
      [offer==='pray'?tr('Make a wish.','来许个愿。'):tr('Check status.','稿件到哪了？'),offer==='pray'?
        tr('“Wishes work on your nerves. Reviewer 2 is immune.”',
          '“许愿能缓解焦虑。二号审稿人免疫。”'):
        tr('“Your submissions and reviews live here. I know the exact shade of that login button.”',
          '“投稿和审稿意见都在这儿。登录按钮的色号我都背下来了。”')];
    case 'scholar': return [tr('Refresh again?','又刷引用了？'),offer==='compare'?
      tr('“Go ahead, check a classmate’s profile. For the reading list. Obviously.”',
        '“看同届的主页？我当然是去找文献的。”'):
      offer==='share'?tr('“You can send a citation home from here. My dad printed mine out.”',
        '“点下面就能把引用截图发回家。我爸把我那张打印出来了。”'):
      tr('“Check citations here. I used to refresh while the kettle boiled. The kettle was faster.”',
        '“到这儿查引用。我以前烧水的时候就刷，水次次都赢。”')];
    case 'linkedin': return offer==='post'?
      [tr('Humbled yet?','准备好谦虚了吗？'),tr('“Just post the paper link. I spent longer on ‘humbled’ than on my abstract.”',
        '“直接发论文链接吧。上次我光琢磨怎么谦虚，就比写摘要还久。”')]:
      offer==='reply'?[tr('Alumni ping!','校友群来问你了。'),tr('“The alumni group wants one sentence about your work. Try the version you use at home.”',
        '“校友群想听你用一句话介绍研究。下面有个现成的版本，家里人听得懂的那个。”')]:
      [tr('Career news.','看看职业动态。'),tr('“Paper posts and alumni messages go here. Please scroll past my job title.”',
        '“论文动态和校友消息都在这儿。我的头衔那行，你划过去就行。”')];
  }
}

export function phoneTour(s,scene,ui={}) {
  if(!scene || seenHere(s,scene,ui) || ui.readerPanel) return '';
  const k=introduction(s,scene,unlockedPhones(s));
  const v=k && view(s,k,scene);
  if(!v) return '';
  const who=guide(s,scene,k);
  const [line]=intro(s,k,invitation(s,scene,k,v) && v.action.id);
  const label=[feedTitle(),apps[k][0],who.name,line].join(' · ');
  const face=who.id?`${avatar(who.id,30)}<i>${appMark(k)}</i>`:appMark(k);
  return `<button type="button" class="j-phone-tour" data-action="journey-tour" data-service="${k}"
      aria-haspopup="dialog" aria-label="${esc(label)}">
    <span class="j-tour-face" aria-hidden="true">${face}</span>
    <span class="j-tour-copy"><span><b data-voice="${who.faculty?'faculty':'friend'}">${esc(who.name)}</b><span> · ${apps[k][0]}</span></span><span>${esc(line)}</span></span>
  </button>`;
}

// The date stays put when a notification arrives or is read.
export function dateButton(s,scene,ui,date,history) {
  const ids=unlockedPhones(s);
  if(!ids.length) return `<button type="button" class="j-date" data-action="journey-journal" title="${tr('Story so far','回顾故事')}">${history} ${esc(date)}</button>`;
  const seen=seenHere(s,scene,ui);
  const which=!seen && introduction(s,scene,ids);
  const last=s.journey.pages.at(-1);
  const news=which || !seen && (sealedPaper(s) || last?.accepted || last?.rejected ||
    ['joint','sickDay','internOffer','referral','fired','nextPaper'].includes(scene.kind));
  const tag=which ? apps[which][0]+' · '+guide(s,scene,which).name : '';
  const elapsed=s.phase==='playing' && !s.milestones.graduated?spanText(last,false,s.month):'';
  const label=feedTitle()+' · '+date+(tag?' · '+tag:'')+(elapsed?' · '+elapsed:'');
  return `<button type="button" class="j-date j-bell${news?' has-news':''}" data-action="journey-feed" aria-haspopup="dialog"
    aria-label="${esc(label)}" title="${esc(label)}"><span class="j-ding">${bell}</span><span>${esc(date)}${elapsed?`<small class="j-elapsed">${esc(elapsed)}</small>`:''}</span></button>`;
}

// Even the presence of a Scholar profile could spoil a decision. Show only
// the sealed envelope here. Its ritual can steady nerves, never revise a score.
function waiting(s,scene) {
  const prayed=s.journey.phone?.actions.some(a=>a.service==='openreview' && a.id==='pray');
  const who=guide(s,scene,'openreview');
  return {
    preview:tr('Decision available · Unopened','决定已出 · 待拆'),
    html:`<p class="j-feed-line" data-voice="friend"><strong>${esc(who.name)}</strong> ${tr('“I turned previews off. Together, on three?”','“我把预览关了。数到三，咱俩一起看？”')}</p>`,
    action:prayed?null:{id:'pray',label:tr('Cross your fingers','先许个愿，求个接收'),
      hint:tr('Stress −2 · The letter stays sealed','压力 −2 · 不拆信')},
  };
}
function fingersCrossed(s,service,id) {
  if(!sealedPaper(s) || service!=='openreview' || id!=='pray') return;
  effects(s,{stress:-2});
  return ['On two, you both stop counting. You take a breath.','数到二，两个人都停下了。你换了口气。'];
}
function view(s,k,scene) {
  if(sealedPaper(s)) return k==='openreview'?waiting(s,scene):null;
  if(k==='slack' && relocating(scene)) return null;
  return apps[k][1](s);
}

function button(service,scene,id,label,hint,cls='',face='') {
  return `<button type="button" class="j-feed-do ${cls}" data-action="journey-respond"
    data-service="${service}" data-id="${esc(id)}" data-turn="${esc(scene.token)}">
    ${face}<span>${esc(label)}${hint?`<small>${esc(hint)}</small>`:''}</span>
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg></button>`;
}
const invitation=(s,scene,k,v)=>canRespond(s,scene) && v.action &&
  !s.journey.phone?.followups?.some(a=>a.service===k && a.month===s.month) &&
  !s.journey.phone?.actions.some(a=>a.service===k && (a.month===s.month || a.id===v.action.id));

// The strip and the shade must agree, especially while a paper is sealed.
// Count one DM across the entire inbox, even when there are five topics.
function inbox(s,scene,enabled) {
  const ids=unlockedPhones(s);
  // A reply clears the introductory pin, even after reloading the same page.
  // The open shade still uses its explicit focus to show the reply in place.
  const first=answeredHere(s)?null:introduction(s,scene,ids);
  const send=enabled && correspondent(s,scene);
  const cards=[];
  for(const key of ids) {
    const v=view(s,key,scene);
    if(!v) continue;
    const action=invitation(s,scene,key,v)?v.action:null;
    const follow=canRespond(s,scene) && !sealedPaper(s) && storyAt(s,key);
    const latest=s.journey.phone?.followups?.findLast(a=>a.service===key);
    const recent=latest?.month===s.month?latest:s.journey.phone?.actions.findLast(a=>a.service===key);
    const last=s.journey.phone?.threads.findLast(a=>a.service===key);
    cards.push({key,v,action,recent,last,follow});
  }
  const available=cards.filter(c=>c.action);
  const count=available.length+Number(!!send && !!cards.length)+cards.reduce((n,c)=>n+(c.follow?.choices?.length||0),0);
  // Lab invitations can disappear by the next month. Rotate the other
  // opportunities so an untouched post doesn't sit on top for years.
  const pick=list=>list.length?list[(s.seed+s.month)%list.length]:null;
  const lead=cards.find(c=>c.key===first) || cards.find(c=>c.follow) ||
    available.find(c=>c.action.id==='pastExam') || available.find(c=>c.action.id==='keepsake') || available.find(c=>c.key==='slack') || pick(available) ||
    (send && pick(cards.filter(c=>c.recent?.month!==s.month))) ||
    cards.find(c=>c.last?.month===s.month || c.recent?.month===s.month) || pick(cards);
  return {cards,lead,count,first,send};
}

// Invitations can outlast a season. Rotate the invitation on the shortcut
// and its matching inbox badge together, never on a redraw or a reload.
const teasers={
  pastExam:[['Practice exam','期中样卷'],['Marked copy','有份批注'],['Old midterm','历年真题']],
  keepsake:[['Photo for you','老照片来信'],['A familiar face','还记得吗？']],
  piano:[['Free piano?','有人白送钢琴？'],['Last chance?','最后一天？'],['Adopt a piano?','钢琴求收留'],['Free shipping?','运费多少？']],
  forms:[['Paycheck SOS','新生没领到钱'],['Paid $0?','工资是零？'],['47 forms','附件竟有47份']],
  rejections:[['Rejection club','拒稿互助会'],['Hidden column','被藏起的那列']],
  quiet:[['Silent company','来连麦自习？'],['Mic off?','关麦一起自习？']],
  pray:[['Make a wish','在线求接收'],['Feeling lucky?','攒点好运？']],
  review:[['Your turn!','轮到你审稿了'],['By Sunday?','周日前交评语？']],
  compare:[['Peek at a peer','偷看同届主页'],['Peer pressure?','同届发了几篇']],
  share:[['Tell the folks','发截图报喜'],['Citation alert','有人引用你']],
  post:[['Go public?','发条论文动态？'],['Humbled yet?','我很荣幸地…'],['Post the link?','只贴个链接？']],
  reply:[['Alumni ping','校友群喊你'],['One sentence?','一句话讲清楚']],
};
const teaser=(s,action)=>rotate(teasers[action.id],s.month);
// The lock-screen message has room for seven Han characters or fifteen
// Latin letters. Keep the full subject line inside the app.
const replyTeasers={
  payroll:['Payday again?','工资到账没？'],sheet:['Rejection log','小群拒稿表'],
  reviewer:['Public now?','私评公开了'],home:['Family chat','家里看引用了'],
  alumni:['Paywall','读论文要付钱'],outtakes:['Failed runs','没写进论文的图'],
};
const topics={
  outlook:['Mail frozen?','邮箱又卡了？'], slack:['Lab gossip','去小群吃瓜'],
  openreview:['Review dreams','梦见打分没？'], scholar:['Refresh again?','又刷引用了？'],
  linkedin:['Humbled yet?','又荣幸了？'],
};
export function phoneCue(s,scene,ui={},enabled=true) {
  if(!scene || !unlockedPhones(s).length) return null;
  const {lead,count,first,send}=inbox(s,scene,enabled);
  if(!lead) return null;
  const {key:service,action,last,recent}=lead;
  const line=lead.follow?local(replyTeasers[lead.follow.key]):action?teaser(s,action):sealedPaper(s)?tr('Still sealed','还没拆信'):
    send?local(topics[service]):last?.month===s.month?tr('DM received','同学回你了'):
    recent?.month===s.month?tr('See reply','看对方怎么回'):tr(apps[service][0],'查看消息');
  const fresh=!seenHere(s,scene,ui) && !!(first || sealedPaper(s) ||
    count && s.journey.pages.at(-1)?.month!==s.month);
  return {service,line,count,fresh};
}

// The sender remembers the wording, too. Reconstruct it from the saved
// month so scrolling back, changing language or reloading never rerolls it.
const questions={
  outlook:[
    ['Still watching that wheel spin?', '你那边的收件箱也在转圈吗？'],
    ['Is your inbox also stuck in yesterday?', '你的收件箱也活在昨天吗？'],
  ],
  slack:[
    ['How many versions of “general” do I need to read?', '到底有几个「全组通知」要看？'],
    ['How do you keep up with all these channels?', '这么多群，你都怎么看完的？'],
  ],
  openreview:[
    ['Has peer review made it into your dreams yet?', '审稿人开始给你托梦了吗？'],
    ['Do you get reviews in your sleep too?', '你睡着了也收审稿意见吗？'],
  ],
  scholar:[
    ['How often do you refresh your citation count?', '你一天刷几次引用？'],
    ['How often do you visit your own profile?', '你多久视察一次自己的主页？'],
  ],
  linkedin:[
    ['Is “thrilled” a job requirement now?', '现在求职规定必须「倍感荣幸」吗？'],
    ['Are these people as happy as they sound?', '这上面的人真有这么开心吗？'],
  ],
};
function question(s,key,month) {
  const options=[exchanges[key].prompt,...questions[key]];
  return local(options[(s.seed+month)%options.length]);
}
function coffee(s,scene,last) {
  if(!canPlan(s) || relocating(scene) || s.pendingRelocation || s.flags.remoteTerm ||
     !activePeers(s).some(p=>p.id===last.peer) ||
     plans(s).some(a=>a.id==='coffee' && a.ref===last.peer && !a.result)) return '';
  const label=tr('Find time for coffee with '+last.name,'约'+personName(last)+'喝咖啡，挑个时间');
  return `<button type="button" class="j-feed-coffee" data-action="journey-contact"
      data-id="${esc(last.peer)}" data-turn="${esc(planToken(s))}">${esc(label)} ›</button>`;
}

function exchange(s,k,last) {
  return `<div class="j-feed-reply"><p>${esc(question(s,k,last.month))}</p>
    <p><strong>${esc(personName(last))}</strong> ${esc(asideText(last))}</p></div>`;
}

function followup(k,scene,arc) {
  if(!arc) return '';
  const effect={
    skill:['Skills','技能'],readiness:['Exam prep','备考'],career:['Job prep','求职准备'],
    confidence:['Confidence','信心'],hope:['Hope','希望'],stress:['Stress','压力'],
    research:['Research','研究能力'],coding:['Coding','编程'],writing:['Writing','写作'],
    communication:['Speaking','表达'],teaching:['Teaching','教学'],networking:['Networking','人脉'],
  };
  return `<section class="pa-callback">
    <strong>↩ ${esc(local(arc.title))}</strong>
    ${arc.previous?'<small>'+tr('Last time · ','上回 · ')+esc(local(arc.previous))+'</small>':''}
    <p>${esc(local(arc.body))}</p>
    ${arc.choices.map(o=>button(k,scene,o.id,local(o.label),
      Object.entries({...o.effects,...o.effects.skill}).filter(([id])=>id!=='skill')
      .map(([id,value])=>local(effect[id])+(value>0?' ↑':' ↓')).join(' · '))).join('')}</section>`;
}
function controls(s,scene,{key:k,action,recent,last,follow},send) {
  const now=last?.month===s.month;
  const pair=last && exchange(s,k,last);
  const ask=send?button(k,scene,'ask',tr('DM ','私聊 ')+givenName(send),
    question(s,k,s.month),'j-feed-ask',avatar(send.id,30)):'';
  const reply=action?button(k,scene,action.id,action.label,action.hint):'';
  const update=recent?.month===s.month?`<p class="j-feed-receipt">${esc(castText(s,entryText(s,s.history[recent.note])))}</p>`:'';
  const response=`<div class="j-feed-response" role="status">${update}${now?pair:''}</div>
    ${now?coffee(s,scene,last):''}`;
  return {now,pair,ask,reply,update,response:response+followup(k,scene,follow)};
}

function card(s,scene,item,first,send,open) {
  const {key:k,v,action,last}=item;
  const {now,pair,ask,reply,update,response}=controls(s,scene,item,send);
  const who=k===first && !update && !now && guide(s,scene,k);
  const greeting=who?`<blockquote><strong data-voice="${who.faculty?'faculty':'friend'}">${esc(who.name)}${who.role?' · '+esc(who.role):''}</strong>
    ${esc(intro(s,k,action?.id,send)[1])}</blockquote>`:'';
  const status=item.follow?local(item.follow.title):action?teaser(s,action):now?tr('Replied','已回复'):update?tr('Done','已处理'):'';
  const badge=status?`<small class="j-feed-tag">${esc(status)}</small>`:'';
  // A review, list of papers or chart can fill a whole small screen.
  // Leave the actual conversation or invitation near the top.
  const long=k==='scholar' || k==='openreview' && !sealedPaper(s) || k==='slack' && !action && who;
  return `<details name="services" class="j-feed-card" data-service="${k}"${open?' open':''}>
    <summary>${mark(k)}<span><b>${apps[k][0]}${badge}</b><span>${esc(v.preview)}</span></span></summary>
    <div class="j-feed-info">
      ${greeting}${response}
      ${long?'':v.html}${reply}${ask}${long?v.html:''}
      ${k==='outlook'?everydayMail(s):''}
      ${last && !now?`<details class="j-fold"><summary>${tr('Last DM','上条私信')} · ${esc(personName(last))}</summary>${pair}</details>`:''}
    </div>
  </details>`;
}

// A badge means the same thing on both launchers. The shared monthly DM
// is one invitation, not five pending replies.
const actionable=card=>!!(card?.action || card?.follow);
export function phoneLaunchers(s,enabled=true) {
  const cards=s?.journey?.active?inbox(s,journeyMoment(s),enabled).cards:[];
  return services.map(key=>{
    const card=cards.find(c=>c.key===key);
    return {key,name:apps[key][0],available:!!card,actionable:actionable(card)};
  });
}

export function notifications(s,enabled=true,focus) {
  const scene=journeyMoment(s);
  const {cards,lead,count,first,send}=inbox(s,scene,enabled);
  const dock=appDock(cards.map(c=>[c.key,apps[c.key][0],actionable(c)]));
  const active=cards.find(c=>c.key===focus) || lead;
  // Retain the response on the screen even if another app now has priority.
  // A fresh visit leads with the next opportunity.
  const order=c=>c===active?0:c.action?1:2;
  const content=cards.sort((a,b)=>order(a)-order(b))
    .map(c=>card(s,scene,c,first,send,c===active)).join('');
  const hint=count?`<div class="j-feed-hint"><b>${tr('No time cost','回复不耗时')}</b>
    ${send?tr('One DM per month','每月可私聊一次'):''}</div>`:'';
  return `<div class="j-feed">${dock}${hint}${content || `<p>${tr('No new messages.','暂时没有消息。')}</p>`}${contactsBook(s)}</div>`;
}

// Recheck the exact same visibility rules as the shade. In particular,
// a stale app selection must not reveal a paper before the envelope opens.
export function phonePage(s,ui,enabled=true,warning='') {
  const scene=journeyMoment(s);
  const {cards,send}=inbox(s,scene,enabled);
  const item=cards.find(c=>c.key===ui.phoneFocus);
  const fromFan=ui.phoneFromFan===true;
  if(!item && fromFan && services.includes(ui.phoneFocus)) {
    const key=ui.phoneFocus;
    // A real invitation may be queued behind another app on this turn.
    // Never send a previous tab, result, error or message to a preview.
    const reason=sealedPaper(s)?'sealed':
      key==='slack' && (relocating(scene) || s.pendingRelocation)?'moving':
      availablePhones(s).includes(key)?'pending':'early';
    return appPreview(key,apps[key][0],reason);
  }
  if(!item) return appScreen(s,null,'',{},warning);
  const {key:k}=item;
  const parts=controls(s,scene,item,send);
  const lines=sealedPaper(s)?[]:(s.journey.phone?.threads||[])
    .filter(a=>a.service===k && a.month!==s.month)
    .map(a=>[a.month,exchange(s,k,a)]);
  return appScreen(s,item,apps[k][0],{...parts,lines,fromFan,fromExtra:!!ui.extraReturn,fromTimeline:!!ui.timelineReturn,sort:ui.phoneSort,tab:ui.phoneTab,record:ui.phoneRecord,result:ui.phoneResult,work:workFor(s,k,scene)},warning);
}

export function respond(s,data,enabled=true) {
  const scene=journeyMoment(s);
  const {service,id}=data, v=unlockedPhones(s).includes(service) && view(s,service,scene);
  if(v && id?.startsWith('story-')) return phoneChoice(s,data);
  if(!v || (id==='ask'? !enabled || !correspondent(s,scene) :
    !invitation(s,scene,service,v) || id!==v.action.id)) throw new Error(t('That action is unavailable.'));
  return phoneChoice(s,data,sealedPaper(s)?fingersCrossed:apps[service][2]);
}
