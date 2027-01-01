// Save slots, backup recovery and destructive confirmations are accessible
// from either interface, even if the weekly desktop has never been opened.
import { playerName } from '../i18n/people.js';
import { schoolName } from '../i18n/companies.js';
import { t } from '../i18n/index.js';
import { backupControls, backupPreview } from './backups.js';
import { icon } from './icons.js';
import { btn, esc } from './helpers.js';
import { dateLabel } from '../data/calendar.js';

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
          ? `<span class="slot-line">${esc(playerName(run))}${run.program ? ` · ${esc(schoolName(run.program.name))}` : ''}</span>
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
