import { getLanguage } from '../i18n/index.js';
import { familyName } from '../i18n/people.js';
import { manuscriptNames } from './paper-titles.js';
import { chinesePitch } from '../data/topic-cards.js';

export const tr=(en,zh)=>getLanguage()==='zh'?zh:en;
export const local=pair=>pair?tr(...pair):'';
// Visible stops only. Rendering a scene or switching language must never
// advance the simulation RNG or spend one of the variations.
export const visits=(s,kind)=>s.journey?.pages.filter(p=>p.kind===kind).length||0;
export const rotate=(pairs,i)=>local(pairs[i%pairs.length]);

// Project names in saves are stable English identifiers. Localize the joke
// at the point of display, including numbered sequels after a long run.
export function paperTitle(title) {
  if (typeof title!=='string' || getLanguage()!=='zh') return title;
  const suffix=title.match(/ · Study (\d+)$/);
  const base=suffix?title.slice(0,suffix.index):title;
  if(!Object.hasOwn(manuscriptNames,base)) return chinesePitch(title)||title;
  return manuscriptNames[base]+(suffix?' · 研究 '+suffix[1]:'');
}
export const chapter=(art,title,body,labels,kicker='')=>({art,title,body,labels,kicker});
export function prof(who) {
  if(!who) return tr('Your advisor','导师');
  const name=familyName(who);
  return tr('Prof. '+name,name+(/[A-Za-z]$/.test(name)?' 老师':'老师'));
}
export const examName=id=>({
  prelim:tr('Prelim','预考 · Prelim'),proposal:tr('Qualifying exam','资格考 · Qual'),defense:tr('Dissertation defense','博士答辩'),
  condition:tr('Conditional pass','有条件通过'),deposit:tr('Deposit','提交终稿'),
})[id];
