import { campusSky } from './window.js';
import { t, getLanguage } from '../i18n/index.js';
import { backgrounds, topics, schools } from '../data/catalog.js';
import { NETWORK_MAX } from '../data/network.js';
import { origins, lines, personalFile, deskNotes } from '../data/nightline.js';
import { nightLine, nightMessage, nightWait, nightPreview, lineLength, MAX_MOMENTS } from '../engine/nightline.js';
import { dateLabel, entryDate, mailSubject, mailSender, chatBody, entryText } from '../engine/state.js';
import { nextStep, unopenedDecisions } from '../engine/apply.js';
import { managerNextStep, planList, continueButton } from './apps/manager.js';
import { avatar } from './avatars.js';
import { esc, btn, money } from './helpers.js';
import { icon } from './icons.js';
import { buddy, buddyTopic, lastBuddy, outingFor } from '../engine/buddy.js';
import { exchanges } from '../data/buddy.js';
import { statement } from './statement.js';

const tr = (en, zh) => getLanguage() === 'zh' ? zh : en;
const local = pair => esc(tr(...pair));
export const pocketName = () => tr('Pocket', '掌上机');
const service = () => tr('Night Line', '夜线');
const tabName = tab => ({ today: tr('Today', '今天'), night: service(), record: tr('My file', '我的档案'), buddy:tr('Buddy','搭子') })[tab];

export function welcomeSky() {
  return `<div class="night-sky welcome-sky">${campusSky()}<div><small>ACADEMIC OS &nbsp; / &nbsp; 98</small>
    <h1 aria-label="${esc(t('Welcome to the US CS PhD Simulator Setup Wizard'))}">${tr('US CS PhD Simulator', '美国 CS 博士模拟器')}<small>${tr('23:58 · Applications open', '23:58 · 开放申请')}</small></h1></div></div>`;
}

function fileNotes(p) {
  const labels = { household: tr('At home','家里'), firstGen: tr('Family','家庭背景'), fear: tr('Biggest fear','最怕'), dealbreaker: tr('What could make me leave','什么情况会让我退学') };
  const notes = Object.keys(labels).filter(k => Object.hasOwn(personalFile[k], p[k]));
  if (!notes.length) return '';
  return `<details class="file-notes"><summary>${tr('Private notes · before applying', '私人笔记 · 申请前')}</summary>
    <dl>${notes.map(k => `<dt>${labels[k]}</dt><dd>${local(personalFile[k][p[k]])}</dd>`).join('')}</dl></details>`;
}

export function identity(s) {
  const { profile: p, name, stats } = s.player;
  return `<div class="pocket-id">
    <div class="night-sky">${campusSky(s)}<div><small>${esc(dateLabel(s))} · #${String(s.seed).padStart(6,'0')}</small>
      <h2>${esc(name)}</h2></div></div>
    <div class="id-row">${avatar(name,56)}<div><b>${esc(backgrounds[p.background]?.name)} · ${esc(topics[p.topic])}</b>
      <div>${p.international ? t('International student') : t('Domestic student')} · ${money(stats.money)}</div></div></div>
    ${Object.hasOwn(origins,p.background) ? `<p>${local(origins[p.background])}</p>` : ''}
    ${Object.hasOwn(personalFile.whyHere,p.whyHere) ? `<p><b>${tr('Why a PhD?', '为什么读博？')}</b> ${local(personalFile.whyHere[p.whyHere])}</p>` : ''}
    ${fileNotes(p)}
  </div>`;
}

function link(app, label, art, page = '', hint = '') {
  return `<button class="pocket-link" data-action="open" data-app="${app}" data-page="${esc(page)}">${icon(art,22)}<span><b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span><b>›</b></button>`;
}

export function incoming(s) {
  const count = s.nightLine?.length || 0;
  if (nightWait(s)) return '';
  return `<button class="night-incoming" data-action="open" data-app="pocket" data-page="night">
    ${icon('mail',26)}<span><small>${service()} · ${String(count+1).padStart(2,'0')} / 0${lineLength}</small>
    <b>${count ? tr('New message · open', '查看新消息') : tr('A stranger left you something', '夜班志愿者给你留了件东西')}</b></span><strong>›</strong></button>`;
}

export function reveal(s) {
  return `<section class="pocket-reveal">${identity(s)}${incoming(s)}
    ${btn(tr('Start my application →','开始申请 →'), 'open', { app: 'gradapply', cls: 'primary' })}</section>`;
}

function changes(delta) {
  const labels = { energy: t('Energy'), confidence: t('Confidence'), health: t('Health'), hope: t('Hope') };
  const changed = Object.entries(delta).filter(([,v])=>v!==0);
  return changed.length ? changed.map(([k,v])=>k==='money' ? money(v) : `${labels[k]} ${v>0?'+':''}${Number(v.toFixed(1))}`).join(' · ')
    : tr('Already at the limit','已达上限');
}

function buddyThread(s) {
  const who = buddy(s), m = lastBuddy(s), current = m?.month === s.month;
  const channel = 'dm:'+who.id;
  const msgs = s.chatMessages.filter(msg=>msg.channel===channel && msg.buddyLine);
  const invite = current && m.senderId===who.id && !m.buddy.answer && outingFor(m);
  const stats = s.player.stats;
  const locked = s.stage !== 'plan' || !!s.event;
  const buttons = !current ? [buddyTopic(s),'friend','campus'].map(topic=>
    btn(local(exchanges[topic].prompt),'buddy',{id:who.id, attrs:`data-topic="${topic}"`, disabled:locked})).join('')
    : invite ? btn(`${local(invite.label)} · ${changes(nightPreview(s,invite.effects))}`,'buddy-reply',
      {id:who.id, attrs:'data-answer="yes"', cls:'primary', disabled:locked || stats.energy < -(invite.effects.energy||0) || stats.money < -(invite.effects.money||0)}) +
        btn(tr('Another day','先不去了，改天约'),'buddy-reply',{id:who.id,attrs:'data-answer="later"',disabled:locked}) : '';
  return `<section class="night-thread buddy-thread">
    <div class="night-head">${avatar(who.name,42)}<div><b>${esc(who.name)}</b><small>${tr('Your cohort','同届')} · LabChat</small></div></div>
    <div aria-live="polite">${msgs.filter(msg=>msg.month===s.month).map(msg=>
      `<p class="${msg.mine?'night-mine':''}">${esc(chatBody(s,msg))}</p>`).join('')}</div>
    ${current && m.buddy.answer==='yes' && m.senderId===who.id ? `<p class="night-wait">${local(outingFor(m).stayed)}</p>` : ''}
    <div class="buddy-options">${buttons}</div>
    <small>${buttons ? tr('Replies are generated on this device. One chat per month.', '每月聊一次。回复由游戏在本机生成。')
      : tr('Back to work. You can check in again next month.', '各自忙去了。下个月可以再聊。')}</small></section>
    ${link('chat',tr('Full conversation','完整聊天记录'),'chat',channel,who.name)}`;
}

function exchange(s, i) {
  const entry = s.nightLine[i], msg = nightMessage(s,i), choice = msg.choices[entry.answer];
  return `<article class="night-sent"><small>${esc(entryDate(entry))} · ${i+1}/${lineLength}</small>
    <p>${local(msg.body)}</p><p class="night-mine">${local(choice.label)}</p>
    <p>${local(choice.receipt)}</p><small>${changes(entry.delta)}</small></article>`;
}

export function nightEnding(s) {
  const n = s.nightLine?.length;
  if (!n) return '';
  const end = n === lineLength ? (s.nightLine.at(-1).answer
    ? tr('Years later a diagram arrives. One arrow has reversed. You recognize the handwriting.', '多年后，那位申请者寄来一张手绘图，特地圈出了画反的箭头。你一眼认出了那笔字。')
    : tr('A new applicant signs for the package. The return address is in their handwriting now.', '新申请者收到了你的包裹。过了一年，又寄给了下一个犹豫要不要读博的人。'))
    : s.ending.id === 'no_offer' ? tr('The portals close. Your phone lights up anyway. “We never asked which school. You still have the number.”', '申请系统关闭了。手机还是亮了。“我们又没问你在哪所学校。号码你留着。”')
    : n < 3 ? tr('Your account closes. The volunteer sends a number that works off campus.', '校园账号注销了。夜班志愿者又发来一个号码。“毕业了也能打。”')
    : tr('Your campus account closes. Another volunteer takes the shift. The line stays open.', '你的校园账号注销了。夜线换了人值班，号码没变。');
  const caller = s.contacts?.find(c => c.where === 'nightLine');
  const credit = caller?.done ? tr('You still have the first diagram you worked on together.', '你还留着你们一起改的第一张图。')
    : caller?.status === 'faded' ? tr('You scroll back to the last message. It was your turn to reply.', '你翻到最后一条消息。原来上次没回的人是你。')
    : caller ? tr('Still in your contacts, filed under “Other.”', '还在通讯录里。分组是“其他”。') : '';
  return `<div class="night-end"><b>${service()} · ${local(nightLine(s).item)}</b><p>${end}</p>
    ${caller ? `<p><b>${esc(caller.name)}</b> · ${credit}</p>` : ''}</div>`;
}

function souvenir(line) {
  const art = [
    '<path fill="#64869b" d="M12 5h25v23H12z"/><path fill="#eee7c6" d="M8 2h25v23H8z"/><path stroke="#496a87" d="M12 8h17M12 11h15M12 14h17M12 17h8"/><path stroke="#c66b52" stroke-width="2" d="M12 20h14"/>',
    '<path fill="#e1a93d" fill-rule="evenodd" d="M4 10h3V7h10v3h3v3h24v10h-4v-5h-4v3h-4v-4H20v4h-3v3H7v-3H4z M9 12v7h6v-7z"/><path stroke="#ffe59a" d="M20 14h22"/>',
    '<path fill="#df8362" d="M3 5h42v8h-3v6h3v8H3v-8h3v-6H3z"/><path stroke="#f8dda2" stroke-dasharray="2 2" d="M33 5v22"/><path fill="#f8dda2" d="M10 14h18l-4 6H14zM14 9h2v4h-2zM18 8h2v4h-2zM22 9h2v4h-2z"/>',
  ];
  return `<span class="night-item"><svg width="48" height="32" viewBox="0 0 48 32" shape-rendering="crispEdges" aria-hidden="true">${art[lines.indexOf(line)]}</svg>${local(line.item)}</span>`;
}

function nightThread(s) {
  const n = s.nightLine?.length || 0, wait = nightWait(s), line = nightLine(s);
  const msg = wait ? null : nightMessage(s,n);
  const recent = n && msg ? nightMessage(s,n-1).choices[s.nightLine[n-1].answer] : null;
  const caller = s.contacts?.find(c => c.where === 'nightLine');
  const full = (s.contacts || []).filter(c => c.status === 'active').length >= NETWORK_MAX;
  const sender = n < 3 ? line.name : [ 'Night Line · on duty', '夜线 · 值班中' ];
  return `<section class="night-thread">
    <div class="night-head">${avatar(sender[0],42)}<div><b>${local(sender)}</b><small>${tr('Volunteer text line','校园志愿者夜间热线')} · ${n}/${lineLength}</small></div>${n ? souvenir(line) : ''}</div>
    ${recent ? `<div class="night-last night-receipt" tabindex="-1">${local(recent.receipt)}<small>${changes(s.nightLine[n-1].delta)}</small></div>` : ''}
    ${n && !msg ? `<div class="night-last" tabindex="-1">${exchange(s,n-1)}</div>` : ''}
    ${msg ? `<div class="night-new" tabindex="-1"><small>${tr('Incoming','新消息')} · ${esc(dateLabel(s))}</small><p>${local(msg.body)}</p>
    ${msg.choices.map((c,i) => {
      const short = s.player.stats.energy < -(c.effects.energy || 0);
      const extra = n === 4 && i === 1 ? (full ? tr('Contacts full · call only', '联系人已满 · 只打电话') : tr('Add a LabChat contact','添加 LabChat 联系人')) : '';
      return `<button data-action="night-reply" data-id="${i}" data-index="${n}" ${short ? 'disabled' : ''}>${local(c.label)}<small>${changes(nightPreview(s,c.effects))}${extra ? ' · '+extra : ''}${short ? ' · '+t('Not enough Energy.') : ''}</small></button>`;
    }).join('')}</div>` : s.phase === 'ending' ? nightEnding(s) : `<div class="night-wait">${icon('clock',18)} ${local(wait)}</div>`}
    ${caller ? link('chat', caller.name, 'chat', 'net:'+caller.id, tr('Your first caller · LabChat','第一位求助的同学 · LabChat')) : ''}
    ${s.phase !== 'ending' && n === lineLength ? `<p>${tr('Your first caller takes the next shift. You can put the phone down.', '最早打来求助的同学接了下一班。今晚总算能把手机放下了。')}</p>` : ''}
    ${n>(msg ? 0 : 1) ? `<details><summary>${tr('Earlier messages','早前的消息')} (${msg ? n : n-1})</summary>${s.nightLine.slice(0,msg ? n : -1).map((_,i)=>exchange(s,i)).join('')}</details>` : ''}
  </section>`;
}

function homeLink(s) {
  if (s.phase === 'ending') return link('dashboard',tr('Transcript','成绩单'),'doc');
  if (s.story?.active) return link('story',tr('Back to my story','回到我的故事'),'book','',dateLabel(s));
  if (s.phase === 'playing') return link('dashboard', t('PhD Manager'), 'computer', '', s.program.name);
  return link('gradapply','GradApply 98','doc','',nextStep(s)?.title);
}

function applications(s) {
  const sealed = unopenedDecisions(s);
  if (sealed.length) {
    return `<section class="pocket-actions"><b>${t('{n} update(s) waiting', { n: sealed.length })}</b>
      ${sealed.map(a => {
        const school = schools.find(sc => sc.id === a.schoolId);
        return btn(`${icon('mail',20)} ${esc(school.name)} · ${t('View update')}`, 'decision-open', { id:a.schoolId });
      }).join('')}</section>`;
  }
  const waiting = s.applications.filter(a=>a.waitlisted && !a.resolved);
  if (s.phase === 'admissions' && waiting.length)
    return btn(t('Wait for the waitlist ({n}) →', { n:waiting.length }), 'wait-april');
  const step = nextStep(s);
  if (!step?.action || !step.label) return '';
  const cta = step.action === 'prep-section'
    ? btn(esc(step.label), 'open', { app:'gradapply', attrs:`data-section="${esc(step.id)}"` })
    : btn(esc(step.label), step.action, { id:step.id, cls:'primary' });
  return `<section class="pocket-step"><p>${esc(step.detail)}</p>${cta}</section>`;
}

function today(s) {
  const mail = s.inbox.find(m=>!m.read && (m.folder || 'inbox') === 'inbox');
  const chat = s.chatMessages.findLast(m=>!m.mine && !m.read);
  const active = s.phase === 'playing', step = active && managerNextStep(s);
  return `${incoming(s)}${homeLink(s)}
    ${step && !step.continueOnly ? `<section class="pocket-step"><b>${esc(step.title)}</b><p>${esc(step.detail)}</p>${step.cta}</section>` : ''}
    ${!active && s.phase !== 'ending' ? applications(s) : ''}
    ${active && chat ? link('chat',chat.sender,'chat',chat.channel,chatBody(s,chat)) : ''}
    ${mail ? link('mail', mailSender(s,mail),'mail',mail.id,mailSubject(s,mail)) : ''}
    ${active ? `<section class="pocket-plan">${planList(s)}${continueButton(s)}</section>` : ''}
    ${active ? link('calendar',t('Calendar'),'clock') + link('life',t('Life.exe'),'heart') : ''}`;
}

const memoryTitle = () => tr('Things that never made the CV', '简历上没写的事');
function moment(s, index, removable) {
  const e = s.history[index], pins = s.pinnedMoments || [], pinned = pins.includes(index);
  const label = pinned ? tr('Unpin', '取消收藏') : tr('Pin', '收藏');
  return `<article class="pocket-log ${pinned ? 'pinned' : ''}">
    <div><small>${esc(entryDate(e))}</small>${esc(entryText(s,e))}</div>
    ${removable ? btn(label, 'pin-moment', { id:index, cls:'small', disabled:!pinned && pins.length >= MAX_MOMENTS,
      attrs:`aria-pressed="${pinned}"` }) : ''}</article>`;
}

export function pinnedTranscript(s) {
  const pins = s.pinnedMoments || [];
  return `<section class="pocket-pins"><b>${memoryTitle()}</b>
    ${pins.slice().sort((a,b)=>a-b).map(i => moment(s,i,false)).join('')}
    ${btn(pins.length ? tr('Edit in My file', '去「我的档案」改收藏') : tr('Choose up to three moments', '最多收藏三个瞬间'), 'open',
      { app:'pocket', attrs:'data-page="record"' })}</section>`;
}

function myFile(s) {
  const pins = s.pinnedMoments || [], groups = new Map();
  for (let i = s.history.length-1; i >= 0; i--) {
    const e = s.history[i];
    if (e.routine) continue;
    const key = e.phase === 'ending' || e.phase === 'epilogue' ? 'end'
      : e.phase === 'playing' ? Math.floor(e.month / 12) + 1 : 'apply';
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(i);
  }
  return `${statement(s,true)}${identity(s)}${inheritedNote(s)}${homeLink(s)}
    <section class="pocket-pins"><b>${memoryTitle()} · ${pins.length}/${MAX_MOMENTS}</b>
      <small role="status">${pins.length === MAX_MOMENTS ? tr('Unpin a moment to make room.', '取消一条收藏就能腾出位置。')
        : tr('Pin up to three moments to your final transcript.', '收藏最多三个瞬间，夹进最后的成绩单。')}</small>
      ${pins.length ? `<details data-disclosure="pinned"><summary>${tr('Pinned moments','已收藏的瞬间')}</summary>
        ${pins.map(i=>moment(s,i,true)).join('')}</details>` : ''}</section>
    ${Array.from(groups, ([key, rows], i) => {
      const label = key === 'end' ? tr('Afterwards','后来') : key === 'apply' ? tr('Applications','申请季') : tr(`Year ${key}`,`博${key}`);
      return `<details class="file-year" data-disclosure="file-${key}" ${i ? '' : 'open'}><summary>${label} · ${rows.length}</summary>
        ${rows.map(j=>moment(s,j,true)).join('')}</details>`;
    }).join('')}`;
}

export function pocket(s, ui) {
  const tabs = ['today','night',...(s.phase==='playing' && ui.buddyEnabled !== false && buddy(s) ? ['buddy'] : []),'record'];
  const tab = tabs.includes(ui.pocketTab) ? ui.pocketTab : 'today', st = s.player.stats;
  return `<div class="pocket"><header><b>${esc(dateLabel(s))}</b> <span>${t('Hope')} ${Math.round(st.hope)} · ${t('Energy')} ${Math.round(st.energy)}</span></header>
    <nav>${tabs.map(id=>`<button data-action="pocket-tab" data-id="${id}" aria-pressed="${id===tab}">${tabName(id)}${id==='night' && !nightWait(s) ? ' ●' : ''}</button>`).join('')}</nav>
    ${tab==='night' ? nightThread(s)+homeLink(s) : tab==='buddy' ? buddyThread(s)+homeLink(s) : tab==='record' ? myFile(s) : today(s)}
  </div>`;
}

export function nightCollection(meta) {
  const found = lines.filter((_,i)=>meta.nightItems?.includes(i));
  if (!found.length) return '';
  return `<section class="night-collection"><b>${service()} · ${found.length}/${lines.length}</b>
    <div>${lines.map((line,i)=>`<span>${found.includes(line) ? souvenir(line)+' · '+local(line.name) : icon('mail',20)+' ???'}</span>`).join('')}</div></section>`;
}

export function outgoingNote(s, meta) {
  return `<section class="next-note"><b>${tr('Leave something for the next applicant', '给下一位申请者留点东西')}</b>
    <p>${tr('Choose one for the next run on this device.', '选一件留给下一局。只有这台设备上的玩家能收到。')}</p>
    <div>${deskNotes.map((note,id) => {
      const selected = meta.nextNote?.from === s.player.name && meta.nextNote.id === id;
      return btn(`${icon(selected ? 'check' : note.icon,20)} ${local(note.label)}`, 'leave-note', { id, attrs:`aria-pressed="${selected}"` });
    }).join('')}</div>
    ${meta.nextNote ? `<p role="status">${tr('Sealed','已封存')} · ${esc(meta.nextNote.from)}<br>${local(deskNotes[meta.nextNote.id].body)}</p>` : ''}
  </section>`;
}

export function inheritedNote(s) {
  if (!s.deskNote) return '';
  const { from, id, kept } = s.deskNote, note = deskNotes[id];
  const canKeep = !kept && s.phase === 'prep';
  return `<section class="inherited-note">
    <small>${tr('From the previous file','上一局的玩家留给你的礼物')} · ${esc(from)}</small>
    <b>${icon(note.icon,20)} ${local(note.label)}</b><p>${local(note.body)}</p>
    ${canKeep ? btn(`${tr('Keep it','收下')} · ${changes(nightPreview(s,note.effects))}`, 'keep-note') : ''}
  </section>`;
}
