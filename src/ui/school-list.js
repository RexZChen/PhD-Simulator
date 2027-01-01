import { dreamSchool,schoolLimit,schoolRoute } from '../data/school-list.js';
import { schoolCandidates,shortlist } from '../engine/school-list.js';
import { schoolName } from '../i18n/companies.js';
import { esc,money } from './helpers.js';
import { tr } from './reader-text.js';

function options(candidates) {
  const groups=[[79,101,tr('Reach','冲刺')],[70,79,tr('Match','目标')],[0,70,tr('Backups','稳妥')]];
  return groups.map(([low,high,title])=>{
    const band=candidates.filter(x=>x.school.prestige>=low && x.school.prestige<high);
    if(!band.length) return '';
    const list=band.map(({school,fit,margin})=>
      `<option value="${school.id}">${esc(schoolName(school.name))} · ${fit?tr('Fit','对口'):tr('Near','跨方向')} · ${money(margin)}</option>`);
    return `<optgroup label="${title}">${list.join('')}</optgroup>`;
  }).join('');
}

export function schoolPicker(s,scene) {
  const route=schoolRoute(s);
  const target=dreamSchool(s);
  const list=shortlist(s);
  const candidates=schoolCandidates(s,route.choice).filter(x=>!list.some(y=>y.school.id===x.school.id));
  const others=options(candidates);
  const turn=`data-turn="${esc(scene.token)}"`;
  const button=`type="button" data-action="journey-school" ${turn}`;
  const select=`data-school-select ${turn}`;
  const remove=list.length===1?'':`<option value="remove">${tr('Remove this school','移除这所学校')}</option>`;
  const rows=list.map(({school,margin,fit})=>{
    const {id}=school;
    const name=esc(schoolName(school.name));
    const star=id===target;
    const title=tr('Dream school · ','梦校 · ')+name;
    return `<div class="j-school-row${star?' chosen':''}">
      <label>
        <p>${name}</p><small>${fit?tr('Fit','对口'):tr('New field','跨方向')} · ${money(margin)} ▾</small>
        <select ${select} data-mode="swap" data-school="${id}" aria-label="${tr('Change ','替换 ')+name}">
          <option value="${id}" selected>${name}</option>${remove}${others}
        </select>
      </label>
      <button ${button} data-mode="dream" data-school="${id}" aria-label="${title}" title="${title}" aria-pressed="${star}">${star?'★':'☆'}</button>
    </div>`;
  });
  const add=tr('Add a school','再加一所');
  if(list.length<schoolLimit) rows.push(`<label class="j-add-school">＋ ${add}
    <select ${select} data-mode="add" aria-label="${add}"><option value="" selected disabled>${add}</option>${others}</select>
  </label>`);
  const reset=route.schoolPlan?`<button ${button} data-mode="reset">${tr('Reset','恢复推荐')}</button>`:'';
  const hint=target?tr('★ Extra prep for this school means less time for the rest.','★ 重点准备梦校，其他学校的材料少改一轮。'):
    tr('Tap a name to swap or drop it. Tap ☆ to pick a dream school.','点校名可换校或移除，点 ☆ 设为梦校。');
  return `<div class="j-school-list">
    <div class="j-school-help"><span>${hint}</span>${reset}</div>
    <div class="j-school-grid">${rows.join('')}</div>
  </div>`;
}
