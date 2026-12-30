import { sealedPaper } from '../data/story.js';
import { canPlan, plans } from '../data/agenda.js';
import { clock, cash, focusDates, panelName } from './agenda.js';
import { phoneCue } from './phone.js';
import { walletPick } from './student-store.js';
import { spendable } from '../engine/pocket.js';
import { esc } from './helpers.js';
import { tr } from './reader-text.js';

const message=`<svg viewBox="0 0 24 22" width="25" height="23" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#886bc1" d="M5 5h17v2h2v11h-2v2h-1v2h-3v-2H8v-2H5z"/>
  <path fill="#d0c1ff" d="M2 1h16v2h2v11h-2v2H8v2H6v2H3v-4H2v-2H0V3h2z"/>
  <path fill="#fff1d2" d="M2 1h16v2H2zM0 3h2v9H0z"/>
  <path fill="#55386d" d="M4 7h2v3H4zm5 0h2v3H9zm5 0h2v3h-2z"/>
</svg>`;

function button(id,icon,label,subtitle,enabled,tag='',fresh=false) {
  const title=(id==='inbox'?tr('Notifications','通知'):panelName(id))+' · '+subtitle;
  return `<button type="button" class="j-shortcut${fresh?' j-fresh':''}" data-action="journey-${id}" title="${esc(title)}"
      aria-haspopup="dialog" ${enabled?'':'disabled'}>
    <span>${icon}${esc(label)}${tag?`<b>${esc(tag)}</b>`:''}</span>
    <small>${esc(subtitle)}</small>
  </button>`;
}

export function shortcuts(s,scene,ui,settings) {
  if(s.phase!=='playing' || !s.program || s.milestones.graduated) return '';
  const pending=sealedPaper(s);
  const recent=pending?[]:focusDates(s);
  const interrupted=recent.some(a=>a.result==='lost' || a.result==='rest');
  const scheduled=plans(s).filter(a=>!a.result).length;
  const closed=tr('Open letter','先拆信');
  const time=pending?closed:interrupted?tr('Plan changed','有变动！'):
    scheduled?tr(`${scheduled} booked`,`已排 ${scheduled} 周`):
    recent.length?tr('View results','看完成情况'):
    !canPlan(s)?tr('On hold','暂停排期'):tr('Auto-plan','一键排满');
  const paid=!pending && s.journey.purchases?.at(-1)?.month===s.month;
  const pick=!pending && !paid && walletPick(s);
  const offer=pick?.label || (pending?closed:paid?tr('Paid ✓','本月已买 ✓'):
    !spendable(s)?tr('No cash','余额不足'):tr('Closed','暂时打烊'));
  const cue=phoneCue(s,scene,ui,settings.buddy!==false);
  return `<div class="j-tools">
    ${button('agenda',clock,tr('Plan','花时间'),time,canPlan(s)||recent.length,interrupted?'!':recent.length?'✓':'')}
    ${button('wallet',cash,paid?tr('Receipt','看小票'):tr('Spend','花钱'),offer,paid || !!pick)}
    ${cue?button('inbox',message,tr('Inbox','消息'),cue.line,true,cue.count||'',cue.fresh):''}
  </div>`;
}
