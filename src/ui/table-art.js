// The same object comes back with a few new marks on the next visit.
import { dinnerSpot, paintDinner, animateDinner } from './dinner.js';
import { tableKeys,firstTable } from '../data/roots.js';

const dark='#18172e',wine='#793a48',gold='#ffd170',cream='#fff0c1',paper='#f2c08a',mint='#78d1b3';
export const tableArt=['supper',...tableKeys.map(k=>'keepsake-'+k)];
const keyOf=scene=>scene.slice(9);
function star(p,x,y,c=gold) {
  p.r(x-3,y,7,1,c);p.r(x,y-3,1,7,c);p.r(x-1,y-1,3,3,c);
}

function feast(p,tools,s,key) {
  const {skyline,tabletop,windowFrame,plant}=tools;
  const {r,line,oval,light,slope}=p;
  const time=key==='moon' || key==='soup'?'night':key==='noodles'?'rain':'evening';
  skyline(p,time,false,s.program?.id);
  windowFrame(p,false);tabletop(p,144);
  // A checked cloth with a stitched edge, warm diagonal pools of light.
  for(let i=0;i<94;i++){
    const x=62-Math.floor(i*.82),w=236+2*(62-x);
    r(x,151+i,w,1,i%12===0?'#ab5d58':i%12<5?'#8b424e':'#733847');
    for(let j=0;j<=16;j++) {
      const col=x+Math.round(w*j/16);
      r(col,151+i,j%2?7:2,1,j%2?'#e0955c42':'#f3806f48');
    }
    for(const t of [x+4,x+w-7])r(t,151+i,3,1,gold);
  }
  light(191,167,135,'#ffb03e6e');
  plant(p,325,132);
  for(const x of [38,320]) {
    const y=x===38?74:61;
    r(x,-96,2,y+97,dark);r(x-4,y,10,7,dark);slope(x+1,y+5,35,13,16,dark);
    slope(x+1,y+6,30,11,13,'#d68948');oval(x+1,y+19,13,3,'#ffda78');
    oval(x+1,y+21,5,4,cream);light(x,y+21,53,'#ffae43aa');
  }
  for(let j=0;j<=10;j++){
    const x=45+j*26,y=53+Math.round(15*Math.sin(j*Math.PI/10));
    line(x,y,x+26,y+Math.round(4.5*Math.cos((j+.5)*Math.PI/10)),dark);
    r(x,y,2,6,dark);oval(x+1,y+7,2,3,j%3?cream:mint);light(x+1,y+7,10,'#ffc156ab');
  }
}

function pot(p,returning) {
  const {box,r,line,oval}=p;
  oval(183,185,85,11,'#21152f89');
  for(const x of [92,237]){
    box(x,124,32,14,dark,3);r(x+3,126,25,4,'#596886');r(x+5,127,12,1,cream);
  }
  box(113,108,134,76,dark,10);oval(180,175,65,14,dark);
  box(116,109,128,73,'#214572',9);oval(180,173,63,13,'#214572');
  box(118,115,109,61,'#277998',7);box(125,132,11,36,'#55b4b1',4);
  r(127,136,3,21,'#83dbcb');r(237,128,2,39,'#377b9e');
  oval(180,110,68,21,dark);oval(180,110,65,19,'#9cc8ce');oval(180,110,62,16,'#3b3f58');
  oval(180,113,60,13,'#c85b31');oval(180,111,55,10,'#f39e45');
  for(let j=0;j<18;j++)oval(139+p.n(84),105+p.n(12),3,1,[cream,'#833c2c','#638543','#fff196'][p.n(4)]);
  line(208,109,241,65,dark,6);line(209,108,242,65,'#934b36',4);line(209,108,242,65,gold);
  oval(207,109,12,3,'#793e35');oval(208,110,11,2,'#d17839');
  for(let i=0;i<7;i++) star(p,146+i*12,146+(i%2)*4);
  if(returning) for(let j=0;j<2;j++)for(let i=0;i<7;i++)star(p,146+i*12,156+j*10+(i%2)*4,cream);
  for(const x of [70,279]){
    oval(x,194,30,5,'#3c223f88');p.slope(x,168,24,52,24,dark);
    p.slope(x,169,22,47,20,cream);oval(x,168,25,7,dark);oval(x,168,23,5,paper);
    oval(x,169,20,4,'#d97439');r(x-5,167,7,2,'#61743b');r(x+6,169,5,2,gold);
  }
}

function cake(p,returning) {
  const {r,line,oval,box,type}=p;
  oval(180,186,101,17,'#321a36a1');
  box(92,109,176,77,dark,7);box(94,109,172,73,'#9b3744',7);
  r(97,168,166,2,gold);r(95,174,169,1,gold);r(99,177,7,4,'#b6554e');
  box(91,103,178,61,dark,5);box(94,105,172,56,gold,4);box(98,109,164,48,'#81343e');
  if(!returning) {
    oval(179,147,65,24,dark);oval(179,144,63,23,paper);
    oval(179,141,59,21,'#ab432d');oval(179,135,58,22,'#cd6332');
    oval(179,131,58,20,gold);oval(179,131,54,18,'#d47935');
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,b=a+Math.PI/8;
      line(179,131,179+55*Math.cos(a),131+19*Math.sin(a),wine,2);
      star(p,179+39*Math.cos(b),131+13*Math.sin(b),cream);
    }
  } else {
    box(104,111,152,45,'#ad4642',3);
    for(let j=0;j<6;j++){
      const x=116+j*23,y=121+j%2*4;
      oval(x,y,7,6,dark);oval(x,y,6,5,paper);oval(x,y,3,3,wine);
      r(x-1,y+4,4,18,paper);r(x,y+19,9,3,paper);r(x+3,y+14,4,3,paper);
    }
    line(232,123,246,116,'#ff7258',2);
  }
  oval(180,93,76,15,dark);oval(180,91,74,14,'#be4d3e');oval(180,91,70,12,gold);
  oval(180,91,68,11,'#8e384b');type(140,86,'FULL MOON',cream,2);
}

function dumplings(p) {
  const {box,oval,line,r}=p;
  oval(153,177,77,9,'#30173794');
  box(178,106,65,57,dark,14);box(178,109,61,51,'#c6d5bd',12);box(183,116,48,37,wine,9);
  box(115,94,98,83,dark,9);box(118,96,92,77,'#eddbad',9);r(123,115,7,49,cream);
  r(193,109,16,56,'#ccb78e');r(136,103,15,70,'#fff6d5a5');
  oval(164,97,48,10,dark);oval(164,97,46,8,'#24627b');oval(164,97,43,5,'#815044');
  r(187,92,8,13,'#dcac81');r(190,92,3,8,'#9d7166');
  r(118,109,92,4,'#327489');r(118,154,92,3,'#327489');
  for(let i=0;i<5;i++) oval(165+9*Math.sin(1.256*i),134+8*Math.cos(1.256*i),6,5,'#dc6546');
  oval(165,134,5,4,gold);
  oval(237,184,68,14,dark);oval(237,181,67,13,cream);oval(237,181,61,10,paper);
  for(const x of [197,234,271]){
    oval(x,179,18,8,'#b66b4b');oval(x,176,18,8,cream);
    for(let j=-2;j<3;j++){oval(x+5*j,169+j*j,4,4,cream);r(x+j*5,170+j*j,2,4,'#e1ac79');}
  }
  for(const dx of [0,5])line(74+dx,195,141+dx,168,dark,3);
  for(let i=0;i<40;i++)r(100+p.n(90),174+p.n(22),2,1,cream);
}

const plugs=[109,177,245,65,151,240];
function cookers(p) {
  const {r,box,oval,type}=p;
  for(let i=0;i<6;i++) {
    const x=plugs[i],y=i<3?113:160;
    const c=['#77b3b0','#dda2ad','#e3c36f','#8faed9','#95b88b','#de7359'][i];
    p.line(x-6,y+9,x+50,y+30,dark,2);
    oval(x,y+30,39,6,'#38233a');
    box(x-34,y-18,68,49,dark,7);box(x-32,y-17,64,45,c,7);
    r(x-22,y+3,4,21,'#fdf1a9a0');r(x+19,y+1,9,22,'#33183950');
    oval(x,y-16,34,11,dark);oval(x,y-18,31,9,cream);oval(x,y-19,25,7,paper);
    box(x-14,y-30,28,12,dark,4);box(x-11,y-27,22,9,c,2);
    box(x-14,y+3,29,20,dark,4);r(x-9,y+7,17,5,'#346868');
    type(x-6,y+14,'0'+(i+1),cream);
  }
}

function placeCard(p,returning) {
  const {r,box,slope,line,oval,light}=p;
  for(const x of [76,284]){
    oval(x,181,21,5,dark);r(x-4,145,8,36,paper);box(x-9,105,19,44,dark);
    box(x-7,107,15,40,cream);r(x+3,107,4,36,paper);r(x-1,102,2,6,dark);
    light(x,97,30,'#ffb946c0');slope(x,85,11,1,16,gold);oval(x,98,3,5,cream);
  }
  oval(180,185,88,10,'#351c3280');
  slope(243,113,41,2,65,dark);slope(243,116,36,2,59,'#cb916f');
  for(let i=0;i<64;i++){
    const x=120-Math.floor(i/4);
    r(x,115+i,125,1,dark);r(x+2,115+i,121,1,cream);
  }
  r(120,116,123,3,paper);r(108,175,118,2,paper);
  for(let i=0;i<4;i++) {
    const x=132+20*i,dy=143+(i%2)*2;
    const c=returning?dark:'#9d7965';
    line(x,dy+10,x+6,dy-8,c,2);line(x+6,dy-8,x+9,dy+6,c,2);
    line(x+9,dy+6,x+15,dy-2,c,2);line(x+15,dy-2,x+19,dy+6,c,2);
  }
  line(158,132,165,125,wine,2);line(132,159,209,158,'#c48558');
  line(184,197,269,182,dark,5);line(185,197,268,182,gold,3);r(269,182,6,6,wine);
}

function rehearsal(p) {
  const {r,box,line,oval}=p;
  oval(180,186,95,16,'#2c193399');
  for(const x of [96,180]){
    box(x,92,86,96,dark,3);box(x+1,91,83,95,wine);
    r(x+3,88,79,94,'#d7a47f');r(x+5,84,76,96,cream);
    for(let i=0;i<3;i++){
      const y=100+25*i;
      for(let j=0;j<5;j++)r(x+11,y+j*3,63,1,'#655065');
      for(let j=0;j<4;j++)r(x+13+j*18,y,1,13,'#655065');
      r(x+12,y+16,27,1,'#aa6549');r(x+44,y+16,17,1,'#aa6549');
      line(x+29+i*10,y-2,x+32+i*10,y-6,'#d14335',2);
    }
    r(x+13,90,39,2,wine);
  }
  line(78,195,147,180,dark,4);line(78,195,147,180,gold,2);r(147,179,4,4,paper);
}

function family(p,portrait,returning) {
  const {r,box,oval,line}=p;
  oval(180,185,92,10,'#36172b9a');box(115,72,131,117,dark,7);
  box(118,75,125,110,'#525e89',6);box(122,79,117,99,dark,3);
  r(126,83,109,91,'#b06964');r(132,89,82,57,'#efbc7c');
  for(let i=0;i<15;i++)r(135+i*6,110-(i*7)%12,4,15+i%3,'#83536a');
  p.ctx.save();p.ctx.beginPath();p.ctx.rect(126,83,109,91);p.ctx.clip();
  portrait(p,'family tooth',180,132,2.4,false);
  p.ctx.restore();
  box(180,141,16,6,'#8e3f40');r(182,142,10,3,cream);r(186,142,3,3,returning?cream:'#8e3f40');
  r(126,163,109,11,'#211d34b9');box(168,165,26,7,'#eb6958');r(176,167,10,2,cream);
  box(214,157,56,36,dark,6);box(217,159,50,31,'#449281',5);
  box(214,142,56,35,dark,5);box(216,144,52,30,mint,4);
  line(236,156,241,163,wine,3);line(241,163,250,152,wine,3);r(237,177,10,6,gold);
}

export function paintTable(p,s,scene,tools) {
  const key=scene==='supper'?dinnerSpot(s):keyOf(scene),returning=!!firstTable(s);
  feast(p,tools,s,key);
  if(scene==='supper') return paintDinner(p,s,tools);
  switch(key) {
    case 'iftar': return pot(p,returning);
    case 'moon': return cake(p,returning);
    case 'shabbat': return placeCard(p,returning);
    case 'potluck': return cookers(p);
    case 'reunion': return dumplings(p);
    case 'call': return family(p,tools.portrait,returning);
    case 'choir': return rehearsal(p);
    case 'solo':
      tools.books(p,112,191,134,5);
      tools.mug(p,126,118,'#80c9bc');tools.mug(p,208,118,cream);
      p.box(151,133,54,34,dark);p.box(152,132,51,33,cream);
      p.type(157,138,'LIBRARY',wine);p.r(157,145,40,1,wine);
      for(let i=0;i<21;i++)p.r(157+i*2,149,1,8+i%3,wine);
      break;
  }
}

export function animateTable(p,s,scene,frame,tap) {
  const {r,oval,light}=p,key=keyOf(scene);
  for(const [x,y] of [[38,96],[320,82]])light(x,y,34+4*Math.sin(frame*.4),'#ffb85263');
  if(scene==='supper') return animateDinner(p,s,frame,tap);
  if(['iftar','solo','reunion'].includes(key)) {
    const positions={iftar:[[145,103],[186,108],[168,104]],reunion:[[200,166],[263,166]],solo:[[134,116],[219,116]]};
    for(const [x,y] of positions[key])for(let i=0;i<4;i++) {
      const t=(frame+x+i*8)%31;
      r(x+Math.sin((t+x)/5)*3,y-t,2,6,t<18?'#fff5c679':'#ffe6c636');
    }
  }
  if(key==='potluck') for(let i=0;i<6;i++) {
    const lit=tap || (frame+18-i*3)%23<14;
    const x=plugs[i],y=i<3?122:169;
    r(x-6,y-1,11,3,lit?gold:'#419481');if(lit) light(x,y,11,'#ff973cc5');
  }
  if(key==='call') {oval(133,90,2,2,frame%12<8?'#d44550':cream);r(137,90,9,1,cream);}
  if(key==='shabbat') for(const x of [76,284])oval(x+Math.round(Math.sin(frame+x)),96,3,6,cream);
  if(key==='moon')star(p,firstTable(s)?117:155,124,frame%20<7?'#fffbb5':'#ffd170');
  if(key==='choir')r(111+(frame%32)*4,99,2,15,'#c9614599');
  if(!tap) return;
  for(let i=0;i<8;i++){
    const a=2*Math.PI*i/8,d=6+tap.age*1.9;
    star(p,tap.x+Math.sin(a)*d,tap.y+Math.cos(a)*d-tap.age,i%2?mint:cream);
  }
  if(key==='iftar')for(let j=0;j<2;j++)for(let i=0;i<7;i++)star(p,146+i*12,156+j*10+(i%2)*4,cream);
  if(key==='reunion')for(let i=1;i<30;i++)r(156+25*Math.sin(i),74+(i*tap.age)%20,2,2,cream);
}
