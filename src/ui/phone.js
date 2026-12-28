import { contactsBook } from './circle.js';
import { appMark } from './app-marks.js';
import { avatar } from './avatars.js';
import { unlockedPhones } from '../data/phone.js';
import { sealedPaper } from '../data/story.js';
import { exchanges } from '../data/buddy.js';
import { buddy } from '../engine/buddy.js';
import { activeLabmates, effects, firstName, entryText } from '../engine/state.js';
import { journeyMoment } from '../engine/journey.js';
import { asideText, canRespond, correspondent, phoneChoice, relocating } from '../engine/phone.js';
import { outlook, linkedin, networkAction } from './phone-network.js';
import { everydayMail } from './everyday-mail.js';
import { slack, labAction } from './phone-lab.js';
import { openreview, scholar, researchAction } from './phone-research.js';
import { tr, local, prof } from './reader-text.js';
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
function introduction(s,scene,ids) {
  const k=ids.find(k=>s.journey.phone?.first[k]===s.journey.pages.length);
  if(k && (!sealedPaper(s) || k==='openreview') && !(k==='slack' && relocating(scene))) return k;
}
const seenHere=(s,scene,ui)=>ui.phoneRead===scene.token ||
  ['actions','threads'].some(key=>s.journey?.phone?.[key]?.at(-1)?.page===s.journey?.pages.length);

// The first message predates the lab. Its sender is a prospective reference,
// never a promise to write. Later messages use the lab and DM rosters.
function guide(s,scene,k) {
  const faculty=person=>({name:prof(person),id:person.id,role:''});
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
  return {name:firstName(person.name),id:person.id,role};
}

// The small lock-screen preview and the line inside the notification both
// describe things that are actually available on this particular page.
function intro(s,k,offer,dm) {
  switch(k) {
    case 'outlook': return [tr('Tap for your mail.','点开看邮件。'),
      tr('“Tap the bell or pull down on the picture for mail. I can answer almost anything except a draft.”',
        '“点铃铛，或者在画面上往下拉，就能看邮件。草稿箱里的催信，我可回不了。”')];
    case 'slack': return [tr('Tap for lab chat.','点开看组群。'),dm?
      tr(`“Lab notices go here. DM ${firstName(dm.name)} below about the other channels. Officially, there’s one.”`,
        `“组里的通知都在这儿。一共有几个群？下面私聊 ${firstName(dm.name)} 吧。对外统一说一个。”`):
      tr('“Check the lab chat for schedule changes. Even the meetings about schedule changes move.”',
        '“组会改时间会在这儿说。上次讨论改时间的会，也改了时间。”')];
    case 'openreview': return sealedPaper(s)?
      [tr('Tap. It stays sealed.','点开也不会拆信。'),tr('“No spoilers here. You open the decision back on the story page, when you’re ready.”',
        '“放心，这里不剧透。想看结果的时候，回到故事里亲手拆信。”')]:
      [tr('Check your paper.','点开查稿件状态。'),offer==='pray'?
        tr('“Check the status here. Crossing your fingers below calms you down. Reviewer 2 is immune.”',
          '“稿件状态看这里。下面还能许愿，我试过了，能安抚自己，对二号审稿人无效。”'):
        tr('“Your submissions and reviews live here. I know the exact shade of that login button.”',
          '“投稿和审稿意见都在这儿。登录按钮的色号我都背下来了。”')];
    case 'scholar': return [tr('See your citations.','点开查被引数。'),offer==='compare'?
      tr('“Your citations are here. Below, you can peek at a classmate’s. I do it for the reading list. Obviously.”',
        '“这是你的被引数。底下还能偷看同届的主页。我每次去，当然都是为了找文献。”'):
      offer==='share'?tr('“You can send a citation home from here. My dad printed mine out.”',
        '“点下面就能把引用截图发回家。我爸把我那张打印出来了。”'):
      tr('“Check citations here. I used to refresh while the kettle boiled. The kettle was faster.”',
        '“到这儿查引用。我以前烧水的时候就刷，水次次都赢。”')];
    case 'linkedin': return offer==='post'?
      [tr('See your draft.','看看动态草稿。'),tr('“You can post the paper link below. I spent longer on ‘humbled’ than on my abstract.”',
        '“点下面就能发论文链接。我上回光琢磨怎么谦虚，花的时间比写摘要还长。”')]:
      offer==='reply'?[tr('Check alumni mail.','校友群来问你了。'),tr('“The alumni group wants one sentence about your work. Try the version you use at home.”',
        '“校友群想听你用一句话介绍研究。下面有个现成的版本，家里人听得懂的那个。”')]:
      [tr('Check the feed.','看看职业动态。'),tr('“Paper posts and alumni messages go here. Please scroll past my job title.”',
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
    <span class="j-tour-copy"><span><b>${esc(who.name)}</b><span> · ${apps[k][0]}</span></span><span>${esc(line)}</span></span>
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
    html:`<p class="j-feed-line"><strong>${esc(who.name)}</strong> ${tr('“I turned previews off. Together, on three?”','“我把预览关了。数到三，咱俩一起看？”')}</p>`,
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

function button(service,scene,id,label,hint,cls='') {
  return `<button type="button" class="j-feed-do ${cls}" data-action="journey-respond"
    data-service="${service}" data-id="${esc(id)}" data-turn="${esc(scene.token)}">
    <span>${esc(label)}${hint?`<small>${esc(hint)}</small>`:''}</span>
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg></button>`;
}
const invitation=(s,scene,k,v)=>canRespond(s,scene) && v.action &&
  !s.journey.phone?.actions.some(a=>a.service===k && (a.month===s.month || a.id===v.action.id));

function card(s,scene,k,first,enabled) {
  const v=view(s,k,scene);
  if(!v) return '';
  const ledger=s.journey.phone;
  const recent=ledger?.actions.findLast(a=>a.service===k);
  const last=ledger?.threads.findLast(a=>a.service===k);
  const pair=last && `<div class="j-feed-reply"><p>${esc(local(exchanges[k].prompt))}</p>
    <p><strong>${esc(last.name)}</strong> ${esc(asideText(last))}</p></div>`;
  const send=enabled && correspondent(s,scene);
  const now=last && last.month===s.month;
  const action=invitation(s,scene,k,v)?button(k,scene,v.action.id,v.action.label,v.action.hint):'';
  const ask=send?button(k,scene,'ask',tr('DM ','私聊 ')+firstName(send.name),local(exchanges[k].prompt),'j-feed-ask'):'';
  const update=recent?.month===s.month?`<p class="j-feed-receipt">${esc(entryText(s,s.history[recent.note]))}</p>`:'';
  const initial=k===first;
  const who=initial && !update && !now && guide(s,scene,k);
  const greeting=who?`<blockquote><strong>${esc(who.name)}${who.role?' · '+esc(who.role):''}</strong>
    ${esc(intro(s,k,action && v.action.id,send)[1])}</blockquote>`:'';
  // An old open card would otherwise close the new one on the first render
  // when the app restores the mutually exclusive details elements.
  const sealed=sealedPaper(s);
  const disclosure=sealed?`feed-envelope-${s.journey.pages.length}`:first?`feed-first-${first}-${k}`:`feed-${k}`;
  return `<details name="services" class="j-feed-card" data-service="${k}" data-disclosure="${disclosure}"${initial||sealed?' open':''}>
    <summary>${mark(k)}<span><b>${apps[k][0]}</b><span>${esc(v.preview)}</span></span></summary>
    <div class="j-feed-info">
      ${greeting}
      ${v.html}<div class="j-feed-response" role="status">${update}${now?pair:''}</div>
      ${action}${ask}
      ${k==='outlook'?everydayMail(s):''}
      ${last && !now?`<details class="j-fold"><summary>${tr('Last DM','上条私信')} · ${esc(last.name)}</summary>${pair}</details>`:''}
    </div>
  </details>`;
}

export function notifications(s,enabled=true) {
  const scene=journeyMoment(s);
  const ids=unlockedPhones(s);
  const first=introduction(s,scene,ids);
  const list=first?[first,...ids.filter(k=>k!==first)]:ids.slice().reverse();
  const content=list.map(k=>card(s,scene,k,first,enabled)).join('');
  return `<div class="j-feed">${content || `<p>${tr('No new messages.','暂时没有消息。')}</p>`}${contactsBook(s)}</div>`;
}

export function respond(s,data,enabled=true) {
  const scene=journeyMoment(s);
  const {service,id}=data, v=unlockedPhones(s).includes(service) && view(s,service,scene);
  if(!v || (id==='ask'? !enabled || !correspondent(s,scene) :
    !invitation(s,scene,service,v) || id!==v.action.id)) throw new Error(t('That action is unavailable.'));
  return phoneChoice(s,data,sealedPaper(s)?fingersCrossed:apps[service][2]);
}
