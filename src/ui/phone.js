import { appMark } from './app-marks.js';
import { unlockedPhones } from '../data/phone.js';
import { sealedPaper } from '../data/story.js';
import { exchanges } from '../data/buddy.js';
import { buddy } from '../engine/buddy.js';
import { effects, firstName, entryText } from '../engine/state.js';
import { journeyMoment } from '../engine/journey.js';
import { asideText, canRespond, correspondent, phoneChoice, relocating } from '../engine/phone.js';
import { outlook, linkedin, networkAction } from './phone-network.js';
import { everydayMail } from './everyday-mail.js';
import { slack, labAction } from './phone-lab.js';
import { openreview, scholar, researchAction } from './phone-research.js';
import { tr, local, prof } from './reader-text.js';
import { esc } from './helpers.js';
import { t } from '../i18n/index.js';

const apps={
  outlook:['Overlook',outlook,networkAction],
  slack:['LabChat',slack,labAction],
  openreview:['OpenRegret',openreview,researchAction],
  scholar:['Gaggle Scholar',scholar,researchAction],
  linkedin:['LockedIn',linkedin,networkAction],
};
const mark=key=>`<span class="j-feed-mark" aria-hidden="true">${appMark(key)}</span>`;
const bell='<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h14l-2-3V8a5 5 0 0 0-10 0v3z M8 17q2 2 4 0 M10 2v1"/></svg>';
const intro=(s,k)=>{
  const friend=buddy(s);
  const peer=friend?firstName(friend.name):tr('A classmate','同学');
  switch(k) {
    case 'outlook': return [tr('A senior','学长'),tr('“Use Overlook. I keep my letter requests in Drafts until I can stand to send them.”',
      '“用 Overlook 吧。我的推荐信请求都先存草稿，等哪天胆子大了再发。”')];
    case 'slack': return [prof(s.advisor),tr('“I added you to LabChat. Put questions in #general so the whole lab can help.”',
      '“我拉你进 LabChat 了。有问题发到 #general，大家都能帮你。”')];
    case 'openreview': return [tr('A labmate','师姐'),tr('“OpenRegret. I make somebody sit with me before I click.”',
      '“这是 OpenRegret。我一般等旁边有人了，才敢点开。”')];
    case 'scholar': return [peer,tr('“Make a Gaggle Scholar profile. Mine has a little graph now. Hang on, I’ll show you.”',
      '“弄个 Gaggle Scholar 主页吧。我那个柱子长出来了，你等我截个图。”')];
    case 'linkedin': return [tr('An alum','师兄'),tr('“Add me on LockedIn. Please don’t read what I just posted.”',
      '“LockedIn 加我一下。刚发那条你就当没看见。”')];
  }
};
export const feedTitle=()=>tr('Notifications','通知');
function introduction(s,ids) {
  return ids.find(k=>s.journey.phone?.first[k]===s.journey.pages.length);
}

// On a phone this is the same 44px date button as before. The little second
// line is present only on the page where somebody first mentions a service.
export function dateButton(s,scene,ui,date,history) {
  const ids=unlockedPhones(s);
  if(!ids.length) return `<button type="button" class="j-date" data-action="journey-journal" title="${tr('Story so far','回顾故事')}">${history} ${esc(date)}</button>`;
  const seen=ui.phoneRead===scene.token;
  const which=!seen && introduction(s,ids);
  const last=s.journey.pages.at(-1);
  const news=which || !seen && (sealedPaper(s) || last?.accepted || last?.rejected ||
    ['joint','sickDay','internOffer','referral','fired','nextPaper'].includes(scene.kind));
  const tag=which ? apps[which][0]+' · '+intro(s,which)[0] : '';
  const label=feedTitle()+' · '+date+(tag?' · '+tag:'');
  return `<button type="button" class="j-date j-bell${news?' has-news':''}" data-action="journey-feed" aria-haspopup="dialog"
    aria-label="${esc(label)}" title="${esc(label)}"><span class="j-ding">${bell}</span><span>${esc(date)}
    ${tag?`<small>${esc(tag)}</small>`:''}</span></button>`;
}

// Even the presence of a Scholar profile could spoil a decision. Show only
// the sealed envelope here. Its ritual can steady nerves, never revise a score.
function waiting(s) {
  const prayed=s.journey.phone?.actions.some(a=>a.service==='openreview' && a.id==='pray');
  return {
    preview:tr('Decision available · Unopened','决定已出 · 待拆'),
    html:`<p class="j-feed-line">${tr('Your labmate puts a hand over the preview. “Together, on three.”','师姐把通知预览捂住了。“我数到三，咱俩一起看。”')}</p>`,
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
  if(sealedPaper(s)) return k==='openreview'?waiting(s):null;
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

function card(s,scene,k,initial,enabled) {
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
  const [name,quote]=intro(s,k);
  return `<details name="services" class="j-feed-card" data-service="${k}" data-disclosure="feed-${k}"${initial?' open':''}>
    <summary>${mark(k)}<span><b>${apps[k][0]}</b><span>${esc(v.preview)}</span></span></summary>
    <div class="j-feed-info">
      ${initial && !update && !now?`<blockquote>${esc(name)}　${esc(quote)}</blockquote>`:''}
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
  const first=introduction(s,ids);
  const list=first?[first,...ids.filter(k=>k!==first)]:ids.slice().reverse();
  const content=list.map(k=>card(s,scene,k,k===first,enabled)).join('');
  return `<div class="j-feed">${content || `<p>${tr('No new messages.','暂时没有消息。')}</p>`}</div>`;
}

export function respond(s,data,enabled=true) {
  const scene=journeyMoment(s);
  const {service,id}=data, v=unlockedPhones(s).includes(service) && view(s,service,scene);
  if(!v || (id==='ask'? !enabled || !correspondent(s,scene) :
    !invitation(s,scene,service,v) || id!==v.action.id)) throw new Error(t('That action is unavailable.'));
  return phoneChoice(s,data,sealedPaper(s)?fingersCrossed:apps[service][2]);
}
