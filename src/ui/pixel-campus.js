// Pixel scenery for the reader. A private paint stream picks which windows
// are awake. Resizing, animating and repainting cannot change the run.
import { play } from './sound.js';
import { personalArt,paintPersonal,animatePersonal } from './everyday-art.js';
import { fieldArt,paintField,animateField } from './field-art.js';
import { appearance } from './avatars.js';
import { paintStudent } from './student-mood.js';
import { paintLabSlide, animateLabSlide } from './lab-slide.js';
import { atlasArt } from './atlas-art.js';
import { placeName } from './footprint.js';
import { yearbookArt } from './yearbook-art.js';
import { printArt } from './yearbook-print.js';
import { recordOf } from '../data/yearbook.js';
import { townWeather } from '../data/campus-weather.js';
import { expandedIds } from '../data/expanded-schools.js';
import { vista } from './town-art.js';
import { monthOf } from '../data/calendar.js';
import { buddy } from '../engine/buddy.js';
import { miniTote } from './grocery-art.js';
import { deskObjects } from '../data/desk-objects.js';
import { drawCalendar } from './deadline-calendar.js';
import { drawWindow, drawWeather, snowyCampus, clipCampusSky } from './window-details.js';
import { paintRite, hallwayTick, animateRite } from './room214.js';
import { paintExamFilm } from './exam-film.js';
import { paintAfterDesk, animateAfterDesk } from './after-desks.js';
import { animatePapers } from './paper-motion.js';
import { animateRoom } from './room-motion.js';
import { animateCampus } from './campus-motion.js';
import { paintStreet,animateStreet } from './six-c.js';
import { tableArt,paintTable,animateTable } from './table-art.js';
import { dinnerMenu } from './dinner.js';
import { dormArt,paintDorm,animateDorm } from './dorm-art.js';
import { sideArt,paintSideStory,animateSideStory } from './side-art.js';
import { paintVroom,animateVroom } from './vroom.js';
import { dog } from './pet-art.js';
import { campusMap, tinyDoctor, admissionsScreen, caseCover } from './reader-props.js';
import { activePeers } from '../engine/state.js';

const sky = {
  evening:['#171f4a','#394888','#86649a','#ef928c','#ffc492','#544268','#302f58','#ffd987','#5d4e78'],
  night:['#0d1537','#1b2b61','#38599a','#94689b','#fdac90','#423e68','#23264a','#ffce83','#55527e'],
  dawn:['#5c578f','#b9759c','#ffab88','#ffdb95','#fff1ad','#a05869','#753749','#ffdd98','#e58b6c'],
  day:['#3e82b8','#74b1d6','#a4d9e7','#f8eaca','#ffda9d','#ac8089','#814754','#ffe0ac','#d26d57'],
  rain:['#282843','#474c73','#7980a4','#acacc1','#d1b3ac','#54516e','#373657','#ffd399','#6d6179'],
};
const ink='#101327', deep='#181932', shadow='#292240', gold='#ffbd60', paper='#ffe7bb', mint='#7adbd0';
const glyphs={
  B:'65656', E:'74647', G:'34553', J:'71152', K:'55655', N:'57775', Q:'25573', U:'55557', W:'55775', Z:'71247',
  A:'25755', C:'34443', D:'65556', F:'74644', H:'55755', I:'72227', L:'44447', M:'57755', O:'25552',
  P:'65644', R:'65655', S:'34216', T:'72222', V:'55552', X:'55255', Y:'55222',
  0:'75557',1:'26227',2:'71247',3:'71317',4:'55711',5:'74617',6:'34757',7:'71122',8:'75757',9:'75716',
  '!':'22202', '?':'71202', ':':'02020', '.':'00002', '+':'02720', '-':'00700',
};

export function paint(canvas,seed) {
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const n=k=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*k);
  function r(x,y,w,h,c) {
    ctx.fillStyle=c;
    ctx.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));
  }
  function line(x,y,endX,endY,c,width=1) {
    const length=Math.max(Math.abs(endX-x),Math.abs(endY-y),1);
    for(let i=0;i<=length;i++) r(Math.round(x+(endX-x)*i/length),Math.round(y+(endY-y)*i/length),width,width,c);
  }
  function oval(x,y,rx,ry,c) {
    for(let j=-ry;j<=ry;j++) {
      const m=Math.round(rx*Math.sqrt(1-(j/(ry+.25))**2));
      r(x-m,y+j,m*2+1,1,c);
    }
  }
  function slope(x,y,width,top,height,c) {
    for(let i=0;i<height;i++) {
      const w=Math.round((width-top)*i/height+top);
      r(x-(w>>1),y+i,w,1,c);
    }
  }
  function box(x,y,w,h,c,a=2) {
    r(x+a,y,w-2*a,h,c);
    r(x,y+a,w,h-2*a,c);
  }
  function light(x,y,size,c) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,size);
    gradient.addColorStop(0,c); gradient.addColorStop(1,c.slice(0,7)+'00');
    r(x-size,y-size,size*2,size*2,gradient);
  }
  function grad(y,h,colors) {
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function type(x,y,text,color,unit=1) {
    for (const char of text) {
      const rows=glyphs[char];
      if (rows) for (let j=0;j<5;j++) for(let i=0;i<3;i++)
        if (Number(rows[j]) & (4>>i)) r(x+i*unit,y+j*unit,unit,unit,color);
      x+=unit*4;
    }
  }
  return {ctx,n,r,line,oval,slope,box,light,grad,type};
}

function skyline(p,time,winter,campus) {
  const {r,line,oval,light,grad,slope}=p;
  let n=p.n;
  const palette=sky[time], [,,,,,far,brick,lit,rim]=palette;
  const sunny=time==='day'||time==='dawn';
  r(0,-96,360,338,grad(-44,175,palette.slice(0,5)));
  if (!sunny && time!=='rain') {
    for(let i=0;i<155;i++) {
      const x=n(360),y=n(164)-88;
      r(x,y,1,1,n(2)?'#ffeace93':'#9db6edba');
      if(i%18===0) {
        r(x-1,y,3,1,'#ffecb6a8'); r(x,y-2,1,5,'#ffecb6ab'); r(x,y,1,1,'#fffada');
      }
    }
  }
  const x=sunny?73:124, y=sunny?51:41;
  if (time!=='rain') {
    light(x,y,62,'#ffe29557'); light(x,y,23,'#fff0bb66');
    oval(x,y,13,13,'#fff0b8');
    if (!sunny) {
      oval(x-6,y-2,3,2,'#f8d694'); oval(x+2,y+7,2,2,'#f7d99b'); r(x-3,y-6,2,2,'#f8d694');
    }
  }
  // Wispy, broken cloud banks, backlit only on their sunward edges.
  for(let i=0;i<21;i++) {
    const x=n(408)-36,y=n(83)+13;
    const c=sunny?'#fff5d5c9':time==='rain'?'#77779578':'#bf87aa72';
    for(let j=0;j<5;j++) {
      const d=x+n(41)-20, w=8+n(29), h=2+n(5);
      r(d,y-h,w,h,c); r(d-6,y,w+23,1,sunny?'#fff0d6a8':'#ffb99778');
    }
    r(x+32,y+4,7+n(24),1,c);
  }
  if (time!=='rain') for (const [x,y] of [[152,66],[162,61],[170,68],[177,57],[184,60]]) {
    r(x,y,2,1,brick); r(x+3,y,2,1,brick); r(x+2,y+1,1,1,brick);
  }
  // Distant city and hills.
  // Street addresses don't move with the clouds. A visit changes the view,
  // including when the student keeps a degree from the home campus.
  if(campus) {
    let h=215;
    for(const c of campus) h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
    n=k=>Math.floor(((h=Math.imul(h,1664525)+1013904223>>>0)/4294967296)*k);
  }
  for (let i=0;i<360;i+=2) r(i,102+Math.sin(i/24)*6+n(3),2,90,far+'87');
  for(let i=-1;i<360;) {
    const h=14+n(40),w=9+n(28);
    r(i,126-h,w,h,far);r(i+2,123-h,w-6,5,far);r(i,126-h,2,h,rim);
    if (n(3)===0) r(i+4,112-h,1,13,far);
    for(let j=i+4;j<i+w-2;j+=4) for(let k=130-h;k<121;k+=5)
      r(j,k,2,2,n(6)?rim:lit);
    i+=w+1;
  }
  // The clock is always a minute from the deadline.
  const tower=220;
  function hall(x,y,w,rows) {
    r(x,y,w,rows*15+6,brick);
    for(let j=0;j<rows;j++) {
      const t=y+3+j*15;
      r(x,t-2,w,1,rim);
      for(let i=x+4;i<x+w-5;i+=9) {
        const c=n(4)===1 ? lit : sunny?'#4b4860':far;
        r(i-1,t,6,10,deep+'7f');r(i,t,4,8,c);r(i+2,t,1,8,brick);r(i,t+3,4,1,brick);
        r(i-1,t+9,6,1,rim);
      }
    }
    slope(x+(w>>1),y-10,w+8,w-12,9,brick);
    r(x-2,y-2,w+4,2,rim);r(x-3,y,w+6,2,deep);
    if(winter) r(x,y-10,w-8,2,'#ece3ee');
  }
  hall(36,121,96,3);hall(121,112,107,4);hall(228,105,82,5);hall(291,123,74,3);
  hall(tower-16,81,32,5);
  r(tower-14,51,28,30,brick);
  r(tower-12,53,23,26,rim);
  r(tower-10,53,20,26,brick);
  for (const dx of [-16,13]) {
    r(tower+dx,44,4,41,brick); r(tower+dx,46,1,38,rim); r(tower+dx+1,39,2,5,brick);
  }
  r(tower-17,78,35,3,deep);r(tower-16,78,33,1,rim);
  slope(tower,21,30,2,28,brick);slope(tower-1,24,17,1,24,far);
  r(tower,12,1,18,brick);r(tower-1,19,3,4,brick);r(tower-2,15,5,1,brick);
  r(tower-15,48,31,2,deep);r(tower-13,50,27,1,rim);
  oval(tower,64,10,10,deep);oval(tower,64,8,8,lit);
  for (const [a,b] of [[0,7],[0,-7],[-7,0],[7,0]]) r(tower+a,64+b,1,1,brick);
  line(tower,64,tower-1,58,deep);
  const [dx,dy]=({dawn:[0,5],day:[0,-4],evening:[-5,1],night:[-2,-4],rain:[4,3]})[time];
  line(tower,64,tower+dx,64+dy,deep);
  light(tower,64,16,'#ffcc6d66');
  for (let i=0;i<360;i+=9) {
    const h=n(24),c=sunny?'#3d4d4d':'#24264a';
    r(i,134-h,3,64,c);
    for (let j=0;j<6;j++) {
      const a=i+n(14)-6,b=139-h+n(13);
      oval(a,b,8,9,c);r(a-4,b-9,6,2,winter?'#e1deee':sunny?'#848545':'#404064');
    }
  }
}

function windowFrame(p,day) {
  const {r,line}=p;
  const frame=day?'#4d3950':ink;
  r(0,153,360,85,frame);r(0,154,360,3,day?'#ffc579':'#78628a');r(0,157,360,2,shadow);
  for (const x of [17,78,276,336]) {
    r(x,-96,8,251,frame);r(x,-96,1,250,day?'#ffcd96':'#946882');r(x+6,-96,2,250,shadow);
  }
  r(0,-8,360,8,frame);r(0,0,360,1,day?'#ffd796':'#53547d');
  for (let i=0;i<10;i++) {
    const x=18+33*i;
    line(x-30,122,x+41,-12,day?'#fffcdd19':'#9daaea12',2+i%4);
  }
}

function mug(p,x,y,c=paper) {
  const {r,box,oval}=p;
  oval(x+12,y+23,20,3,'#15132680');
  box(x+19,y+4,10,12,deep);box(x+18,y+6,9,9,c,1);box(x+21,y+8,4,5,shadow,1);
  box(x-1,y-1,23,24,ink);box(x,y,21,21,c);
  r(x+2,y+1,17,2,'#814749');r(x+3,y+3,2,15,'#fff4c088');r(x+15,y+3,6,16,'#542c5557');
  r(x+2,y+19,17,2,'#55375e73');
  r(x+7,y+8,8,3,shadow);r(x+9,y+11,4,2,shadow);
}

function books(p,x,y,w,k) {
  const {n,r,box}=p;
  for(let i=0;i<k;i++) {
    const a=x+n(8)-4,b=y-i*9,c=['#be5750','#435581','#237c80','#e69d4d','#614569'][i%5];
    box(a-1,b,w+4,11,ink,1);box(a,b,w+2,9,c,1);
    r(a+3,b,w-2,1,'#ffdb8d89');
    r(a+2,b+2,w-5,5,i%2?'#ce9681':'#241d4166');r(a+7,b+2,2,5,litBook);
    r(a+w-10,b+2,1,5,litBook);r(a+14,b+4,w-32,1,litBook);
  }
}
const litBook='#ffcf79b0';

function plant(p,x,y,day=false) {
  const {r,line,slope,box}=p;
  const leaf=day?'#397358':'#18505a',edge=day?'#aab55c':'#3e9a84';
  for(const [a,b] of [[-25,-19],[-21,-42],[-12,-53],[-4,-30],[3,-60],[22,-48],[25,-29],[20,-16],[7,-37]]) {
    line(x,y-1,x+a,y+b,leaf,2);
    for(let j=0;j<14;j++) {
      const w=Math.min(j,14-j,4);
      r(x+a-j*Math.sign(a)-w,y+b+j,w*2+1,3,leaf);
      r(x+a-j*Math.sign(a)-w,y+b+j,w,1,edge);
    }
  }
  slope(x,y,20,27,24,ink);slope(x,y+3,16,22,18,'#b95844');
  box(x-14,y,28,6,'#eb9558',1);r(x-10,y+6,3,13,'#ef8554');r(x+4,y+1,6,19,'#41254166');
}

function tabletop(p,y,day=false) {
  const {n,r,grad}=p;
  r(0,y,360,240-y,grad(y,239-y,day?['#a55949','#e79056','#feae60']:['#502f43','#754152','#4d2e43']));
  for(let i=0;i<220;i++) r(n(360),y+n(238-y),2+n(49),1,n(2)?'#ffc77b20':'#24163039');
  for(let i=y+13;i<236;i+=26) {r(0,i,360,1,'#3a1c3666');r(0,i+1,360,1,'#ffd68936');}
}

function lamp(p,x,y) {
  const {r,line,oval,slope,light}=p;
  oval(x+8,y,26,4,ink);oval(x+11,y-3,21,4,'#193d4a');r(x-7,y-6,30,1,'#64cebc');
  for(const d of [0,6]) {
    line(x+6+d,y-4,x+d-13,y-48,ink,5); line(x+6+d,y-4,x+d-13,y-48,'#307782',2);
    line(x+d-13,y-48,x+d+21,y-89,ink,5); line(x+d-12,y-48,x+d+21,y-89,'#55b6a3',2);
  }
  for(const [a,b] of [[-7,-47],[28,-86],[11,-6]]) {
    oval(x+a,y+b,6,6,ink);oval(x+a,y+b,4,4,'#317781');r(x+a-1,y+b-1,3,3,paper);
  }
  slope(x+40,y-65,97,41,69,'#ffb8531f');
  light(x+40,y-14,78,'#ffc251b0');
  r(x+29,y-88,10,14,ink);
  slope(x+37,y-82,48,19,21,ink);slope(x+37,y-80,41,17,17,'#307473');
  slope(x+39,y-79,33,11,16,'#5bb597');r(x+32,y-80,11,3,'#95e3ae');
  r(x+16,y-64,45,5,ink);r(x+18,y-63,41,2,'#fff4b1');oval(x+38,y-61,8,4,'#fff8c2');
  light(x+37,y-55,45,'#ffd369cc');
}

function envelope(p,x,y,k=1) {
  const {r,line,box,slope}=p;
  box(x,y,31*k,21*k,'#965844',k);
  r(x,y,31*k,19*k,paper);
  line(x,y+17*k,x+15*k,y+7*k,'#e1a16d',k);line(x+30*k,y+17*k,x+15*k,y+7*k,'#e1a16d',k);
  slope(x+15*k,y,1,31*k,11*k,'#fff4cb');
  line(x,y,x+15*k,y+10*k,'#b66050',k);line(x+30*k,y,x+15*k,y+10*k,'#b66050',k);
  box(x+13*k,y+8*k,5*k,5*k,'#e35850',k);
}

function monitor(p,x,y,mail) {
  const {n,r,box,light,line,type,slope}=p;
  box(x+5,y+7,106,82,ink,4);box(x+35,y+61,41,31,ink);
  box(x+22,y+87,68,6,deep);r(x+23,y+87,65,2,'#d58468');
  box(x+1,y+2,109,78,ink,4);box(x+2,y+1,106,76,'#85516b',4);
  box(x,y,102,77,'#dda07b',3);box(x+1,y+1,98,72,'#eabe88',2);
  r(x+4,y,92,2,paper); r(x,y+4,3,67,'#fff4b8'); r(x+2,y+72,97,3,'#ae6f68');
  box(x+6,y+5,91,60,'#a96a5e',4);box(x+8,y+7,87,56,ink,4);
  box(x+11,y+10,81,50,'#18546b',4);
  r(x+14,y+11,74,2,'#297180');r(x+13,y+13,2,32,'#267e87');
  for(let i=0;i<13;i++)r(x+12,y+14+i*3,78,1,'#14385165');
  if (mail) {
    envelope(p,x+36,y+25);
    box(x+61,y+19,12,12,'#fc5c52');type(x+66,y+22,'1','#fff');
  } else {
    for(let i=0;i<8;i++)r(x+17+n(7),y+18+i*4,n(20)+8,1,n(2)?'#7bd8c2':'#ffb96d');
    for(let i=0;i<7;i++)r(x+56+i*4,y+46-i*3-n(8),2,i*3+5,mint);
    line(x+53,y+49,x+85,y+18,gold);
  }
  light(x+53,y+34,58,'#49e9ff4f');
  type(x+10,y+66,'CS',shadow);r(x+73,y+69,10,2,shadow);r(x+86,y+68,5,3,'#278680');r(x+87,y+68,3,2,'#baff8c');
  r(x+92,y+53,17,18,'#8e5e58');r(x+91,y+52,17,16,'#ffce69');r(x+95,y+56,9,1,'#9b574f');
  r(x+95,y+59,6,1,'#9b574f');r(x+101,y+64,3,3,'#ef9b57');
  slope(x+49,y+98,114,97,14,ink);slope(x+49,y+97,111,94,12,'#c89484');
  for(let j=0;j<3;j++)for(let i=0;i<14;i++)r(x+2+i*7,y+99+j*3,6,2,j===2 && i>3 && i<10?'#f8d89b':'#9b6569');
  r(x+30,y+105,40,2,'#f7ce97');
  box(x+119,y+98,12,15,deep,3);box(x+119,y+96,11,12,'#dda17f',3);r(x+124,y+96,1,6,'#6e4554');
}

function cat(p,x,y) {
  const {r,box,slope,oval}=p;
  oval(x,y,32,4,ink); oval(x+5,y-7,24,11,ink); oval(x+5,y-8,22,10,'#b95744');
  oval(x+3,y-10,21,8,'#e48346');oval(x+3,y-13,17,5,'#f6ae57');
  for (let i=0;i<3;i++) slope(x+2+i*6,y-17,1,4,7,'#ad5142');
  for(const dx of [-23,-8]) {
    slope(x+dx,y-25,12,2,15,deep);slope(x+dx,y-23,9,2,11,'#eb9452');
    slope(x+dx,y-19,5,1,5,'#9e454a');
  }
  box(x-27,y-16,24,16,deep,3);box(x-26,y-16,22,15,'#f3994d',3);
  box(x-23,y-8,16,7,'#ffda89',2);r(x-16,y-8,3,2,'#974250');
  r(x-23,y-10,5,1,ink);r(x-11,y-10,5,1,ink);
  box(x-12,y-5,35,6,'#9d4342');box(x-11,y-5,32,4,'#ef8542');
  r(x-7,y-5,2,4,'#ae4e40');r(x+1,y-5,2,4,'#ae4e40');
}

function pinboard(p,s,objects) {
  const {r,line,box,type,oval}=p;
  const tape=(x,y)=>{r(x-4,y-2,10,5,'#ffecabb3');r(x-3,y-1,8,1,'#ffeece80');};
  if(objects.map) campusMap(p,146,78);
  if(objects.grant || objects.diploma) {
    const x=75,y=53;
    box(x-2,y-2,48,38,ink);
    box(x,y,44,34,'#cb7752');r(x+1,y+1,42,32,gold);
    r(x+3,y+3,38,28,'#865653');r(x+5,y+5,34,24,paper);
    type(x+12,y+8,objects.diploma?'PHD':'FALL',shadow);
    r(x+9,y+15,26,1,'#b88162');r(x+12,y+18,20,1,'#bc896d');
    r(x+9,y+23,12,1,shadow);line(x+13,y+20,x+17,y+25,'#4e547c');
    r(x+26,y+24,3,7,'#a63352');r(x+30,y+24,3,8,'#da554a');
    oval(x+29,y+23,4,4,'#e96543');oval(x+29,y+23,2,2,gold);
  }
  if(objects.poster) {
    const x=250,y=75;
    box(x+2,y+2,43,61,ink);
    r(x,y,42,60,'#ffdfaf');r(x+1,y,40,9,'#258482');
    r(x+2,y+2,22,2,paper); r(x+2,y+5,13,1,mint);
    type(x+30,y+2,'CS','#fff4c4');
    for (let col=0;col<2;col++) {
      const left=x+3+col*19;
      for(const row of [11,33,50]) {
        r(left,y+row,10,2,'#be5a49');
        for(let i=0;i<3;i++) r(left,y+row+3+i*2,i===2?9:16,1,'#b08273');
      }
      r(left,y+21,16,10,col?'#577194':'#86bdad');
      for(let j=0;j<4;j++) r(left+2+j*3,y+28-j,2,2+j,col?'#ffd691':'#455776');
      r(left,y+42,15,6,'#ebac73');
      line(left,y+46,left+14,y+42,'#753953');
    }
    tape(x+21,y);
  }
  if(objects.photo) {
    r(108,85,32,28,ink);r(107,83,32,29,paper);r(109,85,28,21,'#c58183');
    p.ctx.save();p.ctx.beginPath();p.ctx.rect(109,85,28,21);p.ctx.clip();
    portrait(p,s.player.name,116,96,.55);
    portrait(p,buddy(s)?.name||s.advisor.name,130,96,.55,true);
    p.ctx.restore();tape(122,83);
  }
  if(objects.badge) {
    line(236,82,244,131,'#1b243b',3);line(253,82,244,131,'#212a45',3);
    line(236,82,244,131,'#e88354');line(253,82,244,131,'#eb8b46');
    r(235,130,20,26,'#322840');r(235,130,18,24,'#fee0a1');
    r(235,130,18,6,'#be5c53');r(241,131,5,2,'#774653');
    r(238,139,6,8,'#55727b');r(246,139,5,2,'#765460');
    for(let i=0;i<6;i++) r(238+i*2,149,1,3,deep);
  }
}

function keepsakes(p,objects,count) {
  const {r,box,line,type,oval}=p;
  if(objects.print) {
    box(216,191,34,32,'#56364b',2);
    box(215,187,34,33,'#f3d9af',2);
    r(215,187,4,33,'#257887');r(216,187,1,31,'#83cabe');
    type(223,190,'01','#5f3b4b');
    r(223,198,21,2,'#30304c');r(223,202,15,1,'#67658c');
    r(223,205,13,1,'#d67859');r(223,211,20,1,'#9b7371');r(223,214,11,1,'#9b7371');
  }
  if(objects.pin) {
    oval(115,127,10,10,'#59344b');oval(114,125,10,10,'#735071');
    oval(114,125,9,9,'#ebb663');oval(114,125,7,7,paper);
    r(109,125,2,2,shadow);r(112,126,2,2,shadow);r(115,125,2,2,shadow);
    oval(117,122,3,3,'#ea3350');r(116,120,2,1,'#fff5bf');
  }
  if(objects.note) {
    r(118,178,15,17,'#b06a5d');r(117,177,15,16,'#ffe486');
    type(119,179,'FRI',deep);r(119,186,10,1,'#905549');r(119,188,7,1,'#905549');
  }
  if(objects.key) {
    oval(268,193,5,5,'#653d49');oval(268,191,5,5,gold);oval(268,191,2,2,deep);
    line(271,192,282,199,'#f9b54b',3);r(279,200,2,4,gold);
  }
  if(objects.train || objects.film) {
    const x=266,y=212;
    box(x,y,35,13,objects.train?mint:'#fa8855',1);r(x+3,y,29,1,paper);
    r(x+24,y+1,1,11,deep);type(x+3,y+4,objects.train?'TRIP':'FILM',shadow);
    for(let i=0;i<3;i++) r(x+27+2*i,y+3,1,7,deep);
  }
  if(objects.mug) {
    mug(p,89,181,'#7edbd1');
    r(95,187,10,11,'#237485');type(96,189,'CS',paper);
    r(96,195,7,1,gold);
    for(let i=0;i<Math.min(4,count);i++) r(93+i*4,199,2,1,'#774969');
  }
}

function room(p,scene,s,subject,time) {
  const {r,line,light,box}=p;
  const things=scene==='home'?{}:deskObjects(s);
  const day=time==='day'||time==='dawn';
  windowFrame(p,day);
  pinboard(p,s,things);
  tabletop(p,172,day);lamp(p,42,189);plant(p,314,154,day);
  books(p,21,215,42,2);
  r(62,202,56,18,'#3d263d');r(63,199,50,18,'#f0b976');
  for(let i=0;i<4;i++)r(67,205+i*3,33-i*2,1,'#955349');
  line(63,219,92,203,'#442845',3);line(63,219,92,203,'#4e8d92',1);
  line(58,222,63,219,paper,2);
  if(things.tote && subject!=='deadline') miniTote(p,111,179,.57);
  mug(p,89,181,'#ea6748');
  monitor(p,127,108,scene==='home' || scene==='chat' || ['letterHome','alumni','internOffer','clock'].includes(subject));
  if(things.frog) tinyDoctor(p,205,107);
  if(subject==='statement' || subject==='writer') admissionsScreen(p,subject);
  if (['nextPaper','key','sickDay','againPlease','interrupt','timezone','rupture','referral'].includes(subject)) {
    r(140,120,77,46,'#18546b');r(141,120,76,6,'#327783');
    p.type(143,121,subject==='key'?'23:47':subject==='timezone'?'02:17':'CHAT',paper);
    p.ctx.save();p.ctx.beginPath();p.ctx.rect(140,126,77,40);p.ctx.clip();
    portrait(p,s.advisor.name,158,148,.94);
    p.ctx.restore();
    box(177,130,36,13,mint,2);r(176,140,4,4,mint);
    r(181,134,25,1,'#336380');r(181,137,19,1,'#336380');
    box(190,148,23,11,'#efbb7f');
    for(let i=0;i<3;i++)r(195+5*i,153,2,2,deep);
  }
  if(subject==='deadline') {
    r(140,120,77,46,'#213453');
    p.type(149,128,'23:44','#ffc686',3);
    r(147,149,60,5,shadow);r(148,150,51,3,'#ea7957');
    p.type(148,157,'DEADLINE','#ff9381');
    light(177,134,48,'#fd5a5345');
    // A take-out carton left on the paper where the dinner plate would be.
    r(82,182,28,21,shadow);p.slope(95,179,21,28,24,paper);
    line(82,179,79,172,paper,4);line(106,179,111,172,paper,4);
    line(95,179,103,158,'#f4b075',2);line(97,179,109,160,'#f4b075');
    p.oval(95,190,6,5,'#c74443');r(92,190,7,1,gold);
  } else if (subject==='evaluation') {
    r(140,120,77,46,'#174559');
    p.type(145,123,'TA  101',mint);
    for (let i=0;i<2;i++) {
      const y=134+i*16;
      for(let j=0;j<5;j++) {
        const x=147+j*13,c=i && j?'#517183':gold;
        r(x+3,y,2,6,c);r(x,y+2,8,2,c);r(x+1,y+4,6,2,c);r(x+1,y+6,2,1,c);r(x+5,y+6,2,1,c);
      }
      r(148,y+10,i?37:51,1,'#93b7b7');
    }
  } else if (subject==='signature') {
    r(140,120,77,46,'#21485c');r(159,122,35,41,paper);
    for(let j=0;j<4;j++) r(163,128+j*4,25-j*2,1,'#85645b');
    r(164,150,20,1,shadow);r(186,145,5,6,'#dd6547');r(187,146,3,4,paper);
    p.type(171,155,'?',deep);
  }
  books(p,268,202,64,4);
  (s?.flags?.dog?dog:cat)(p,300,174);
  if(s?.flags?.cat) {
    r(296,160,2,9,mint);r(296,167,4,4,gold);
  }
  r(310,213,50,16,'#e1936b');box(305,210,49,15,'#edc290');
  r(311,215,25,2,'#854b4c');r(311,219,13,1,'#854b4c');
  light(72,152,42,'#ffbd6240');
  keepsakes(p,things,s?.journey?.trips?.length||0);
  if(subject==='deadline') drawCalendar(p,s);
}

// The same desk, photographed at the end of this run. No game state or
// screen pixels are captured. Printing still works after a reload offline.
// Retain the original miniature landmarks where they were drawn for a
// particular window. New campuses share the street and movie panorama.
function campusWindow(p,s,time) {
  const id=s.program?.id;
  skyline(p,time,snowyCampus(s,time),id);
  const local=expandedIds.has(id) || ['udub','mitt','harvarsity','alohastate','nyuniverse','columbiad'].includes(id);
  if(local) {
    const w=townWeather(s,{minute:{night:1300,evening:1100,dawn:425}[time]??830,
      light:time==='rain'?'day':time,wet:time==='rain'});
    p.ctx.save();
    p.ctx.translate(0,-29);
    vista(p,w,0,360,182,0,96);
    p.ctx.restore();
  }
  drawWindow(p,s,time,local);
}

export function deskPortrait(canvas,s) {
  canvas.width=360;
  canvas.height=240;
  const p=paint(canvas,(s.seed+s.month*17)>>>0);
  if(s.jobs?.outside) {
    paintAfterDesk(p,s,portrait,{windowFrame,tabletop,lamp,cat:s.flags?.dog?dog:cat,mug,plant});
    return canvas;
  }
  const time=s.milestones.graduated?'dawn':'evening';
  campusWindow(p,s,time);
  room(p,'lab',s,'end',time);
  atmosphere(p,'lab',time);
  return canvas;
}

// Portrait and table scenes share the same casting as the desktop.
export function portrait(p,name,x,y,k=1,flip=false,gown=false) {
  const {ctx,r,box,oval,line,slope}=p;
  const {skin,hair,shirt,h}=appearance(name);
  const clothes=gown?deep:shirt;
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-k:k,k);
  box(-17,9,35,28,ink,5); box(-15,10,31,26,clothes,4);
  r(-14,14,3,21,'#ffd9a935');r(10,17,5,18,'#14223e57');
  slope(1,10,2,17,10,'#1b163aaa');slope(1,10,2,13,9,paper);
  r(-4,5,10,8,ink);r(-3,6,8,7,skin);r(-3,7,8,4,'#682b4e56');
  if (gown) {r(-8,12,2,22,gold);r(8,12,2,22,gold);}
  else {line(-7,12,-2,18,'#ffefe59a');line(9,12,3,18,'#ffeada88');}
  const style=(h>>>9)%6;
  if (style===1 || style===2) {
    box(-13,-12,13,28,ink);box(-12,-12,10,27,hair);
    if(style===2) {oval(-12,-13,7,7,ink);oval(-12,-13,6,6,hair);}
  }
  box(-11,-15,23,25,ink,4);box(-8,-13,19,22,skin,3);
  r(-9,-7,4,13,'#5e294556');r(-6,6,3,2,'#76344340');
  if (style!==4) {
    box(-12,-17,24,12,ink,3);box(-11,-16,22,10,hair,2);
    r(-11,-13,6,13,hair);r(-9,-6,6,4,hair);
    r(-9,-16,16,2,'#ffba7440');r(-6,-14,5,1,'#fed58050');
    r(1,-10,5,5,hair);r(-1,-10,4,7,hair);r(8,-10,3,4,hair);
    if (style===3) for(let j=0;j<4;j++) oval(-8+j*5,-14,5,5,hair);
    if (style===5) box(-2,-8,8,4,hair,1);
  } else {r(-10,-8,4,7,hair);r(-9,-12,2,6,hair);}
  box(-10,-2,5,6,skin,1);
  r(-1,-2,2,3,ink);r(7,-2,2,3,ink);
  if ((h>>>12)%3===0) {
    for(const i of [-4,5]) {
      r(i,-3,6,1,ink);r(i,2,6,1,ink);r(i,-2,1,4,ink);r(i+5,-2,1,4,ink);
      r(i+1,-2,1,2,'#fffed9');
    }
    r(2,-2,3,1,ink);r(-7,-3,4,1,ink);
  }
  r(2,5,4,1,'#77343a');r(6,4,1,1,'#77343a');r(3,1,2,2,'#9b4e4640');
  if (gown) {
    slope(0,-24,36,2,7,ink);slope(0,-17,3,36,6,ink);r(13,-18,1,11,gold);r(12,-8,3,4,gold);
    line(-16,-17,0,-23,'#696180');line(0,-23,14,-18,'#565375');
  }
  ctx.restore();
}

function lunch(p,s,photo) {
  const {r,box,line,light,oval}=p;
  windowFrame(p,true);
  const peer=buddy(s)?.name || 'Friday · '+s.seed;
  const other=activePeers(s).find(a=>a.name!==peer)?.name || 'Student · '+s.seed;
  r(0,115,360,122,'#845256');r(0,115,360,6,'#efaf68');r(0,121,360,2,'#ffda80');
  for(let i=0;i<12;i++) {r(i*30,124,3,70,'#573d53'); r(i*30+3,124,2,70,'#b16a4e');}
  for(const x of [49,311]) {
    r(x,-60,2,113,shadow);p.slope(x,48,42,12,15,'#2b4852');r(x-20,62,41,3,ink);
    oval(x,65,6,3,'#fff0ad');light(x,71,26,'#ffdd8670');
  }
  plant(p,28,154,true);
  box(60,139,92,58,'#492b44',4);box(208,139,105,59,'#492b44',4);
  portrait(p,peer,109,128,2);portrait(p,other,255,124,2,true);
  if(photo)portrait(p,s.player.name,180,118,2,false,s.milestones.graduated);
  tabletop(p,172,true);
  for(const x of [96,246]) {
    oval(x,187,26,7,'#6e3d4555');oval(x,184,26,8,paper);oval(x,183,21,5,'#da8563');
    oval(x-2,182,14,5,'#f8cb6e');r(x-10,180,7,4,'#497647');r(x,177,6,5,'#bb5241');
  }
  mug(p,133,164); mug(p,206,171,'#6faca7');
  r(156,188,42,18,'#b06645');r(155,186,42,18,paper);
  line(159,199,177,191,'#438e92');line(164,197,186,200,'#ad4443');
  r(158,189,12,1,shadow);r(182,189,10,1,shadow);
  if(photo && s.milestones.graduated) tinyDoctor(p,176,187);
  if (!photo) {
    box(139,209,82,30,shadow,5);box(141,211,78,27,'#ad4f3d',5);
    r(146,212,68,2,'#ff9459');r(146,220,68,2,'#8e3841');
  }
  light(157,111,83,'#ffda852b');
}

function paperStack(p,s,scene) {
  const {r,line,box,type,light,n,oval,slope}=p;
  windowFrame(p,false);tabletop(p,112);
  plant(p,339,113);books(p,25,145,67,4);
  lamp(p,36,163); mug(p,72,156);
  books(p,283,182,46,3); (s?.flags?.dog?dog:cat)(p,306,156);
  light(185,112,119,'#ffc1775a');
  oval(179,210,90,8,'#1a112b88');
  box(100,82,163,129,ink);box(102,79,159,129,'#a06452');box(104,75,154,128,'#dd924f');
  box(109,68,143,130,shadow);box(110,69,141,127,'#f4c989');
  box(114,63,131,130,'#fae2ad');r(114,64,131,2,'#fff3c8');
  for(let i=0;i<12;i++)r(128,93+i*7,72+n(34),2,'#a4755b');
  r(128,78,38,5,'#ae4e40');r(128,86,87,1,'#cf9861');
  if (scene==='file') {
    // University ID, fixed to the statement with a metal clip.
    box(104,101,154,94,'#794344');box(102,98,154,94,paper,4);
    box(102,98,154,23,'#2c6071',3);r(102,109,154,12,'#2c6071');r(106,119,145,2,'#56ada0');
    type(114,104,'CS',paper,2);r(139,106,65,2,'#a3d8cb');r(139,111,32,1,'#86c2bf');
    r(112,126,60,58,'#71adbd');
    p.ctx.save();p.ctx.beginPath();p.ctx.rect(112,126,60,58);p.ctx.clip();
    portrait(p,s.player.name,141,158,1.5);p.ctx.restore();
    r(182,134,54,4,'#3f384a');r(182,143,39,2,'#8f5a54');
    r(182,149,46,2,'#975f58');
    for(let i=182;i<246;i+=3)r(i,168,1+n(2),13,shadow);
    for(const [x,y,w,h] of [[225,79,6,33],[217,76,15,5],[214,79,5,40],[216,115,12,6],[224,92,4,27]])
      box(x,y,w,h,'#336079',1);
    r(215,80,2,36,mint);r(218,77,11,2,mint);
  } else if (scene==='letter'||scene==='offer') {
    if (scene==='letter') {
      const count=s.phase==='admissions'?s.applications.filter(a=>!a.opened).length:1;
      for(let i=count-1;i>0;i--) {
        box(99+i*4,95-i*4,155,100,shadow);
        box(100+i*4,96-i*4,153,98,i%2?'#fac284':'#fff3cc');
      }
      r(94,103,170,102,shadow);envelope(p,101,98,5);
    } else {
      r(101,110,156,98,'#8d574c');slope(179,105,1,155,66,'#cc8154');
      r(117,56,124,129,deep);r(118,55,121,127,paper);
      box(125,69,18,18,'#934350');type(131,73,'P',paper,2);
      r(150,72,67,3,deep);r(150,80,38,2,'#9d5a4a');
      for(let i=0;i<9;i++)r(127,96+6*i,n(32)+66,2,'#b17665');
      slope(179,141,157,1,57,'#ffcf83');
      for(let i=0;i<76;i++) {r(101,112+i,i,1,'#ed9f5d');r(258-i,112+i,i,1,'#fbb46c');}
      r(101,188,157,10,'#fab36a');r(101,198,157,4,'#d58452');
    }
    light(177,149,45,'#ffc24e3d');
  } else {
    type(178,77,'V'+(s.month+1),deep);
    box(125,111,102,64,'#3e5a72');
    for(let i=0;i<10;i++)r(135+i*9,120,1,47,'#4e7586');
    for(let i=0;i<11;i++)r(132+n(85),120+n(43),3,3,'#65cdb6');
    line(131,163,215,121,gold,2);r(128,119,2,49,'#b7b6ac');r(128,167,93,2,'#b7b6ac');
    oval(184,153,13,10,'#ee6d5366');r(181,152,5,5,'#ff7763');
    type(212,141,'?',paper,2);
  }
  line(248,216,275,166,ink,5);line(249,215,276,166,'#e99546',2);line(245,224,249,217,paper,2);
}

function lecture(p,s) {
  const {r,box,type,n,line,light,grad}=p;
  r(0,-96,360,338,grad(-30,269,['#211e39','#b45c4a','#ef9f51']));
  for(let i=0;i<30;i++)r(i*12,-80,1,300,'#3817312e');
  box(28,27,304,139,ink);r(31,30,298,131,'#e19457');r(34,33,292,125,'#24314a');
  r(35,34,290,120,grad(34,120,['#235561','#2e7165','#1e394d']));
  for(let i=0;i<123;i++)r(n(253)+36,n(111)+35,n(33)+1,1,'#e7e8ba0f');
  type(53,49,'CS',paper,3);r(51,69,61,1,mint);
  for(let i=0;i<6;i++)r(56+n(13),79+i*7,35+n(52),2,'#d7eacfce');
  for(let i=0;i<5;i++) {
    const x=150+i*9;
    line(x,42,x+27,96,'#98cfc3');line(x,47,x-12,96,'#7ebcae');
    r(x-1,41,4,4,paper);
  }
  r(228,47,2,47,'#d7eacf');r(226,94,83,2,'#d7eacf');
  line(235,90,302,51,gold,2);line(237,68,295,91,'#fe8468',2);
  for(let i=0;i<40;i++)r(234+n(65),51+n(39),2,2,mint);
  for(const x of [98,259]) {
    r(x,-84,1,101,ink);box(x-42,14,86,8,ink);r(x-38,19,78,3,paper);light(x,28,69,'#ffe89a4c');
  }
  portrait(p,s.advisor?.name,180,124,3);
  tabletop(p,177);mug(p,227,170);books(p,78,191,56,2);
  r(148,185,59,25,paper);for(let i=0;i<4;i++)r(153,190+i*4,n(20)+28,1,'#976653');
  line(199,214,220,186,deep,3);line(200,214,221,186,gold);
  r(46,189,25,5,shadow);r(45,136,9,53,shadow);r(47,136,2,43,'#875262');
}

// A connection between two campuses. Paint the apron on the far side of the
// glass, so window frames, passengers and cabin baggage remain in front.
function terminal(p,s,subject) {
  const {r,line,grad,n,light,oval,slope,box,type}=p;
  const dim=subject==='returning'||s.event==='port_of_entry',body='#fce7bf',teal='#2c8798';
  r(0,-96,360,219,grad(-54,174,dim?['#121537','#47507d','#c98b88']:['#433778','#cf7786','#ffcc82']));
  for(let j=0;j<20;j++){
    const x=n(400)-31,y=n(145)-60;
    r(x,y,18+n(65),1,'#ffe9b835');r(x+6,y-2,14+n(27),2,'#ffd9a833');
  }
  oval(278,70,19,19,'#fff2bd');light(278,70,70,'#ffb5669d');
  for(let i=0;i<55;i++){
    const x=n(360),h=n(13)+4;
    r(x,115-h,n(20)+3,h,dim?'#444362':'#995565');
  }
  r(38,72,5,39,shadow);slope(40,66,8,21,10,deep);r(28,64,25,4,ink);r(31,68,17,3,'#4888a3');
  r(39,53,1,13,deep);r(38,52,2,2,gold);
  r(0,113,360,63,grad(113,64,['#7b5670','#493f63','#382744']));
  for(let i=0;i<12;i++){
    r(i*30,116,3,1,gold);r(i*30+6,137,19,2,'#dca585');
  }
  line(87,114,52,152,'#da9a79',2);line(89,114,59,152,deep);
  // Aircraft and landing gear.
  for(const x of [164,248]){
    r(x,113,3,12,deep);oval(x-2,125,4,4,ink);oval(x+3,125,4,4,ink);
    r(x+2,124,2,2,'#887583');
  }
  line(108,96,81,56,teal,10);line(107,100,95,58,teal,6);
  line(116,96,86,57,'#6ac0b1',4);line(90,75,105,73,gold,3);
  oval(182,104,101,13,shadow);oval(182,102,100,13,body);
  r(120,89,116,26,body);r(135,89,108,3,'#fff3d4');
  line(258,94,276,101,body,5);r(260,96,10,3,'#34334b');r(252,96,6,3,'#34334b');
  r(101,107,169,4,teal);r(132,111,101,4,'#cb7968');
  for(let x=129;x<249;x+=6) box(x,98,3,4,deep,1);
  for(const x of [119,241]){r(x,96,6,14,'#97565b');r(x+1,97,4,12,body);}
  line(93,100,65,84,body,4);line(90,96,66,85,gold,2);
  line(175,106,133,126,'#7c6673',6);line(164,105,131,125,'#efbb96',4);
  box(177,111,29,13,ink,4);box(178,111,24,11,teal,3);r(182,112,16,2,mint);
  oval(203,117,4,6,body);oval(204,117,3,4,deep);r(204,117,1,1,gold);
  // Terminal glass and reflections.
  for(const x of [15,76,227,320]){
    line(x-4,-47,x-71,130,'#ffeebc1c',7);line(x+7,-47,x-60,130,'#ffeebc1c',2);
  }
  r(0,145,360,96,grad(145,96,['#484464','#745366','#362d4b']));
  for(const x of [-10,58,213,312]){
    r(x,-96,8,244,ink);r(x,-36,2,181,'#47415b');r(x+7,-96,2,238,'#884e67');
    line(x,144,x-31,240,'#100f3059',8);
  }
  for(const y of [26,143]) {r(0,y,360,6,ink);r(0,y+1,360,1,'#60516c');}
  // Gate, clock, and a row of molded seats.
  r(120,-96,2,136,deep);r(190,-96,2,136,deep);
  box(102,37,106,30,ink);r(104,39,102,26,'#293051');
  type(112,44,'GATE',gold,3);r(161,42,1,19,'#6a637e');
  type(169,45,String(11+s.seed%23),paper,3);
  for(let j=-1;j<6;j++){
    const x=j*44;
    r(x+11,188,5,42,ink);r(x+12,200,2,29,'#776688');
    r(x,204,44,5,ink);box(x,151,41,43,ink,4);box(x+2,153,37,39,'#244963',4);
    r(x+3,155,35,3,'#597b92');r(x+4,161,33,1,'#356084');
    r(x+2,192,37,7,'#16263d');r(x+2,197,36,3,'#587785');r(x+1,200,37,4,'#171730');
    r(x+39,183,3,26,ink);r(x+38,181,6,4,'#997376');
  }
  // An old suitcase, a baggage tag, and a document wallet on the seat.
  oval(274,222,39,5,'#20193498');r(262,123,4,48,ink);r(288,123,4,48,ink);
  for(const x of [264,290])r(x,127,1,31,'#eeb69d');
  box(258,122,37,6,deep);r(258,123,34,2,'#735066');
  for(const x of [252,294]){box(x,211,8,13,ink);r(x+1,220,4,2,'#716080');}
  box(243,152,63,66,ink,6);box(245,154,59,62,'#9b4143',5);box(248,154,51,60,'#da6241',5);
  r(251,156,45,2,'#ffa362');
  for(let x=254;x<=293;x+=8){r(x,162,2,46,'#ff9654');r(x+2,162,2,47,'#ad4441');}
  box(273,183,22,17,teal);type(277,186,'CS',paper,2);r(254,165,14,19,paper);r(256,168,10,3,gold);
  for(let i=0;i<4;i++)r(256+3*i,174,1,7,deep);
  box(149,164,45,29,shadow);
  if(subject!=='visa') {
    r(165,153,39,29,body);r(166,154,37,6,dim?'#dc6546':teal);
    for(let x=169;x<201;x+=3)r(x,165,1+n(2),11,deep);
    if(dim) {line(186,163,201,178,'#cf4438',2);line(186,178,201,163,'#cf4438',2);}
  }
  box(151,159,36,35,'#253357');r(154,159,1,35,'#475578');
  oval(170,174,7,6,gold);oval(170,174,6,5,'#253357');r(164,174,12,1,gold);r(170,168,1,12,gold);
  r(164,185,13,1,gold);
  light(283,108,64,'#ffd97742');
}

function courtyard(p,s,scene) {
  const {r,line,grad,n,light,slope,oval}=p;
  r(0,157,360,87,grad(157,84,['#4a364b','#242342']));
  slope(172,159,230,18,80,'#8b5658');
  for(let i=0;i<50;i++)r(n(360),157+n(74),n(9)+2,1,'#ffb06854');
  for(const x of [62,121,247,294]) {
    const h=(x===62||x===294)?72:46,y=166-h;
    r(x-2,y,4,h+14,ink);r(x+1,y,1,h+6,'#ed9065');
    slope(x,169,11,5,13,deep);slope(x,y-9,24,2,11,ink);
    slope(x,y+2,10,19,17,shadow);slope(x,y+2,5,14,15,'#ffed91');
    light(x,y+6,30,'#ffcd5e8e');
  }
  for(const x of [14,330]) {
    r(x,73,11,133,ink);line(x,117,x-64,71,ink,6);line(x+7,81,x+53,47,ink,6);
    for(let i=0;i<55;i++){
      const a=x-52+n(114),b=n(98)-12;
      oval(a,b,n(10)+8,n(8)+6,deep);r(a,b+5,9,2,shadow);
    }
  }
  if (scene==='grad' || scene==='future') {
    portrait(p,s.player.name,179,156,3,false,scene==='grad');
    if(scene==='grad') for(let i=0;i<65;i++)r(66+n(231),53+n(109),2,3,[gold,'#f68864',mint,paper][n(4)]);
  }
}

function phone(p,s,subject) {
  const {r,box,oval,light}=p;
  box(117,46,124,175,ink,7);box(119,44,124,175,'#5d708d',7);
  box(120,46,121,172,ink,6);box(125,52,111,155,'#eacda9',3);r(149,49,47,2,shadow);
  r(126,55,109,66,'#568ea0');
  const interview=s.applications.find(a=>a.interview && !a.interview.done);
  const who=subject==='timezone'?s.advisor:s.advisors.find(a=>a.id===interview?.poiId);
  portrait(p,who?.name || buddy(s)?.name || s.player.name,180,84,1.5);
  r(125,121,111,16,'#eacda9');box(156,127,72,24,'#339787',4);r(216,147,10,8,'#339787');
  r(163,134,51,2,'#a9eed7');r(164,141,37,2,'#a9eed7');
  box(131,159,72,27,paper,4);r(134,182,7,9,paper);
  for(let i=0;i<3;i++)oval(152+i*14,172,3,3,'#696881');
  r(164,211,33,2,'#797097');light(178,132,97,'#64e4ff2e');
}

function atmosphere(p,scene,time,campus=false) {
  const {r,light,n,grad}=p;
  if(time==='rain' && !campus && !['lab','chat'].includes(scene)) for(let i=0;i<221;i++) {
    const x=n(360),y=n(305)-72;
    p.line(x,y,x-1,y+n(6)+1,'#c9daf33a');
  }
  if (scene==='home' || scene==='lab') light(184,170,70,'#7bf8ff1b');
  r(0,218,360,22,grad(218,22,['#0d122100','#0d122169']));
}

// Time of day belongs to the scene, not the clock in the player's pocket.
// Reading the same paragraph tomorrow must not turn a midnight meeting sunny.
const papers=['file','letter','offer','report'];
const rooms=['home','lab','chat'];
const rites=['exam','hall','photoExit'];
const streets=['lastBus','transferBus','market'];
export function campusTime(s,scene,subject) {
  if(scene==='vroom') return 'night';
  if(streets.includes(scene)) return {lastBus:'night',transferBus:'dawn',market:'day'}[scene];
  if(scene==='home') return 'evening';
  if(scene==='elsewhere') return s.jobs.outside==='pivot'?'night':'day';
  if(['lunch','grad','photo'].includes(scene) || rites.includes(scene)) return 'day';
  if(['sunday','interrupt'].includes(subject)) return 'dawn';
  if(['illness','sickDay','returning'].includes(subject) || scene==='rain') return 'rain';
  if(['eve','key','letterHome','alumni','timezone','deadline','writer'].includes(subject)) return 'night';
  if(['nextPaper','againPlease','course','meeting','signature'].includes(subject)) return 'day';
  if(['future','travel','offer'].includes(scene)) return 'dawn';
  if(s?.program && ['lab','chat','report'].includes(scene)) {
    const month=monthOf(s.month), weather=s.program.climate;
    // Winter afternoons in the lab go dark quickly. Mild coastal campuses
    // are likelier to have rain at the window in the cooler months.
    const short=month>=11 || month<=2;
    const wet=short && weather==='mild' && s.program.id!=='losalamosly';
    const cycle=wet?['rain','evening','day','rain','night','dawn']:
      short && weather==='cold'?['night','day','evening','dawn','night','evening']:
      ['day','evening','dawn','day','night','rain'];
    return cycle[(s.month*5+s.seed+(s.journey?.pages.length||0))%6];
  }
  if(['file','letter','lab','chat','report'].includes(scene)) return 'night';
  return ['day','evening','night','dawn'][(s?.month||0)%4];
}

// Map a pointer back through object-fit:cover and the viewport-specific
// object-position rules. Negative y is the extra sky on a tall screen.
function picturePoint(canvas,top,event) {
  const box=canvas.getBoundingClientRect();
  const scale=Math.max(box.width/canvas.width,box.height/canvas.height);
  const position=getComputedStyle(canvas).objectPosition.split(' ').map(a=>parseFloat(a)/100);
  const x=(event.clientX-box.left-(box.width-canvas.width*scale)*position[0])/scale;
  const y=(event.clientY-box.top-(box.height-canvas.height*scale)*position[1])/scale-top;
  return {x:Math.round(x),y:Math.round(y)};
}

// Wide artwork on a phone, with extra sky above the same framing on desktop.
// The base is static. A second 360 px canvas owns one shared 8 fps clock.
// A new private brush per frame keeps the wood grain still and leaves the
// committee's actual roll untouched, even if the player replays a reel.
export function paintOralFrame(canvas,s,kind,t,status) {
  const p=paint(canvas,(s.seed+s.month*17)>>>0);
  paintExamFilm(p,s,kind,t,portrait,status);
}

export function paintExaminer(canvas,s,seat,frame=0) {
  const p=paint(canvas,(s.seed+s.month*17)>>>0);
  const defense=s.milestoneKind==='defense';
  const x=(defense?[85,186,280]:[82,180,278])[seat];
  const y=defense?136+seat*2:seat===1?122:132;
  paintRite(p,s,'exam',(brush,who,u,v,scale,flip)=>{
    portrait(brush,who,u,v,scale,flip);
    if(x!==u) return;
    const gap=[0,2,1,0,1,2,0,0,1,0,2,1,2,0,1,0][frame];
    if(!gap) return;
    p.ctx.save();
    p.ctx.translate(u,v);
    p.ctx.scale(flip?-scale:scale,scale);
    p.r(2,5,4,gap+1,'#481c37');
    p.r(3,5+gap,2,1,'#ef9380');
    p.ctx.restore();
  });
  const shade=p.ctx.createRadialGradient(x,y,38,x,y,126);
  shade.addColorStop(0,'#0b0c1d00');
  shade.addColorStop(1,'#0b0c1d9e');
  p.r(0,0,360,240,shade);
  const color=s.milestoneKind==='prelim'?'#ff8b79':defense?'#ffce83':'#7fe4cf';
  p.light(x,y-48,20,color+'43');
  for(let i=0;i<5;i++) p.r(x-8+i*2,y-52+i*2,18-i*4,2,color);
}

export function paintPlate(canvas,s,kind,frame=0,stats=recordOf(s)) {
  const p=paint(canvas,s.seed);
  p.ctx.clearRect(0,0,canvas.width,canvas.height);
  if(kind==='atlas') return atlasArt(p,stats.travel,frame);
  yearbookArt(p,s,kind,frame);
  printArt(p,kind,frame,stats);
}

function showPlate(canvas,s,quiet) {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const stats=recordOf(s);
  const still=quiet || document.querySelector('.modal');
  let visible=true,timer,frame=0;
  const tag=canvas.parentElement.querySelector('.b-flight');
  let prior;
  const draw=()=>{
    const route=paintPlate(canvas,s,canvas.dataset.plate,frame,stats);
    if(!tag || !route || prior===route) return;
    prior=route;
    const i=stats.travel.routes.indexOf(route);
    tag.hidden=false;
    tag.dataset.leg=route.kind;
    tag.firstElementChild.textContent=String(i+1).padStart(2,'0')+' / '+String(stats.travel.routes.length).padStart(2,'0');
    tag.lastElementChild.textContent=(route.shuttle?'▸  ':'✈  ')+placeName(route.to);
  };
  function refresh() {
    clearInterval(timer);
    if(still || media.matches || document.hidden || !visible) { frame=0; draw(); return; }
    draw();
    const map=canvas.dataset.plate==='atlas';
    const period=map?26*Math.max(1,stats.travel.routes.filter(r=>!r.to.unplaced).length):80;
    timer=setInterval(()=>{
      if(document.querySelector('dialog.reel[open]')) return;
      frame=map?frame%period+1:(frame+1)%period;
      draw();
    },125);
  }
  const seen=new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting) return;
    visible=entry.isIntersecting;
    refresh();
  });
  seen.observe(canvas);
  media.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
  return ()=>{
    clearInterval(timer);
    seen.disconnect();
    media.removeEventListener('change',refresh);
    document.removeEventListener('visibilitychange',refresh);
  };
}
let stopPainting,lastDraw;
export function paintReader(s,{quiet=false,headwear}={}) {
  stopPainting?.();
  stopPainting=null;
  const slot=document.querySelector('[data-paint]');
  const plate=document.querySelector('canvas[data-plate]');
  if(plate && s) stopPainting=showPlate(plate,s,quiet);
  if (!slot) {
    const face=document.querySelector('.v-stage canvas[data-mood]');
    if(face && s) paintStudent(face,s,face.dataset.mood,0,headwear);
    return;
  }
  const scene=slot.dataset.paint;
  const subject=slot.dataset.subject;
  const page=subject==='motivation' || subject==='route' && !s?.journey?.objectives?s?.seed+'.'+s?.journey?.pages.length:null;
  let reveal=page && page!==lastDraw && !s?.flags.secondCycle;
  lastDraw=page;
  const canvas=slot.querySelector('canvas'),layer=slot.querySelector('canvas:last-child');
  const face=slot.parentElement.querySelector('canvas[data-mood]');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const rite=rites.includes(scene),desk=rooms.includes(scene),paper=papers.includes(scene);
  const street=streets.includes(scene);
  const field=fieldArt.includes(scene);
  const personal=personalArt.includes(scene);
  const side=sideArt.includes(scene);
  const dorm=dormArt.includes(scene);
  const table=tableArt.includes(scene);
  const special=field || personal || side || dorm || table;
  const campus=!!s?.program && !special && !rite && !['elsewhere','office','travel','vroom','labSlide'].includes(scene);
  const time=campusTime(s,scene,subject);
  const seed=(s?.seed||4834)+(s?.month||0)*17;
  const animate=table?animateTable:dorm?animateDorm:side?animateSideStory:personal?animatePersonal:field?animateField:scene==='labSlide'?animateLabSlide:scene==='vroom'?animateVroom:street?animateStreet:scene==='elsewhere'?animateAfterDesk:rite?animateRite:
    desk?animateRoom:paper?animatePapers:animateCampus;
  const blocked=!!document.querySelector('.modal');
  let timer=0,frame=0,animation=0,interact,taps=0,visible=true,size='';
  function stop() {
    clearInterval(timer);
    cancelAnimationFrame(animation);
    interact=null;
  }
  function draw() {
    stop();
    if(!slot.isConnected || !slot.clientWidth || !visible || document.hidden) return;
    size=slot.clientWidth+'x'+slot.clientHeight;
    const height=slot.clientHeight / slot.clientWidth*360;
    const top=Math.max(0,Math.min(96,Math.round(height-240)));
    canvas.height=layer.height=240+top;
    const p=paint(canvas,seed);
    p.ctx.translate(0,top);
    if(dorm || table) (dorm?paintDorm:paintTable)(p,s,scene,{skyline:(q,time)=>campusWindow(q,s,time),windowFrame,tabletop,lamp,mug,books,plant,portrait});
    else if(side) paintSideStory(p,s,scene,portrait,height);
    else if(personal) paintPersonal(p,s,scene,slot.dataset.person,portrait,{tabletop,mug,lamp,plant});
    else if(field) paintField(p,s,scene,slot.dataset.person,portrait);
    else if(scene==='elsewhere') paintAfterDesk(p,s,portrait,{windowFrame,tabletop,lamp,cat:s.flags?.dog?dog:cat,mug,plant});
    else if(scene==='labSlide') paintLabSlide(p,s,top,height);
    else if(scene==='vroom') paintVroom(p,s,height);
    else if(rite) paintRite(p,s,scene,portrait);
    else if(scene==='office') lecture(p,s);
    else if(scene==='travel') terminal(p,s,subject);
    else {
      if(campus) campusWindow(p,s,time);
      else skyline(p,time,false,s?.program?.id);
      if(street) paintStreet(p,s,scene,portrait);
      else if (['lunch','photo'].includes(scene)) lunch(p,s,scene==='photo');
      else if (paper) paperStack(p,s,scene);
      else if (desk) {room(p,scene,s,subject,time);if (scene==='chat') phone(p,s,subject);}
      else courtyard(p,s,scene);
    }
    if(!special) atmosphere(p,scene,time,campus);
    const still=quiet || media.matches;
    if(face) paintStudent(face,s,face.dataset.mood,0,headwear);
    if(special && (blocked || still)) animate(p,s,scene,0,null,height);
    if(street && (blocked || still)) animateStreet(p,s,scene,0,null);
    if(blocked) return;
    const m=paint(layer,seed);
    m.ctx.translate(0,top);
    let tap=null;
    const clear=()=>m.ctx.clearRect(0,-top,360,240+top);
    interact=event=>{
      const point=event.detail?picturePoint(canvas,top,event):
        desk?{x:287,y:161}:{x:180,y:140};
      tap={...point,count:++taps,age:still?5:0,still};
      play(({busStop:'bus',transferBus:'bus',market:'bus',postcard:'shutter',encounter:'shutter',photoExit:'shutter',
        noodles:'bowl',supper:'bowl',teaBreak:'bowl',paycheck:'parcel',moving:'tap',chat:'send',office:'door',labSlide:'pencil',nightTape:'bus',paperBot:'pencil'})[scene]||'tap');
      if(still) {
        clear();
        animate(m,s,scene,frame,tap,height);
      } else {
        if(reveal) {reveal=false;cancelAnimationFrame(animation);timer=setInterval(tick,125);}
        tick();
      }
    };
    if(still) return;
    const stars=Array.from({length:28},()=>[m.n(360),m.n(80+top)-top,m.n(120)]);
    const steam=scene==='elsewhere'?[86,162]:desk?[98,178]:
      scene==='lunch'?[144,161]:scene==='office'?[237,166]:null;
    function tick() {
      if(document.querySelector('dialog.reel[open]')) return;
      clear();
      if(face) paintStudent(face,s,face.dataset.mood,frame,headwear);
      if (['night','evening'].includes(time) && !special && !rite && !['office','travel','vroom','labSlide'].includes(scene)) {
        m.ctx.save();
        if(campus) clipCampusSky(m.ctx,scene);
        for(const [x,y,a] of stars) {
          const f=(frame+a)%51;
          if(f<7) {
            m.r(x,y,1,1,'#ffe9b8');
            if (f===3) {m.r(x-1,y,3,1,'#fff6d8');m.r(x,y-1,1,3,'#fff6d8');}
          }
        }
        m.ctx.restore();
      }
      if(campus) drawWeather(m,s,time,frame,scene);
      if(scene==='hall') hallwayTick(m,frame);
      if(scene==='photoExit' && frame<3) m.r(0,-top,360,240+top,['#fffadc70','#fffadc42','#fffadc18'][frame]);
      if(steam) for(let j=0;j<3;j++) {
        const i=(frame+j*8)%24,x=steam[0]+Math.round(Math.sin(i/4+j)*3);
        m.r(x,steam[1]-i,2,4,i>16?'#ffebc329':'#ffedde80');
        m.r(x+1,steam[1]-i-2,2,2,'#ffecdb43');
      }
      if(scene==='chat') m.oval(152+Math.floor(frame/2)%3*14,172,3,3,'#2ba697');
      if(scene==='travel' && frame%11<3) {
        m.r(37,52,3,2,'#ffb883');m.light(38,53,10,'#ff6e4cc9');
      }
      if(subject==='deadline' && frame%6<3) m.r(175,128,6,16,'#213453');
      if(scene==='home' && Math.floor(frame/6)%3===1) m.light(194,132,14,'#ffad629e');
      animate(m,s,scene,frame,tap,height);
      if(tap && ++tap.age===16) tap=null;
      frame++;
    }
    const begin=()=>{
      timer=setInterval(tick,125);
      tick();
    };
    if(reveal) {
      const start=performance.now();
      const unseal=()=>{
        const t=Math.max(0,(performance.now()-start-55)/325);
        if(t>=1) {reveal=false;begin();return;}
        clear();
        if(scene==='supper') dinnerMenu(m,t*t);
        else caseCover(m,t*t);
        animation=requestAnimationFrame(unseal);
      };
      unseal();
    } else begin();
  }
  function touch(e) { if(!slot.closest('[inert],[aria-busy=true]')) interact?.(e); }
  function key(e) {
    if(!['Enter',' '].includes(e.key)) return;
    e.preventDefault();
    if(!e.repeat) touch(e);
  }
  const resize=new ResizeObserver(()=>{
    if(size!==slot.clientWidth+'x'+slot.clientHeight) draw();
  });
  const visibility=new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting) return;
    visible=entry.isIntersecting;
    draw();
  });
  resize.observe(slot);
  visibility.observe(slot);
  slot.addEventListener('click',touch);
  slot.addEventListener('keydown',key);
  document.addEventListener('visibilitychange',draw);
  media.addEventListener('change',draw);
  stopPainting=()=>{
    stop();
    resize.disconnect();
    visibility.disconnect();
    slot.removeEventListener('click',touch);
    slot.removeEventListener('keydown',key);
    document.removeEventListener('visibilitychange',draw);
    media.removeEventListener('change',draw);
  };
  draw();
}
