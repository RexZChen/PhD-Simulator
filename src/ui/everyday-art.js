// Four photographs one could plausibly find in the same camera roll.
import { appearance } from './avatars.js';

const ink='#11162e', deep='#242043', violet='#544370', red='#e16452',
  rose='#aa525e', apricot='#ffb26b', cream='#ffebba',white='#fffae5',green='#46a09a',ice='#89dbd3';

function apartment(p,night=false) {
  const {r,box,oval,line,n,light,grad}=p;
  r(0,-96,360,338,grad(-42,267,[ink,night?'#302446':'#a45a68',night?'#9b5659':'#ffb35d',deep]));
  r(34,8,186,148,ink);r(40,12,174,136,grad(12,134,night?['#131b49','#39559e','#ec919a']:['#7669ac','#ff9885','#ffe68e']));
  for(let i=0;i<20;i++) r(40+n(159),18+n(65),1+(night?0:n(11)),1,cream+'aa');
  oval(149,66,night?11:21,night?11:21,cream);light(149,66,43,'#ffb86761');
  for(let x=40;x<205;x+=16) {
    const y=95+n(19);
    r(x,y,15,151-y,night?deep:violet);r(x+1,y-2,10,3,violet);
    for(let i=0;i<3;i++) for(let j=0;j<5;j++) if(n(3)) r(x+2+j*2,y+5+i*8,1,4,night?apricot:cream);
  }
  for(const x of [68,98,198]) line(x+15,14,x-22,80,'#ffd9b436',3);
  r(104,9,7,143,ink);r(39,81,178,4,ink);r(32,147,198,7,ink);r(34,147,194,1,apricot);
  for(const x of [13,181]) for(let i=0;i<5;i++) {
    r(x+i*7,-96,8,252,night?'#372749':'#ab5160');
    r(x+i*7,-96,2,252,night?'#74405c':'#d87661');r(x+i*7+6,-96,2,252,'#1b193c5c');
  }
  for(const y of [86,132]) {
    r(239,y,112,7,ink);r(238,y,115,2,apricot);
    for(let x=244;x<338;x+=12) {
      const h=14+n(20);
      box(x,y-h,10,h,[ice,red,violet,rose,green][n(5)],1);r(x,y-h+4,10,2,cream);
      r(x+2,y-h+3,1,h-3,white+'7d');
    }
  }
  r(0,164,360,77,grad(164,74,['#66334a','#482b44',ink]));
  for(let j=0;j<35;j++) r(n(355),167+n(66),n(38),1,'#ffb37933');
}
function packingBox(p,x,y,w,h,title) {
  const {r,line,box,type}=p;
  const edge=Math.floor(w*.74);
  box(x-2,y-2,w+4,h+4,ink);
  r(x,y,w,h,'#975339');r(x,y,edge,h,'#df8750');r(x,y,edge,2,cream);
  r(x+edge,y,1,h,ink);r(x+4,y+h-5,w-7,1,'#6333437c');
  r(x+edge-15,y,11,h,apricot);r(x+edge-15,y,2,h,cream);
  for(let i=0;i<5;i++) r(x+edge-13+2*i,y+h-5,1,4,'#814449');
  if(title) {
    box(x+6,y+12,45,19,cream); type(x+10,y+19,title,ink);
  }
  r(x+edge+4,y+7,9,4,ink);line(x+edge+11,y+h-10,x+edge+11,y+h-17,cream);
  line(x+edge+7,y+h-15,x+edge+11,y+h-18,cream);line(x+edge+14,y+h-15,x+edge+11,y+h-18,cream);
}
function moving(p,s,who,portrait) {
  const {r,line,box,oval,light}=p;
  apartment(p);light(124,125,133,'#ffad533c');
  portrait(p,who,157,98,2);
  packingBox(p,96,123,128,65,'KITCHEN');
  for(const x of [93,213]) {
    box(x-2,136,19,18,ink,3);box(x,138,15,14,appearance(who).skin);r(x+4,144,9,1,rose);
  }
  packingBox(p,237,135,90,54,'LAB');packingBox(p,13,142,72,48);
  r(26,121,40,22,deep);line(30,99,30,123,ink,2);line(59,97,59,126,ink,2);
  box(20,126,50,12,ink);r(21,126,48,3,violet);r(26,134,7,1,green);
  oval(243,195,17,5,ink);oval(243,191,12,6,cream);oval(243,190,7,4,rose);r(231,191,24,4,apricot);
  for(const x of [141,162,183]) {r(x,162,14,2,'#954439');r(x,164,14,1,'#ffcf80');}
}
function bowl(p,x,y) {
  const {r,oval,slope,line}=p;
  oval(x,y+30,39,7,'#180f2ba1');
  slope(x,y,37,97,30,ink);slope(x,y+2,37,91,26,red);
  slope(x,y+8,55,80,11,cream);r(x-16,y+29,33,3,ink);
  for(let i=-3;i<=3;i++) {r(x+8*i-2,y+11,5,5,red);r(x+i*8,y+12,1,2,white);}
  oval(x,y,48,12,ink);oval(x,y,46,10,cream);oval(x,y,40,8,'#944440');
  for(let i=0;i<11;i++) {
    const a=3*i;
    line(x-18+a,y+3,x-10+a,y-4,i%2?apricot:cream,2);
  }
  oval(x-16,y-3,12,6,white);oval(x-14,y-2,5,4,'#ffac34');
  for(const [dx,dy] of [[22,-7],[30,-4],[-28,-5],[18,-3]]) {oval(x+dx,y+dy,6,4,'#257667');r(x+dx-1,y+dy-3,5,2,'#b3dd6a');}
  line(x+23,y+4,x+42,y-50,ink,3);line(x+23,y+4,x+42,y-50,apricot);
  line(x+16,y+3,x+33,y-51,ink,3);line(x+16,y+3,x+33,y-51,cream);
}
function dinner(p,s,who,portrait,{tabletop,mug}) {
  apartment(p,true);
  const {r,light,slope,line}=p;
  r(169,-96,4,150,ink); slope(171,44,74,14,22,ink);slope(171,47,63,12,16,green);
  r(143,66,57,3,apricot);r(163,68,16,5,cream); light(174,74,46,'#ffba4382');
  slope(172,69,219,57,114,'#ffc25116');
  portrait(p,who,142,108,2);portrait(p,s.player.name,229,108,2,true);
  tabletop(p,148);
  light(175,160,103,'#ff8e4b7f');
  mug(p,43,157,ice);mug(p,285,156,cream);
  bowl(p,117,166);bowl(p,226,167);
  line(71,211,167,213,'#ffd57b',2);line(74,216,167,215,'#d67c46',2);
}
function payroll(p,s,{tabletop,lamp,plant}) {
  const {r,box,light,type,oval,line}=p;
  apartment(p,true);tabletop(p,148);lamp(p,21,181);plant(p,301,145);
  box(77,86,142,109,ink,3);r(80,89,136,103,'#b9554b');
  r(83,92,130,97,apricot);r(87,96,123,89,'#ffcf81');
  // A phone on top of a very long itemized pay slip.
  box(94,59,105,125,ink);r(97,61,99,121,cream);
  for(let i=0;i<14;i++) {r(97+i*7,60,4,3,white);r(97+i*7,182,4,3,cream);}
  type(106,70,'PAY STUB',rose,2);r(105,84,78,2,ink);
  for(const [i,t] of ['GROSS','TAX','FEES','RENT','FOOD'].entries()) {
    type(106,92+10*i,t,deep);r(141,95+i*10,12,1,rose);r(161,93+i*10,12,3,rose);
  }
  r(106,144,72,1,rose);type(106,151,'NET',rose);r(105,169,66,2,rose);
  const cash=Math.floor(s.player.stats.money-(s.debt||0));
  box(187,72,77,122,ink,5);box(190,75,71,116,violet,4);box(193,78,65,108,deep);
  r(202,85,46,3,ink);r(217,85,15,2,'#afa4ba');r(216,181,20,2,ice);
  type(204,97,'BALANCE',cream);
  const figure=String(cash);
  type(226-4*figure.length,108,figure,cash<0?'#ff8b76':ice,2);
  box(198,126,55,26,green,3);type(207,133,'HOME',cream);
  for(let i=0;i<3;i++) r(208+i*6,143,3,3,white);
  r(206,161,39,1,violet);r(206,166,19,1,violet);
  light(236,120,59,'#5afffb21');
  for(const x of [52,65,80]) {oval(x,192,9,4,ink);oval(x,190,8,4,apricot);r(x-6,188,10,1,cream);}
  line(109,196,171,208,ink,6);line(109,195,171,207,red,4);line(170,207,180,210,cream,2);
}

function terminal(p,s,who,portrait) {
  const {r,line,grad,n,type,box,oval,light}=p;
  r(0,-96,360,338,grad(-54,227,['#080f2b','#223978','#745483','#fe937c']));
  for(let i=0;i<70;i++) r(n(360),n(150)-84,1,1,'#7899d8');
  oval(281,75,14,14,cream);light(282,75,53,'#ffdea879');
  for(let x=0;x<360;x+=18) {
    const y=95+n(32);
    r(x,y,17,175-y,deep);r(x+1,y+1,3,155-y,violet);
    for(let i=0;i<4;i++) for(let j=0;j<5;j++) if(n(4)<2) r(x+4+i*3,y+5+j*7,2,3,n(3)?violet:apricot);
  }
  r(0,164,360,76,grad(154,71,['#60436d','#36345e','#151432']));
  for(let x=0;x<360;x+=38) r(x,182,18,2,apricot);
  for(let j=0;j<131;j++) r(n(356),165+n(65),n(15),1,n(3)?'#9dadfa40':'#ffb3784d');
  // Lit glass shelter. The walk home will start from this exact bench.
  r(56,65,194,132,'#2d4056c9');r(60,70,181,70,'#7390c640');
  for(const x of [59,152,239]) {r(x,59,7,143,ink);r(x+4,65,1,130,green);}
  for(let i=0;i<6;i++) line(67+i*30,135,97+i*30,70,'#a5e8e61a',2);
  box(42,53,214,15,ink);r(45,55,206,6,'#427b90');r(53,66,195,3,ice);light(156,65,79,'#8ff5ef38');
  r(73,87,27,42,cream);type(77,92,'23:42',ink);r(75,101,21,2,red);
  for(let j=0;j<4;j++) r(77,108+j*4,n(8)+12,1,rose);
  r(272,103,5,96,ink);box(257,94,35,34,ink);box(259,96,31,30,'#365983');
  type(264,101,'BUS',white,2);r(266,115,17,2,ice);
  for(const [x,name] of [[132,who],[192,s.player.name]]) {
    for(const i of [-11,8]) {
      r(x+i,146,12,39,ink); r(x+i+2,152,6,26,'#2e3660');
      box(x+i-1,178,17,8,ink);r(x+i+1,181,13,2,cream);
    }
    portrait(p,name,x,118,1,x===192);
    r(x-15,134,3,16,'#07132369');r(x-7,133,14,2,'#ffb96680');
  }
  r(83,154,148,8,ink);r(86,154,142,3,apricot);
  for(const x of [94,213]) r(x,161,7,31,ink);
  box(158,147,13,8,ink);r(161,149,7,3,ice);light(165,149,11,'#57ffff66');
}

export const personalArt=['paycheck','moving','noodles','busStop'];
export function paintPersonal(p,s,scene,who,portrait,props) {
  if(scene==='paycheck') return payroll(p,s,props);
  if(scene==='moving') return moving(p,s,who,portrait);
  if(scene==='noodles') return dinner(p,s,who,portrait,props);
  return terminal(p,s,who,portrait);
}
function steam(p,f,x,y) {
  for(let j=0;j<4;j++) {
    const t=(f+7*j)%26;
    p.r(x+Math.round(5*Math.sin(t/4))+j*6-7,y-t,2,5,t>17?'#fff5b92b':'#ffedcd93');
  }
}
export function animatePersonal(p,s,scene,f,tap) {
  const {r,line,oval,box,type,light}=p;
  if(scene==='busStop') {
    for(let i=0;i<57;i++) {
      const px=(i*67-Math.floor(f/2)+3600)%360,py=(i*37+f*6)%295-74;
      line(px,py,px-1,py+5,'#c9e8ff68');
    }
    const distance=tap?4:Math.abs((f+12)%110-55);
    const front=360+5*distance-79;
    box(front,133,170,57,ink,6);r(front+2,140,124,39,'#246f82');
    r(front+5,143,47,19,deep);type(front+9,150,'CAMPUS',apricot);
    for(let i=0;i<5;i++) {
      r(front+59+i*17,141,14,19,cream);r(front+59+i*17,143,13,16,'#b67a79');
    }
    r(front+3,164,150,3,apricot);r(front+4,172,8,4,white);
    light(front+4,174,27,'#ffd57dce');oval(front+25,188,10,9,ink);oval(front+25,188,6,5,violet);
    if(tap) {
      box(144,80,40,15,ink);type(150,85,'11:42',apricot);
      r(163,94,3,3,ink);
      for(let j=0;j<5;j++) r(283+j*9,189+j%2*4,4+j*3,1,apricot);
    }
  } else if(scene==='noodles') {
    steam(p,f,119,150);steam(p,f+8,236,150);
    light(172,74,20,'#ffc45060');
    if(tap) {
      // The argument over who gets the extra egg.
      const u=Math.min(1,tap.age/10);
      const x=Math.round(116+104*(tap.count%2?u:1-u)),y=159-Math.round(31*Math.sin(u*Math.PI));
      oval(x,y,10,6,white);oval(x+2,y,4,4,apricot);
      line(x+6,y-2,x+19,y-38,ink,2);line(x+1,y-2,x+14,y-38,ink,2);
    }
  } else if(scene==='moving') {
    for(let j=0;j<5;j++) r(35+j*6,133,2,2,(f+j)%6<3?ice:deep);
    if(tap) {
      const a=120-Math.min(32,tap.age*6);
      for(const x of [111,130]){
        r(x,a+4,3,119-a,ink);r(x-3,a+2,9,7,'#adbbd0');
        for(let i=0;i<3;i++) r(x-3+3*i,a-3,2,9,white);
      }
    }
  } else {
    if(f%16<8) light(245,141,12,'#8effc470');
    for(let j=0;j<3;j++) r(208+j*6,142+Number((f+2*j)%12<5),3,3,cream);
    if(tap) {
      box(106,122,75,31,rose,2);box(108,124,71,27,cream,2);
      type(118,129,'RECEIPT',rose,2);type(124,142,'REQUIRED',ink);
    }
  }
}
