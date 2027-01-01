// A 334px world leaves room for the airmail border. Work on an
// unwrapped strip of ocean, then clip copies at the date line. The
// aircraft follows the tangent, even on a short hop in the same city.
const width=334;
export const project=([lon,lat])=>[Math.round(180+lon*width/360),Math.round(104-lat*1.08)];
const shortest=d=>d>width/2?d-width:d<-width/2?d+width:d;
export function routeView({from,to},close=false) {
  const [x,y]=project([from.lon,from.lat]);
  const [ex,ey]=to.unplaced?[x+(x<180?113:-113),y+53]:project([to.lon,to.lat]);
  const dx=shortest(ex-x),dy=ey-y;
  const length=Math.hypot(dx,dy);
  const zoom=close?Math.min(3.2,237/Math.max(1,Math.abs(dx)),91/Math.max(1,Math.abs(dy))):1;
  const mx=x+dx/2,my=y+dy/2;
  const at=(u,v)=>close?[180+shortest(u-mx)*zoom,98+(v-my)*zoom]:[u,v];
  // A short trip nearly due north needs a bend to the side. If the
  // endpoints project to the same pixel, draw a small departure loop.
  const loop=length*zoom<(close?24:6);
  const arc=Math.min(close?55:46,Math.sqrt(length*zoom)*(close?4.8:3.2));
  const [ax,ay]=at(x,y);
  const lift=close?arc:Math.min(arc,Math.min(y,ey)-9);
  const bow=Math.abs(dy)>Math.abs(dx)*.8?(ax<180?1:-1)*lift*.85:0;
  function point(t) {
    if(loop) {
      const a=t*Math.PI*2;
      const r=close?31:7;
      return [ax+dx*t*zoom+r*Math.sin(a),ay+dy*t*zoom-r*(1-Math.cos(a))];
    }
    return [ax+dx*zoom*t+4*t*(1-t)*bow,ay+dy*zoom*t-4*t*(1-t)*lift];
  }
  const pos=t=>{
    const [u,v]=point(t);
    const [u1,v1]=point(t+.001);
    return [u,v,Math.atan2(v1-v,u1-u)];
  };
  return {at,pos,zoom,steps:Math.ceil(loop?(close?200:45):Math.max(24,length*zoom+2*lift)),wrap:!close};
}

export function jet(p,x,y,angle,z=1) {
  const {ctx,r,box,light}=p;
  light(x,y,15*z,'#ffec9f85');
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(angle);
  ctx.scale(z,z);
  for(const [color,d] of [['#0c1833',1],['#fff5cf',0]]) {
    box(-8-d,-2-d,17+2*d,5+2*d,color);
    r(9,-1-d,2+d,3+2*d,color);
    for(const dir of [-1,1]) {
      for(let j=2;j<=9;j++) r(3-Math.ceil(j*.85)-d,dir*j-(dir<0?d:0),6-Math.floor(j*.38)+2*d,1+d,color);
      r(-9-d,dir*4-(dir<0?d:0),3+2*d,3+d,color);
      r(-8-d,dir*3-(dir<0?d:0),4+2*d,2+d,color);
    }
  }
  r(-9,0,9,1,'#ff7754'); r(6,-1,2,3,'#265581');
  r(-7,1,13,1,'#f9c484');r(-6,-2,11,1,'#fff');
  for(const d of [-1,1]) {
    r(-5,d===1?8:-9,3,2,'#ff7258');
    r(1,d===1?5:-5,3,1,'#95c7d7');r(-9,d===1?4:-4,2,1,'#ff7357');
  }
  ctx.restore();
}

function miniBus(p,x,y,wide) {
  const {ctx,r}=p;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  if(!wide)ctx.scale(.58,.58);
  r(-12,-7,24,14,'#122440'); r(-11,-6,22,12,'#ffc25c');
  for(let k=-9;k<=6;k+=5) r(k,-4,4,5,'#2c506a');
  r(7,3,4,2,'#fffada');
  for(const u of [-7,6]) {
    r(u-2,4,5,5,'#122440');r(u-1,5,3,3,'#d7f0e9');
  }
  ctx.restore();
}

export function flightLine(p,view,t,{plane=true,lit=true,wide=false,home=false,shuttle=false}={}) {
  const {ctx,r}=p;
  const tint=home?'#8ff5d9':wide?'#fff5bf':'#ffce75';
  ctx.save();
  if(view.wrap) {
    ctx.beginPath();ctx.rect(13,6,width,160);ctx.clip();
  }
  const copies=(x,draw)=>{
    draw(x);
    if(view.wrap) {
      if(x<33) draw(x+width);
      if(x>327) draw(x-width);
    }
  };
  for(let n=0;n<view.steps;n+=(wide?1:3)) {
    const f=n/view.steps,done=f<=t;
    if(!done && !wide) break;
    if((!done || !lit) && n%5>1) continue;
    const [x,y]=view.pos(f);
    copies(x,u=>{
      if(wide && done) r(u-1,y-1,4,4,'#10274877');
      r(u,y,wide?2:lit?2:1,wide?2:1,!lit?'#a1c8e3cc':done?tint:'#cbe9fc88');
    });
  }
  if(plane) {
    const [x,y,a]=view.pos(t);
    copies(x,u=>shuttle?miniBus(p,u,y,wide):jet(p,u,y,a,wide?1.55:.77));
  }
  ctx.restore();
}

export function burst(p,x,y,rise,color) {
  if(rise<0 || rise>=1) return;
  for(let i=0;i<14;i++) {
    const a=2*Math.PI*i/14;
    const d=(i%2===0?36:25)*(1-(1-rise)**2);
    const dx=Math.cos(a),dy=Math.sin(a);
    const k=1+Math.floor((1-rise)*2);
    p.line(x+d*dx,y+d*dy,x+(d+8*(1-rise))*dx,y+(d+8*(1-rise))*dy,i%3?color:'#fff5dd',k);
  }
}
