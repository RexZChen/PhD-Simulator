import { periodStart, validScreening } from '../data/agenda.js';
import { turnWeeks } from './time.js';
import { useTime } from './agenda.js';
import { t } from '../i18n/index.js';

// The PI gets to interrupt before work starts, including an appointment
// already in the calendar. No salary or research is credited by this step.
export function beginCampus(s) {
  if(s.tempo==='season') {
    // An interactive month can change whether next month is still quiet.
    s.tempo='month';
    s.report.monthsCovered=1;
  }
  s.journey.live={day:periodStart(s),minute:480};
  return s;
}

function settleThrough(s,limit) {
  const weeks=turnWeeks(s);
  useTime(s,weeks,Math.min(weeks,s.leaveWeeks||0),limit);
}

// A checkpoint only moves forward. Purchases, mail and planner edits between
// checkpoints act on this exact saved state, including already-earned cash.
export function progressCampus(state,{day,minute}) {
  const prev=state.journey?.live;
  const limit={day,minute};
  if(!prev || day<prev.day || day===prev.day && minute<prev.minute ||
      !validScreening({...state,journey:{...state.journey,live:limit}}))
    throw new Error(t('That action is unavailable.'));
  if(prev.day===day && prev.minute===minute) return state;
  const s=structuredClone(state);
  settleThrough(s,limit);
  s.journey.live=limit;
  return s;
}

// Fast-forward follows the same order as watching through the last evening.
// useTime skips resolved blocks, so applyTurn cannot charge for them twice.
export function finishCampus(s) {
  if(!s.journey?.live || !validScreening(s)) throw new Error(t('That action is unavailable.'));
  delete s.journey.live;
  settleThrough(s);
}
