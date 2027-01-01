// The off-campus reel. Poses are sampled from the scene clock. Nothing
// here retains a frame, reads wall time or advances the player's RNG.
import { vista,falling,roadsideTree } from './town-art.js';
import { miniTote } from './grocery-art.js';
import { neighborhoodStore,storeById,storefront } from '../data/grocers.js';
import { appearance } from './avatars.js';
import { tableGuest } from '../data/story.js';
import { friendPage } from '../data/household.js';
import { dog, animateDog } from './pet-art.js';

const ink='#14152e',dark='#24213f',berry='#703449',cream='#ffedc2',gold='#ffbc63',
  apricot='#ff9372',mint='#84e1ce',rim='#b8e4ed',white='#fff7d9',denim='#3d547b';
const {sin,cos,round,PI}=Math;
const tau=2*PI;
const mod=(n,k)=>((n%k)+k)%k;
const mix=(from,to,t)=>round(from+(to-from)*t);
function ease(t,start,end) {
  const x=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return x*x*(3-2*x);
}
const gesture=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);

function at(p,x,y,facing,draw) {
  const {ctx}=p;
  ctx.save();
  ctx.translate(round(x),round(y));
  if(facing===-1) ctx.scale(-1,1);
  draw();
  ctx.restore();
}

function crop(p,x,y,w,h,draw) {
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.rect(x,y,w,h);
  p.ctx.clip();
  draw();
  p.ctx.restore();
}

// Heads face right in local coordinates. Preserve the ID card's six
// haircuts, glasses and beard, even when the actor changes clothes.
function face(p,who,{t,stress,tired,sleep,smile,talk,swim,look=1,down=0}) {
  const {box,r,oval,line}=p;
  const {skin,hair,h}=who;
  const cut=(h>>>9)%6,glasses=(h>>>12)%3===0 && !sleep && !swim;
  const blink=sleep || mod(t+h%13,3.8)<.16 || stress && mod(t,3.8)<.13;
  if(cut===1 || cut===2) {
    box(-23,-14,24,46,ink,5); box(-21,-13,20,43,hair,4);
    r(-19,-8,3,33,'#f8af8d3b');
    if(cut===2) {
      oval(-20,-20,11,11,ink); oval(-20,-20,9,9,hair);
      r(-25,-27,9,2,'#ffc9868a');r(-20,-12,7,3,apricot);
    }
  }
  box(-20,-21,42,41,ink,7);box(-16,-11,36,33,ink,6);
  box(-18,-19,38,37,skin,6);box(-14,-10,32,30,skin,5);
  r(-17,-10,7,22,'#6626494d'); r(-10,12,4,5,'#69334c4d');
  r(17,-9,2,18,'#ffecb96b');
  if(cut===4) {
    box(-18,-24,36,21,ink,7);box(-16,-22,32,19,skin,6);
    r(-15,-12,30,10,skin);r(-12,-19,6,2,'#ffdeb493');
    box(-20,-9,7,15,hair);
  } else {
    box(-23,-24,44,19,ink,5);box(-19,-27,32,10,ink,4);
    box(-21,-22,40,16,hair,4);box(-17,-25,28,8,hair,3);
    r(-21,-16,11,20,hair);r(-15,-10,8,7,hair);
    r(1,-12,6,8,hair); r(14,-12,5,7,hair);
    if(cut===3) for(let i=0;i<5;i++) {
      const px=i*9-19,py=-18-[0,4,6,3,-1][i];
      oval(px,py,7,7,ink);oval(px,py,6,6,hair);
      r(px-3,py-5,6,1,'#ffcc9688');
    }
    if(cut===5) {box(-12,-20,13,16,hair);r(-11,-9,4,13,hair);r(1,-9,3,6,hair);}
    r(-17,-20,10,2,'#ffcca47a');r(-14,-17,4,1,'#fff0c06b');r(-5,-22,8,2,'#ffcca469');
    r(-20,-15,2,9,'#ffcca44c');r(18,-16,2,7,'#c7e9f977');
  }
  box(-21,0,10,12,ink,3);box(-19,1,9,9,skin,2);r(-17,4,3,4,'#74304068');
  if((h>>>16)%5===0) r(-17,10,3,3,gold);
  if((h>>>14)%4===0 && cut!==4) {
    r(-10,10,4,6,hair);r(-7,15,20,4,hair);r(13,13,4,4,hair);
    r(0,13,12,3,skin);
  }
  const eyeY=2+down;
  for(const x of [-3,12]) {
    const bend=(x<0?1:-1)*(stress?2:tired?-1:0);
    line(x-4,eyeY-4-bend,x+2,eyeY-4+bend,ink,2);
    r(x-5,eyeY+6,8,2,tired?'#47275173':'#e259536b');
    if(glasses) {
      box(x-6,eyeY-2,13,10,ink);r(x-4,eyeY-1,10,7,skin);
      r(x-4,eyeY-1,10,7,'#b3eaf954');r(x-4,eyeY-1,3,1,white);
      r(-14,eyeY,6,2,ink);r(4,eyeY+1,3,2,ink);
    }
    if(blink || smile && !talk) {
      r(x-3,eyeY+2,7,2,ink);
      const side=smile && !sleep?3:1;
      r(x-4,eyeY+side,2,2,ink);r(x+3,eyeY+side,2,2,ink);
    } else {
      r(x-3,eyeY+(tired?1:0),7,tired?2:4,'#fff6d8bc');
      r(x-1+look,eyeY+(tired?1:0),3,tired?3:5,ink);
      if(tired) r(x-4,eyeY,8,2,ink);
      else r(x+look,eyeY,1,1,white);
    }
  }
  r(6,eyeY+6,3,2,'#883d4c55');
  if(talk) {
    box(1,11,10,6,berry,1);r(2,11,8,2,cream);r(4,15,5,2,'#f97e78');
  } else if(sleep) box(4,12,4,3,berry,1);
  else {
    r(3,13,7,2,berry);
    if(smile) {r(1,11,3,2,berry);r(9,11,3,2,berry);}
    if(stress) {r(1,14,2,2,berry);r(10,14,2,2,berry);}
  }
}

function torso(p,who,apron=false) {
  const {box,r,line}=p;
  box(-25,20,50,45,ink,8);box(-23,22,46,40,who.shirt,7);
  r(-22,29,6,25,'#ffc58146');r(14,32,8,28,'#171c414d');
  box(-8,14,18,14,ink);box(-6,15,14,11,who.skin);r(-6,15,14,8,'#51234156');
  line(-9,23,1,34,cream,2);line(10,23,2,34,cream,2);
  r(-7,28,2,14,'#efe6cb99');r(10,28,2,10,'#efe6cb88');
  if(apron) {
    line(-12,23,-8,42,'#e4ad55',3); line(13,23,11,42,'#e4ad55',3);
    box(-13,36,30,27,ink);box(-11,37,26,24,gold);r(-8,44,15,8,cream);
    r(-7,45,4,5,berry);r(-1,46,7,1,denim);r(-1,48,5,1,denim);
  }
}

function hand(p,who,x,y,open=false) {
  const {r,box}=p;
  box(x-6,y-5,13,12,ink,3);box(x-4,y-4,10,9,who.skin,2);
  r(x-3,y-3,3,1,'#ffeaba98');r(x+1,y+1,4,1,'#7c3d4d7a');
  if(open) {
    for(let i=0;i<3;i++) {
      const dx=x-4+i*4,dy=y-10-(i===1?2:0);
      r(dx-1,dy-1,5,7,ink);r(dx,dy,3,8,who.skin);
    }
    box(x+5,y-6,5,8,ink,1);r(x+5,y-5,3,6,who.skin);
  } else {box(x-5,y-6,8,5,ink,1);r(x-4,y-5,6,4,who.skin);}
}

function limb(p,from,bend,end,color,width) {
  for(const [w,c] of [[width+4,ink],[width,color]]) {
    const h=w>>1;
    for(const [a,b] of [[from,bend],[bend,end]]) {
      p.line(a[0]-h,a[1]-h,b[0]-h,b[1]-h,c,w);
    }
  }
  p.line(bend[0]-3,bend[1]-3,end[0]-3,end[1]-3,'#ffdec934',2);
}
function arm(p,who,shoulder,elbow,wrist,wave=false) {
  limb(p,shoulder,elbow,wrist,who.shirt,12);
  const x=mix(elbow[0],wrist[0],.78),y=mix(elbow[1],wrist[1],.78);
  p.box(x-5,y-5,11,11,'#1b243e50');
  hand(p,who,...wrist,wave);
}

// A foot sweeps backwards in contact with the ground, then lifts at
// the heel and recovers. At zero speed the same knees absorb a squat.
function legs(p,phase,amount,hips,dip=0) {
  const {r,box}=p;
  for(const side of [-1,1]) {
    const swing=side*cos(phase)*amount;
    const rise=round(Math.max(0,-side*sin(phase))*amount*14);
    const heel=round(8*side+24*swing);
    const knee=round(heel*.42+8+rise*.6+dip*.7);
    limb(p,[side*9,hips],[knee,mix(hips,-8,.51)-round(rise*.4)],[heel,-6-rise],side<0?'#344164':denim,12);
    box(heel-8,-10-rise,24,11,ink,3);box(heel-6,-9-rise,20,7,side<0?'#d17566':apricot);
    r(heel-6,-4-rise,21,2,cream);r(heel+2,-8-rise,5,1,white);
  }
}

// Behind the windows and across the quad. Most of the light comes
// through the glass. Moving objects never advance the paint stream.
const leaves={
  spring:['#665172','#bc6c91','#ef9d9c','#ffcab0'],
  summer:['#21455a','#2e7168','#5a9a65','#b2ca75'],
  fall:['#672e50','#b24b44','#e87948','#ffc264'],
  winter:['#434572','#637aaa','#9bb9da','#edf4ec'],
};
function skyline(p,m,w,h,pan=0) {
  if(m.weather) {
    const view=m.night && !m.weather.dark?{...m.weather,light:'night',dark:true,rain:false}:m.weather;
    return vista(p,view,m.t,w,h,pan);
  }
  const {r,box,oval,light,line}=p;
  const {night,rain,t}=m;
  const colors=rain?['#27304f','#626f93','#ae95ad','#ffc49d']:
    night?['#101836','#283671','#654f8c','#db7c89']:
    m.season==='summer'?['#4089c3','#87cbe0','#ffdeba']:
    ['#554d9e','#b774ab','#f09d88','#ffdb95'];
  r(0,0,w,h,p.grad(0,h,colors));
  if(night) for(let i=0;i<42;i++) {
    const x=(i*67)%w,y=i*i*59%Math.round(h*.68);
    r(x,y,1+(i%7===1),1,sin(i+t*2)>.4?white:'#ffefdc78');
  }
  const moon=round(w*(m.kind==='walk'?.72:.42)),height=round(h*(.23+m.progress*.13));
  if(!rain) {
    oval(moon,height,13,13,night?'#ffe9bd':'#fff4c9');
    if(night && m.variant%2) oval(moon+5,height-4,10,10,'#343c77');
  }
  light(moon,height,36,rain?'#fff5cd32':'#ffb28450');
  for(let i=0;i<6;i++) {
    const x=round(mod(i*93+t*(2+i%3)-pan*.15,w+120))-70;
    const y=round(h*(.16+.1*(i%4)));
    const c=night?'#a996c235':'#ffe6c16b';
    r(x,y,47,3,c);r(x+8,y-3,28,3,c);r(x+12,y-5,11,2,c);r(x+37,y+5,21,1,c);
  }
  for(let i=0;i<2;i++) {
    const offset=round(pan*(i?.19:.09));
    for(let b=Math.floor(offset/36)-1;b<=Math.floor((offset+w)/36)+1;b++) {
      const x=36*b-offset,y=round(h*(.49+.18*i))-mod(31*b,19);
      const shade=i?(night?'#222747':'#795673'):(night?'#393968':'#a66d83');
      r(x,y,35,h-y,shade);r(x+9,y-5,13,5,shade);
      r(x,y,35,2,i?'#f8957544':'#ffc08866');
      for(let j=0;j<3;j++) for(let k=0;k<4;k++) {
        const lit=mod(k*7+j*3+b*5,13)<(night?5:3);
        r(x+4+k*7,y+6+j*11,4,6,lit?gold:'#201e443d');
      }
    }
  }
  if(!night && !rain) for(let i=0;i<3;i++) {
    const x=round((t*18+i*11)%430)-10,y=round(h*.22+sin(t*.7+i)*4+i*3);
    const flap=round(sin(t*9+i)*2);
    line(x-4,y-flap,x,y+1,dark);line(x,y+1,x+4,y-flap,dark);
  }
}

function weather(p,m,w,h) {
  if(m.weather) return falling(p,m.weather,m.t,w,h);
  const {t,rain,season}=m;
  if(!rain && season==='summer') return;
  const snow=season==='winter';
  for(let i=0;i<(rain?54:snow?33:10);i++) {
    const x=round(mod(i*79+sin(t*1.9+i)*4+t*(rain?-26:-9),w)),
      y=round(mod(i*83+t*(rain?109:16+i%13),h));
    if(rain) p.line(x,y,x-2,y+7,'#c7e9f875');
    else if(snow) p.r(x,y,i%2+1,2,'#f9ffffc8');
    else p.line(x,y,x+2,y+round(sin(i+4*t)*2),season==='spring'?'#ffdabd':gold);
  }
}

function windowView(p,m,x,y,w,h) {
  const {r,box,light}=p;
  box(x-7,y-7,w+14,h+14,ink,3);
  crop(p,x,y,w,h,()=>at(p,x,y,1,()=>{
    skyline(p,m,w,h);
    weather(p,m,w,h);
  }));
  for(let i=1;i<=2;i++) {
    const a=round(x+w*i/3);
    r(a-1,y,6,h,ink);r(a-1,y,1,h,'#815674');r(a+4,y,1,h,'#bf8083');
  }
  r(x,y+round(h*.42),w,4,ink);r(x,y+round(h*.42)+4,w,1,'#ffb483af');
  r(x-12,y+h+3,w+24,7,ink); r(x-11,y+h+3,w+22,3,'#8e5861');
  light(x+w*.3,y+h*.46,w*.44,m.night?'#7786f129':'#ffb87845');
}

function plants(p,x,y,small=false) {
  const {box,r,line}=p;
  for(let i=-2;i<=2;i++) {
    const dx=x+(small?7:11)*i,dy=y-(small?39:62)+Math.abs(i)*10+(i===1?9:0);
    line(x,y,dx,dy,'#375451',2);
    box(dx-6,dy-9,15,19,'#192e42',4);box(dx-5,dy-8,13,16,i<0?'#37736c':'#459785',4);
    r(dx-3,dy-7,6,3,'#8fc784');r(dx,dy-3,2,10,'#91cc9566');
  }
  box(x-14,y-11,29,25,ink,3);box(x-12,y-9,25,21,'#b55850');
  r(x-14,y-11,30,5,'#e78a61');r(x-9,y-5,4,14,'#dc7954');
}

function lamp(p,x,y,wide=44) {
  const {r,slope,oval,light}=p;
  r(x-1,0,3,y,ink);r(x-6,y-16,13,13,dark);
  light(x,y+16,69,'#ff916747');
  slope(x,y-10,wide,14,17,ink);slope(x-2,y-9,wide-10,10,14,'#28495a');
  slope(x-6,y-9,10,4,14,'#55807b');
  r(x-wide/2,y+6,wide,4,ink);r(x-wide/2+3,y+8,wide-6,2,gold);
  oval(x,y+11,8,4,white);light(x,y+14,22,'#ffbc5f83');
}

function table(p,y) {
  const {r}=p;
  r(0,y,360,240-y,p.grad(y,240-y,['#915459','#c27b5e','#915153']));
  r(0,y,360,4,'#fac07c');
  for(let i=1;i<5;i++) {
    r(0,y+i*18,360,2,'#542c4899');
    r(0,y+i*18+2,360,1,'#f8a67e99');
  }
  for(let i=0;i<20;i++) r(i*53%359,y+7+i*19%74,8+i%6*5,1,'#ffc1776c');
  r(0,221,360,19,'#452942');r(0,221,360,3,ink);r(0,224,360,2,'#d6815e');
}

function heart(p,x,y,c) {
  p.box(x-7,y-6,8,8,c,2);p.box(x,y-6,8,8,c,2);
  for(let j=0;j<7;j++) p.r(x-6+j,y+j,13-j*2,1,c);
  p.r(x-4,y-5,3,2,'#ffecceaf');
}

function steam(p,x,y,t) {
  for(let i=0;i<3;i++) {
    const k=mod(t*10+i*7,20),dx=round(sin(t*2+i)*3);
    p.line(x+dx+i*5,y-k,x+dx+i*5+2,y-k-4,k<13?'#fff5cd9e':'#ffedcd56',2);
  }
}

function mug(p,x,y,c,t) {
  const {box,r}=p;
  box(x-18,y-6,11,13,ink);box(x-17,y-5,9,10,c);r(x-15,y-3,5,6,dark);
  box(x-11,y-10,23,22,ink,3);box(x-9,y-8,19,18,c,2);
  r(x-9,y-8,19,2,white);r(x-8,y-6,3,11,'#ffefc781');r(x+6,y-5,4,13,'#6a31475c');
  r(x-4,y-2,3,4,berry);r(x+1,y-2,3,4,berry);r(x-3,y+1,6,2,berry);r(x-1,y+3,2,1,berry);
  steam(p,x-6,y-10,t);
}

function noodles(p,x,y,t) {
  const {oval,r}=p;
  oval(x,y+21,36,6,'#41233d70');
  for(let i=0;i<20;i++) {
    const w=30-Math.floor(i*i*.04);
    r(x-w,y+i,w*2,1,ink);r(x-w+2,y+i,w*2-4,1,i%12===6?'#ffd997':'#c64949');
    r(x+w-9,y+i,7,1,'#6e2b4d80');
  }
  r(x-17,y+18,34,4,ink);r(x-15,y+18,30,2,cream);
  oval(x,y,31,9,ink);oval(x,y,29,7,cream);oval(x,y+1,26,5,'#da7346');
  for(let i=-3;i<=3;i++) {
    oval(x+i*6,y+1,4,2,gold);r(x+i*6,y-i%2,3,2,i%2?mint:'#5e8751');
  }
  oval(x+12,y-2,8,4,white);oval(x+12,y-3,4,3,'#ffb631');
  steam(p,x+2,y-8,t);
}

function boardGame(p,m,diners,beat) {
  const {box,r,oval}=p;
  const roll=gesture(beat,.12,.62,.97,1.56),move=gesture(beat,1.75,2.4,3.54,4.35);
  const step=ease(beat,2.42,3.53),h=round(sin(step*PI)*18);
  box(113,169,134,41,ink,3);r(116,172,128,35,'#ebc692');
  for(let i=0;i<8;i++)for(let j=0;j<3;j++) {
    r(119+i*15,175+10*j,14,9,['#578987','#336179','#ab6356','#bf8955'][(i*3+j)%4]);
  }
  for(const [who,x,d] of diners) at(p,x,98,d,()=>{
    const active=d===1?roll:move;
    arm(p,who,[16,30],[36,49],[42,65]);
    arm(p,who,[-17,30],[mix(-32,7,active),mix(56,69,active)],
      [mix(-12,d===1?40:32+round(28*step),active),mix(71,d===1?48:78-h,active)]);
  });
  for(const [x,y,c] of [[145,188,apricot],[194,199,mint],[mix(215,187,step),186-h,gold]]) {
    oval(x,y,7,3,ink);oval(x,y-1,5,2,c);
    box(x-3,y-10,7,9,ink);r(x-2,y-8,5,6,c);oval(x,y-10,4,4,c);r(x-2,y-12,3,2,white);
  }
  const die=ease(beat,.6,1.4),x=mix(156,178,die),y=mix(143,173,die)-round(12*sin(PI*die));
  if(beat>.6) {
    box(x-8,y-8,16,16,ink);box(x-6,y-6,12,12,cream);
    for(let i=0;i<3;i++)r(x-4+i*3,y-4+i*3,2,2,berry);
  }
}

function meal(p,m) {
  const {r,box,oval,line,light,type}=p;
  const {t,variant,actor,friend}=m;
  const solo=m.id==='bowl',dinner=m.id==='dinner'||m.id==='date',games=m.id==='games';
  const moon=m.id==='moon';
  const coffee=moon || m.id==='coffee' || (!m.id && variant%2===1 && variant%6!==5);
  r(0,0,360,240,p.grad(0,168,['#392747','#9c5051']));
  windowView(p,moon?{...m,night:true,rain:false,variant:0}:m,57,-11,247,118);
  for(const x of [0,311]) {
    r(x,0,50,148,'#40213b');
    for(let i=0;i<5;i++) r(x+i*10,0,8,148,'#86454a');
    box(x+4,53,42,45,ink);r(x+6,55,38,41,'#243348');
    type(x+10,60,moon?'TEA':coffee?'BEANS':'MENU',cream);
    for(let i=0;i<3;i++) {
      r(x+10,71+i*8,13+i*3,2,'#98baa6');
      type(x+33,69+i*8,String(4+i),gold);
    }
  }
  box(-4,120,368,60,ink,9);box(-2,123,364,55,'#8e3845',8);
  for(let x=5;x<360;x+=36) {
    r(x,125,2,36,'#531f3e');r(x+2,126,2,34,'#c45b50');r(x+4,126,28,2,'#f4946e');
  }
  lamp(p,53,26);lamp(p,308,32);
  box(145,32,70,23,ink,4);box(147,34,66,19,'#432842',3);
  const neon=moon?'TEA':coffee?'NO WIFI':dinner?'TABLE 2':games?'GAME ON':'OPEN';
  type(180-neon.length*4,39,neon,coffee?mint:apricot,2);
  light(180,46,34,coffee?'#74ffe430':'#ff766433');

  // The coffee cups meet midway between the diners. With noodles the
  // chopsticks begin in the broth and finish at the student's mouth.
  const beat=games?t:mod(t,5.6),clink=coffee?gesture(t,.12,1.25,1.56,2.14):0;
  const bite=coffee?gesture(beat,1.55,2.32,3.12,3.97):gesture(beat,.57,1.74,2.24,3.18);
  const sip=coffee?bite:gesture(beat,2.45,3.47,4.14,4.88);
  const laugh=gesture(beat,4.05,4.52,4.88,5.45);
  const diners=solo?[[actor,159,1,bite]]:[[actor,113,1,bite],[friend,247,-1,dinner?gesture(beat,1.65,2.82,3.32,4.26):sip]];
  for(const [who,x,d,k] of diners) at(p,x,98,d,()=>{
    const lean=round(4*k+6*clink),bob=round(4*k+3*clink+sin(t*3+d)-2*laugh);
    torso(p,who);
    at(p,lean,bob,1,()=>face(p,who,{...m,stress:who===actor && m.stress && beat<1,
      tired:who===actor && m.tired,smile:laugh>.5 || clink>.5,
      talk:(!coffee && (d===1 || dinner) && k>.89) || (laugh>.4 && sin(t*14+d)>0),down:round(k)}));
  });
  table(p,154);
  if(games) return boardGame(p,m,diners,beat);
  for(const [who,x,d,k] of diners) at(p,x,98,d,()=>{
    arm(p,who,[16,30],[36,49],[42,65]);
    if((d===1 || dinner) && !coffee) {
      noodles(p,20,73,t);
      const tx=mix(13,11,k),ty=mix(72,19,k);
      const wx=mix(-13,-16,k),wy=mix(56,15,k);
      arm(p,who,[-17,30],[mix(-32,-37,k),mix(56,34,k)],[wx,wy]);
      const gulp=d===1?beat:beat-1.08;
      if(gulp<2.1) {
        const length=mix(70,ty,ease(gulp,1.63,2.08));
        for(let i=0;i<3;i++) {
          const cx=tx+i*3+round(sin(t*6+i)*2);
          line(tx+i,ty,cx,mix(ty,length,.65),gold);
          line(cx,mix(ty,length,.65),tx+4+i*3,length,cream);
        }
      }
      for(const dy of [-3,2]) {
        line(wx-9,wy+dy-5,tx,ty+dy*.5,ink,2);line(wx-9,wy+dy-5,tx,ty+dy*.5,'#ecc480');
      }
      hand(p,who,wx,wy);
    } else {
      const cupX=round(15+40*clink+7*k),cupY=round(67-30*clink-43*k);
      oval(15,77,20,4,'#54243c60');
      arm(p,who,[-16,33],[round(-23+clink*29),round(62-k*18-clink*11)],[cupX-13,cupY]);
      mug(p,cupX,cupY,d<0?'#62c5bc':'#f27556',t);
      hand(p,who,cupX-13,cupY+2);
    }
  });
  if(clink>.92) for(const offset of [-1,0,1]) {
    line(180+offset*4,118,180+offset*9,108+Math.abs(offset)*4,white,2);
  }
  if(laugh>.42 && !solo) {
    const y=round(65-laugh*8);
    box(205,y,33,17,ink,3);box(207,y+2,29,13,cream);
    if(dinner||moon)heart(p,221,y+8,'#e75661');
    else type(211,y+6,coffee?'Z Z Z':'R2?!',berry);
    r(229,y+14,4,6,cream);
  }
  // Condiments, a shared pastry and the increasingly long receipt.
  if(solo) {books(p,74,191,3);mug(p,227,175,mint,t);}
  else {
    oval(181,196,24,7,ink);oval(181,195,23,6,cream);
    if(moon) {
      oval(181,189,17,7,'#994425');oval(181,185,17,7,gold);
      for(let d=-1;d<=1;d++)line(171,185,191,185+6*d,'#ae5832');
      line(181,178,181,191,'#ae5832');
    } else for(let i=0;i<3;i++) {
      oval(171+10*i,192-(i===1?4:0),7,5,'#9b4a32');
      oval(171+10*i,190-(i===1?4:0),7,4,gold);
      r(169+10*i,188-(i===1?4:0),4,2,cream);
    }
  }
  for(const x of [38,58]) {
    box(x-6,151,15,34,ink,3);box(x-4,154,11,29,x===38?'#d35546':'#e7aa56');
    r(x-2,145,7,10,ink);r(x-4,163,11,12,cream);r(x-1,165,5,4,berry);
  }
  r(270,179,34,24+round(10*m.progress),cream);
  for(let i=0;i<4;i++)r(274,184+4*i,15+i%3*3,1,'#7f5a64');
  type(290,199,m.price!=null?String(m.price):'...',berry);
  plants(p,343,186,true);
  light(102,136,85,'#ffb15e1e');
}

function fruit(p,x,y,c) {
  p.oval(x,y,9,8,ink);p.oval(x,y,8,7,c);
  p.r(x-5,y-4,4,2,cream);p.r(x-1,y-10,2,6,'#824456');
  p.oval(x+3,y-9,4,2,'#90cb69');
}

function paperBag(p,x,y) {
  const {box,r,line}=p;
  box(x-26,y-47,52,48,ink,2);r(x-24,y-45,48,43,'#a26548');
  box(x-20,y-66,16,40,ink,5);box(x-18,y-64,12,39,gold,4);
  for(let i=0;i<3;i++)line(x-17,y-54+i*7,x-11,y-57+i*7,cream,2);
  for(let i=0;i<4;i++)p.oval(x+10+round(cos(i*2)*9),y-46-i*4,7,9,i%2?'#7fb65f':'#a7d86d');
  fruit(p,x,y-42,'#e35240');
  r(x-24,y-39,48,37,'#dca465');r(x+15,y-39,9,37,'#bb754f');r(x-24,y-42,48,6,'#ffe19b');
  heart(p,x-3,y-20,berry);
}

const kitchenSigns={hometown:'HOME',reunion:'NEW YEAR',iftar:'IFTAR',potluck:'POTLUCK',shabbat:'SHABBAT'};
function sharedTable(p,m) {
  const {actor,friend,t}=m;
  const {box,r,oval,line}=p;
  if(m.id==='shabbat') {
    for(let i=0;i<2;i++) {
      const x=73+i*20,y=round(129+2*sin(8*t+i));
      r(x,133,7,48,cream);r(x-4,178,15,4,gold);
      oval(x+3,y,4,6,gold);oval(x+3,y+1,2,4,white);p.light(x+4,y,25,'#ffc75979');
    }
    const write=gesture(t,.2,1.05,3.8,4.7);
    const x=round(151+26*ease(t,1,3.75)),y=round(167+2*sin(18*t));
    box(141,162,52,21,ink);r(143,164,48,17,cream);
    for(let i=0;i<8;i++)if(i<8*ease(t,1,3.75))r(150+i*3,167+i%2,2,4,denim);
    arm(p,actor,[109,132],[112,161],[x-11,y-13]);
    line(x-19,y-22,x,y,ink,3);line(x-18,y-21,x,y,gold);
    arm(p,friend,[250,132],[261,167],[228,170]);
    r(197,165,36,19,cream);r(202,172,26,2,berry);
    if(write>.9)heart(p,211,149,'#eb6667');
    return;
  }
  const phase=t*5;
  const spoon=round(181+sin(phase)*22),dip=round(152+cos(phase)*5);
  const salt=gesture(t,.5,1.7,2.77,3.75);
  const saltX=mix(233,202,salt),saltY=mix(155,113,salt)+round(3*sin(16*t)*salt);
  arm(p,friend,[250,132],[249,155],[saltX,saltY]);
  box(saltX-10,saltY-6,13,22,ink);r(saltX-8,saltY-4,9,16,cream);r(saltX-8,saltY+8,9,5,berry);
  if(salt>.8)for(let i=0;i<4;i++)r(saltX-4+i,128+round(mod(32*t+i*5,21)),2,2,cream);
  box(132,157,99,15,ink);r(134,159,95,11,denim);
  box(143,151,77,39,ink,6);box(145,152,73,36,'#46808b',5);
  r(151,161,9,25,'#aad2ce');r(207,163,7,21,'#2d4d69');
  oval(181,152,38,10,ink);oval(181,152,36,8,cream);oval(181,154,33,6,'#dd834e');
  for(let i=0;i<8;i++)oval(157+i*6,154+round(2*sin(phase+i)),3,2,i%2?mint:gold);
  arm(p,actor,[109,132],[121,155],[spoon-20,dip-21]);
  line(spoon-26,dip-29,spoon,dip,ink,4);line(spoon-25,dip-28,spoon,dip,gold,2);
  oval(spoon,dip,6,3,gold);steam(p,170,140,t);
  if(m.id==='iftar') {
    oval(85,177,30,8,ink);oval(85,175,29,7,cream);
    for(let i=0;i<5;i++) {
      oval(63+11*i,173-i%2*4,7,5,'#773c39');
      r(61+11*i,170-i%2*4,5,1,gold);
    }
    box(258,146,17,32,ink);r(260,148,13,28,'#739cae');r(260,155,13,21,'#b1e6e5');
  } else if(m.id==='potluck') {
    for(const x of [51,236]) {
      box(x,172,68,18,ink);r(x+2,174,64,14,'#678e9d');r(x+4,174,60,2,white);
      for(let j=0;j<7;j++)oval(x+9+8*j,172,6,3,j%2?'#9cc350':gold);
      r(x+18,179,34,8,cream);p.type(x+23,180,x===51?'BEANS':'SALAD',berry);
    }
  } else {
    fruit(p,80,170,apricot);fruit(p,94,174,gold);
    if(m.id==='hometown') {
      box(257,145,41,38,ink);r(259,147,37,34,cream);
      p.type(263,152,'RECIPE',berry);
      for(let i=0;i<4;i++)r(263,161+i*4,18+i%2*8,2,'#b48057');
    }
  }
}

function foodCounter(p,m) {
  const {box,r,oval,type}=p;
  const {actor,friend,t}=m;
  const pantry=m.id==='pantry',prep=m.id==='mealprep',shared=kitchenSigns[m.id];
  const pass=ease(t,.65,3.8);
  r(0,0,360,240,p.grad(0,165,m.night?['#2c2641','#586788']:['#376176','#a8c9ab']));
  windowView(p,m.id==='iftar'?{...m,night:true,rain:false,variant:1}:m,101,-6,158,117);
  for(const x of [0,263]) {
    r(x,0,97,163,'#4e2e3c');
    for(let i=0;i<3;i++) {
      const y=43+i*44;
      for(let j=0;j<4;j++) {
        const px=x+7+22*j;
        box(px,y-22,17,22,ink);r(px+1,y-21,15,20,[apricot,mint,gold][(i+j)%3]);
        r(px+1,y-21,15,2,white);r(px+1,y-15,15,7,cream);r(px+4,y-13,8,2,berry);
      }
      r(x,y,97,7,'#af5c41');r(x,y,97,2,'#efaa6a');
      const label=pantry?(x?'SOUP?':'SOUP'):prep||shared?'PASTA':'LOCAL';
      r(x+32,y,32,10,cream);type(x+38,y+2,label,berry);
    }
  }
  lamp(p,87,26);lamp(p,271,20);
  if(m.id==='reunion')for(const x of [111,249]) {
    r(x,0,2,22,ink);oval(x,36,14,19,ink);oval(x,36,12,17,'#e64b39');
    r(x-8,20,16,3,gold);r(x-8,49,16,3,gold);r(x-2,52,5,11,apricot);
    r(x-7,25,2,20,'#ffb982');heart(p,x+2,35,gold);p.light(x,35,23,'#ff942550');
  }
  box(128,26,104,23,ink);r(130,28,100,19,m.shop?.ink||'#2d4d55');
  const sign=m.shop?storefront(m.shop):shared || (pantry?'FOOD BANK':prep?'LUNCH LAB':'MARKET');
  type(181-sign.length*4,33,sign,cream,2);
  const lean=round(11*pass);
  const x=pantry?125+lean:shared?125:164;
  for(const [who,cx,d] of pantry||shared?[[actor,x,1],[friend,228+lean,-1]]:[[actor,x,1]]) {
    at(p,cx,102,d,()=>{
      torso(p,who,who===actor);
      at(p,round(3*sin(t*2)),round(2*sin(t*4+d)),1,()=>{
        face(p,who,{...m,down:1,smile:pass>.7,talk:pantry && t>3.6 && sin(t*10+d)>.3});
      });
    });
  }
  table(p,161);
  if(shared)sharedTable(p,m);
  else if(pantry) {
    const bx=mix(159,205,pass),by=round(184-10*sin(PI*pass));
    const release=ease(t,4.23,5.71),left=mix(bx-25,125,release);
    arm(p,actor,[x-16,136],[mix(mix(103,143,pass),104,release),162],[left,by-17]);
    arm(p,friend,[244+lean,136],[mix(221,261,pass),163],[bx+25,by-17]);
    paperBag(p,bx,by);
    hand(p,actor,left+1,by-17);hand(p,friend,bx+24,by-17);
    if(t>3.5)heart(p,201,round(95-12*ease(t,3.5,4.2)),'#fa6d68');
  } else {
    // Two trips to the produce crate. Friday is left for future work.
    const second=t>=2.8,tick=second?t-2.8:t,lift=gesture(tick,.17,.86,1.28,1.87);
    const pick=gesture(tick,.42,1.29,1.93,2.76);
    const tx=prep?(second?209:167):215,px=mix(113,tx,pick);
    const py=mix(mix(154,prep?172:140,pick),130,lift);
    arm(p,actor,[x+17,137],[194,151],[224,169]);
    for(let i=0;i<9;i++)fruit(p,67+i*7,157-i%3*7,['#e85a4b',gold,'#83ba57'][i%3]);
    box(46,156,91,36,ink);r(48,158,87,32,'#427775');
    for(let j=0;j<2;j++)r(48,161+j*15,87,9,'#94bf84');
    if(prep) for(let j=0;j<3;j++) {
      const center=167+42*j;
      box(center-20,169,40,24,ink);box(center-18,171,36,20,'#5eacae');
      oval(center,174,17,5,cream);type(center-6,182,['MON','TUE','...'][j],ink);
      if(j<2 && t>1.8+j*2.8)fruit(p,center,169,j?gold:'#ee5347');
    }
    arm(p,actor,[x-18,133],[mix(135,153,pick),mix(164,147,lift)],[px-7,py-3]);
    if(tick<1.8)fruit(p,px,py,second?gold:'#ee5347');
    if(m.tote)miniTote(p,217,193);
    else if(!prep)paperBag(p,217,193);
    if(m.shop) {
      if(!m.tote) {
        r(205,167,24,16,m.shop.ink);
        type(210,170,m.shop.sign,white,2);
      }
      for(let j=0;j<(m.shop.club?3:1);j++) {
        const y=182-12*j;
        box(265,y,39,13,ink);
        r(266,y+1,36,10,m.shop.ink);
        type(271,y+4,m.shop.club?'FAMILY':'FRESH',cream);
      }
    }
  }
  plants(p,30,186,true);
  p.light(195,126,104,m.night?'#ff8c3928':'#ffe9912d');
}

function tree(p,m,x,y,small=false,style=0) {
  if(m.weather) return roadsideTree(p,m.weather,x,y,small?43:91,m.t,style);
  const {r,line,oval}=p;
  const colors=leaves[m.season],size=small?22:39,top=y-size*2;
  line(x-4,y,x-5,top,ink,8);
  for(let i=0;i<5;i++) {
    line(x,top+size,x+(i-2)*size*.42,top-12,'#482b42',4);
  }
  r(x-2,top+9,3,y-top-9,'#694054');
  for(let i=0;i<13;i++) {
    const dx=x+round(cos(i*2.35)*size*.73),dy=top+round(sin(i*2.35)*size*.66);
    const radius=round(size*(.41+.06*(i%4)));
    oval(dx,dy+5,radius,radius,colors[0]);
    oval(dx,dy,radius,radius,colors[1+i%2]);
    for(let k=0;k<5;k++) r(dx-radius+((i*3+k*13)%(radius*2)),dy-radius+k*3,3+i%6,3,colors[2+k%2]);
  }
}

function tower(p,m,x) {
  const {r,line,slope,oval,light}=p;
  const wall=m.night?'#282745':'#884e56',trim=m.night?'#51436b':'#d28868';
  for(let i=-1;i<=1;i++) {
    const y=i===0?78:110,dx=x+i*50-25;
    r(dx,y,51,150-y,wall);r(dx,y,51,3,trim);r(dx,y+4,2,146-y,trim);
    for(let j=0;j<4;j++) {
      r(dx+8+j*10,y+11,5,16,ink);
      r(dx+9+j*10,y+13,3,12,(j+i)%2?gold:trim);
    }
  }
  r(x-19,42,38,38,wall);r(x-18,42,3,36,trim);r(x+16,42,3,36,trim);
  r(x,7,2,18,ink);r(x+2,9,10,5,apricot);
  slope(x,15,48,3,31,ink);slope(x-2,17,28,2,27,'#4e4c70');
  r(x-24,44,48,3,ink);
  oval(x,61,13,13,ink);oval(x,61,11,11,cream);
  line(x,61,x-4,56,berry,2);line(x,61,x+6,64,ink);
  r(x-22,76,44,4,trim);
  light(x,61,21,'#ffb35a45');
}

function umbrella(p,t) {
  const {r,line,slope,oval,box}=p;
  line(34,-39,34,41,ink,4);r(35,-40,1,80,rim);
  box(29,38,13,6,ink);r(38,33,4,9,ink);
  oval(22,-41,68,17,ink);oval(22,-41,65,15,'#ed775e');
  slope(22,-45,162,129,17,ink);slope(22,-45,156,126,15,'#e76959');
  slope(35,-55,61,6,25,'#ffc471');slope(-13,-51,45,9,21,'#f1955e');
  r(19,-62,5,10,ink);r(21,-61,2,8,gold);
  for(let i=0;i<5;i++) {
    const x=-45+i*33;
    oval(x,-31,15,6,ink);oval(x,-33,14,6,i%2?'#ffbf6a':'#d74f52');
    r(x,round(-21+mod(t*32+i*8,21)),2,5,'#c6ebffac');
  }
  line(-44,-44,-10,-53,'#ffe7bd9e',2);
}

// A half step ahead, looking back to finish the joke. In the rain the
// two walkers stay close enough to fit under the student's umbrella.
function walkFriend(p,m,x,floor,phase,speed) {
  const {t,friend}=m;
  const beat=mod(t,5),reply=gesture(beat,1.3,1.82,3.12,3.83);
  const swing=round(cos(phase)*17*speed);
  const dy=-98-round(Math.abs(sin(phase))*3);
  p.oval(x,floor+1,32,5,'#19152e77');
  at(p,x,floor,1,()=>{
    legs(p,phase,speed,dy+54);
    at(p,0,dy,1,()=>{
      arm(p,friend,[17,32],[17-swing,50],[18-swing,62]);
      torso(p,friend);
      if(m.weather?m.weather.temp<6:m.season==='winter') {
        p.box(-18,16,42,12,ink);p.box(-16,18,38,8,mint);
        p.r(13,24,7,24,mint);p.r(13,44,7,2,cream);
      }
      at(p,0,round(reply*2*sin(8*t)),beat<3.86?-1:1,()=>{
        face(p,friend,{t:t+.25,talk:reply>.5 && sin(t*11)>0,smile:beat>2.91 && beat<4.2});
      });
      arm(p,friend,[-16,32],[-24,48],[mix(swing-7,-28,reply),mix(64,22,reply)],reply>.7);
    });
  });
}

function walk(p,m) {
  const {r,line,box,oval,light,type}=p;
  const {actor,t,rain,night,season,tired,stress}=m;
  const together=m.id==='friend' && m.companion;
  const jog=!!(m.variant%2 && !rain && !tired && !together),pace=tired?.64:jog?1.47:.94;
  const pan=t*pace*81,phase=t*pace*tau,beat=mod(t,5.2);
  const check=!rain && !jog && !together?gesture(beat,2.1,2.67,3.54,4.2):0;
  const speed=jog?1:tired?.57:.8;
  const ground=night?'#34385e':m.weather?.cover?'#c3d1db':rain?'#66566e':'#ac6b65';
  const floor=197;
  r(0,0,360,240,ground);
  crop(p,0,0,360,151,()=>skyline(p,m,360,150,pan));
  if(!m.weather) tower(p,m,round(mod(307-pan*.25,550))-83);
  if(!m.weather) for(let i=0;i<6;i++) tree(p,m,round(mod(89*i-pan*.34,534))-70,153,true);
  r(0,131,360,5,ink);r(0,135,360,2,'#9b7892');
  for(let i=0;i<25;i++) r(round(mod(17*i-pan*.45,425)),134,3,21,ink);
  r(0,149,360,9,night?'#232441':'#67516b');r(0,151,360,2,'#de947e');
  for(let i=0;i<3;i++) tree(p,m,round(mod(269*i+118-pan*.52,807))-75,160,false,i);
  if(night) r(0,0,360,163,'#11163b71');
  for(let j=0;j<4;j++) {
    const y=159+j*18;
    r(0,y,360,2,night?'#232443':'#663e58');
    r(0,y+2,360,1,'#ffcb9e64');
    for(let i=0;i<8;i++) {
      const x=round(mod(64*i-pan*(.78+j*.13)+j*32,512))-65;
      line(x,y+3,x+round((x-180)*.09),y+18,'#211d4344');
    }
  }
  for(let i=0;i<18;i++) {
    const x=round(mod(i*83-pan,408))-28,y=162+i*41%54;
    if(rain) {
      oval(x,y,13+i%7,2,'#88add599');r(x+4,y,11,1,'#b4d4ff84');
    } else r(x,y,5+i%6,2,leaves[season][3]+'b3');
  }
  const lampX=round(mod(451-pan*.65,510))-90;
  r(lampX-3,60,8,110,ink);r(lampX-1,74,2,93,'#5e6881');
  box(lampX-8,161,19,12,ink);box(lampX-10,45,22,26,ink);
  r(lampX-7,48,16,20,night?cream:'#f8c785');p.slope(lampX,35,29,4,13,ink);
  if(night)light(lampX,55,47,'#ffa94275');
  const intl=m.id==='international';
  const stop=round(mod((intl?393:161)-pan*.62,489))-65;
  r(stop-2,109,5,59,dark);
  const w=intl?66:45;
  box(stop+24-w,102,w,20,ink);box(stop+26-w,104,w-4,16,'#28615f');
  type(stop+30-w,107,intl?'GLOBAL':'LAB',cream,2);line(stop+11,112,stop+18,112,cream);
  line(stop+14,109,stop+18,112,cream);line(stop+14,115,stop+18,112,cream);

  const x=(together?144:178)+round(sin(t*.9)*13),bounce=round(Math.abs(sin(phase))*(jog?6:3));
  const tell=together?gesture(mod(t,5),.03,.52,1.24,1.91):0;
  if(together)walkFriend(p,m,x+(rain?64:76),floor-7,phase+1.7,speed);
  oval(x,floor+1,36-bounce,5,'#19152e77');
  at(p,x,floor,1,()=>{
    const dy=-99-bounce;
    legs(p,phase,speed,dy+54);
    at(p,0,dy,1,()=>{
      const armSwing=round(cos(phase)*23*speed);
      if(rain) {
        umbrella(p,t);
        arm(p,actor,[16,31],[29,48],[35,28]);
      } else {
        const wrist=[mix(mix(10-armSwing,42,check),37,tell),mix(mix(jog?41:64,30,check),26,tell)];
        arm(p,actor,[14,31],[mix(15-round(armSwing*.6),26,tell),51],wrist,tell>.7);
        if(check>.07) {
          box(wrist[0]-5,wrist[1]-14,13,20,ink);r(wrist[0]-3,wrist[1]-12,9,15,mint);
          r(wrist[0]-1,wrist[1]-10,5,2,white);hand(p,actor,...wrist);
        }
      }
      const bagY=24+round(sin(phase*2)*2);
      box(-39,bagY,29,42,ink,5);box(-37,bagY+2,25,38,'#a84449',4);
      box(-40,bagY+16,19,19,ink);box(-38,bagY+18,16,15,'#c75d4d');
      r(-37,bagY+20,11,2,gold);r(-35,bagY+25,6,3,cream);
      torso(p,actor);
      line(-16,23,-7,44,ink,6);line(-15,24,-6,43,'#c35c50',3);
      if((m.weather?m.weather.temp<6:season==='winter') || stress) {
        for(let i=0;i<46;i+=2) {
          const y=24+round(sin(t*6+i*.14)*i*.11);
          r(-16-i,y,3,10,ink);r(-16-i,y+2,3,6,i%10<3?gold:'#ed644b');
        }
        box(-19,15,44,13,ink,3);box(-16,17,40,9,'#dd5242',3);r(-11,21,29,2,gold);
      }
      const lean=jog?9:tired?6:3;
      at(p,lean,round(check*5)+(tired?3:0),1,()=>{
        face(p,actor,{...m,down:round(check*2),talk:jog && sin(phase)>.8 || tell>.4 && sin(t*12)>.1,
          smile:together && mod(t,5)>2.94});
        if(jog) {
          line(-20,-2,-18,-20,ink,4);r(-17,-24,24,4,ink);
          box(-24,-4,12,16,ink);box(-22,-2,8,12,gold);r(-20,1,4,5,cream);
        }
        if(stress) {
          const drop=round(mod(t*12,18))-2;
          r(-24,drop,3,4,mint);r(-23,drop-2,1,2,white);
        }
      });
      const elbow=[-15+round(armSwing*.65),51];
      arm(p,actor,[-18,33],elbow,[jog?armSwing+7:armSwing-7,jog?41:65-round(Math.abs(armSwing)*.33)]);
    });
  });
  weather(p,m,360,240);
  for(let i=0;i<14;i++) {
    const a=round(mod(i*41-pan*1.25,574))-60;
    oval(a,236+i%3*3,32,12+i%4*3,ink);r(a-8,224-i%3*3,8,2,'#575269');
  }
}

// Seen through the windshield, from just above the parking ticket.
function carcare(p,m) {
  const {box,r,oval,slope,line}=p;
  const {actor,t}=m;
  skyline(p,m,360,240);
  tree(p,m,32,158);tree(p,m,319,166);
  const reach=gesture(t,.2,1.1,4,5.32);
  const dx=round((46+20*sin(t*5))*reach),dy=round((29*cos(t*5)-27)*reach);
  const color=m.variant%2?'#438993':'#b4514e';
  for(const x of [6,309]) {
    box(x,126,45,24,ink,8);box(x+2,128,41,20,color,6);r(x+6,132,22,3,'#ffecb887');
  }
  slope(180,46,286,187,115,ink);slope(180,49,280,183,112,color);
  slope(180,51,271,173,110,ink);slope(180,55,257,168,106,'#29364e');
  for(const x of [116,243]) {
    box(x-20,97,40,44,ink,6);box(x-18,99,36,39,'#504155',5);
    box(x-34,129,68,31,ink,7);box(x-32,131,64,28,'#674c58',7);
  }
  r(177,53,6,9,ink);box(153,59,54,13,ink);r(155,61,50,8,'#46557c');
  at(p,138,109,1,()=>{
    torso(p,actor);
    at(p,round(dx*.16),round(dy*.09),1,()=>face(p,actor,{...m,down:round(dy*.04),smile:t>4.5}));
    arm(p,actor,[-18,34],[-28,49],[-12,41]);
    arm(p,actor,[18,33],[36,round(46+dy*.48)],[26+dx,25+dy]);
    box(16+dx,9+dy,29,30,ink);box(18+dx,11+dy,25,26,mint);r(20+dx,14+dy,7,18,cream);
  });
  for(let i=0;i<34;i++) {
    const theta=i*PI/33;
    oval(128+round(27*cos(theta)),168-round(24*sin(theta)),3,3,ink);
  }
  slope(180,55,257,168,106,'#89bef030');
  for(let j=0;j<20;j++) if(t<.7+j*.17)oval(181+j*13%66,81+j*23%64,j%7+2,4,'#c7e6ea68');
  if(t>5.2)for(let j=0;j<3;j++) {
    const x=198+j*23,y=94+(j%2)*18,d=round(3+2*sin(6*t+j));
    r(x-d,y,2*d+1,1,white);r(x,y-d,1,2*d+1,white);
  }
  for(const x of [90,106,267])line(x,84,x-19,126,'#c4f9fa4d',3);
  box(33,156,294,109,ink,22);box(35,158,290,103,color,21);r(62,161,237,2,'#fbebae8c');
  for(const x of [91,200])line(x,164,x+66,153,ink,3);
  box(106,185,148,45,ink,6);
  for(let i=0;i<4;i++)r(112,191+8*i,136,3,'#5b516b');
  for(const x of [47,260]) {
    box(x,187,53,30,ink,7);box(x+2,189,49,26,gold,6);
    r(x+15,192,31,20,cream);r(x+19,195,21,6,white);
    p.light(x+28,203,35,'#ffd78888');
  }
  box(143,209,74,25,ink);r(145,211,70,21,cream);p.type(153,216,'REV 002',ink,2);
}

function chair(p,x,y,color) {
  const {line,box,r,slope}=p;
  at(p,x,y,1,()=>{
    for(const d of [-1,1]) {
      line(d*16-1,-31,d*19-1,31,ink,4);line(d*16,-30,d*19,31,'#afbdd1',2);
      line(d*20,0,d*24,35,ink,4);line(d*20+1,0,d*24+1,34,'#7d8ba6',2);
      r(d*24-1,34,6,3,ink);
    }
    box(-21,-41,45,24,ink,5);box(-19,-39,41,20,color,4);
    r(-16,-37,34,2,'#ffecb96b');r(-15,-23,34,3,'#46224f50');
    r(-7,-32,16,3,dark);
    slope(1,-8,55,41,11,ink);slope(1,-6,49,39,7,color);
    r(-25,0,52,6,ink);r(-23,0,48,3,color);r(-22,0,46,1,'#ffecb97a');
  });
}

function stage(p,m) {
  const {r,line,oval,box,slope,type,light}=p;
  const title=['COST OF LIVING','WORK LIFE BALANCE','SLEEP SCIENCE'][m.variant%3];
  r(0,0,360,240,p.grad(0,160,['#17152f','#5b3045','#ce6951']));
  box(65,13,231,123,ink,4);r(68,16,225,117,m.night?'#263857':'#3e5b68');
  r(68,16,225,5,'#536c7d');r(65,133,231,3,'#ad7869');
  r(80,34,199,1,'#9b93a4');r(80,63,199,1,'#9b93a4');
  type(181-title.length*4,44,title,cream,2);
  for(let i=0;i<6;i++) {
    r(109,79+i*7,60,1,'#abc8cc52');r(196,79+i*7,60,1,'#abc8cc52');
    r(114+i*8,107-i*6,5,8+i*6,apricot);
    r(202+i*8,110-(i%2),5,5+(i%2),mint);
  }
  type(128,120,m.variant%3===0?'RENT':'WORK',cream);
  type(211,120,m.variant%3===0?'PAY':'SLEEP',cream);
  for(const d of [1,-1]) at(p,d===1?0:360,0,d,()=>{
    for(let i=0;i<5;i++) {
      const x=13*i-3;
      r(x,0,15,149,'#58223c');r(x,0,8,147,'#9a2c46');r(x,0,3,146,'#d95150');
    }
    r(0,71,63,7,ink);r(0,72,63,4,gold);
    slope(67,35,0,22,44,'#822b48');slope(65,43,0,11,32,'#a84450');
    line(38,0,66,9,ink,6);box(57,4,24,14,ink);
    oval(71,18,8,3,cream);slope(82,20,110,15,121,'#ffc07516');light(76,20,44,'#ffbb6863');
  });
  r(0,138,360,102,p.grad(138,102,['#874253','#c26d52','#894958']));
  r(0,139,360,4,'#ffbc78');
  for(let i=-6;i<=6;i++) line(180+i*33,141,180+i*56,240,'#5e324f7b');
  for(let i=0;i<5;i++) r(0,156+i*19,360,1,'#ffb96c75');
  // A lectern with an empty water glass, waiting for the speaker.
  box(12,101,64,69,ink);r(16,105,56,62,'#793e45');
  box(9,94,69,12,ink);r(12,96,63,6,'#bd7350');
  line(27,95,34,75,ink,3);line(34,75,48,74,ink,3);box(44,71,12,8,dark);
  r(46,72,6,2,'#8997b0');r(58,82,9,12,'#b7e9f4b4');r(59,83,7,1,cream);
  oval(44,128,15,15,ink);oval(44,128,12,12,gold);type(37,124,'U',dark,2);
  plants(p,331,159);
}

function shift(p,m) {
  const {r,line,light,oval}=p;
  const {t,actor,variant}=m;
  stage(p,m);
  const lift=gesture(t,.57,1.27,3.2,3.92);
  const reach=gesture(t,.02,.52,3.87,4.32),carry=ease(t,1.16,3.3);
  const back=ease(t,4.61,6.47),wipe=gesture(t,4.13,4.43,4.83,5.08);
  const crouch=round(14*(gesture(t,0,.53,.6,1.32)+gesture(t,3.18,3.84,3.92,4.37)));
  const moving=gesture(t,.98,1.48,2.96,3.48)+gesture(t,4.56,4.91,6.13,6.58);
  const reversed=variant%2===1,walkingBack=t>4.65 && t<6.45;
  const color=reversed?'#439699':'#ba4856';
  const rhythm=(carry*1.52+back*1.48)*tau;
  const y=99+crouch-round(Math.abs(sin(rhythm))*moving*3);
  const cx=mix(133,247,carry),cy=round(147-25*lift-2*carry);
  const x=round(97+114*(carry-back));
  at(p,reversed?360:0,0,reversed?-1:1,()=>{
    for(const seat of [133,247]) {
      oval(seat,189,34,6,'#391e3f70');
      for(let j=0;j<2;j++) chair(p,seat,160-j*6,color);
    }
    // Both hands track the moving seat until the chair is back on the stack.
    oval(x,199,36,6,'#46203e8f');
    at(p,x,199,walkingBack?-1:1,()=>legs(p,rhythm,moving*.75,y-199+54,crouch));
    at(p,x,y,walkingBack?-1:1,()=>{
      torso(p,actor,true);
      arm(p,actor,[16,30],[31,39],[mix(20,54,reach),mix(56,cy-y-9,reach)]);
      at(p,round(crouch*.48+3*lift),m.tired?3:0,1,()=>face(p,actor,
        {...m,down:round(reach*2),talk:wipe>.4,stress:m.stress || lift>.78}));
    });
    chair(p,cx,cy,color);
    at(p,x,y,walkingBack?-1:1,()=>{
      const dx=round((1-reach)*cos(rhythm)*moving*16);
      const wx=mix(-17+dx,18,reach),wy=mix(61,cy-y+2,reach);
      arm(p,actor,[-18,31],[mix(-16+dx,0,reach),mix(49,17,wipe)],
        [mix(wx,-10,wipe),mix(wy,-6,wipe)]);
      if(wipe>.14 || (m.tired && lift>.3)) {
        const d=round((1-wipe)*7+mod(t*11,7));
        r(-26,d+3,4,5,mint);r(-25,d,2,4,white);
      }
    });
    if(t>3.84 && t<4.2) {
      for(const d of [-1,1]) line(cx+26*d,cy-5,cx+33*d,cy-10,gold,2);
    }
  });
  for(let i=-1;i<10;i++)chair(p,i*45+14,259+i%2*4,'#5c2945');
  for(let i=0;i<4;i++)r(159+i*12,69,9,3,m.progress*4>=i+1?gold:'#ffffff39');
  light(reversed?360-x:x,131,84,'#ffaf641a');
}

function books(p,x,y,count) {
  const {r,box}=p;
  for(let i=0;i<count;i++) {
    const w=30+(i*7)%13,left=x+i%3*3,top=y-8*(i+1);
    box(left,top,w,9,ink,1);
    r(left+2,top+1,w-4,6,[apricot,'#6787a5','#c387ae',mint][i%4]);
    r(left+6,top+2,w-8,3,cream);r(left+9,top+4,w-13,1,'#dc9d78');
  }
}

function cat(p,x,y,t,happy) {
  const {oval,r,line,slope,box}=p;
  at(p,x,y,1,()=>{
    const fur='#e78955',stripe='#a95343';
    const tail=round(sin(t*(happy?8:3))*7);
    line(18,-7,44,-6,ink,8);line(42,-6,52,-16+tail,ink,7);
    line(20,-6,44,-5,fur,5);line(43,-5,53,-15+tail,fur,4);
    box(51,-19+tail,7,9,ink);box(52,-18+tail,5,7,cream,1);
    oval(8,-7,31,16,ink);oval(8,-8,29,14,fur);
    for(let i=0;i<3;i++)r(5+i*7,-20,4,8+i%2*4,stripe);
    for(const dx of [-28,-6]) {
      slope(dx,-33,17,3,16,ink);slope(dx,-30,12,1,12,fur);slope(dx,-27,6,1,7,apricot);
    }
    box(-34,-22,35,27,ink,6);box(-32,-21,31,24,fur,5);
    for(let i=0;i<3;i++)r(-24+i*6,-21,3,i===1?9:5,stripe);
    oval(-18,-3,11,6,cream);
    for(const dx of [-26,-11]) {
      if(happy || sin(t*2)<.8) {
        r(dx-1,-9,7,2,ink);r(dx-2,-10,2,2,ink);
      } else r(dx,-11,3,6,ink);
    }
    r(-20,-6,5,3,berry);
    for(const i of [0,1]) {
      r(-39,-6+i*3,9,1,ink);r(-5,-6+i*3,10,1,ink);
      box(-27+i*14,0,10,7,ink);box(-26+i*14,1,8,5,cream);
    }
  });
}

function rest(p,m) {
  const {r,box,line,oval,light,type}=p;
  const {actor,t,variant,night}=m;
  const right=m.id==='pet' || m.id!=='nap' && variant%2===1;
  const pet=m.cat || m.dog;
  const buzz=!right && t>.85 && t<1.96;
  const tap=right?gesture(t,1.14,2,3.8,4.52):gesture(t,1.31,1.98,2.4,3.03);
  const reach=round(4*tap),breath=round(sin(t*2.35)*2);
  const wake=gesture(t,.95,1.65,2.42,3.3);
  const headY=117+breath-round(10*wake);
  r(0,0,360,240,p.grad(0,196,night?['#211935','#403158','#38253b']:['#49304b','#a46069','#684254']));
  windowView(p,m,94,-8,180,99);
  // A string of fairy lights and a neglected stack of preprints.
  for(let i=0;i<12;i++) {
    const x=12+30*i,y=8+round(20*sin(i*PI/11)),next=8+round(20*sin((i+1)*PI/11));
    if(i<11)line(x,y,x+30,next,dark,2);
    r(x,y,2,7,dark);box(x-2,y+5,6,7,i%3?cream:apricot,1);
    light(x,y+8,15,i%3?'#ffc67665':'#fc746752');
  }
  books(p,302,75,5);r(291,75,69,6,ink);r(292,75,68,2,'#d88773');
  r(306,81,4,9,ink);r(314,80,18,14,'#f1cb83');type(317,85,'DUE',berry);
  lamp(p,42,45,46);
  box(48,85,299,101,ink,6);box(51,87,293,98,'#694054',5);
  r(52,88,292,4,'#b66b59');
  for(let x=58;x<338;x+=23) r(x,94,4,69,'#3b2844');
  box(45,133,310,75,ink,9);box(49,135,301,69,'#887097',8);
  r(45,189,310,45,ink);r(47,199,306,5,'#be7a62');r(52,205,296,10,'#65364a');
  box(73,99,116,66,ink,10);box(76,101,110,62,'#ddd1d2',9);
  r(80,105,6,32,cream);r(85,104,72,3,cream);r(92,144,63,9,'#b2a1c9');
  // The head and exposed shoulder rise before the arm can reach the clock.
  box(125,132-reach,85,41,ink,8);box(127,134-reach,81,37,actor.shirt,7);
  at(p,132+round((right?3:-4)*wake),headY,right?1:-1,()=>face(p,actor,{
    ...m,sleep:wake<.45,down:round(wake),smile:pet && right && tap>.65,talk:!right && wake>.9 && t<1.92}));
  const y=137+breath-reach;
  // A quilt rising over the knees. Its stitches follow the blanket.
  box(100,y+5,241,61,ink,8);box(104,y+8,233,54,'#425480',7);
  oval(236,y+8,81,29,ink);oval(236,y+8,78,27,'#435981');
  box(147,y-12,151,47,ink,9);box(150,y-10,146,47,'#526998',8);
  for(let i=0;i<12;i++) {
    const x=107+19*i;
    const dy=y+round(9-26*Math.max(0,1-Math.abs(229-x)/109));
    r(x,dy,13,49-(dy-y),'#879bc528');
    r(x+1,dy+5,2,42-(dy-y),'#b2c2d533');
    r(x+14,dy+13,3,34-(dy-y),'#2d325a72');
    if(i%2===0) {
      r(x+5,y+29,6,2,'#dbce9c');r(x+7,y+27,2,6,'#dbce9c');
    }
  }
  r(105,y+49,231,3,'#334471');r(106,y+53,230,2,'#a8bcd5');r(111,y+59,222,2,'#29365c');
  box(145,y-14,17,62,ink,4);box(147,y-12,13,58,mint,4);r(155,y-6,2,45,'#4e8d90');
  const nextTo=right?mix(242,200,gesture(t,.1,1.45,4.22,5.75)):241;
  const petY=y-15+round(sin(t*2)),touch=right && tap>.5;
  let lid=0;
  if(m.dog) {
    dog(p,nextTo,petY);
    animateDog(p,nextTo,petY,round(t*10),touch?{age:round((t-1.6)*6),count:1}:null);
  } else if(m.cat) {
    cat(p,nextTo,petY,t,touch);
    if(right && tap>.75) heart(p,nextTo+1,round(77+sin(t*3)*3),'#fd7680');
  } else {
    // No adopted pet yet. The glowing laptop is the reluctant roommate.
    lid=right?round(33*(1-ease(t,2.06,3.47))):0;
    box(169,y-19,74,7,ink);r(171,y-17,70,2,'#acb8d5');
    if(lid>3) {
      box(173,y-17-lid,65,lid,ink);
      r(176,y-15-lid,59,lid-4,'#5295a6');
      for(let j=0;j<4;j++) if(lid>12+j*4)r(182,y-11-lid+4*j,26+(j%3)*7,2,cream);
      light(184,y-17,55,'#8eeeff46');
    } else {
      r(182,y-16,3,2,sin(t*6)>.2?mint:apricot);
      if(!right && t>3.1)type(206,y-27,'1 NEW',cream);
    }
  }
  // The nine-minute snooze is probably the best negotiated extension.
  r(0,163,99,77,ink);r(0,166,96,7,'#c57656');r(0,174,88,66,'#573347');
  r(0,180,83,27,'#7f4651');r(39,191,9,4,gold);
  const clockX=67+(buzz?round(2*sin(t*34)):0);
  box(clockX-26,137,53,25,ink,4);box(clockX-24,139,49,21,'#ad565a',4);
  r(clockX-21,141,43,16,dark);r(clockX-10,134,20,3,gold);
  const alarm=(Number.isFinite(m.start)?m.start:(night?120:420))+(!right && t>=1.97?9:0);
  const hour=String(Math.floor(alarm/60)%24).padStart(2,'0'),mins=alarm%60;
  type(clockX-19,144,hour+':'+String(mins).padStart(2,'0'),buzz?white:apricot,2);
  if(buzz) {
    for(let i=0;i<3;i++) line(clockX-14+i*10,130,clockX-20+i*14,119,gold,2);
    light(clockX,139,40,'#ff836067');
  }
  if(right) {
    const targetY=pet?y-46+round(3*sin(t*8)):y-18-lid;
    arm(p,actor,[144,143],[mix(130,152,tap),mix(150,targetY+26,tap)],
      [mix(111,180,tap),mix(149,targetY,tap)]);
  }
  else arm(p,actor,[135,146],[mix(118,101,tap),mix(155,132,tap)],
    [mix(109,clockX,tap),mix(143,130,tap)-round(sin(tap*PI)*17)]);
  if(wake<.3) for(let j=0;j<2;j++) {
    const k=mod(t*11+j*16,32);
    type(98-round(k*.45),88-round(k),'Z',k>24?'#fff5ce80':white,k<15?1:2);
  }
  books(p,2,163,2);
  light(47,96,104,'#ffb76236');light(227,108,115,night?'#738df725':'#ffce8b24');
}

// A picture book, a family album or a box of old campus photographs.
function album(p,m) {
  const {box,r,oval,type}=p;
  const {t,actor,friend}=m;
  const bedtime=m.id==='storytime',family=m.id==='call';
  const turn=ease(t,1.71,2.95),point=gesture(t,3.06,3.72,4.4,5.2);
  r(0,0,360,240,p.grad(0,180,m.night?['#211f45','#6f464d']:['#5d394c','#cc8863']));
  windowView(p,m,78,-16,206,125);lamp(p,52,30);lamp(p,303,30);
  box(51,114,252,95,ink,8);box(54,116,246,89,'#3f696f',8);
  const x=family?166:130;
  at(p,x,99,1,()=>{
    torso(p,actor);
    at(p,round(6*point),round(4+3*sin(3*t)),1,()=>{
      face(p,actor,{...m,down:2,smile:t>3,talk:!family && sin(t*11)>.1});
    });
  });
  if(!family)at(p,226,bedtime?124:101,-1,()=>{
    // The small reader shares the protagonist's hair and complexion.
    const reader=bedtime?{...actor,h:(1<<12)|(1<<14)|(1<<16),shirt:'#d76359'}:friend;
    torso(p,reader);
    at(p,round(4*turn),round(3*sin(t*4)),1,()=>{
      face(p,reader,{...m,down:1,smile:turn>.75,stress:false,tired:false,talk:point>.5 && sin(t*13)>.2});
    });
  });
  table(p,157);
  books(p,51,189,4);plants(p,310,185,true);
  box(102,151,154,60,ink);r(104,153,150,55,berry);
  r(108,150,70,53,cream);r(180,150,70,53,cream);
  if(bedtime) {
    crop(p,109,151,68,51,()=>cat(p,mix(140,126,turn),188,t,turn>.5));
    if(turn>.6)heart(p,164,162,'#e84c58');
    type(190,158,turn<.5?'ONCE UPON':'THE END',berry);
    for(let i=0;i<5;i++)r(190,168+5*i,33+i%2*14,2,'#be8267');
  } else {
    for(let i=0;i<4;i++) {
      const px=114+(i>1?72:0)+30*(i%2);
      r(px,156,27,34,family?'#6099a5':'#957070');
      if(family) {
        const who=i===0?actor:friend;
        oval(px+13,170,10,10,who.hair);oval(px+13,173,9,8,who.skin);
        r(px+9,171,2,3,ink);r(px+15,171,2,3,ink);r(px+11,177,4,1,berry);
        if(i===2 && turn>.7)heart(p,px+17,163,'#fa6259');
      } else {
        oval(px+10,165,5,5,cream);
        r(px+5,181-i*4,11,8+i*4,dark);r(px+16,179,8,10,berry);
        r(px+6,183-i*4,7,2,gold);
      }
      r(px+4,194,17,1,berry);
    }
  }
  const page=mix(247,111,turn),lift=round(14*sin(PI*turn));
  if(turn>0 && turn<1) {
    r(Math.min(page,179),151-lift,Math.abs(179-page),53,'#e2bf8e');
    r(page,151-lift,2,53,white);
  }
  arm(p,actor,[x-16,130],[x-24,158],[mix(110,157,point),mix(164,176,point)]);
  const reach=gesture(t,.64,1.69,2.96,3.79);
  arm(p,actor,[x+17,130],[mix(x+31,178,reach),143],[mix(x+27,mix(214,143,turn),reach),150-lift]);
  p.light(181,160,79,'#ffb85334');
}

function auditorium(p,m) {
  const {r,box,oval,type}=p;
  const {actor,friend,t}=m;
  const sing=m.id==='choir';
  r(0,0,360,240,p.grad(0,220,['#231b38','#64415a','#b6574d']));
  box(55,18,250,124,ink);r(58,21,244,118,'#764c62');
  if(sing) {
    for(let i=0;i<23;i++) {
      const h=round(46+30*cos((i-11)*.4));
      box(61+i*10,111-h,8,h,ink);r(62+i*10,113-h,6,h-3,'#b28265');r(63+i*10,115-h,2,h-6,gold);
    }
    box(147,44,66,27,ink);type(161,52,'CHOIR',cream,2);
  } else {
    crop(p,58,21,244,118,()=>at(p,58,21,1,()=>{
      skyline(p,{...m,night:true},244,118,22*t);
      cat(p,round(180-16*t),63,t,t>3.4);
      if(t>3.9)type(146,41,'THE END',cream,2);
    }));
    r(58,21,244,118,'#9dacfa23');
  }
  for(const x of [0,304]) {
    for(let i=0;i<4;i++) {
      r(x+14*i,0,14,156,'#682039');r(x+14*i,0,8,149,'#af4451');
      r(x+14*i,0,2,134,'#c96262');
    }
    r(x,86,56,4,gold);
  }
  for(let i=0;i<6;i++) {
    box(i*64-11,132,64,82,ink,8);box(i*64-9,135,60,76,'#862743',7);
  }
  for(const [who,x,d] of [[actor,137,1],[friend,224,-1]])at(p,x,sing?114:130,d,()=>{
    const beat=mod(t+(d<0?.91:0),3.12),lift=gesture(beat,.12,.87,1.24,2.1);
    torso(p,who);
    at(p,round(3*lift),round(2*sin(t*4)-5*lift),1,()=>{
      face(p,who,{...m,smile:t>3.2,talk:sing?sin(t*7+d)>.03:lift>.79});
    });
    const y=round(47-lift*(sing?12:2));
    if(sing) {
      box(-24,y-6,56,35,ink);r(-22,y-4,52,31,'#286271');r(2,y-4,3,31,'#21324b');
      r(-21,y-7,50,3,cream);r(11,y+2,12,2,gold);
      arm(p,who,[-17,32],[-32,51],[-20,y+19]);
      arm(p,who,[16,32],[32,55],[26,y+19]);
    } else {
      box(-13,40,40,32,ink);
      for(let j=0;j<7;j++)r(-11+j*5,42,5,28,j%2?cream:'#e65f4f');
      for(let j=0;j<8;j++)oval(-9+j*5,42-j%3*3,5,4,j%3?cream:gold);
      arm(p,who,[17,31],[32,49],[21,54]);
      arm(p,who,[-17,32],[-32,mix(57,28,lift)],[mix(-6,4,lift),mix(43,13,lift)]);
      oval(mix(-3,9,lift),mix(40,11,lift),3,3,gold);
    }
  });
  for(let i=0;i<8;i++)box(i*57-23,187+i%2*5,59,61,ink,8);
  p.light(178,106,131,sing?'#ffcd7635':'#91aded38');
}

function bubble(p,x,y,w,h,color,right) {
  p.box(x,y,w,h,ink,5);p.box(x+2,y+2,w-4,h-4,color,4);
  const x0=right?x+w-10:x+4;
  p.r(x0,y+h-5,6,8,color);
}
function displayCall(p,m) {
  const {box,r,line,oval,light}=p;
  const {friend,t}=m;
  const wave=gesture(t,.1,.76,1.58,2.38)+gesture(t,4.23,4.92,5.3,5.8);
  const laugh=gesture(t,2.6,3.2,3.93,4.6);
  bubble(p,185,36,118,132,'#253356',false);
  crop(p,190,42,108,118,()=>{
    r(190,42,108,118,p.grad(42,95,['#36557e','#c8838c']));
    r(190,120,108,40,'#654667');
    box(259,58,33,24,ink);r(261,60,29,20,cream);r(264,63,23,14,'#5cadbe');
    oval(278,68,4,4,gold);p.slope(271,68,16,2,9,'#285f69');
    r(192,97,32,5,dark);books(p,189,97,2);
    at(p,244,99,-1,()=>{
      torso(p,friend);
      at(p,round(sin(t*3)*2),round(2*sin(t*4)-laugh*4),1,()=>{
        face(p,friend,{t:t+.4,smile:laugh>.3,talk:sin(t*12)>.14 && t<4});
      });
      arm(p,friend,[18,33],[33,38],[mix(20,40,wave)+round(sin(t*10)*6*wave),mix(56,1,wave)],wave>.55);
    });
    light(203,63,38,'#ffb35a45');
  });
  r(191,142,107,19,'#1c203bd4');
  for(const x of [214,244,274]) {
    oval(x,151,9,8,ink);oval(x,151,8,7,x===244?'#dd4d56':'#526082');
  }
  r(239,149,10,2,white);r(239,151,2,2,white);r(247,151,2,2,white);
  box(210,148,7,6,cream,1);r(217,149,2,4,cream);
  box(272,146,5,7,cream,1);line(274,152,274,155,cream);
  box(194,46,19,12,dark);oval(199,52,2,2,mint);
  for(let i=0;i<3;i++)r(204+3*i,54-i*2,2,2+i*2,mint);
  if(laugh>.42) heart(p,267,round(77-laugh*9),'#ff7978');
}

function displayChat(p,m) {
  const {t}=m;
  const {box,oval,line,r,type}=p;
  // Snapshots match the actual gift sent home. The pin's dot migrates
  // from the middle to the top corner, just like the print shop draft.
  const typing=t<1.38,reply=t>3.74,mail=m.id==='exchange'||m.id==='practice';
  bubble(p,192,42,93,55,'#d7e1e6',false);
  if(m.id==='pin') {
    oval(237,70,20,20,ink);oval(237,70,18,18,gold);oval(237,70,15,15,denim);
    box(227,64,21,14,cream);line(228,65,237,72,ink);line(237,72,246,65,ink);
    const n=ease(t,.85,1.66),x=mix(237,251,n),y=mix(70,56,n);
    oval(x,y,8,8,ink);oval(x,y,7,7,'#e34749');type(x-1,y-2,'1',cream);
  } else if(m.id==='parcel') {
    box(215,60,48,29,ink);r(217,62,44,25,'#d28449');r(218,63,42,6,gold);
    r(237,62,7,25,cream);r(221,72,13,9,white);r(223,74,7,2,ink);r(223,77,5,1,denim);
    if(t>2.65)heart(p,256,61,berry);
  } else if(m.id==='sofa') {
    box(210,58,56,31,ink);box(212,60,52,27,'#4e9396');r(216,73,43,9,'#27617b');
    for(const x of [206,232,258]) { box(x,70,11,18,ink);box(x+1,71,9,16,'#4e9396'); }
    box(238,60,18,23,'#c46362');r(240,60,2,23,cream);r(249,60,2,23,cream);
    if(t>2.65)heart(p,253,56,berry);
  } else if(m.id==='till') {
    const y=round(66-16*ease(t,.18,1.5));
    box(218,65,44,25,ink);box(220,67,40,21,'#557290');
    r(222,69,36,5,ink);r(224,y,32,72-y,white);r(224,78,6,3,mint);
    if(y<56)type(226,y+4,'EATEN?',berry);
    if(y<56)type(235,y+11,'0.00',ink);
  } else if(mail && m.companion) {
    crop(p,231,46,49,47,()=>at(p,253,71,-1,()=>face(p,m.friend,{t:t+.3,smile:reply})));
    box(198,61,32,24,ink);r(200,63,28,20,cream);
    line(200,63,214,74,denim,2);line(214,74,227,63,denim,2);
  } else if(mail || m.id==='postcard') {
    box(217,56,48,30,ink);r(219,58,44,26,cream);
    line(219,59,241,74,denim,2);line(241,74,263,59,denim,2);heart(p,241,75,'#df6a56');
  } else if(m.variant%6===2 || m.variant%4===1) {
    oval(238,76,23,8,ink);oval(238,74,22,6,cream);
    for(let i=0;i<3;i++) {
      const x=223+i*13;
      p.slope(x,54,24,4,21,dark);p.slope(x,56,19,3,18,white);r(x-4,66,8,10,'#335961');
    }
    steam(p,226,61,t);
  } else cat(p,231,84,t,true);
  const y=108-round(4*ease(t,1.15,1.72));
  bubble(p,234,y,56,25,mint,true);
  if(typing) for(let j=0;j<3;j++) oval(250+11*j,round(y+12+sin(t*10+j)*2),2,2,ink);
  else if(m.id==='practice')type(244,y+7,'UPDATE',ink);
  else if(mail)type(258,y+7,'?',ink,2);
  else heart(p,262,y+12,'#e05561');
  if(t>1.82) {
    for(let j=0;j<(t>2.46?2:1);j++) {
      const x=267+j*7;line(x,y+31,x+3,y+34,mint);line(x+3,y+34,x+9,y+28,mint);
    }
  }
  if(t>2.82) {
    const bottom=155-round(6*ease(t,2.82,3.18));
    bubble(p,192,bottom,63,23,cream,false);
    if(reply && mail)type(205,bottom+7,m.id==='practice'?'OK.':'???',berry,2);
    else if(reply) for(let i=0;i<3;i++)heart(p,206+i*17,bottom+11,'#eb6a77');
    else for(let j=0;j<3;j++)oval(212+j*10,round(bottom+11+sin(t*9+j)*2),2,2,berry);
  }
  if(t>4.34 && !mail) {
    const x=round(269+5*sin(t*8)),y=round(174-ease(t,4.34,5.56)*21);
    heart(p,x,y,'#ff90a9');
  }
  box(198,46,20,9,'#222337c2');
  type(200,48,m.id==='pin'?'SHOP':mail?'MAIL':'HOME',cream);
}

function phone(p,m) {
  const {r,line,box,oval,light}=p;
  const {t,actor,variant,night}=m;
  const call=m.id?['support','friend','distance','parentcall'].includes(m.id):
    variant%6===0 || variant%6===4;
  const wave=call?gesture(t,.7,1.45,2.47,3.3):0;
  const tap=call?gesture(t,3.75,4.28,4.75,5.38):gesture(t,.1,.46,1.48,2.5);
  const smile=call?wave>.32 || t>3.1:t>3.74;
  r(0,0,360,240,p.grad(0,190,night?['#262046','#3c365c','#5d3d53']:['#6f4571','#ba7870','#ea8c63']));
  windowView(p,m,21,-4,145,124);
  for(let i=0;i<3;i++) {
    const x=191+i*38,y=[18,11,22][i];
    box(x,y,30,37,ink);r(x+2,y+2,26,33,'#f3d9b8');
    r(x+4,y+4,22,23,['#6082a0','#ce797c','#409496'][i]);
    oval(x+15,y+16,6,6,gold);r(x+10,y-2,9,6,'#dd9b67');
  }
  lamp(p,325,41);
  // An old couch, a throw and the phone charger wound around the arm.
  box(13,127,339,110,ink,14);box(17,130,332,105,'#274c61',12);
  for(let x=28;x<330;x+=81) {
    box(x,129,79,64,'#3b7582',9);r(x+6,133,66,2,'#88b6ae');
    for(let i=0;i<3;i++)box(x+14+i*23,155,6,6,'#21445e',1);
  }
  box(23,186,312,43,ink,8);box(25,188,308,37,'#396477',7);
  r(34,190,291,3,'#628b8b');
  box(39,146,58,53,ink,6);box(41,148,54,49,'#d66e67',5);
  for(let i=0;i<5;i++)line(43,157+i*6,84,150+i*6,'#ffa171',2);
  box(263,180,69,57,'#86618d',7);
  for(let j=0;j<4;j++)r(274+j*12,181,4,54,'#bf8194');
  at(p,110,111,1,()=>{
    limb(p,[11,68],[53,81],[71,116],denim,20);
    limb(p,[-12,72],[20,91],[2,118],'#485a82',21);
    box(-18,50,53,35,ink,7);box(-16,52,49,31,denim,6);
    torso(p,actor);
    const phoneX=round(47+sin(t*2)*2-4*tap),phoneY=round(23+sin(t*3)*2-10*wave);
    at(p,round(4*tap+2*wave),round(sin(t*3)*2+tap*4),1,()=>{
      face(p,actor,{...m,down:round(tap*2),smile,talk:call && t>1.2 && t<3.6 && sin(t*14)>.15});
    });
    arm(p,actor,[15,35],[35,52],[phoneX,phoneY+10]);
    box(phoneX-9,phoneY-18,19,33,ink,3);box(phoneX-7,phoneY-16,15,28,'#665a92');
    r(phoneX-7,phoneY-15,2,26,mint);box(phoneX+1,phoneY-13,5,7,dark,1);r(phoneX+3,phoneY-12,2,2,cream);
    hand(p,actor,phoneX+5,phoneY+11);
    const raised=round(6*sin(t*10)*wave);
    const freeX=mix(mix(12,phoneX-8,tap),-39+raised,wave);
    const freeY=mix(mix(68,phoneY+round(2*sin(t*15)),tap),-3,wave);
    arm(p,actor,[-18,34],[mix(mix(-16,5,tap),-33,wave),mix(mix(63,49,tap),29,wave)],[freeX,freeY],wave>.5);
    light(phoneX-9,phoneY-7,38,'#78efed40');
    line(phoneX,phoneY+14,63,95,ink,3);
    line(phoneX+1,phoneY+14,64,95,'#b3c1cd');
    line(64,95,100,103,'#b3c1cd');
  });
  for(let j=0;j<3;j++) oval(173+j*5,122-j*5,1+j,1+j,'#bbf5edbd');
  if(call)displayCall(p,m);else displayChat(p,m);
  plants(p,320,192);
  books(p,221,224,2);mug(p,249,195,apricot,t);
  light(102,136,82,night?'#82a3ee1e':'#ff967621');
}

// Campus pool. A breaststroke alternates a long underwater reach, a
// wide pull, a breath at the surface and a tucked recovery.
function pool(p,m) {
  const {r,line,oval,box,type,light}=p;
  const {actor,t,night}=m;
  r(0,0,360,240,p.grad(0,240,night?['#17264c','#37627c','#996b8d']:['#6689ae','#c5dfd9','#ffc397']));
  windowView(p,m,13,-21,334,84);
  for(let i=0;i<24;i++)for(let j=0;j<3;j++)
    r(i*15,71+j*10,14,9,j===1?'#70b5bf':'#f1d8ac');
  for(let i=0;i<18;i++) {
    const x=i*22,y=15+round(sin(i*.195)*21);
    line(x,y,x+22,15+round(sin((i+1)*.195)*21),ink,2);
    p.slope(x,y+1,1,16,16,i%2?apricot:cream);
  }
  for(const x of [70,287]) {
    box(x-17,75,35,29,ink);r(x-14,77,29,25,'#36516b');
    type(x-4,83,x<100?'2':'3',cream,2);
  }
  r(0,101,360,139,p.grad(101,125,night?['#459ca1','#346a94','#2f3963']:['#84dfd6','#3c99b1','#2e527d']));
  for(let i=0;i<2;i++) {
    const x=24+i*24;
    box(x,81,12,8,ink);r(x,84,5,39,ink);r(x+1,84,2,38,cream);
    r(x+10,84,3,15,cream);
  }
  for(let i=0;i<4;i++)r(24,105+i*6,27,2,rim);
  for(const d of [-1,1]) {
    const x=d<0?108:252;
    line(x-4,101,x+63*d,240,'#1537656e',9);
    for(let i=0;i<19;i++) {
      const px=round(x+d*i*4),py=105+round(4*i+.17*i*i+sin(i+t*5)*1.6);
      oval(px,py,4+(i>>2),3+(i>>3),'#234c74');
      oval(px,py-2,4+(i>>2),3+(i>>3),i%4<2?'#e34d59':white);
      r(px-3,py-4,5,2,'#fff5b9a2');
    }
  }
  for(let i=0;i<40;i++) {
    const x=round(mod(i*41+sin(t*3+i)*8,372))-8,y=108+i*63%130;
    r(x,y,7+i%17,1+i%2,i%4?'#b4ffff50':'#1f487859');
  }
  const q=mod(t*(m.tired?.43:.56),1);
  const pull=gesture(q,.1,.38,.45,.69),breath=gesture(q,.22,.46,.54,.8);
  const glide=1-gesture(q,.08,.28,.7,.95);
  const x=177+round(6*sin(t*1.6)),y=122+round(m.progress*14-breath*18+glide*6);
  oval(x,y+41,49+round(pull*26),16,'#1348787f');
  at(p,x,y,1,()=>{
    torso(p,actor);
    at(p,0,round(glide*5),1,()=>{
      face(p,actor,{...m,swim:true,down:round(glide*2),talk:breath>.75});
      box(-23,-24,44,17,ink,6);box(-21,-22,40,13,actor.shirt,4);
      r(-14,-24,27,5,actor.shirt);r(-12,-19,29,3,cream);
      r(-22,-1,42,4,ink);
      for(const eye of [-3,12]) {
        box(eye-8,-4,16,13,ink,3);box(eye-6,-2,12,9,'#27658d');
        r(eye-4,-1,7,2,mint);r(eye+1,2,3,2,white);
      }
    });
    for(const d of [-1,1]) {
      const elbow=[d*round(23+17*pull),round(42-14*pull)];
      const handX=d*round(6+54*pull),handY=round(37+21*glide-11*pull);
      arm(p,actor,[d*18,27],elbow,[handX,handY]);
      for(let j=0;j<6;j++) {
        const k=mod(t*3+j*.17,1);
        const splash=Math.round((7+32*pull)*sin(k*PI));
        oval(handX+d*round(k*14),handY+5-splash,1+j%2,2,'#b4f4f3d9');
      }
    }
    const surface=10+round(15*breath-4*glide);
    r(-73,surface,146,71-surface,p.grad(surface,66,['#6eddd9a3','#48acce74','#4080af00']));
    for(let i=0;i<15;i++) {
      const u=i*8-54,v=surface+round(2*sin(i+t*6)+Math.abs(u)*.18);
      r(u,v,6+i%5,2,i%3?'#acffeb':'#f7f9d2');
    }
  });
  light(x,133,85,'#b0eff91a');
}

// The laundry order is already folded at pickup. Scheduled laundry is
// the student folding the last shirt in front of two spinning machines.
function laundry(p,m) {
  const {r,box,oval,line,type,light}=p;
  const {t,actor}=m;
  const service=m.id==='wash';
  r(0,0,360,240,p.grad(0,192,['#232947','#437582','#84a89a']));
  for(let i=0;i<24;i++)r(i*16,0,2,138,'#1b385453');
  box(116,24,128,26,ink,4);box(119,26,122,21,'#385768');
  type(132,31,service?'WASH  N FOLD':' SPIN CYCLE ',cream,2);
  for(const x of [58,180,302]) {
    box(x-58,58,116,124,ink,5);box(x-55,61,110,120,'#82a7b3',3);
    r(x-54,62,107,19,'#b2d8d0');r(x-53,82,106,5,'#52778e');
    box(x-40,67,31,8,'#365071',1);r(x-38,68,25,2,rim);
    box(x+9,65,41,12,dark);type(x+14,69,'0'+String(8-Math.floor(m.progress*6)),mint);
    oval(x+41,71,4,4,apricot);
    oval(x,132,44,44,ink);oval(x,132,41,41,cream);
    oval(x,132,37,37,'#587491');oval(x,132,33,33,'#223451');
    for(let i=0;i<6;i++) {
      const a=i/6*tau+t*(x<180?2.3:-1.6);
      oval(x+round(20*cos(a)),132+round(20*sin(a)),10,10,[apricot,'#8294c0',mint,cream,'#aa728d',gold][i]);
    }
    oval(x,132,32,32,'#3777a768');line(x-26,129,x-4,108,'#d7fcec8c',5);
    line(x-22,140,x+7,111,'#d7fcec82',2);
  }
  lamp(p,53,18);lamp(p,304,18);
  const pick=gesture(t,.22,1.31,2.1,3.39),fold=ease(t,2.13,3.52);
  const y=99+round((1-pick)*7+fold*2*sin(3*t)),spread=round(13+(service?20:21*pick));
  const x=175+round(17*fold),hy=164-round(pick*(service?25:47));
  at(p,x,y,1,()=>{
    torso(p,actor);face(p,actor,{...m,down:1,smile:pick>.9});
  });
  table(p,158);
  for(const d of [-1,1])arm(p,actor,[x+d*19,y+30],[x+d*36,156],[x+d*spread,hy]);
  if(service) {
    for(let i=0;i<4;i++) {
      box(x-34,hy-19+i*9,70,12,ink,3);box(x-32,hy-18+i*9,66,9,[cream,mint,'#c15e6b',gold][i]);
      r(x-26,hy-16+i*9,14,2,'#ffffff6c');
    }
    r(x-4,hy-17,9,36,cream);r(x,hy-13,2,13,berry);
  } else {
    const w=round(spread*.78),len=round(14+30*pick);
    box(x-spread,hy-2,2*spread,15,ink);box(x-spread+2,hy,2*spread-4,11,'#cc5764');
    box(x-w,hy,2*w,len,ink);r(x-w+2,hy,2*w-4,len-2,'#f77a69');
    r(x-6,hy,11,4,cream);r(x-w+3,hy+len-6,2*w-6,2,'#ffb188');
    if(pick>.56)heart(p,x,hy+16,cream);
  }
  for(const d of [-1,1])hand(p,actor,x+d*spread,hy);
  box(48,162,70,41,ink,5);box(51,164,64,36,mint,4);
  for(let i=0;i<5;i++)r(57+i*11,173,6,19,'#326974');
  for(let i=0;i<4;i++)oval(66+i*10,161-i%2*4,11,8,i%2?apricot:cream);
  r(47,165,73,4,'#ceedd6');
  // One sock always gets left behind.
  box(266,170,15,26,ink);box(252,185,29,13,ink);r(268,172,11,24,gold);r(254,187,23,9,gold);r(268,173,11,4,cream);
  light(187,121,115,m.night?'#6c73da26':'#ffb16b29');
}

// The controller also supplies the underlying appointment when there is
// one. A bought bowl of noodles must never turn into a coffee date.
export function lifeFrame(p,s,{kind,t=0,progress=0,variant=0,night=false,season='fall',stress=false,tired=false,id,start,ref,store,weather,tote}) {
  const invited=id==='dinner' && s.journey?.pages && friendPage(s,'soup')?.ref;
  const student=ref!=null && s.peers?.find(u=>u.id===ref);
  const contact=ref!=null && s.contacts?.find(u=>u.id===ref);
  const companion=id==='practice'?s.advisor:id==='exchange'?contact||student:student||contact;
  const peer=companion || (invited && s.peers?.find(u=>u.id===invited)) || tableGuest(s);
  const home=['parentcall','call'].includes(id)||id==='friend' && !companion;
  const family=['date','distance'].includes(id)?'Partner':home?'Parent':undefined;
  const actor=appearance(s.player?.name),friend=appearance(family?family+' · '+s.seed:peer?.name || 'Friday · '+s.seed);
  const rain=weather?.rain??(season!=='winter' && variant%3===2);
  if(weather) season=weather.leaf;
  const m={kind,t,progress,variant,night,season,stress,tired,actor,friend,rain,weather,id,start,companion:!!companion,
    tote,shop:id==='groceries'?(storeById(store)||neighborhoodStore(s)):undefined,
    price:id==='bowl'||id==='dinner'?s.journey?.purchases?.findLast(item=>item.id===id)?.price:undefined,
    cat:s.flags?.cat,dog:s.flags?.dog};
  p.ctx.save();
  if(id==='swim' || id==='pool')pool(p,m);
  else if(id==='wash' || id==='laundry')laundry(p,m);
  else if(id==='pantry'||id==='mealprep'||id==='groceries'||kitchenSigns[id])foodCounter(p,m);
  else if(id==='carcare')carcare(p,m);
  else if(id==='storytime'||id==='archive'||id==='call')album(p,m);
  else if(id==='film'||id==='choir')auditorium(p,m);
  else if(kind==='meal'||id==='date')meal(p,m);
  else if(kind==='walk')walk(p,m);
  else if(kind==='shift')shift(p,m);
  else if(kind==='phone'||id==='sofa')phone(p,m);
  else rest(p,m);
  const edge=p.ctx.createRadialGradient(180,120,88,180,120,219);
  edge.addColorStop(0,'#100d2600');
  edge.addColorStop(1,night?'#100d2685':'#100d2659');
  p.r(0,0,360,240,edge);
  p.ctx.restore();
}
