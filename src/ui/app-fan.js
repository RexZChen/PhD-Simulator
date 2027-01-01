import { appLogo } from './app-marks.js';
import { phoneLaunchers,phoneCue } from './phone.js';
import { journeyMoment } from '../engine/journey.js';
import { shelfApps } from './app-shelf.js';
import { esc } from './helpers.js';
import { tr,local } from './reader-text.js';

const labels={
  outlook:['Mail','邮件'],slack:['LabChat','群聊'],openreview:['Reviews','审稿'],
  scholar:['Scholar','查引用'],linkedin:['LockedIn','职场'],
};

function tile(app) {
  const {key,name,actionable,added,unread}=app;
  const campus=Object.hasOwn(labels,key);
  const title=tr('Open ','打开 ')+name+(added?tr(' · New',' · 新应用'):unread?tr(' · Unread',' · 未读'):actionable?tr(' · Reply available',' · 可以回复'):'');
  return `<button type="button" class="f-launch" data-service="${key}" aria-label="${esc(title)}"
      title="${esc(title)}" aria-haspopup="dialog" data-action="journey-${campus?'phone':'extra'}">
    <span>${appLogo(key)}${added?'<i class="f-new" aria-hidden="true">✦</i>':unread?'<i aria-hidden="true"></i>':''}</span>
    <b>${esc(campus?local(labels[key]):app.label)}</b>
  </button>`;
}

// Expanding the launcher leaves each message unread until its app opens.
export function appFan(s,ui,settings) {
  const enabled=settings.buddy!==false;
  const apps=phoneLaunchers(s,enabled);
  const cue=phoneCue(s,journeyMoment(s),ui,enabled);
  const extra=shelfApps(s);
  // Match a named install on the dock. A batch of installs has its own stars.
  const added=ui.newApps?.length===1 && cue?.kind!=='sealed' && extra.find(a=>a.key===ui.newApps[0]);
  const install=tr('New app','新应用');
  const latest=added?{service:added.key,name:added.name,shortName:added.label,type:install,detail:install}:cue?.count?cue:null;
  return `<div class="modal j-app-fan">
    <section class="f-stage" role="dialog" aria-modal="true" aria-label="${tr('My apps','我的应用')}">
      <div class="f-arc" aria-hidden="true"></div>
      <nav class="f-campus" aria-label="${tr('Campus apps','校园应用')}">${apps.map(a=>tile({...a,unread:cue?.unreadServices.includes(a.key)})).join('')}</nav>
      ${extra.length?`<nav class="f-extras" aria-label="${tr('Apps from your story','故事解锁的应用')}">${extra.map(a=>tile({...a,added:ui.newApps?.includes(a.key)})).join('')}</nav>`:''}
      <div class="f-hub">
        ${latest?`<button type="button" class="f-notice" data-service="${latest.service}" data-action="journey-${added?'extra':'notice'}"
            aria-label="${esc(tr('Open ','打开 ')+latest.name+' · '+latest.detail)}" aria-haspopup="dialog">
          <strong>${esc(latest.shortName)}</strong><small>${esc(latest.type)} ›</small>
        </button>`:''}
        <button type="button" class="f-feed" data-action="journey-feed" aria-haspopup="dialog"
            aria-label="${tr('All messages','全部消息')}">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8a7 7 0 0 1 14 0v5l2 4H3l2-4zM10 21h4"/></svg>
            ${cue?.count?`<i>${cue.count}</i>`:''}</span>
          <small>${latest?tr('All','全部'):tr('All messages','全部消息')}</small>
        </button>
      </div>
      <button class="f-fold" type="button" data-action="journey-inbox" aria-expanded="true" aria-label="${tr('Close apps','收起应用')}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        <span>${tr('Close','收起')}</span>
      </button>
    </section>
  </div>`;
}

const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));

// The dock can sit under a portrait film or in the left pane of a wide
// reader. Measure its real hit target after safe areas and font scaling.
function layout(stage) {
  const box=stage.getBoundingClientRect();
  const dock=stage.closest('.reader').querySelector('[data-dock-anchor]')?.getBoundingClientRect();
  if(!dock || !box.width || !box.height) return;
  const w=box.width;
  const pivot=stage.querySelector('.f-fold');
  const top=Math.min(dock.top-box.top,box.height-46);
  const x=dock.left-box.left+dock.width/2,y=top+dock.height/2;
  const extras=stage.querySelector('.f-extras');
  const count=extras?.childElementCount||0;
  // In landscape the reader can move its whole dock to the top left.
  // Lay the arc out on the longer side, keeping the fold button under the thumb.
  const down=y<box.height/2;
  const room=down?box.height-top-dock.height:top;
  const compact=room<325;
  const size=Math.round(clamp(Math.min((w-16)/5.7,room/5.5),44,68));
  const bw=Math.max(59,size+10);
  const half=Math.max(0,Math.min((w-bw)/2-8,207));
  const cx=clamp(x,half+bw/2+8,w-half-bw/2-8);
  const closeGap=compact?5:19;
  const cy=down?top+dock.height+closeGap+size/2:top-closeGap-size/2-24;
  // A seventh unlock needs a second row on narrow phones. When the
  // keyboard leaves too little height, keep all seven in a full-width tray.
  const stacked=count>6 && w<367 && room>=412;
  const edge=count>6 && w<334 && !stacked?2:6;
  const cols=stacked?4:Math.max(count,1);
  const mini=Math.round(clamp(Math.min((w-22)/cols-6,room/6.4),40,54));
  const extraH=count?mini+(compact?29:41)+(stacked?mini+32:0):0;
  const rise=Math.floor(clamp(room-closeGap-size-24-extraH-(compact?12:29),0,Math.min(half*.87,160)));
  const extraY=down?cy+rise+size/2+22+(compact?5:18):cy-rise-size/2-extraH-(compact?5:18);
  stage.classList.toggle('f-down',down);
  const set=(el,key,value)=>el.style.setProperty('--f-'+key,Math.round(value)+'px');
  for(const [key,value] of Object.entries({cx,cy,half,rise,size,bw,mini,extraY}))
    set(stage,key,value);
  stage.classList.toggle('f-compact',compact);
  Object.assign(pivot.style,{width:dock.width+'px',height:dock.height+'px',left:dock.left-box.left+'px',top:top+'px'});
  const tiles=[...stage.querySelectorAll('.f-campus .f-launch')];
  for(let i=0;i<tiles.length;i++) {
    // A broad semicircle with extra room for the labels on the end caps.
    const a=[-1,-.64,0,.64,1][i];
    const px=cx+a*half,py=cy+(down?1:-1)*Math.sqrt(1-a*a)*rise;
    set(tiles[i],'left',px-bw/2);
    set(tiles[i],'top',py-size/2);
  }
  if(extras) {
    const width=Math.min(w-2*edge,cols*(mini+12)+10);
    extras.classList.toggle('f-paired',stacked);
    extras.classList.toggle('f-tight',edge===2);
    set(extras,'width',width);
    set(extras,'start',clamp(cx-width/2,edge,w-width-edge));
  }
  // The endpoint of every animation is the untransformed hit box.
  for(const el of stage.querySelectorAll('.f-launch,.f-hub')) {
    const r=el.getBoundingClientRect();
    el._origin=[x+box.left-r.left-r.width/2,y+box.top-r.top-r.height/2];
  }
}

function fanMotion(stage,closing) {
  if(stage.closest('.j-still') || matchMedia('(prefers-reduced-motion: reduce)').matches || !stage.animate) return [];
  const jobs=[];
  const anim=(node,frames,duration,delay=0)=>{
    if(!node) return;
    if(closing) frames.reverse();
    const transition=node.animate(frames,{duration,delay,fill:closing?'forwards':'backwards',easing:closing?'ease-in':'cubic-bezier(.17,.8,.25,1)'});
    if(closing) jobs.push(transition.finished);
  };
  anim(stage.parentElement,[{opacity:0},{opacity:1}],closing?170:190);
  anim(stage.querySelector('.f-arc'),[{opacity:0,transform:'scale(.42)'},{opacity:1,transform:'scale(1)'}],closing?155:375);
  anim(stage.querySelector('.f-extras'),[{opacity:0},{opacity:1}],closing?150:330);
  anim(stage.querySelector('.f-fold svg'),[{transform:'rotate(-115deg) scale(.5)'},{transform:'rotate(0) scale(1)'}],closing?160:325);
  for(const [i,tile] of stage.querySelectorAll('.f-launch,.f-hub').entries()) {
    const [dx,dy]=tile._origin||[0,0];
    const angle=Math.atan2(dx,dy||1)*180/Math.PI;
    const at=(x,y,r,z)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${z})`;
    const start={transform:at(dx,dy,angle+42,.16),opacity:0};
    const end={transform:at(0,0,0,1),opacity:1};
    const middle={transform:at(dx*.28+dy*.14,dy*.28-dx*.09,angle*.35+8,.87),opacity:1,offset:.46};
    const settle={transform:at(-dx*.018,-dy*.018,-2,1.035),opacity:1,offset:.76};
    anim(tile,closing?[start,end]:[start,middle,settle,end],closing?155:418,closing?0:Math.min(i*23,128));
  }
  return jobs;
}

let observer;
export function syncFan(root) {
  observer?.disconnect();
  const stage=root.querySelector('.j-app-fan .f-stage');
  if(!stage) return;
  layout(stage);
  // Avoid measuring an in-flight transform when the observer first fires.
  const signature=()=>[stage.clientWidth,stage.clientHeight,anchor?.offsetWidth,anchor?.offsetHeight].join('/');
  const anchor=root.querySelector('[data-dock-anchor]');
  let last=signature();
  observer=new ResizeObserver(()=>{
    if(!stage.isConnected || last===signature()) return;
    last=signature();
    for(const animation of stage.getAnimations({subtree:true})) {
      if(Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
    }
    layout(stage);
  });
  observer.observe(stage);
  if(anchor) observer.observe(anchor);
  fanMotion(stage,false);
}

export function collapseFan(root,done) {
  const stage=root.querySelector('.j-app-fan .f-stage');
  if(!stage || stage.hasAttribute('data-folding')) return;
  stage.setAttribute('data-folding','');
  const jobs=fanMotion(stage,true);
  if(!jobs.length) return done();
  Promise.allSettled(jobs).then(()=>{if(stage.isConnected) done();});
}

export function fanKeys(root,event) {
  const buttons=[...root.querySelectorAll('.j-app-fan button')];
  const index=buttons.indexOf(event.target);
  const key=event.key;
  if(!buttons.length || !['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End'].includes(key)) return;
  event.preventDefault();
  const back=key==='ArrowLeft'||key==='ArrowUp';
  const next=key==='Home'?0:key==='End'?buttons.length-1:index<0?0:(index+(back?-1:1)+buttons.length)%buttons.length;
  buttons[next].focus({preventScroll:true});
}
