import { pocket, pocketName, reveal, incoming, inheritedNote } from './pocket.js';
import { storyApp, storyName, storyScene, examPace, quickConference } from './story.js';
import { sealedPaper } from '../data/story.js';
import { sealedDesk } from './paper-mail.js';
import { nightWait } from '../engine/nightline.js';
import { activityPauseDialog } from './activity.js';
import { esc, btn, titlebar, menubar, statusbar, tag, money, fillBand, stamp } from './helpers.js';
import { accessibilityDialog } from './accessibility.js';
import { icon, appDefs } from './icons.js';
import { monthOf } from '../data/calendar.js';
import { SHORT_DISCLAIMER } from '../data/names.js';
import { lastName, noticeText } from '../engine/state.js';
import { fixtures, fixtureOrder } from '../data/desk.js';
import { MODES } from '../engine/advisor.js';
import { advisorPresence } from '../engine/conversation.js';
import { managerApp, reportDialog } from './apps/manager.js';
import { mailApp } from './apps/mail.js';
import { chatApp } from './apps/chat.js';
import { browserApp } from './apps/browser.js';
import { portalApp } from './apps/portal.js';
import { calendarApp } from './apps/calendar.js';
import { statusApp, sideStatus } from './apps/status.js';
import { lifeApp } from './apps/life.js';
import { scholarApp } from './apps/scholar.js';
import { tripScreen } from './apps/trip.js';
import { commencementScreen, epilogueScreen } from './apps/commencement.js';
import { cities as conferenceCities } from '../data/conference.js';
import { setupWizard, endingApp, collectionApp, aboutDialog, tipsDialog, confirmDialog, shutdownDialog, savesDialog } from './screens.js';
import { gradApply, threadDialog } from './apps/gradapply.js';
import { sceneDialog, scenePauseDialog, milestoneDialog, pushbackDialog, lectureDialog, benchDialog, crisisDialog, vivaDialog, clusterDialog, patentDialog, summonsDialog, photoDialog, boardDialog, decisionDialog, offerDialog } from './scenes.js';
import { t, languages, getLanguage } from '../i18n/index.js';

// Objects at the edge of the screen. No labels, no badges, no tooltips that give them away, and
// nothing anywhere else in the interface ever refers to them.
const FIXTURE_ART = {
  plant: '<i class="dp-pot"></i><i class="dp-leaf a"></i><i class="dp-leaf b"></i><i class="dp-leaf c"></i>',
  chair: '<i class="dc-back"></i><i class="dc-seat"></i><i class="dc-post"></i><i class="dc-base"></i>',
  fridge: '<i class="df-body"></i><i class="df-split"></i><i class="df-handle"></i>',
  board: '<i class="db-frame"></i><i class="db-mark a"></i><i class="db-mark b"></i><i class="db-tray"></i>',
};
const deskFixture = (s, id) => {
  const f = fixtures[id];
  const st = s[f.slot];
  const fresh = st && st.lastWeek === s.month * 4 + (s.week || 0);
  const cls = ['desk-fixture', `dk-${id}`, st?.found ? 'known' : '',
    id === 'chair' && !fresh ? 'lowered' : '', id === 'fridge' && st?.thrown ? 'cleared' : ''].filter(Boolean).join(' ');
  return `<button class="${cls}" data-action="fixture" data-id="${id}" aria-label="${esc(t(f.label))}" title="">${FIXTURE_ART[id]}</button>`;
};

// What is actually under File, Edit, View and Help. Everything here does something; nothing here
// is decoration. The register is the operating system's, not the game's.
function windowMenus(s, ui, meta, playing) {
  const size = meta.settings.textSize ?? 1;
  return [
    { id: 'file', label: t('File'), items: [
      { label: t('New applicant…'), action: 'new-run', hint: t('Ends this run') },
      { label: t('Save now'), action: 'save-now', disabled: !playing, hint: t('It autosaves anyway') },
      { label: t('Saved runs…'), action: 'saves', hint: t('Load, overwrite, delete') },
      { label: getLanguage()==='zh'?'回到故事界面':'Story view', action: 'journey-reader' },
      { sep: true },
      { label: t('Close window'), action: 'minimize', disabled: !playing },
      { label: t('Exit to Setup'), action: 'to-wizard' },
    ] },
    { id: 'edit', label: t('Edit'), items: [
      { label: t('Copy the seed'), action: 'copy-seed', disabled: !s, hint: s ? String(s.seed) : '' },
      { label: t('Copy this month’s notes'), action: 'copy-notes', disabled: !playing },
      { sep: true },
      { label: t('Mark all mail read'), action: 'read-all-mail', disabled: !playing || !s?.inbox?.some(m => !m.read) },
    ] },
    { id: 'view', label: t('View'), items: [
      { label: t('Bigger text'), action: 'text-size', id: 'up', disabled: size >= 4 },
      { label: t('Smaller text'), action: 'text-size', id: 'down', disabled: size <= 0 },
      { sep: true },
      { label: t('Sound'), action: 'sound', checked: !!meta.settings.sound },
      { label: t('Quiet desktop'), action: 'quiet', checked: !!meta.settings.quiet },
      { sep: true },
      { label: t('中文 / English'), action: 'lang-toggle' },
    ] },
    { id: 'help', label: t('Help'), items: [
      { label: t('Tips…'), action: 'tips' },
      { label: t('Achievements & discoveries'), action: 'collection' },
      { sep: true },
      { label: t('About Academic OS'), action: 'about' },
    ] },
  ];
}

const reminders = () => [t('You cannot optimize your way out of being a person.'), t('A finished project is a contribution. A perfect project is a rumor.'), t('Reply to the collaborator. (You will not.)'), t('Buy milk. Cite milk.'), t('The deadline is not a person. It cannot be disappointed in you.'), t('Water the plant. Water yourself.')];

export function bootScreen() {
  return `<div class="boot" data-action="boot-skip"><div><div class="logo">ACADEMIC OS</div><div class="lines"><span>${t('Checking memory ........ 640K (should be enough)')}</span><span>${t('Loading potential ........ OK')}</span><span>${t('Locating funding ......... pending')}</span><span>${t('Mounting /home/student ... OK')}</span><span>${t('Work-life balance ........ not found')}</span><span>${t('Starting desktop ......... ')}</span></div></div><div class="hint">${t('Click anywhere to skip.')}</div></div>`;
}

function windowTitle(s, ui) {
  if (ui.screen === 'home') return [t('Academic OS Setup'), 'wizard'];
  if (ui.screen === 'collection') return [t('Achievements & discoveries'), 'star'];
  if (ui.app === 'story' && appAvailable(s,'story')) return [storyName(), 'book'];
  if (ui.app === 'pocket' && !['trip', 'commencement', 'epilogue'].includes(s?.stage)) return [pocketName(), 'phone'];
  if (['prep', 'application', 'interviews', 'admissions'].includes(s?.phase)) {
    const early = { mail: [t('Mail'), 'mail'], browser: ['Netscope', 'browser'], life: ['Life.exe', 'heart'], scholar: ['Gaggle Scholar', 'book'] }[ui.app];
    return early || ['GradApply 98', 'doc'];
  }
  if (s?.phase === 'ending') return [t('Transcript — {name}', { name: s.player.name }), 'doc'];
  if (s?.stage === 'commencement') return [s.thesis?.deferred ? t('Degree conferred') : t('Commencement'), 'star'];
  if (s?.stage === 'epilogue') return [t('After — {name}', { name: s.player.name }), 'doc'];
  if (s?.stage === 'trip' && s.trip) return [t('{venue} — {city}', { venue: s.trip.venueName, city: t(conferenceCities[s.trip.cityId]?.name || '') }), 'plane'];
  const def = appDefs.find(a => a[0] === ui.app) || appDefs[0];
  return [t(def[2]), def[1]];
}

// A transcript can also belong to a person who never enrolled.
const personalApps = ['mail', 'browser', 'life', 'scholar', 'pocket'];
export function appAvailable(s, id) {
  if (!s || ['trip', 'commencement', 'epilogue'].includes(s.stage)) return false;
  if (id === 'story') return !['epilogue','ending'].includes(s.phase);
  if (s.phase === 'playing') return true;
  if (s.phase === 'ending') return !!s.program || id === 'dashboard' || personalApps.includes(id);
  return ['prep', 'application', 'interviews', 'admissions'].includes(s.phase) && personalApps.includes(id);
}

function content(s, ui, meta, saved, notices) {
  if (ui.screen === 'home' || !s && ui.screen !== 'collection') return setupWizard(ui, meta, saved, notices);
  if (ui.screen === 'collection') return collectionApp(meta, s);
  ui = { ...ui, buddyEnabled:meta.settings.buddy !== false };
  if (ui.app === 'story' && appAvailable(s,'story')) return storyApp(s, ui);
  if (ui.app === 'pocket' && !['trip', 'commencement', 'epilogue'].includes(s.stage)) return pocket(s, ui);
  // Personal apps stay accessible throughout application season.
  if (['prep', 'application', 'interviews', 'admissions'].includes(s.phase)) {
    const early = { mail: mailApp, browser: browserApp, life: lifeApp, scholar: scholarApp }[ui.app];
    if (early) return early(s, ui);
    const intro = ui.revealSeed === s.seed && s.phase === 'prep';
    return (intro ? reveal(s) : s.nightLine?.length ? incoming(s) : '') + (s.phase === 'prep' && !s.deskNote?.kept ? inheritedNote(s) : '') + gradApply(s, ui);
  }
  if (s.phase === 'epilogue') return epilogueScreen(s, ui);
  if (s.phase === 'ending' && (!ui.app || ui.app === 'dashboard' || !appAvailable(s, ui.app))) return endingApp(s, meta);
  if (s.stage === 'trip' && s.trip) return (ui.app === 'story' ? quickConference(s,ui) : '') + tripScreen(s, { ...ui, selfPaced: !!meta.settings.selfPaced });
  if (s.stage === 'commencement' && s.cv) return commencementScreen(s, ui);
  if (s.stage === 'epilogue' && s.epilogue) return epilogueScreen(s, ui);
  const ping = ui.app === 'dashboard' && s.nightLine?.length && s.phase === 'playing' ? incoming(s) : '';
  return ping + { dashboard: managerApp, mail: mailApp, chat: chatApp, browser: browserApp, portal: portalApp, calendar: calendarApp, life: lifeApp, scholar: scholarApp, status: statusApp }[ui.app || 'dashboard'](s, ui);
}

// A compact copy of the vitals for viewports where the sidebar is hidden. Same bands as the bars,
// one row, no extra density at desktop width — the CSS hides it above 1120px.
function vitalsPane(s) {
  const st = s.player.stats;
  const cell = (label, v) => `<b class="vit ${fillBand(v)}">${esc(label)} ${Math.round(v)}</b>`;
  return `<span class="vitals-mini">${cell(t('Hope'), st.hope)}${cell(t('Energy'), st.energy)}${cell(t('Health'), st.health)}<b class="vit ${st.money < 300 ? 'b-low' : 'b-ok'}">${esc(money(st.money))}</b></span>`;
}

export function shell(run, ui, meta, saved, notices = []) {
  const s = run;
  if (ui.screen === 'boot') return bootScreen();
  const playing = ui.screen === 'game' && s?.phase === 'playing' && !['trip', 'commencement', 'epilogue'].includes(s?.stage);
  // After the run ends the desktop stays open: the archive is the point of having played.
  const archived = ui.screen === 'game' && s?.phase === 'ending';
  const canOpen = playing || archived;
  const applying = ui.screen === 'game' && ['prep', 'application', 'interviews', 'admissions'].includes(s?.phase);
  const openable = id => ui.screen === 'game' && appAvailable(s,id);
  const reading = ui.app === 'story' && openable('story');
  if (reading && sealedPaper(s)) return sealedDesk(s,meta.settings.quiet);
  const [title, ic] = windowTitle(s, ui);
  const stress = playing ? s.player.hidden.stress : 0;
  const health = playing ? s.player.stats.health : 100;
  const season = playing ? monthOf(s.month) : 9;
  const unreadMail = s?.inbox.filter(m => !m.read).length || 0;
  const unreadChat = s?.chatMessages.filter(m => !m.read && !m.mine).length || 0;
  const openReq = s?.requests?.filter(r => r.status === 'open').length || 0;
  const currentApp = ui.screen === 'game' ? (applying && !openable(ui.app) ? 'gradapply' : ui.app || 'dashboard') : null;
  const navApp = id => {
    if ((applying || archived) && !openable(id)) return '';
    const [, appIcon, label] = appDefs.find(app => app[0] === id);
    const active = openable(id) && currentApp === id;
    return `<button class="desk-icon ${active ? 'active' : ''}" data-action="open" data-app="${id}" ${active ? 'aria-current="page"' : ''} ${openable(id) ? '' : 'disabled'} title="${esc(t(label))}">${icon(appIcon, 24)}<span>${esc(t(label))}</span>${id === 'mail' && unreadMail ? `<b class="badge">${unreadMail}</b>` : ''}${id === 'chat' && unreadChat ? `<b class="badge" title="${esc(t('{n} unread message(s)', { n: unreadChat }))}">${unreadChat}</b>` : ''}${id === 'chat' && !unreadChat && openReq ? `<b class="badge req" title="${esc(t('{n} open request(s) from your advisor', { n: openReq }))}">!</b>` : ''}</button>`;
  };
  const navGroup = (label, apps) => `<div class="workspace-nav-group"><div class="workspace-nav-label">${esc(label)}</div>${apps.map(navApp).join('')}</div>`;
  const workspaceNav = `<div class="workspace-brand">${icon('computer', 24)}<div><b>ACADEMIC OS</b><small>${t('Your workspace')}</small></div></div>
    ${openable('story') ? `<div class="workspace-nav-group story-nav"><button class="desk-icon ${reading ? 'active' : ''}" ${reading ? 'aria-current="page"' : ''} data-action="open" data-app="story">${icon('book',24)}<span>${storyName()}</span></button></div>` : ''}
    ${applying ? `<div class="workspace-nav-group"><button class="desk-icon ${currentApp === 'gradapply' ? 'active' : ''}" ${currentApp === 'gradapply' ? 'aria-current="page"' : ''} data-action="open" data-app="gradapply" title="GradApply 98">${icon('doc', 24)}<span>GradApply</span></button></div>` : ''}
    ${applying || canOpen ? `<div class="workspace-nav-group pocket-nav"><button class="desk-icon ${currentApp === 'pocket' ? 'active' : ''}" ${currentApp === 'pocket' ? 'aria-current="page"' : ''} data-action="open" data-app="pocket">${icon('phone',24)}<span>${pocketName()}</span>${!nightWait(s) ? '<b class="badge">1</b>' : ''}</button></div>` : ''}
    ${navGroup(t('Your work'), ['dashboard', 'browser', 'scholar'])}
    ${navGroup(t('People'), ['mail', 'chat'])}
    ${applying || (archived && !s.program) ? '' : navGroup(t('Campus'), ['portal', 'calendar'])}
    <div class="workspace-nav-group"><div class="workspace-nav-label">${t('Personal')}</div>${['life', 'status'].map(navApp).join('')}<button class="desk-icon ${ui.screen === 'collection' ? 'active' : ''}" ${ui.screen === 'collection' ? 'aria-current="page"' : ''} data-action="collection" title="${esc(t('Achievements & discoveries'))}">${icon('star', 24)}<span>${t('Trophy Case')}</span></button></div>`;
  const menuRight = playing ? `${esc(stamp(s))}${s.tempo === 'week' ? ` · ${t('wk {n}', { n: Math.min(4, s.week + 1) })}` : ''}` : ui.screen === 'home' ? t('Your story starts here.') : applying ? esc(stamp(s)) : '';
  const isWizard = ui.screen === 'home' || (!s && ui.screen !== 'collection');
  const mode = playing ? MODES[s.advisorMode?.id || 'normal'] : null;
  const trayDate = playing ? esc(stamp(s)) : ui.screen === 'home' ? t('September 2027') : s ? esc(stamp(s)) : '09:41';
  // The tint is the only place stress is ever shown, so it has to be monotonic: worse stress or
  // worse health may never produce a lighter screen than a milder state did. Compose both,
  // taking the worse of each channel, rather than letting two CSS `filter` rules fight.
  const sat = Math.min(stress > 70 ? .35 : stress > 45 ? .6 : 1, health < 30 ? .45 : health < 50 ? .75 : 1);
  const bright = Math.min(stress > 70 ? .94 : 1, health < 30 ? .93 : health < 50 ? .99 : 1);
  const tint = meta.settings.quiet || (sat === 1 && bright === 1) ? '' : ` style="filter: saturate(${sat}) brightness(${bright})"`;
  return `<div class="desktop ${isWizard ? 'in-setup' : applying ? 'applying' : ''} season-${season} ${stress > 70 ? 'frayed' : stress > 45 ? 'stressed' : ''} ${health < 30 ? 'unwell' : health < 50 ? 'rundown' : ''} ${meta.settings.quiet ? 'quiet' : ''}"${tint}>
  <div class="award-host" data-award-host aria-live="polite"></div>
  <div class="desk-host" data-desk-host aria-live="polite"></div>

  <nav class="desktop-icons workspace-nav" aria-label="${esc(t('Desktop'))}">${workspaceNav}</nav>
  <main class="workspace ${playing && !reading ? '' : 'no-side'} ${reading ? 'reading-story' : ''}">
    <section class="window ${ui.minimized ? 'minimized' : ''} ${isWizard ? 'wizard-window' : ''}" aria-label="${esc(title)}">${titlebar(esc(title), ic)}${menubar(windowMenus(s, ui, meta, playing), menuRight, ui.menu)}<div class="client" style="${isWizard ? 'padding:0;display:grid;grid-template-rows:minmax(0,1fr) auto' : ''}">${content(s, ui, meta, saved, notices)}</div>${statusbar([ui.saveError ? '⚠ ' + esc(ui.saveError) : playing ? esc(noticeText(s)) : t(SHORT_DISCLAIMER), playing ? vitalsPane(s) : '', s && !isWizard ? t('Seed {seed}', { seed: s.seed }) : `<span data-connection>${ui.cached ? t('Offline ready') : t('On this device')}</span>`, ui.saveError ? t('Not saved') : t('Autosave on')].filter(Boolean))}</section>
    ${playing && !reading ? `<aside class="sidebar"><div class="mini"><div class="titlebar"><span class="tb-title">${icon('status', 14)}<span>${esc(s.player.name)}</span></span></div><div class="body">${sideStatus(s)}</div></div>
    <div class="mini"><div class="titlebar"><span class="tb-title">${icon('user', 14)}<span>${t('Prof. {name}', { name: lastName(s.advisor.name) })}</span></span></div><div class="body"><div class="presence ${['checkedOut', 'traveling'].includes(s.advisorMode?.id) ? 'off' : s.advisorMode?.id === 'grant' ? 'away' : s.advisorMode?.id === 'pressed' ? 'typing' : ''}"><i></i>${esc(advisorPresence(s))}</div><div class="small muted">${esc(t(mode.label))} · ${t('1:1s {cadence}', { cadence: t(s.cadence.oneOnOne) })}</div>${openReq ? `<div class="small" style="margin-top:4px">${tag(t('{n} open request(s)', { n: openReq }), 'warn')}</div>` : ''}<div class="row" style="margin-top:6px">${btn(t('Message'), 'open', { app: 'chat', cls: 'small' })}${btn(t('Requests'), 'open', { app: 'dashboard', cls: 'small link' })}</div></div></div>
    <div class="sticky"><span class="pin"></span>${esc(reminders()[(s.month + s.seed) % 6])}<small>— notes.txt</small></div>
    <div class="desk-fixtures">${fixtureOrder.map(id => deskFixture(s, id)).join('')}</div></aside>` : ''}
    ${ui.minimized ? `<div style="color:#fff;place-self:center;text-align:center">${t('Your desk is still here.')}<br><br>${btn(t('Restore window'), 'restore')}</div>` : ''}
  </main>
  <div class="watermark">${t('DOING SCIENCE.')}<br>${t('PROBABLY.')}</div>
  <footer class="taskbar">${btn(t('Reading & comfort'), 'accessibility', { cls: 'comfort-button' })}${btn(`${icon('wizard', 18)} ${t('Start')}`, 'start-menu', { cls: 'start' })}<span class="sep"></span>${btn(`${icon(ic, 16)} <span style="overflow:hidden;text-overflow:ellipsis">${esc(title)}</span>`, 'restore', { cls: `task ${ui.minimized ? '' : 'active'}` })}<div class="tray"><span class="tray-text" title="${esc(t('Text size'))}"><button data-action="text-size" data-id="down" ${(meta.settings.textSize ?? 1) <= 0 ? 'disabled' : ''} title="${esc(t('Smaller'))}">A−</button><button data-action="text-size" data-id="up" ${(meta.settings.textSize ?? 1) >= 4 ? 'disabled' : ''} title="${esc(t('Bigger'))}">A+</button></span><button data-action="sound" title="${meta.settings.sound ? esc(t('Sound on')) : esc(t('Sound off'))}">${icon(meta.settings.sound ? 'sound' : 'mute', 16)}</button>${playing && s.tempo === 'week' ? `<span title="${esc(t('Crunch: weeks pass one at a time'))}">${icon('coffee', 16)}</span>` : ''}<span class="date">${trayDate}</span></div></footer>
  ${ui.startMenu ? `<div class="start-menu"><div class="start-brand">ACADEMIC<small>OS</small></div><div class="start-items">${playing ? appDefs.map(([id, ic2, label]) => `<button data-action="open" data-app="${id}">${icon(ic2, 18)} ${t(label)}</button>`).join('') + '<hr>' : ''}<button data-action="home">${icon('wizard', 18)} ${t('Setup / Welcome')}</button><button data-action="collection">${icon('star', 18)} ${t('Achievements')}</button><button data-action="saves">${icon('folder', 18)} ${t('Saved runs')}</button><button data-action="tips">${icon('info', 18)} ${t('Tips')}</button><button data-action="about">${icon('info', 18)} ${t('About & disclaimer')}</button><hr>${languages.map(([id, label]) => `<button data-action="language" data-id="${id}">${icon('doc', 18)} ${getLanguage() === id ? '● ' : '○ '}${label}</button>`).join('')}<hr><button data-action="sound">${icon(meta.settings.sound ? 'sound' : 'mute', 18)} ${t('Sound')}: ${meta.settings.sound ? t('on') : t('off')}</button><button data-action="quiet">${icon('moon', 18)} ${t('Visual effects')}: ${meta.settings.quiet ? t('reduced') : t('on')}</button><div class="menu-stepper">${icon('doc', 18)} <span>${t('Text size')}</span><button data-action="text-size" data-id="down" title="${esc(t('Smaller'))}">A−</button><b>${esc(t(['Small', 'Normal', 'Large', 'Larger', 'Largest'][meta.settings.textSize ?? 1] || 'Normal'))}</b><button data-action="text-size" data-id="up" title="${esc(t('Bigger'))}">A+</button></div><hr><button data-action="new">${icon('paper', 18)} ${t('New run')}</button><button data-action="reset">${icon('trash', 18)} ${t('Reset save')}</button><button data-action="shutdown">${icon('computer', 18)} ${t('Shut down…')}</button></div></div>` : ''}
  <div class="balloons">${(ui.balloons || []).map(b => `<div class="balloon">${icon(b.icon || 'bell', 16)}<div><b>${esc(b.title)}</b>${esc(b.text)}</div><button class="x" data-action="dismiss-balloon" data-id="${b.id}" aria-label="${esc(t('Dismiss'))}">×</button></div>`).join('')}</div>
  ${ui.screen === 'game' && s?.event && !s?.pushback ? sceneDialog(s, reading ? storyScene(s) : null) : ''}${ui.screen === 'game' && s?.pushback ? pushbackDialog(s) : ''}${ui.screen === 'game' && s?.stage === 'minigame' && s?.minigame === 'lecture' ? lectureDialog(s, meta.settings) : ''}${ui.screen === 'game' && s?.stage === 'minigame' && s?.minigame === 'bench' ? benchDialog(s, meta.settings) : ''}${ui.screen === 'game' && s?.stage === 'minigame' && s?.minigame === 'viva' ? vivaDialog(s) : ''}${ui.screen === 'game' && s?.stage === 'minigame' && s?.minigame === 'cluster' ? clusterDialog(meta.settings) : ''}${ui.screen === 'game' && s?.stage === 'crisis' ? crisisDialog(s) : ''}${ui.screen === 'game' && s?.stage === 'summons' ? summonsDialog(s) : ''}${ui.screen === 'game' && s?.photo ? photoDialog(s) : ''}${ui.screen === 'game' && ui.board && s ? boardDialog(s) : ''}${ui.screen === 'game' && ui.decision && s ? decisionDialog(s, ui) : ''}${ui.screen === 'game' && ui.offer && s ? offerDialog(s, ui) : ''}${(ui.dialog === 'pause' || ui.comfortReturn === 'pause') && s ? scenePauseDialog(s) : ''}${(ui.dialog === 'activity-pause' || ui.comfortReturn === 'activity-pause') ? activityPauseDialog() : ''}${ui.saves ? savesDialog(ui.saves.slots, s, ui) : ''}${playing && !s.event && s.stage === 'plan' && s.patent && ['meetings', 'action'].includes(s.patent.stage) ? patentDialog(s) : ''}${ui.screen === 'game' && s && !s.event && ui.thread ? threadDialog(s, ui) : ''}${playing && !reading && s.stage === 'report' && !s.event ? reportDialog(s) : ''}${playing && s.stage === 'milestone' && !s.event ? milestoneDialog(s, reading && s.milestoneKind !== 'graduation' ? examPace(s) : '') : ''}
  ${ui.confirm ? confirmDialog(ui) : ''}${ui.dialog === 'accessibility' ? accessibilityDialog(meta.settings) : ''}${ui.dialog === 'about' ? aboutDialog() : ''}${ui.dialog === 'tips' ? tipsDialog(s) : ''}${ui.dialog === 'shutdown' ? shutdownDialog() : ''}
  </div>`;
}
