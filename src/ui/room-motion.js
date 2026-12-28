import { animateDog } from './pet-art.js';
// Transparent foreground for the desk. All coordinates refer to the tiny
// source canvas. A gesture lasts sixteen ticks, never another interval.
const ink='#201934',white='#ffefc0',apricot='#ffac5c',rose='#ff7978',lime='#9cf49b';
function heart(p,x,y,c=rose) {
  p.r(x-3,y-2,3,2,c);p.r(x+1,y-2,3,2,c);
  p.r(x-4,y,9,2,c);p.slope(x,y+2,1,7,4,c);p.r(x-2,y-1,2,1,white);
}

function kitten(p,f,tap) {
  const {r,box,oval,line}=p;
  const age=tap?.age??-1, pet=age>=0 && age<15;
  const awake=pet || (f%89>83);
  // A tail curled round the sleeping cat flicks up before its eyes open.
  if(pet || f%58>=42) {
    const t=pet?Math.sin((age+1)*Math.PI/16):Math.sin((f%58-42)*Math.PI/16)*.45;
    const x=332+Math.round(7*Math.sin((age+3)*.65)*t),y=166-Math.round(22*t);
    for(const [color,w,d] of [[ink,7,0],['#df7445',5,1]]) {
      line(315+d,167+d,327+d,164+d,color,w);
      line(327+d,164+d,x+d,y+d,color,w);
      line(x+d,y+d,x-4+d,y-4+d,color,w);
    }
    r(x-2,y+2,6,2,'#aa4940');box(x-4,y-4,6,5,white);
  }
  if(!awake) return;
  for(const x of [279,291]) {
    const closed=age>=6 && age<=10;
    box(x-1,162,7,5,'#f3994d',1);
    if(closed) {
      r(x,164,5,1,ink);r(x-1,165,1,1,ink);r(x+5,165,1,1,ink);
    } else {
      r(x+1,162,4,5,ink);r(x+1,163,1,1,white);
      r(x+2,166,2,1,'#674741');
    }
  }
  if(!pet) return;
  r(275,166,4,2,'#fc7c64');r(292,166,4,2,'#fc7c64');
  if(tap.count%3===0) {
    p.slope(285,140,32,1,6,ink);p.slope(285,146,1,32,6,ink);
    box(275,147,21,6,ink);line(285,145,299,147,'#ffd262');r(299,147,1,9,'#ffd262');
    r(298,154,3,4,'#ffb758');
  } else {
    // One paw reaches up, with four little beans.
    const y=167-Math.round(13*Math.sin((age+2)*Math.PI/18));
    box(298,y,12,174-y,ink);box(299,y+1,10,173-y,apricot);
    oval(304,y+6,3,2,'#b95652');
    for(let i=0;i<3;i++) r(300+3*i,y+2-i%2,2,2,'#ba514c');
  }
  heart(p,282+Math.sin(age*.4)*4,139-age*2);
  if(age>3) heart(p,304-Math.cos(age*.44)*4,145-age*1.6,'#ffae79');
}

function lamp(p,{age:a,count}) {
  const warm=count%2===1;
  p.ctx.save();
  p.ctx.globalAlpha=Math.min(1,(a+1)*.52,(16-a)*.32);
  p.light(85,148,142,warm?'#ffa23bb0':'#4a45bb9e');
  p.light(80,131,64,warm?'#ffde81b8':'#a8feffad');
  p.r(61,126,40,2,warm?'#fffcad':'#d0fff9');p.light(82,179,56,warm?'#ffe89a73':'#84dafa65');
  // A moth takes the scenic route round the lamp shade.
  const x=76+Math.cos(a*.5)*28,y=114-Math.sin(a*.5)*14,wing=a%3===0?2:5;
  p.light(x,y,11,'#ffdf8a9e');p.r(x,y,2,6,ink);
  for(const dx of [-1,1]) {
    p.line(x,y,x+dx*3,y-4,ink);
    p.oval(x+dx*(wing-1),y+1,wing-1,3,white);
    p.r(x+dx*3,y,2,2,'#cd774d');
  }
  p.ctx.restore();
}

function coffee(p,tap) {
  const a=tap.age,k=Math.min(1,(a+1)/4,(16-a)/4),y=182-Math.floor((15+a)*k);
  // It is very difficult to tell a cat from a plume of steam at 2 a.m.
  p.ctx.save();p.ctx.globalAlpha=k*.9;
  for(let i=0;i<4;i++) p.r(94+Math.sin(i+a*.55)*3,y+6+4*i,9,5,'#fff2de98');
  for(const x of [90,106]) p.slope(x,y-17,10,1,10,white);
  p.oval(98,y-3,13,9,white);p.r(92,y-5,2,3,ink);p.r(102,y-5,2,3,ink);
  p.r(97,y-2,3,1,'#ae4940');p.r(98,y-1,1,2,'#ae4940');
  if(a>=4) heart(p,115,y-14-a,rose);
  p.ctx.restore();
}

function screen(p,chat,tap) {
  const {age:a,count}=tap;
  const x=chat?165:178,y=chat?171:141;
  const w=Math.min(1,(a+1)*.35,(16-a)*.35);
  p.ctx.save();p.ctx.globalAlpha=w;
  if(chat) {
    p.box(134,160,63,24,white,3);
    for(let i=0;i<3;i++) heart(p,x-14+14*i,y+Math.sin(a*.8+i)*3,i===count%3?rose:'#eea15f');
  } else {
    // The screensaver is the lab cat chasing a cursor. It nearly gets it.
    p.box(139,119,78,48,'#173453',4);
    const cursor=147+Math.min(a,11)*5,bob=(a%4<2?1:-1);
    p.r(142,158,70,2,'#418d9f');p.r(145,161,67,1,'#367486');
    for(let i=1;i<7;i++) p.r(140+i*11,123+i%3*3,1,1,'#6eb7be');
    const cx=149+Math.min(43,Math.max(0,4*a-6)),cy=y+8+bob;
    p.box(cx-6,cy-5,13,10,lime);p.slope(cx-4,cy-10,4,1,5,lime);p.slope(cx+4,cy-10,4,1,5,lime);
    p.r(cx-3,cy-2,2,2,ink);p.r(cx+3,cy-2,2,2,ink);p.r(cx,cy+1,2,1,ink);
    p.r(cx+2*bob-5,cy+4,3,3,lime);p.r(cx+2*bob+2,cy+4,3,3,lime);
    p.line(cx-6,cy+2,cx-9,cy-2+bob,lime,2);
    if(a<10) {
      for(let j=0;j<7;j++) p.r(cursor+4,129+j,Math.floor(j*.8)+1,1,white);
    } else heart(p,203,134-a*.45,rose);
    p.light(180,145,50,'#73ffe123');
  }
  p.ctx.restore();
}

function comet(p,{x,y,age:a}) {
  const px=x+(a-5)*7,py=y+(a-5)*2;
  for(let i=0;i<9;i++) {
    p.r(px-i*5,py-i*1.5,6-i*.5,i<4?2:1,i<5?'#ffdc8c':'#f9b2699c');
    if(i>2) p.r(px-i*4,py-i*2-(a*i)%5,1,1,white);
  }
  p.light(px,py,12,'#ffcf7e9f');
  p.r(px-3,py,7,1,white);p.r(px,py-4,1,9,white);p.r(px-1,py-1,3,3,'#ffffff');
}

export function animateRoom(p,s,scene,f,tap) {
  const pet=tap && tap.x>=255 && tap.y>=107;
  if(s?.flags?.dog) animateDog(p,300,174,f,pet?tap:null);
  else kitten(p,f,pet?tap:null);
  if(!tap || pet) return;
  if(tap.x<=122 && tap.y>=158) return coffee(p,tap);
  if(tap.x<=122 && tap.y>=73) return lamp(p,tap);
  if(tap.y<96 && !(scene==='chat' && tap.x>=120 && tap.x<=239)) return comet(p,tap);
  screen(p,scene==='chat',tap);
}
