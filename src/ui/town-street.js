import { appearance } from './avatars.js';
import { vista,falling,roadsideTree } from './town-art.js';

const {round,sin,cos,abs,PI}=Math;
const ink='#181c35',cream='#ffedcd',gold='#ffd46c',brick='#c55746';
const pennant={navy:'#354989',slate:'#49638e',red:'#bd3c4b',gold:'#ae571e',teal:'#157a74',cream:'#755577'};

function sign(p,w,color,t,x) {
  const {r,box,type,light}=p;
  const beacon=w.dark || w.rain || w.light==='evening',cap=w.cover?'#ebf3ff':cream;
  const y=68;
  r(x-3,y,6,131,ink);r(x-1,y,1,126,'#7a728b');
  box(x-8,188,16,13,ink);
  p.slope(x,50,27,3,12,ink);r(x-13,61,26,3,cap);r(x-10,64,20,19,ink);
  r(x-7,65,14,15,beacon?'#ffe9a8':'#c3c4ac');
  r(x-1,65,2,15,ink);
  if(beacon) {
    light(x,72,48,'#ffb25089');light(x,72,25,'#ffc45c8d');
    light(x,189,37,'#ffb25040');
  }
  r(x-6,91,36,3,ink);
  const a=round((w.windy?3:1)*sin(2*t));
  for(let i=0;i<24;i++) {
    const dx=x+5+i;
    r(dx,94,1,47-abs(12-i)*.54+a+i%3,color);
    if(i>1 && i<22)r(dx,95,1,1,gold);
  }
  type(x+10,104,w.town.state,cream,2);
  r(x+11,119,12,2,gold);
}
function shuttle(p,x,t,w,color) {
  const {r,box,type,oval,line,light}=p;
  const y=125+round(sin(t*11));
  oval(x+78,182,89,6,'#11153175');
  for(const a of [23,132]){
    oval(x+a,172,11,11,ink);oval(x+a,172,7,7,'#8e92a5');oval(x+a,172,4,4,ink);
    const q=t*9;
    line(x+a+3*cos(q),172+3*sin(q),x+a-3*cos(q),172-3*sin(q),cream);
  }
  box(x,y,158,47,ink,5);box(x+2,y+2,153,41,color,4);
  r(x+4,y+2,149,3,cream);r(x+32,y-4,38,5,ink);r(x+35,y-3,32,2,'#9097b0');
  r(x+2,y+31,153,8,cream);
  r(x+2,y+30,153,1,gold);
  type(x+69,y+33,'CAMPUS',color);
  for(let i=0;i<7;i++) {
    const a=x+5+i*19;
    r(a,y+7,19,21,ink);r(a+2,y+9,16,17,w.dark?'#ffbf6c':'#88c1cd');
    if(i%3!==0){
      oval(a+9,y+19,4,4,'#61516b');r(a+4,y+23,11,3,'#48405c');
    }
    r(a+3,y+10,13,2,'#fefffa89');
    line(a+11,y+10,a+3,y+23,'#fff9d764',2);
  }
  box(x+136,y+6,19,23,ink);
  r(x+138,y+8,15,7,'#394662');type(x+141,y+9,'6C',gold);
  r(x+138,y+16,16,10,'#427e9f');
  r(x+155,y+10,5,7,ink);r(x+149,y+32,8,4,cream);r(x+1,y+34,4,4,'#ff6352');
  if(w.dark)light(x+156,y+35,20,'#ffdf7194');
  if(w.rain)r(x+38,184,80,2,'#ffa45e71');
}

function student(p,s,w,x,y,t,move) {
  const {ctx,r,line,box,oval}=p;
  const {skin,hair,shirt,h}=appearance(s.player?.name||'student');
  const phase=t*6.2,swing=sin(phase),lift=round(2*abs(swing)*move);
  const cold=w.temp<7,coat=cold?'#cd5a3f':shirt;
  oval(x-10,y,33,4,'#1c18396b');
  ctx.save();ctx.translate(round(x),y);
  // A grounded foot stays down until the other leg has passed it.
  for(const side of [-1,1]) {
    const foot=round(side*(3+9*swing*move)),heel=-round(Math.max(0,side*cos(phase))*6*move);
    const knee=round(foot*.41+4+side*2);
    line(side*3,-23-lift,knee,-13,ink,7);
    line(knee,-13,foot,heel-6,ink,6);
    line(knee+1,-13,foot+1,heel-6,side===1?'#42648c':'#24375b',3);
    r(foot-1,heel-4,11,5,ink);r(foot,heel-3,8,2,cream);
  }
  const suitcase=round(-37+2*move*swing);
  line(suitcase+6,-21,-15,-30-lift,ink,4);line(suitcase+6,-21,-15,-30-lift,'#be9c95',1);
  box(suitcase-8,-25,19,23,ink);box(suitcase-6,-23,15,19,'#398f93');
  r(suitcase-3,-22,2,17,'#88ded0');r(suitcase+2,-17,6,5,gold);
  for(const a of [-4,6])oval(suitcase+a,-2,2,2,ink);
  ctx.translate(0,-lift);
  box(-21,-45,15,23,ink,4);box(-19,-43,12,18,'#af503d',2);r(-19,-34,11,3,gold);
  box(-11,-48,24,29,ink,4);box(-9,-47,20,25,coat,3);
  r(-8,-44,3,18,'#ffcea95c');r(5,-40,1,17,ink);
  line(-7,-41,-16,-31,ink,6);line(-6,-40,-15,-31,coat,4);oval(-14,-29,3,3,skin);
  // Turning to look up at a lit window or a passing shuttle.
  const glance=round(sin(t*1.72));
  ctx.save();ctx.translate(0,glance);
  box(-11,-67,24,24,ink,4);box(-8,-65,20,20,skin,4);
  box(-13,-69,25,10,ink,3);box(-12,-68,23,8,hair,2);r(-11,-62,6,13,hair);
  r(-10,-67,10,1,'#ffcf8377');r(-1,-62,7,4,hair);
  const style=(h>>>9)%6;
  if(style===1||style===2)box(-13,-62,5,19,hair);
  if(style===2)oval(-10,-69,6,6,hair);
  if(style===3)for(let i=-1;i<3;i++)oval(i*6-1,-65,5,4,hair);
  if(style===4){box(-10,-68,22,10,skin,4);r(-11,-62,3,7,hair);}
  if(cold) {
    box(-12,-72,23,11,ink,4);box(-10,-71,20,8,coat,3);
    r(-14,-65,27,5,gold);oval(0,-73,4,4,gold);
  }
  const blink=t%3.7<.125;
  for(const a of [0,8]){
    r(a,-54,2,blink?1:3,ink);
    if((h>>>12)%3===0) {
      r(a-2,-55,6,1,ink);r(a-2,-50,6,1,ink);
      r(a-2,-55,1,5,ink);r(a+4,-55,1,5,ink);
    }
  }
  r(4,-47,4,1,ink);r(-4,-49,3,1,'#d05a4d');
  ctx.restore();
  if(cold||w.windy) {
    r(-12,-46,25,5,ink);r(-11,-45,23,3,gold);
    for(let i=0;i<18;i++)r(-10-i,-45+3*sin(t*4-i/3),1,4,gold);
  }
  const wrist=w.rain?17:round(13-8*move*swing);
  line(8,-38,12,-30,ink,7);line(9,-38,13,-30,coat,5);
  line(12,-30,wrist,-28,ink,6);line(13,-30,wrist,-28,coat,4);oval(wrist+3,-26,3,3,skin);
  if(w.rain) {
    r(20,-83,2,58,ink);r(18,-91,3,10,ink);
    for(let i=-39;i<=39;i++) {
      const top=round(-88+i*i*.0115);
      r(i+8,top,1,-67-top,ink);
      r(i+8,top+2,1,-69-top,abs(i)>26?'#bc3e4e':'#f98b4e');
    }
    r(-16,-67,4,3,ink);r(26,-67,4,3,ink);
  }
  ctx.restore();
}

// Animated local postcard and arrival sequence. The bus travels across
// the far lane. The student's suitcase remains on the sidewalk.
export function postcard(p,s,w,t,{arrival=false,travel=0}={}) {
  const {r,oval,line}=p;
  const shade=w.dark?'#222847':w.rain?'#4b536b':'#5a465f';
  const color=pennant[s.program?.crest?.c1]||'#316777';
  const pan=arrival?travel*82:10+9*sin(t*.4);
  vista(p,w,t,360,168,pan,arrival?182:0);
  r(0,151,360,89,shade);
  r(0,151,360,4,ink);r(0,155,360,2,w.cover?'#fff5dc':'#cc856d');
  for(let j=0;j<13;j++) r(j*37-round(pan)%37,169,18,2,'#f8cb86');
  r(0,183,360,57,ink);
  const floor=w.cover?(w.dark?'#788eaa':'#ced7e5'):w.dark?'#3e3959':w.rain?'#626280':'#b37165';
  r(0,187,360,52,floor);
  for(let j=0;j<4;j++) {
    const y=188+j*15;
    r(0,y,360,1,'#201e405d');
    for(let i=0;i<11;i++) {
      const x=round(i*50-pan*1.14)-38+j%2*26;
      line(x,y,x+(x-180)*.06,y+15,'#201e405d');
    }
  }
  if(w.rain || w.cover)for(let i=0;i<18;i++){
    const x=(i*93+6)%360,y=191+i*39%46;
    oval(x,y,8+i%14,2,w.cover?'#f7faffc4':'#99b6d480');r(x+3,y,8,1,cream);
  }
  roadsideTree(p,w,32-round(pan*.29),184,108,t,0);
  roadsideTree(p,w,344-round(pan*.13),187,91,t,1);
  const bus=arrival?round(120+420*travel):round(((t*72+38)%1060)-165);
  if(bus<362) shuttle(p,bus,t,w,color);
  sign(p,w,color,t,arrival?266-round(40*travel):280);
  const x=arrival?round(98+99*travel):round(177+14*sin(.42*t));
  student(p,s,w,x,216,t,arrival?Math.max(.06,cos(travel*PI*.5)):abs(cos(.42*t))*.4);
  // Small objects are closer to the camera. They cross the frame faster.
  for(let i=0;i<16;i++) {
    const xx=(i*57+68-round(pan*1.6)+420)%457-36,y=237+round(3*sin(i));
    if(xx>92 && xx<266)continue;
    oval(xx,y,25,10,ink);r(xx-10,y-9,11,2,w.cover?cream:'#4b6072');
  }
  if(w.light==='evening')r(0,0,360,240,'#ff68220c');
  if(w.dark)r(0,0,360,240,'#13123924');
  falling(p,w,t,360,240);
}
