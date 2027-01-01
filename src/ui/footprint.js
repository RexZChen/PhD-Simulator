import { continents,regions } from '../data/footprint.js';
import { cities } from '../data/conference.js';
import { t } from '../i18n/index.js';
import { esc } from './helpers.js';
import { tr,local } from './reader-text.js';

const cityName=id=>t(cities[id].name);
const name=key=>tr(key,regions[key][1]);
const why={
  school:['PhD campus','就读'],home:['Home visit','探亲'],transfer:['Transferred','转校'],visit:['Visiting student','访学'],
};
export function travelStats(f) {
  return [
    ['globe',f.regions.length,tr('Countries / regions','国家或地区')],
    ['compass',f.continents.length,tr('Continents','大洲')],
    ['ticket',f.cities.length,tr('Conference cities','参会城市')],
  ];
}

const stops=places=>[...new Set(places.map(p=>p.cityId?cityName(p.cityId):local(why[p.kind])))].join(' · ');

export function routeList(f) {
  return f.continents.map(id=>{
    const visits=f.places.filter(p=>p.continent===id);
    const rows=[...new Set(visits.map(v=>v.region))].map(region=>
      `<li><b>${name(region)}</b><span>${esc(stops(visits.filter(v=>v.region===region)))}</span></li>`);
    return `<section><h4>${local(continents[id])}</h4><ul>${rows.join('')}</ul></section>`;
  }).join('');
}

export function travelCard(f) {
  const count=f.trips.length;
  const first=count && cityName(f.trips[0].cityId);
  const last=f.cities.length>1 && cityName(f.trips.at(-1).cityId);
  const home=f.places.find(p=>p.kind==='home');
  const moved=f.places.find(p=>['transfer','visit'].includes(p.kind));
  const title=count?tr('Carry-on only','海报筒算随身行李吗？'):
    moved?tr('Forward my mail','换了收件地址'):home?tr('Home for a bit','回家吃顿饭'):tr('No boarding pass','不用赶飞机');
  let body;
  if(last && first===last) body=tr(
    `You started and ended in ${first}. You knew the way to the poster hall. They’d moved the poster hall.`,
    `第一场和最后一场会都在${first}。这次你熟门熟路走到海报厅门口。海报厅搬了。`);
  else if(last) body=tr(`From ${first} to ${last}, the same first question. “Is the coffee free?”`,
    `第一场会在${first}，最后一场在${last}。每次先问一句，“咖啡在哪儿领？”`);
  else if(count>1) body=tr(`${count} trips to ${first}. By the last one you could find the poster hall without the app.`,
    `去${first}开了 ${count} 次会。最后一次，你都能给志愿者指路了。`);
  else if(count) body=tr(`You went to ${first}. The department wanted an itemized receipt for a banana.`,
    `在${first}开完会，回校报销。财务问那根香蕉有没有购物明细。`);
  else if(moved) body=tr('You made it to the new campus. Your new ID went to the old address.',
    '你搬到了新学校。新学生证寄到了老地址。');
  else if(home) body=tr('You made it home. So did your laptop.',
    '回了趟家。行李里最重的，是准备回家再改的那份稿。');
  else body=tr('No conference flights. Your walk to the coffee machine still didn’t qualify for mileage.',
    '没出门开过会。每天去楼下买咖啡走的路，财务不认。');
  return {kind:'atlas',label:tr('Places you went','读博足迹'),title,body,stats:travelStats(f)};
}

export function travelSummary(f,{expanded=false}={}) {
  const section=tr('Places you went','读博足迹');
  return `<details class="xa-atlas"${expanded?' open':''}>
    <summary><span>${section}</span>
      <span class="xa-counts">${travelStats(f).map(([,n,label])=>`<span><b>${n}</b>${label}</span>`).join('')}</span>
    </summary>
    <canvas width="360" height="180" data-atlas aria-hidden="true"></canvas>
    <div class="xa-stamps">${routeList(f)}</div>
    <p>${tr('Your campuses, in-person conferences and trips home. Each country or region and each continent counts once. Campus and home pins are approximate.',
      '统计就读、访学、线下参会和实际回家的地点。国家或地区、大洲各自去重。学校和家只标到国家或地区。')}</p>
  </details>`;
}
