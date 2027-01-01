import { currentState } from '../engine/state-choices.js';
import { thresholds, specialMoves } from '../data/state-choices.js';
import { tr, local } from './reader-text.js';
import { esc } from './helpers.js';

export const stateScene=(s,scene)=>({...scene,body:currentState(s,scene)});
const warnings={
  stress:[
    ['Lost my place','读串行了'],
    ['I’ve read this sentence four times. Get stress below 70 to focus.','这行看了四遍了。把压力降到 70 以下，脑子就能转了。'],
  ],
  health:[
    ['Running on fumes','身体欠费'],
    ['Even the lab looks gray. At 40 health you can keep up again.','实验室都褪色了。健康回到 40，工作才能跟上。'],
  ],
  advisor:[
    ['PI jitters','手心冒汗'],
    ['I called my PI “Professor Professor.” A one-on-one adds 3 stress until our relationship hits 40.','刚喊了句“老师老师”。单独见导师压力 +3，关系回到 40 就不慌了。'],
  ],
  energy:[
    ['Half asleep','快睡着了'],
    ['I tried to unlock my office with my debit card. Get energy back to 22.','刚拿银行卡刷了三遍门禁。精力回到 22 就能加班了。'],
  ],
};
const flags={advisor:'tense',stress:'fog',health:'ill',energy:'tired'};
const active=(scene,stat)=>scene?.body?.[flags[stat]];
const threshold=stat=>(stat==='stress'?'< ':'≥ ')+thresholds[stat];

export function conditionClass(scene) {
  if(!scene?.body) return '';
  const tags=Object.values(flags).filter(k=>scene.body[k]).join(' ');
  return tags?' data-state="'+tags+'"':'';
}

export function stateButton(s,scene,name) {
  if(!scene?.body) return '';
  const boost=s.journey.boosts?.at(-1);
  // Keep the anchor alive for the result of a successful instant action.
  const just=boost?.page===s.journey.pages.length && ['stress','energy'].includes(boost.stat) && boost.stat;
  const stat=just || scene.locked?.stat || Object.keys(flags).find(k=>active(scene,k)) ||
    (scene.body.stats.stress>=55 && 'stress');
  if(!stat) return '';
  const value=scene.body.stats[stat];
  const raised=active(scene,stat);
  const title=name(stat)+' '+value;
  const sub=raised?local(warnings[stat][0]):just?tr('Updated','已更新'):tr('Take five?','歇一歇？');
  const help=tr('Tap for actions','点我选行动');
  return `<button type="button" class="j-pulse" data-action="${['health','advisor'].includes(stat)?'journey-relief':'journey-stat'}" data-id="${stat}" data-stat="${stat}"
    aria-expanded="false" aria-label="${esc(title+' · '+sub+' · '+help)}" title="${help}" data-level="${raised?'alert':'notice'}">
    <span><b>${esc(title)}</b><i>${esc(sub)}</i> <em aria-hidden="true">›</em></span>
  </button>`;
}

export function lockButton(scene,label,name) {
  const {id,stat}=scene.locked;
  const cost=name(stat)+' '+threshold(stat);
  const hint=tr('Tap for ways to unlock','点我查看补救办法');
  return `<button type="button" class="j-choice j-lock" data-action="journey-stat" data-id="${stat}" data-stat="${stat}"
    data-unlock="${esc(id)}" aria-expanded="false" title="${hint}" aria-label="${esc(label+' · '+cost+' · '+hint)}">
    <span>${esc(label)} <b><svg width="12" height="13" viewBox="0 0 12 13" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1" y="6" width="10" height="6" rx="1"/><path d="M3 6V4a3 3 0 0 1 6 0v2"/></svg>${esc(cost)} ›</b></span>
  </button>`;
}

export function stateHint(scene,stat) {
  if(!active(scene,stat)) return '';
  const blocked=scene.locked?.stat===stat;
  const intro=local(warnings[stat][1]);
  return `<span class="j-state-hint">${esc(intro)}${blocked?' '+tr('This can unlock a reply here.','这页有选项能解锁。'):''}</span>`;
}

export function specialLabel(scene,id,name) {
  if(id!==scene.bonus?.id) return '';
  const {stat}=specialMoves[id];
  const label=tr('Unlocked','解锁');
  return `<span class="j-unlocked">✦ ${label} · ${name(stat)} ${scene.body.stats[stat]}</span>`;
}

export function stateChange(a,b) {
  if(!a?.body || !b?.body) return '';
  if(a.locked && !b.locked) return tr('Unlocked a reply!','刚才锁住的选项可以点了！');
  if(b.bonus && b.bonus.id!==a.bonus?.id) return tr('New option · ','新选项 · ')+local(specialMoves[b.bonus.id].label);
  const relief={
    fog:['Back in focus.','终于看清了。'],ill:['The color’s back.','世界又有颜色了。'],
    tense:['I can talk to my PI again.','终于敢和导师对视了。'],tired:['I’m awake.','醒了，能开工了。'],
  };
  const key=Object.keys(relief).find(k=>a.body[k] && !b.body[k]);
  return key?local(relief[key]):'';
}
