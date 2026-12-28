import { animateDog } from './pet-art.js';
// Transparent desk layer, in the same 360 x 240 coordinates as paperStack.
// In particular, neither the mail nor the tap reads an admission decision.
const ink='#16172f', cream='#fff4c9', amber='#ffbf63', mint='#89e7dc';
const spring=[.16,.45,.8,1.08,1.03,1,1,1,1,1,1,.95,.8,.54,.24,0];

function glint({r},x,y,size,color) {
  r(x-size,y,size*2+1,1,color);
  r(x,y-size-1,1,size*2+3,color);
  r(x-1,y-1,3,3,cream);
}

function idle(p,scene,frame) {
  const {r}=p;
  const t=frame%57;
  if(scene==='file') {
    // A window reflected in the lamination, clipped to the photograph.
    if(t>=8 && t<25) {
      for(let j=0;j<14;j++) {
        const x=111+5*(t-8)-j;
        if(x>=112 && x<165) {
          r(x,126+j*4,5,4,'#fffada22');
          r(x+6,126+j*4,1,4,'#fffada47');
        }
      }
    } else if(t>=25 && t<32) r(215,78+5*(t-25),2,5,cream);
    return;
  }
  if(scene==='report') {
    if(t<18) {
      const x=132+t*5;
      r(x,162-Math.floor((x-132)/2),3,3,cream);
    }
    return;
  }
  // The loose corner lifts in the draft and settles back down.
  if(t>14) return;
  const x=scene==='offer'?238:255, y=scene==='offer'?55:98;
  const w=Math.round(9*Math.sin(t*Math.PI/14));
  for(let i=0;i<w;i++) {
    r(x-w+i,y+w-i,w-i+1,2,'#98514e54');
    r(x-w+i,y+w-i-1,w-i+1,1,'#e2ab72');
    r(x-w+i,y+w-i-1,1,1,cream);
  }
}

function photo(p,t,special,color) {
  const {r,box,slope}=p;
  if(!spring[t]) return;
  const y=151+Math.round(11*(spring[t]-1));
  if(special) {
    for(const x of [130,155]) {
      slope(x,y-24,15,2,14,ink);
      slope(x,y-22,11,1,11,amber);
      slope(x,y-18,6,1,6,'#cb6258');
    }
  }
  r(127,y,36,3,ink);
  for(const x of [131,148]) {
    box(x,y,15,11,ink,3);r(x+1,y+1,13,5,'#335374');
    r(x+2,y+2,5,1,color);r(x+3,y+3,2,2,cream);
  }
  if(t>=3 && t<=9) glint(p,160,151,3,cream);
  // The bars are decorative. No encoded name or ID goes on this layer.
  const scan=166+(t<8?t*2:30-t*2);
  r(178,scan-2,70,6,color+'55');r(178,scan,70,1,color);
  r(178,scan-1,2,3,cream);r(246,scan-1,2,3,cream);
}

function print({box,r},x,y,c) {
  box(x-4,y,9,6,c,2);
  for(const [dx,dy] of [[-6,-3],[-3,-6],[1,-6],[4,-3]]) r(x+dx,y+dy,3,3,c);
}

function swat(p,t,seal) {
  const {r,box}=p;
  const reach=[1,8,19,34,42,44,41,33,19,11,15,18,11,5,2,0][t];
  if(t>=4 && t<15) {
    print(p,244,156,'#af524abc');
    if(seal) print(p,178,151,'#943443');
  }
  if(!reach) return;
  const x=281-reach, y=152-Math.round(reach/16);
  box(x+1,y+5,reach+7,11,'#21163552',3);
  box(x+2,151,reach+8,11,ink,3);box(x+3,152,reach+6,8,'#d87543',2);
  r(x+6,152,reach+1,5,'#f4a54d');
  for(let i=0;i<reach-14;i+=10) r(276-i,152,3,4,'#ae4c40');
  box(x,y,15,14,ink,4);box(x+1,y+1,13,11,'#ffe19f',3);
  r(x+10,152,5,7,'#f4a54d');
  r(x+1,y+4,4,1,'#bc734b');r(x+1,y+8,4,1,'#bc734b');
  // A pair of eyes opens independently of where the letter came from.
  if(t>=2 && t<13) for(const dx of [283,295]) {
    r(dx,144,5,4,ink);r(dx+1,144,2,2,cream);
  }
  if(t>=3 && t<8) {
    r(x-10,y+5,6,2,'#9b4844');r(x-7,y,4,2,'#9b4844');r(x-7,y+11,4,2,'#9b4844');
  }
}

// Draw a folded paper dart with horizontal pixel runs. The flight stays
// independent of frame rate and mirrors when the letterhead is tapped.
function dart(p,t,reverse) {
  const sign=reverse?-1:1;
  const path=i=>[(reverse?229:131)+sign*Math.round(11*i+.53*i*i),
    138-Math.round(78*Math.sin(Math.min(i,11)*.143))];
  const [x,y]=path(t);
  for(let i=1;i<=5 && i<=t;i++) {
    const [a,b]=path(t-i);
    p.r(a-sign*37,b+12,6-i,2,'#4e31587a');
    p.r(a-sign*37,b+11,6-i,1,cream);
  }
  const fold=(u,v,w,h,c)=>{
    for(let i=0;i<=h;i++) {
      const a=Math.round(w*i/h);
      const b=Math.round(i<v?u*i/v:u+(w-u)*(i-v)/(h-v));
      p.r(x+Math.min(a*sign,b*sign),y+i,Math.abs(a-b)+1,1,c);
    }
  };
  fold(-44,8,-29,15,'#f1bd76');fold(-44,8,-29,12,cream);
  fold(-29,15,-26,25,'#427484');
  fold(-25,15,-8,25,mint);fold(-25,15,-10,21,'#c7fff2');
  const edge=(a,b,c,d)=>p.line(x+a*sign,y+b,x+c*sign,y+d,ink);
  edge(0,0,-44,8);edge(-44,8,-29,15);edge(-29,15,-26,25);
  edge(-26,25,-20,18);edge(-25,15,-8,25);edge(-8,25,0,0);
}

function magnify(p,t,cat) {
  const {r,box,line,oval,slope}=p;
  if(!spring[t]) return;
  const x=184+Math.round(24*(1-spring[t])),y=151+Math.round(8*(1-spring[t]));
  line(x+13,y+13,x+31,y+31,ink,9);
  line(x+16,y+15,x+32,y+31,'#af5547',6);
  line(x+19,y+15,x+34,y+30,amber,2);
  oval(x+2,y+3,22,22,'#17173366');oval(x,y,22,22,ink);
  oval(x,y,20,20,'#58a7ae');oval(x,y,18,18,'#24365c');
  for(const dx of [-10,0,10]) r(x+dx,y-14,1,29,'#315675');
  line(x-15,y-4,x+7,y-14,amber,2);
  if(cat) {
    for(const dx of [-7,6]) slope(x+dx,y-4,9,1,8,amber);
    box(x-10,y,20,12,amber,3);box(x-6,y+6,12,6,cream);
    for(const dx of [-6,4]) r(x+dx,y+3,2,3,ink);
    r(x-1,y+7,3,2,'#bb5751');
  } else {
    oval(x-2,y+3,10,10,'#fb73543d');r(x-6,y,8,8,'#ff8366');
    p.type(x+6,y-2,'?',cream,2);
  }
  r(x-16,y-9,2,7,'#a8e8ed');r(x-14,y-11,3,3,cream);
}

export function animatePapers(p,s,scene,frame,tap) {
  if(!['file','letter','offer','report'].includes(scene)) return;
  if(s?.flags?.dog) {
    const catchIt=tap && (scene==='letter' || tap.x>267 && tap.y>109 && tap.y<182);
    animateDog(p,306,156,frame,catchIt?tap:null);
    if(catchIt) return;
  }
  if(!tap || tap.age>15) return idle(p,scene,frame);
  const {x,y,count}=tap;
  const t=tap.still?5:tap.age;
  const cat=x>=274 && x<=338 && y>=124 && y<=163;
  if(scene==='file') photo(p,t,cat || (x>=112 && x<172 && y>=126 && y<184),count%2?mint:amber);
  if(scene==='offer') dart(p,t,x>=116 && x<=149 && y>=59 && y<=92);
  if(scene==='report') magnify(p,t,cat || (x>=125 && x<=226 && y>=111 && y<=175));
  if(scene==='letter' || cat) swat(p,t,scene==='letter' && (cat || Math.hypot(x-178,y-151)<24));
}
