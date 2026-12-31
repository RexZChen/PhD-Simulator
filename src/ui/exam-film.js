// Four short films, all shot from the same side of the door. The clocks in
// here run in seconds of screen time. Seeking never changes a simulation.
import { appearance } from './avatars.js';
import { chair, readers } from '../data/oral.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';

const ink='#101327', night='#22203e', cream='#fff2cd', brass='#efac56';
const red='#e7374d', sun='#ffce6b', sea='#8aefe9', plum='#4b2e49';
const round=Math.round, sin=Math.sin, cos=Math.cos;
const mix=(a,b,f)=>round(a+(b-a)*f);
const part=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
function ease(t,a,b) {
  const u=part(t,a,b);
  return u*u*(3-2*u);
}
const pulse=(t,a,b)=>sin(part(t,a,b)*Math.PI);

// Convex shapes only. Horizontal runs keep diagonal edges square even on a
// large display. All motion is recomputed from the current playhead.
function fill(p,points,color) {
  const n=points.length;
  let low=270,high=0;
  for(const [,y] of points) { low=Math.min(low,y);high=Math.max(high,y); }
  for(let y=Math.max(0,Math.ceil(low));y<Math.min(270,high);y++) {
    let l=360,r=0;
    for(let i=0;i<n;i++) {
      const [a,b]=points[i],[c,d]=points[(i+1)%n];
      if((b>y)===(d>y)) continue;
      const x=round(a+(c-a)*(y-b)/(d-b));
      l=Math.min(l,x);r=Math.max(r,x);
    }
    if(r>l) p.r(l,y,r-l,1,color);
  }
}
function specks(p,t,x,y,w,h,tint) {
  for(let i=0;i<27;i++) {
    const u=(i*67%137)/137,v=(i*31%97)/97;
    p.r(x+u*w+4*sin(t+i),y+(v*h+h-3*t)%h,i%5?1:2,1,tint);
  }
}

function sleeve(p,who,x,y,u,v,size=18) {
  const {line,oval}=p;
  const half=size>>1,shade=appearance(who).shirt;
  for(const [w,c] of [[half+2,ink],[half,shade]]) {
    line(x-w,y-w,u-w,v-w,c,w*2);
    oval(x,y,w,w,c);oval(u,v,w,w,c);
  }
  line(x,y-half+2,u,v-half+2,'#ffdea342',2);
  line(x,y+half-4,u,v+half-4,'#29132e53',3);
}
function face(p,portrait,who,x,y,k,left,smile,blink=false) {
  const {r}=p,{skin}=appearance(who);
  portrait(p,who,x,y,k,left);
  const patch=(a,b,w,h,c)=>r(x+(left?-a-w:a)*k,y+b*k,w*k,h*k,c);
  patch(1,4,7,3,skin);
  if(smile) {
    patch(1,4,6,2,'#7b3442');patch(2,5,4,2,'#7b3442');patch(2,4,4,1,cream);
  } else patch(2,5,4,1,'#763444');
  if(blink) for(const i of [-1,7]) {
    patch(i,-2,2,3,skin);patch(i-1,0,4,1,ink);
  }
}

const halls={
  prelim:['#162643','#538999','#dfa071','#a55b4b','#682f46'],
  proposal:['#302146','#966790','#f4bd86','#915060','#432e4a'],
  defense:['#61324e','#cc8370','#ffe38f','#985243','#723644'],
  welcome:['#192443','#56718c','#ffdc78','#a65843','#542d48'],
};

function hall(p,kind,t) {
  const {r,box,oval,line,light,grad}=p;
  const [base,wall,glow]=halls[kind];
  r(0,0,360,270,grad(0,255,[base,wall,wall,night]));
  r(0,159,360,79,base); r(0,159,360,4,ink);r(0,159,360,1,'#ffefa566');
  for(let i=0;i<22;i++) {
    r(i*17,162,2,75,'#160d2788');r(i*17+2,162,1,75,'#fcebd92b');
  }
  r(0,228,360,12,ink);r(0,230,360,3,base);
  r(0,240,360,30,grad(240,30,[base,night]));
  for(let i=-5;i<5;i++)line(158+i*50,240,158+i*77,269,'#11153199');
  r(0,251,360,1,'#888fad54');
  light(159,52,170,'#fae2ad36');
  // The corkboard and its overlapping invitations have been here for years.
  box(-19,38,64,102,ink,3);r(0,40,42,96,'#774050');r(0,43,39,90,'#ac7056');
  for(const [x,y,c] of [[1,49,cream],[11,82,'#a8e1de'],[-8,103,glow]]) {
    r(x+1,y+2,25,30,'#30183391');r(x,y,25,30,c);
    r(x+4,y+6,15,3,'#765563');r(x+4,y+12,12,1,plum);r(x+4,y+16,16,1,plum);
    oval(x+13,y+1,2,2,'#b23350');r(x+12,y,2,1,'#ffc588');
  }
  r(272,0,3,228,'#21152f4f');r(277,0,1,228,'#ffe9b657');
  r(53,8,207,235,ink);r(56,10,200,232,'#6d4550');
  r(59,12,194,228,'#bc7a56');r(61,14,191,228,'#392332');
  r(62,16,189,225,ink);r(66,34,182,206,night);
  r(56,240,202,5,'#402638');r(60,241,192,1,brass);
  r(66,237,182,3,glow);
  fill(p,[[66,241],[248,241],[275,270],[32,270]],glow+'30');
  if(kind!=='welcome') light(171,237,54,glow+'3b');
  // Second hand and the student disagree on the duration of a second.
  oval(309,47,24,24,ink);oval(309,46,22,22,'#bb7455');
  oval(309,46,20,20,cream);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    r(308+round(17*cos(a)),45+round(17*sin(a)),2,2,plum);
  }
  const angle=(kind==='prelim'?5:kind==='proposal'?2:1.6)+Math.floor(t)*Math.PI/30;
  line(309,46,300,42,night,2);line(309,46,313,32,night,2);
  line(309,46,309+round(16*sin(angle)),46-round(16*cos(angle)),red);
  oval(309,46,2,2,plum);
}

function door(p,kind,t,open) {
  const {r,oval,box,type,light,line,grad}=p;
  const [,,glow,wood,low]=halls[kind],w=mix(182,29,open);
  // Perspective compression about the fixed left hinge. The far edge of the
  // door retreats into the room, taking its handle and ribbed glass with it.
  const X=x=>66+round(w*x/182),Y=(x,y)=>34+y+round(26*open*x/182*(1-y/102));
  const panel=(x,y,z,h,c)=>fill(p,[[X(x),Y(x,y)],[X(z),Y(z,y)],[X(z),Y(z,y+h)],[X(x),Y(x,y+h)]],c);
  panel(0,0,182,204,grad(34,204,[low,wood,low,'#38243a']));
  panel(4,4,7,196,'#fea26654');panel(172,4,177,196,'#3b1a3480');
  panel(12,135,169,61,'#2c1b35a9');panel(16,138,165,55,low);panel(16,192,165,2,'#fc98554a');
  panel(16,12,166,108,ink);panel(19,15,163,102,'#b97353');
  panel(21,17,161,98,grad(48,100,[glow,'#f29a64','#98515d']));
  if(open<.8) {
    const a=1-open*.85;
    for(const [i,x] of [50,92,134].entries()) {
      const y=Y(x,65+(i%2?7:0))+round(2*sin(t*3+i*5))-round(ease(t,.18,.84)*14)*(kind==='welcome'&&i===2);
      const u=X(x)+round(2*sin(i+t*2));
      oval(u,y,round(13*a),15,'#65344caa');
      oval(u,y+25,round(20*a),12,'#65344caa');
    }
  }
  for(let i=22;i<160;i+=5)panel(i,17,i+2,98,'#fff5b733');
  panel(24,18,159,21,'#fff9c32e');
  panel(178,0,182,204,'#170e2f');
  if(open>.05) {
    line(X(182),Y(182,0),X(182),Y(182,204),sun,3);
    line(X(182)+3,Y(182,0),X(182)+3,Y(182,204),low,3);
  }
  const x=X(162),y=Y(162,138);
  const turn=kind==='welcome'?pulse(t,.67,1.7):0;
  box(x-7,y-13,14,33,ink,2);box(x-5,y-12,10,30,'#a46045');
  r(x-5,y-11,9,2,sun);oval(x,y+9,2,2,ink);r(x-1,y+10,2,4,ink);
  const end=mix(x-29,x-9,open),v=y+round(11*turn);
  for(const [dy,c] of [[0,ink],[-3,brass],[-5,cream]]) line(x-2,y+dy,end,v+dy,c,dy===-5?2:6);
  for(const h of [61,191]){r(62,h,7,18,ink);r(63,h+1,3,15,brass);}
  // A real enamel room number, outside the moving door.
  box(114,4,85,32,ink,4);box(116,6,81,28,'#8e5141',3);box(117,6,79,25,brass,3);
  box(119,8,75,21,night,2);type(140,11,'214',cream,3);
  for(const u of [125,187])oval(u,18,1,1,brass);
  if(open<.8) light(150,63,80,glow+'2d');
}

function clasp(p,a,b,x,y) {
  const {box,r}=p,left=appearance(a).skin,right=appearance(b).skin;
  box(x-16,y-8,34,19,ink,4);box(x-15,y-6,21,15,left,3);
  box(x-3,y-6,19,15,right,3);r(x-13,y+4,28,4,'#6b224967');
  box(x-7,y-8,13,7,ink,2);box(x-5,y-7,10,5,right,1);
  for(let i=0;i<3;i++)r(x-3+i,y+3*i,8,2,left);
}
function welcomeRoom(p,s,portrait,t,open) {
  const {r,box,oval,line,grad,light}=p;
  r(65,34,183,206,grad(34,201,['#b75f58','#ffd987','#ffac67','#ad5961']));
  for(let i=0;i<10;i++) {r(70+i*18,35,3,200,'#ad44543b');r(72+i*18,35,1,200,'#ffec9f4f');}
  oval(167,93,55,55,'#76384d');r(112,91,111,85,'#76384d');
  oval(167,94,50,51,'#fff6b8');r(117,93,101,80,'#fef4b1');
  for(const x of [126,145,165,184,203]) {
    const h=46+Math.abs(x-165)*.47;
    r(x,h,4,125-h,'#db794c');
  }
  r(118,83,98,4,'#d27a53');line(125,69,166,84,'#eeaa61',3);line(210,69,166,84,'#eeaa61',3);
  light(166,73,81,'#fffed9a0');
  const members=readers(s);
  for(const i of [0,1]) {
    const x=i?212:117;
    const y=92+round(2*sin(t*7-i));
    const who=members[i];
    face(p,portrait,who,x,y,2,!!i,true,t>3.64+i*.4 && t<3.79+i*.4);
    const d=round(4+ease(t,2.1,2.6)*(1+sin(t*12+i))*5);
    for(const dir of [-1,1]) {
      const u=x+d*dir;
      box(u-6,y+26,12,22,ink,3);box(u-5,y+28,10,18,appearance(who).skin,2);
      r(u-3,y+30,2,10,'#fff3b055');
    }
  }
  r(84,156,164,45,plum);r(84,156,164,12,'#d68250');r(84,156,164,2,'#ffd57d');
  r(84,196,164,42,grad(196,42,['#944555','#ffc067']));
  light(162,116,132,'#ffca6c22');
  const step=ease(t,1.56,3.54);
  const who=chair(s),x=mix(156,174,step);
  const y=mix(133,144,step)+round(2*sin(step*13)+3*pulse(t,3.54,4.07));
  r(x-23,y+60,47,33,night);r(x-18,y+61,6,29,plum);
  for(const dx of [-16,10]) {
    box(x+dx-5,y+86,22,8,ink);r(x+dx+2,y+86,10,1,'#b67a5f');
  }
  face(p,portrait,who,x,y,2,false,true,t>3.15&&t<3.3);
  // The chair starts to wave them in, then reaches across the threshold.
  const wave=pulse(t,2.03,3.71),reach=ease(t,3.5,4.05);
  const u=mix(x+24+round(12*step),211,reach);
  const v=mix(y+55-round(wave*40)+round(wave*sin(14*t)*4),shakeY(t),reach);
  sleeve(p,who,x+6,y+40,u,v,16);
  if(reach<1) {
    box(u-8,v-10,15,16,ink,4);box(u-6,v-8,12,12,appearance(who).skin,3);
  }
  fill(p,[[248,32],[248,237],[113,237]],'#ffdd7712');
  specks(p,t,81,56,159,154,'#fff8c59d');
  if(open>0) {
    const lip=mix(247,95,open);
    fill(p,[[lip,239],[249,239],[307,270],[lip-32,270]],'#ffb2426c');
    fill(p,[[lip,239],[249,239],[276,270],[lip-20,270]],'#ffc86469');
  }
}

function knock(p,who,t,x,y) {
  const {r,box,line}=p;
  const up=ease(t,0,.49);
  const tap=pulse(t,.48,.8)+pulse(t,.8,1.13);
  const u=mix(x-23,239,up)-round(tap*15),v=mix(239,120,up);
  sleeve(p,who,x-19,y+67,u+11,v+22,23);
  line(u+4,v+17,u+21,v+12,cream,6);
  box(u-9,v-13,28,32,ink,6);box(u-6,v-11,23,27,appearance(who).skin,5);
  r(u+9,v-6,7,19,'#7c293e47');r(u-2,v-10,8,2,'#ffe2ba85');
  for(let i=0;i<3;i++)r(u-6,v-4+i*6,7,2,'#853b414c');
  box(u+1,v,8,11,appearance(who).skin);
  if(tap>.86) {
    const z=round(tap*11);
    line(u-15,v-8,u-13-z,v-14,cream,2);r(u-18-z,v+1,z,2,sun);
    line(u-16,v+10,u-23,v+16,sun,2);
  }
}

const shakeY=t=>197+round(4*sin(part(t,4.05,4.75)*Math.PI*2));
function threshold(p,s,kind,t,portrait) {
  const {r,oval,box,light,line}=p;
  const welcome=kind==='welcome',open=welcome?ease(t,1.1,2.48):0;
  const step=welcome?ease(t,2.86,4.08):0;
  const who=s.player.name,pi=chair(s);
  const x=mix(309,272,step)+(welcome?0:round(3*cos(t*4)));
  const y=138+round(2*sin(t*4)+3*sin(step*12))-round(step*3);
  hall(p,kind,t);
  if(open) welcomeRoom(p,s,portrait,t,open);
  door(p,kind,t,open);
  if(open) {
    light(245,165,105,'#ffbf6216');light(242,236,64,'#ffd2736a');
    specks(p,t,146,69,103,127,'#fffacd9a');
  }
  // A well-used bag with an empty lanyard and a rolled page in one pocket.
  box(x+31,y+40,51,106,ink,9);box(x+35,y+43,44,103,'#753c53',8);
  r(x+54,y+33,14,39,cream);oval(x+61,y+33,7,3,brass);
  box(x+44,y+70,32,58,ink,4);box(x+45,y+72,29,53,'#884458',4);
  r(x+48,y+82,23,2,brass);r(x+67,y+82,2,6,sun);
  r(x-33,y+102,78,36,night);
  face(p,portrait,who,x,y,3,true,step>.16,(t>.26&&t<.42)||(t>2.42&&t<2.6));
  line(x+24,y+34,x+17,y+104,ink,13);line(x+25,y+34,x+18,y+102,'#673247',9);
  r(x+19,y+71,12,11,brass);r(x+22,y+73,7,6,plum);
  if(!welcome) knock(p,who,t,x,y);
  else {
    const reach=ease(t,3.21,4.07);
    const hx=222,hy=shakeY(t);
    const u=mix(x-23,hx+12,reach),v=mix(265,hy+1,reach);
    sleeve(p,who,x-21,y+53,u,v,22);
    if(reach<.99) {
      oval(u-4,v,11,10,ink);oval(u-5,v,9,8,appearance(who).skin);
    } else clasp(p,pi,who,hx,hy);
    if(step>0) light(243,155,102,'#ffac492e');
  }
  r(0,247,360,23,p.grad(247,23,['#17102900','#17102950']));
}

function timber(p,y,h,colors) {
  const {r,grad,n}=p;
  r(0,y,360,h,grad(y,h,colors));
  for(let i=0;i<120;i++) r(n(360),y+n(h),6+n(70),1,i%3?'#ffc99925':'#220d2a24');
  for(let i=y+42;i<y+h;i+=48){r(0,i,360,2,'#14152c5e');r(0,i+2,360,1,'#ffab753e');}
}

// Figure 1. The very same observations return, years later, on the big
// screen. The circled datum is still well outside the line.
const observations=[-5,4,0,9,-3,2,-7,4,1,-1,6,-6,-2,3,-7,0,8,-4,4,-3,1,5,-4,0];
function scatter(p,x,y,width,color) {
  const h=round(width*.3);
  p.line(x,y,x+width,y-h,'#379097',2);
  for(let i=0;i<observations.length;i++) {
    const f=i/(observations.length-1);
    p.oval(x+round(f*width),y-round(h*f)+observations[i],2,2,i%4?color:'#6aa8a6');
  }
}

// Coordinates in the examiner's manuscript. Pen-up travel follows an arc,
// so the ink and the nib never disagree, including when a frame is skipped.
const corrections=[
  [1.50,1.81, [[93,55],[129,54],[174,56],[214,52]]],
  [1.93,2.14, [[151,78],[199,60]]],
  [2.16,2.28, [[191,76],[154,61]]],
  [2.39,2.61, [[108,87],[141,86],[194,88],[238,86]]],
  [2.67,2.89, [[228,95],[206,98],[153,95],[124,99]]],
  [3.03,3.47, Array.from({length:21},(_,i)=>{
    const a=3.6-i*.35;
    return [174+round(cos(a)*20),128+round(sin(a)*17)+round(cos(a)*4)];
  })],
  [3.56,3.72, [[196,128],[211,135],[225,150],[232,164],[222,159],[232,164],[235,152]]],
  [3.82,4.16, [[216,186],[216,180],[220,175],[228,172],[238,173],[245,178],[246,185],
    [241,191],[232,196],[230,200],[230,204]]],
  [4.23,4.31, [[229,212],[232,213],[231,215],[228,214],[229,212]]],
];
// A tick by the accepted figure, or two suggestions for a resubmission.
// The marks reflect the manuscript. The exam vote is still in the future.
const credit=[
  [1.71,2.1, [[86,35],[132,35],[163,34],[204,36]]],
  [3.1,3.8, [[214,166],[224,178],[230,188],[237,176],[253,158]]],
];
const edits=[
  [1.56,2, [[89,54],[114,54],[140,55],[176,54]]],
  [2.28,2.65, [[179,54],[207,55],[223,64],[232,75],[238,93],[229,86],[238,93],[243,83]]],
  [3.05,3.52, corrections[5][2]],
  [3.78,4.27, [[195,133],[208,151],[222,178],[223,198],[218,192],[223,198],[232,189]]],
];
const pens={
  accepted:[credit,'#216d62','#278e70','#216d62','#47d7ac'],
  rejected:[edits,'#324887','#397cba','#324887','#65a5d6'],
  review:[corrections,'#bb2545',red,'#ae2445','#fe5d55'],
};
function markup(p,t,[strokes,edge,color]) {
  let x=161,y=13,last=1.2;
  for(const [a,b,path] of strokes) {
    if(t<a) {
      const gap=ease(t,last,a);
      return [mix(x,path[0][0],gap),mix(y,path[0][1],gap)-round(9*sin(Math.PI*gap))];
    }
    const n=(path.length-1)*part(t,a,b);
    [x,y]=path[0];
    for(let i=1;i<=Math.ceil(n);i++) {
      const u=mix(x,path[i][0],Math.min(1,n-i+1));
      const v=mix(y,path[i][1],Math.min(1,n-i+1));
      p.line(x,y,u,v,edge,3);p.line(x,y,u,v,color,2);
      x=u;y=v;
    }
    if(t<b) return [x,y];
    last=b;
  }
  return [x+round(36*ease(t,4.31,4.67)),y-round(34*ease(t,4.31,4.72))];
}

function gradingHand(p,who,x,y,[,,color,barrel,glint]) {
  const {line,r,box,oval}=p;
  const {skin,shirt}=appearance(who);
  // Thumb below the barrel, index finger curled over it. Keep the point in
  // sight even when the wrist covers the previous line.
  oval(x+64,y+3,54,23,'#43203e41');
  const cuff=(dx,c)=>fill(p,[[x+dx,y-24],[393,y+21],[393,y+142],[x+dx-14,y+35]],c);
  cuff(81,ink);cuff(83,shirt);cuff(86,'#31153540');
  line(x+88,y-18,x+73,y+36,ink,8);line(x+88,y-18,x+73,y+34,cream,6);
  for(const i of [1,0]) {
    const c=i?ink:skin;
    oval(x+51,y-2,30+2*i,24+2*i,c);
    box(x+47,y-17-2*i,35+2*i,42+4*i,c,9);
    box(x+21-2*i,y-6,32+4*i,28+2*i,c,7);
    box(x+28-2*i,y+9,32+4*i,20+2*i,c,7);
  }
  r(x+31,y+16,27,4,'#7e2a494d');r(x+38,y+24,22,4,'#7e2a494d');
  r(x+62,y-8,9,24,'#ffbd802b');r(x+66,y-10,7,2,'#ffdbc556');
  line(x+8,y-7,x+77,y-57,ink,12);
  line(x+9,y-7,x+78,y-57,barrel,9);
  line(x+13,y-8,x+81,y-57,glint,4);
  line(x+48,y-35,x+52,y-29,brass,4);line(x+60,y-38,x+82,y-53,cream,2);
  fill(p,[[x,y],[x+9,y-10],[x+18,y+1]],'#7b5260');
  line(x+1,y,x+12,y-7,'#ffd891',2);r(x,y,3,3,color);
  box(x+22,y-31,37,18,ink,5);box(x+23,y-29,34,16,skin,4);
  box(x+15,y-26,15,20,ink,5);box(x+17,y-25,13,17,skin,4);
  r(x+19,y-22,5,10,'#ffe7c567');r(x+25,y-28,22,2,'#ffce8d58');
  r(x+29,y-19,13,2,'#89323e61');r(x+47,y+12,16,2,'#89323e68');
  box(x+16,y-6,34,18,ink,6);box(x+17,y-5,34,15,skin,5);r(x+43,y-8,8,15,skin);
  box(x+19,y-3,10,8,'#ffdfbc7d',2);r(x+21,y-2,5,1,'#fff6dc93');
}

function prelim(p,s,t,status) {
  const {r,line,grad,oval,box,light,n}=p;
  timber(p,0,270,['#1a263e','#5b555f','#344359','#172236']);
  // A chipped mug and its ring, seen straight down from above the table.
  for(const [x,y] of [[37,92],[27,44]]) {
    oval(x,y,29,28,'#22223f76');oval(x,y,26,25,'#4e4c57');
  }
  box(0,15,21,16,ink);box(2,17,15,11,'#accac3');
  oval(30,40,31,31,ink);oval(30,40,29,29,'#7aabb1');oval(30,38,28,28,cream);
  oval(30,38,24,24,'#633640');oval(29,35,22,19,'#351f35');
  for(let i=0;i<9;i++)oval(16+n(16),51+n(5),1,1,'#f8b370');
  r(17,21,14,2,'#c7ddd78d');r(20,25,11,1,'#aec8d263');
  box(52,26,246,260,ink,4);box(53,24,241,257,'#14606c',4);
  box(252,12,39,95,'#398f91');r(257,16,25,3,sea);
  r(63,32,217,225,'#ba927e');r(64,29,218,226,'#fbdbad');
  r(71,20,214,238,'#86626a');r(72,20,211,234,'#e1c49d');
  r(68,16,209,234,grad(16,234,['#e2dac6','#f9ebce','#ffefcc','#e2ccb3']));
  r(71,16,201,2,cream);
  // Two paper columns, a margin with an earlier revision, and the one dot
  // that has followed this student from the first Wednesday in the lab.
  r(86,28,94,5,'#38445b');r(184,28,20,5,'#526776');r(86,36,160,1,'#968585');
  for(let i=0;i<7;i++) {
    const y=42+i*9;
    for(let x=87;x<239;){
      const len=Math.min(n(16)+7,247-x);
      r(x,y,len,2,i===4?'#43465f':'#6f737c');x+=len+4;
    }
  }
  r(87,112,111,85,'#d7e5d8');
  for(let i=0;i<4;i++)r(91,124+i*18,105,1,'#a8c6ba');
  r(99,119,2,70,'#354762');r(99,188,95,2,'#354762');
  scatter(p,105,179,82,'#2b6779');
  oval(174,128,5,5,'#a22449');oval(174,127,4,4,red);r(172,125,2,1,cream);
  r(208,113,36,4,'#596677');for(let i=0;i<4;i++)r(208,125+i*6,28+n(13),2,'#958b82');
  for(let i=0;i<4;i++)r(87,205+i*6,75+n(42),2,'#868284');
  r(87,237,157,1,'#ac8c7c');r(87,239,28,2,'#ae8170');
  fill(p,[[258,250],[277,231],[277,250]],'#a1807a');
  fill(p,[[258,250],[258,231],[277,231]],'#edc8a9');
  // The blue comments were there when you came in.
  for(let i=0;i<4;i++){
    const y=i===3?173:52+22*i;
    line(72,y,75,y+4,'#35799a',2);line(76,y+4,82,y-4,'#35799a',2);
  }
  r(84,11,35,12,ink);r(86,12,31,7,'#57546e');r(86,13,26,2,'#afbbc1');
  line(92,11,92,3,ink,3);line(109,11,109,3,ink,3);r(92,2,20,3,ink);r(94,2,15,1,cream);
  line(305,112,321,57,ink,13);line(306,112,322,57,'#ae2841',10);
  line(309,111,325,57,red,5);line(310,104,320,67,'#ff935e',2);
  const {skin,shirt}=appearance(s.player.name),off=round(4*sin(t*4));
  oval(44,211,28,45,'#32244372');
  box(3,188+off,58,87,ink,12);box(6,190+off,52,79,skin,10);
  for(let i=0;i<4;i++) {
    const u=4+i*13,v=[187,170,163,168][i]+off;
    box(u-2,v,16,203+off-v,ink,4);box(u,v+2,12,201+off-v,skin,3);
    box(u+3,v+4,7,9,'#ffe3bd68',2);r(u+3,v+18,7,1,'#75253c45');
  }
  line(36,219+off,65,190+off,ink,24);line(35,219+off,65,190+off,skin,21);
  box(65,192+off,17,13,'#ffe3bd6e',3);r(69,193+off,10,2,'#ffe1ac95');
  r(5,199+off,52,5,skin);r(4,231+off,53,10,'#67283647');
  line(21,211+off,42,208+off,'#6f2c3345');line(42,208+off,48,210+off,'#6f2c3345');
  box(-3,242+off,72,41,ink,6);r(0,245+off,65,26,shirt);r(0,249+off,65,2,'#fbddb364');
  light(163,78,130,'#ffeda623');
  const pen=objectiveRun(s) && pens[status??prelimRecord(s).status]||pens.review;
  const [x,y]=markup(p,t,pen);
  gradingHand(p,chair(s),x,y,pen);
}

function projector(p,warm) {
  const {r,box,oval,line,light,grad}=p;
  const tint=warm?'#ffc46c':'#a19bd4';
  r(0,0,360,270,grad(0,247,warm?['#773c47','#c4664c','#f5aa5e',plum]:
    ['#251c45','#734364','#884d63','#3c2342']));
  for(const x of [6,354]) {
    oval(x,78,27,43,night);r(x-27,76,55,113,night);
    oval(x,78,22,37,tint);r(x-22,77,45,104,grad(77,104,[tint,warm?'#b35550':'#483956']));
    for(let i=-1;i<=1;i++)r(x+i*15,43+10*Math.abs(i),2,135,plum);
    for(let i=0;i<5;i++)r(x-23,72+i*21,46,3,plum);
    line(x-19,61,x,73,plum,2);line(x+19,61,x,73,plum,2);
    light(x,98,61,tint+'59');
  }
  for(const x of [63,296]) {r(x,0,2,20,ink);r(x-2,0,1,20,tint);}
  box(18,9,325,12,ink,3);r(21,10,318,3,'#905d65');
  r(25,18,311,154,ink);r(28,20,305,147,warm?'#a37165':'#564873');
  r(31,23,299,141,grad(23,141,warm?['#fff2c1','#ffe9b9','#d2c2a3']:['#25294f','#343561','#523863']));
  r(22,167,318,7,ink);r(25,168,312,2,warm?brass:'#9273a0');
}

function audience(p,who,x,y) {
  const {r,oval,box}=p,{skin,hair,h,shirt}=appearance(who);
  const style=(h>>>9)%6;
  box(x-51,y+22,102,79,ink,13);box(x-47,y+24,94,77,shirt,12);
  r(x-32,y+24,64,5,'#ffb35a67');r(x-16,y+26,32,8,cream);
  r(x-17,y+14,35,20,ink);r(x-15,y+14,31,16,skin);
  for(const a of [-1,1]) {
    oval(x+29*a,y,9,10,ink);oval(x+29*a,y,7,8,skin);
  }
  const end=style===1?52:24;
  box(x-32,y-36,65,end+36,ink,11);box(x-29,y-34,59,end+31,hair,10);
  if(style===4) box(x-28,y-34,56,28,skin,9);
  if(style===2){oval(x+4,y-36,18,14,ink);oval(x+4,y-37,16,12,hair);r(x-7,y-46,19,3,'#ffb4788b');}
  if(style===3)for(let i=-1;i<=1;i++)oval(x+i*16,y-29,14,11,hair);
  r(x-20,y-32,40,2,'#ffc78494');r(x-29,y-26,3,24,'#ffbe6e63');
  r(x-25,y+10,47,10,'#210f333c');r(x-13,y+20,26,2,'#31143159');
  for(let i=0;i<5;i++)r(x-23+i*10,y+9+i%3*3,3,10,'#3222393c');
  box(x-55,y+44,110,47,ink,7);box(x-52,y+46,104,44,'#4e3251',6);
  r(x-43,y+47,86,2,'#aa5965');
}

function raisedHand(p,who,x,y,side,up,pen=false) {
  const {r,box,line,oval}=p;
  const {skin}=appearance(who);
  const u=x+round(((side<0?68:52)+8*sin(up*Math.PI))*side),v=mix(y+106,y-74,up);
  const elbow=mix(x+39*side,x+63*side,up),joint=mix(y+91,y-1,up);
  sleeve(p,who,x+26*side,y+40,elbow,joint,24);
  sleeve(p,who,elbow,joint,u,v+10,20);
  r(u-10,v+6,21,6,cream);r(u-10,v+10,21,2,'#cf9671');
  oval(u,v-5,12,14,ink);oval(u,v-5,10,12,skin);
  for(let i=0;i<4;i++){
    const d=u-10+i*5,h=[8,13,16,13][i];
    box(d,v-12-h,6,h+8,ink,2);box(d+1,v-11-h,4,h+8,skin,1);
    r(d+2,v-10-h,1,3,'#ffeab78a');
  }
  line(u-2+side*7,v-4,u-2+side*14,v-15,ink,7);
  line(u-1+side*7,v-4,u-1+side*14,v-14,skin,4);
  r(u-8,v+2,16,2,'#ae455057');
  if(pen) {
    line(u-13,v-30,u+12,v+2,ink,5);line(u-12,v-30,u+13,v+2,'#ec725b',3);
    line(u-14,v-33,u-11,v-29,cream,2);r(u-5,v-9,11,4,skin);
  }
}

function candidate(p,s,portrait,t,x,y,u,v) {
  const who=s.player.name;
  face(p,portrait,who,x,y,2,true,false,(t>2.65&&t<2.8)||(t>4.22&&t<4.4));
  const hand=x-46,level=y+25+round(2*sin(t*5));
  sleeve(p,who,x-19,y+40,hand+2,level+3,14);
  p.line(hand,level,u,v,ink,3);p.line(hand,level,u,v,'#f8e9be');
  p.oval(u,v,3,3,'#dd5756');
  p.oval(hand,level,7,7,ink);p.oval(hand,level,6,5,appearance(who).skin);
  p.r(hand-4,level-2,5,1,'#ffeba886');
}

function proposal(p,s,t,portrait) {
  const {r,oval,line,light,grad}=p;
  projector(p,false);
  for(let i=0;i<9;i++)r(39,31+14*i,224,1,'#9899df21');
  for(let i=0;i<16;i++)r(40+i*14,31,1,113,'#aaa7f023');
  light(156,91,112,'#6477fe45');
  const nodes=[[56,117],[76,57],[113,94],[144,47],[164,114]];
  for(const [a,b] of [[0,1],[0,2],[1,2],[1,3],[2,3],[2,4],[3,4]]) {
    line(...nodes[a],...nodes[b],'#53759c',3);line(...nodes[a],...nodes[b],sea);
  }
  for(const [i,[x,y]] of nodes.entries()) {
    const radius=7+round(2*pulse(t,1.3+i*.14,1.59+i*.14));
    oval(x,y,radius+2,radius+2,night);oval(x,y,radius,radius,i===4?sun:sea);
    oval(x+1,y+1,radius-3,radius-3,'#454a76');r(x-2,y-2,4,4,cream);
  }
  const tip=ease(t,1.52,2.78);
  for(let i=0;i<7*tip;i++){
    const u=170+i*7,v=109-i*5;
    line(u,v,u+3,v-2,sun,2);
  }
  // The first unsupported inference. Previously, not one raised hand.
  const interest=ease(t,2.48,2.91);
  if(interest>0) {
    const k=round(23*interest);
    light(234,61,k+27,'#f07a6695');
    oval(234,61,k+3,k+3,'#2d224e');oval(234,61,k,k,sun);
    oval(234,61,Math.max(1,k-2),Math.max(1,k-2),'#53375e');
    if(k>18) {
      if(objectiveRun(s)) p.type(217,54,'+1?',cream,3);
      else p.type(227,48,'?',cream,5);
      for(let i=0;i<4;i++) {
        const a=i*Math.PI/2+.24*t;
        const x=234+round(28*cos(a)),y=61+round(28*sin(a));
        r(x-1,y,4,1,sun);r(x,y-2,1,5,cream);
      }
    }
  }
  candidate(p,s,portrait,t,293+round(5*tip),108+round(2*cos(t*4)),
    mix(163,219,tip)+round(2*sin(t*4)),mix(116,84,tip)+round(2*cos(t*5)));
  r(257,157,86,73,plum);r(253,153,95,9,night);r(256,154,89,2,brass);
  r(0,174,360,96,grad(174,96,['#643457',night]));
  light(187,221,90,'#d668713b');
  fill(p,[[35,22],[328,22],[209,268],[163,268]],'#a7d2fa0b');
  specks(p,t,65,64,211,149,'#fcf2dba2');
  const members=readers(s);
  for(const [i,x,y,d,a] of [[0,42,211,1,3.32],[1,142,206,1,2.9],[2,302,218,-1,3.84]]) {
    const who=i===1?chair(s):members[i/2];
    const lift=ease(t,a,a+.38);
    const u=x+round(4*sin(lift*Math.PI)*d),v=y-round(lift*5);
    audience(p,who,u,v);raisedHand(p,who,u,v,d,lift,i===1);
  }
  r(0,194,360,76,grad(194,76,['#1510291a','#15102989']));
}

function coffee(p,t) {
  const {oval,box,r,line}=p,x=314,y=140;
  oval(x,y+47,41,9,'#301732a8');
  oval(x,y+44,37,8,'#c6866a');oval(x,y+42,37,7,cream);
  box(x+15,y+9,24,24,ink,7);box(x+14,y+11,23,20,cream,6);
  box(x+17,y+15,15,12,'#713c48',3);
  box(x-24,y-1,49,46,ink,7);box(x-22,y,45,43,'#e1ae8d',5);
  box(x-16,y,33,40,cream,4);r(x-19,y+6,3,28,'#f8cb92');
  oval(x,y,24,8,ink);oval(x,y,22,7,cream);oval(x,y+1,19,5,'#552831');
  oval(x+3,y+1,13,3,'#7d3e35');line(x-11,y+2,x+4,y+3,'#e99363');
  oval(x,y+22,7,7,'#be2340');oval(x,y+21,6,6,red);r(x-3,y+18,3,2,'#fff2bb');
  for(const dx of [-5,6])for(let i=0;i<14;i++) {
    const z=(i+Math.floor(t*13))%14;
    r(x+dx+round(3*sin(t*5+z*.45+dx)),y-12-2*z,2,2,z<8?'#fffbd9cc':'#fffbd965');
  }
}

function inbox(p,t) {
  const {r,line,oval,box,light,grad}=p;
  const first=ease(t,1.93,2.22),second=ease(t,3.89,4.27);
  const count=Number(first>0)+Number(second>0),drop=round(14*((first||1)+(second||1)-2));
  oval(101,248,112,11,'#18143076');box(12,111,178,118,ink,7);
  box(14,112,174,116,'#424e66',6);box(15,114,172,111,ink,6);
  oval(100,116,1,1,'#95c3db');
  r(19,120,164,99,grad(120,99,['#295c7c','#302e59']));
  r(19,120,164,15,'#68bdce');
  for(let i=0;i<3;i++)oval(26+i*7,127,2,2,[red,sun,'#44887e'][i]);
  box(58,124,80,7,'#b3e1de');r(70,127,57,1,'#64889a');
  r(19,135,35,84,'#303a5c');r(22,146,29,10,'#536289');
  for(let i=0;i<4;i++){r(27,149+i*13,5,4,sea);r(36,150+i*13,10,2,'#78a4c0');}
  for(let i=0;i<5;i++){
    const y=143+i*14+drop;
    if(y<140)continue;
    const row=(i-count+6)%6;
    r(58,y-4,120,13,i===0&&count?'#5795ac':'#335e7c');
    oval(65,y+2,4,4,['#e9b888',sea,'#dd7e80'][row%3]);
    r(74,y,40+row*6,2,'#d7f0dd');r(74,y+5,57+row*4,1,'#85bdd0');
    r(163,y+2,8,1,sea);
  }
  // The graph is still on the wall. The unread count goes up twice.
  const size=first*(1-ease(t,2.73,3.12))+second;
  if(size>.14) {
    const x=139,y=mix(210,179,size),w=round(32*size),h=round(20*size);
    light(x,y,47,'#85e8ff72');box(x-w-2,y-h-2,2*w+5,2*h+6,night);
    box(x-w,y-h,2*w+1,2*h+1,'#ffe8ab');
    line(x-w+1,y+h,x,y-4,'#c28265',2);line(x,y-4,x+w,y+h,'#c28265',2);
    fill(p,[[x-w,y-h],[x+w,y-h],[x,y+7]],cream);
    line(x-w,y-h,x,y+6,'#ad624e',2);line(x,y+6,x+w,y-h,'#ad624e',2);
    if(size>.75){
      oval(x+w-4,y-h+1,9,9,night);oval(x+w-4,y-h,8,8,red);
      for(let j=0;j<count;j++)oval(x+w-4+(j*6-(count-1)*3),y-h,2,2,cream);
    }
  }
  fill(p,[[12,226],[189,226],[209,265],[-9,265]],ink);
  fill(p,[[14,228],[188,228],[205,262],[-5,262]],'#596781');
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
    const x=round(19-j*3+i*(11.2+j*.45)),y=230+6*j;
    r(x,y,10,5,ink);r(x+1,y+1,8,1,'#57617c');
  }
  r(75,248,51,5,ink);r(65,255,71,7,'#8e98ab');r(0,262,205,2,'#acc4ca');
  light(86,206,81,'#7adbee23');
}

function toast(p,who,t) {
  const {oval,r,line,box}=p;
  const lift=ease(t,2.38,3.18)*(1-ease(t,3.49,4.32));
  const bite=t>=3.48;
  const x=mix(265,219,lift),y=mix(214,122,lift)+round(5*pulse(t,3.38,3.65));
  const w=mix(54,80,lift),h=mix(48,72,lift),skin=appearance(who).skin;
  // Perspective from the examiner's chair. The speaker disappears for a
  // moment behind the sandwich. The disputed measurement stays in full view.
  sleeve(p,who,374,284,x+39,y+49,47);
  oval(x+26,y+32,36,32,ink);oval(x+27,y+32,33,30,skin);
  for(let i=0;i<3;i++){
    const u=x-22+i*23;
    box(u,y+15,20,30,ink,6);box(u+2,y+16,16,27,skin,5);r(u+6,y+38,8,2,'#9b444766');
  }
  box(x-w-3,y-3,w*2+7,34,ink,6);
  box(x-w,y+9,w*2+1,19,'#b5522a',4);r(x-w+1,y+13,2*w-1,12,'#f1a949');
  r(x-w+3,y+15,2*w-5,6,'#ffe6a0');r(x-w,y+10,2*w+2,7,'#802d39');
  r(x-w+2,y+8,2*w-3,6,'#ff5539');
  for(let i=0;i<5;i++)r(x-w+6+round(i*w*.38),y+9,9,2,'#ffae43');
  fill(p,[[x-w,y+8],[x-11,y+21],[x+w,y+7]],'#d77736');
  fill(p,[[x-w,y+4],[x-11,y+18],[x+w,y+4]],sun);
  for(let i=0;i<11;i++) {
    const u=x-w+5+round(i*(2*w-10)/10);
    oval(u,y+6+i%3,9,5,'#488049');oval(u,y+5+i%3,8,4,i%2?'#8fbd51':'#afcf50');
  }
  // A scalloped bite out of the toast. Drawing down the columns leaves
  // the actual presentation visible through the hole.
  for(let j=-w;j<=w;j++) {
    const edge=h-round(Math.abs(j)*h/w);
    let height=edge;
    if(bite) {
      for(const [a,b] of [[-21,23],[0,16],[21,21]]) {
        const d=(j-a*h/48)/(12*h/48);
        if(Math.abs(d)<1) height=Math.min(height,round(h*(b-10*Math.sqrt(1-d*d))/48));
      }
    }
    r(x+j,y-height-2,1,height+7,ink);
    r(x+j,y-height,1,height+4,height<edge?'#f6b256':'#af542f');
    r(x+j,y-height+2,1,height+1,'#ffb541');
    if(height>=6)r(x+j,y-height+(height===edge?6:1),1,height-(height===edge?6:1),'#ffdf84');
    if(height>=9)r(x+j,y-height+(height===edge?6:1),1,2,'#fff5b4');
  }
  for(let i=0;i<16;i++){
    const u=x-w+14+(29*i%(2*w-26)),v=y-3-(15*i%11);
    if(y-v<(w-Math.abs(x-u))*.65 && (!bite || y-v<6))r(u,v,2,2,'#e79a45');
  }
  // The thumb is the only finger on this side of the bread.
  line(x+w-4,y+11,x+24,y+31,ink,23);
  line(x+w-4,y+13,x+24,y+32,skin,20);
  oval(x+w+3,y+21,12,12,ink);oval(x+w+3,y+22,10,11,skin);
  box(x+w-4,y+16,14,10,'#ffe0b476',3);r(x+w-1,y+16,6,2,'#fff2bda3');
  if(bite) for(let i=0;i<10;i++) {
    const f=part(t,3.48+i*.012,4.16+i*.027),offset=round(i*1.7);
    const u=round(190+i*3-f*(19+offset+i*41%62));
    const v=round(82+f*f*(146+i*17%29)-sin(f*Math.PI)*18-3*pulse(t,4.16+i*.027,4.32+i*.027));
    r(u,v,4,3,'#c77539');r(u,v,3,2,i%2?cream:sun);
  }
}

function defense(p,s,t,portrait) {
  const {r,line,oval,light,grad}=p;
  projector(p,true);
  for(let i=0;i<6;i++)r(47,39+i*13,114,1,'#92757448');
  r(47,35,2,70,plum);r(47,104,121,2,plum);
  scatter(p,53,92,107,'#317784');
  light(143,43,17,'#ff9730b2');
  oval(143,43,6,6,'#ad284a');oval(143,42,5,5,red);r(141,40,2,1,cream);
  // The presenter patiently returns to the same observation from prelims.
  const aim=ease(t,1.53,2.51);
  candidate(p,s,portrait,t,223+round(sin(t*3)*3),72+round(2*cos(5*t)),
    mix(84,150,aim)+round(2*sin(t*4)),mix(86,53,aim)+round(2*cos(t*5)));
  r(189,113,80,54,'#813c46');r(182,109,91,9,plum);r(185,110,85,2,brass);
  r(234,97,4,15,night);line(234,97,222,90,night,3);oval(222,90,5,4,ink);
  r(259,51,48,3,'#7e4750');
  for(let i=0;i<4;i++)r(259,59+i*6,33+(i*5)%14,2,'#926967');
  light(318,78,112,'#ffb7596b');specks(p,t,32,36,255,124,'#fffdcead');
  timber(p,155,115,['#e1844f','#924743','#4d2b41']);
  r(0,153,360,3,ink);r(0,156,360,2,'#ffc177');
  if(s.journey?.pages.some(a=>a.kind==='eve' && a.choice==='snacks')){
    oval(254,171,29,5,cream);r(236,156,37,14,'#b74239');r(236,161,37,3,cream);
    r(236,153,37,5,'#ffc1a8');r(236,153,37,2,cream);
    for(let i=0;i<3;i++)oval(242+i*12,152,4,3,'#ce2e43');
  }
  coffee(p,t);
  r(0,109,360,150,grad(109,150,['#34133800','#34133824']));
  inbox(p,t);
  toast(p,readers(s)[0],t);
}

export function paintExamFilm(p,s,kind,t,portrait,status) {
  const time=part(t,0,1)*4.8;
  if(kind==='welcome' || time<1.2) threshold(p,s,kind,time,portrait);
  else if(kind==='prelim') prelim(p,s,time,status);
  else if(kind==='proposal') proposal(p,s,time,portrait);
  else defense(p,s,time,portrait);
}
