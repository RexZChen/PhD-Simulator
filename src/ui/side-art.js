// The reader owns the frame clock and reduced-motion behavior. All motion
// here is a function of the frame, never the simulation's random stream.
import { sideHistory } from '../data/side-stories.js';
import { appearance } from './avatars.js';

export const sideArt=['nightTape','paperBot'];
const ink='#11162d',navy='#202342',plum='#4e385a',slate='#50597d',paper='#ffebba',white='#fffcde',
  gold='#ffbc63',scarlet='#de4454',amber='#d27946',teal='#267787',ice='#89e8da',rose='#ff886a';
const {sin,cos,round,abs,PI}=Math;

function city(p,dawn) {
  const {r,box,oval,grad,n,light}=p;
  r(0,-96,360,337,grad(-56,275,dawn?['#292557','#975685','#ffab72','#ffe8aa']:
    ['#0b1336','#203979','#4067ad','#a86090']));
  oval(228,47,19,19,paper);light(228,47,67,'#ffb38070');
  for(let i=0;i<75;i++)r(n(360),n(100)-28,1+n(2),1,'#ffecbbbd');
  for(let layer=0;layer<2;layer++) {
    for(let x=0;x<360;) {
      const w=17+n(23),h=19+n(54),y=126-h+layer*11;
      r(x,y,w,h,layer?navy:'#363c77');
      r(x+4,y-4,w-9,6,layer?navy:'#363c77');
      r(x,y,w,1,'#b17f99');
      for(let j=0;j<h-9;j+=9) for(let k=4;k<w-2;k+=7) if(n(4))
        r(x+k,y+j+4,3,4,[gold,'#f58762','#91c9ef','#65649b'][n(4)]);
      x+=w+2;
    }
  }
  r(0,136,360,102,grad(136,102,[slate,plum,ink]));
  for(let i=0;i<85;i++)r(n(360),138+n(42),3+n(26),1,i%2?'#e4be8b67':'#e2839333');
  for(const x of [25,156,334]) {
    r(x,73,3,67,ink);r(x-7,71,17,5,ink);r(x-5,75,13,3,paper);
    light(x,78,27,'#ffd56d61');
  }
  box(239,110,41,23,ink);r(240,111,39,20,teal);r(240,111,39,2,ice);
  for(let i=0;i<5;i++)r(242+i*7,115,5,8,paper);
}

function recorder(p,s,side) {
  const {r,box,line,type,oval,light,grad}=p;
  const skin=appearance(s.player.name).skin;
  // A battered portable deck. Two reels turn over the same dark strip.
  box(104,95,142,146,ink,8);
  box(107,98,136,141,'#974052',6);
  box(111,98,128,134,grad(98,132,[rose,scarlet,'#9b314a']),4);
  r(114,98,122,3,'#ffcd85');r(111,102,3,101,'#fe825e');
  box(120,87,33,12,ink);r(123,89,27,8,'#9296a6');r(124,89,22,2,white);
  r(210,86,17,13,ink);r(212,87,13,9,amber);
  for(let i=0;i<4;i++)r(212+3*i,87,1,7,paper);
  box(118,106,114,64,ink,4);box(120,108,110,60,paper,3);
  r(122,111,106,14,teal);type(129,115,'N7',white);type(207,115,side,white);
  for(let i=0;i<5;i++)r(147,114+i*2,53-i%2*4,1,ice);
  box(130,130,89,26,ink,5);r(134,131,82,23,'#4e3349');
  r(148,151,53,2,'#b37869');r(163,137,22,10,navy);
  r(166,140,16,1,paper);r(166,143,12,1,rose);
  for(const x of [124,224])for(const y of [111,163]){oval(x,y,2,2,ink);r(x-1,y,3,1,gold);}
  box(120,175,88,18,ink);type(124,181,'REC',paper);light(201,184,19,'#ff8b7640');
  oval(220,184,10,10,ink);oval(220,184,7,7,'#78536b');oval(220,184,5,5,rose);
  for(let i=0;i<6;i++) {
    const x=120+18*i;
    box(x,197,17,13,ink,1);r(x+1,198,15,8,i===0?scarlet:'#a698a2');r(x+2,198,13,2,i===0?rose:paper);
    if(i===1)line(x+6,200,x+10,202,ink,2);
  }
  for(let i=0;i<6;i++)r(121,215+3*i,103,1,'#77213c');
  // Fingers curl round one side. The thumb rests against the volume wheel.
  for(let j=0;j<4;j++) {
    const x=97-j%2*3,y=151+j*17;
    box(x-1,y-2,20,19,ink,4);box(x+1,y,16,15,skin,3);
    r(x+4,y+1,10,4,'#ffe2b755');r(x+4,y+10,9,2,'#91404a55');
  }
  line(283,252,239,177,ink,29);line(283,252,241,175,skin,25);
  box(228,156,30,44,ink,8);box(231,159,24,44,skin,7);
  box(234,162,16,16,'#ffe0b97d',4);r(235,186,15,2,'#9d424858');
  line(250,204,266,233,skin,22);line(258,228,309,207,ink,33);
  line(260,231,309,210,teal,31);line(265,233,313,213,ice,3);
}

function bus(p,s,prior,portrait) {
  const {r,box,line,oval,grad,type,light}=p;
  const vote=prior.find(a=>a.key==='tapeVote')?.choice;
  const booth=vote==='voices';
  city(p,!!vote);
  // A windshield full of sodium light and the actual last run number.
  for(const x of [0,318]) {
    line(x-21,168,x+17,-93,ink,21);line(x-16,168,x+22,-93,plum,10);
    line(x-16,168,x+22,-93,'#ed9378',2);
  }
  r(0,-96,360,116,ink);r(0,6,360,16,plum);r(0,18,360,3,amber);
  for(let i=0;i<11;i++)r(i*34,-96,2,112,'#96597850');
  box(121,5,108,34,ink,5);box(123,7,104,30,'#77475e',4);
  r(126,10,98,24,ink);type(132,15,'N7',gold,3);type(167,17,'00:07',gold,2);
  light(176,23,61,'#ff8b512b');
  r(293,64,5,80,ink);box(272,65,47,66,ink);
  box(274,67,43,62,paper);r(276,69,39,30,teal);
  type(282,75,'N7',white,4);
  type(280,105,vote==='count'?'FRI':booth?'LIBRARY':vote==='taxi'?'SHARE':'NIGHT',ink);
  if(prior.at(-1)?.key==='tapeCut' || prior.length===1 && prior[0].value===3) {
    r(276,113,37,13,scarlet);type(283,114,'0.4',paper,2);
  } else for(let j=0;j<4;j++)r(280,113+3*j,26-j%2*8,1,plum);
  for(const x of [37,127,254])line(x+26,26,x,80,'#ade7ff38',3);
  if(booth) {
    r(0,25,11,205,ink);r(10,25,5,205,scarlet);r(0,161,360,79,ink);
    box(31,59,61,97,ink,5);box(34,62,55,91,teal,4);
    box(49,72,29,60,ink);r(51,74,25,13,ice);type(54,78,'PLAY',ink);
    for(let i=0;i<12;i++)r(54+(i%3)*7,94+Math.floor(i/3)*8,5,5,paper);
    box(24,68,25,73,ink,7);r(27,72,13,61,scarlet);r(29,75,4,50,rose);
    for(const y of [68,125])box(24,y,27,17,scarlet,5);
    line(34,144,75,191,ink,4);
  } else {
    box(10,92,77,137,ink,12);box(15,96,67,118,teal,9);
    portrait(p,'Mo N7',66,107,2);
    r(0,167,360,87,grad(167,83,[slate,navy,ink]));r(0,164,360,4,ink);r(0,168,360,2,rose);
    oval(63,164,34,13,ink);oval(63,164,26,7,navy);r(60,162,5,19,ink);
    r(29,161,60,3,slate);r(57,159,13,8,ink);r(59,160,9,2,teal);
    for(let i=0;i<7;i++)r(8+i*12,183,8,5,i%2?rose:ice);
  }
  for(let i=0;i<11;i++)r(12+i*7,212,3,24,ink);
  light(20,113,93,'#ff8b572e');light(164,117,129,'#ffa86243');
  recorder(p,s,prior.some(a=>a.key==='tapeCut')?'B':'A');
}

function rollingTape(p,f,tap) {
  const {r,line,oval,light}=p;
  const speak=tap && tap.age<12;
  for(const x of [148,201]) {
    oval(x,143,12,12,ink);oval(x,143,9,9,'#b49891');oval(x,143,6,6,paper);oval(x,143,3,3,ink);
    for(let j=0;j<5;j++) {
      const a=j*PI*2/5-f*.18;
      r(x+round(cos(a)*7)-1,142+round(sin(a)*7),3,3,navy);
    }
  }
  for(let j=0;j<16;j++) {
    const h=2+round((speak?9:5)*abs(sin(f*.41+j*1.72)*cos(j*.24-f*.32)));
    r(141+j*4,184-(h>>1),3,h,j>12?rose:ice);
  }
  if(f%14<9 || speak){oval(220,183,5,5,scarlet);r(217,180,4,2,paper);light(220,183,15,'#ff4f375a');}
  // Keep rain on the glass and clear of Mo's face and the cassette deck.
  for(let i=0;i<24;i++) {
    const x=116+(i*29+f)%194,y=42+(i*53+f*(2+i%4))%88;
    if(y<78 || x>253)line(x,y,x-2,y+7,'#cbf0ff69');
  }
  if(speak) {
    for(let j=0;j<3;j++) {
      const age=tap.age-j*2;
      if(age>=0 && age<8) {
        const x=223+age*3;
        line(x,77,x+5,71,ice,2);line(x+5,71,x+6,62,ice,2);
      }
    }
  }
}

function copyRoom(p,s,prior,portrait) {
  const {r,line,box,oval,light,type,grad,slope,n}=p;
  const show=prior.at(-1)?.key==='botMove';
  const moving=prior.at(-1)?.key==='botCredit'||prior.length===1 && prior[0].value===3;
  const press=prior.length===1 && !moving;
  r(0,-96,360,337,grad(-38,260,show?[ink,'#931f54','#de6153',plum]:[ink,'#25426c','#4f8795',slate]));
  if(show) {
    for(let i=0;i<18;i++) {
      r(20*i,-96,12,270,'#69174398');r(20*i,-96,3,270,'#f68d5929');
      slope(10+i*20,41,2,17,18,[ice,gold,rose][i%3]);
    }
    box(84,11,192,32,ink,5);box(87,14,186,26,'#812852',3);
    type(97,20,'WALKING PAPERS',paper,3);
    for(let i=0;i<14;i++)r(95+13*i,37,3,2,gold);
  } else {
    for(let i=0;i<9;i++)r(40*i,-96,2,207,'#12234455');
    for(let j=0;j<3;j++)r(0,18-j*41,360,2,'#15284766');
    box(101,39,155,100,ink,3);r(104,42,149,94,teal);r(108,43,141,94,navy);
    for(let j=0;j<5;j++)r(110,44+j*11,138,3,'#315276');
    for(const x of [30,271]) {
      box(x,38,61,80,ink);r(x+3,41,55,75,slate);
      for(let j=0;j<4;j++)r(x+10,48+j*4,42,2,ink);
      box(x+21,72,19,13,paper);r(x+23,76,15,2,plum);
    }
    box(105,10,151,13,ink);box(108,13,145,7,ice);r(110,15,141,4,white);
    for(const x of [124,235])r(x,-96,3,108,ink);
    if(press) {
      r(133,45,94,35,paper);type(136,49,'CAMPUS',ink,2);
      for(let j=0;j<3;j++)r(137,64+4*j,47-j*3,2,plum);
      r(190,48,31,28,teal);type(197,54,'?',gold,3);
    }
  }
  for(const x of [19,278]) {
    box(x,122,70,69,ink,8);box(x+3,125,64,64,teal,7);
  }
  portrait(p,s.player.name,64,100,2);
  if(moving || show) {
    box(256,67,78,83,ink,5);r(260,71,70,75,'#684565');
    portrait(p,'Ari',295,105,2,true);
    r(260,139,70,9,navy);r(263,141,4,4,scarlet);type(271,141,'ARI',white);
  } else portrait(p,'Ari',293,100,2,true);
  slope(181,20,249,show?53:131,150,'#ffdb8731');
  light(180,103,132,'#ffbc5f55');
  for(let i=0;i<52;i++)r(109+n(133),26+n(116),1,1,'#fff3c965');
  r(0,152,360,94,grad(152,92,['#e18b59','#773954',ink]));
  for(let i=0;i<62;i++)r(n(360),152+n(80),8+n(51),1,'#ffb4592b');
  if(moving) {
    box(4,114,88,67,ink);r(6,116,84,63,'#c36a47');r(8,118,65,58,'#ea9a54');
    r(28,117,13,57,paper);r(14,129,54,24,white);type(22,134,'ARI',plum,3);
    line(6,116,38,98,ink,4);line(38,98,88,114,ink,4);
  }
  // The copier becomes the pedestal the museum never had to buy.
  oval(180,213,139,16,'#20153595');
  box(56,158,248,61,ink,6);box(58,160,244,56,slate,6);r(60,162,235,36,'#9b96a3');
  slope(179,144,257,205,27,ink);slope(179,146,246,202,22,'#bbadab');
  r(67,164,226,4,paper);r(65,166,225,2,white);
  box(98,176,163,25,ink,3);r(102,179,156,19,navy);
  for(let i=0;i<3;i++){r(69+i*8,183,5,5,ink);r(69+i*8,183,4,3,i===2?rose:teal);}
  for(let i=0;i<5;i++)r(268,182+i*4,22,2,navy);
  if(show) {
    box(117,181,125,13,gold);type(132,185,'ARI + THE COPY ROOM',ink);
    for(const x of [0,314]){
      box(x,189,49,56,ink,3);r(x+3,192,43,51,plum);r(x+6,192,2,51,scarlet);
      r(x+19,190,10,33,amber);oval(x+24,190,10,10,ink);oval(x+24,190,8,8,gold);
    }
  }
}

function walker(p,x,y,f,choice,excited) {
  const {r,box,line,oval,slope}=p;
  const step=sin(f*.76),hop=round(abs(cos(f*.76))*3);
  oval(x,y+1,29,4,'#20133877');
  // Folded legs plant alternately. The body rises over the supporting foot.
  for(const sign of [-1,1]) {
    const a=x+sign*10,b=a+round(sign*step*6),v=y-round(Math.max(0,sign*cos(f*.76))*6);
    line(a-4,y-25-hop,b-4,v-5,ink,9);line(a-3,y-24-hop,b-3,v-6,paper,7);
    box(b-7,v-6,17,9,ink,1);r(b-5,v-5,14,6,choice==='boots'?'#9ebedc':amber);
    r(b-4,v-4,9,2,white);
  }
  y-=hop;
  for(const sign of [-1,1]) {
    const a=x+sign*18,b=x+sign*34,v=y-30+round(step*sign*8)-(excited?14:0);
    line(a-3,y-41,b-3,v,ink,7);line(a-2,y-40,b-2,v,paper,5);
    box(b-4,v-1,10,11,ink);box(b-2,v+1,6,7,gold,1);
  }
  slope(x,y-48,36,47,30,ink);slope(x,y-46,32,41,26,white);
  slope(x,y-45,2,36,18,'#deb88b');slope(x,y-43,2,24,12,paper);
  r(x-10,y-26,15,2,teal);r(x-10,y-23,9,1,amber);
  const nod=choice==='nod'?round((sin(.32*f)+1)*4):0;
  if(choice==='nod')for(let j=0;j<4;j++)r(x-7+(j%2)*4,y-56+j*3,11,3,j%2?plum:gold);
  const head=y-(choice==='nod'?61:53)+nod;
  box(x-28,head-30,55,37,ink,2);box(x-26,head-28,51,33,paper,1);
  r(x-24,head-27,45,29,white);r(x+17,head-27,8,30,'#e0ad7c');
  line(x-25,head-27,x-16,head-19,amber);line(x-25,head-12,x-16,head-19,amber);
  line(x+17,head-28,x+24,head-21,white,2);
  r(x-6,head-39,6,10,ink);r(x-5,head-38,3,9,gold);oval(x-3,head-40,6,6,ink);oval(x-3,head-40,4,4,scarlet);
  const blink=f%29===8;
  for(const dx of [-11,7]) {
    r(x+dx,head-15+nod/3,5,blink?1:7,ink);
    if(!blink)r(x+dx,head-15+nod/3,2,2,ice);
    r(x+dx-1,head-5,6,2,rose);
  }
  r(x-3,head-6,6,2,plum);if(excited)r(x-2,head-4,4,3,plum);
}

function steps(p,prior,f,tap) {
  const {r,line,oval,light}=p;
  const show=prior.at(-1)?.key==='botMove',jump=tap && tap.age<11;
  const x=179+round(41*sin(f*.052));
  const y=160-(jump && !tap.still?round(21*sin(PI*tap.age/11)):0);
  if(!show) {
    const h=13+round(11*sin(f*.21));
    r(122,181,117,h,paper);r(122,181,117,2,'#917881');
    for(let j=3;j<h-1;j+=4)r(133,181+j,67+j,1,plum);
  }
  if(show && prior.at(-1).choice==='teach') {
    for(const sign of [-1,1]) {
      const a=180+sign*91,b=161-round(abs(sin(.5*f+sign))*5);
      oval(a,b+2,13,3,'#20133877');r(a-8,b-15,16,15,teal);r(a-11,b-26,22,17,ink);r(a-10,b-25,20,15,sign>0?ice:gold);
      r(a-6,b-18,3,4,ink);r(a+4,b-18,3,4,ink);
    }
  }
  if(f%10<7){r(85,183,4,3,ice);light(86,184,9,'#4befe572');}
  walker(p,x,y,f,prior[0]?.choice,jump);
  if(jump) for(let i=0;i<10;i++) {
    const a=PI*i/5,dist=39+tap.age*3,u=x+round(cos(a)*dist),v=y-53+round(sin(a)*dist);
    line(u-3,v,u+3,v,gold,2);line(u,v-3,u,v+3,white,2);
  }
}

// A short phone crops the top of the composition and floats its controls
// there. Keep the faces and the moving feet within the remaining picture.
function framing(p,scene,height) {
  p.ctx.save();
  const drop=Math.max(0,Math.min(33,round((218-height)*.56)));
  if(drop) p.ctx.translate(0,scene==='paperBot'?drop:round(drop*.42));
}

export function paintSideStory(p,s,scene,portrait,height=240) {
  framing(p,scene,height);
  const prior=sideHistory(s);
  if(scene==='paperBot') copyRoom(p,s,prior,portrait);
  else bus(p,s,prior,portrait);
  p.ctx.restore();
}

export function animateSideStory(p,s,scene,frame,tap,height=240) {
  framing(p,scene,height);
  if(scene==='paperBot') steps(p,sideHistory(s),frame,tap);
  else rollingTape(p,frame,tap);
  p.ctx.restore();
}
