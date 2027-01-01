import { schoolTourButton,openTown } from './town-view.js';
import { states,pins } from '../data/us-map.js';
import { campusTowns } from '../data/campus-towns.js';
import { areaOf,areas,idsIn,metroNames,matchesSchool,regionFor } from '../data/school-map.js';
import { schoolLimit,schoolRoute,dreamSchool } from '../data/school-list.js';
import { schoolCandidates,shortlist } from '../engine/school-list.js';
import { schoolName } from '../i18n/companies.js';
import { topics } from '../data/catalog.js';
import { t } from '../i18n/index.js';
import { esc,money } from './helpers.js';
import { crest } from './avatars.js';
import { tr } from './reader-text.js';
import { metroArt,metroPin } from './metro-maps.js';

const label=pair=>tr(pair[0],pair[1]);
const cityName=town=>tr(town.city,town.zh);
const gold='#ffcf70',ink='#101d31',sea='#a7ece4';
const star='<path d="M0 -21 6 -7 21 -6 10 4 13 19 0 11 -13 19 -10 4 -21 -6 -6 -7Z" fill="#fff5bb" stroke="#a05337" stroke-width="3"/>';
const frame=[-32,-12,1032,646];
const groupLabel=(kind,id)=>label(kind==='metro'?metroNames[id]:areas[id]);
const schoolId=entry=>entry.school.id;
const schoolTitle=s=>esc(schoolName(s.name));

function baseMap(area) {
  const shape=states.map(([st,name,d])=>{
    const a=areaOf[st];
    return `<path data-area="${a}" d="${d}" fill="${areas[a][3]}" opacity="${area && area!==a ? .27 : 1}"
      vector-effect="non-scaling-stroke" stroke-linejoin="round"><title>${name}</title></path>`;
  }).join('');
  return `<g class="usa-borders" stroke="#112b44" stroke-width=".92">${shape}</g>`;
}
const inserts=`<g class="usa-insets" fill="#bbdfec" font-size="29" font-weight="800" letter-spacing="3">
  <path d="M-19 450H237V612 M245 493H355V612" fill="none" stroke="#537088" stroke-width="2" stroke-dasharray="6 6"/>
  <text data-area="alaska" x="7" y="489">AK</text><text data-area="hawaii" x="264" y="528">HI</text></g>`;

function nationwide(selected,dream,highlight) {
  const dots=Object.keys(pins).map(id=>{
    const [x,y]=pins[id];
    return `<circle data-area="${regionFor(id)}" data-campus="${id}" class="usa-dot" cx="${x}" cy="${y}" r="5.6"/>`;
  }).join('');
  const chosen=[...selected].sort((a,b)=>Number(a===dream)-Number(b===dream)).map(id=>{
    const [x,y]=pins[id];
    return `<g data-area="${regionFor(id)}" data-lit="${id}" transform="translate(${x} ${y})">
      <circle r="21" fill="${gold}" opacity=".28" class="usa-pulse"/>
      ${id===dream?star:`<circle r="10.8" fill="${gold}" stroke="#512f36" stroke-width="3.5"/>
      <circle r="4.4" fill="#fffadc"/>`}</g>`;
  }).join('');
  const mark=highlight && pins[highlight]?`<circle cx="${pins[highlight][0]}" cy="${pins[highlight][1]}" r="25" fill="none" stroke="#ffedef" stroke-width="4"/>`:'';
  return `<svg aria-hidden="true" class="usa-plot" viewBox="${frame.join(' ')}">
    ${baseMap()}${inserts}<g fill="#cfeef4" stroke="#17334b" stroke-width="2">${dots}</g>${chosen}${mark}</svg>`;
}

// Even the tightest cluster gets separate touch targets. The fine line
// behind a displaced label always ends at the original projected point.
function plotPoints(entries,area,metro) {
  const list=Object.values(entries.reduce((map,{school},i)=>{
    const id=school.id,group=!metro && campusTowns[id].metro;
    const point=map[group||id]??={group,ids:[],n:i+1};
    point.ids.push(id);
    return map;
  },{}));
  if(metro) return {list:list.map(p=>({...p,loc:metroPin(metro,p.ids[0]),target:metroPin(metro,p.ids[0])}))};
  const xy=ids=>[0,1].map(n=>ids.reduce((sum,id)=>sum+pins[id][n],0)/ids.length);
  const pts=entries.map(e=>pins[schoolId(e)]);
  const limits=n=>[Math.min(...pts.map(p=>p[n])),Math.max(...pts.map(p=>p[n]))];
  const [left,right]=limits(0),[top,bottom]=limits(1);
  const scale=Math.min(828/Math.max(.03,right-left),436/Math.max(.03,bottom-top),area==='hawaii'?7:area==='alaska'?2.8:5.5);
  const offset=[500-(left+right)*scale/2,300-(top+bottom)*scale/2];
  const used=[];
  for(const p of list) {
    const [x,y]=xy(p.ids).map((v,n)=>v*scale+offset[n]);
    p.loc=[x,y].map(Math.round);
    let at;
    for(let n=0;n<340;n++) {
      const r=14*Math.sqrt(n),a=n*2.39996,u=Math.round(x+r*Math.cos(a)),v=Math.round(y+r*Math.sin(a));
      if(u<55 || u>945 || v<54 || v>546 || used.some(([i,j])=>Math.hypot(u-i,v-j)<102)) continue;
      at=[u,v]; break;
    }
    p.target=at||p.loc;
    used.push(p.target);
  }
  return {list,transform:`translate(${offset.join(' ')}) scale(${scale})`};
}
function regionMap(entries,area,metro,selected,dream,highlight) {
  const {list,transform}=plotPoints(entries,area,metro);
  const leaders=list.map(({loc,target})=>`<path d="M${loc}L${target}" stroke="#defbff" stroke-width="3"/><circle cx="${loc[0]}" cy="${loc[1]}" r="8" fill="#fff"/>`).join('');
  const dots=list.map(({ids,target,n,group})=>{
    const chosen=ids.some(id=>selected.includes(id)),on=ids.includes(highlight),top=ids.includes(dream);
    const paint=group?sea:chosen?gold:'#f4f9fa';
    const str=group?tr(ids.length+' schools',ids.length+' 所'):n;
    const attr=group?'data-city="'+group+'"':'data-pin="'+ids[0]+'"';
    return `<g ${attr} class="usa-spot" transform="translate(${target.join(' ')})">
      <circle r="55" fill="transparent"/>
      ${on || chosen?`<circle r="46" stroke="${on?'#fff':gold}" stroke-width="5" fill="#e8b16644"/>`:''}
      ${group?`<rect x="-68" y="-35" width="136" height="70" rx="26" fill="${paint}" stroke="${ink}" stroke-width="5"/>`:
        `<circle r="34" fill="${paint}" stroke="${ink}" stroke-width="5"/>`}
      <text fill="${ink}" font-size="${group?(tr(26,35)):37}" font-weight="900" text-anchor="middle" y="12">${str}</text>
      ${top?`<g transform="translate(34 -30)">${star}</g>`:chosen?`<circle cx="30" cy="-28" r="13" stroke="${ink}" stroke-width="3" fill="${gold}"/>`:''}
    </g>`;
  }).join('');
  return `<svg aria-hidden="true" class="usa-plot usa-zoom" viewBox="0 0 1000 600">${metro?metroArt(metro):`<g transform="${transform}">${baseMap(area)}</g>`}${leaders}${dots}</svg>`;
}

export function schoolMapButton(s) {
  const selected=shortlist(s).map(schoolId),target=dreamSchool(s);
  const title=tr('Map search','点地图选校');
  return `<button type="button" class="j-picture usa-map usa-cover" data-action="journey-map"
    aria-haspopup="dialog" aria-label="${title}">
    ${nationwide(selected,target)}
    <span class="usa-open"><b>${title} ›</b><small>${tr('100 schools','100 所学校')}</small></span>
    <span class="usa-key">● ${tr('On my list','已选')} ${selected.length}/${schoolLimit}</span>
  </button>`;
}

const control=(action,title,body=esc(title),extra='')=>`<button type="button" data-do="${action}"
  aria-label="${esc(title)}" ${extra}>${body}</button>`;

function row({school,fit,margin},n,chosen,dream,canRemove,open) {
  const town=campusTowns[school.id],name=schoolName(school.name);
  const city=cityName(town)+', '+town.state;
  const action=chosen?tr('Remove ','移除 '):tr('Add ','加入 ');
  const info=fit?tr('Fit','方向对口'):tr('New field','跨方向');
  const rank=school.prestige>=79?tr('Reach','冲刺'):school.prestige>=70?tr('Match','目标'):tr('Backup','保底');
  const desc=`<span class="usa-logo">${crest(school,30)}${n?`<small>${n}</small>`:''}</span>
    <span><b>${esc(name)}</b><small>${esc(city)} · ${info}</small></span>`;
  const toggle=control('look',tr('About ','了解 ')+name,desc,`class="usa-info" aria-expanded="${open}"`);
  const priority=chosen?control('dream',tr('Dream school · ','设为梦校 · ')+name,dream?'★':'☆',
    `aria-pressed="${dream}" class="usa-star"`):'';
  const amount=chosen?'−':'+';
  const plus=control(chosen?'drop':'add',action+name,amount,`class="usa-add" ${chosen && !canRemove?'disabled':''}`);
  const detail=open?`<div class="usa-detail"><div>${rank} · ${school.topics.map(x=>esc(t(topics[x]))).join(' / ')}</div>
    <div>${tr('Stipend','月薪')} ${money(school.stipend)} − ${tr('rent','房租')} ${money(school.rent)} = <b>${money(margin)}</b></div>
    <small>${tr('Before tax, per month.','每月税前，不含杂费。')}</small>
    <p>${esc(t(school.tagline))}</p>${schoolTourButton(school)}</div>`:'';
  return `<article class="usa-row" data-site="${school.id}" data-picked="${chosen}">
    ${toggle}${priority}${plus}${detail}</article>`;
}

function swapTray(id,sites,selected,dream) {
  if(!id) return '';
  const name=schoolTitle(sites[id]);
  const question=tr(`Add ${name}. Which one goes?`,`加入「${name}」，换掉哪所？`);
  return `<section class="usa-tray" role="group" aria-labelledby="usa-swap-title">
    <strong id="usa-swap-title">${question}</strong><div>${selected.map(key=>
      control('swap',tr('Replace ','替换 ')+schoolName(sites[key].name),
        (dream===key?'★ ':'')+schoolTitle(sites[key]),`data-replace="${key}"`)).join('')}</div>
    ${control('cancel',tr('Keep my six','先不换了'))}</section>`;
}

// This is just another view of the same application page. Persist every
// add, swap and star immediately, including while the map is open.
export function openSchoolMap(s,{initial,edit,finish,quiet}) {
  const dialog=document.createElement('dialog');
  dialog.className='school-atlas'+(quiet?' atlas-still':'');
  dialog.setAttribute('aria-labelledby','usa-title');
  const all=schoolCandidates(s,schoolRoute(s).choice);
  const sites=Object.fromEntries(all.map(({school})=>[school.id,school]));
  let area=Object.hasOwn(areas,initial)?initial:'',metro='',mine=false,query='',focus='',swap='';
  const search=tr('Search all 100 · school, city or state','搜全部 100 所 · 学校、城市、州名');
  dialog.innerHTML=`<div class="usa-inner">
    <header><div class="usa-crumbs"></div>${control('done',tr('Done','选好了'),undefined,'class="usa-done"')}</header>
    <div class="usa-map usa-display"></div>
    <section class="usa-sheet">
      <div class="usa-tools"><label><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M12 12 18 18"/></svg>
        <input type="search" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="70" aria-label="${search}" placeholder="${search}"></label>
        <div class="usa-tally"></div>
      </div>
      <div class="usa-tabs"></div>
      <div class="usa-scroll" tabindex="0"></div>
      <div class="usa-tray-slot"></div>
    </section>
    <div class="usa-legend" role="status" aria-live="polite"></div>
  </div>`;
  const el=sel=>dialog.querySelector(sel);
  const list=el('.usa-scroll'),input=el('input'),panel=el('.usa-display');
  function paint({keep=false,message='',aim='',zoom=false}={}) {
    const scroll=list.scrollTop,selected=shortlist(s).map(schoolId),target=dreamSchool(s);
    const ids=area?idsIn(area,metro):null;
    const searchTerm=query.trim();
    const entries=searchTerm?all.filter(({school})=>matchesSchool(school,schoolName(school.name,'zh'),searchTerm)):
      mine?selected.map(id=>all.find(e=>e.school.id===id)):area?all.filter(e=>ids.includes(e.school.id)):all;
    const regional=area && !searchTerm && !mine;
    const overview=!regional && !searchTerm && !mine;
    const back=overview?'':control('back',metro?label(areas[area]):tr('US map','回全图'),'‹','class="usa-back"');
    const title=searchTerm?tr('Search results','搜索结果'):mine?tr('My list','申请名单'):
      metro?groupLabel('metro',metro):area?groupLabel('area',area):tr('Campus map','地图选校');
    el('.usa-crumbs').innerHTML=`${back}<h2 id="usa-title">${title}<small> · ${entries.length}</small></h2>`;
    panel.innerHTML=regional?regionMap(entries,area,metro,selected,target,focus):
      nationwide(selected,target,focus || (searchTerm && entries.length===1?schoolId(entries[0]):null));
    panel.classList.toggle('usa-metro',!!(regional && metro));
    if(zoom) panel.querySelector('svg').classList.add('usa-arrive');
    const count=tr('List','已选')+' '+selected.length+'/'+schoolLimit;
    el('.usa-tally').innerHTML=control('mine',count,esc(count),`aria-pressed="${mine}"`);
    const inside=area && !metro?Object.keys(metroNames).filter(m=>idsIn(area,m).length):[];
    el('.usa-tabs').innerHTML=regional && inside.length?inside.map(m=>control('metro',label(metroNames[m]),
      `${label(metroNames[m])} <small>${idsIn(area,m).length} ↗</small>`,`data-city="${m}"`)).join(''):'';
    const intro=overview?`<p>${tr('Tap an area to zoom. Real towns, fictional schools.','点地区放大。城市是真的，学校是编的。')}</p>
      <div class="usa-areas">${Object.keys(areas).map(id=>{
        const areaIds=idsIn(id),n=areaIds.filter(x=>selected.includes(x)).length;
        return control('area',label(areas[id]),`<i style="background:${areas[id][3]}"></i>
          <span>${label(areas[id])}</span><small>${n?'● ':''}${areaIds.length}</small>`,`data-area="${id}"`);
      }).join('')}</div><h3>${tr('All schools','全部学校')}</h3>`:'';
    list.innerHTML=intro+(entries.length?entries.map((e,i)=>row(e,regional?i+1:null,selected.includes(schoolId(e)),
      schoolId(e)===target,selected.length>1,focus===schoolId(e))).join(''):
      `<p>${tr('Try a city, a state code like MA, or “UC”.','试试“波士顿”、州名缩写 MA 或 UC。')}</p>`);
    el('.usa-legend').textContent=message || (mine?tr('☆ marks your dream school. − removes a school.','点 ☆ 设为梦校，点 − 移除。'):
      tr('● On your list    ★ Dream school    + Add or swap','● 已选　★ 梦校　＋ 加入或替换'));
    el('.usa-tray-slot').innerHTML=swapTray(swap,sites,selected,target);
    // Keep the search field alive through IME composition. The temporary
    // swap prompt is the only keyboard target while a swap is pending.
    for(const node of dialog.querySelectorAll('header,.usa-map,.usa-tools,.usa-tabs,.usa-scroll')) node.inert=!!swap;
    if(swap) el('.usa-tray button')?.focus({preventScroll:true});
    else if(aim && el(aim)) el(aim).focus({preventScroll:true});
    list.scrollTop=keep?scroll:0;
    if(!swap && focus) el(`[data-site="${focus}"]`)?.scrollIntoView({block:'nearest'});
  }
  function browse(a='',m='',chosen=false) {
    area=a; metro=m; mine=chosen; focus=swap=query=input.value='';
    paint({zoom:true,aim:'.usa-scroll'});
  }
  function leave() {
    if(swap) {swap='';paint({keep:true,aim:'.usa-scroll'});}
    else if(query || mine || area) browse(metro?area:'');
    else dialog.close();
  }
  input.addEventListener('input',()=>{
    query=input.value; focus=area=metro=''; mine=false; paint();
  });
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('cancel',e=>{ e.preventDefault(); leave(); });
  dialog.addEventListener('close',()=>{dialog.remove();finish();},{once:true});
  dialog.addEventListener('click',e=>{
    if(e.target===dialog) return leave();
    const btn=e.target.closest('button');
    const action=btn?.dataset.do;
    const group=e.target.closest('[data-area],[data-city],[data-pin]')?.dataset;
    const id=btn?.closest('[data-site]')?.dataset.site;
    if(action==='seasons' && sites[id]) return openTown(dialog,{...s,program:sites[id]},{quiet},btn,true);
    if(action==='done') return dialog.close();
    if(action==='cancel' || action==='back') return leave();
    if(action==='mine') return browse('','',!mine);
    if(group?.city) return browse(area,group.city);
    if(group?.area) {
      if(area!==group.area || metro) return browse(group.area);
      return;
    }
    const key=group?.pin||id;
    if(action==='look' || group?.pin) {
      focus=focus===key?'':key;
      return paint({keep:true,aim:`[data-site="${key}"] .usa-info`});
    }
    if(!['add','drop','swap','dream'].includes(action)) return;
    if(action==='add' && shortlist(s).length>=schoolLimit) {
      swap=id;return paint({keep:true});
    }
    const mode=action==='drop'?'swap':action;
    const picked=action==='swap'?swap:id;
    try {
      s=edit(mode,action==='swap'?btn.dataset.replace:id,action==='drop'?'remove':picked);
      swap='';
      focus=action==='drop'?'':picked;
      const name=schoolName(sites[picked].name);
      const message=(mode==='dream'?(dreamSchool(s)?tr('★ Dream school · ','★ 梦校 · '):tr('Unstarred · ','已取消梦校 · ')):
        action==='drop'?tr('Removed · ','已移除 · '):tr('Added · ','已加入 · '))+name;
      paint({keep:true,message,aim:`[data-site="${picked}"] ${mode==='dream'?'.usa-star':'.usa-info'}`});
    } catch(error) {
      swap='';
      paint({keep:true,message:error.message||t('That action is unavailable.')});
    }
  });
  document.body.append(dialog);
  paint({zoom:!!area});
  dialog.showModal();
  el('.usa-done').focus({preventScroll:true});
}
