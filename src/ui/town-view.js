import { calendarOf,SHORT } from '../data/calendar.js';
import { townWeather } from '../data/campus-weather.js';
import { campusNote } from '../data/campus-notes.js';
import { storeIds,storeById } from '../data/grocers.js';
import { schoolName } from '../i18n/companies.js';
import { local,tr } from './reader-text.js';
import { esc } from './helpers.js';
import { openReel } from './reel.js';
import { paint } from './pixel-campus.js';
import { postcard } from './town-street.js';

const labels={
  sun:['Clear','晴'],rain:['Rain','下雨'],snow:['Snow','下雪'],fog:['Fog','有雾'],wind:['Windy','有风'],
  aurora:['Northern lights','极光'],heat:['Hot','高温'],sunset:['Dusk','日落'],sunrise:['Dawn','日出'],stars:['Clear night','晴夜'],
};
const views={fall:['Fall','秋'],winter:['Winter','冬'],spring:['Spring','春'],summer:['Summer','夏']};
const monthForSeason={fall:1,winter:3,spring:7,summer:9};
const pin=`<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">
  <path fill-rule="evenodd" d="M5 0h6v1h2v2h1v5h-1v2h-2v2H9v2H7v-2H5v-2H3V8H2V3h1V1h2zm1 4v4h4V4z"/></svg>`;
const clock=n=>[Math.floor((n%1440)/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
const fahrenheit=c=>Math.round(c*1.8+32);
const city=w=>tr(w.town.city,w.town.zh);
const degrees=n=>tr(fahrenheit(n)+'°F',n+'°C');
const place=w=>city(w).endsWith(', '+w.town.state)?city(w):[city(w),w.town.state].join(' · ');
const title=w=>place(w)+' · '+local(labels[w.weather])+' '+degrees(w.temp);
export function windowButton(s,weather) {
  const w=weather||townWeather(s);
  if(!w) return '';
  const c=weather?city(w):title(w);
  return `<button type="button" class="town-button" data-action="journey-town" aria-haspopup="dialog"
    aria-label="${esc(title(w))} · ${tr('See the seasons','看当地四季')}">${pin}<span>${esc(c)}</span>
    <b>${weather?degrees(w.temp):tr('Four seasons','看四季')} ›</b></button>`;
}
export function schoolTourButton(school) {
  const title=tr('See the seasons','看看这里的四季');
  return `<button type="button" class="usa-tour" data-do="seasons" aria-haspopup="dialog" aria-label="${title} · ${esc(schoolName(school.name))}">${pin} ${title} <span>›</span></button>`;
}

function viewDate(w,s) {
  const {month}=calendarOf(w.index,s);
  return tr(SHORT[month-1]+' '+w.day,month+' 月 '+w.day+' 日');
}
export function openTown(root,s,settings,source,preview=false) {
  // The viewer owns its own date and seeks only the illustration. It can
  // be opened from a school that the player never puts on the shortlist.
  const from=townWeather(s,preview?{month:0,day:1,minute:990}:{});
  if(!from) return false;
  const school=schoolName(s.program.name);
  const stores=storeIds(s).slice(0,3).map(k=>storeById(k).name);
  const label=tr('Local time','当地时间');
  const title=tr('Four seasons · ','校园四季 · ')+place(from);
  const buttons=Object.entries(views).map(([k,name])=>
    `<button type="button" data-reel="${k}" aria-pressed="false">${local(name)}</button>`).join('');
  const body=`<div class="town-card">
    <div class="town-header"><strong>${esc(place(from))}</strong>
      <button class="reel-close" type="button" data-reel="close">${tr('Close','关闭')} ×</button></div>
    <div class="town-photo">
      <canvas width="360" height="240" aria-hidden="true"></canvas>
      <div class="town-stamp"><b></b><small></small></div>
      <p>${esc(school)}</p>
    </div>
    <section class="town-page">
      <div class="town-seasons" role="group" aria-label="${tr('Season','季节')}">${buttons}</div>
      <p class="town-copy"></p>
      <div class="town-now"><time></time><span></span></div>
      <label class="town-track">
        <input type="range" min="0" max="1439" step="1" value="${from.minute}" aria-label="${label}"/>
      </label>
      <div class="town-daylight"><span></span><b></b></div>
      <div class="town-locals">${pin}<span>${esc(stores.join(' · '))}</span></div>
      <p class="town-tip">${tr('Drag to explore a day. Simulated weather.','拖动看一天的光景。天气为模拟，不推进游戏。')}</p>
    </section>
  </div>`;
  let month=from.index,day=from.day,minute=from.minute;
  let w=from,slider,ctx;
  function refresh(d) {
    w=townWeather(s,{month,day,minute});
    const {rise,set,temp}=w;
    const time=clock(minute);
    const next=set>=1440?tr(' +1 day',' 次日'):'';
    const find=key=>d.querySelector(key);
    find('.town-stamp b').textContent=local(labels[w.weather]);
    find('.town-stamp small').textContent=temp+'°C / '+fahrenheit(temp)+'°F';
    find('.town-copy').textContent=local(campusNote(w));
    find('.town-now time').textContent=viewDate(w,s)+' · '+time;
    const n=set-rise,hh=Math.floor(n/60),mm=n%60;
    find('.town-now span').textContent=tr('Daylight '+hh+'h '+mm+'m','日照 '+hh+' 时 '+mm+' 分');
    find('.town-daylight span').textContent=tr('↑ Sunrise ','↑ 日出 ')+clock(rise);
    find('.town-daylight b').textContent=tr('↓ Sunset ','↓ 日落 ')+clock(set)+next;
    for(const button of d.querySelectorAll('.town-seasons button'))
      button.setAttribute('aria-pressed',String(button.dataset.reel===w.season));
    slider.setAttribute('aria-valuetext',time+' · '+local(labels[w.weather]));
    slider.value=String(minute);
    const pct=v=>Math.min(100,v/14.4)+'%';
    slider.style.setProperty('--dawn',pct(rise));slider.style.setProperty('--dusk',pct(set));
    slider.style.setProperty('--late',pct(Math.max(0,set-1440)));
  }
  let panel;
  return openReel(root,{kind:'town',title,body,source,settings,
    controls(k,api) {
      if(!Object.hasOwn(views,k)) return;
      const same=k===from.season;
      month=same?from.index:from.index-from.index%12+monthForSeason[k];
      day=same?from.day:21;
      // In an Alaskan winter on the school tour, find a clear evening
      // close to the solstice. Never change today's weather in the game.
      if(!same && k==='winter' && from.town.zone==='aurora') {
        for(let i=0;i<21;i++) {
          const candidate=21+(i%2?1:-1)*Math.ceil(i/2);
          if(townWeather(s,{month,day:candidate,minute:1320}).aurora) {
            day=candidate;
            break;
          }
        }
      }
      refresh(panel);
      api.seek(api.elapsed);
    },
    frame(d,elapsed,api) {
      if(!slider) {
        slider=d.querySelector('input');panel=d;
        ctx=paint(d.querySelector('canvas'),s.seed);
        refresh(d);
        slider.addEventListener('input',()=>{
          minute=Number(slider.value);
          refresh(d);
          if(api.still) api.seek(0);
        });
      }
      postcard(ctx,s,w,api.still?2.3:elapsed/1000+.25);
    },
  });
}
