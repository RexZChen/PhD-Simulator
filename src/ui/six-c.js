import { neighborhoodStore,storefront } from '../data/grocers.js';

// The same bus serves campus and the edge of the grocery store parking lot.
// Its missed connection is scenery. No tap on the picture advances the day.
const ink='#15152f',black='#0c1128',wood='#783e46',cream='#ffebb9',white='#fffbda';
const gold='#ffc15f',teal='#28818a',red='#cb4850',blue='#555988',ice='#9fe7dc';
function stopSign(p,x,y) {
  const {r,box,type,light}=p;
  r(x-1,y,5,183-y,ink);r(x,y,1,181-y,'#91809a');
  box(x-12,y,27,42,ink,3);box(x-10,y+2,23,38,cream);
  box(x-9,y+3,21,18,teal);
  type(x-5,y+7,'6C',white,2);
  r(x-9,y+22,21,2,ink);
  for(let i=0;i<4;i++)r(x-7,y+26+3*i,15-3*(i%3),1,wood);
  light(x,y+10,24,'#cbfff22b');
}
function shelter(p,time) {
  const {r,line,grad,box,light,type,slope}=p;
  r(199,99,122,77,'#152347b0');
  for(const x of [198,237,318]) {
    r(x,93,5,89,ink);r(x+1,95,2,83,blue);
  }
  for(const x of [211,251,288]) {
    line(x+24,99,x,138,'#b4ceff21',4);line(x+21,99,x-3,138,'#b4ceff36');
  }
  r(207,106,26,34,teal);r(208,107,24,32,cream);
  type(210,111,'CAMPUS',teal);type(210,118,'LOOP',teal);
  r(213,126,14,9,red);r(215,128,10,5,cream);r(220,133,4,4,teal);
  slope(260,81,151,108,13,ink);
  slope(260,83,137,107,8,teal);
  r(184,92,150,9,ink);r(185,93,148,3,'#467a99');
  r(188,98,141,1,'#afa1bd');r(216,101,83,3,cream);
  r(207,104,99,34,grad(103,36,['#ffe8b045','#e3ffff00']));
  light(262,103,62,'#ffc07537');
  box(221,148,83,12,ink);r(223,149,79,6,wood);r(223,150,79,2,'#ee9662');
  r(220,159,86,5,ink);r(220,158,86,2,'#b9514f');
  for(const x of [225,298])r(x,162,4,15,ink);
  // A single campus safety light and its very optimistic timetable.
  box(284,107,28,12,ink,1);type(288,111,time,gold);
}
function market(p,s) {
  const shop=neighborhoodStore(s);
  const {r,type,box,oval,line,light,grad}=p;
  r(183,109,184,69,ink);r(186,110,174,64,'#ac5145');
  for(let i=0;i<56;i++)r(187+p.n(168),114+p.n(56),p.n(5)+4,2,'#802c404a');
  box(198,86,164,34,ink,3);box(201,88,161,28,'#893f48');
  r(203,89,157,24,shop?.ink||'#d95149');r(205,90,155,2,'#ffb25b');
  const sign=shop?storefront(shop):'MART',size=sign.length<=5?3:2;
  type(210,96,sign,wood,size);type(209,95,sign,cream,size);
  // A plump, little tomato on an illuminated fascia.
  if(sign.length<=7) {
    oval(278,100,10,10,ink);oval(278,100,9,9,cream);
    oval(278,101,6,5,red);line(275,95,281,98,teal);line(281,95,277,98,teal);
    r(274,100,2,1,white);
  }
  type(309,96,'OPEN',gold,2);
  for(const x of [195,235,275,315]) {
    r(x,118,39,55,ink);r(x+2,120,34,50,grad(120,50,['#ffeb91','#ff9460','#ae4661']));
    for(let i=0;i<4;i++) {
      const y=141+i*7;
      r(x+4,y,31,2,wood);
      for(let j=0;j<6;j++)r(x+4+j*5,y-4,4,p.n(2)+3,['#bf6551','#ffe293','#518b72','#6d4550'][p.n(4)]);
    }
    line(x+13,128,x+2,150,'#fff6b055',3);
    r(x+18,131,2,40,wood);
  }
  r(192,119,168,12,ink);
  for(let i=0;i<14;i++) {
    const x=192+i*12;
    box(x,117,12,14,i%2?red:cream,2);
    r(x,114,12,12,i%2?'#f1634b':white);
    r(x,122,12,2,i%2?'#da4947':'#ffc781');
  }
  light(262,129,79,'#ffda6442');
  // A 25 lb sack, larger than the milk crate behind it.
  box(273,156,62,20,ink);r(275,158,58,14,teal);
  for(let i=0;i<5;i++)r(277+i*10,159,7,9,'#28536b');
  for(let i=0;i<9;i++){
    const x=305+p.n(33),y=153-p.n(4);
    oval(x,y,4,3,i%2?'#6ba259':'#ec6352');r(x-2,y-2,2,1,cream);
  }
  box(272,141,33,37,ink,4);box(274,142,29,34,'#f1ae72',4);
  box(274,141,25,32,cream,3);r(272,139,32,4,red);r(273,140,26,1,'#ff9470');
  r(276,148,21,11,'#cc4851');type(279,151,'RICE',white);type(278,163,'25 LB',wood);
  r(242,174,111,3,ink);
}
export function paintStreet(p,s,scene,portrait) {
  const {r,n,oval,line,grad,light}=p;
  const shop=scene==='market';
  r(0,153,360,87,grad(153,87,['#ad7878','#655274','#272345']));
  r(0,164,360,13,'#735075');r(0,174,360,3,'#322b51');
  for(let i=0;i<20;i++) r(i*27-12,166,1,8,'#281d3a80');
  for(let i=0;i<157;i++)r(n(360),179+n(56),3+n(14),1,i%3?'#af789236':'#40274177');
  for(let i=0;i<7;i++)r(i*65,209,36,2,'#ffe69284');
  for(let i=0;i<4;i++)line(270+25*i,190,251+28*i,211,'#fff7e054',4);
  for(const x of [24,92]){
    r(x,53,4,111,ink);r(x-11,60,25,3,ink);
    for(let i=-1;i<2;i++) r(x+i*9,57,3,5,'#43354f');
    for(let i=-1;i<2;i++)for(let j=0;j<69;j++) {
      const dx=j/68;
      r(x+j,60+i*6+Math.sin(dx*Math.PI)*9,1,1,'#252137');
    }
  }
  line(92,54,170,67,ink);line(170,67,365,31,ink);
  for(let i=0;i<15;i++)oval(n(53)-8,127+n(24),n(23)+6,n(13)+7,'#292449');
  if(shop)market(p,s);else shelter(p,scene==='lastBus'?'11:40':'08:42');
  const x=shop?249:265;
  // Same face, hair and clothes as the Friday table.
  oval(x,178,24,4,'#291e4fac');
  portrait(p,s.player.name,x,142,1,true);
  for(const i of [-1,1]) {
    r(x+i*6-4,164,9,13,ink);r(x+i*6-3,165,5,9,'#36416a');
    r(x+i*6-6,175,10,4,ink);r(x+i*6-5,177,9,1,cream);
  }
  r(x+8,151,11,17,ink);r(x+10,153,7,13,red);r(x+11,154,5,2,gold);
  r(x+10,160,6,1,ink);
  stopSign(p,shop?170:190,101);
  light(312,132,88,shop?'#ffc37640':'#acf3ff1e');
}

function wheel(p,x,y,turn) {
  const {oval,r}=p;
  oval(x,y,10,10,black);oval(x,y,8,8,ink);oval(x,y,6,6,'#a58894');
  oval(x,y,5,5,'#444562');oval(x,y,2,2,'#dfbec2');
  for(let k=0;k<4;k++)r(x+4*Math.cos(turn+k*1.57),y+4*Math.sin(turn+k*1.57),1,1,cream);
}
function coach(p,x,y,dark,moving,frame,tap) {
  const {ctx,r,box,line,type,oval,grad,light}=p;
  ctx.save();ctx.translate(Math.round(x),y);
  oval(94,71,99,5,'#19182c91');
  for(let i=0;i<4;i++)r(179+i*4,69+i*3,40-i*7,1,'#ffc3815e');
  box(0,-2,185,69,black,5);box(15,-7,77,8,ink);
  r(16,-6,75,4,'#707a9e');r(23,-5,65,1,ink);
  box(1,0,182,61,'#ffe8b4',5);r(2,7,181,14,cream);
  r(2,11,181,38,ink);
  for(let i=0;i<5;i++) {
    const a=5+i*25;
    r(a,13,23,23,grad(13,25,dark?['#de9270','#655477','#3e355e']:['#9be5df','#469795','#3e416b']));
    r(a,14,22,1,'#f8e7aecc');
    if(i!==3) {
      const k=a+(i===1?10:14);
      oval(k,26,4,5,'#252441');r(k-3,30,7,4,ink);r(k-6,32,12,4,ink);
      r(k+2,25,2,3,dark?'#ba6460':'#ffb671');
      r(k-2,21,4,1,'#673c53');
    }
    line(a+13,13,a+2,34,'#ffe79425',3);r(a,21,23,1,'#41476777');
  }
  r(4,38,179,18,teal);r(4,41,178,3,ice);r(4,54,178,6,'#194460');r(4,56,178,2,'#437282');
  r(3,60,179,4,'#242a4a');r(4,61,177,1,'#886588');
  for(let i=0;i<4;i++)r(8,47+i*3,17,1,ink);
  box(48,40,70,20,ink);r(50,41,66,16,'#f6c37c');
  type(53,44,'FREE RIDE',ink);type(53,51,'WITH STUDENT ID',red);
  r(128,12,24,50,ink);
  for(const i of [0,1]) {
    r(130+11*i,14,9,42,'#263759');
    r(130+11*i,14,9,18,'#54617c');
    line(138+11*i,16,130+11*i,25,'#98aacc');r(137+10*i,38,1,13,gold);
  }
  r(154,2,28,37,ink);type(159,5,'6C',gold,2);
  r(156,17,25,18,'#497090');r(167,20,1,15,'#2f344c');
  line(180,18,171,31,'#8bd8d28d',3);
  oval(163,26,4,5,ink);r(159,31,10,5,ink);r(165,26,2,2,cream);
  r(177,40,4,10,ink);r(178,41,3,4,red);
  r(179,49,5,5,white);r(185,19,4,8,ink);r(181,19,6,2,ink);
  r(2,45,3,6,'#f44e58');r(4,4,3,3,red);
  for(const i of [14,135,150])r(i,4,4,2,gold);
  if(!moving && frame%9<4){r(173,41,6,4,gold);light(175,43,11,'#ff9b18b5');}
  if(dark) {
    light(185,52,29,'#ffe98182');light(2,47,19,'#ff4949a3');
    for(let i=0;i<14;i++)r(183,50+i,34+i*2,1,'#ffebad21');
  }
  wheel(p,36,62,moving*.12);wheel(p,164,62,moving*.12);
  if(tap) {
    r(79,20,23,16,'#4e5275');r(81,22,19,12,ink);
    for(let i=0;i<2;i++)r(85+9*i,25,3,3,white);
    r(89,30,4,1,gold);r(103,11,3,2,cream);
    line(85,22,81,17,ink,2);line(95,21,98,17,ink,2);
  }
  ctx.restore();
}

export function animateStreet(p,s,scene,frame,tap) {
  const shop=scene==='market',dark=scene==='lastBus';
  // The next one comes just as this one leaves the frame. Only a tap
  // causes the bus to move, a reduced-motion tap simply reveals the rider.
  const a=tap && !tap.still?tap.age:0;
  const dx=a<9?Math.round(a*a*4.8):-Math.round((16-a)**2*4.8);
  const x=(shop?-21:5)+dx;
  coach(p,x,119,dark,dx,frame,!!tap);
  if(shop) {
    p.light(323,99,18,frame%59===2?'#cb474010':'#ffc4515a');
    if(tap && tap.x>218) {
      const y=127-Math.sin(a*Math.PI/16)*14;
      p.box(276,y-10,32,14,ink);
      p.type(282,y-5,'25 LB',gold);
    }
  }
}
