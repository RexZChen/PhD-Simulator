import { paint } from './pixel-campus.js';
import { vista,falling,roadsideTree } from './town-art.js';
import { stillMode } from './reel.js';
import { townWeather } from '../data/campus-weather.js';
import { isRide } from '../data/errands.js';

const ink='#141831',blue='#355575',glass='#b2eeee',paper='#fff2ca',red='#fc6555',amber='#ffb23d',mint='#55e1bd';
const round=Math.round;
function wheel(p,x,y,t,n) {
  const {oval,r}=p;
  oval(x,y,n,n,ink);
  oval(x,y,n-3,n-3,'#686d87');
  oval(x,y,2,2,glass);
  const a=12*t;
  for(let i=0;i<3;i++) r(x+round(Math.cos(a+2.094*i)*(n-4))-1,y+round(Math.sin(a+2.094*i)*(n-4))-1,2,2,paper);
}
function face({box,r},x,y,cap) {
  box(x-6,y-8,12,13,ink);
  box(x-4,y-5,10,9,'#ebab77',1);
  r(x+3,y-3,2,3,ink);
  r(x-5,y-7,4,7,ink);
  r(x-6,y-8,12,3,cap);
  r(x-6,y-6,15,2,cap);
}
function cab(p,t) {
  const {r,box,slope,line,type,oval}=p;
  oval(0,0,66,4,'#10193198');
  r(51,-19,20,6,'#ffd97855');
  slope(-3,-48,85,54,24,ink);
  slope(-3,-45,79,51,21,amber);
  slope(-3,-43,73,48,18,glass);
  slope(-3,-42,70,46,16,blue);
  face(p,12,-32,'#99523b');
  face(p,-19,-31,mint);
  r(-6,-45,4,20,ink);
  line(-33,-42,-23,-42,paper,2);
  line(15,-42,24,-42,paper,2);
  box(-12,-55,23,10,ink);
  box(-11,-54,21,8,paper,1);
  type(-8,-53,'UBRO',ink);
  box(-60,-27,120,23,ink,5);
  box(-58,-25,116,18,'#c35f34',4);
  box(-58,-25,116,14,amber,4);
  r(-55,-25,110,3,'#ffe479');
  for(let i=-5;i<5;i++) r(i*4,-19+(i%2===0?0:4),4,4,ink);
  r(-5,-27,1,18,'#b65528');
  r(-61,-19,7,6,red);r(52,-21,8,7,paper);
  r(50,-10,10,3,glass);
  wheel(p,36,-8,t,10);
  wheel(p,-37,-8,t,10);
}
function scooter(p,t,grocery) {
  const {r,box,line,oval}=p;
  oval(0,0,47,3,'#13132698');
  wheel(p,-25,-10,t,10);wheel(p,27,-10,t,10);
  box(-38,-27,39,13,ink);box(-36,-25,35,10,red);
  r(-20,-14,44,5,ink);r(-12,-14,33,3,red);
  line(25,-13,17,-43,ink,5);line(24,-14,19,-37,red,4);
  box(15,-43,12,8,ink);r(23,-42,4,6,paper);
  box(-26,-32,23,6,ink);
  const y=round(Math.sin(11*t));
  box(-17,-51+y,20,23,ink,4);box(-15,-49+y,16,18,'#62d1cc',3);
  line(-5,-45+y,9,-38,blue,4);r(8,-38,11,4,ink);
  line(-7,-31,6,-27,ink,6);r(6,-26,5,11,ink);r(6,-18,9,3,paper);
  face(p,-5,-55+y,red);
  box(-14,-66+y,17,8,ink,3);box(-13,-65+y,15,7,red);
  r(-9,-64+y,6,2,paper);
  const color=grocery?mint:amber;
  box(-44,-52,26,26,ink);
  r(-42,-50,22,22,color);
  r(-42,-45,22,3,ink);r(-33,-45,6,6,paper);
  if(grocery) {
    r(-41,-58,7,9,'#2c8750');r(-34,-55,7,5,'#96dd54');
    line(-25,-54,-21,-62,amber,4);
    r(-25,-56,4,2,paper);
  } else {
    // Steam
    for(let i=0;i<3;i++) r(-38+i*6,-58-round((t*12+i*4)%10),2,5,'#fff6dba3');
  }
}

// The phone receipt and the campus film share the same street, weather,
// driver, vehicle and misadventure. No time advances while the app is open.
export function errandFrame(p,s,{order:o,t=0,progress=1}) {
  const {ctx,r,box,line,type}=p;
  const w=townWeather({...s,program:{id:o.school}},o);
  const h=ctx.canvas.height,width=ctx.canvas.width;
  const wide=h>160;
  const ride=isRide(o),road=h-(wide?64:32),v=1-(1-Math.min(1,progress))**2.5;
  const pan=round(124*v);
  vista(p,w,t,width,road+9,pan);
  r(0,road,width,h-road,w.dark?'#27253f':'#474864');
  r(0,road,width,4,w.cover?'#e7f2fe':'#a098a0');
  r(0,road+4,width,3,ink);
  for(let i=0;i<10;i++) r(i*49-round(232*v)%49,h-9,24,3,'#ffecb6');
  if(wide) {
    roadsideTree(p,w,130-pan,road,70,t,3);
    roadsideTree(p,w,405-pan,road,78,t,1);
  }
  const detour=o.result==='detour' || o.result==='lost';
  const x=width-41+round((1-v)*164);
  r(x-2,road-72,5,73,ink);r(x,road-70,2,68,paper);
  box(x-33,road-71,66,23,ink);
  box(x-31,road-69,62,19,detour?'#aa3a37':'#166257');
  const label=detour?'OOPS':o.place==='clinic'?'CARE':o.place==='lab'?'LAB':o.place==='market'?'SHOP':'HOME';
  type(x-27,road-65,label,paper,2);
  line(x+13,road-60,x+24,road-60,paper,2);
  for(const d of [1,-1]) line(x+20,road-60-4*d,x+24,road-60,paper,2);
  ctx.save();
  ctx.translate(round(width*(.17+.38*v)),h-(wide?20:13));
  if(wide) ctx.scale(1.48,1.48);
  ride?cab(p,t):scooter(p,t,o.store);
  if(o.result && progress>.53 && (detour || o.result==='chatty' || ride && o.tip>=6 || o.result==='wrong')) {
    const y=round(Math.sin(t*5)*2)-82;
    box(15,y,38,21,ink);box(17,y+2,34,17,paper);
    line(23,y+18,18,y+23,paper,3);
    type(23,y+5,detour?'GPS':o.result==='chatty'?'PHD':o.result==='wrong'?'HUH':'TIP',ink,2);
  }
  ctx.restore();
  falling(p,w,t,width,h);
}

export function paintDash(root,s,ui,settings) {
  const canvas=root.querySelector('canvas[data-errand]');
  if(!canvas) return;
  const order=s.journey.errands[ui.dashIndex];
  if(!order) return;
  const move=ui.dashMotion && !stillMode(settings);
  ui.dashMotion=false;
  const start=performance.now();
  let last=-1;
  const tick=now=>{
    if(!canvas.isConnected) return;
    const t=move?Math.min((now-start)/1000,2.4):2.4;
    if(t-last>.055 || t===2.4) {
      last=t;
      errandFrame(paint(canvas,s.seed+order.note),s,{t,order,progress:t/2.4});
    }
    if(t<2.4) requestAnimationFrame(tick);
  };
  tick(start);
}
