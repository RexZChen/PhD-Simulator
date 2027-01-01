import './ui/proof.css';
import { showPaper, replayPaper } from './ui/proof-film.js';
import { selectReport,editOpening,readReply,restoreReply } from './ui/proof-copy.js';
import { editSchoolPlan } from './engine/school-list.js';
import { openSchoolMap } from './ui/school-atlas.js';
import './styles.css';
import './ui/journey.css';
import './ui/pitch.css';
import { pitchRoom, pitchClock, pitchTimed } from './ui/pitch-room.js';
import { askForPitch } from './data/pitch.js';
import { editPitch, pitchTurn } from './engine/pitch.js';
import './ui/field.css';
import './ui/distinctions.css';
import { distinctionNotice,showDistinction } from './ui/distinctions.js';
import './ui/redraw.css';
import { redraw,canDive } from './engine/redraw.js';
import './ui/phone.css';
import './ui/phone-pages.css';
import './ui/phone-preview.css';
import './ui/passage.css';
import { boardingPass,replayRoute } from './ui/boarding.js';
import './ui/reel.css';
import { showApplicant } from './ui/applicant-photo.js';
import { showBuddy } from './ui/buddy-post.js';
import './ui/buddy-post.css';
import './ui/dashbox.css';
import { paintDash } from './ui/errand-art.js';
import { orderErrand } from './engine/errands.js';
import { playCut,pageCut,actionCut } from './ui/cut-ins.js';
import './ui/agenda.css';
import './ui/term-plans.css';
import './ui/school-atlas.css';
import { startRoutine,stopRoutine,changeRoutine } from './engine/routines.js';
import { routineReceipt } from './ui/term-plans.js';
import { tr } from './ui/reader-text.js';
import './ui/daily.css';
import './ui/app-fan.css';
import './ui/app-shelf.css';
import './ui/car-app.css';
import './ui/life-app.css';
import './ui/pet-app.css';
import { lifeCards,lifeIds,stampGroups } from './data/life-album.js';
import { canWear, stampIds } from './data/album.js';
import { paintFittings, celebrateStamps, foundStamps } from './ui/album.js';
import './ui/album.css';
import './ui/objectives.css';
import './ui/temperament.css';
import './ui/decision-reveal.css';
import './ui/scratch.css';
import { bindScratch } from './ui/scratch.js';
import './ui/application-pass.css';
import { delegateApplications } from './engine/application-pass.js';
import { showDecision, newBest } from './ui/decision-reveal.js';
import { showTransition, replayTransition } from './ui/transitions.js';
import './ui/transitions.css';
import './ui/venue-calendar.css';
import './ui/calendar-views.css';
import './ui/student-store.css';
import './ui/grocery-list.css';
import './ui/monthly-statement.css';
import './ui/oral.css';
import './ui/research-desk.css';
import { suggestedPitch, preparedTalk } from './ui/coffee-break.js';
import { editResearch, researchDesk } from './ui/research-desk.js';
import { mountOral } from './ui/oral.js';
import { replayExam } from './ui/oral-film.js';
import { syncInterviewClock } from './ui/interview-clock.js';
import './ui/interview-clock.css';
import './ui/circle.css';
import './ui/voices.css';
import { selectDay,contactDay,shiftDay,nextOpen,appDay,archiveRows } from './ui/agenda.js';
import { planAt, weekFor, monthFor } from './data/agenda.js';
import { setPlan, repeatPlan, movePlan } from './engine/agenda.js';
import { applyPreset } from './engine/agenda-presets.js';
import { fillWeeks, undoWeeks } from './engine/plan-series.js';
import { purchase } from './engine/pocket.js';
import { quickAction,boostChanges } from './engine/quick-actions.js';
import { shortcutsByStat } from './data/quick-actions.js';
import { showStat } from './ui/quick-actions.js';
import './ui/quick-actions.css';
import { showPassage } from './ui/passage.js';
import './ui/yearbook.css';
import './ui/pocket-reader.css';
import './ui/state-signals.css';
import './ui/cover-v3.css';
import './ui/campus.css';
import './ui/movie.css';
import './ui/town-view.css';
import './ui/degree-line.css';
import { growDegree,markReceipt } from './ui/degree-line.js';
import { openTown } from './ui/town-view.js';
import { screenMovie,movieClip } from './ui/campus-movie.js';
import { cutaway } from './ui/movie-script.js';
import { clockSpeed,campusDate } from './ui/campus-time.js';
import { progressCampus } from './engine/campus.js';
import { stateScene,stateChange } from './ui/state-signals.js';
import { fitReader,readingSurface,watchReader } from './ui/pocket-reader.js';
import { journeyScreen, needsSignature } from './ui/journey.js';
import { syncChoiceJump } from './ui/choice-jump.js';
import { savesDialog, confirmDialog } from './ui/save-dialogs.js';
import { rewind,forks } from './ui/rewind.js';
import { respond,phoneCue } from './ui/phone.js';
import { applyAppTask, handlesScene } from './engine/app-work.js';
import { services,unlockedPhones } from './data/phone.js';
import { syncFan,collapseFan,fanKeys } from './ui/app-fan.js';
import { shelfApps,newApps } from './ui/app-shelf.js';
import { petTap } from './ui/pet-app.js';
import { filterAppRows } from './ui/phone-pages.js';
import { downloadSouvenir } from './ui/souvenir.js';
import { downloadPDF } from './ui/yearbook-pdf.js';
import { downloadYearbook } from './ui/yearbook-poster.js';
import { paintTickets,saveTicket } from './ui/trip-tickets.js';
import { paintReader } from './ui/pixel-campus.js';
import { enterJourney, newJourney, leaveJourney, playPage, pendingTransition, journeyMoment } from './engine/journey.js';
import { storage as deviceStorage } from './platform/storage.js';
import { createRun, drawApplicant, recreateApplicant, chatBody, mailSubject, mailSender, requestText, noticeText, entryText } from './engine/state.js';
import { deliverDeskNote, leaveDeskNote } from './engine/nightline.js';
import { dispatch, prepareRun } from './engine/game.js';
import { enterStory, storyDispatch } from './engine/story.js';
import { previousDraft, sealedPaper, paperLetters } from './data/story.js';
import { buddy } from './engine/buddy.js';
import { loadSave, saveRun, resetSave, emptyMeta, listSlots, readSlot, writeSlot, deleteSlot } from './engine/save.js';
import { exportBackup, exportRunRescue, exportRecoveryOriginal, previewBackup, importBackup, BACKUP_MAX_BYTES } from './engine/backup.js';
import { backupError } from './ui/backups.js';
import { statementText } from './ui/statement.js';
import { captureFocus, restoreFocus, containDialogTab } from './ui/focus.js';
import { play, syncSound, bindAudio, wake } from './ui/sound.js';
import { soundtrack, changeAudio, speakerLabel } from './ui/soundtrack.js';
import { setAppLanguage } from './i18n/apply.js';
import { localizePeople } from './i18n/people.js';
import { streamText, stopStream, finishStream, isStreaming, composedText } from './ui/compose.js';
import { conditions as conditionDefs } from './data/life.js';
import { achievements } from './data/catalog.js';
import { esc, voiced, rollReadout } from './ui/helpers.js';
import { t, pauseProvenance, resumeProvenance, loadLanguage } from './i18n/index.js';
const conditionNames = Object.fromEntries(Object.entries(conditionDefs).map(([k, v]) => [k, v.name]));

const root = document.querySelector('#app');
const params=new URLSearchParams(location.search);
const trial=import.meta.env.DEV && params.has('demo') ? (await import('./dev/preview.js')).preview(params) : null;
const storage=trial?.storage || deviceStorage;
const loaded = loadSave(storage);
let run = loaded.run;
let meta = loaded.meta;
let desktop;
let oral;
let topicClock;
let movie;
let notices = [loaded.notice, loaded.error].filter(Boolean);
let ui = { screen: 'boot', wizardStep: 0, wizardChoice: run && run.phase !== 'ending' ? 'continue' : 'random', eula: false, app: 'dashboard', browserTab: 'overgrief', mailFolder: 'inbox', selectedMail: null, chatChannel: 'advisor', startMenu: false, minimized: false, confirm: null, dialog: null, balloons: [], saveError: loaded.error, effort: 'generic', contact: false };
ui.reader=!!trial || params.get('classic')!=='1';
if (ui.reader) ui.screen='home';
if(trial) {
  meta.settings.lang=trial.language;
  ui.trialMenu=trial.menu;
  if(trial.active) { ui.app='journey'; ui.screen='game'; }
}
let balloonId = 0;
let backupText = null, backupRead = 0;

async function readBackupFile(file) {
  const request = ++backupRead;
  backupText = null; ui.backupPreview = null;
  if (!file) return;
  if (file.size > BACKUP_MAX_BYTES) { ui.saveNote = backupError('too-large'); render(); return; }
  try {
    const text = await file.text();
    if (request !== backupRead || !ui.saves) return;
    const result = previewBackup(text);
    ui.saveNote = result.error ? backupError(result.error) : null;
    if (!result.error) { backupText = text; ui.backupPreview = { name: file.name, summary: result.summary }; }
  } catch { if (request !== backupRead || !ui.saves) return; ui.saveNote = backupError('invalid'); }
  render({ preserveScroll: false });
}
bindAudio(root);
function mixAudio() {
  const scene=ui.reader?root.querySelector('[data-scene]')?.dataset.scene:null;
  syncSound(meta.settings,soundtrack(run,scene,ui.screen));
}
function audioPreference(key,on) {
  changeAudio(meta.settings,key,on);
  saveMeta();
  mixAudio();
  if(meta.settings.sound) wake();
}
// Text size is a scale now, not a switch. Old saves carry a boolean; read it once and forget it.
if (meta.settings.textSize === undefined) meta.settings.textSize = meta.settings.largeText ? 2 : 1;   // 1 is Normal, not the floor
// The rungs the A−/A+ control moves between. Every font size in the stylesheet is a ratio of this,
// so a step here moves every word on screen — which is what the control always looked like it did.
export const TEXT_SIZES = [
  { id: 0, label: 'Small', px: 13 },
  { id: 1, label: 'Normal', px: 15 },
  { id: 2, label: 'Large', px: 17 },
  { id: 3, label: 'Larger', px: 19 },
  { id: 4, label: 'Largest', px: 22 },
];
function applyTextSize() {
  const step = TEXT_SIZES.find(x => x.id === meta.settings.textSize) || TEXT_SIZES[1];
  document.documentElement.style.setProperty('--base-font', `${step.px}px`);
}
applyTextSize();
const initialLanguage = meta.settings.lang || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');
let languageMissing = false;
try { await loadLanguage(initialLanguage); } catch { languageMissing = true; }
setAppLanguage(initialLanguage);
if (!meta.settings.lang) meta.settings.lang = initialLanguage;

// Timed dialogs: the bar in the DOM is the clock. When it empties, the moment closes.
let sceneTimer = null, sceneKey = null, scenePercent = 100;
function stopSceneTimer() { if (sceneTimer) clearInterval(sceneTimer); sceneTimer = null; sceneKey = null; }
function syncSceneTimer() {
  const el = document.querySelector('[data-scene-timer]');
  if (!el) { stopSceneTimer(); return; }
  if (ui.app === 'story' || meta.settings.untimedChoices || meta.settings.selfPaced) {
    stopSceneTimer();
    el.hidden = true;
    const note = el.nextElementSibling;
    if (note?.classList.contains('timer-note')) note.textContent = t('Take your time. Choose when you are ready.');
    return;
  }
  const key = el.dataset.sceneTimer + '|' + (run?.pushback?.id || run?.event || '');
  if (sceneTimer && sceneKey === key) {
    const bar = el.querySelector('[data-scene-bar]');
    if (bar) { bar.style.width = `${scenePercent}%`; bar.className = scenePercent < 30 ? 'low' : ''; }
    return;
  }
  stopSceneTimer();
  sceneKey = key;
  const total = Number(el.dataset.sceneTimer) * 1000;
  let left = total; scenePercent = 100;
  sceneTimer = setInterval(() => {
    if (document.hidden || ui.dialog || ui.confirm || ui.saves || desktop?.meetingArriving() || root.querySelector('dialog.reel[open]')) return;
    left -= 100;
    const bar = document.querySelector('[data-scene-bar]');
    if (!bar) { stopSceneTimer(); return; }
    const pct = Math.max(0, left / total) * 100; scenePercent = pct;
    bar.style.width = `${pct}%`;
    bar.className = pct < 30 ? 'low' : '';
    if (left <= 0) { stopSceneTimer(); perform({ type: 'HESITATE' }); }
  }, 100);
}
// The lecture runs itself once its dialog is on screen.
function syncLecture() {
  const on = ui.screen === 'game' && run?.stage === 'minigame' && run?.minigame === 'lecture';
  if (on && !desktop?.lectureRunning()) desktop.startLecture((run.seed + run.month * 7) >>> 0, r => perform({ type: 'LECTURE', ...r }), { selfPaced: !!meta.settings.selfPaced });
  if (!on && desktop?.lectureRunning()) desktop.stopLecture();
  if (on && desktop?.lectureRunning()) desktop.repaintLecture();
}
// Room 214, same lifecycle. It survives a re-render and does not restart on one.
function syncViva() {
  const on = ui.screen === 'game' && run?.stage === 'minigame' && run?.minigame === 'viva';
  if (on && !desktop.vivaRunning()) {
    // The establishing shot: who is in the room, what is booked, and whose third one of the week
    // this is. It is the first thing the day tells you and it belongs before anybody speaks.
    const exam = desktop.exams[run.viva.kind] || desktop.exams.prelim;
    desktop.startViva((run.seed + run.month * 31 + (run.milestones?.prelimAttempts || 0) * 7) >>> 0, run.viva.kind, run.player.skills,
      tally => {
        play('chime');
        perform({ type: 'VIVA', tally }, { preserveScroll: false });
        // And afterwards, the one who was assigned the difficult role is warm to you and asks about
        // your funding. Which lands only once the verdict is already in, so it goes after dispatch.
        if (tally.badCop) sceneNote(t(desktop.badCop.afterward));
      }, { selfPaced: !!meta.settings.selfPaced });
  }
  if (!on && desktop.vivaRunning()) desktop.stopViva();
  if (on && desktop.vivaRunning()) desktop.repaintViva();
  const onBench = ui.screen === 'game' && run?.stage === 'minigame' && run?.minigame === 'bench';
  if (onBench && !desktop?.benchRunning()) desktop.startBench((run.seed + run.month * 13) >>> 0, run.player.skills.research, run.player.stats.energy,
        tally => { run.stage = 'plan'; run.minigame = null; perform({ type: 'BENCH', tally }, { preserveScroll: false }); play('chime'); }, { selfPaced: !!meta.settings.selfPaced });
  if (!onBench && desktop?.benchRunning()) desktop.stopBench();
  if (desktop?.benchRunning()) desktop.repaintBench();
  const onCluster = ui.screen === 'game' && run?.stage === 'minigame' && run?.minigame === 'cluster';
  if (onCluster && !desktop.clusterRunning()) desktop.startCluster((run.seed + run.month * 17) >>> 0,
        result => { run.stage = 'plan'; run.minigame = null; perform({ type: 'CLUSTER', result }, { preserveScroll: false }); play('chime'); }, { selfPaced: !!meta.settings.selfPaced });
  if (desktop.clusterRunning()) desktop.repaintCluster();
  if (desktop.talkRunning()) desktop.repaintTalk();
  desktop.repaintQaTimer();
  if (!onCluster) { if (desktop.clusterRunning()) desktop.stopCluster(); }
}

// Achievements were a grey line in a log nobody re-reads. When a new one lands, stamp it on the
// screen for four seconds. Tracked here rather than in the run, because it is about this session's
// attention, not about the save.
let seenAwards = null;
let armTimer = null;          // the arming window on a destructive save action
function flashAwards() {
  if (!run) { seenAwards = null; return; }
  if (ui.app==='story' && sealedPaper(run)) return;
  const now = run.achievements || [];
  if (seenAwards === null) { seenAwards = new Set(now); return; }
  const fresh = now.filter(id => !seenAwards.has(id));
  for (const id of fresh) seenAwards.add(id);
  if (!fresh.length || meta.settings.quiet) return;
  const host = document.querySelector('[data-award-host]');
  if (!host) return;
  const earned = fresh.map(id => achievements[id]).filter(Boolean);
  if (!earned.length) return;
  const el = document.createElement('div');
  el.className = 'award-toast';
  el.innerHTML = `<button class="award-dismiss" data-action="dismiss-award" aria-label="${esc(t('Dismiss'))}">×</button><b>${t('Achievement unlocked')}</b><span>${earned.map(a => esc(t(a.name))).join(' · ')}</span><small>${earned.length === 1 ? esc(t(earned[0].desc)) : esc(t('{n} achievements added to your collection.', { n: earned.length }))}</small>`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 6500);
  play('chime');
}

// Touching something on the desk says something back, and what it says is two or three sentences
// long. The status bar truncates at about seventy characters, which cut every one of them in half.
// So it lands on screen instead, in the same place achievements do, and wraps.
// The dice, at the moment they land. It also lives in the monthly report, but by then the scene
// that produced it is four screens away.
function showRoll(r) {
  const host = document.querySelector('[data-desk-host]');
  if (!host || !r) return;
  for (const old of host.querySelectorAll('.roll-toast')) old.remove();
  const el = document.createElement('div');
  el.className = 'roll-toast rolling';
  el.innerHTML = rollReadout(r);
  host.appendChild(el);
  const pin = el.querySelector('.roll-pin');
  const out = el.querySelector('.roll-out');
  const outHtml = out ? out.innerHTML : '';
  if (out) out.innerHTML = `<span class="roll-tick">${t('rolling…')}</span>`;
  // ~900ms of the number moving, then it lands. Long enough to watch, short enough that the
  // sixtieth time you see it is not an imposition.
  const start = performance.now(), dur = 900;
  const tick = now => {
    const t0 = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - t0, 3);
    const at = t0 < 1 ? (17 + ((now - start) / 40 * 37) % 66) * (1 - ease) + r.draw * ease : r.draw;
    if (pin) pin.style.left = `${Math.max(0, Math.min(100, at))}%`;
    if (out && t0 < 1) out.innerHTML = `<span class="roll-tick">${Math.round(at)}</span>`;
    if (t0 < 1) requestAnimationFrame(tick);
    else {
      el.className = `roll-toast landed ${r.success ? 'won' : 'lost'}`;
      if (out) out.innerHTML = outHtml;
      play(r.success ? 'chime' : 'click');
    }
  };
  requestAnimationFrame(tick);
  setTimeout(() => el.remove(), 7000);
}

// Copy, from a menu that says Copy. Falls back silently rather than throwing in a sandbox.
function copyText(text) {
  if (!text) return;
  try { navigator.clipboard?.writeText(text); } catch { /* no clipboard here */ }
}
function downloadText(text, filename, type) {
  const url = URL.createObjectURL(new Blob([text],{type}));
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60_000);
}

function deskNote(text) {
  note('[data-desk-host]', text);
}
// The same note, on the one layer that is above a dialog. Every scene in this game is a `.modal` at
// z-index 20 and the desk host sits at 6, so a line raised from inside Room 214 through deskNote is
// read — if at all — through a black overlay. The award host is the only host above the modals.
function sceneNote(text) {
  note('[data-award-host]', text);
}
function note(hostSel, text) {
  const host = document.querySelector(hostSel);
  if (!host || !text) return;
  for (const old of host.querySelectorAll('.desk-note')) old.remove();
  const el = document.createElement('div');
  el.className = 'desk-note';
  el.innerHTML = voiced(text);
  host.appendChild(el);
  setTimeout(() => el.remove(), 9000);
}

// Conversations read downward. The thread panes are rebuilt from scratch on every render, which
// reset them to the top and left the newest message below the fold for the whole exchange.
function followThreads() {
  for (const log of document.querySelectorAll('.thread-log, .chat-log, .mail-thread')) {
    log.scrollTop = log.scrollHeight;
  }
}

root.addEventListener('input',e=>{
  if(e.target.matches('[data-app-search]')) filterAppRows(e.target);
});

let stopScratch;
function render({ restoreTyping = false, preserveScroll = true, fresh = false } = {}) {
  stopScratch?.();
  const oldDegree=root.querySelector('.v-degree');
  movie?.stop();
  movie=null;
  topicClock?.stop();
  topicClock=null;
  oral?.close();
  oral=null;
  // Opening a tool resets its disclosures. It is still the same paper.
  const reply=ui.reader && (!fresh || ['agenda','wallet','feed'].includes(ui.readerPanel))?readReply(root):null;
  const choiceScroll=preserveScroll?document.querySelector('.v-campus .j-content')?.scrollTop:0;
  const readerScroll=preserveScroll?readingSurface(document.querySelector('.reader'))?.scrollTop:0;
  const sheetScroll=preserveScroll?document.querySelector('.j-sheet-body')?.scrollTop:0;
  if (!ui.reader && run?.journey?.active && ui.screen==='game') {
    if(pendingTransition(run)) return setPresentation(true,true);
    leaveJourney(run);
    if(sealedPaper(run)) { enterStory(run); ui.app='story'; }
  }
  const previousFocus = captureFocus();
  const previousDock = document.querySelector('.workspace-nav');
  const dockOffset = previousDock?.scrollLeft || 0;
  const previousApp = previousDock?.querySelector('.active')?.dataset.app;
  // Disclosures are interface state: preserve the player's choice across full renders.
  ui.disclosures ||= {};
  if (!fresh) for (const panel of document.querySelectorAll('details[data-disclosure]')) ui.disclosures[panel.dataset.disclosure] = panel.open;
  const scroll = preserveScroll ? (document.querySelector('.client')?.scrollTop || 0) : 0;
  const modalScroll = preserveScroll ? (document.querySelector('.dialog .body')?.scrollTop || 0) : 0;
  // Rendering calls t() thousands of times; none of it is text the run stores, so keep it
  // out of the provenance buffer.
  const presented=ui.reader && run?preparedTalk(run):run;
  pauseProvenance();
  try {
    const turn=ui.readerPanel==='pitch' && run?.topicDesk && pitchTurn(run);
    if(!turn && ui.readerPanel==='pitch') ui.readerPanel=null;
    root.innerHTML = (ui.reader ? journeyScreen(presented,ui,meta,notices)
      + (ui.saves ? savesDialog(ui.saves.slots,run,ui) : '')
      + (ui.confirm ? confirmDialog(ui) : '') : desktop.shell(run,ui,meta,loaded.run,notices))
      + (turn?pitchRoom(run,turn,meta.settings):'')
      + (ui.readerPanel==='research'?researchDesk(run,ui.research,meta.settings):'');
    restoreReply(root,reply);
    localizePeople(root,run);
  } finally { resumeProvenance(); }
  for (const panel of document.querySelectorAll('details[data-disclosure]')) {
    if (Object.hasOwn(ui.disclosures, panel.dataset.disclosure)) panel.open = ui.disclosures[panel.dataset.disclosure];
  }
  const client = document.querySelector('.client');
  if (client && preserveScroll) client.scrollTop = scroll;
  const dock = document.querySelector('.workspace-nav');
  if (dock && dock.scrollWidth > dock.clientWidth) {
    dock.scrollLeft = dockOffset;
    const active = dock.querySelector('.active');
    if (active && active.dataset.app !== previousApp) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const body = document.querySelector('.dialog .body'); if (body) body.scrollTop = modalScroll;
  mixAudio();
  watchReader(root);
  if(!ui.readerPanel && !ui.saves && !ui.confirm && !ui.dialog)
    stopScratch=bindScratch(root,run,meta.settings,button=>{
      if(!button?.isConnected || ui.readerBusy || !sealedPaper(run)) return;
      if(ui.reader && journeyMoment(run).token===button.dataset.turn) void advanceReader(button,{scratched:true});
      else if(!ui.reader && ui.app==='story') perform({type:'STORY',id:'read-paper'},{scratched:true});
    });
  paintReader(ui.screen==='game'?run:null,meta.settings);
  movie=screenMovie(root,run,ui,meta.settings,finishClip);
  if(ui.receiptCut && !ui.readerPanel) {
    const {state,kind}=ui.receiptCut;
    ui.receiptCut=null;
    if(state===run && ui.reader && !movie) playCut(root,run,kind,meta.settings);
  }
  growDegree(root,oldDegree,meta.settings.quiet);
  if(ui.readerPanel==='album') paintFittings(root,run);
  if(ui.readerPanel==='extra' && ui.extra==='dash') paintDash(root,run,ui,meta.settings);
  if(ui.readerPanel==='atlas' || ui.readerPanel==='extra' && ui.extra==='trip') paintTickets(root,run);
  const reader=document.querySelector('.reader');
  if(reader && readerScroll) readingSurface(reader).scrollTop=readerScroll;
  const content=reader?.querySelector('.j-content');
  if(choiceScroll && content) content.scrollTop=choiceScroll;
  const sheet=document.querySelector('.j-sheet-body');
  if(sheet && sheetScroll) sheet.scrollTop=sheetScroll;
  followThreads();
  desktop?.syncMeetingArrival(run, ui.app === 'story' ? {...meta.settings, quiet:true} : meta.settings, () => !!(ui.dialog || ui.confirm || ui.saves));
  syncSceneTimer();
  syncChoiceJump(root,ui.reader && !ui.readerPanel && !ui.saves && !ui.confirm && !root.querySelector('.v-folded'));
  syncInterviewClock(root,clock=>{
    if(!ui.reader || ui.readerBusy || ui.readerPanel || ui.saves || ui.confirm ||
       !clock.isConnected || journeyMoment(run).token!==clock.dataset.turn) return;
    void advanceReader(clock,{id:'timeout'});
  });
  if (!ui.reader) {
    syncLecture();
    syncViva();
    flashAwards();
    desktop.paintBoard();
  }
  restoreFocus(previousFocus);
  syncFan(root);
  if(ui.readerPanel==='pitch') topicClock=pitchClock(root,run.topicDesk,(panel,left)=>{
    if(!panel.isConnected || ui.readerPanel!=='pitch') return;
    run=editPitch(run,{turn:panel.dataset.turn,mode:'pause',left});
    persist();
    if(!left) render();
  });
  if(ui.reader) oral=mountOral(root,presented,meta.settings,{
    onSubmit:(stage,id,answers)=>void advanceReader(stage,{id,answers}),
    onExit:(turn,arrived)=>switchOral(turn,false,arrived),
    onPace:untimed=>{meta.settings.oralUntimed=untimed;saveMeta();},
    soundEnabled:()=>meta.settings.sound,
  });
  if (restoreTyping) document.querySelector('#typing-zone')?.focus();
}
function changeResearch(target) {
  const board=target.closest('.thread-board');
  if(!target.isConnected || ui.saves || ui.confirm ||
      (board?ui.readerPanel!=='research' || board.dataset.turn!==ui.research?.turn:ui.readerPanel)) return;
  const {op}=target.dataset;
  const scroll=board?.scrollTop,slot=ui.research?.slot;
  const change=editResearch(run,board?ui.research:null,target.dataset);
  if(!change) return;
  ui.research=change.desk;
  ui.readerPanel=change.desk?'research':null;
  if(change.run) { run=change.run; persist(); }
  if(!meta.settings.quiet) play(({follow:'draw',outline:'draw',deal:'draw',take:'stamp',angle:'stamp'})[op]||'click');
  render();
  const next=root.querySelector('.thread-board');
  if(!next) {
    if(change.run) root.querySelector('.slide-invite,.pitch-pin,.pitch-desktop')?.scrollIntoView({block:'nearest'});
    return;
  }
  if(scroll!=null && op==='deal') next.scrollTop=scroll;
  const focus=selector=>{
    const item=next.querySelector(selector);
    item?.focus({preventScroll:true});
    item?.scrollIntoView({block:'nearest'});
  };
  if(op==='slot' && ui.research.slot!=null) focus('.slide-options button');
  if(op==='paper') focus('.slide-card[data-id="'+slot+'"]');
  if(['arrange','back','sources','page'].includes(op)) focus('#thread-title');
}
function changePitch(target) {
  const board=target.closest('.pitch-board');
  if(!target.isConnected || ui.saves || ui.confirm || (board?ui.readerPanel!=='pitch':ui.readerPanel)) return;
  const {mode,id}=target.dataset;
  const turn=board?.dataset.turn||target.dataset.turn;
  if(!turn || turn!==pitchTurn(run)) return;
  const scroll=board?.scrollTop;
  const close=mode==='close' || mode==='sign' || mode==='suggest' || mode==='drop';
  try {
    run=editPitch(run,{turn,mode:mode==='close'?'pause':mode,id:Number(id),
      timed:pitchTimed(meta.settings),left:topicClock?.current()});
  } catch(error) {
    ui.readerError=error.message;
    render();
    return;
  }
  if(mode==='clock') meta.settings.pitchUntimed=!run.topicDesk.timed;
  if(!meta.settings.quiet) play(({open:'draw',deal:'draw',pick:'pen',style:'pen',sign:'stamp',suggest:'stamp'})[mode]||'click');
  ui.readerPanel=close?null:'pitch';
  persist();
  render();
  const next=root.querySelector('.pitch-board');
  if(next) {
    if(['clock','deal','style'].includes(mode)) next.scrollTop=scroll;
    if(mode==='style') next.querySelector('.pitch-paper')?.scrollIntoView({block:'nearest'});
    if(mode==='pick' || mode==='swap') next.querySelector('#pitch-question')?.focus({preventScroll:true});
  } else if(mode==='sign' || mode==='suggest') {
    root.querySelector('.pitch-invite,.pitch-desktop')?.scrollIntoView({block:'nearest'});
  }
}
function switchOral(turn,full,arrived=false) {
  ui.readerError=null;
  ui.oralMode={turn,full,arrived};
  render({preserveScroll:false,fresh:true});
  root.querySelector('#j-title')?.focus({preventScroll:true});
}
function closeDialog() {
  ui.dialog = ui.dialog === 'accessibility' ? ui.comfortReturn || null : null;
  ui.comfortReturn = null;
  render();
}

function beginQaClock() {
  desktop.startQaTimer(14, () => {
    if (run?.stage === 'trip' && run.trip && !run.trip.qaDone) answerTripQuestion('timeout');
  }, { selfPaced: !!meta.settings.selfPaced });
}

function answerTripQuestion(id) {
  desktop.stopQaTimer();
  perform({ type: 'TRIP_QA', id }, { preserveScroll: false });
  if (run?.trip && !run.trip.qaDone) beginQaClock();
  else ui.talkStage = null;
  if (id !== 'timeout') document.querySelector('.qa-prev, [data-qa-result]')?.focus();
}
function persist() {
  if (!run) return;
  if(run.journey?.live && loaded.run?.journey?.pages.length===run.journey.pages.length) {
    const insert=cutaway(run,loaded.run);
    // A meal, a reply and a stat action can all happen in one pause.
    // These are already paid for. Replay their pictures in receipt order.
    if(insert) (ui.inserts??=[]).push({...insert,page:run.journey.pages.length,seed:run.seed});
  }
  const before=meta.lifeStamps||[];
  const result = saveRun(storage, run, meta);
  meta = result.meta; ui.saveError = result.error; loaded.run = run; loaded.meta = meta;
  ui.newLife=(meta.lifeStamps||[]).filter(key=>!before.includes(key));
}
function saveMeta() { const result = saveRun(storage, run, meta); meta = result.meta; ui.saveError = result.error; loaded.meta = meta; }
function savedRunsState() {
  const saved = loadSave(storage);
  return { slots: listSlots(storage), recoveryCount: saved.recoveryCount || 0, unreadable: !!saved.error };
}
function balloon(title, text, icon = 'bell', sound = 'notify') {
  ui.balloons = [{ id: ++balloonId, title, text: String(text).slice(0, 140), icon }];
  const id = balloonId;
  setTimeout(() => {
    // A six-second notification mustn't rebuild the game under a paused
    // boarding pass, a scratch in progress, or the next desktop prompt.
    ui.balloons=ui.balloons.filter(b=>b.id!==id);
    root.querySelector(`[data-action="dismiss-balloon"][data-id="${id}"]`)?.closest('.balloon')?.remove();
  },6000);
  play(sound);
}
function notify(text) {
  if (ui.reader) { ui.readerError=text; return; }
  balloon('Academic OS', text, 'warn', 'error');
}
// The composer types a canned line into the box, then Send becomes available.
function closeCompose() { stopStream(); ui.compose = null; ui.chatMenu = false; ui.chatRequestFocus = false; }
function choosePocketTab(id) {
  ui.pocketTab = id;
  if (id !== 'buddy' || meta.settings.buddy === false) return;
  const peer = buddy(run);
  if (!peer) return;
  run = dispatch(run,{type:'READ_CHAT', channel:'dm:'+peer.id, buddyOnly:true});
  persist();
}
function beginCompose(mailId, optionId) {
  ui.compose = { mailId, optionId, done: false };
  render();
  const text = desktop.draftFor(run, mailId, optionId);
  play('click');
  streamText(text, () => { if (ui.compose) { ui.compose.done = true; render(); } });
}
let languageRequest=0;
const missingLanguage = '中文资源加载失败。请联网刷新。 Chinese files unavailable. Reconnect and reload.';
async function setLanguage(lang) {
  const request=++languageRequest;
  const control = document.querySelector('[data-action="language"][data-id="zh"]');
  if (lang==='zh' && control) { control.setAttribute('aria-busy','true'); control.textContent='加载中文…'; }
  try { await loadLanguage(lang); } catch {
    if (request===languageRequest) { notify(missingLanguage); render(); }
    return;
  }
  if (request!==languageRequest) return;
  meta.settings.lang = lang; setAppLanguage(lang); saveMeta(); render();
}

function afterDispatch(before, after) {
  if (ui.app==='story' && sealedPaper(after)) { play('notify'); return; }
  if (ui.app==='story' && sealedPaper(before)) {
    play(paperLetters(after).some(({file})=>!file.outcome.endsWith('Reject')) ? 'accept' : 'reject');
    return;
  }
  // Quiet mode keeps these updates in their apps and badges instead of covering the task.
  // Direct action/error feedback still uses notify() independently.
  if (!meta.settings.quiet && ui.app !== 'story') {
  const newMail = after.inbox.filter(m => !before.inbox.some(x => x.id === m.id));
  const newChat = after.chatMessages.filter(m => !m.mine && !m.read && !before.chatMessages.some(x => x.id === m.id));
  const newReq = after.requests.filter(r => r.status === 'open' && !before.requests.some(x => x.id === r.id));
  if (newReq.length) balloon(t('Request from Prof. {name}', { name: after.advisor.name.split(' ').at(-1) }), requestText(after, newReq[0]), 'chat', 'ring');
  else if (newChat.filter(m => m.channel === 'advisor').length) balloon(t('Prof. {name}', { name: after.advisor.name.split(' ').at(-1) }), chatBody(after, newChat.filter(m => m.channel === 'advisor')[0]), 'chat', 'notify');
  else if (newChat.length) {
    const first = newChat[0];
    const label = first.channel.includes(':') ? 'LabChat' : '#'+first.channel;
    balloon(label, `${first.sender}: ${chatBody(after, first)}`, 'chat', 'notify');
  }
  if (newMail.length) balloon(t('New mail'), `${mailSender(after, newMail[0])}: ${mailSubject(after, newMail[0])}`, 'mail', newChat.length ? 'click' : 'notify');
  const newConds = (after.conditions || []).filter(c => !(before.conditions || []).some(x => x.id === c.id));
  if (newConds.length) balloon(t('Your body, calling'), t(conditionNames[newConds[0].id] || newConds[0].id), 'warn', 'error');
  }
  if (after.phase === 'ending' && before.phase !== 'ending') play(after.ending.id === 'pass' ? 'accept' : 'reject');
  const acc = after.counts?.accepted || 0, bef = before.counts?.accepted || 0;
  if (acc > bef) play('accept'); else if ((after.counts?.rejected || 0) > (before.counts?.rejected || 0)) play('reject');
}
function perform(action, options = {}) {
  try {
    const before = run;
    const reading = ui.app === 'story';
    run = reading ? storyDispatch(run, action) : dispatch(run, action);
    if (reading || ui.revealSeed != null) options = { ...options, preserveScroll: false };
    ui.revealSeed = null;
    if (before.phase !== run.phase && (run.phase === 'ending' || (run.phase === 'playing' && !reading))) ui.app = 'dashboard';
    // A new application/degree phase has a new heading and next action. The old
    // pane's scroll position can otherwise hide both on a phone after proceeding.
    if (before.phase !== run.phase) {
      ui.gaTab = null;
      options = { ...options, preserveScroll: false };
    }
    if (!options.scratched && (before.phase === 'playing' || run.phase === 'playing')) afterDispatch(before, run);
    if (action.type === 'SUBMIT') {
      const paper = run.projects.find(p => p.id === before.activeProjectId);
      ui.submissionReceipt = { seed: run.seed, projectId: paper.id, attempt: paper.submissionHistory.length };
      ui.balloons = [];
      options = { ...options, preserveScroll: false };
    }
    // Anything that arrived in the channel you are currently looking at has been seen. Without
    // this the badge counts messages that are already on the screen in front of you.
    if (run?.phase === 'playing' && ui.screen === 'game' && ui.app === 'chat' && !ui.minimized && action.type !== 'READ_CHAT') {
      const open = ui.chatChannel || 'advisor';
      if (run.chatMessages.some(m => m.channel === open && !m.read && !m.mine)) run = dispatch(run, { type: 'READ_CHAT', channel: open });
    }
    persist();
    render(options);
    if (action.type === 'SUBMIT') document.querySelector('[data-submission-receipt]')?.focus();
    if(!ui.reader) boardingPass(root,before,run,meta.settings);
  } catch (error) { notify(error.message || t('That action is unavailable.')); render(); }
}
function resetScreening() {
  movie?.stop();
  movie=null;
  Object.assign(ui,{campusTurn:null,moviePaused:false,sceneGap:0,inserts:[],playhead:null,seenLines:[],newApps:[],phonePage:null,phoneRead:null,phoneFromFan:false,extraReturn:null});
}
function startRun(seed, answers, story = false, echo = null) {
  resetScreening();
  const stamps=echo?run?.journey?.starterStamps:meta.paperStamps?.length;
  ui.newStamps=[]; ui.newLife=[];
  ui.newBest='';
  run = prepareRun(echo ? recreateApplicant(run) : answers ? createRun(seed, answers) : drawApplicant(seed));
  if (answers) run.originalForm = { ...answers };
  if (ui.reader) {
    newJourney(run,{...meta.settings,sceneSet:meta.runs||0},stamps);
    run.journey.phone.edition=(meta.runs||0)>>>0;
    ui.phoneRead=null;
  }
  else if (story) enterStory(run);
  if (echo) run.story.echo = echo;
  deliverDeskNote(run, meta);
  run.seenBefore = { ...meta.eventCounts };
  meta.runs = (meta.runs || 0) + 1;
  ui = { ...ui, screen: 'game', app: story ? 'story' : 'dashboard', dialog: null, confirm: null, startMenu: false, minimized: false, wizardStep: 0, selectedMail: null,
    revealSeed: answers || story ? null : run.seed, pocketTab: 'today', storySpeed: false, guideOff: false, mailFolder: 'inbox',
    chatChannel: 'advisor', browserTab: 'overgrief', campusId: null, gaFilter: 'all', poi: {}, contact: false, effort: 'generic',
    disclosures: {}, balloons: [], prepSection: null, prepTopic: null, prepSearch: '', gaSchool: null, gaTab: null };
  if (ui.reader) { ui.app='journey'; ui.readerPanel=null; ui.pace=null; ui.readerError=null; ui.yearPage=0; ui.oralMode=null; }
  persist(); play('submit'); render({preserveScroll:false,fresh:true});
  if(!answers && !echo) showApplicant(root,run,meta.settings);
}
function submitProfile() {
  const form = document.querySelector('#profile-form'); if (!form) return;
  const values = Object.fromEntries(new FormData(form));
  values.international = values.international === 'true';
  startRun(undefined, values);
}

// Keep the current question and autosave untouched until the optional
// desktop, including its styles, is ready. This is also the cold ?classic
// entry point. The module can depend on the initial bundle, so start it
// asynchronously after evaluation, outside top-level await.
async function openDesktop(boot=false) {
  if(!desktop) {
    ui.readerBusy=true;
    const button=root.querySelector('[data-action="journey-classic"]');
    if(button) {
      button.setAttribute('aria-busy','true');
      button.querySelector('span').textContent=meta.settings.lang==='zh'?'正在打开桌面……':'Opening the desktop…';
    }
    try { desktop=await import('./ui/desktop.js'); }
    catch {
      ui.reader=true;
      ui.readerPanel=null;
      if(boot) ui.screen='home';
      ui.readerError=meta.settings.lang==='zh'?'完整桌面暂时打不开。可以继续读故事，或联网后刷新。':
        'The desktop could not load. Keep playing here or reconnect and reload.';
      render();
      return;
    } finally {ui.readerBusy=false;}
  }
  if(!boot) return setPresentation(false,ui.screen==='game');
  render();
  setTimeout(() => { if (ui.screen === 'boot') { ui.screen = 'home'; play('startup'); render(); } }, 1800);
}
function setPresentation(reader,game) {
  if (!reader && game && pendingTransition(run)) reader=true;
  const url=new URL(location.href);
  if(reader) url.searchParams.delete('classic');
  else url.searchParams.set('classic','1');
  history.replaceState(history.state,'',url);
  closeCompose();
  stopSceneTimer();
  desktop?.stopActivities();
  const playing=!!run && game;
  const sealed=sealedPaper(run);
  if(playing) {
    if(reader) enterJourney(run);
    else {
      leaveJourney(run);
      if(sealed) enterStory(run);
    }
    persist();
  }
  Object.assign(ui,{reader,screen:playing?'game':'home',app:reader?'journey':sealed?'story':'dashboard',
    readerPanel:null,readerError:null,yearPage:0,dialog:null,pace:null,oralMode:null,menu:null,thread:null,confirm:null,
    startMenu:false,minimized:false,revealSeed:null,balloons:[],disclosures:{},wizardStep:0,
    wizardChoice:run && run.phase!=='ending'?'continue':'random',gaTab:null,decision:null,offer:null,
    board:false,talkStage:null,submissionReceipt:null});
  render({preserveScroll:false,fresh:true});
}

function openApps(focus) {
  Object.assign(ui,{readerPanel:'fan',readerError:null,phoneFromFan:false,timelineReturn:null,extraReturn:null});
  render();
  ui.newApps=[];
  if(focus) root.querySelector(`.j-app-fan [data-service="${focus}"]`)?.focus({preventScroll:true});
}

function closeApps() {
  collapseFan(root,()=>{
    ui.readerPanel=null;
    render();
    root.querySelector('[data-dock-anchor]')?.focus({preventScroll:true});
  });
}

function openDaily(id,switching=false,focus=null) {
  Object.assign(ui,{readerError:null,phoneFromFan:false,extraReturn:null,timelineReturn:null});
  if(!switching) {
    ui.calendar=null;
    ui.calendarList=false;
  }
  if(id==='feed') {
    ui.phoneFocus=focus;
    ui.phoneRead=journeyMoment(run).token;
    ui.phonePage=run.journey.pages.length;
  }
  ui.readerPanel=id;
  render({preserveScroll:false,fresh:true});
}

// A shortcut only highlights a real option. A second tap in the normal
// calendar, shop or stat menu performs the action and charges it once.
function followAppLink(id,suggestion) {
  if(id==='wallet') {
    openDaily('wallet');
    const price=[...root.querySelectorAll('.j-pocket-tag')].find(b=>b.dataset.id===suggestion);
    price?.focus({preventScroll:true});
    price?.scrollIntoView({block:'center'});
  } else if(id==='agenda' || id==='pet') {
    const task=id==='pet'?'pet':suggestion;
    const day=appDay(run,task);
    if(!day) return openDaily('agenda');
    ui.calendar=day;
    ui.calendarList=false;
    openDaily('agenda',true);
    const card=root.querySelector('.j-task.cal-suggest,.j-times .own[aria-pressed=true]');
    card?.focus({preventScroll:true});
    card?.scrollIntoView({block:'center'});
  } else if(['energy','health','stress'].includes(id)) {
    const trigger=' [data-action="journey-stat"][data-stat="'+id+'"]';
    ui.readerPanel=root.querySelector('.j-hud'+trigger)?null:'file';
    render({preserveScroll:false});
    const anchor=root.querySelector((ui.readerPanel?'.j-file':'.j-hud')+trigger);
    if(ui.readerPanel) anchor?.scrollIntoView({block:'center'});
    showStat(root,run,anchor);
  }
}

// A tool always opens on the date shown in the film. Nothing runs in a
// background tab and wall-clock time is never added on resume.
function checkpointMovie() {
  if(!run?.journey?.live || !movie || ui.readerBusy || ui.readerPanel || ui.saves || ui.confirm) return;
  const before=run;
  run=progressCampus(run,movie.current());
  if(before!==run) persist();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) checkpointMovie();
});
window.addEventListener('pagehide',checkpointMovie);

function finishClip({shot,next,insert,skip}) {
  const stage=root.querySelector('.v-stage');
  if(!stage || !run.journey.live || ui.readerBusy || ui.readerPanel || ui.saves || ui.confirm) return;
  if(insert && !skip) {
    ui.inserts.shift();
    const resume=movieClip(run,ui).shot;
    if(!resume) return void advanceReader(stage,{id:'go'});
    const {day,minute}=run.journey.live;
    ui.sceneGap=resume.day-day;
    if(resume.day>day || resume.start>minute) {
      run=progressCampus(run,{day:resume.day,minute:resume.start});
      persist();
    }
    render();
    return;
  }
  if(shot && !skip) {
    // Close a personal booking at its actual end. Its receipt is visible
    // while the player can still change the rest of the day.
    const until=next && shot.block==null?{day:next.day,minute:next.start}:{day:shot.day,minute:shot.end};
    ui.sceneGap=until.day-shot.day;
    run=progressCampus(run,until);
    persist();
    if(next || ui.inserts?.length) {
      render();
      return;
    }
  }
  void advanceReader(stage,{id:'go',skip});
}

async function finishSpan(turn) {
  let slice=performance.now(),step=turn.next();
  while(!step.done) {
    if(performance.now()-slice>24) {
      await new Promise(resolve=>requestAnimationFrame(resolve));
      slice=performance.now();
    }
    step=turn.next();
  }
  return step.value;
}

function turnYearbook(index) {
  const stage=root.querySelector('.b-stage');
  if(!stage || ui.readerPanel || ui.readerBusy || ui.saves || ui.confirm || !Number.isInteger(index) ||
     index<0 || index>=Number(stage.dataset.pages) || index===Number(stage.dataset.yearPage)) return;
  play('flip');
  ui.yearPage=index;
  render({preserveScroll:false,fresh:true});
  root.querySelector('#j-title')?.focus({preventScroll:true});
}

async function changeOneChoice() {
  const modal=root.querySelector('.j-overlay');
  if(!modal || ui.readerBusy || ui.readerPanel!=='rewind') return;
  ui.readerBusy=true;
  ui.readerError=null;
  modal.setAttribute('aria-busy','true');
  const button=modal.querySelector('[data-action="journey-confirm"]');
  button.disabled=true;
  button.textContent=meta.settings.lang==='zh'?'正在回到那一天……':'Rewinding to that day…';
  try {
    const draft=await finishSpan(rewind(run,meta.runs,ui.rewindTo));
    const saved=saveRun(storage,draft,{...meta,runs:(meta.runs||0)+1});
    if(saved.error) throw new Error(t(saved.error));
    resetScreening();
    loaded.run=run=draft;
    loaded.meta=meta=saved.meta;
    Object.assign(ui,{pace:null,newStamps:[],newBest:'',yearPage:0,saveError:null,phoneRead:null,disclosures:{}});
  } catch(error) {
    ui.readerError=error.message||t('That action is unavailable.');
  } finally {ui.readerBusy=false;ui.readerPanel=null;}
  render({preserveScroll:false,fresh:true});
  root.querySelector('#j-title')?.focus({preventScroll:true});
}

// Commit a whole span of time or none of it. A tap remains bound to its
// original page even if it arrives after the next decision has been painted.
async function advanceReader(target,{id=target.dataset.id,answers,delegate=false,skip=false,scratched=false}={}) {
  if (!ui.reader || ui.readerBusy || !target.isConnected) return;
  const before=run,stage=root.querySelector('.j-stage');
  const previousReceipt=stage.querySelector('.v-degree [data-receipt]')?.dataset.receipt;
  ui.readerBusy=true;
  ui.readerError=null;
  stage.setAttribute('aria-busy','true');
  try {
    const settings={pace:ui.pace,buddyEnabled:meta.settings.buddy!==false,handsOn:meta.settings.handsOn===true,handMail:meta.settings.handMail===true,paperWork:meta.settings.paperWork!==false,pitchPapers:askForPitch(before,meta.settings),answers};
    settings.cinema=!!before.journey.live || before.phase==='playing' && !!before.journey.objectives;
    const kind=stage.querySelector('.j-copy')?.dataset.scene??stage.dataset.scene;
    if(kind==='labLoop') Object.assign(settings,suggestedPitch(before));
    if(kind==='exam' && id!=='master') settings.slide=preparedTalk(before).journey.slide;
    const opening=target.closest('.pa-live')?.querySelector('.pf-opening')||stage.querySelector('.pf-opening');
    if(opening) settings.replyEdits=Number(opening.dataset.version);
    const turn=delegate?delegateApplications(before,target.dataset.turn,settings):
      playPage(before,target.dataset.turn,id,settings);
    let draft=await finishSpan(turn);
    if(skip || !clockSpeed(meta.settings)) {
      // Skipping omits only the screening. Every decision is still a stop.
      while(draft.journey.live) {
        const moment=journeyMoment(draft);
        draft=await finishSpan(playPage(draft,moment.token,'go',{...settings,cinema:true,answers:undefined,slide:undefined,
          replyEdits:0,pitch:undefined,fromPaper:undefined,pitchPapers:askForPitch(draft,meta.settings)}));
      }
    }
    run=draft;
    const sceneGap=before.journey.live && draft.journey.live?
      campusDate(draft)-campusDate(before):0;
    ui.newApps=newApps(before,run,before.journey.live?ui.newApps:[]);
    Object.assign(ui,{campusTurn:null,moviePaused:false,inserts:[],sceneGap});
    const priorStamps=meta.paperStamps||[];
    const priorBests=meta.paperBests;
    ui.yearPage=0;
    ui.pace=null;
    ui.oralMode=null;
    persist();
    ui.newStamps=(meta.paperStamps||[]).filter(key=>!priorStamps.includes(key));
    ui.newBest=newBest(priorBests,meta.paperBests);
    if (!meta.settings.quiet) {
      const page=run.journey.pages.at(-1);
      if (sealedPaper(run) || run.phase==='admissions' && before.phase!=='admissions') play('notify');
      else if (sealedPaper(before)) { /* The decision sound belongs to the reveal below. */ }
      else if (run.phase==='ending') play('flip');
      else if (page?.kind==='sighting' && page.choice==='photo' || page?.kind==='photoExit') play('shutter');
      else if (page?.kind==='submit') play('submit');
      else if (page?.kind==='exam' && page.ref!=='waiting') play('stamp');
      else if (page?.kind==='soup') play('bowl');
      else if (page?.kind==='trip' && page.choice==='enter') play('chime');
    }
  } catch(error) {
    ui.readerError=error.message||t('That action is unavailable.');
    console.error(error);
  } finally {ui.readerBusy=false;}
  render({preserveScroll:false,fresh:true});
  if(!ui.readerError) {
    showPassage(root,before,run,meta.settings);
    const afterFilm=()=>{
      markReceipt(root,previousReceipt,meta.settings.quiet);
      showDecision(root,before,run);
      if(ui.newStamps?.length || ui.newLife?.length) celebrateStamps(root,[...(ui.newStamps||[]),...(ui.newLife||[])]);
      else showDistinction(root,before,run);
      showBuddy(root,before,run,meta.settings);
    };
    const arrive=()=>boardingPass(root,before,run,meta.settings,afterFilm);
    if(scratched || !showPaper(root,run,journeyMoment(run),meta.settings,()=>{ if(!arrive()) afterFilm(); },before.journey.pages.length)) {
      if(!scratched && !meta.settings.quiet && sealedPaper(before) && !sealedPaper(run))
        play(paperLetters(before).some(({file})=>!file.outcome.endsWith('Reject'))?'accept':'reject');
      if(!arrive()) {
        afterFilm();
        showTransition(root,before,run,meta.settings);
        if(!scratched) playCut(root,run,pageCut(before,run),meta.settings);
      }
    }
  }
  root.querySelector('#j-title')?.focus({preventScroll:true});
}
function wizardNext() {
  const choice = ui.wizardChoice || 'new';
  if (ui.wizardStep === 0) {
    if (choice === 'collection') { ui.screen = 'collection'; render(); return; }
    if (choice === 'continue' && run) {
      ui.screen = 'game'; ui.app = run.story?.active && run.phase !== 'ending' ? 'story' : 'dashboard';
      if (meta.settings.tips && run.phase !== 'ending' && ui.app !== 'story') ui.dialog = 'tips';
      render({preserveScroll:false}); return;
    }
    ui.wizardStep = 1; render(); return;
  }
  if (ui.wizardStep === 1) {
    if (!ui.eula) { notify(t('The license is short. Please tick the box.')); return; }
    if (choice === 'random') { startRun(); return; }
    ui.wizardStep = 2; render(); return;
  }
  submitProfile();
}

function replaceApplicant(turn,input) {
  try {
    run=redraw(run,turn,input);
    ui.readerPanel=null;
    ui.readerError=null;
    ui.phoneRead=null;
    ui.disclosures={};
    persist();
    play('submit');
  } catch(error) {
    ui.readerError=error.message||t('That action is unavailable.');
  }
  render({preserveScroll:false,fresh:true});
  if(!ui.readerError) showApplicant(root,run,meta.settings);
}
root.addEventListener('submit', e => {
  if(e.target.id==='j-create') {
    e.preventDefault();
    if(ui.readerPanel==='custom' && e.target.isConnected)
      replaceApplicant(e.target.dataset.turn,Object.fromEntries(new FormData(e.target)));
    return;
  }
  if (e.target.id === 'prep-school-search') {
    e.preventDefault(); ui.prepSearch = new FormData(e.target).get('query') || ''; render();
    document.querySelector('#prep-school-query')?.focus(); return;
  }
  if (e.target.id === 'profile-form') { e.preventDefault(); submitProfile(); if (meta.settings.tips) { ui.dialog = 'tips'; render(); } }
  if (e.target.id === 'chatphd-form') { e.preventDefault(); const input = document.querySelector('#chatphd-input'); const text = input?.value || ''; perform({ type: 'CHATPHD_SAY', text }); const again = document.querySelector('#chatphd-input'); if (again) again.focus(); }
});
function updateSchools(target) {
  if(!target.isConnected || ui.readerBusy || ui.readerPanel || !run?.journey?.active) return;
  const mode=target.dataset.mode;
  const key=(mode==='add' || mode==='swap') && target.value!=='remove'?target.value:target.dataset.school;
  try {
    run=editSchoolPlan(run,journeyMoment(run),target.dataset,target.value);
    ui.readerError=null;
    persist();
  } catch(error) {
    ui.readerError=error.message||t('That action is unavailable.');
  }
  render({preserveScroll:true});
  const focus=Array.from(root.querySelectorAll('.j-school-list [data-mode]')).find(el=>
    el.dataset.school===key && el.dataset.mode===(mode==='dream'?'dream':'swap'));
  (focus || root.querySelector('.j-school-list select'))?.focus({preventScroll:true});
}
root.addEventListener('change', e => {
  if(e.target.matches('#j-create select:is([name=origin],[name=tradition])')) {
    const name=e.target.form.elements.namedItem('name');
    if(!run.originalForm?.name && name.value===run.player.name) name.value='';
    return;
  }
  if(e.target.matches('select[data-archive-month]') && ui.readerPanel==='agenda') {
    const rows=e.target.closest('.j-fold')?.querySelector('[data-archive-rows]');
    if(rows && e.target.isConnected) rows.innerHTML=archiveRows(run,Number(e.target.value));
    return;
  }
  if(e.target.matches('select[data-school-select]')) return updateSchools(e.target);
  if(e.target.hasAttribute('data-fork') && ui.readerPanel==='rewind' && !ui.readerBusy) {
    const at=Number(e.target.value);
    if(!forks(run).includes(at)) return;
    ui.rewindTo=at;
    render({preserveScroll:true});
    root.querySelector('[data-fork]')?.focus({preventScroll:true});
    return;
  }
  if(e.target.dataset.invite && ui.readerPanel==='agenda') {
    ui.calendar={...ui.calendar,category:'people',invite:e.target.value};
    render({preserveScroll:true});
    root.querySelector('[data-invite]')?.focus({preventScroll:true});
    return;
  }
  if (e.target.id === 'prep-topic-filter') { ui.prepTopic = e.target.value; render(); return; }
  if (e.target.id === 'backup-file') { void readBackupFile(e.target.files?.[0]); return; }
  if (e.target.dataset.comfort) {
    const key = e.target.dataset.comfort;
    if(['sound','music','effects'].includes(key)) {
      audioPreference(key,e.target.checked);
      if(e.target.checked && key!=='music') play('send');
      render();
      return;
    }
    if (!['quiet', 'untimedChoices', 'selfPaced', 'oralUntimed', 'handsOn', 'handMail', 'paperWork', 'pitchPapers', 'buddy'].includes(key)) return;
    meta.settings[key] = e.target.checked;
    if(key==='handsOn' && e.target.checked && ui.reader && run?.journey) ui.pace='story';
    saveMeta(); render(); return;
  }
  if (e.target.id === 'eula') { ui.eula = e.target.checked; render(); }
  if (e.target.id === 'effort-select') { ui.effort = e.target.value; render(); }
  if (e.target.id === 'contact-faculty') { ui.contact = e.target.checked; render(); }
  if (e.target.id === 'tips-toggle') { meta.settings.tips = e.target.checked; saveMeta(); }
});
root.addEventListener('keydown', e => {
  if (e.target.id === 'typing-zone') {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault(); perform({ type: 'WRITE', amount: 1 }, { restoreTyping: true }); return;
  }
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode === 229) return;
  if(oral && e.repeat && ['Enter',' '].includes(e.key)) {e.preventDefault();return;}
  if (ui.readerBusy || (ui.reader && e.repeat && /^[1-9 ]$|^Enter$/.test(e.key))) return;
  containDialogTab(e);
  if (e.defaultPrevented) return;
  if(ui.readerPanel==='fan') {
    if(e.key==='Escape') {
      e.preventDefault();
      if(!e.repeat) closeApps();
    } else fanKeys(root,e);
    return;
  }
  if(ui.readerPanel==='research') {
    const selector=e.key==='Escape'?'[data-op="close"]':/^[123]$/.test(e.key) && !ui.research.editing && ui.research.page==null?
      '[data-slot="'+(Number(e.key)-1)+'"]':null;
    if(selector) {
      e.preventDefault();
      if(!e.repeat) root.querySelector('.thread-board '+selector)?.click();
    }
    return;
  }
  if(ui.readerPanel==='pitch') {
    const selector=e.key==='Escape'?'[data-mode="close"]':/^[123]$/.test(e.key)?'[data-slot="'+(Number(e.key)-1)+'"]':null;
    if(selector) {
      e.preventDefault();
      if(!e.repeat) root.querySelector('.pitch-board '+selector)?.click();
    }
    return;
  }
  if (e.target.matches('input, select, textarea, #typing-zone')) return;
  // Native controls own Enter/Space. Global shortcuts must never turn selecting
  // a plan (or Cancel in a dialog) into advancing time or confirming an action.
  if (['Enter', ' '].includes(e.key) && e.target.closest('button, a[href], summary, [role="button"]')) return;
  const activeModal = [...document.querySelectorAll('.modal, .say-menu[role="dialog"]')].at(-1);
  if (ui.reader && !ui.saves && !ui.confirm) {
    if(!activeModal && !ui.readerPanel && movie && !root.querySelector('.j-stat-pop') && [' ','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if(!e.repeat) root.querySelector(e.key===' '?'.v-controls [data-action=journey-hold]':'[data-action=journey-skip]')?.click();
      return;
    }
    if (e.key==='Escape') {
      if(oral) {e.preventDefault();if(!e.repeat)oral.escape();return;}
      if(['phone','extra'].includes(ui.readerPanel)) {
        e.preventDefault();
        if(!e.repeat) root.querySelector('[data-action="journey-phone-back"]')?.click();
        return;
      }
      if(!ui.readerPanel) checkpointMovie();
      ui.readerPanel=ui.readerPanel?null:'menu'; render();
    } else if(!activeModal && root.querySelector('.b-stage') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      turnYearbook((ui.yearPage||0)+(e.key==='ArrowRight'?1:-1));
    } else if(!activeModal && /^[1-9]$/.test(e.key)) {
      const b=root.querySelector(`[data-hotkey="${e.key}"]`);
      if (b?.getClientRects().length) { e.preventDefault(); b.click(); }
    } else if(!activeModal && e.key==='Enter') root.querySelector('[data-default="1"]')?.click();
    return;
  }
  if (/^[1-6]$/.test(e.key)) { const b = (activeModal || document).querySelector(`[data-hotkey="${e.key}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } return; }
  if (e.key === 'Enter') { const d = activeModal ? activeModal.querySelector('[data-default="1"]:not(:disabled)') : document.querySelector('.wizard-buttons [data-default="1"]:not(:disabled)') || document.querySelector('[data-action="continue"]:not(:disabled)'); if (d) { e.preventDefault(); d.click(); } return; }
  if (e.key === ' ' && desktop?.lectureRunning()) { e.preventDefault(); desktop.toggleWork(); return; }
  if (e.key === ' ' && desktop?.benchRunning()) { e.preventDefault(); desktop.strike(); return; }
  if (e.key === 'Escape' && ui.confirm) { ui.confirm = null; render(); return; }
  if (e.key === 'Escape' && activeModal?.classList.contains('say-menu')) { document.querySelector('[data-action="chat-menu-close"]')?.click(); return; }
  if (e.key === 'Escape' && ui.saves) { document.querySelector('.dialog.saves [data-action="saves-close"]')?.click(); return; }
  if (e.key === 'Escape' && ui.menu) {
    const menu = ui.menu;
    ui.menu = null; render();
    document.querySelector(`[data-action="menu"][data-id="${menu}"]`)?.focus();
    return;
  }
  if (e.key === 'Escape') { if (ui.startMenu || ui.dialog || ui.confirm || ui.thread) { ui.startMenu = false; ui.confirm = null; ui.thread = null; closeDialog(); } }
});

// A pull can start anywhere in the picture. Never intercept reading,
// pinching to zoom, scrolling the sheet, or a normal tap on a desk object.
let pull;
function clearPull() {
  pull?.surface?.style.removeProperty('--pull');
  pull=null;
}
root.addEventListener('touchstart',event=>{
  clearPull();
  if(event.touches.length!==1 || !ui.reader || ui.readerBusy || ui.saves || ui.confirm) return;
  if(!ui.readerPanel && event.target.closest('.b-card')) {
    const {clientX:x,clientY:y}=event.touches[0];
    pull={x,y,book:true,node:event.target};
    return;
  }
  const close=ui.readerPanel==='feed' && event.target.closest('.j-shade header,.j-grip');
  if(!close && (ui.readerPanel || !event.target.closest('.j-picture,.v-camera,.j-phone-tour,.j-bell,.v-date') ||
    !root.querySelector('.j-bell,[data-action=journey-inbox]') || readingSurface(root.querySelector('.reader')).scrollTop>1)) return;
  const {clientX:x,clientY:y}=event.touches[0];
  const surface=close?close.closest('.j-sheet'):root.querySelector('.j-bell,[data-action=journey-inbox]');
  pull={x,y,close:!!close,node:event.target,surface,threshold:close?24:48,
    still:meta.settings.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches};
},{passive:true});
root.addEventListener('touchmove',event=>{
  if(event.touches.length!==1) { clearPull(); return; }
  if(!pull?.surface?.isConnected || pull.still) return;
  const {clientX,clientY}=event.touches[0];
  const d=(clientY-pull.y)*(pull.close?-1:1);
  const offset=d>Math.abs(clientX-pull.x)*1.4?(pull.close?-Math.min(d*.75,160):Math.min(d*.22,12)):0;
  pull.surface.style.setProperty('--pull',offset+'px');
},{passive:true});
root.addEventListener('touchcancel',clearPull,{passive:true});
function tapPlate(canvas,x) {
  const rect=canvas.getBoundingClientRect();
  const back=ui.yearPage>0 && x<rect.left+rect.width*.31;
  turnYearbook((ui.yearPage||0)+(back?-1:1));
}
root.addEventListener('touchend',event=>{
  const from=pull;
  clearPull();
  if(ui.readerBusy || !from?.node.isConnected || event.touches.length) return;
  const {clientX:x,clientY:y}=event.changedTouches[0];
  if(from.book) {
    if(Math.abs(x-from.x)>44 && Math.abs(x-from.x)>1.5*Math.abs(y-from.y)) {
      if(event.cancelable) event.preventDefault();
      turnYearbook((ui.yearPage||0)+(x<from.x?1:-1));
    } else if(from.node.matches('canvas[data-plate]') && Math.hypot(x-from.x,y-from.y)<9 && event.cancelable) {
      // Some mobile browsers discard the synthesized click just after a
      // swipe. Complete a stationary tap here and suppress its ghost click.
      event.preventDefault();
      tapPlate(from.node,x);
    }
    return;
  }
  const dy=(y-from.y)*(from.close?-1:1);
  if(dy>=from.threshold && dy>Math.abs(x-from.x)*1.4) {
    if(event.cancelable) event.preventDefault();
    if(from.close) root.querySelector('.j-shade [data-action="journey-close"]')?.click();
    else if(!ui.readerPanel) {
      // A downward swipe still goes straight to the notification shade.
      checkpointMovie();
      openDaily('feed');
    }
  }
},{passive:false});

// Keep the opened conversation in view when the previous card collapses.
root.addEventListener('toggle',event=>{
  const node=event.target;
  if(!node.matches('.j-feed-card[open]') || !node.isConnected) return;
  const body=node.closest('.j-sheet-body');
  // The app dock is above the first notification. Keep it on screen on entry.
  if(!body.scrollTop && !node.previousElementSibling?.matches('.j-feed-card')) return;
  if(node.offsetHeight>body.clientHeight || node.getBoundingClientRect().top<body.getBoundingClientRect().top)
    node.scrollIntoView({block:'start'});
  else node.scrollIntoView({block:'nearest'});
},true);
root.addEventListener('click', event => {
  if (ui.readerBusy) return;
  if(movie && !ui.readerPanel && !ui.saves && !ui.confirm && event.target.closest('button') && !event.target.closest('dialog.reel')) checkpointMovie();
  if(event.target.matches('canvas[data-plate]')) {
    tapPlate(event.target,event.clientX);
    return;
  }
  if(event.target.matches('.pitch-scrim')) { root.querySelector('.pitch-board [data-mode="close"]')?.click(); return; }
  if(ui.readerPanel==='fan' && event.target.closest('.j-app-fan') && !event.target.closest('button')) {
    closeApps(); return;
  }
  if (event.target.matches('.j-overlay')) { ui.readerPanel=null; render(); return; }
  const word = event.target.closest('[data-tg-pick]');
  if (word && desktop.talkRunning()) { play('click'); desktop.pickWord(word.dataset.tgPick); return; }
  const target = event.target.closest('[data-action]');
  if (!target) {
    if (ui.menu && !event.target.closest('.mb-drop')) { ui.menu = null; render(); }
    return;
  }
  if (target.disabled) return;
  const action = target.dataset.action, id = target.dataset.id;
  if(action==='research') { changeResearch(target); return; }
  if(action==='pitch') { changePitch(target); return; }
  if(action==='journey-mute') {
    // Don't repaint a timed answer, reset the film or close a disclosure.
    audioPreference('sound',!meta.settings.sound);
    const on=!!meta.settings.sound;
    const label=speakerLabel(on);
    target.setAttribute('aria-pressed',String(on));
    target.setAttribute('aria-label',label);
    target.title=label;
    if(on) play('send');
    return;
  }
  if(action==='oral-replay') {replayExam(root,target,run,meta.settings);return;}
  if(action==='oral-open') {switchOral(target.dataset.turn,true);return;}
  if(action.startsWith('oral-')) {
    if(!meta.settings.quiet) play(action==='oral-answer'?'pen':'click');
    oral?.act(target);
    return;
  }
  if (action !== 'start-menu') ui.startMenu = false;
  if (action !== 'menu' && !String(action).startsWith('text-size') && action !== 'sound' && action !== 'quiet') ui.menu = null;
  if (!['choice','continue','dismiss-report','boot-skip','wb-mark','sound','journey-market','journey-buy','journey-order','journey-turn',
        'journey-schedule','journey-preset','journey-fill','journey-repeat','journey-unfill','journey-respond'].includes(action)) {
    const cue={'journey-dive':'draw','journey-start':'draw','journey-sign':'stamp','journey-seal':'stamp',
      'journey-confirm':ui.readerPanel==='rewind'?'rewind':'draw','journey-choose':'pen'}[action];
    play(cue||'click');
  }
  switch (action) {
    case 'journey-campus':
      if(ui.readerPanel || !target.isConnected || !ui.reader || run.journey.live) return;
      ui.campusTurn=ui.campusTurn?null:journeyMoment(run).token;
      render({preserveScroll:false});
      root.querySelector(ui.campusTurn?'#v-day':'#j-title')?.focus({preventScroll:true});
      return;
    case 'journey-clock':
      if(!['0','1','2','4'].includes(id) || !ui.reader || !target.isConnected) return;
      meta.settings.daySpeed=Number(id);
      saveMeta(); render();
      return;
    case 'journey-town':
      if(run?.program && target.isConnected && !ui.readerBusy) openTown(root,run,meta.settings,target);
      return;
    case 'journey-hold':
      if(!run?.journey?.live || !movie || ui.readerPanel || !target.isConnected) return;
      ui.moviePaused=!ui.moviePaused;
      ui.readerError=null;
      render(); return;
    case 'journey-skip':
      if(!run?.journey?.live || !movie || ui.readerPanel || !target.isConnected) return;
      movie.stop();
      void advanceReader(root.querySelector('.v-stage'),{id:'go',skip:true}); return;
    case 'journey-next-booking':
      if(!target.isConnected || (ui.readerPanel && ui.readerPanel!=='timeline')) return;
      ui.calendar={...selectDay(run,Number(target.dataset.month),Number(target.dataset.day),Number(target.dataset.slot)),view:'day'};
      ui.calendarList=false;
      ui.readerPanel='agenda';
      render({preserveScroll:false}); return;
    case 'journey-tool':
      if(!target.isConnected || !['feed','agenda','wallet'].includes(id) || !['feed','agenda','wallet'].includes(ui.readerPanel)) return;
      openDaily(id,true);
      return;
    case 'journey-reader': setPresentation(true,ui.screen==='game'); return;
    case 'journey-classic': void openDesktop(); return;
    case 'journey-start':
      if(!run || run.phase==='ending') startRun(undefined,undefined,true);
      else setPresentation(true,true);
      return;
    case 'journey-last': setPresentation(true,true); return;
    case 'journey-home': setPresentation(true,false); return;
    case 'journey-bio':
      if(!ui.readerPanel && target.isConnected && target.closest('[data-scene=motivation]'))
        showApplicant(root,run,meta.settings,target);
      return;
    case 'journey-dive':
    case 'journey-custom':
      if(ui.readerPanel || !target.isConnected || !canDive(run) || journeyMoment(run).token!==target.dataset.turn) return;
      if(action==='journey-dive') replaceApplicant(target.dataset.turn);
      else if(run.journey.dives===3) {
        ui.readerPanel='custom';
        render({preserveScroll:false});
      }
      return;
    case 'journey-map': {
      if(ui.readerBusy || ui.readerPanel || !run?.journey?.active || !target.isConnected) return;
      const scene=journeyMoment(run);
      if(scene.kind!=='filing' || document.querySelector('.school-atlas[open]')) return;
      const initial=event.target.closest('[data-area]')?.dataset.area;
      openSchoolMap(run,{initial,quiet:meta.settings.quiet,edit(mode,school,value){
        run=editSchoolPlan(run,journeyMoment(run),{turn:scene.token,mode,school},value);
        ui.readerError=null;
        persist(); play(mode==='dream'?'pencil':'click');
        return run;
      },finish(){
        render({preserveScroll:true});
        root.querySelector('.usa-cover')?.focus({preventScroll:true});
      }});
      return;
    }
    case 'journey-school': return updateSchools(target);
    case 'journey-auto-apply':
    case 'journey-choose': {
      if(ui.readerPanel || !target.isConnected) return;
      const scene=journeyMoment(run);
      if(scene.token!==target.dataset.turn) return;
      if(needsSignature(scene,id)) {
        ui.exitChoice={id,turn:scene.token};
        ui.readerPanel='exit';
        render();
        return;
      }
      void advanceReader(target,{delegate:action==='journey-auto-apply'}); return;
    }
    case 'journey-sign': {
      if(ui.readerPanel!=='exit' || !target.isConnected || ui.exitChoice?.id!==id ||
        ui.exitChoice.turn!==target.dataset.turn || journeyMoment(run).token!==target.dataset.turn) return;
      ui.readerPanel=null;
      ui.exitChoice=null;
      void advanceReader(target); return;
    }
    case 'journey-earn':
    case 'journey-contact': {
      if(!target.isConnected) return;
      const selection=action==='journey-earn'?shiftDay(run):contactDay(run,id,target.dataset.turn);
      if(!selection) return;
      ui.calendar=selection;
      ui.calendarList=false;
      ui.readerError=null;
      ui.readerPanel='agenda';
      render({preserveScroll:false,fresh:true});
      const task=root.querySelector('.j-task.cal-suggest,.j-task[data-ref]') || root.querySelector('.j-appointment');
      task?.scrollIntoView({block:'center'});
      return;
    }
    case 'journey-relief':
    case 'journey-stat':
      if(!target.isConnected || ui.readerPanel && !(ui.readerPanel==='file' && target.closest('.j-file')) ||
        !Object.hasOwn(shortcutsByStat,id)) return;
      ui.readerError=null;
      showStat(root,run,target); return;
    case 'journey-quick-action': {
      const card=target.closest('.j-stat-pop');
      const sourceStat=card?.dataset.stat;
      const stat=target.dataset.forStat||sourceStat;
      const origin=card?.previousElementSibling?.dataset.statOrigin;
      const source=target.closest('.j-file')?'.j-file':'.j-hud';
      if(!target.isConnected || ui.readerPanel && !(ui.readerPanel==='file' && source==='.j-file') ||
        !Object.hasOwn(shortcutsByStat,stat)) return;
      let receipt;
      try {
        const before=run,idea=shortcutsByStat[stat].find(q=>q.id===id);
        if(!idea) return;
        run=quickAction(run,{turn:target.dataset.turn,id,stat});
        receipt={idea,changes:boostChanges(before,run),note:run.journey.boosts.at(-1).note,
          signal:stateChange(stateScene(before,journeyMoment(before)),stateScene(run,journeyMoment(run)))};
        ui.readerError=null;
        persist();
      } catch(error) { ui.readerError=error.message||t('That action is unavailable.'); }
      render();
      if(receipt) {
        const match=source+' [data-action="journey-stat"][data-stat="'+sourceStat+'"]';
        const ref=origin && root.querySelector(match+'[data-stat-origin="'+origin+'"]');
        const anchor=ref || root.querySelector(match+':not([data-stat-origin])') ||
          root.querySelector('.v-screen .j-pulse[data-stat="'+sourceStat+'"]');
        // A final experiment can replace the experiment link with a draft link.
        if(origin && !ref) anchor?.scrollIntoView({block:'nearest'});
        showStat(root,run,anchor,receipt);
      }
      return;
    }
    case 'journey-stamp-group':
      if(ui.readerPanel!=='album' || !target.isConnected || !Object.hasOwn(stampGroups,id)) return;
      Object.assign(ui,{stampGroup:id,stamp:null});
      render({preserveScroll:false});
      root.querySelector('.j-stamp-tabs [aria-pressed=true]')?.focus({preventScroll:true});
      return;
    case 'journey-seal':
      if(ui.readerPanel!=='album' || !target.isConnected ||
        !(meta.paperStamps?.includes(id) || meta.lifeStamps?.includes(id))) return;
      if(meta.yearSeal===id) delete meta.yearSeal;
      else meta.yearSeal=id;
      ui.stamp=id;
      saveMeta();
      render();
      root.querySelector('.j-pin-seal')?.focus({preventScroll:true});
      return;
    case 'journey-stamp':
      if(ui.readerPanel!=='album' || !target.isConnected || !stampIds.includes(id) && !lifeIds.includes(id)) return;
      ui.stamp=id;
      render();
      root.querySelector('.j-stamp-grid [aria-pressed=true]')?.focus({preventScroll:true});
      root.querySelector('.j-stamp-info')?.scrollIntoView({block:'nearest'});
      return;
    case 'journey-wear':
      if(ui.readerPanel!=='album' || !target.isConnected || !canWear(meta,id)) return;
      meta.settings.headwear=id;
      saveMeta(); render();
      root.querySelector('.j-closet [aria-pressed=true]')?.focus({preventScroll:true});
      return;
    case 'journey-album':
      ui.stamp=stampIds.includes(id) || lifeIds.includes(id)?id:null;
      ui.stampGroup=lifeIds.includes(id)?lifeCards[id].group:'paper';
      ui.readerPanel='album'; render({preserveScroll:false}); return;
    case 'journey-plan-next':
      if(ui.readerPanel || !target.isConnected) return;
      ui.calendar={...(nextOpen(run)||selectDay(run)),view:'day'};
      ui.calendarList=false;
      openDaily('agenda',true); return;
    case 'journey-wallet':
    case 'journey-agenda':
      openDaily(action==='journey-wallet'?'wallet':'agenda');
      return;
    case 'journey-agenda-switch':
      if(ui.readerPanel!=='agenda' || !target.isConnected) return;
      ui.calendarList=!ui.calendarList;
      render({preserveScroll:false});
      return;
    case 'journey-routine-list':
    case 'journey-scope':
    case 'journey-routine-stop':
    case 'journey-routine': {
      if(ui.readerPanel!=='agenda' || !target.isConnected) return;
      const calendar=ui.calendar||{};
      const area=action==='journey-scope'?'.term-scope':'.term-bar';
      const turn=target.closest('[data-term-token]')?.dataset.termToken;
      try {
        ui.readerError=null;
        if(action==='journey-routine-list') ui.calendar={...calendar,terms:!calendar.terms};
        else if(action==='journey-scope') ui.calendar={...calendar,future:id==='future'};
        else {
          const {month,day,slot}=target.dataset;
          let receipt;
          if(action==='journey-routine-stop') {
            run=stopRoutine(run,{turn,rule:Number(id)});
            receipt=tr('Stopped. Your own entries are still here.','已停用。手动排的都保留了。');
          } else {
            const result=startRoutine(run,{turn,month:Number(month),day:Number(day),
              slot:slot===undefined?undefined:Number(slot),every:id});
            run=result.run;
            receipt=routineReceipt(result);
          }
          ui.calendar={...calendar,terms:true,receipt,applied:null,added:null,future:false,revise:false};
          persist();
          play(action==='journey-routine-stop'?'rewind':'fill');
        }
      } catch(error) {
        ui.readerError=error.message||t('That action is unavailable.');
      }
      render({preserveScroll:!ui.readerError});
      const box=root.querySelector(area);
      if(box) {
        box.tabIndex=-1;
        box.focus({preventScroll:true});
        if(action!=='journey-scope') box.scrollIntoView({block:'start'});
      }
      return;
    }
    case 'journey-category': {
      if(ui.readerPanel!=='agenda' || !target.isConnected) return;
      const {month,day,slot}=target.dataset;
      // Changing categories leaves a pending batch undo intact.
      ui.calendar={...ui.calendar,month:Number(month),day:Number(day),slot:Number(slot),category:id};
      render();
      root.querySelector('.j-categories [aria-pressed=true]')?.focus({preventScroll:true});
      root.querySelector('.j-planner .j-picker')?.scrollIntoView({block:'nearest'});
      return;
    }
    case 'journey-revise':
    case 'journey-move':
    case 'journey-move-cancel': {
      if(ui.readerPanel!=='agenda' || !target.isConnected) return;
      const {week,day,slot}=target.dataset;
      const calendar=ui.calendar;
      if(action==='journey-move-cancel') {
        const a=calendar.moving;
        ui.calendar={...selectDay(run,monthFor(a.week),a.day,a.slot),view:calendar.view};
      } else if(action==='journey-move') {
        const moving=planAt(run,Number(week),Number(day),Number(slot));
        if(!moving) return;
        ui.calendar={...selectDay(run,monthFor(moving.week),moving.day,moving.slot),view:calendar.view,moving};
      } else {
        const revise=!calendar.revise;
        ui.calendar={...calendar,revise};
      }
      ui.readerError=null;
      render({preserveScroll:action==='journey-revise'});
      const focus=ui.calendar.revise?'.j-picker h4':ui.calendar.moving?'.cal-moving':'.j-set';
      const box=root.querySelector(focus);
      if(box) {
        box.tabIndex=-1;
        box.focus({preventScroll:true});
        box.scrollIntoView({block:'nearest'});
      }
      return;
    }
    case 'journey-view':
    case 'journey-step':
    case 'journey-slot':
    case 'journey-month':
    case 'journey-today':
    case 'journey-day':
    case 'journey-hour': {
      if(ui.readerPanel!=='agenda' || !target.isConnected) return;
      const {month,day,slot,view}=target.dataset;
      const previous=ui.calendar;
      const fromList=ui.calendarList;
      const changedView=action==='journey-view' || view || fromList;
      const calendar=action==='journey-view' && previous?.day?
        {...previous}:selectDay(run,Number(month),Number(day),Number(slot));
      const exists=planAt(run,weekFor(calendar.month,calendar.day),calendar.day,calendar.slot);
      calendar.view=view||previous?.view||'month';
      if(previous?.moving) calendar.moving=previous.moving;
      if(!exists && !fromList && previous?.category) Object.assign(calendar,{category:previous.category,invite:previous.invite});
      ui.calendarList=false;
      ui.calendar=calendar;
      ui.readerError=null;
      render({preserveScroll:!changedView});
      const focus=action==='journey-hour' || action==='journey-slot'?'.j-times button[aria-pressed=true]':
        calendar.view==='month'?'.j-day[aria-pressed=true]':'.cal-mode [aria-pressed=true]';
      root.querySelector(focus)?.focus({preventScroll:true});
      // Selecting a date leaves the grid in place. Selecting a time takes
      // you directly to that specific booking or the first available action.
      if(action==='journey-hour' || action==='journey-slot' || fromList || target.classList.contains('j-quick-row')) {
        const lower=root.querySelector('.j-planner .cal-commit, .j-planner .j-set, .j-planner .j-tasks .j-task, .j-planner .j-held');
        lower?.scrollIntoView({block:'nearest'});
      }
      return;
    }
    case 'journey-move-here':
    case 'journey-preset':
    case 'journey-fill':
    case 'journey-unfill':
    case 'journey-repeat':
    case 'journey-schedule':
    case 'journey-market':
    case 'journey-buy': {
      const buy=action==='journey-buy'||action==='journey-market';
      const before=run;
      if(ui.readerPanel!==(buy?'wallet':'agenda') || !target.isConnected) return;
      const {week,day,slot,turn}=target.dataset;
      try {
        if(buy) {
          run=purchase(run,{turn,id});
          // Live purchases already have a slot in the campus film.
          // At a decision, leave a single receipt to play on closing the shop.
          if(!run.journey.live) ui.receiptCut={state:run,kind:actionCut({source:'purchase',id})};
        }
        else {
          const block={turn,id,week:Number(week),day:Number(day),slot:Number(slot),ref:target.dataset.ref,store:target.dataset.store};
          if(action==='journey-move-here') {
            const source=ui.calendar.moving;
            if(!source) return;
            run=movePlan(run,{turn,week:source.week,day:source.day,slot:source.slot,
              toWeek:block.week,toDay:block.day,toSlot:block.slot});
            delete ui.calendar.moving;
          } else if(action==='journey-preset') {
            // Quick plans always start in an editable month, even after viewing a receipt.
            const view=ui.calendar?.preset??ui.calendar;
            const result=applyPreset(run,{id,turn},view?.month<selectDay(run).month?undefined:view??undefined);
            run=result.run;
            ui.calendar={preset:result.preset};
          } else if(action==='journey-fill') {
            const result=fillWeeks(run,block);
            run=result.run;
            ui.calendar={...ui.calendar,applied:result.added};
          } else if(action==='journey-unfill') {
            run=undoWeeks(run,turn,ui.calendar?.applied);
            delete ui.calendar.applied;
          } else if(action==='journey-repeat') {
            const result=repeatPlan(run,block,ui.calendar?.added);
            run=result.run;
            ui.calendar={...ui.calendar,added:result.added};
          } else {
            const previous=planAt(run,block.week,block.day,block.slot);
            if(previous && id!=='clear' && !ui.calendar?.revise) return;
            run=ui.calendar?.future?changeRoutine(run,block):setPlan(run,block);
            ui.calendar={...selectDay(run,monthFor(block.week),block.day,block.slot),
              view:ui.calendar?.view,category:ui.calendar?.category,invite:ui.calendar?.invite};
          }
        }
        ui.readerError=null;
        if(before!==run) persist();
      } catch(error) {
        ui.readerError=error.message||t('That action is unavailable.');
      }
      const preset=action==='journey-preset';
      const undo=action==='journey-unfill' || preset && id==='undo';
      play(ui.readerError?'error':buy?'parcel':before===run?'click':action==='journey-schedule'?'pencil':undo?'rewind':'fill');
      render({preserveScroll:!buy && !preset && !ui.readerError});
      const result=root.querySelector(buy?'.j-pocket-ticket':preset?'.j-quick-plan':action==='journey-fill'?'.j-series':'.j-set');
      if(result) {
        if(buy && !ui.readerError) result.insertAdjacentHTML('beforeend',distinctionNotice(before,run)+foundStamps(ui.newLife));
        result.tabIndex=-1;
        result.focus({preventScroll:true});
        result.scrollIntoView({block:'nearest'});
      }
      return;
    }
    case 'journey-inbox':
      if(!target.isConnected || ui.saves || ui.confirm) return;
      if(ui.readerPanel==='fan') closeApps();
      else if(!ui.readerPanel) openApps();
      return;
    case 'journey-buddy':
      if(ui.readerPanel || !target.isConnected || sealedPaper(run) || meta.settings.buddy===false) return;
      Object.assign(ui,{readerPanel:'phone',phoneFocus:'slack',phoneTab:'dm',phoneRecord:null,phoneResult:null,
        timelineReturn:null,extraReturn:null,phoneFromFan:true,readerError:null});
      render({preserveScroll:false});
      root.querySelector('.j-phone-app')?.classList.add('j-phone-enter');
      if(root.querySelector('.buddy-history')) {
        const notes=root.querySelector('.buddy-history');
        notes.open=true;
        notes.scrollIntoView({block:'start'});
      }
      return;
    case 'journey-tour':
    case 'journey-feed':
      openDaily('feed',false,target.dataset.service||null); return;
    case 'journey-atlas':
      if(!target.isConnected || ui.readerPanel || !target.closest('.j-yearbook[data-sheet=atlas]')) return;
      ui.readerPanel='atlas';
      render({preserveScroll:false});
      root.querySelector('.j-extra-app')?.classList.add('j-phone-enter');
      return;
    case 'journey-flight':
      if(target.isConnected && !sealedPaper(run) &&
        (ui.readerPanel==='atlas' || ui.readerPanel==='extra' && ui.extra==='trip' || !ui.reader && run.phase==='ending'))
        replayRoute(root,run,target,meta.settings);
      return;
    case 'journey-ticket':
      if((ui.readerPanel==='atlas' || ui.readerPanel==='extra' && ui.extra==='trip') &&
        target.isConnected && !sealedPaper(run)) saveTicket(target,run);
      return;
    case 'journey-pet-tap':
      if(ui.readerPanel==='extra' && ui.extra==='pet' && target.isConnected && !sealedPaper(run)) petTap(target);
      return;
    case 'journey-extra-link':
      if(ui.readerPanel==='extra' && target.isConnected && !sealedPaper(run)) followAppLink(id,target.dataset.suggestion||target.dataset.booking);
      return;
    case 'journey-dash': {
      if(!['wallet','agenda'].includes(ui.readerPanel) || !target.isConnected || sealedPaper(run)) return;
      Object.assign(ui,{dashFrom:ui.readerPanel,dashTab:id,dashIndex:null,dashFirst:false,dashPost:null,readerPanel:'extra',
        extra:'dash',readerError:null,extraReturn:null});
      render({preserveScroll:false});
      root.querySelector('.j-extra-app')?.classList.add('j-phone-enter');
      return;
    }
    case 'journey-dash-tab':
    case 'journey-dash-log':
    case 'journey-order': {
      if(ui.readerPanel!=='extra' || ui.extra!=='dash' || !target.isConnected || sealedPaper(run)) return;
      ui.readerError=null;
      ui.dashFirst=false;
      if(action==='journey-dash-tab') {
        ui.dashTab=id;
        ui.dashIndex=null;
      } else if(action==='journey-dash-log') {
        if(!run.journey.errands?.[Number(id)]) return;
        ui.dashIndex=Number(id);
      } else {
        const before=run;
        try {
          run=orderErrand(run,{turn:target.dataset.turn,id},meta.settings.buddy!==false);
          ui.newApps=newApps(before,run,ui.newApps);
          ui.dashIndex=run.journey.errands.length-1;
          ui.dashFirst=ui.dashIndex===0;
          ui.dashPost=run.journey.errands.at(-1).note;
          ui.dashMotion=true;
          persist();
          play('parcel');
        } catch(error) {
          ui.readerError=error.message||t('That action is unavailable.');
          play('error');
        }
      }
      render({preserveScroll:false});
      root.querySelector('.dash-slip,.dash-tabs [aria-pressed=true]')?.focus({preventScroll:true});
      return;
    }
    case 'journey-extra':
      if(ui.readerPanel!=='fan' || !target.isConnected || !shelfApps(run).some(a=>a.key===target.dataset.service)) return;
      Object.assign(ui,{readerPanel:'extra',extra:target.dataset.service,readerError:null,extraReturn:null,
        dashFrom:null,dashTab:'meal',dashIndex:null,dashFirst:false,dashPost:null});
      render({preserveScroll:false});
      root.querySelector('.j-extra-app')?.classList.add('j-phone-enter');
      return;
    case 'journey-phone':
      if(!['feed','fan'].includes(ui.readerPanel) || !target.isConnected || !services.includes(target.dataset.service)) return;
      ui.phoneFromFan=ui.readerPanel==='fan';
      ui.phoneFocus=target.dataset.service;
      if(ui.phoneFromFan) {
        const moment=journeyMoment(run);
        if(phoneCue(run,moment,ui,meta.settings.buddy!==false)?.service===ui.phoneFocus) {
          ui.phoneRead=moment.token;
          ui.phonePage=run.journey.pages.length;
        }
      }
      ui.extraReturn=null;
      Object.assign(ui,{phoneSort:'cites',phoneTab:null,phoneRecord:null,phoneResult:null,timelineReturn:null,readerError:null});
      ui.readerPanel='phone';
      render({preserveScroll:false});
      root.querySelector('.j-phone-app')?.classList.add('j-phone-enter');
      return;
    case 'journey-phone-back':
      if(!target.isConnected) return;
      if(ui.readerPanel==='atlas') { ui.readerPanel=null; render(); return; }
      if(ui.readerPanel==='extra' && ui.extra==='dash') {
        if(ui.dashIndex!=null) {
          Object.assign(ui,{dashIndex:null,dashFirst:false,readerError:null});
          render({preserveScroll:false});
          root.querySelector('.dash-tabs [aria-pressed=true]')?.focus({preventScroll:true});
          return;
        }
        if(ui.dashFrom) {
          Object.assign(ui,{readerPanel:ui.dashFrom,dashFrom:null,readerError:null});
          render({preserveScroll:false});
          const button=root.querySelector('.j-sheet-body .dash-go');
          if(button?.closest('details')) button.closest('details').open=true;
          button?.focus({preventScroll:true});
          button?.scrollIntoView({block:'nearest'});
          return;
        }
      }
      if(ui.readerPanel==='extra') return openApps(ui.extra);
      if(ui.readerPanel!=='phone') return;
      if(ui.extraReturn) {
        const {key,jump}=ui.extraReturn;
        Object.assign(ui,{readerPanel:'extra',extra:key,extraReturn:null});
        render({preserveScroll:false});
        const link=[...root.querySelectorAll('.j-extra-app [data-jump]')].find(el=>el.dataset.jump===jump);
        link?.focus({preventScroll:true});
        link?.scrollIntoView({block:'nearest'});
        return;
      }
      if(ui.phoneFromFan) return openApps(ui.phoneFocus);
      if(ui.timelineReturn) {
        const key=ui.timelineReturn;
        ui.timelineReturn=null;
        ui.readerPanel='timeline';
        render({preserveScroll:false});
        const link=[...root.querySelectorAll('.d-sheet [data-jump]')].find(el=>el.dataset.jump===key);
        link?.focus({preventScroll:true});
        link?.scrollIntoView({block:'nearest'});
        return;
      }
      ui.readerPanel='feed';
      render({preserveScroll:false});
      root.querySelector(`.j-app-dock [data-service="${ui.phoneFocus}"]`)?.focus({preventScroll:true});
      return;
    case 'journey-app-view': {
      const timeline=ui.readerPanel==='timeline' && target.dataset.jump && !sealedPaper(run);
      const extra=ui.readerPanel==='extra' && target.dataset.jump && !sealedPaper(run);
      if(!target.isConnected || (!timeline && !extra && ui.readerPanel!=='phone')) return;
      const service=target.dataset.service||ui.phoneFocus;
      if(!unlockedPhones(run).includes(service)) return;
      if(timeline || extra) {
        ui.phoneFromFan=false;
        ui.timelineReturn=timeline?target.dataset.jump:null;
        ui.extraReturn=extra?{key:ui.extra,jump:target.dataset.jump}:null;
        ui.readerPanel='phone';
        ui.phoneSort='cites';
      }
      const changed=timeline || extra || service!==ui.phoneFocus;
      Object.assign(ui,{phoneFocus:service,phoneTab:id,phoneRecord:target.dataset.record,phoneResult:null,readerError:null});
      render({preserveScroll:false});
      if(changed) root.querySelector('.j-phone-app')?.classList.add('j-phone-enter');
      const record=ui.phoneRecord ? root.querySelector('[data-linked-record][open], .pa-record[open]') : null;
      const attempt=(timeline || extra) && record?.querySelector(`.pa-attempt[data-attempt="${Number(target.dataset.attempt)}"]`);
      const focus=attempt || record?.querySelector('summary') || root.querySelector('.pa-tabs [aria-pressed=true]');
      focus?.focus({preventScroll:true});
      if(record) (attempt||record).scrollIntoView({block:'start'});
      return;
    }
    case 'journey-app-task': {
      if(ui.readerPanel!=='phone'||!target.isConnected||target.dataset.service!==ui.phoneFocus) return;
      const before=run;
      try {
        run=applyAppTask(run,target.dataset);
        ui.readerError=null;
        ui.phoneResult=target.dataset.kind==='apply'?{employer:id}:target.dataset.kind==='book'?{week:Number(target.dataset.week),day:Number(target.dataset.day),slot:Number(target.dataset.slot)}:
          {note:run.journey.boosts.at(-1).note,changes:boostChanges(before,run)};
        persist();
      } catch(error) {
        ui.phoneResult=null;
        ui.readerError=error.message||t('That action is unavailable.');
      }
      render({preserveScroll:false});
      const result=root.querySelector('.pa-result');
      result?.focus({preventScroll:true});
      play(ui.readerError?'error':target.dataset.kind==='book'?'pencil':'send');
      return;
    }
    case 'journey-app-choose': {
      if(ui.readerPanel!=='phone'||!target.isConnected||target.dataset.service!==ui.phoneFocus) return;
      const scene=journeyMoment(run);
      if(scene.token!==target.dataset.turn||!handlesScene(run,ui.phoneFocus,scene)||
        !scene.options.some(o=>o.id===id)||needsSignature(scene,id)) return;
      ui.readerPanel=null;
      void advanceReader(target);
      return;
    }
    case 'journey-sort':
      if(ui.readerPanel!=='phone' || ui.phoneFocus!=='scholar' || !target.isConnected) return;
      ui.phoneSort=id;
      render();
      return;
    case 'journey-respond': {
      if(!['feed','phone'].includes(ui.readerPanel) || !target.isConnected) return;
      const {service}=target.dataset;
      try {
        ui.phoneResult=null;
        run=respond(run,target.dataset,meta.settings.buddy!==false);
        ui.phoneFocus=service;
        ui.readerError=null;
        persist();
      } catch(error) {
        ui.readerError=error.message||t('That action is unavailable.');
      }
      render();
      play(ui.readerError?'error':'send');
      const response=root.querySelector(`[data-service="${service}"] .j-feed-response`);
      if(response && response.textContent) {
        response.tabIndex=-1;
        response.focus({preventScroll:true});
        response.scrollIntoView({block:'nearest'});
      }
      return;
    }
    case 'journey-menu': ui.readerPanel='menu'; render(); return;
    case 'journey-paper-film': replayPaper(root,run,target,meta.settings); return;
    case 'journey-soften': editOpening(target); if(!ui.readerPanel) fitReader(root); return;
    case 'journey-read-report':
      ui.readerPanel='margin'; render({preserveScroll:false}); return;
    case 'journey-report': selectReport(target); if(!ui.readerPanel) fitReader(root); return;
    case 'journey-film': replayTransition(root,run,id,meta.settings); return;
    case 'journey-turn': turnYearbook(Number(id)); return;
    case 'journey-bookmark':
      if(ui.readerPanel!=='rewind' || ui.readerBusy || !target.isConnected || !forks(run).includes(Number(id))) return;
      ui.rewindTo=Number(id);render({preserveScroll:true});
      root.querySelector('.j-revisit button[aria-pressed=true]')?.focus({preventScroll:true});
      return;
    case 'journey-rewind':
      ui.rewindTo=undefined;
      ui.readerPanel='rewind'; render({preserveScroll:false}); return;
    case 'journey-timeline':
    case 'journey-letters':
    case 'journey-new':
    case 'journey-replay':
    case 'journey-file':
    case 'journey-margin':
    case 'journey-journal':
      ui.readerPanel=action.slice('journey-'.length); render({preserveScroll:false}); return;
    case 'journey-confirm': {
      if (ui.readerPanel==='rewind') { void changeOneChoice(); return; }
      if (ui.readerPanel==='replay') {
        const echo=previousDraft(run);
        if(echo) startRun(run.seed,run.originalForm,true,echo);
      } else if(ui.readerPanel==='new') startRun(undefined,undefined,true);
      return;
    }
    case 'journey-fold':
    case 'journey-close': ui.readerPanel=null; render(); return;
    case 'journey-interview-clock':
      if(!target.isConnected || ui.readerPanel || !ui.reader || target.dataset.turn!==journeyMoment(run).token) return;
      meta.settings.oralUntimed=target.getAttribute('aria-checked')==='true';
      saveMeta(); render(); return;
    case 'journey-pace':
      ui.pace=(ui.pace||run.journey.pace)==='quick'?'story':'quick';
      meta.settings.readerPace=ui.pace;
      saveMeta(); render(); return;
    case 'skip-meeting-arrival': desktop.skipMeetingArrival(); return;
    case 'boot-skip': ui.screen = 'home'; render(); return;
    case 'home': ui.screen = 'home'; ui.minimized = false; ui.confirm = null; ui.dialog = null; ui.wizardStep = 0; render({ preserveScroll: false }); return;
    case 'collection': ui.screen = 'collection'; ui.minimized = false; render({ preserveScroll: false }); return;
    case 'back-to-game': ui.screen = 'game'; ui.minimized = false; render({ preserveScroll: false }); return;
    case 'guide-off': ui.guideOff = true; render(); return;
    case 'keep-yearbook': downloadYearbook(run,ui.yearPage||0,meta.yearSeal); return;
    case 'keep-pdf': {
      if(!target.isConnected || run?.phase!=='ending' || ui.readerPanel || target.disabled) return;
      target.disabled=true;
      const notice=root.querySelector('.b-pdf-notice');
      try {
        downloadPDF(run,meta,notice);
        play('stamp');
      } catch(error) {
        console.error('Yearbook export failed',error);
        if(notice) notice.textContent=tr('Could not create the PDF. Please retry or save a page as an image.',
          '这次 PDF 没存下来。可以重试，或先把这页存为海报。');
      } finally {
        if(target.isConnected) target.disabled=false;
      }
      return;
    }
    case 'keep-postcard': downloadSouvenir(run); return;
    case 'keep-statement':
      if (run?.story) downloadText(statementText(run),`academic-os-statement-${run.seed}.txt`,'text/plain;charset=utf-8');
      return;
    case 'story-replay': {
      const echo = previousDraft(run);
      if (echo) startRun(run.seed,run.originalForm,true,echo);
      return;
    }
    case 'story-start':
      if (!run || run.phase === 'ending') { startRun(undefined,undefined,true); return; }
      enterStory(run); ui.screen = 'game'; ui.app = 'story'; ui.minimized = false;
      ui.revealSeed = null; ui.dialog = null; persist(); render({preserveScroll:false}); return;
    case 'story-speed':
      ui.storySpeed = !ui.storySpeed; render({preserveScroll:false}); return;
    case 'story':
      ui.storySpeed = false;
      if (id === 'conference') ui.talkStage = null;
      if (ui.app === 'story') perform({type:'STORY',id,value:id === 'friday' ? Number(target.dataset.value) : target.dataset.value});
      return;
    case 'milestone':
      perform(document.querySelector('#exam-quick')?.checked ? {type:'STORY',id:'exam',value:id} : {type:'MILESTONE',id});
      return;
    case 'wiz-choice': ui.wizardChoice = id; render(); return;
    case 'wiz-next': wizardNext(); return;
    case 'wiz-back': ui.wizardStep = Math.max(0, ui.wizardStep - 1); render(); return;
    case 'wiz-submit': submitProfile(); if (meta.settings.tips) { ui.dialog = 'tips'; render(); } return;
    case 'wiz-cancel': if (run && run.phase !== 'ending') { ui.screen = 'game'; } ui.wizardStep = 0; render(); return;
    case 'new': if (run && run.phase !== 'ending') { ui.confirm = 'new'; render(); } else { ui.screen = 'home'; ui.wizardStep = 0; ui.wizardChoice = 'new'; render(); } return;
    case 'reset': ui.confirm = 'reset'; render(); return;
    case 'cancel-confirm': ui.confirm = null; render(); return;
    case 'confirm':
      if (ui.confirm === 'reset') { const error = resetSave(storage); if (error) { ui.saveError = error; ui.confirm = null; render(); return; } run = null; meta = emptyMeta(); loaded.run = null; loaded.meta = meta; notices = []; ui = { ...ui, screen: 'home', confirm: null, wizardStep: 0, wizardChoice: 'new', eula: false }; }
      else { ui.confirm = null; ui.screen = 'home'; ui.wizardStep = 0; ui.wizardChoice = 'new'; }
      render(); return;
    case 'about': ui.dialog = 'about'; render(); return;
    case 'pause-scene': ui.dialog = 'pause'; render(); return;
    case 'pause-activity': ui.dialog = 'activity-pause'; render(); return;
    case 'accessibility': ui.comfortReturn = ['pause', 'activity-pause'].includes(ui.dialog) ? ui.dialog : null; ui.dialog = 'accessibility'; render(); return;
    case 'language': setLanguage(id); return;
    case 'tips': ui.dialog = 'tips'; render(); return;
    case 'shutdown': ui.dialog = 'shutdown'; render(); return;
    case 'close-dialog': closeDialog(); return;
    case 'dismiss-award': document.querySelector('.award-toast')?.remove(); return;
    case 'dismiss-balloon': ui.balloons = ui.balloons.filter(b => String(b.id) !== id); render(); return;
    case 'start-menu': ui.startMenu = !ui.startMenu; ui.menu = null; render(); return;
    case 'menu': ui.menu = ui.menu === id ? null : id; ui.startMenu = false; render(); return;
    case 'new-run': ui.menu = null; if (run && run.phase !== 'ending') { ui.confirm = 'new'; render(); } else { ui.screen = 'home'; ui.wizardStep = 0; ui.wizardChoice = 'new'; render({ preserveScroll: false }); } return;
    case 'save-now': ui.menu = null; persist(); ui.saveNote = ui.saveError || t('Saved.'); render(); return;
    case 'to-wizard': ui.menu = null; ui.screen = 'home'; ui.minimized = false; ui.wizardStep = 0; render({ preserveScroll: false }); return;
    case 'lang-toggle': ui.menu = null; setLanguage(meta.settings.lang === 'zh' ? 'en' : 'zh'); return;
    case 'copy-seed': ui.menu = null; copyText(run ? String(run.seed) : ''); return;
    case 'copy-notes': {
      ui.menu = null;
      const lines = (run?.history || []).filter(h => h.month === run.month).map(h => entryText(run, h));
      copyText(lines.join('\n'));
      return;
    }
    case 'minimize': ui.minimized = true; render(); return;
    case 'restore': ui.minimized = false; render(); return;
    case 'maximize': document.querySelector('.workspace')?.classList.toggle('no-side'); return;
    case 'close-window': if (run?.phase === 'playing') ui.minimized = true; else ui.screen = 'home'; render(); return;
    case 'sound': audioPreference('sound',!meta.settings.sound); if (meta.settings.sound) play('send'); render(); return;
    case 'quiet': meta.settings.quiet = !meta.settings.quiet; saveMeta(); render(); return;
    case 'text-size': {
      const dir = id === 'down' ? -1 : 1;
      meta.settings.textSize = Math.max(0, Math.min(TEXT_SIZES.length - 1, (meta.settings.textSize ?? 1) + dir));
      applyTextSize(); saveMeta(); render(); return;
    }
    case 'leave-note':
      leaveDeskNote(run, meta, Number(id)); persist(); render(); return;
    case 'keep-note':
      perform({ type: 'KEEP_NOTE' }, { preserveScroll: false }); return;
    case 'pin-moment':
      perform({ type: 'PIN_MOMENT', index: Number(id) }); return;
    case 'buddy':
    case 'buddy-reply':
      if (meta.settings.buddy === false) return;
      perform(action === 'buddy' ? { type:'BUDDY', id, topic:target.dataset.topic }
        : { type:'BUDDY_REPLY', id, answer:target.dataset.answer }, { preserveScroll:false });
      if (action === 'buddy' && !meta.settings.quiet) play('notify');
      return;
    case 'pocket-tab':
      choosePocketTab(id); render({ preserveScroll: false }); return;
    case 'night-reply':
      perform({ type: 'NIGHT_REPLY', index: Number(target.dataset.index), answer: Number(id) }, { preserveScroll: false });
      document.querySelector('.night-last')?.focus({ preventScroll: true });
      return;
    case 'open': {
      ui.revealSeed = null;
      ui.storySpeed = false;
      if (target.dataset.app === 'story' && desktop.appAvailable(run,'story')) {
        enterStory(run);
        persist();
      } else if (run?.story?.active && ['dashboard','gradapply'].includes(target.dataset.app)) {
        run.story.active = false;
        persist();
      }
      if (target.dataset.app === 'pocket') {
        choosePocketTab(target.dataset.page || 'today');
        if (ui.pocketTab === 'night' && !meta.settings.quiet) play('notify');
      }
      if (target.dataset.app === 'gradapply-status' && !['interviews', 'admissions'].includes(run?.phase)) { ui.app = 'pocket'; ui.pocketTab = 'record'; render({ preserveScroll: false }); return; }
      if (target.dataset.app === 'gradapply-status') { ui.app = null; ui.gaTab = 'interviews'; render({ preserveScroll: false }); return; }
      if (target.dataset.app === 'gradapply') {
        ui.screen = 'game'; ui.minimized = false; ui.gaTab = null; ui.app = null;
        const school = target.dataset.school;
        if (school && run.phase === 'prep') { ui.prepSection = 'advisors'; ui.gaSchool = school; }
        if (school && run.phase === 'application') ui.gaFilter = 'all';
        if (target.dataset.section) ui.prepSection = target.dataset.section;
        render({ preserveScroll: false });
        if (target.dataset.section || (school && run.phase === 'prep')) document.querySelector('.prep-panel:not([hidden])')?.focus();
        if (school && run.phase === 'application') {
          const row = document.getElementById('program-' + school);
          row?.focus({ preventScroll:true }); row?.scrollIntoView({ block:'start' });
        }
        return;
      }
      if (!desktop.appAvailable(run, target.dataset.app)) return;
      closeCompose();
      if (target.dataset.app !== 'browser') ui.submissionReceipt = null;
      ui.screen = 'game'; ui.app = target.dataset.app; ui.minimized = false;
      // A jump that names a destination lands on it. "Open OpenRegret" used to open Netscope on
      // whatever tab you last left it on, which is not what the button said.
      const page = target.dataset.page;
      if (page) {
        if (ui.app === 'browser') ui.browserTab = page;
        else if (ui.app === 'chat') ui.chatChannel = page;
        else if (ui.app === 'life') ui.lifeTab = page;
        else if (ui.app === 'portal') ui.portalTab = page;
        else if (ui.app === 'mail') { ui.selectedMail = page; ui.mailFolder = run.inbox.find(m => m.id === page)?.folder || 'inbox'; }
      }
      if (ui.app === 'mail' && !ui.selectedMail) ui.selectedMail = run.inbox[0]?.id;
      if (ui.app === 'mail' && page) perform({ type: 'READ_MAIL', id: page }, { preserveScroll: false });
      else if (ui.app === 'chat') perform({ type: 'READ_CHAT', channel: ui.chatChannel }, { preserveScroll: false });
      else render({ preserveScroll: false });
      return;
    }
    case 'campus-post': ui.campusId = id; render({ preserveScroll:false }); return;
    case 'browser-tab': closeCompose(); if (id !== 'openregret') ui.submissionReceipt = null; ui.browserTab = id; render({ preserveScroll: false }); return;
    case 'receipt-plan':
      ui.submissionReceipt = null; ui.app = 'dashboard'; render({ preserveScroll: false });
      { const heading = document.querySelector('.client h1'); if (heading) { heading.tabIndex = -1; heading.focus(); } }
      return;
    case 'receipt-view':
      ui.submissionReceipt = null; perform({ type: 'SELECT_PROJECT', id }, { preserveScroll: false });
      { const heading = document.querySelector('.client h1'); if (heading) { heading.tabIndex = -1; heading.focus(); } }
      return;
    case 'chatphd-prompt': {
      const prompt = desktop.chatPrompts.find(x => x.id === id);
      if (prompt) perform({ type: 'CHATPHD_SAY', topic: id, text: t(prompt.text) });
      document.querySelector('#chatphd-input')?.focus();
      return;
    }
    case 'chatphd-view': {
      const destination = document.querySelector(id === 'tools' ? '.cph-tools' : '#chatphd-input');
      destination?.focus(); destination?.scrollIntoView({ block: 'nearest' });
      return;
    }
    case 'chatphd':
    case 'chatphd-resolve': {
      perform({ type: action === 'chatphd' ? 'CHATPHD' : 'CHATPHD_RESOLVE', id });
      const result = document.querySelector('.cph-suggestion, .cph-result');
      result?.focus(); result?.scrollIntoView({ block: 'nearest' });
      return;
    }
    case 'job-portal': ui.jobPortal = id; render({ preserveScroll: false }); return;
    case 'bench-start': {
      if (!run || run.stage !== 'plan') return;
      run.stage = 'minigame'; run.minigame = 'bench'; persist(); render({ preserveScroll: false });
      play('click');
      return;
    }
    case 'bench-careful': desktop.benchChoose('careful'); return;
    case 'bench-connect': desktop.benchChoose('connect'); return;
    case 'bench-next': desktop.benchNext(); return;
    case 'lecture-choice': desktop.lectureChoice(id); return;
    case 'lecture-skip': desktop.listenToEnd(); return;
    case 'cluster-advance': desktop.clusterAdvance(); return;
    case 'exam-advance': desktop.examAdvance(); return;
    case 'bench-strike': desktop.strike(); return;
    case 'cluster-start': {
      if (!run || run.stage !== 'plan') return;
      run.stage = 'minigame'; run.minigame = 'cluster'; persist(); render({ preserveScroll: false });
      play('click');
      return;
    }
    case 'cluster-line': desktop.clusterPick(Number(id)); play('click'); return;
    case 'wb-mark': {
      // The marks live in the app, not in the run — a save should not carry a list of doodles.
      const host = event.target.closest('[data-wb-surface]');
      if (!host) return;
      const r = host.getBoundingClientRect();
      const out = desktop.markBoard(((event.clientX - r.left) / r.width) * 100, ((event.clientY - r.top) / r.height) * 100);
      if (out === 'flow' && run) { play('chime'); perform({ type: 'BOARD_FLOW' }); }
      else if (out === 'full') play('click');
      return;
    }
    case 'decide-thesis': perform({ type: 'DECIDE_THESIS' }, { preserveScroll: false }); return;
    case 'stuck-ask': perform({ type: 'STUCK_ASK', id }); return;
    case 'wb-erase': { const line = desktop.eraseBoard(); if (line && run) perform({ type: 'BOARD_ERASE', line }); return; }
    case 'summons': perform({ type: 'SUMMONS', id }, { preserveScroll: false }); return;
    case 'patent-meet': perform({ type: 'PATENT_MEET', id }, { preserveScroll: false }); return;
    case 'patent-action': perform({ type: 'PATENT_ACTION', id }, { preserveScroll: false }); return;
    case 'set-pace': perform({ type: 'SET_PACE', id }, { preserveScroll: false }); return;
    case 'net-talk': perform({ type: 'NET_TALK', id }); return;
    case 'net-collab': { const [who, size] = String(id).split('|'); perform({ type: 'NET_COLLAB', id: who, size }); return; }
    case 'net-do': perform({ type: 'DO_COLLAB', id }); return;
    case 'net-letter': perform({ type: 'NET_LETTER', id }); return;
    case 'net-intro': perform({ type: 'NET_INTRO', id }); return;
    case 'viva-move': desktop.vivaMove(id); play('click'); return;
    case 'exam-talk': desktop.examTalk(id); play('click'); return;
    case 'exam-interrupt': desktop.examInterrupt(id); play('click'); return;
    case 'exam-corridor': desktop.examCorridor(id); play('click'); return;
    case 'fixture': {
      if (desktop.fixtures[id]?.opens) { ui.board = true; render({ preserveScroll: false }); play('click'); return; }
      perform({ type: 'FIXTURE', id });
      // The line is two or three sentences and the status bar truncates it, so it goes on screen.
      // Read what the fixture said, not the last thing logged — see the note in engine/desk.js.
      if (run?.deskSaid) deskNote(run.deskSaid);
      return;
    }
    case 'read-all-mail': perform({ type: 'READ_MAIL_ALL' }, { preserveScroll: true }); return;
    case 'decision-read':
      ui.decision = target.dataset.source==='application' ? id : { mail: id }; render({ preserveScroll: false }); return;
    case 'close-cycle':
      ui.prepSection = null; ui.gaFilter = 'all'; ui.poi = {}; ui.contact = false;
      perform({ type: 'CLOSE_CYCLE' }); return;
    case 'decision-open': {
      ui.gaTab = null;
      // The letter opens in front of you, one at a time. Reading six of these in one screen is a
      // list; reading them one at a time is the week it actually was.
      perform({ type: 'OPEN_DECISION', id }, { preserveScroll: false });
      if (run?.applications?.find(a => a.schoolId === id)?.letter) { ui.decision = id; play('chime'); render({ preserveScroll: false }); }
      return;
    }
    case 'offer-open': { ui.offer = { school: id, advisor: target.dataset.advisor, done: false }; render({ preserveScroll: false }); play('click'); return; }
    case 'offer-close': { ui.offer = null; render({ preserveScroll: false }); return; }
    case 'offer-submit': {
      const yes = document.querySelector('input[name="reply"][value="yes"]')?.checked !== false;
      if (!yes) { perform({ type: 'ANSWER_OFFER', id, yes: false }, { preserveScroll: false }); ui.offer = null; render({ preserveScroll: false }); return; }
      // Ninety seconds, your legal name twice, and then the page that says thank you.
      ui.offer = { ...ui.offer, done: true };
      play('chime');
      render({ preserveScroll: false });
      return;
    }
    case 'offer-begin': {
      const adv = run?.advisors?.find(a => a.schoolId === id && a.id === (ui.offer?.advisor || run.applications.find(x => x.schoolId === id)?.poiId))
        || run?.advisors?.find(a => a.schoolId === id);
      ui.offer = null; ui.gaTab = null;
      if (adv) perform({ type: 'ENROLL', id: adv.id }, { preserveScroll: false });
      return;
    }
    case 'saves': { ui.saves = savedRunsState(); ui.saveNote = null; ui.startMenu = false; ui.menu = null; render({ preserveScroll: false }); return; }
    case 'saves-close': { clearTimeout(armTimer); backupRead++; backupText = null; ui.backupPreview = null; ui.saves = null; ui.saveNote = null; ui.saveArmed = null; render({ preserveScroll: false }); return; }
    case 'backup-choose': document.querySelector('#backup-file')?.click(); return;
    case 'backup-cancel': backupRead++; backupText = null; ui.backupPreview = null; ui.saveNote = null; render({ preserveScroll: false }); return;
    case 'recovery-export':
    case 'rescue-export':
    case 'backup-export': {
      const original = action === 'recovery-export';
      const rescue = action === 'rescue-export';
      const result = original ? exportRecoveryOriginal(storage, Number(id)) : rescue ? exportRunRescue(run) : exportBackup(storage, run, meta);
      if (result.error) {
        if (ui.saves && !original && !rescue) ui.saves.rescueOffered = true;
        ui.saveNote = backupError(result.error); render(); return;
      }
      const filename = original ? `academic-os-original-${Number(id) + 1}.json` : `academic-os-${rescue ? 'current-run-rescue' : 'backup'}-${new Date().toISOString().slice(0, 10)}.json`;
      downloadText(result.text,filename,'application/json');
      ui.saveNote = original ? t('Original download started. This build cannot resume this recovery data.') : rescue ? t('Current-run rescue download started. Keep the file; it does not contain your other saves.') : t('Backup download started. Keep the file to restore your progress later.'); render(); return;
    }
    case 'backup-restore': {
      if (!backupText || !ui.backupPreview) return;
      const result = importBackup(storage, backupText);
      if (result.error) { ui.saveNote = backupError(result.error); render(); return; }
      // Reload stops all in-flight minigames and resumes through the normal save loader.
      location.reload(); return;
    }
    case 'slot-save': {
      // Copying the live run into a slot. The autosave keeps writing to its own key, so this is a
      // snapshot rather than a move: you can put the run down and pick it up later.
      clearTimeout(armTimer); ui.saveArmed = null;
      const err = writeSlot(storage, Number(id), run);
      ui.saveNote = err || t('Saved to slot {n}.', { n: id });
      ui.saves = savedRunsState();
      render({ preserveScroll: false });
      return;
    }
    case 'slot-delete': {
      // Arm, then fire. The second click inside a few seconds is the confirm.
      if (ui.saveArmed !== Number(id)) {
        ui.saveArmed = Number(id);
        ui.saveNote = t('Click Sure? to delete slot {n}. Nothing else is affected.', { n: id });
        render({ preserveScroll: false });
        clearTimeout(armTimer);
        armTimer = setTimeout(() => { if (ui.saveArmed !== null) { ui.saveArmed = null; render({ preserveScroll: false }); } }, 5000);
        return;
      }
      clearTimeout(armTimer);
      ui.saveArmed = null;
      const err = deleteSlot(storage, Number(id));
      ui.saveNote = err || t('Slot {n} deleted. Your achievements are untouched.', { n: id });
      ui.saves = savedRunsState();
      render({ preserveScroll: false });
      return;
    }
    case 'slot-abandon': {
      // Ending the run that is open. Two clicks, and it goes back to the setup wizard rather than
      // leaving the player on a desktop belonging to a student who no longer exists.
      if (ui.saveArmed !== 'live') {
        ui.saveArmed = 'live';
        ui.saveNote = t('This ends the run that is open. Save it to a slot first if you want it back.');
        render({ preserveScroll: false });
        clearTimeout(armTimer);
        armTimer = setTimeout(() => { if (ui.saveArmed !== null) { ui.saveArmed = null; render({ preserveScroll: false }); } }, 5000);
        return;
      }
      clearTimeout(armTimer);
      ui.saveArmed = null;
      { const result = saveRun(storage, null, meta);
        if (result.error) { ui.saveError = result.error; ui.saveNote = result.error; render(); return; }
        meta = result.meta;
      }
      run = null; loaded.run = null; loaded.meta = meta; ui.dialog = null;
      ui.saves = null; ui.saveNote = null;
      ui.screen = 'home'; ui.wizardStep = 0; ui.wizardChoice = 'new'; ui.app = 'dashboard';
      render({ preserveScroll: false });
      return;
    }
    case 'slot-load': {
      const loadedRun = readSlot(storage, Number(id));
      if (!loadedRun) { ui.saveNote = t('That slot could not be read.'); render({ preserveScroll: false }); return; }
      stopSceneTimer(); ui.dialog = null;
      resetScreening();
      loaded.run=run=loadedRun; ui.newStamps=[]; ui.newLife=[]; ui.newBest='';
      if(!ui.reader && pendingTransition(run)) {
        ui.saves=null;
        ui.saveNote=null;
        seenAwards=null;
        return setPresentation(true,true);
      }
      if(ui.reader) { enterJourney(run); ui.readerPanel=null; ui.pace=null; ui.readerError=null; ui.yearPage=0; }
      else if(run.journey?.active) {
        leaveJourney(run);
        if(sealedPaper(run)) enterStory(run);
      }
      persist();
      ui.saves = null; ui.saveNote = null; ui.screen = 'game'; ui.app = run.story?.active && run.phase !== 'ending' ? 'story' : 'dashboard'; ui.minimized = false;
      ui.gaTab = null; ui.decision = null; ui.offer = null; ui.board = false; ui.thread = null;
      if(ui.reader) ui.app='journey';
      seenAwards = null;
      render({ preserveScroll: false });
      return;
    }
    case 'decision-close': { ui.decision = null; render({ preserveScroll: false }); return; }
    case 'offer-answer': { const [school, yes] = String(id).split('|'); perform({ type: 'ANSWER_OFFER', id: school, yes: yes === 'yes' }, { preserveScroll: false }); return; }
    case 'board-close': { ui.board = false; render({ preserveScroll: false }); return; }
    case 'photo-close': { if (run) { run.photo = null; persist(); render({ preserveScroll: false }); } return; }
    case 'crisis': perform({ type: 'CRISIS', id }, { preserveScroll: false }); return;
    case 'emeritus-consult': perform({ type: 'EMERITUS_CONSULT' }); return;
    case 'venture-review': perform({ type: 'VENTURE_REVIEW' }); return;
    case 'life-tab': ui.lifeTab = id; render({ preserveScroll: false }); return;
    case 'trip-visa': perform({ type: 'TRIP_VISA', id }, { preserveScroll: false }); return;
    case 'talk-intro': ui.talkStage = 'intro'; render({ preserveScroll: false }); return;
    case 'talk-start': {
      ui.talkStage = 'game'; render({ preserveScroll: false });
      play('click');
      desktop.startTalk((run.seed + run.month) >>> 0, tally => { ui.talkStage = 'result'; perform({ type: 'TRIP_TALK', tally }, { preserveScroll: false }); play('chime'); }, { selfPaced: !!meta.settings.selfPaced });
      return;
    }
    case 'talk-advance': desktop.advanceTalk(); return;
    case 'talk-qa': {
      ui.talkStage = 'qa'; render({ preserveScroll: false });
      beginQaClock();
      return;
    }
    case 'trip-qa': {
      answerTripQuestion(id);
      return;
    }
    case 'trip-day': perform({ type: 'TRIP_DAY', id }, { preserveScroll: false }); return;
    case 'cv-step': ui.cvStep = (ui.cvStep ?? 0) + 1; play('click'); render(); return;
    case 'cv-all': ui.cvStep = (run.cv?.lines.length || 0); play('chime'); render(); return;
    case 'take-offer': ui.cvStep = 0; play('accept'); perform({ type: 'TAKE_OFFER', id }, { preserveScroll: false }); return;
    case 'epilogue': perform({ type: 'EPILOGUE', id }, { preserveScroll: false }); return;
    case 'epilogue-end': perform({ type: 'EPILOGUE', id: (run.epilogue && 'ok') || 'ok' }, { preserveScroll: false }); return;
    case 'trip-caught': perform({ type: 'TRIP_CAUGHT', id }, { preserveScroll: false }); return;
    case 'trip-upgrade': play('submit'); perform({ type: 'TRIP_UPGRADE', id }); return;
    case 'scholar-tab': ui.scholarTab = id; render({ preserveScroll: false }); return;
    case 'coffee': play('click'); perform({ type: 'COFFEE' }); return;
    case 'skip-meal': perform({ type: 'SKIP_MEAL' }); return;
    case 'pop-in': perform({ type: 'POP_IN' }); return;
    case 'run-into': perform({ type: 'RUN_INTO' }); return;
    case 'day-mode': perform({ type: 'DAY_MODE' }, { preserveScroll: false }); return;
    case 'life': perform({ type: 'LIFE', id }); return;
    case 'clinic': perform({ type: 'CLINIC', id }); return;
    case 'budget': perform({ type: 'BUDGET', id }); return;
    case 'reflect': perform({ type: 'REFLECT' }); return;
    case 'defense-talk': perform({type:'DEFENSE_TALK',kind:target.dataset.kind,key:target.dataset.key,id}); return;
    case 'ask-timeline':
    case 'timeline-move': {
      perform(action === 'ask-timeline' ? { type: 'ASK_TIMELINE' } : { type: 'TIMELINE_MOVE', id });
      const panel = document.querySelector('.gradtalk');
      panel?.setAttribute('tabindex', '-1');
      panel?.focus(); panel?.scrollIntoView({ block: 'start' });
      return;
    }
    case 'timeline-document': {
      perform({ type: 'TIMELINE_DOCUMENT', id, recipientId: target.dataset.recipient });
      const receipt = document.querySelector('[data-timeline-receipt]');
      receipt?.focus(); receipt?.scrollIntoView({ block: 'nearest' });
      return;
    }
    case 'react': perform({ type: 'REACT', id, reaction: target.dataset.reaction }); return;
    case 'chat-reply': perform({ type: 'CHAT_REPLY', id, kind: target.dataset.kind }); return;
    case 'dm-send': perform({ type: 'DM', id, opener: target.dataset.opener }); return;
    case 'dm-open': ui.chatChannel = `dm:${id}`; perform({ type: 'READ_CHAT', channel: ui.chatChannel }, { preserveScroll: false }); return;
    case 'ask-letter': perform({ type: 'ASK_LETTER', id }); return;
    case 'job-apply': perform({ type: 'JOB_APPLY', id, effort: target.dataset.effort }); return;
    case 'job-withdraw': perform({ type: 'JOB_WITHDRAW', id }); return;
    case 'job-disclose': perform({ type: 'JOB_DISCLOSE' }, { preserveScroll: false }); return;
    case 'work-auth': perform({ type: 'WORK_AUTH', id }); return;
    case 'intern-apply': perform({ type: 'INTERN_APPLY' }, { preserveScroll: false }); return;
    case 'intern-talk': perform({ type: 'INTERN_TALK', id }, { preserveScroll: false }); return;
    case 'intern-move': perform({ type: 'INTERN_MOVE', id }); return;
    case 'revise': perform({ type: 'REVISE', id }); return;
    case 'deposit': play('submit'); perform({ type: 'DEPOSIT' }, { preserveScroll: false }); return;
    case 'pay-debt': perform({ type: 'PAY_DEBT', amount: id }); return;
    case 'rebut-option': {
      const p = run.projects.find(project => project.id === run.activeProjectId);
      if (run.stage !== 'plan' || p?.status !== 'Rebuttal') return;
      const composer = { kind: 'rebuttal', optionId: id, done: false, ...desktop.rebuttalComposeContext(p) };
      ui.compose = composer;
      render(); play('click');
      streamText(desktop.rebuttalDraft(run, id), () => { if (ui.compose === composer && desktop.rebuttalComposeMatches(run, composer)) { composer.done = true; render(); } });
      return;
    }
    case 'rebut-send': {
      if (run.stage !== 'plan' || !desktop.rebuttalComposeMatches(run, ui.compose) || !ui.compose.done) return;
      const { optionId } = ui.compose;
      closeCompose(); play('submit');
      perform({ type: 'REBUT', id: optionId });
      return;
    }
    case 'select-project': closeCompose(); ui.submissionReceipt = null; perform({ type: 'SELECT_PROJECT', id }); return;
    case 'mail-folder': closeCompose(); ui.mailFolder = id; ui.selectedMail = null; render({ preserveScroll: false }); return;
    case 'mail-reply': closeCompose(); ui.compose = { mailId: id, optionId: null, done: false }; render(); return;
    case 'mail-option': beginCompose(target.dataset.mail, id); return;
    case 'mail-discard': closeCompose(); render(); return;
    case 'compose-skip': if (isStreaming()) finishStream(); return;
    case 'mail-archive': closeCompose(); perform({ type: 'READ_MAIL', id }); return;
    case 'mail-send': {
      if (!ui.compose || !ui.compose.done) return;
      const { mailId, optionId } = ui.compose;
      closeCompose(); play('submit');
      perform({ type: 'MAIL_REPLY', mailId, id: optionId });
      if (run && run.mailOutcome) { balloon(t('Reply sent'), run.mailOutcome, 'mail', 'notify'); run.mailOutcome = null; }
      return;
    }
    case 'chat-channel': closeCompose(); ui.chatChannel = id; perform({ type: 'READ_CHAT', channel: id }); return;
    case 'chat-menu': stopStream(); ui.compose = null; ui.chatMenu = true; ui.chatRequestFocus = id === 'requests'; render(); return;
    case 'chat-menu-close': ui.chatMenu = false; ui.chatRequestFocus = false; render(); return;
    case 'chat-option': {
      ui.chatMenu = false;
      ui.compose = { kind: 'chat', channel: ui.chatChannel, optionId: id, done: false };
      render();
      document.querySelector('.composer-input')?.focus();
      play('click');
      streamText(desktop.chatDraft(run, ui.chatChannel, id), () => {
        if (!ui.compose) return;
        const followingDraft = document.activeElement?.matches('.composer-input');
        ui.compose.done = true;
        render();
        if (followingDraft) document.querySelector('[data-action="chat-send"]')?.focus();
      });
      return;
    }
    case 'chat-send': {
      if (!ui.compose || ui.compose.kind !== 'chat' || !ui.compose.done) return;
      const { channel, optionId } = ui.compose;
      const text = composedText();
      const [kind, x, y] = optionId.split(':');
      closeCompose(); play('submit');
      if (kind === 'ask') perform({ type: 'ASK', id: x, text });
      else if (kind === 'soc') perform({ type: 'SOCIAL', channel, id: x, text });
      else if (kind === 'req') perform({ type: { do: 'REQUEST_DO', push: 'REQUEST_PUSH', decline: 'REQUEST_DECLINE' }[x], id: y, text });
      return;
    }
    case 'read-mail': closeCompose(); ui.selectedMail = id; perform({ type: 'READ_MAIL', id }); return;
    case 'apply': perform({ type: 'APPLY', schoolId: id, effort: ui.effort || 'generic', contact: !!ui.contact, poiId: target.dataset.target }); return;
    case 'prep-section': {
      if (!['statement', 'letters', 'advisors', 'logistics'].includes(id)) return;
      ui.prepSection = id;
      render();
      const section = document.querySelector(`#prep-${id}`);
      section?.scrollIntoView({ block: 'start' });
      section?.focus({ preventScroll: true });
      return;
    }
    case 'prep-school-back': {
      const school = ui.gaSchool; ui.gaSchool = null; render();
      document.querySelector(`[data-action="ga-school"][data-id="${school}"]`)?.focus();
      return;
    }
    case 'prep-school-reset': ui.prepTopic = ''; ui.prepSearch = ''; render(); return;
    case 'ga-tab': ui.gaTab = id; render({ preserveScroll: false }); return;
    case 'ga-school': {
      const opening = ui.gaSchool !== id;
      ui.gaSchool = opening ? id : null;
      render();
      if (opening) {
        const panel = document.querySelector('.faculty-panel');
        panel?.setAttribute('tabindex', '-1'); panel?.focus({ preventScroll: true });
        (document.querySelector('#prep-advisors') || panel)?.scrollIntoView({ block: 'start' });
      }
      return;
    }
    case 'ga-top':
      document.querySelector('.client').scrollTop = 0;
      document.querySelector('.topstrip [data-action=admissions]:enabled')?.focus({ preventScroll: true });
      return;
    case 'ga-filter': ui.gaFilter = id; render(); return;
    case 'ga-poi': ui.poi = { ...(ui.poi || {}), [id]: target.dataset.target }; render(); return;
    case 'ga-thread': ui.thread = id; render(); return;
    case 'close-thread': ui.thread = null; render(); return;
    case 'prep': perform({ type: 'PREP', id, target: target.dataset.target }); return;
    case 'email': perform({ type: 'EMAIL', advisorId: target.dataset.target, id }); return;
    case 'student': perform({ type: 'STUDENT', advisorId: target.dataset.target, id }); return;
    case 'interview': perform({ type: 'INTERVIEW', schoolId: target.dataset.target, id }); return;
    case 'visit': perform({ type: 'VISIT', advisorId: target.dataset.target, id }); return;
    case 'decisions': ui.gaTab = null; perform({ type: 'DECISIONS' }); return;
    case 'wait-april': perform({ type: 'WAIT_APRIL' }); return;
    case 'wizard': { const p = run.projects.find(x => x.id === run.activeProjectId); perform({ type: 'WIZARD', venueId: p?.wizardStep === 0 ? id : undefined }); return; }
    case 'continue': play('click'); perform({ type: 'CONTINUE' }); return;
    case 'dismiss-report': play('chime'); perform({ type: 'DISMISS_REPORT' }); return;
    case 'choice': stopSceneTimer(); play('click'); perform({ type: 'CHOICE', id }); if (run?.lastRoll) showRoll(run.lastRoll); return;
    case 'pushback': stopSceneTimer(); play('click'); perform({ type: 'PUSHBACK', id }); return;
    case 'lecture-toggle': desktop.toggleWork(); return;
    default: break;
  }
  const actions = {
    admissions: { type: 'ADMISSIONS' }, enroll: { type: 'ENROLL', id }, 'ask-student': { type: 'ASK_STUDENT', id },
    plan: { type: 'PLAN', id }, 'start-project': { type: 'START_PROJECT' }, 'start-side': { type: 'START_SIDE' }, 'select-project': { type: 'SELECT_PROJECT', id },
    'write-session': { type: 'WRITE_SESSION' }, write: { type: 'WRITE', amount: 5 }, hype: { type: 'HYPE' }, 'send-advisor': { type: 'SEND_ADVISOR' }, 'skip-approval': { type: 'SKIP_APPROVAL' }, 'set-target': { type: 'SET_TARGET', id }, 'clear-target': { type: 'CLEAR_TARGET' }, zoom: { type: 'ZOOM' },
    submit: { type: 'SUBMIT' }, rebut: { type: 'REBUT', id }, recycle: { type: 'RECYCLE', id }, preprint: { type: 'PREPRINT' }, chatphd: { type: 'CHATPHD', id }, practice: { type: 'PRACTICE' }, grant: { type: 'GRANT' },
    'req-do': { type: 'REQUEST_DO', id }, 'req-push': { type: 'REQUEST_PUSH', id }, 'req-decline': { type: 'REQUEST_DECLINE', id }, ask: { type: 'ASK', id }, prelim: { type: 'MILESTONE', id }, milestone: { type: 'MILESTONE', id }, graduate: { type: 'MILESTONE', id },
    pace: { type: 'PACE' }, 'start-thesis': { type: 'START_THESIS' }, 'schedule-defense': { type: 'SCHEDULE_DEFENSE' },
  };
  if (actions[action]) { if (action === 'submit') play('submit'); if (action === 'admissions' || action === 'enroll') ui.gaTab = null; if (action === 'enroll') ui.thread = null; perform(actions[action]); }
});

if (languageMissing) notices.push(missingLanguage);
if(trial && !trial.active) trial.gallery(root);
else if(ui.reader) render();
else void openDesktop(true);

// Keep development uncached. Private browsing and unavailable Cache Storage
// should leave the normal online game usable.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const checkOffline = async () => {
    const registration = await navigator.serviceWorker.ready;
    // An older worker can own the tab during an update. Check again when
    // the new worker takes over without reloading the player's open scene.
    for (const key of await caches.keys()) {
      if (!key.startsWith('phdsim:'+registration.scope+':')) continue;
      if (!(await caches.match(import.meta.url,{cacheName:key}))) continue;
      ui.cached = true;
      const status=document.querySelector('[data-connection]');
      if (status) status.textContent=t('Offline ready');
      break;
    }
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => checkOffline().catch(() => {}));
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'offline.js')
    .then(checkOffline).catch(() => {});
}
