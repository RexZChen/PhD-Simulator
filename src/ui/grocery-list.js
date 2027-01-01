import { dashShortcut } from './dashbox.js';
import { monthFor,blockRate } from '../data/agenda.js';
import { townOf } from '../data/campus-towns.js';
import { storeIds,groceryOrder,hasMiniTote } from '../data/grocers.js';
import { blockReason } from '../engine/agenda.js';
import { groceryOffers } from '../engine/pocket.js';
import { tr,local } from './reader-text.js';
import { esc } from './helpers.js';
import { blockExplanation } from './weekly.js';

const bag=`<svg viewBox="0 0 24 24" width="32" height="32" fill="#eaa95b" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#f3a342" d="M2 5h1V3h4v2h1v4h1v3H4V9H3V7H2z"/><path fill="#fff5bb" d="M4 5h2v1H4zm1 3h2v1H5z"/>
  <path fill="#95ce7f" d="M10 10V4h3V2h2v5h2V5h2V3h3v6h-3v4h-9z"/><path fill="#de5451" d="M9 10V7h5v4z"/>
  <path d="M3 10h18v2h-1v10H4V12H3z"/><path fill="#ffdb83" d="M4 10h17v2H4zm1 3h12v8H5z"/>
  <path fill="#905139" d="M8 14h1v2h5v-2h1v3h-1v1H9v-1H8z"/></svg>`;

// A scheduled basket is charged when the block runs, using that month's
// transport. The counter, by contrast, previews and settles immediately.
function scheduled(s,block,current) {
  const month=monthFor(block.week);
  const rate=blockRate(s,block.week,block.id,block.day,block.slot);
  return storeIds(s).map(store=>{
    const a={...block,store};
    const item=groceryOrder(s,'basket-'+store,month,a);
    const reason=blockReason(s,a);
    const {health,stress,energy}=item.effects;
    const hint=[0,1].map(i=>[['Health +','健康 +'][i]+rate.value(health),
      ['Stress −','压力 −'][i]+rate.value(-stress),['Energy −','精力 −'][i]+(-energy)].join(' · '));
    return {reason,item,hint,chosen:current?.store===store,why:reason && blockExplanation(a,reason,s)};
  });
}
function row({item,hint,reason,chosen,why},attr,now,tote) {
  const {shop,price,haul}=item;
  const disabled=reason || chosen;
  const action=now?tr('Buy','买下'):tr('Book','排上');
  const label=chosen?tr('Booked','已安排'):action+' $'+price;
  const locked=why || ({
    funds:tr('Not enough cash','可花余额不够'),busy:tr('Finish this choice first','先做完眼前的选择'),
    energy:tr('Need '+haul+' energy','需要 '+haul+' 点精力'),full:tr('Already at full strength','对应数值已满'),
  })[reason];
  const change=locked || local(hint);
  const context=local(item.occasion)+(shop.club?tr(' · Split',' · 拼单'):'');
  const name=shop.name,food=local(shop.food);
  const bonus=tote && shop.id==='trader'?`<small class="bag-tote">★ ${tr('Mini tote','自带迷你帆布袋')}</small>`:'';
  const data=now?'data-id="'+item.id+'"':'data-store="'+shop.id+'"';
  return `<li style="--bag-ink:${shop.ink}"${disabled?' class="bag-locked"':''}>
    <span aria-hidden="true">${shop.sign}</span><div><strong>${esc(name)}</strong><small>${esc(food)}</small>${bonus}</div>
    <button type="button" data-action="journey-${now?'market':'schedule'}" ${data} ${attr} ${disabled?'disabled':''}
      aria-label="${esc([label,name,food,context,change].join(' · '))}">${chosen?'✓':'$'+price}<small>${chosen?label:action}</small></button>
    <div><small>${esc(context)}</small><small>${esc(change)}</small></div>
  </li>`;
}

export function groceryList(s,{block,current,attr,turn}) {
  const town=townOf(s);
  if(!town) return '';
  const offers=block?scheduled(s,block,current):groceryOffers(s);
  if(!offers.length) return '';
  const city=tr(town.city,town.zh);
  const heading=tr('Groceries in '+city,city+' · 逛超市');
  const context=offers.slice(0,2).map(o=>o.item.shop.name).join(' · ');
  const action=block?tr('Book a trip. Pay when you go.','选家店排进日历，去了再扣钱。'):
    tr('Buy now. Counts as your order this month.','立即买，算本月的一单。');
  const tote=hasMiniTote(s);
  const data=block?attr:`data-turn="${esc(turn)}"`;
  return `<details class="grocery-list">
    <summary>${bag}<span><b>${esc(heading)}</b><small>${esc(context)}</small></span>
      <span>${tr(offers.length+' stores',offers.length+' 家')} <i aria-hidden="true">›</i></span></summary>
    <p>${action}</p>${block?dashShortcut(s,true):''}<ul>${offers.map(o=>row(o,data,!block,tote)).join('')}</ul></details>`;
}
