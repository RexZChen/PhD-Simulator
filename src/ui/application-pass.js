import { applicationCost } from '../engine/apply.js';
import { schoolLimit,schoolRoute } from '../data/school-list.js';
import { canDelegate } from '../engine/application-pass.js';
import { fileSteps } from '../engine/applicant.js';
import { templateById } from '../engine/events.js';
import { esc, money } from './helpers.js';
import { tr } from './reader-text.js';

export function applicationChecklist(s,scene) {
  if(['motivation','temper'].includes(scene.kind)) return '';
  const pending=new Set(fileSteps(s).map(p=>p.kind));
  const docs=[['cv','CV'],['statement','SOP'],['writer',tr('Letters','推荐信')],['route',tr('Schools','选校单')]];
  const count=docs.filter(([kind])=>!pending.has(kind)).length;
  const title=s.flags.secondCycle?tr('Reapply','再申一次'):
    scene.kind==='cv'?tr('Get these four things ready','凑齐这四样就能投'):tr('Application file','申请材料');
  const progress=docs.map(([kind,label])=>{
    const active=scene.kind===kind;
    const done=!pending.has(kind);
    return `<li${active?' aria-current="step"':''}${done?' class="complete"':''}>${done?'✓ ':''}${label}</li>`;
  }).join('');
  return `<div class="j-hud j-application j-folder-list" data-step="${count}">
    <div><b>${title}</b><span>${count} / ${docs.length}</span></div>
    <ol aria-label="${title}">${progress}</ol>
    ${delegateButton(s,scene)}
  </div>`;
}

export function filingFee(s) {
  const fee=applicationCost(s,'tailored',false).money;
  const processing=templateById.fee.choices.find(c=>c.id==='waiver').failureEffects.money;
  const count=schoolRoute(s)?.schoolPlan?.ids.length??schoolLimit;
  return tr('Up to ','费用最多 ')+money(fee?fee*count-processing:0);
}

// Receipts are derived only from the actions just taken. Reopening or
// translating the bookmark must never peek inside the sealed envelopes.
export function delegationReceipt(s) {
  const pages=s.journey?.pages;
  if(!pages?.at(-1)?.delegated) return '';
  const calls=new Set();
  let filed;
  for(let i=pages.length-1;i>=0 && pages[i].delegated;i--) {
    const p=pages[i];
    if(p.phase==='prep' && p.paid!=null) filed=p;
    if(p.phase==='interviews') calls.add(p.ref+'-'+(p.round||1));
  }
  const notes=[];
  if(filed) notes.push(tr(`${filed.value} filed for ${money(filed.paid)}`,`投了 ${filed.value} 所，花了 ${money(filed.paid)}`));
  const n=calls.size;
  if(n) notes.push(tr(`${n} interview${n===1?'':'s'}`,`代答 ${n} 场面试`));
  if(!notes.length) return tr('The cat lets you have the keyboard back.','猫把键盘还给你了。');
  const mail=s.phase==='admissions'?tr('. Your turn to open the mail.','。拆信得你来。'):tr('.','。');
  return tr('Cat report · ','猫猫汇报 · ')+notes.join(tr(' · ','，'))+mail;
}

const cat=`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 20 20" fill="none" shape-rendering="crispEdges">
  <path fill="#f3b76d" d="M2 2h2v1h2v2h7V3h2V2h2v6h1v5h-2v2H3v-2H1V8h1z"/>
  <path fill="#392f42" d="M5 8h2v2H5zm7 0h2v2h-2zm-4 2h3v1H8z"/>
  <path fill="#ffecc6" d="M5 12h13v7H5z"/><path stroke="#b7735d" d="m5 12 6.5 4 6.5-4"/>
  <path fill="#e89857" d="M3 13h4v3H3zm13 0h3v3h-3z"/>
</svg>`;

export function delegateButton(s,scene,compact=false) {
  if(!canDelegate(s,scene)) return '';
  const filing=s.phase==='prep';
  const text=filing?tr('Let the cat apply and interview','让猫代投申请、代答面试'):tr('Let the cat finish my interviews','让猫代答剩余面试');
  const label=compact?tr('The cat takes over','让猫代答'):text;
  return `<button class="j-auto-apply" type="button" data-action="journey-auto-apply" data-turn="${esc(scene.token)}"
    ${compact?`aria-label="${tr('The cat handles the remaining interviews','让猫代答剩余面试')}"`:''}
    title="${tr('The cat gets the keyboard. You get to open the mail.','键盘交给猫，回信你来拆。')}">
    ${cat}<span>${esc(label)}</span>${filing?`<strong>${filingFee(s)}</strong>`:''}
  </button>`;
}
