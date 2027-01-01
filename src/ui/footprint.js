import { continents,regions } from '../data/footprint.js';
import { cities } from '../data/conference.js';
import { shortLabel } from '../data/calendar.js';
import { t } from '../i18n/index.js';
import { schools } from '../data/catalog.js';
import { schoolName } from '../i18n/companies.js';
import { esc } from './helpers.js';
import { tr,local } from './reader-text.js';

const cityName=id=>t(cities[id].name);
const name=key=>tr(key,regions[key][1]);
const campuses=new Map(schools.map(x=>[x.id,x.name]));
campuses.set('northquay','North Quay University');
export function placeName(place) {
  if(place.kind==='home') {
    const home=tr('Home','家');
    return place.region?name(place.region)+' · '+home:home;
  }
  if(place.cityId) return cityName(place.cityId);
  return schoolName(campuses.get(place.schoolId))||tr('Campus','学校');
}
export function homeLine(place) {
  if(place.occasion==='short') return tr('3 a.m. Lab meeting on the laptop, hot food on the table.','凌晨三点。组会开着，面还热着。');
  if(place.occasion==='celebration') return tr('“Stand by the door, Doctor. One more photo.”','“博士，往门口站站。再拍一张。”');
  if(place.occasion==='weekend') return tr('A weekend at home. They send you back with a week of leftovers.','回家过个周末。走的时候，箱子里装了七顿饭。');
  return tr('Your old key still turns. There’s dinner on the table.','钥匙还能开门。桌上还给你留着饭。');
}
export function landingLabel(log,route) {
  const {to}=route;
  const previous=log.places.slice(0,log.places.indexOf(to));
  const known=previous.some(p=>p.continent===to.continent);
  if(route.shuttle) return tr('Arrived','到站');
  if(to.unplaced || known && previous.some(p=>p.region===to.region)) return tr('Landed','降落');
  const label=known?name(to.region):local(continents[to.continent]);
  return tr('New stamp · '+label,'点亮 · '+label);
}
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

export function routeCodes(route) {
  if(!route) return '';
  if(route.shuttle) return tr('City shuttle','同城接驳');
  return [route.departure||'···',route.arrival||'···'].join(' → ');
}

export function flightPurpose({kind,venue}) {
  if(kind==='trip') return venue || tr('Conference visit','线下参会');
  if(kind==='home') return tr('Going home','回家探亲');
  return kind==='visit'?tr('Visiting term','访学'):tr('Transfer','转校');
}

export function routeReplay(f,run) {
  if(!f.routes?.length) return '';
  const count=f.routes.length;
  const rows=f.routes.map((route,i)=>{
    const {from,to,kind,month}=route;
    const a=placeName(from),b=placeName(to);
    const detail=[month==null?'':shortLabel(month,run),flightPurpose(route)].filter(Boolean).join(' · ');
    return `<button type="button" class="xa-hop" data-action="journey-flight" data-id="${i}" data-leg="${kind}">
      <small>${String(i+1).padStart(2,'0')}</small>
      <span><small>${esc(detail)}</small>${esc(a)} → <b>${esc(b)}</b><em>${esc(routeCodes(route))}</em></span>
      <i aria-hidden="true">▷</i>
    </button>`;
  }).join('');
  return `<div class="xa-routes">
    <button type="button" class="xa-fly" data-action="journey-flight" data-id="all">
    <span aria-hidden="true">✈</span> ${tr('Replay flights','回放航线')} · ${count} <span aria-hidden="true">▷</span></button>
    ${count>1?`<details><summary>${tr('Pick a flight','挑一程看')}</summary>${rows}</details>`:''}
  </div>`;
}

export function travelSummary(f,{expanded=false,run}={}) {
  const section=tr('Places you went','读博足迹');
  return `<details class="xa-atlas"${expanded?' open':''}>
    <summary><span>${section}</span>
      <span class="xa-counts">${travelStats(f).map(([,n,label])=>`<span><b>${n}</b>${label}</span>`).join('')}</span>
    </summary>
    <canvas width="360" height="180" data-atlas aria-hidden="true"></canvas>
    <div class="xa-stamps">${routeList(f)}</div>
    <p>${tr('Your campuses, in-person conferences and trips home. Each country or region and each continent counts once. Campus and home pins are approximate.',
      '统计就读、访学、线下参会和实际回家的地点。国家或地区、大洲各自去重。校园和返乡地点为示意位置。')}</p>
  </details>${routeReplay(f,run)}`;
}
