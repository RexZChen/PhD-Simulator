import { getLanguage } from '../i18n/index.js';
import { lastName } from '../engine/state.js';

export const tr=(en,zh)=>getLanguage()==='zh'?zh:en;
export const local=pair=>pair?tr(...pair):'';
export const chapter=(art,title,body,labels,kicker='')=>({art,title,body,labels,kicker});
export const prof=who=>who?tr('Prof. '+lastName(who.name),lastName(who.name)+' 老师'):tr('Your advisor','导师');
export const examName=id=>({
  prelim:tr('Prelim','预考 · Prelim'),proposal:tr('Qualifying exam','资格考 · Qual'),defense:tr('Dissertation defense','博士答辩'),
  condition:tr('Conditional pass','有条件通过'),deposit:tr('Deposit','提交终稿'),
})[id];
