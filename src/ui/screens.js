import metadata from '../../package.json' with {type:'json'};
import { welcomeSky, nightEnding, nightCollection, outgoingNote, pinnedTranscript } from './pocket.js';
import { storyStart, tableEnding, replayOption } from './story.js';
import { statement } from './statement.js';
import { backupControls, backupPreview } from './backups.js';
import { esc, btn, bar, group, tag, money, note, dots, band } from './helpers.js';
import { icon } from './icons.js';
import { schools, backgrounds, topics, skillNames, achievements, advisorArchetypes, mutators } from '../data/catalog.js';
import { DISCLAIMER } from '../data/names.js';
import { REPO_URL, REPO_LABEL } from '../data/names.js';
import { cohortYear, dateLabel } from '../data/calendar.js';
import { ordinaryExitEpilogues } from '../data/endings.js';
import { ventureEnding } from '../engine/venture.js';
import { personality, lastName, entryDate, entryText, peerAffiliation } from '../engine/state.js';
import { t, languages, getLanguage } from '../i18n/index.js';

const select = (label, name, options, value) => `<label class="field"><span>${label}</span><select name="${name}">${options.map(([v, l]) => `<option value="${v}" ${String(value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;

export function setupWizard(ui, meta, saved, notices) {
  const step = ui.wizardStep || 0;
  const choice = ui.wizardChoice || (saved && saved.phase !== 'ending' ? 'continue' : 'new');
  const banner = `<div class="wizard-banner">${icon('wizard', 40)}<h2>Academic OS<br>${t('Setup')}</h2><small>US CS PhD Simulator<br>${t('No account · no server')}</small><small style="margin-top:auto">${meta.endings.length === 1 ? t('1 ending · {a} achievements found on this computer', { a: meta.achievements.length }) : t('{e} endings · {a} achievements found on this computer', { e: meta.endings.length, a: meta.achievements.length })}</small><small class="wiz-repo"><a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${esc(REPO_LABEL)}</a></small></div>`;
  const langRow = `<div class="row" style="margin-top:10px"><span class="small muted">${t('Language')} / 语言:</span>${languages.map(([id, label]) => btn(label, 'language', { id, cls: `small ${getLanguage() === id ? 'primary' : ''}` })).join('')}</div>`;
  let page = '', buttons = '';
  if (step === 0) {
    const opt = (id, label, desc, off = false) => `<button class="option ${choice === id ? 'selected' : ''}" data-action="wiz-choice" data-id="${id}" ${off ? 'disabled' : ''}><span class="radio"></span>${icon(id === 'continue' ? 'disk' : id === 'random' ? 'star' : id === 'collection' ? 'flag' : 'user', 22)}<span><b>${label}</b><span class="muted">${desc}</span></span><span></span></button>`;
    const draw = getLanguage() === 'zh' ? '拆开档案。身份、存款，还有一条陌生短信。' : 'Open a sealed file. A name, a bank balance, a text from a stranger.';
    page = `${welcomeSky()}
    <p class="night-intro">${getLanguage() === 'zh' ? '六年。三场考试。一位觉得周末是个好时机的导师。' : 'Six years. Three exams. One advisor who thinks Sunday is a good time.'}</p>
    ${storyStart(saved)}
    <div class="night-advanced">${getLanguage()==='zh' ? '完整桌面 · 选一项，再按「下一步」' : 'Full desktop · choose an option, then Next'}</div>
    <div class="radio-list night-options">${saved ? opt('continue', saved.phase === 'ending' ? t('Review the last run’s transcript') : t('Continue the saved run'), `${esc(saved.player.name)} · ${saved.phase === 'playing' ? dateLabel(saved.month, saved) : saved.phase === 'ending' ? esc(saved.ending.title) : t(saved.phase)} · ${esc(saved.program?.name || t('applying'))}`) : notices.length ? opt('continue', t('Continue the saved run'), t('No saved run on this computer'), true) : ''}
    ${opt('random', t('Randomize My Academic Fate'), draw)}
    ${opt('new', t('New applicant'), t('Answer a short questionnaire about the person behind the application.'))}
    ${opt('collection', t('Achievements & discoveries'), t('What you have survived so far.'))}</div>${langRow}${notices.map(n => note(esc(t(n)))).join('')}`;
    buttons = `${btn(t('Next >'), 'wiz-next', { cls: 'primary', attrs: 'data-default="1"' })}`;
  } else if (step === 1) {
    page = `<h1>${t('Before you begin')}</h1><p>${t('This is a work of satire about academic life. The forms are fictional. The feeling may be familiar.')}</p>
    <div class="setup-notice"><p>${t('All people, schools, labs, employers, and venues are fictional or parodies. Names are generated; any resemblance is coincidental.')}</p><p>${t('The simulation is not academic, financial, medical, or immigration advice. It is not affiliated with any real program.')}</p></div>
    <details class="optional-block setup-disclaimer"><summary>${t('Full disclaimer')}</summary><p>${esc(t(DISCLAIMER))}</p></details>
    <label class="check setup-acknowledgement"><input type="checkbox" id="eula" ${ui.eula ? 'checked' : ''}> ${t('I understand that everyone in this game is fictional.')}</label>`;
    buttons = `${btn(t('< Back'), 'wiz-back')}${btn(choice === 'new' ? t('Next >') : choice === 'random' ? t('Generate applicant') : t('Continue'), 'wiz-next', { cls: 'primary', disabled: !ui.eula, attrs: 'data-default="1"' })}`;
  } else {
    page = `<h1>${t('Before the uncertainty')}</h1><p class="small muted">${t('A few details about the person behind the application. There is no perfect profile; there are only different events.')}</p><form id="profile-form"><div class="form"><label class="field"><span>${t('Your name')}</span><input name="name" maxlength="40" value="${esc(t('Alex Student'))}" autocomplete="off" required></label>
    ${select(t('Where are you starting?'), 'background', Object.entries(backgrounds).map(([k, v]) => [k, v.name]))}
    ${select(t('Prior research experience'), 'experience', [['some', t('A little — enough to be curious')], ['extensive', t('Extensive — enough to be worried')], ['none', t('None yet')]])}
    ${select(t('Your strongest skill'), 'strength', skillNames.map(k => [k, t(k)]))}
    ${select(t('Prior publications'), 'publications', [['none', t('No publications yet')], ['yes', t('At least one paper')]])}
    ${select(t('Financial buffer'), 'buffer', [['normal', t('Some savings')], ['tight', t('A little precarious')], ['comfortable', t('Comfortable for now')]])}
    ${select(t('Domestic / international'), 'international', [['false', t('Domestic student')], ['true', t('International student')]])}
    ${select(t('Research interest'), 'topic', Object.entries(topics))}
    ${select(t('Career ambition'), 'ambition', [['undecided', t('Keep my options open')], ['academic', t('An academic career')], ['industry', t('Research in industry')]])}
    ${select(t('Preferred research style'), 'style', [['collaborative', t('Think with other people')], ['independent', t('Figure things out alone')]])}</div>
    <details class="optional-block"><summary>${t('A few optional ones (they change which story you get)')}</summary>
    <p class="tiny muted">${t('Every one of these can be left as “rather not say.” They do not make the run easier or harder; they decide which conversations you end up in.')}</p>
    <div class="form">
    ${select(t('Why are you actually doing this?'), 'whyHere', [['skip', t('Rather not say')], ['question', t('There is one question I want answered')], ['prove', t('To prove I can')], ['love', t('I like the work and nothing else fits')], ['stuck', t('It was the next thing on the list')], ['visa', t('It is also the way I get to stay')]])}
    ${select(t('Who else is in your life right now?'), 'household', [['skip', t('Rather not say')], ['alone', t('Nobody, currently')], ['partner', t('A partner')], ['partnerFar', t('A partner, in another city')], ['kids', t('A partner and a small child')], ['parent', t('A parent who needs me')]])}
    ${select(t('First in your family to do this?'), 'firstGen', [['skip', t('Rather not say')], ['yes', t('Yes — nobody at home has a doctorate')], ['no', t('No — somebody at home has been through it')]])}
    ${select(t('What are you most afraid of here?'), 'fear', [['skip', t('Rather not say')], ['fraud', t('Being found out')], ['money', t('Running out of money')], ['waste', t('Wasting the years')], ['letdown', t('Disappointing someone specific')]])}
    ${select(t('What would actually make you leave?'), 'dealbreaker', [['skip', t('Rather not say')], ['health', t('If it started costing my health')], ['money', t('If the arithmetic stopped working')], ['meaning', t('If I stopped believing the work mattered')], ['never', t('Nothing. I am finishing this.')]])}
    </div></details>
    <p class="tiny muted" style="margin-top:8px">${t('International status changes which situations you encounter (visas, taxes, distance), not your ability.')}</p></form>`;
    buttons = `${btn(t('< Back'), 'wiz-back')}${btn(t('Create applicant'), 'wiz-submit', { cls: 'primary', attrs: 'data-default="1"' })}`;
  }
  return `<div class="wizard-body">${banner}<div class="wizard-page">${page}</div></div><div class="wizard-buttons">${buttons}${btn(t('Cancel'), 'wiz-cancel')}</div>`;
}

export function endingApp(s, meta) {
  const venture = s.ending.id === 'spinout' ? ventureEnding(s) : null;
  const ending = venture ? { title: venture[0], text: venture[1] } : s.ending;
  const [title, desc] = personality(s);
  const papers = s.projects.flatMap(p => p.submissionHistory.map(h => ({ p, h })));
  const timeline = s.history.filter(h => !h.routine).slice(-40);
  const epilogues = { phd_faculty: t('Five years later, you are writing a grant at 2 a.m. and a student has just asked whether the change is small. You say yes.'), phd_industry: t('Five years later, you lead a team. Your calendar has a color for “thinking.” Nobody has ever booked it.'), phd_postdoc: t('Two years later, you are on the market again. You are better at it. The market is not.'), phd_startup: t('Three years later, the startup pivots to something adjacent to your thesis. The thesis is cited in the pitch deck, in a footnote.'), phd_open: t('That September, an offer arrives from a place you had not considered. You take it. It is fine. It is, honestly, more than fine.'), ...Object.fromEntries(Object.entries(ordinaryExitEpilogues).map(([id, text]) => [id, t(text)])) };
  // Current career runs already contain the player's five-year verdict. Do not append
  // a legacy two-year prediction after it (notably for the still-current postdoc ID).
  const epilogue = s.epilogue?.finished ? '' : epilogues[s.ending.id] || '';
  const relationship = s.advisor ? (s.relationship.conflict > 60 ? t('Strained') : s.relationship.trust > 65 ? t('Supportive') : t('Complicated')) : '—';
  return `<div class="transcript"><div class="hdr">${icon(s.ending.id.startsWith('phd_') ? 'grad' : s.ending.id === 'pass' ? 'star' : 'doc', 36)}<h1>${esc(ending.title)}</h1></div>
  <details class="ending-story" data-disclosure="ending-story" ${s.story?.active?'open':''}><summary>${t('Read your ending')}</summary>${String(ending.text).split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('')}${epilogue ? `<p class="small muted"><b>${t('Epilogue.')}</b> ${esc(epilogue)}</p>` : ''}</details>
  ${tableEnding(s)}
  ${replayOption(s)}
  <div class="ending-actions">${btn(t('Try another academic fate →'), 'new', { cls: 'primary' })}${btn(t('Achievements'), 'collection')}${btn(t('Saved runs'), 'saves')}</div>
  <p class="small muted">${t('The story is over. Explore its records in the desktop apps, or start a different story.')}</p>
  ${statement(s,true)}${nightEnding(s)}${pinnedTranscript(s)}${outgoingNote(s,meta)}
  <div class="cols two"><div><div class="persona"><span class="tiny muted">${t('YOUR ACADEMIC ALTER EGO')}</span><h2>${esc(title)}</h2><p style="margin:0">${esc(desc)}</p></div>
  ${group(t('Final stats'), `<table class="grid"><tr><td>${t('Hope')}</td><td class="num">${Math.round(s.player.stats.hope)}</td><td>${t('Papers accepted')}</td><td class="num">${s.counts.accepted}</td></tr><tr><td>${t('Confidence')}</td><td class="num">${Math.round(s.player.stats.confidence)}</td><td>${t('Rejections')}</td><td class="num">${s.counts.rejected}</td></tr><tr><td>${t('Money')}</td><td class="num">${money(s.player.stats.money)}</td><td>${t('Deadlines made / missed')}</td><td class="num">${s.counts.deadlinesMade} / ${s.counts.deadlinesMissed}</td></tr><tr><td>${t('Academic capital')}</td><td class="num">${Math.round(s.player.stats.academicCapital)}</td><td>${t('Advisor requests done / declined / ignored')}</td><td class="num">${s.counts.requestsDone} / ${s.counts.requestsDeclined} / ${s.counts.requestsExpired}</td></tr><tr><td>${t('Advisor relationship')}</td><td class="num">${relationship}</td><td>${t('Meetings held / cancelled')}</td><td class="num">${s.meetingStats.held} / ${s.meetingStats.cancelled}</td></tr><tr><td>${t('Holidays actually taken')}</td><td class="num">${s.counts.holidaysTaken}</td><td>${t('Preprints')}</td><td class="num">${s.counts.preprints}</td></tr><tr><td>${t('Years in the program')}</td><td class="num">${(s.month / 12).toFixed(1)}</td><td>${t('Milestones')}</td><td class="num">${['prelim', 'proposal', 'defense'].filter(k => s.milestones?.[k] === 'pass').map(k => t(k)).join(', ') || '—'}</td></tr></table>`)}
  ${group(t('Papers'), papers.length ? `<table class="grid"><tr><th>${t('Project')}</th><th>${t('Venue')}</th><th>${t('Outcome')}</th></tr>${papers.map(({ p, h }) => `<tr><td>${esc(p.title)}</td><td>${esc(h.venue)} <span class="muted tiny">${esc(h.date || '')}</span></td><td>${tag(t(h.outcome), /Accept|Spotlight|Oral|Award/.test(h.outcome) ? 'ok' : /Reject/.test(h.outcome) ? 'bad' : 'info')}</td></tr>`).join('')}</table>` : `<p class="muted small">${t('No submissions. The reviewers never knew what they missed.')}</p>`)}
  ${group(t('Achievements this run'), s.achievements.length ? s.achievements.map(id => `<div class="achv">${icon('star', 18)}<div><b>${esc(achievements[id]?.name || id)}</b><div class="small muted">${esc(achievements[id]?.desc || '')}</div></div></div>`).join('') : `<p class="muted small">${t('No badges this time. The experience still happened.')}</p>`)}</div>
  <div>${group(t('A record of being here'), `<div class="timeline">${timeline.map(h => `<div><time>${esc(entryDate(h))}</time><span>${esc(entryText(s, h))}</span></div>`).join('')}</div>`)}
  ${s.advisor ? group(t('The people'), `<p class="small">${t('Advisor')}: ${t('Prof. {name}', { name: s.advisor.name })} (${esc(advisorArchetypes.find(a => a.id === s.advisor.archetype)?.name)}). ${t('Conditions')}: ${s.mutators.map(id => esc(mutators.find(m => m.id === id)?.name || id)).join(', ')}.</p><p class="small">${t('Lab')}: ${s.labmates.map(l => esc(l.name)).join(', ')}. ${t('Cohort')}: ${s.peers.map(p => esc(p.name) + (p.status === 'remote' ? ` (${esc(peerAffiliation(s, p))})` : '')).join(', ')}.</p>`) : ''}</div></div>
  <div class="row between" style="margin-top:8px"><span class="tiny muted">${t('Seed {seed} · A different advisor is a different story.', { seed: s.seed })} ${esc(t(DISCLAIMER).slice(0, 120))}…</span></div></div>`;
}

export function collectionApp(meta, s = null) {
  // There is always a way back. Mid-run it returns you to where you were; otherwise, to the wizard.
  const back = s && s.phase !== 'ending'
    ? btn(`← ${t('Back to the game')}`, 'back-to-game', { cls: 'primary' })
    : btn(`← ${t('Back to the Setup Wizard')}`, 'home', { cls: 'primary' });
  return `<div class="row between" style="margin-bottom:8px">${back}<span class="tiny muted">${t('Nothing here is lost when a run ends.')}</span></div><h1>${t('Things you’ve survived')}</h1>${nightCollection(meta)}<p class="small muted">${t('Discoveries persist between runs on this computer.')}</p><div class="cols two">${(() => {
    // A secret is not a secret if the locked row tells you to water the plant twelve times: these
    // are meant to be found by touching something nobody told you to touch. But thirteen identical
    // "something is here" rows in a column read as a rendering fault, not as intrigue. So the
    // undiscovered ones are one line with a number on it, and each moves into the real list, with
    // its real name and the line that makes it land, at the moment you find it.
    const rows = Object.entries(achievements).filter(([id, a]) => !a.secret || meta.achievements.includes(id));
    const hidden = Object.entries(achievements).filter(([id, a]) => a.secret && !meta.achievements.includes(id)).length;
    const list = rows.map(([id, a]) => `<div class="achv ${meta.achievements.includes(id) ? '' : 'locked'}">${icon(meta.achievements.includes(id) ? 'star' : 'x', 18)}<div><b>${esc(a.name)}</b><div class="small muted">${esc(a.desc)}</div></div></div>`).join('');
    const veil = hidden ? `<div class="achv secret">${icon('key', 18)}<div><b>${t('{n} things nobody mentions', { n: hidden })}</b><div class="small muted">${t('Found by touching something nobody asked you to touch.')}</div></div></div>` : '';
    return group(t('Achievements'), list + veil);
  })()}<div>${group(t('Advisor archetypes discovered'), advisorArchetypes.map(a => tag(meta.archetypes.includes(a.id) ? a.name : '???', meta.archetypes.includes(a.id) ? 'ok' : '')).join(' '))}${group(t('Endings'), `<p>${t('{n} distinct ending(s)', { n: meta.endings.length })}: ${meta.endings.map(e => esc(t(e))).join(', ') || '—'}</p>`)}${group(t('Situations encountered'), `<p>${t('{n} of ~200 situations. New ones are weighted higher in future runs.', { n: meta.seenEvents.length })}</p>`)}</div></div>`;
}

export const aboutDialog = () => `<div class="modal"><section class="dialog narrow" role="dialog" aria-modal="true"><div class="titlebar"><span class="tb-title">${icon('info', 16)}<span>${t('About Academic OS')}</span></span></div><div class="body"><div class="row"><span>${icon('wizard', 40)}</span><div><b>Academic OS ${metadata.version}</b><br><span class="small muted">${t('US CS PhD Simulator · runs locally on your device')}</span></div></div><p class="small" style="margin-top:8px">${esc(t(DISCLAIMER))}</p><p class="tiny muted">${t('Venue timing uses representative official cycles from 2025–2027 and is projected by month into later fictional years. It is not a live deadline calendar; check each venue’s official site before a real submission.')}</p>
  <p class="small">${getLanguage()==='zh'
    ? '首次联网打开后，等首页显示“离线就绪”，就能离线继续玩。浏览器支持时，可以添加到主屏幕。换设备前，请在「文件 → 存档」里下载备份。'
    : 'Wait for “Offline ready” on the welcome screen while online. Add the game to your home screen where supported. Before moving devices, download a backup from File → Saved runs.'}</p>
  <p class="about-repo">${icon('browser', 14)} <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${esc(REPO_LABEL)}</a><br><span class="tiny muted">${t('Source, issues, and the seed of every bug you have ever hit.')}</span></p>
  </div><div class="buttons">${btn(t('OK'), 'close-dialog', { cls: 'primary', attrs: 'data-default="1"' })}</div></section></div>`;
export const tipsDialog = (s = null) => {
  // A new player starts in the application phase, so the tips about plans and LabChat are about
  // a screen they have not reached yet. Show them what is actually in front of them.
  const applying = s && ['prep', 'application', 'interviews', 'admissions'].includes(s.phase);
  const tips = applying ? [
    t('You are applying to graduate school. It is autumn {year} and the deadlines are in December.', {year:cohortYear(s)-1}),
    t('Energy is your preparation budget. Browsing is free; paid actions show their cost. You move to December when you choose to proceed.'),
    t('The blue box under the tabs always names the single next thing worth doing, with the button that does it. Follow it if you are unsure; ignore it once you are not.'),
    t('Your statement of purpose is the one document everyone reads. Draft it first, then improve it — naming an actual research question is worth more than anything else you can do to it.'),
    t('Research a program before you write to it. One Energy, and it tells you what people who are actually there say — which is not what the website says.'),
    t('Ask three people for letters. The note under each name is a real hint about what they would write.'),
    t('Then apply to four to eight programs, naming a professor of interest in each. One acceptance is all you need.'),
  ] : [
    t('Each turn: pick a plan, then press Continue (or Enter). Calm months pass in one step; deadline months run week by week; after year two, calm seasons pass three months at a time.'),
    t('Number keys 1–4 pick a choice in any conversation.'),
    t('Your advisor sends requests in LabChat. You can do them, push back, or decline. Ignoring them is also a choice, with a cost.'),
    t('You can message your advisor: ask for leave, funding, a letter, fewer meetings, or a plan. Answers depend on who they are and what month it is.'),
    t('Set a target deadline in OpenRegret. Real venues, real annual cycles.'),
    t('Stress is never shown as a number. Watch the desktop.'),
  ];
  return `<div class="modal"><section class="dialog narrow" role="dialog" aria-modal="true"><div class="titlebar"><span class="tb-title">${icon('info', 16)}<span>${t('Welcome to Academic OS')}</span></span></div><div class="body"><h2>${applying ? t('How this starts') : t('Did you know…')}</h2><ul class="small">${tips.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul><details class="optional-panel" data-disclosure="tips-more"><summary>${t('More guidance')}</summary><ul class="small">${tips.slice(3).map(x => `<li>${x}</li>`).join('')}</ul></details><label class="check"><input type="checkbox" id="tips-toggle" checked> ${t('Show tips at startup')}</label></div><div class="buttons">${btn(t('Close'), 'close-dialog', { cls: 'primary', attrs: 'data-default="1"' })}</div></section></div>`;
};

// Saved runs.
//
// One autosave was the whole system: starting anything new destroyed the run you had, and the only
// control was a button that also wiped six years of achievements. Three slots beside the autosave,
// in the idiom of the operating system it is pretending to be — a file list with a size, a date and
// a delete key — and one line making it clear that achievements are not part of what you are
// deleting, because that is the thing people are actually afraid of.
const savePhase = run => run.phase === 'ending' ? (run.ending?.title || t('Finished'))
  : run.phase === 'playing' ? t('{month} · Year {year}', { month: dateLabel(run.month, run), year: Math.floor(run.month / 12) + 1 })
  : { prep: t('Applying'), application: t('Applying'), interviews: t('Interviews'), admissions: t('Offers'), epilogue: t('After') }[run.phase] || t('In progress');

const whenLabel = ms => {
  if (!ms) return '';
  const mins = Math.round((Date.now() - ms) / 60000);
  if (mins < 1) return t('just now');
  if (mins < 60) return t('{n} min ago', { n: mins });
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return t('{n} hr ago', { n: hrs });
  return t('{n} day(s) ago', { n: Math.round(hrs / 24) });
};

export function savesDialog(slots, live, ui) {
  const armed = ui.saveArmed ?? null;
  const rescue = !!live && (ui.saves.unreadable || ui.saves.rescueOffered);
  const row = (id, run, extra = {}) => {
    const has = !!run;
    return `<div class="slot ${has ? '' : 'empty'} ${extra.live ? 'live' : ''}">
      <span class="slot-icon">${icon(extra.live ? 'computer' : has ? 'doc' : 'folder', 22)}</span>
      <div class="slot-body">
        <b>${extra.live ? t(ui.saves.unreadable ? 'Current run in this tab' : 'This machine (autosaves)') : t('Slot {n}', { n: id })}</b>
        ${has
          ? `<span class="slot-line">${esc(run.player.name)}${run.program ? ` · ${esc(run.program.name)}` : ''}</span>
             <span class="slot-sub">${esc(savePhase(run))}${run.savedAt ? ` · ${esc(whenLabel(run.savedAt))}` : ''} · ${t('seed {n}', { n: run.seed })}</span>`
          : `<span class="slot-sub">${t('Empty')}</span>`}
      </div>
      <div class="slot-acts">
        ${has && !extra.live ? btn(t('Load'), 'slot-load', { id, cls: 'small primary' }) : ''}
        ${!extra.live ? btn(has ? t('Overwrite') : t('Save here'), 'slot-save', { id, cls: 'small', disabled: !live, title: live ? '' : t('There is no run open.') }) : ''}
        ${has ? (extra.live
          ? btn(armed === 'live' ? t('Really abandon it?') : t('Abandon run'), 'slot-abandon', { cls: `small${armed === 'live' ? ' danger' : ''}` })
          : btn(armed === id ? t('Sure?') : t('Delete'), 'slot-delete', { id, cls: `small${armed === id ? ' danger' : ''}` })) : ''}
      </div>
    </div>`;
  };
  return `<div class="modal"><section class="dialog saves" role="dialog" aria-modal="true" aria-labelledby="sv-title">
    <div class="titlebar"><span class="tb-title">${icon('folder', 16)}<span id="sv-title">${t('Saved runs')}</span></span>${btn('✕', 'saves-close', { cls: 'tb-x' })}</div>
    <div class="body">
      ${ui.saveNote ? `<p class="note-line">${esc(ui.saveNote)}</p>` : ''}
      ${ui.backupPreview ? backupPreview(ui.backupPreview, ui.saves.recoveryCount, rescue) : ` ${ui.saves.recoveryCount ? backupControls(ui.saves.recoveryCount, rescue) : ''}<div class="slot-list">${row(0, live, { live: true })}${ui.saves.unreadable ? `<p class="note-line">${t('Saved slots could not be read. They have not been changed.')}</p>` : slots.map(x => row(x.id, x.run)).join('')}</div>${ui.saves.recoveryCount ? '' : backupControls(0, rescue)}`}
      ${ui.backupPreview ? '' : `<p class="tiny muted">${t('Deleting a slot keeps your achievements. Restoring a backup replaces them with the achievements in that file.')}</p><div class="choices">${btn(t('Close'), 'saves-close', { cls: 'primary' })}${btn(t('Reset this game entirely…'), 'reset', { cls: 'small danger' })}</div>`}
    </div></section></div>`;
}

export const confirmDialog = ui => `<div class="modal"><section class="dialog narrow" role="dialog" aria-modal="true"><div class="titlebar"><span class="tb-title">${icon('warn', 16)}<span>Academic OS</span></span></div><div class="body"><h2>${ui.confirm === 'reset' ? t('Reset all saved progress?') : t('Start a new academic fate?')}</h2><p class="small">${ui.confirm === 'reset' ? t('This removes this game’s current run, saved slots, preserved originals, achievements, discoveries, and settings from this device.') : t('Your current run will be replaced. Achievements and discoveries remain.')}</p></div><div class="buttons">${btn(t('Cancel'), 'cancel-confirm')}${btn(ui.confirm === 'reset' ? t('Reset Save') : t('New Run'), 'confirm', { cls: 'primary', attrs: 'data-default="1"' })}</div></section></div>`;
export const shutdownDialog = () => `<div class="modal"><section class="dialog narrow" role="dialog" aria-modal="true"><div class="titlebar"><span class="tb-title">${icon('computer', 16)}<span>${t('Shut Down Academic OS')}</span></span></div><div class="body"><p>${t('You cannot shut down. You have a PhD to finish.')}</p><p class="small muted">${t('Closing the tab is allowed. Progress is saved. The deadline is not.')}</p></div><div class="buttons">${btn(t('Fine'), 'close-dialog', { cls: 'primary', attrs: 'data-default="1"' })}</div></section></div>`;
