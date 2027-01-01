import { schools } from '../data/catalog.js';
import { townWeather } from '../data/campus-weather.js';
import { paint } from './pixel-campus.js';
import { postcard } from './town-street.js';
import { vista,falling } from './town-art.js';
import { sealedPaper } from '../data/story.js';
import { appearance } from './avatars.js';
import { local, tr } from './reader-text.js';
import { esc } from './helpers.js';

// A journal entry unlocks a film. Never infer news from a project status,
// from an incoming letter, or from the avatar's mood.
const films={
  arrival:{title:['Moving day','抵达校园'],caption:['Next stop, the lab.','下一站，实验室。'],draw:arrival},
  night:{title:['The first yes','第一封录用信'],caption:['Read it again. Still yes.','又看了一遍，还是录用。'],draw:midnight},
  huddle:{title:['The rebuttal','一起改稿'],caption:['Three pens. One rejection.','一封拒信，三支笔。'],draw:huddle},
  plan:{title:['The proposal','开题现场'],caption:['Three promises, in ink.','提三项新研究。委员已经开始做笔记了。'],draw:proposal},
  encore:{title:['One more thing','开题加码'],caption:['They wrote down “future work.”','委员听见了“以后再做”。现在你得再写一篇。'],draw:proposal},
  door:{title:['After the vote','走出考场'],caption:['“Doctor.” You turn around.','“博士。”这次叫的是你。'],draw:door},
};

function milestones(s) {
  const seen=new Map();
  const add=(id,index)=>{ if(!seen.has(id)) seen.set(id,index); };
  for(const [i,p] of (s?.journey?.pages||[]).entries()) {
    if(p.kind==='offer' && p.choice!=='wait' && p.ref) add('arrival',i);
    if(p.accepted>0) add('night',i);
    if(p.kind==='prelimPrep' && p.key==='rejected') add('huddle',i);
    if(p.kind==='exam' && p.key==='proposal' && p.ref==='pass' && [3,4].includes(p.target))
      add(p.target===4?'encore':'plan',i);
    if((p.kind==='exam' && p.key==='defense' || p.kind==='corridor') && p.ref==='pass') add('door',i);
  }
  return seen;
}

export function transitionGallery(s) {
  const ids=[...milestones(s).keys()];
  if(!ids.length) return '';
  const label=tr('Short films','回放小剧场');
  const buttons=ids.map(id=>'<button type="button" data-action="journey-film" data-id="'+id+
    '" aria-pressed="false"><i aria-hidden="true"></i>'+esc(local(films[id].title))+'</button>').join('');
  return '<details class="j-reels"><summary>'+label+' · '+ids.length+'</summary>'+
    '<button type="button" class="j-projection" hidden></button><div class="j-reel-list">'+buttons+'</div></details>';
}

export function replayTransition(root,s,id,settings={}) {
  const panel=root.querySelector('.j-reels[open]');
  if(!panel || !milestones(s).has(id)) return;
  active.get(root)?.();
  const slot=panel.querySelector('.j-projection');
  slot.hidden=false;
  for(const row of panel.querySelectorAll('[data-id]')) row.setAttribute('aria-pressed',String(row.dataset.id===id));
  screen(root,slot,s,id,settings,true);
  slot.scrollIntoView({block:'nearest'});
}

// Let both the stamp and the defense photo have their own moment. These
// two films play on leaving the result, once the controls have changed.
export function showTransition(root,before,s,settings={}) {
  if(!before?.journey || !s?.journey || s.journey.pages.length<=before.journey.pages.length || sealedPaper(s)) return;
  const slot=root.querySelector('.j-picture,.v-camera');
  if(!slot || settings.quiet || slot.closest('.j-still') ||
     root.querySelector('.modal,.j-new-post,.dist-drop,.conf-pass,[data-scene="paper"],[data-scene="exam"],[data-scene="photoExit"]')) return;
  const seen=milestones(s);
  // A quiet month, including one skipped from a playing film, should
  // not consume a transition. A real decision owns its following days.
  const actual=s.journey.pages.map((p,i)=>p.kind==='campus'?null:i).filter(i=>i!=null);
  const last=actual.at(-1),previous=actual.at(-2);
  // A decision may lead straight into a live scene. Its camera also
  // hosts the film and suspends the clock until the player skips or it ends.
  const justChose=last!=null && last>=before.journey.pages.length;
  const id=root.querySelector('[data-scene="prelimPrep"][data-key="rejected"]')?'huddle':
    justChose && [...seen.keys()].find(id=>id!=='huddle' && seen.get(id)===(id==='night'||id==='door'?previous:last));
  if(id) screen(root,slot,s,id,settings,false);
}

// A replay belongs to the original offer, even after the player changes
// schools. The last bus and the train both arrive just before local sunset.
function movingDay(s) {
  const page=s.journey.pages[milestones(s).get('arrival')];
  const program=schools.find(x=>x.id===page?.choice) || s.program;
  const first={...s,program,month:page?.month??0};
  const day=townWeather(first,{day:1});
  if(!day) return;
  const weather=townWeather(first,{day:1,minute:day.set-36});
  const {metro,city,zh,state}=day.town;
  const place=tr(city.endsWith(', '+state)?city:city+', '+state,zh+' · '+state);
  const rail=['boston','nyc','chicago','sfbay','dmv'].includes(metro) || program.id==='udub';
  return {first,weather,rail,caption:tr('Next stop · ','下一站 · ')+place};
}

const active=new WeakMap();
function screen(root,slot,s,id,settings,replay) {
  active.get(root)?.();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=settings.quiet || reduced.matches;
  if(!replay && still) return;
  const film=films[id],move=id==='arrival' && movingDay(s);
  const caption=move?.caption || local(film.caption);
  const old=slot.getAttribute('aria-label');
  const stage=document.createElement('span');
  stage.className='j-film';
  stage.dataset.film=id;
  stage.setAttribute('aria-hidden','true');
  stage.innerHTML='<canvas></canvas><span class="j-caption">'+esc(caption)+'</span><i></i>';
  const canvas=stage.querySelector('canvas'),line=stage.querySelector('i');
  // Keep the original top layer last. The campus renderer still owns both
  // its canvases and redraws them in the background on resize.
  slot.insertBefore(stage,slot.querySelector(':scope > canvas:last-of-type'));
  slot.setAttribute('aria-label',caption+' '+(still?tr('Close','收起'):tr('Skip film','跳过过场')));
  const controller=new AbortController();
  const signal=controller.signal;
  const duration=replay?3200:s.journey.pace==='quick'?1860:2760;
  // Also cover a static replay after its last frame. Re-rendering the app
  // removes its entire root, including the gallery and the active slot.
  const observer=new MutationObserver(()=>{ if(!stage.isConnected) close(); });
  observer.observe(root,{childList:true});
  let frame=0,previous=-1,start;
  function close() {
    cancelAnimationFrame(frame);
    controller.abort();
    observer.disconnect();
    stage.remove();
    if(old==null) slot.removeAttribute('aria-label'); else slot.setAttribute('aria-label',old);
    if(replay) {
      slot.hidden=true;
      for(const row of slot.parentElement?.querySelectorAll('[data-id]')||[]) row.setAttribute('aria-pressed','false');
    }
    active.delete(root);
  }
  function skip(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  }
  function key(e) {
    if(!stage.isConnected || e.defaultPrevented || e.isComposing || e.repeat) return;
    if((e.key===' ' || e.key==='Enter') && e.target===slot) skip(e);
    else if(e.key==='Escape' && !replay && !root.querySelector('[role="dialog"],.modal,.j-stat-pop') &&
      !e.target.closest?.('input,textarea,select,[contenteditable]')) skip(e);
  }
  function tick(now) {
    if(!stage.isConnected || (!replay && root.querySelector('.modal')) || document.hidden) return close();
    start??=now;
    const t=still?.91:(now-start)/duration;
    if(t>=1) {
      if(!replay) return close();
      line.style.transform='scaleX(1)';
      slot.setAttribute('aria-label',caption+' '+tr('Close','收起'));
      return;
    }
    if(t===0 || previous<0 || now-previous>=42) {
      renderFrame(stage,canvas,slot,film,s,id,t,replay,move);
      stage.style.opacity=replay?1:1-ease(t,.91,1);
      previous=now;
    }
    line.style.transform='scaleX('+(still?1:t)+')';
    if(!still) frame=requestAnimationFrame(tick);
  }
  active.set(root,close);
  slot.addEventListener('click',skip,{capture:true,signal});
  if(replay) {
    const shelf=slot.closest('details');
    shelf.addEventListener('toggle',()=>{ if(!shelf.open) close(); },{signal});
  }
  // An inline replay leaves the journal's Escape and modal focus handling
  // alone. Its own native button handles Space and Enter.
  else document.addEventListener('keydown',key,{capture:true,signal});
  if(!replay) document.addEventListener('visibilitychange',close,{signal});
  reduced.addEventListener('change',close,{signal});
  tick(performance.now());
}

// Keep all motion in whole pixels, at a constant aspect ratio. The world
// extends beyond the shot so a phone and a tall monitor see the same beat.
const {round:r,sin,cos,PI}=Math;
const ink='#17182f',navy='#262444',plum='#4e3757',paper='#fff1cf',mint='#84eed2',sun='#ffce69';
const clamp=x=>Math.max(0,Math.min(1,x));
const phase=(t,a,b)=>clamp((t-a)/(b-a));
const ease=(t,a,b)=>{const u=phase(t,a,b);return u*u*(3-2*u);};
const arc=(t,a,b)=>sin(PI*phase(t,a,b));

function renderFrame(stage,canvas,slot,film,s,id,t,replay,move) {
  const box=slot.getBoundingClientRect();
  if(!box.width || !box.height) return;
  let top=0,bottom=0;
  // In landscape the dock can overlap the artwork from outside its scroll pane.
  const layout=slot.closest('.j-stage') || slot.parentNode;
  if(!replay) for(const node of layout.querySelectorAll('.j-hud,.j-tools,.j-bar')) {
    const b=node.getBoundingClientRect(),y=b.top-box.top;
    if(b.right<=box.left || b.left>=box.right) continue;
    if((y<box.height*.38 || node.classList.contains('j-tools') && y<box.height*.5) && b.bottom>box.top) top=Math.max(top,b.bottom-box.top);
    else if(y>=0 && y<box.height-10) bottom=Math.max(bottom,box.height-y);
  }
  const short=box.height-bottom-top<175;
  const gap=replay?8:short?2:11;
  stage.style.setProperty('--bottom',Math.round(bottom+gap)+'px');
  const end=box.height-bottom-gap-stage.querySelector('.j-caption').offsetHeight;
  const area=Math.max(54,end-top);
  if(move && !move.rail) {
    const k=360/box.width,h=r(box.height*k);
    if(canvas.width!==360 || canvas.height!==h) {canvas.width=360;canvas.height=h;}
    const p=paint(canvas,s.seed);
    const y=r((top+end)*k/2-Math.max(114,Math.min(177,220-area*k/2)));
    p.ctx.setTransform(1,0,0,1,0,y);
    p.r(0,-y,360,h,ink);
    postcard(p,move.first,move.weather,t*3.4,{arrival:true,travel:1-(1-t)**2});
    return;
  }
  const unit=Math.max(.94,Math.min(box.width/224,area/89));
  const w=r(box.width/unit),h=r(box.height/unit);
  if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=false;
  const x=r(w/2)-128,y=r((top+end)/2/unit)-67;
  ctx.setTransform(1,0,0,1,x,y);
  const p=brushes(ctx,-x,-y,w,h);
  film.draw(p,s,t,id,move?.weather);
}

function brushes(c,l,u,w,h) {
  const rect=(x,y,width,height,color)=>{
    c.fillStyle=color;
    c.fillRect(r(x),r(y),r(width),r(height));
  };
  const band=(y,height,color)=>rect(l,y,w,height,color);
  function stroke(x,y,xx,yy,color,size=1) {
    const dx=xx-x,dy=yy-y,n=Math.max(1,Math.ceil(Math.abs(dx)),Math.ceil(Math.abs(dy)));
    c.fillStyle=color;
    for(let i=0;i<=n;i++) c.fillRect(r(x+dx*i/n),r(y+dy*i/n),size,size);
  }
  function oval(x,y,rx,ry,color) {
    x=r(x); y=r(y); ry=r(ry);
    c.fillStyle=color;
    for(let j=-ry;j<=ry;j++) {
      const n=r(rx*Math.sqrt(1-(j/(ry+.28))**2));
      c.fillRect(x-n,y+j,2*n+1,1);
    }
  }
  function slope(x,y,width,end,n,color) {
    for(let j=0;j<n;j++){
      const radius=r((width+(end-width)*j/(n-1))/2);
      rect(x-radius,y+j,radius*2+1,1,color);
    }
  }
  function light(x,y,radius,color) {
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(x-radius,y-radius,radius*2,radius*2,g);
  }
  function wash(a,b,...stops) {
    const g=c.createLinearGradient(0,a,0,b);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    rect(l,u,w,h,g);
  }
  function glint(x,y,d,color) {
    if(d<1) return;
    d=r(d);
    rect(x-d,y,2*d+1,1,color);rect(x,y-d,1,2*d+1,color);
    if(d>3)rect(x-1,y-1,3,3,color);
  }
  return {c,l,u,w,h,r:rect,band,stroke,oval,slope,light,wash,glint};
}

function flutter(p,t,x,y,dx,dy,k) {
  const u=t*6+k;
  p.r(x+sin(u)*dx,y+cos(u*2)*dy,1+r(Math.abs(2*cos(u))),1,'#ffb4a0');
  p.r(x+sin(u)*dx,y+cos(u*2)*dy-1,1,1,paper);
}

function sky(p,t,dark=false,shift=0) {
  const {l,w,r:b,oval,stroke,light,glint}=p;
  if(dark) p.wash(-40,91,'#0e1330','#252762','#3a5390','#bd7996');
  else p.wash(-28,88,'#403967','#a56998','#ff9779','#ffe4a3');
  const x=160-shift*.06,y=49+t*5;
  oval(x,y,16,16,dark?'#ccedf6':'#fff0a4');
  if(dark) oval(x+7,y-4,15,15,'#354785');
  light(x,y,59,dark?'#aaf4ff33':'#ffce658a');
  for(let i=0;i<70;i++){
    const sx=(i*67%403)-64,sy=(i*17%91)-36;
    if(dark || sy<18)glint(sx,sy,r(1.6*sin(i+7*t)),paper);
  }
  for(let i=0;i<11;i++){
    const cx=(i*81%420)-70-t*14-shift*.13;
    const cy=i*37%52+6;
    const color=dark?'#3a4483':'#fcb498';
    b(cx-12,cy,32,1,color);
    b(cx-6,cy-2,18,2,color);
    b(cx-1,cy-4,8,2,color);
    b(cx+22,cy,6,1,color);
    if(!dark)b(cx-9,cy+1,27,1,'#ffe7b0');
  }
  for(let i=0;i<3;i++) {
    const bx=113+t*62-i*10,by=38-i%2*4-7*sin(t*2+i*.4);
    for(const dir of [-1,1]) stroke(bx,by,bx+dir*3,by-r(sin(29*t+i)*2),dark?'#99bdd5':plum);
  }
  for(let j=0;j<2;j++) {
    const offset=r(shift*(.22+.25*j)),tone=dark?(j?'#212545':'#33366c'):(j?'#865575':'#ce8281');
    for(let i=-8;i<30;i++){
      const x=i*17-offset,y=60+j*8+Math.abs(i*11+j*7)%13;
      if(x+19<l || x>l+w)continue;
      b(x,y,17,36,tone);
      b(x+3,y-3,4,3,tone);
      for(let win=0;win<3;win++)if((i+win+j)%3===0)b(x+3+win*4,y+3,2,4,dark?'#edb282':'#e49c7a');
    }
  }
}

function tower(p,x,y) {
  const {r:b,stroke,oval,slope}=p;
  b(x-33,y+32,66,34,'#994d54');
  slope(x,y+24,56,74,9,'#3d3155');
  for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
    b(x+i*9-2,y+36+j*8,5,7,'#65364d');
    b(x+i*9-2,y+36+j*8,3,5,'#ffcb86');
  }
  b(x-10,y+6,21,53,'#bf6459'); b(x+4,y+6,7,53,'#773c54');
  b(x-10,y+6,2,53,'#ffba80'); b(x-12,y+24,25,2,'#fcc17c');
  for(let i=-1;i<=1;i++)b(x+i*5-2,y+30,3,14,'#5e354d');
  slope(x,y-8,2,24,16,'#3c3155'); slope(x-3,y-4,2,15,12,'#58648a');
  b(x-13,y+8,27,2,'#3c3155'); b(x,y-17,1,11,ink); b(x+1,y-16,9,4,'#e5524e');
  oval(x,y+16,6,6,'#613c51');oval(x,y+16,5,5,'#ffdea3');
  stroke(x,y+16,x,y+12,ink); stroke(x,y+16,x+3,y+17,ink);
}

function tree(p,x,y,rose=false) {
  const {r:b,stroke,oval}=p;
  b(x-2,y-23,5,23,'#522e47');
  stroke(x,y-10,x+9,y-22,'#522e47',2);
  const a=rose?'#ad4e70':'#a34445',c=rose?'#f8869a':'#ee743d',d=rose?'#ffbfba':'#ffac49';
  for(let i=0;i<6;i++) {
    const u=x+(i%3-1)*9,v=y-18-(i%3===1?6:1)-Math.floor(i/3)*8;
    oval(u,v,10,7,a);oval(u-2,v-3,8,6,c);oval(u-3,v-6,6,3,d);
    b(u-7,v-2,2,2,d); b(u+5,v-4,3,1,d); b(u+4,v-1,3,1,a);
  }
}

// The same face and jumper as the player's HUD. Hands and props are
// separate so a character can follow a moving object with their gaze.
function person(p,name,x,y,t,{look=0,grin=false,shock=false,coat,hand=0}={}) {
  const {r:b,stroke,oval}=p,{skin,hair,shirt,h}=appearance(name);
  const cloth=coat||shirt,style=(h>>>9)%6;
  x=r(x);y=r(y);
  oval(x,y+31,16,11,ink);oval(x,y+30,15,10,cloth);
  b(x-13,y+29,27,16,cloth);
  b(x+7,y+28,7,14,'#2817385c');
  b(x-10,y+25,3,15,'#fff0b942');
  b(x-3,y+17,7,7,skin);
  stroke(x-7,y+22,x,y+28,paper,2);stroke(x+7,y+22,x,y+28,paper,2);
  b(x-9,y,18,21,ink);b(x-11,y+3,22,15,ink);
  if(style===1)b(x-11,y+12,22,10,hair);
  b(x-9,y+3,18,15,skin);b(x-7,y+17,14,3,skin);
  b(x-11,y+10,22,4,skin);b(x+6,y+6,3,12,'#77332d44');
  b(x-9,y,18,4,hair);b(x-6,y-2,12,4,hair);
  if(style===2)oval(x-4,y-4,5,4,hair);
  if(style===3)for(let i=-1;i<=1;i++)oval(x+i*6,y+2,5,4,hair);
  if(style!==4) {
    b(x-10,y+3,3,7,hair);b(x+7,y+2,3,7,hair);
    b(x-8,y+3,14,3,hair);b(x-7,y+5,4,3,hair);b(x,y+4,3,3,hair);
    b(x-7,y+1,8,1,'#ffc98060');
  }
  const blink=sin(t*22+(h%12))>.975;
  for(const d of [-1,1]) {
    const xx=x+d*4+look;
    b(xx-1,y+11,2,blink?1:shock?4:3,ink);
    if(!blink)b(xx,y+11,1,1,paper);
    if(shock)b(xx-1,y+8,3,1,ink);
    b(xx-2,y+15,4,1,'#dd574b92');
    if((h>>>12)%3===0) {
      b(xx-3,y+9,7,1,ink);b(xx-3,y+14,7,1,ink);
      b(xx-3,y+9,1,5,ink);b(xx+3,y+9,1,5,ink);
      b(x-1+look,y+11,3,1,ink);
    }
  }
  if(grin) {
    b(x-3+look,y+16,6,2,ink);b(x-2+look,y+17,4,2,ink);b(x-2+look,y+16,4,1,paper);
  } else b(x-1+look,y+16,3,shock?3:1,'#742f3a');
  if(hand) {
    const dir=hand<0?-1:1;
    const ax=x+dir*18,ay=y+21-Math.abs(hand);
    stroke(x+dir*10-2,y+27,ax-2,ay,ink,6);
    stroke(x+dir*10-1,y+27,ax-1,ay,cloth,4);
    oval(ax+1,ay,3,4,skin);b(ax+dir*3,ay-1,2,3,skin);
  }
}

function arrival(p,s,t,id,weather) {
  const {r:b,stroke,oval,band,slope,light,glint,l,w}=p;
  const travel=1-(1-t)**2;
  sky(p,t,false,travel*65);
  if(weather) {
    p.c.save();p.c.translate(l,-13);
    vista(paint(p.c.canvas,s.seed),weather,t*3,w,105,travel*75,96);
    p.c.restore();
  } else {
    tower(p,230-travel*33,33);
    for(let i=-1;i<6;i++)tree(p,i*72+55-travel*42,89);
  }
  band(89,460,'#36233d');
  band(96,4,'#c58164');band(102,3,plum);band(108,5,'#61415a');
  for(let i=-8;i<28;i++)b(i*17-6,106,11,4,'#241e36');
  band(110,1,'#ffb06e');
  // A tram slows beneath the catenary. The carriage windows reflect
  // the setting sun before the student looks out through the last one.
  const x=r(-9+220*(1-(1-t)**3)),y=r(57+sin(t*40)*(1-t));
  for(let offset=-170;offset<440;offset+=128){
    const dx=offset-travel*60;
    b(dx,1,3,90,plum);b(dx-13,27,42,3,ink);
    stroke(dx,43,dx+22,29,plum,2);
  }
  band(29,1,ink);
  stroke(x-99,y,x-75,44,ink,2);stroke(x-75,44,x-100,30,ink,2);b(x-110,29,27,2,ink);
  for(let i=0;i<7;i++){
    const dx=x-22-i*45;
    oval(dx,y+40,7,7,ink);oval(dx,y+40,4,4,'#79647a');oval(dx,y+40,2,2,navy);
    b(dx-8,y+40,17,1,'#c57568');
  }
  b(x-371,y,360,44,ink);b(x-358,y+7,360,34,ink);
  b(x-363,y-3,350,4,plum);b(x-362,y-3,344,1,'#ffca73');
  b(x-360,y+3,354,34,'#239091');
  b(x-357,y+6,357,28,'#f3bf72');
  for(let i=0;i<7;i++) {
    const xx=x-25-i*53;
    b(xx-44,y+7,42,25,ink);b(xx-42,y+9,38,21,'#f39160');
    b(xx-42,y+9,38,4,'#bf5c50');b(xx-40,y+11,34,1,paper);
    if(i===0) {
      p.c.save();p.c.beginPath();p.c.rect(xx-42,y+9,38,21);p.c.clip();
      person(p,s.player.name,xx-25,y+9,t,{look:1,grin:t>.51,hand:6+r(5*cos(31*t))});
      p.c.restore();
    } else {
      for(let j=0;j<2;j++) {
        const seat=xx-14-j*21;
        oval(seat,y+24,5,6,'#744759');oval(seat,y+31,8,7,'#543751');
      }
      b(xx-25,y+8,3,24,'#402d48');
    }
    b(xx-44,y+30,42,3,ink);
    for(let k=0;k<4;k++)stroke(xx-21+k,y+9,xx-30+k,y+28,'#fffaae35');
  }
  b(x-20,y+7,17,24,ink);b(x-18,y+9,14,17,'#7db7bf');
  stroke(x-15,y+9,x-18,y+19,'#fff7cd',2);
  b(x-358,y+32,358,8,'#156371');b(x-360,y+34,360,2,'#83ecce');
  b(x-360,y+40,354,3,navy);b(x-10,y+38,15,3,ink);
  b(x-6,y+31,6,4,'#fff3aa');light(x-3,y+32,24,'#ffd759aa');
  if(t>.53)glint(x-4,y+32,3*arc(t,.52,.79),paper);
  for(let i=-5;i<10;i++) {
    const dx=i*62-travel*149;
    b(dx,110,4,50,ink);
    slope(dx+1,108,0,6,4,ink);
  }
  band(116,4,ink);band(116,1,'#ac6157');
  for(let i=0;i<25;i++){
    const px=l+((i*53+travel*175)%(w+10)),py=96+sin(t*8+i)*12+i%14;
    b(px,py,3,1,i%2?sun:'#fc7545');b(px+1,py-1,2,1,'#ffb05b');
  }
  if(weather?.rain) {
    p.c.save();p.c.translate(l,p.u);
    falling(paint(p.c.canvas,s.seed),weather,t*3,w,p.h);
    p.c.restore();
  } else light(159,47,83,'#ff955230');
}

function coffee(p,x,y,t) {
  const {r:b,oval}=p;
  oval(x,y+1,12,2,'#2b1d3f85');oval(x+7,y-5,4,4,paper);oval(x+7,y-5,2,2,plum);
  b(x-6,y-11,13,12,'#ffc177');b(x-5,y-10,9,10,'#ffe9b0');b(x-4,y-8,2,6,'#fffcea');
  oval(x,y-11,6,1,paper);oval(x,y-11,4,1,'#73354a');
  for(let i=0;i<3;i++) {
    const n=(t*27+i*8)%24;
    b(x+sin(i+n*.32)*3,y-13-n,2,3,n>17?'#fff5dc33':'#fff5dc85');
  }
}

function cat(p,x,y,t,jump) {
  const {r:b,stroke,oval,slope}=p;
  y-=r(jump*8);
  stroke(x+8,y-5,x+18,y-8,'#8e483e',4);
  stroke(x+18,y-8,x+22,y-15+sin(t*18)*5,'#ea8948',3);
  oval(x,y-3,12,6,'#d87237');oval(x-3,y-5,10,5,'#ffac53');
  for(const d of [-1,1]) {
    slope(x+d*7,y-18,1,8,7,'#fc884e');
    b(x+d*7,y-15,2,3,'#e05b55');
  }
  b(x-10,y-12,20,11,'#ffae55');
  b(x-7,y-6,14,6,'#fff0c3');
  b(x-2,y-5,4,2,'#a1484b');
  for(const d of [-1,1]) {
    b(x+d*5-1,y-9,3,jump>.12?4:1,ink);
    b(x+d*8-2,y,5,2,paper);b(x+d*3-1,y-13,2,4,'#d76636');
    stroke(x+d*8,y-5,x+d*13,y-6,paper);
  }
}

function midnight(p,s,t) {
  const {r:b,stroke,oval,light,band,slope,glint,l,w}=p;
  sky(p,t,true);
  for(let i=0;i<90;i++) {
    const x=(i*41)%319-17,y=(i*37+t*(100+i%7*9))%154-51;
    stroke(x,y,x-2,y+5,'#a9bafa65');
  }
  for(const x of [6,59,127,201,253]) {
    b(x,-140,5,254,navy);b(x,-140,1,254,'#536393');
  }
  band(22,4,'#283051');band(73,5,ink);band(76,15,'#504064');
  for(const x of [-99,242])b(x,-100,123,288,plum);
  band(95,431,'#472d4a');
  for(let y=95;y<210;y+=15) {
    band(y,14,'#88505a');band(y,1,'#df805d');
    for(let i=0;i<8;i++)b(i*56+y%20-54,y+4+i%6,17,1,'#623c58');
  }
  const flare=ease(t,.36,.53),jump=arc(t,.35,.64);
  // A hinged reading lamp, and a face lit by the reply.
  stroke(26,94,15,56,ink,4);stroke(15,56,48,36,ink,4);
  stroke(27,94,16,56,'#b36352',2);stroke(16,56,49,36,'#dd8752',2);
  for(const [x,y] of [[17,57],[49,37]]) { oval(x,y,5,5,ink); oval(x,y,2,2,sun); }
  slope(51,37,8,29,13,'#c45244');b(36,49,31,2,ink);b(39,51,24,1,sun);
  light(51,64,43,'#ffba5077');oval(28,96,13,3,ink);
  b(69,66,39,33,'#372a49');b(73,68,31,20,'#72435a');
  person(p,s.player.name,92,55-jump*9+2*cos(t*12),t,{look:1,shock:t>.34&&t<.53,grin:t>=.53,
    hand:t>.36?-(9+jump*10):0});
  b(79,98,36,4,ink);b(81,99,30,2,'#c5c6e4');
  const rise=ease(t,.15,.46),fy=r(67-rise*7);
  b(118,47,67,48,ink);b(121,50,61,40,t<.4?'#435483':'#176065');
  b(124,52,55,2,t<.4?'#7b84bb':'#63d9bd');b(140,95,23,5,navy);b(132,98,39,3,ink);
  b(136,fy+2,31,18,'#c87849');b(137,fy+3,29,16,'#ffe39e');
  if(t<.35) {
    stroke(137,fy+4,151,fy+13,'#cb764e');stroke(151,fy+13,165,fy+4,'#cb764e');
  } else {
    slope(151,fy-7,1,29,11,'#e99c6b');
    b(140,fy+1-12*flare,23,20,paper);
    stroke(146,fy-3,150,fy+1,'#178b7a',3);stroke(150,fy+1,157,fy-6,'#178b7a',3);
    slope(151,fy+5,0,30,13,'#ffc777');
  }
  light(148,68,50,t<.4?'#8fbbff35':'#67ffca45');
  if(t>.4)for(let i=0;i<14;i++){
    const a=PI*i/7,d=17+phase(t,.39,.95)*36;
    glint(151+d*cos(a),68+d*.77*sin(a),3*arc(t,.4+(i%3)*.07,1),i%2?sun:mint);
  }
  cat(p,207,100,t,jump);coffee(p,60,101,t);
  for(let i=0;i<5;i++) {
    b(214,116-4*i,Math.max(14,32-i*2),4,i%2?'#ee8e59':'#597ca2');
    b(216,117-4*i,24-i*2,2,paper);
  }
  b(l,115,w,17,'#452942bf');
}

function huddle(p,s,t) {
  const {r:b,stroke,oval,band,glint,light}=p;
  p.wash(3,130,'#17192e','#41294b','#cf7960');
  // A whiteboard full of red objections slowly fills with green replies.
  b(22,4,212,80,ink);b(25,6,206,75,'#648688');b(27,8,202,70,'#224856');
  b(29,10,198,66,'#244354');b(25,80,206,2,'#aea8a4');
  b(96,78,11,2,paper);b(111,78,8,2,'#f77a61');
  b(99,6,53,4,'#75929b');light(124,5,80,'#8de6ed35');
  for(let i=0;i<5;i++){
    const x=41+i*14,y=34+sin(i)*10;
    oval(x,y,5,5,'#87a69f');oval(x,y,4,4,'#244354');
    if(i>0) stroke(x-9,34+sin(i-1)*10,x-5,y,'#b3d2c1');
  }
  for(let i=0;i<13;i++)b(37+i*5,54,3,1,'#bcddc4');
  for(let i=0;i<3;i++){
    const y=22+i*12,done=t>.26+i*.2;
    b(145,y,54-i*8,2,'#b6d6c6');b(145,y+4,39-i*4,1,'#6faeab');
    if(!done) {
      stroke(131,y-1,136,y+4,'#ff8368',2);stroke(136,y-1,131,y+4,'#ff8368',2);
    } else {
      stroke(128,y+2,131,y+5,mint,2);stroke(131,y+5,139,y-3,mint,2);
      glint(139,y-3,4*arc(t,.26+i*.2,.45+i*.2),sun);
    }
  }
  const who=s.advisor?.name||'Professor',peer=s.labmates?.[0]?.name||'Labmate';
  const a=arc(t,.07,.5),d=arc(t,.33,.79),z=arc(t,.58,.97);
  person(p,who,62,54-a*4,t,{look:1,hand:1+14*a,grin:t>.6});
  person(p,peer,194,54-d*5,t,{look:-1,hand:-(1+14*d),grin:t>.72});
  person(p,s.player.name,128,62-z*10,t,{grin:t>.6,shock:t<.3,hand:3+z*13});
  stroke(79,75-16*a,99,44-17*a,sun,2);
  stroke(176,75-18*d,149,51-16*d,paper,2);
  stroke(147,82-23*z,154,61-19*z,'#ff7459',2);
  band(94,321,'#56304a');band(94,26,'#ae6053');band(94,2,'#f19864');
  for(let i=0;i<3;i++) {
    const x=82+33*i;
    b(x,99,29,15,'#703843');b(x,97,28,15,paper);b(x+4,100,17,2,navy);
    for(let n=0;n<3;n++)b(x+4,104+2*n,13+n*3,1,'#ac9584');
    if(t>.3+.2*i)stroke(x+4,106,x+23,102,'#ed5a44',2);
  }
  coffee(p,43,105,t);coffee(p,208,108,t);
}

const numbers=[null,['010','110','010','010','111'],['111','001','111','100','111'],
  ['111','001','111','001','111'],['101','101','111','001','001']];
function proposal(p,s,t,id) {
  const {r:b,stroke,oval,band,glint,light}=p;
  const count=id==='encore'?4:3;
  const lands=count===4?[.22,.38,.54,.81]:[.27,.48,.69];
  const bump=arc(t,lands.at(-1),lands.at(-1)+.09);
  p.wash(-35,153,'#764051','#ab5f4f','#884752');
  for(let y=-104;y<280;y+=19){
    band(y,1,'#683349');band(y+1,1,'#d58a60');
    for(let j=0;j<12;j++)b(j*41-96+y%17,y+5+(j+y+190)%11,14+j%5,1,'#fcb56535');
  }
  // Leather writing mat, stitched edge, brass clip, pen and a coffee ring.
  b(17,21,222,102,'#582e3c');b(19,19,218,101,'#223043');b(21,21,214,97,'#275257');
  b(25,25,206,89,'#28585b');
  for(let i=0;i<42;i++)for(const y of [23,116])b(25+i*5,y,3,1,'#7ba698');
  for(let i=0;i<17;i++)for(const x of [23,232])b(x,28+i*5,1,3,'#7ba698');
  b(108,20,40,9,ink);b(109,18,38,7,'#cc8750');b(110,19,36,3,'#ffd77c');
  oval(229,105,14,13,'#36283e75');oval(229,105,12,11,'#66454a64');
  oval(227,103,10,9,'#28585b');
  b(224,24,17,8,plum);oval(230,19,15,15,ink);
  oval(227,17,15,15,'#fff0c1');oval(227,17,12,12,'#b75d42');
  oval(227,17-3*bump,11,10,'#692e3d');oval(232,12-2*bump,3,1,'#e49765');
  if(bump>0)b(211,15-7*bump,3,4,'#7c3b3d');
  for(let i=0;i<count;i++) {
    const fall=phase(t,lands[i]-.24,lands[i]);
    if(fall<=0)continue;
    const touch=arc(t,lands[i],lands[i]+.13);
    const x=r(128+(i-(count-1)/2)*(count===4?48:56)-21+(1-fall)*(i%2?34:-34));
    const y=r(39+(i%2)*4-(1-fall*fall)*121-4*touch+(i===3?0:3*bump));
    const accent=['#217976','#365f99','#91517e','#c43d3c'][i];
    b(x+3,y+4,43,57,'#1014277c');b(x,y,43,57,'#c89b73');
    b(x,y-2,42,57,paper);b(x+2,y,38,49,'#fff7da');
    b(x+5,y-4,17,5,i===3?'#ff785f':sun);b(x+34,y-2,8,8,'#eecfa3');
    stroke(x+34,y-2,x+41,y+5,'#b58468');
    numbers[i+1].forEach((row,n)=>{for(let j=0;j<3;j++)
      if(row[j]==='1')b(x+5+3*j,y+8+n*3,3,3,accent);});
    b(x+18,y+9,17,3,accent);b(x+18,y+15,13,1,'#866675');b(x+18,y+18,18,1,'#987486');
    for(let j=0;j<5;j++){
      const n=3+(j*7+i*3)%11;
      b(x+6+6*j,y+39-n,4,n,j%2?'#cfa789':accent);
    }
    b(x+5,y+39,31,1,accent);
    b(x+5,y+44,27,1,'#c18a72');b(x+5,y+47,21,1,'#c18a72');
    if(i===3) {
      b(x+27,y+30,9,3,'#dc4937');b(x+30,y+27,3,9,'#dc4937');
    }
    glint(x+36,y-2,6*touch,sun);
    if(touch>.3)for(const d of [-1,1]) {
      const px=x+21+d*(24+5*touch);
      stroke(px,y+47,px+d*5,y+44,sun,2);b(px,y+51,5,2,paper);
    }
  }
  const py=103-7*bump;
  b(64,py+2,77,5,ink);b(65,py,72,5,'#c77937');b(68,py+1,68,2,sun);
  b(63,py,7,5,'#f2796a');b(70,py,4,5,paper);b(137,py+1,5,3,paper);b(142,py+2,3,1,ink);
  // A committee member releases the last sheet, then withdraws.
  const hand=ease(t,lands.at(-1)-.24,lands.at(-1))*(1-ease(t,lands.at(-1),lands.at(-1)+.15));
  const ax=count===4?186:170,ay=r(-44+hand*88),skin=appearance(s.advisor?.name).skin;
  b(ax-11,ay-108,26,88,navy);b(ax-11,ay-24,26,6,paper);b(ax-8,ay-18,19,16,skin);
  for(let i=0;i<4;i++){b(ax-8+i*5,ay-3,4,9-i%2*2,skin);b(ax-7+i*5,ay+2-i%2*2,2,2,'#ffdbb633');}
  light(75,26,105,'#ffd68532');
}

function door(p,s,t) {
  const {r:b,stroke,slope,oval,band,light,glint,u,h}=p;
  sky(p,t,false);
  tower(p,184,31);
  tree(p,71,94,true);tree(p,199,92,true);
  band(95,465,'#91516b');band(95,19,'#ffb783');
  for(let j=0;j<6;j++){
    band(96+8*j,1,'#ffdeb0');band(99+8*j,4,'#ae6572');
  }
  for(let i=0;i<22;i++)flutter(p,t,50+(i*29%152),23+((i*37+85*t)%95),11,3,i);
  const open=ease(t,.03,.54),dx=r(open*87);
  for(const d of [-1,1]) {
    const x=128+d*dx;
    const start=d===1?x:x-285;
    b(start,u,285,h,'#332743');b(start,4,285,110,'#663852');
    const side=d===1?x+9:x-104;
    for(const y of [4,85]) {
      b(side,y,95,71,ink);b(side+2,y+2,91,67,'#8c4c56');b(side+4,y+4,87,63,'#482946');
    }
    b(x-(d<0?4:0),u,4,h,ink);
    b(x+9*d-2,55,6,26,'#452034');b(x+9*d,56,3,22,'#eca660');
    b(x+(d<0?-24:7),64,17,3,sun);
    b(x+3*d,u,1,h,'#ffd480');
  }
  light(128,70,95,'#fff2a1'+(open>.88?'75':'42'));
  if(open<.8) {
    b(127,0,2,122,'#fff9c7');light(128,64,42,'#ffdb7760');
  }
  if(open>.18){
    const rise=ease(t,.25,.58),toss=arc(t,.53,.98);
    const y=r(100-45*rise-3*arc(t,.48,.72));
    oval(128,104,23,4,'#54284870');
    b(118,y+40,8,7,navy);b(131,y+40,8,7,navy);
    person(p,s.player.name,128,y,t,{coat:'#382c53',look:toss>.2?1:0,hand:t>.5?6+toss*14:0,grin:true});
    for(const d of [-1,1]){
      stroke(128+d*8,y+22,128+d*3,y+33,sun,3);
      b(128+d*3,y+33,3,8,sun);
    }
    const tx=128+38*ease(t,.53,.98),ty=y-5-30*toss;
    b(tx-10,ty+1,20,6,ink);slope(tx,ty-4,2,30,6,navy);slope(tx,ty+1,30,2,5,ink);
    stroke(tx+7,ty+2,tx+15,ty+4,sun);stroke(tx+15,ty+4,tx+16+toss*6,ty+11,sun,2);
    glint(tx-13,ty,5*toss,paper);
  }
  for(let i=0;i<20;i++) {
    const x=15+(i*53+t*106)%221,y=(i*17+t*137)%132;
    flutter(p,t,x,y,12,6,i*11);
  }
}
