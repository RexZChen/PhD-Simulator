import { getLanguage } from './index.js';
import { companiesZh } from './zh/companies.js';
import { schoolsZh } from './zh/schools.js';

// A school can be an employer, too. Keep one spelling across admission
// letters, graduation keepsakes, postdocs and the faculty market.
const employersZh = { ...companiesZh, ...schoolsZh };
export function schoolName(name, lang = getLanguage()) {
  return lang === 'zh' && typeof name === 'string' && Object.hasOwn(schoolsZh, name) ? schoolsZh[name] : name;
}

export function companyName(name, lang = getLanguage()) {
  return lang === 'zh' && typeof name === 'string' && Object.hasOwn(employersZh, name) ? employersZh[name] : name;
}

// Old mail, career summaries and event prose sometimes embed an employer
// directly. Match only known employers, longest first, never a URL, a
// handle or a substring of the player's name or their manuscript title.
const brands = Object.keys(employersZh).sort((a,b) => b.length-a.length)
  .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const fullName = new RegExp('(?<![A-Za-zÀ-ž0-9_@#./+-])(?:'+brands+')(?![A-Za-zÀ-ž0-9_@/+-]|\\.\\w)', 'g');
export function companyText(text, protectedText = []) {
  if (getLanguage() !== 'zh' || typeof text !== 'string' || !/[A-Z]/.test(text)) return text;
  return text.replace(fullName, (name, at) => {
    // Collect titles only on lines that actually contain a company.
    if (typeof protectedText === 'function') protectedText = protectedText();
    for (const phrase of protectedText) {
      const start = text.lastIndexOf(phrase, at);
      if (start >= 0 && at < start + phrase.length) return name;
    }
    return employersZh[name];
  });
}

// Keep edited names and titles verbatim when an archived line is read
// outside the desktop (for instance in the phone's monthly digest).
export function companyProse(s, text) {
  return companyText(text, () => {
    const projects = Array.isArray(s?.projects) ? s.projects : [];
    return [s?.player?.name, s?.originalForm?.name, ...projects.map(p => p?.title)].filter(Boolean);
  });
}
