import { portrait,paint } from './pixel-campus.js';
import { dinnerSpot } from './dinner.js';
import { appearance } from './avatars.js';

const {round,sin,cos,PI}=Math;
const ink='#20192f',light='#fff0c1',sun='#ffce6f',fire='#ef7550',ice='#80edda';
const clip=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clip(x)**2*(3-2*clip(x));
function street(p) {
  const {r,box,oval,line}=p;
  r(0,0,320,124,p.grad(0,86,['#29254e','#724583','#ec876b','#ffd673']));
  oval(208,49,21,21,'#ffe792'); p.light(208,49,48,'#ffe792aa');
  for(let i=0;i<36;i++) {
    const x=p.n(320),y=p.n(46);
    if(i%3) r(x,y,p.n(34)+6,2,'#ffd2b355');
    else r(x,y,1,1,'#ffecbd');
  }
  for(let layer=0;layer<=1;layer++) for(let i=0;i<18;i++) {
    const x=i*20+p.n(7)-10,y=32+p.n(40)+20*layer,c=layer?'#2b2546':'#744062';
    box(x,y,19,82,c);r(x+8,y-7,1,8,c);
    for(let n=0;n<8;n++) if(p.n(4)!==0)
      r(x+3+7*(n%2),y+5+7*Math.floor(n/2),4,3,n%3?'#ffc270':'#dc7582');
  }
  for(let x=14;x<320;x+=96) {
    r(x,0,8,90,ink);r(x,0,2,90,'#573755');
    line(x-68,66,x-20,2,'#fffada22',8);
    line(x-48,68,x-4,9,'#fffada24',2);
  }
  r(0,78,320,14,ink);r(0,78,320,4,'#814053');
  box(-4,88,328,52,'#481c38',8);r(0,91,320,29,'#ae4741');r(0,92,320,3,'#ec8053');
  for(let i=0;i<15;i++)r(i*22,96,2,30,'#7c293e');
  for(const [x,y] of [[53,20],[276,12]]) {
    r(x-1,0,3,y,ink);oval(x,y+6,10,9,light);
    p.slope(x,y-7,45,19,14,ink);p.slope(x,y-6,40,16,12,'#339881');r(x-22,y+6,45,3,sun);
    p.light(x,y+8,45,'#ffac72ad');r(x-2,y+7,5,4,'#fff5b3');
  }
}
function dinner(p,dish,t) {
  const {r,oval,line}=p;
  r(0,110,320,28,ink);r(0,111,320,24,'#ad5342');r(0,111,320,4,'#ffb966');
  if(dish==='pizza') {
    oval(116,126,69,14,ink);oval(116,123,66,13,'#ea924f');oval(116,122,60,10,sun);
    for(let i=0;i<13;i++) oval(67+12*i%96,117+i*13%11,4,3,'#ac353e');
    line(69,117,166,131,'#8e4945');line(111,111,124,134,'#803547');
  } else {
    p.slope(114,113,36,79,21,ink);p.slope(114,113,35,74,19,fire);
    r(97,124,29,2,'#c65147');oval(114,114,40,9,ink);oval(114,114,37,7,light);
    oval(114,114,33,5,dish==='rice'?light:'#b8563b');
    for(let i=0;i<12;i++)r(86+17*i%52,111+i%6,6,2,[ice,sun,fire][i%3]);
    if(dish==='noodles') {oval(101,114,9,4,light);oval(101,114,5,3,sun);}
    line(134,115,148,91,ink,2);line(132,115,142,91,ink,2);
    for(let i=0;i<3;i++) for(let j=0;j<20;j++) {
      const v=(j+Math.floor(t*13)+i*4)%28;
      r(91+i*14+sin(v*.37)*4,105-v,3,2,'#ffefcc45');
    }
  }
  for(const x of [51,257]) {
    p.box(x-13,92,26,34,ink,3);r(x-11,93,22,30,'#30889b');
    r(x-10,98,20,7,'#a8eadc');r(x-7,95,3,26,'#d7f0dd88');r(x-9,94,18,3,light);
    r(x+7,79,2,19,ink);line(x+7,78,x+16,77,ink,2);
  }
}

// An uninvited guest in the photo booth. This is the restaurant cat,
// independent of pet ownership in the simulation.
function photoBomb(p,t) {
  const {r,box,slope}=p;
  const x=210,y=132-round(46*smooth((t-1.42)/.55))+round(sin(t*3)*2);
  for(const sign of [-1,1]) {
    slope(x+sign*13,y-14,16,4,15,ink);
    slope(x+sign*13,y-12,12,2,12,'#ffb959');
    slope(x+sign*13,y-10,8,2,8,'#bf5e4d');
  }
  box(x-21,y-4,43,32,ink,7);box(x-19,y-2,39,28,'#ffb659',6);
  for(let b=-1;b<=1;b++)r(x-2+b*7,y-2,4,7,'#cd633b');
  const blink=(t*2)%6<.27;
  for(const sign of [-1,1]) {
    box(x+sign*7-7,y+15,13,9,light,2);
    r(x+sign*9-1,y+(blink?13:9),3,blink?1:6,ink);
    r(x+sign*15-1,y+15,4,2,'#e56e48');
  }
  r(x-2,y+15,5,2,'#984147');r(x,y+17,1,2,ink);
  for(const sign of [-1,1])r(x+sign*2-1,y+19,3,1,ink);
}

export function printPhoto(canvas,s,time,row) {
  const p=paint(canvas,s.seed);
  const {r,box,ctx}=p,t=time/1000;
  street(p);
  const x=124,y=round(65+sin(3*t)*2);
  const look=s.player.name;
  const {skin,shirt}=appearance(look);
  portrait(p,look,x,y,2.52);
  // A blink, then a late wave. The first snap catches the blink.
  if(t<.42 || (t+1.6)%4.4<.16) for(const u of [-2,17]) {
    r(x+u,y-5,6,8,skin);r(x+u,y-1,6,2,ink);
  }
  if(row>=3) {
    const dx=round(sin(t*6)*4);
    p.line(88,97,76,88,ink,13);p.line(89,99,77,89,shirt,9);
    p.line(77,88,77+dx,75,ink,11);p.line(79,87,79+dx,76,skin,7);
    box(74+dx,67,16,14,ink);box(76+dx,69,12,10,skin);
    for(const d of [0,8]) {
      box(75+d+dx,56+d/2,7,16,ink);box(77+d+dx,58+d/2,3,14,skin,1);
    }
  }
  photoBomb(p,t);
  dinner(p,dinnerSpot(s),t);
  if(t>2.05) for(const d of [-1,1]) {
    box(201+d*12,108,13,9,ink,2);box(203+d*12,109,9,6,light,1);
  }
  for(const [u,v] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
    const x=u===1?10:308,y=v===1?9:121;
    r(x,y,2,2,light);r(u===1?x:x-14,y,16,2,light);r(x,v===1?y:y-14,2,16,light);
  }
  if(row===4) {
    for(let i=0;i<11;i++) {
      const a=i/11*PI*2,amp=28+sin(6*t+i)*2;
      const x=210+cos(a)*amp*1.6, y=80+sin(a)*amp;
      if(y>99)continue;
      r(x-2,y,5,1,sun);r(x,y-2,1,5,light);
    }
  }
  if(t>=.22 && t<.55) {
    ctx.globalAlpha=.6*(1-clip((t-.22)/.33));
    r(0,0,320,132,'#fff7e2');ctx.globalAlpha=1;
  }
}
