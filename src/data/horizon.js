// Months start at zero in September. Keep an existing bookmark's calendar
// through redraw, rewind and a switch to the detailed desktop.
export const NOTICE_MONTH = 6 * 12 - 1;
export const PUSH_MONTH = 7 * 12 - 1;
export const longRun = s => s?.journey?.extraYear === true;
export const totalMonths = s => longRun(s) ? 8 * 12 : NOTICE_MONTH + 1;
export const lastMonth = s => totalMonths(s) - 1;
export const finalBell = s => lastMonth(s) - 3;
