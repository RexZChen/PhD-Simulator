import { shortLabel } from '../data/calendar.js';
import { schoolName } from '../i18n/companies.js';
import { inventionTopic } from '../data/invention-names.js';
import { normalizePatent, patentEntry } from '../engine/patent.js';
import { t } from '../i18n/index.js';
import { familyName, personName, playerName } from '../i18n/people.js';
import { paperTitle, tr } from './reader-text.js';

// The office snapshots its template in the language of the disclosure.
// Translate only that template. The project may since have been renamed.
export function filingTitle(pt) {
  const title=typeof pt.title==='string'?pt.title:'';
  if(!title || title==='Method and system' || title==='一种方法与系统') return t('Method and system');
  const topic=title.match(/^Method and system for (.+)$/u)?.[1]||title.match(/^一种(.+)的方法与系统$/u)?.[1];
  if(!topic) return title;
  const original=pt.project?.title;
  const names=inventionTopic(original);
  if(names?.includes(topic)) return t('Method and system for {t}',{t:tr(...names)});
  const zh=typeof original==='string' && original.toLowerCase()===topic?paperTitle(original):topic;
  return t('Method and system for {t}',{t:tr(topic,zh)});
}

// A scheduled filing date is private until the office actually files.
// Read the v1 entry on a copy: old versions draw a decorative citation
// count for granted patents. Scholar only counts real paper citations.
export function indexedPatent(s) {
  const pt=s.patent;
  if(!pt || !['filed','action','responded','granted','abandoned'].includes(pt.stage) ||
      !Number.isInteger(pt.filedMonth)) return null;
  const view={...s,patent:{...pt}};
  normalizePatent(view);
  const record=patentEntry(view);
  if(!record) return null;
  const inventor=view.patent.inventor;
  const inventors=inventor?tr(record.inventors,familyName(inventor)+'教授排第一，你排第二'):record.inventors;
  const team=inventor?[personName(inventor),playerName(s)].join(tr(', ','、')):inventors;
  // The alumni letter can settle the case after the PhD clock has stopped.
  const recorded=month=>Number.isInteger(month) && (month<=s.month || (s.epilogue && pt.outcome));
  const status=pt.stage==='action'?tr('Response needed','等待答复审查意见'):
    pt.stage==='responded'?tr('Response submitted · Under review','已提交答复，等待复审'):'';
  const details=[[tr('Inventors','发明人'),team]];
  if(typeof pt.project?.title==='string') details.push([tr('Related paper','相关论文'),paperTitle(pt.project.title)]);
  if(pt.school?.name) details.push([tr('Institution','所属学校'),schoolName(pt.school.name)]);
  details.push([tr('Filed','提交申请'),shortLabel(pt.filedMonth,s)]);
  if(pt.stage!=='filed' && recorded(pt.actionMonth))
    details.push([tr('Non-final rejection','首次审查驳回'),shortLabel(pt.actionMonth,s)]);
  if(['granted','abandoned'].includes(pt.stage) && recorded(pt.decidedMonth))
    details.push([pt.stage==='granted'?tr('Granted','授权'):tr('Abandoned','放弃申请'),shortLabel(pt.decidedMonth,s)]);
  return {title:filingTitle(pt),year:record.year,venue:record.venue,inventors,details,status};
}
