// Everything here lives on the transparent 360 px layer. Coordinates match
// the portraits, blackboard and terminal mullions in pixel-campus.js.
import { appearance } from './avatars.js';
import { buddy } from '../engine/buddy.js';
import { activePeers } from '../engine/state.js';

const ink='#14172e', white='#fff4cc', gold='#ffc25b', coral='#fc765a', mint='#7ee1cb';
const lift=a=>Math.sin((a+1)*Math.PI/17);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));

function glint({r},x,y,k=3) {
  r(x-k,y,2*k+1,1,gold); r(x,y-k-1,1,2*k+3,white); r(x-1,y-1,3,3,white);
}

// Close just the pupils. The rims of glasses stay on the base layer.
function blink({r},name,x,y,k,flip=false) {
  const {skin}=appearance(name);
  for(const i of [-1,7]) {
    const u=x+(flip?-i-2:i)*k;
    r(u,y-2*k,k*2,k*3,skin);
    r(u-1,y-1,2*k+2,k,ink);
  }
}

function toast({r,box},x,y,jam) {
  box(x-11,y-8,23,20,ink); box(x-13,y-12,27,12,ink,3);
  box(x-10,y-8,21,19,'#c26934'); box(x-12,y-11,25,11,gold,3);
  box(x-8,y-7,17,15,'#ffda88'); box(x-10,y-9,21,9,white);
  r(x-6,y-3,13,9,white);
  if(jam) {
    r(x-5,y-5,4,2,'#d8524c'); r(x+1,y-5,4,2,'#d8524c');
    for(let i=0;i<5;i++) r(x-5+i,y-3+i,10-2*i,1,'#d8524c');
  } else {
    r(x-4,y-4,9,7,'#eb9035'); r(x-4,y-4,9,5,'#ffcd4c'); r(x-3,y-4,5,1,white);
  }
}

function table(p,s,photo,frame,tap) {
  const a=tap?.age;
  const faces=photo?3:2;
  // Someone always blinks in the photograph. Touch a particular face
  // to choose who it is, or leave it to the shutter.
  const subject=photo && tap && tap.y>73 && tap.y<165 ?
    (tap.x<144?0:tap.x>215?1:2) : (tap?.count||0)%faces;
  for(let i=0;i<faces;i++) {
    if(tap ? !photo || i!==subject || a<4 || a>6 : (frame+19*i)%43!==17) continue;
    const first=buddy(s)?.name || 'Friday · '+s.seed;
    if(i===0) blink(p,first,109,128,2);
    if(i===1) blink(p,activePeers(s).find(w=>w.name!==first)?.name || 'Student · '+s.seed,255,124,2,true);
    if(i===2) blink(p,s.player.name,180,118,2);
  }
  if(!tap) {
    if(frame%37<4) glint(p,208+frame%37,173,2);
    return;
  }
  if(photo) {
    const inset=Math.round(lift(a)*10);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const x=180+i*(116-inset),y=121+j*(59-inset);
      p.r(x-(i>0?16:0),y+1,19,3,'#2117348f'); p.r(x+1,y-(j>0?12:0),3,15,'#2117348f');
      p.r(x-(i>0?16:0),y,18,2,white); p.r(x,y-(j>0?12:0),2,14,white);
    }
    const x=[109,255,180][subject],y=[128,124,118][subject];
    if(a>=3 && a<=10) {
      glint(p,x+29,y-21,4);
      for(const i of [-1,1]) p.r(x+i*13-3,y+5,7,3,'#ec71559c');
    }
    return;
  }
  // A literal toast. The two slices meet, shed crumbs and land back
  // on the plates. Tap below the mugs to order jam for both.
  const up=Math.min(1,lift(a)*1.15), y=180-40*up;
  for(const d of [-1,1]) toast(p,177+d*(13+60*(1-up)),y,tap.y>155 || d===1);
  if(up===1) glint(p,177,y-15,4);
  if(a>=5) for(let i=0;i<6;i++) {
    const t=a-5;
    p.r(177+(i-2.5)*t*2,134-(i%3+3)*t+.8*t*t,2,2,i%2?white:gold);
  }
}

function office(p,s,frame,tap) {
  const {r,light,type}=p;
  if(frame%37===12 && !tap) blink(p,s.advisor?.name,180,124,3);
  let x=265+Math.sin(frame/11)*25,y=90-(x-235)*.58;
  if(tap) {
    const a=tap.age, chart=tap.x>=226 && tap.y<=105;
    const cx=chart?clamp(tap.x,244,296):267,cy=chart?clamp(tap.y,56,85):72;
    // The laser goes around one suspect observation. Each additional
    // tap earns another question mark in the margin.
    for(let i=0;i<=Math.min(a*3+2,24);i++) {
      x=cx+Math.cos(i*Math.PI/12)*13; y=cy+Math.sin(i*Math.PI/12)*9;
      r(x,y,3,2,i%3?white:gold);
    }
    const q=1+(((tap.count||1)-1)%3);
    type(86-8*q,124-5*lift(a),'?'.repeat(q),white,4);
    if(tap.y>166) {
      r(151,192,Math.min(49,6*a+5),2,'#c53946');
      r(151,200,Math.min(34,5*a+2),2,'#c53946');
    }
  }
  light(x,y,8,'#ff5a47ba'); r(x-2,y-2,5,5,'#f75045'); r(x-1,y-1,3,3,white);
}

// Keep both the baggage train and the *other* flight behind the glass.
// Neither the parked jet nor the paperwork moves, whatever the decision.
const panes=[[0,58],[66,213],[221,312],[320,360]];
function terminal(p,s,frame,tap) {
  function apron(x,y,w,h,c) {
    x=Math.round(x);
    for(const [lo,hi] of panes) {
      const start=Math.max(lo,x),end=Math.min(hi,x+w);
      if(end>start) p.r(start,y,end-start,h,c);
    }
  }
  const cab=(frame*2+s.seed%360)%442-14;
  for(let i=0;i<3;i++) {
    const x=cab-i*18;
    apron(x,137,18,2,ink); apron(x+1,133,14,5,i?'#c87646':gold);
    apron(x+2,130,8,4,i?mint:ink); apron(x+3,131,6,2,i?'#5ea1aa':'#90ccdd');
    for(const dx of [2,10]) apron(x+dx,138,4,3,ink);
  }
  if(!tap) return;
  const a=tap.age;
  for(let i=0;i<20;i++) if(Math.abs(i-1.6*a)<5) apron(129+i*6,99,3,2,gold);
  if(tap.y>=135 && tap.x>=226) {
    // The zipper has a little orange cat for a traveling companion.
    const x=263+Math.sin(a*.73)*8*lift(a), y=143+13*lift(a);
    p.line(266,125,x,y-9,ink,2); p.line(266,125,x,y-9,gold);
    for(const i of [-1,1]) {
      p.slope(x+i*7,y-14,10,2,10,ink); p.slope(x+i*7,y-12,7,1,7,coral);
    }
    p.box(x-13,y-8,27,19,ink,4); p.box(x-11,y-7,23,16,gold,3);
    p.r(x-6,y-2,3,4,ink); p.r(x+4,y-2,3,4,ink);
    p.box(x-5,y+2,11,6,white,2); p.r(x-1,y+2,3,2,ink);
    glint(p,x+14,y-10,3);
    return;
  }
  const x=77+16*a,y=84-a-Math.max(0,a-9)*3;
  apron(x-39,y+1,17,1,'#ffeabd8c'); apron(x-16,y,33,5,ink);
  apron(x-15,y,32,3,white); apron(x+14,y+1,5,2,white);
  for(let i=0;i<6;i++) {
    apron(x-11-i,y-i,4,1,mint);
    apron(x-2-i,y+2+i,7-i,1,i<3?gold:ink);
    apron(x-1-i,y-i,6-i,1,white);
    apron(x-6+i*3,y+1,1,1,ink);
  }
}

function rain(p,frame,tap) {
  for(let i=0;i<11;i++) {
    const t=(frame*4+i*31)%123;
    p.r(69+(i*19+Math.floor(t/5))%221,65+t,1,6,'#d7f0ff9a');
  }
  for(let i=0;i<4;i++) {
    const t=(frame+i*3)%11;
    if(t<6) {
      const x=126+i*29,y=185+i%2*13;
      p.r(x-t*2,y,4*t+2,1,'#eed0ac93'); p.r(x-t,y+2,2*t+1,1,'#e1dded8c');
    }
  }
  if(!tap) return;
  const x=clamp(tap.x,90,270),y=175-17*lift(tap.age),w=Math.round(32*Math.min(1,1.35*lift(tap.age)));
  p.oval(x,192,w,3,'#151430ad');
  p.r(x-1,y-14,3,44,ink); p.r(x,y+5,1,24,white);
  p.r(x-7,y+28,7,3,ink); p.r(x-9,y+24,3,6,ink);
  for(let i=14;i>=0;i--) {
    const dx=Math.round(w*Math.sqrt(1-(i/15)**2));
    p.r(x-dx-1,y+4-i,2*dx+3,2,ink);
    p.r(x-dx,y+4-i,2*dx+1,1,coral);
    p.r(x-(dx>>1),y+4-i,dx+1,1,gold);
  }
  for(const d of [-1,1]) {
    const t=tap.age%8;
    p.r(x+d*(w+2+t),y+5+t*t/2,2,4,'#bfeaff');
  }
}

function courtyard(p,s,scene,frame,tap) {
  const portrait=scene==='grad' || scene==='future';
  if(portrait && !tap && frame%43===14) blink(p,s.player.name,179,156,3);
  if(scene==='rain') return rain(p,frame,tap);
  for(let i=0;i<6;i++) {
    const t=(frame+i*13)%57;
    const x=(i%2?247:121)+Math.sin(t/9+i)*13;
    p.r(x,152-t,2,2,t<10 || t>48?'#ffd18d47':'#ffdf95ca');
  }
  if(!tap) return;
  const a=tap.age;
  if(Math.abs(tap.x-220)<33 && tap.y<92) {
    // The clock rings. The deadline, unfortunately, stays exactly where it is.
    for(let i=0;i<2;i++) for(const d of [-1,1]) {
      const radius=19+(a+6*i)%12;
      for(let j=-5;j<=5;j++) p.r(220+d*radius*Math.cos(j/7),64+radius*Math.sin(j/7),2,3,white);
    }
  }
  if(scene==='grad') {
    for(const d of [-1,1]) {
      const x=179+d*(111-34*lift(a)),y=192-(d>0?118:101)*lift(a);
      p.box(x-10,y,21,10,ink); p.slope(x,y-8,37,2,7,ink); p.slope(x,y-1,2,37,7,ink);
      p.line(x-15,y-2,x,y-7,'#897aa4'); p.line(x+10,y,x+13+d*4,y+12,gold);
      p.r(x+11+d*4,y+11,5,5,gold);
      glint(p,x-19,y-9,3);
    }
    return;
  }
  // Disturb the sparrows near the lamps. Stagger the wing beats and
  // leave a corridor in the middle when the student is in the portrait.
  for(let i=0;i<6;i++) {
    const d=i%2?1:-1,t=Math.max(0,a-(i%3));
    const x=(portrait?180:clamp(tap.x,119,241))+d*((portrait?57:10)+2*t+Math.floor(i/2)*25);
    const y=166-(10+i%3)*t-Math.floor(i/2)*7,wing=[-5,-2,3,1][(frame+i)%4];
    p.r(x-2,y-2,5,5,ink);
    for(const side of [-1,1]) {
      p.line(x,y,x+side*7,y+wing,ink,3);
      p.line(x,y-1,x+side*7,y+wing-1,white);
    }
    p.r(x-1,y+1,3,2,gold);
  }
}

export function animateCampus(p,s,scene,frame,tap) {
  if(scene==='lunch' || scene==='photo') return table(p,s,scene==='photo',frame,tap);
  if(scene==='office') return office(p,s,frame,tap);
  if(scene==='travel') return terminal(p,s,frame,tap);
  if(!['home','lab','chat','file','letter','offer','report','exam','hall','elsewhere','photoExit'].includes(scene))
    courtyard(p,s,scene,frame,tap);
}
