// The same committee, in three different lights. The only clock outside
// Room 214 has its own time and never advances the simulation.
import { took } from '../data/degree.js';
import { appearance } from './avatars.js';
import { activePeers } from '../engine/state.js';
import { sideOfTable, photograph } from '../data/oral.js';
import { objectiveRun, prelimRecord } from '../data/objectives.js';

const ink='#101327',night='#1f2139',plum='#4a3144',gold='#ffc879',vellum='#ffe7bc',white='#fff7da';
const water='#5ee2dc';

function clock(p,x,y,t) {
  const {oval,r,line}=p;
  oval(x,y+2,15,15,ink);oval(x,y,15,15,night);oval(x,y,13,13,'#c7cdba');oval(x,y,12,12,'#fbedd1');
  for(let i=0;i<12;i++){
    const a=i/6*Math.PI;
    r(x+Math.round(Math.cos(a)*10),y+Math.round(Math.sin(a)*10),1,1,plum);
  }
  line(x,y,x+5,y+1,night,2);line(x,y,x+9,y-3,night);
  const a=t*Math.PI/30;
  line(x,y,x+Math.round(Math.sin(a)*11),y-Math.round(Math.cos(a)*11),'#be4750');
  r(x-1,y-1,3,3,plum);
}

function biscuits(p,x,y,iced=false) {
  const {oval,r,box,line}=p;
  oval(x,y+1,22,4,'#291d37');oval(x,y,21,4,vellum);
  if(iced) {
    r(x-15,y-11,30,11,'#aa4b45');
    for(let i=0;i<2;i++) r(x-15,y-3-i*4,30,2,vellum);
    oval(x,y-11,15,3,'#ec9776');r(x-14,y-10,29,2,'#ffbfa2');
    for(let i=-1;i<2;i++) {oval(x+i*8,y-13,2,2,'#b5354b');r(x+i*8,y-15,2,1,'#93b755');}
  } else {
    for(let i=0;i<4;i++){const a=x-13+i*8;oval(a,y-2,7,3,'#b66344');oval(a,y-3,7,3,gold);r(a-1,y-4,2,1,plum);}
  }
  for(const [a,tint] of [[x+22,'#34888a'],[x+32,'#d94c3e']]){
    box(a,y-14,8,15,ink,1);r(a+1,y-13,6,13,tint);r(a+1,y-13,6,2,white);
    r(a+2,y-9,1,7,'#fff4dc59');line(a+1,y-5,a+6,y-9,vellum);
  }
}

function laptop(p,x,y) {
  const {r,box,light}=p;
  light(x+18,y-23,28,'#78edef4b');
  box(x-1,y-23,42,23,ink);box(x,y-23,40,22,'#4d5774');
  r(x+2,y-22,36,1,'#b9bec4');r(x+1,y-20,2,15,'#657796');r(x-2,y-2,44,2,'#97a1b5');
  r(x+17,y-15,7,6,'#bcdde2');r(x+19,y-17,3,10,'#bcdde2');
}

function room(p,s,portrait) {
  const {r,line,grad,n,light,box,oval,slope,type}=p;
  const last=s.milestoneKind==='defense',pre=s.milestoneKind==='prelim';
  const status=pre && objectiveRun(s) && prelimRecord(s).status;
  const base=last?'#76444a':pre?'#25233d':'#3e2d45';
  const glow=last?'#ffbf6a':pre?'#72c6cd':'#ed9877';
  r(0,-96,360,338,grad(-54,289,[ink,base,glow,base]));
  for(let i=0;i<18;i++) {r(i*20,-90,2,310,'#281c314a');r(2+i*20,-90,1,310,'#ffba7440');}
  for(const x of [25,335]) {
    oval(x,73,28,42,ink);r(x-28,69,55,108,ink);oval(x,73,25,38,plum);
    r(x-25,75,49,100,plum);oval(x,73,22,34,glow);
    r(x-22,69,43,86,grad(62,107,[glow,'#a85b6c','#512f4c']));
    for(const i of [-16,0,16])r(x+i,47+Math.abs(i),2,90,night);
    for(let j=0;j<4;j++)r(x-23,71+18*j,46,3,night);
    line(x-18,62,x,79,night,2);line(x+18,62,x,79,night,2);
    light(x,97,53,last?'#ffcf6e77':'#a2e8fc35');
  }
  // The screen becomes less forbidding every time the student comes back.
  r(63,-96,3,146,ink);r(294,-96,3,146,ink);
  box(54,24,252,11,ink);r(57,25,246,2,'#b77a6d');
  r(61,32,238,115,night);r(64,32,232,111,pre?'#263c58':last?'#d7e4d7':'#4c4365');
  r(68,35,224,105,grad(32,112,pre?['#172b4d','#356476','#1f384b']:last?['#fbeac4','#dbdbc7','#c8bcaa']:['#43365f','#755470','#583c60']));
  const text=last?'#77444b':white;
  type(83,46,pre?'I':last?'III':'II',last?'#aa4545':gold,3);
  type(83,69,pre?'PRELIM':last?'DEFENSE':'QUAL',text,2);
  r(83,83,60,1,text);
  if(status) {
    type(83,88,'PAPER',text);
    type(83,97,status==='accepted'?'ACCEPTED':status==='rejected'?'REBUTTAL':'REVIEW',
      status==='accepted'?water:gold,2);
  } else if(!last && objectiveRun(s)) type(83,90,'3 STUDIES',gold,2);
  else for(let j=0;j<4;j++)r(83,88+j*5,39+n(34),2,text);
  if(pre) {
    for(let i=0;i<6;i++) r(165+i*17,99-i*7,10,11+i*7,i===3?'#fb7e62':'#8abaaf');
    r(160,111,112,1,vellum);r(162,62,1,49,vellum);
    oval(219,84,15,15,'#f3594c');oval(219,84,13,13,'#346173');r(216,78,10,21,'#fb7e62');
    if(status==='accepted') {
      line(233,64,242,73,water,4);line(242,73,259,51,water,4);
    } else {
      line(231,77,249,56,'#ff9974',2);type(251,49,status==='rejected'?'!':'?',gold,3);
    }
  } else if(!last) {
    for(const [x,y,a,b] of [[170,85,207,54],[170,85,199,109],[207,54,252,74],[199,109,252,74]]) {
      line(x,y,a,b,vellum);oval(x,y,6,6,night);oval(x,y,4,4,gold);
    }
    oval(252,74,14,14,night);type(248,67,'?',white,3);
  } else {
    r(163,110,110,2,plum);r(163,51,2,59,plum);
    for(let j=0;j<7;j++){
      const x=171+j*14,y=101-7*j;
      line(x,y,x+14,y-7,'#328b85',2);r(x-2,y-2,5,5,'#2c6e7c');
      line(x,109-j*4,x+14,105-j*4,'#df805a',2);
    }
    if(s.journey?.pages.some(a=>a.kind==='labLoop')) {
      light(237,55,12,'#f35a494f');
      oval(237,55,5,5,'#b52e4a');oval(237,54,4,4,'#ed4355');
      r(235,52,2,1,'#fff0b7');
    }
  }
  for(const x of [112,248]){r(x,-94,1,103,ink);slope(x,8,56,28,9,night);r(x-25,16,50,2,vellum);light(x,25,48,'#ffe9b530');}
  // A lectern, a table, the exact people who signed up to examine this file.
  const positions=last?[85,186,280]:[82,180,278];
  const people=sideOfTable(s);
  for(let i=0;i<3;i++) {
    const x=positions[i];
    box(x-33,103,67,86,ink,9);box(x-30,105,61,83,pre?'#3e2e4a':'#743b4c',8);
    portrait(p,people[i],x,last?136+i*2:132-(i===1?10:0),i===1?1.95:1.75,i>0);
  }
  r(0,177,360,64,grad(177,64,['#ce8055','#9a5142','#46293b']));r(0,176,360,3,ink);
  for(let j=0;j<70;j++)r(n(360),179+n(45),n(37)+5,1,'#ffe3b426');
  r(0,213,360,4,ink);r(0,211,360,2,'#f8a354');
  if(last){
    laptop(p,59,186);laptop(p,259,188);biscuits(p,170,197,took(s,'eve','snacks'));
    r(208,170,18,14,'#fff3d5');r(208,169,18,4,plum);r(210,172,12,3,white);
    light(166,165,73,'#ffd17430');
  } else {
    for(const x of positions) {
      r(x-20,182,46,20,plum);r(x-21,181,46,19,vellum);
      for(let j=0;j<3;j++)r(x-13,185+j*4,n(15)+15,1,'#935143');
      line(x+15,202,x+27,179,night,2);
      if(pre)line(x-9,184,x+6,195,'#c13046',2);
    }
  }
  // Foreground edges of the audience.
  if(last) {
    const peers=activePeers(s);
    portrait(p,peers[0]?.name||'student',-2,205,2.1);
    portrait(p,peers[1]?.name||'visitor',351,212,2.4,true);
    laptop(p,19,228);
  } else {
    box(131,210,96,55,ink);box(135,213,88,50,'#594056');
    r(143,216,71,22,vellum);for(let i=0;i<5;i++)r(147,221+i*4,n(12)+47,1,'#906153');
    r(124,175,3,47,ink);line(124,175,132,164,ink,3);box(129,158,9,11,night);
  }
}

function hallway(p,s,portrait) {
  const {r,line,grad,oval,box,n,type,light}=p;
  r(0,-96,360,340,grad(-64,248,['#131830','#536274','#6e8491','#293047']));
  r(0,172,360,70,grad(172,70,['#2d3747','#45546a','#171d34']));
  for(let x=-15;x<400;x+=45)line(176+(x-176)*.56,172,x,240,'#141e3555');
  for(const y of [177,186,202,229])r(0,y,360,1,'#b7d9de29');
  for(const x of [10,253]) {
    r(x,-80,1,252,'#b6dadd3b');r(x+3,-80,3,252,'#0e122527');r(x+10,-80,1,252,'#0e122546');
  }
  for(let i=0;i<450;i++)r(n(360),n(274)-96,2,1,'#ffffff0d');
  r(0,117,360,48,'#223b50');r(0,115,360,4,'#18273e');r(0,114,360,2,'#718b94');r(0,165,360,7,ink);
  for(const x of [21,302]){
    r(x,46,41,62,plum);r(x+2,47,37,59,'#b48766');
    for(let j=0;j<3;j++) {
      const px=x+5+j%2*13,py=50+j*15;
      r(px,py,18,21,j===0?'#b8d5be':'#e3bf91');r(px+3,py+4,11,2,plum);
      r(px+3,py+10,9,1,plum);r(px+3,py+13,11,1,plum);r(px+7,py,3,2,'#c1513e');
    }
  }
  r(75,26,125,148,ink);r(78,29,119,145,'#b17f62');r(80,31,115,143,'#453243');
  r(84,34,107,141,grad(35,128,['#714653','#562e3c','#3e2539']));
  r(89,39,2,127,'#936552');r(185,39,2,127,'#2f1e32');
  box(99,47,77,65,ink);r(102,50,71,59,grad(50,59,['#ffc17c','#efa361','#974853']));
  for(const [x,y] of [[112,80],[139,74],[165,84]]){
    oval(x,y,8,10,'#714452b5');oval(x,y+20,15,12,'#714458cd');
  }
  for(let i=0;i<14;i++)r(104+i*5,50,2,59,'#fff79e1e');
  type(121,56,'214',ink,3);r(167,123,8,16,'#ffc875');r(156,127,19,4,ink);
  r(84,172,107,2,'#ffdc93');light(130,168,75,'#ff956641');
  for(let j=0;j<45;j++)r(81-j,174+j,110+j*2,1,'#f1a36528');
  r(79,-6,121,7,night);r(84,-3,111,5,'#a8ffe1');light(138,6,74,'#b4ffe837');
  // Bench, bag, and an untouched cup beside the only person waiting.
  r(216,150,129,11,ink);r(215,149,130,6,'#bc7954');
  for(const x of [222,332])r(x,158,5,23,ink);
  oval(270,191,55,5,'#14152cbb');
  portrait(p,s.player.name,259,103,1.7,true);
  box(230,150,51,13,ink);box(229,151,47,9,'#383953');
  for(const x of [229,244]){
    r(x,154,12,35,ink);r(x+2,155,8,27,'#40405b');
    box(x-7,182,19,9,ink);r(x-5,182,12,5,'#8a615f');r(x-5,188,16,2,vellum);
  }
  const {skin,shirt}=appearance(s.player.name);
  line(242,132,253,147,ink,9);line(242,132,253,147,shirt,6);line(251,146,264,139,skin,5);
  r(254,134,15,9,ink);r(255,135,13,6,'#7adad7');
  light(262,138,20,'#76efdf54');box(287,151,33,39,ink);box(289,153,29,34,'#774448');
  box(292,166,23,14,'#b1634a');r(297,171,13,2,gold);
  r(303,136,10,13,vellum);r(301,135,14,3,ink);r(305,141,5,3,'#bd5743');
  clock(p,247,51,3);
}

function photo(p,s,portrait) {
  const {r,box,line,type,oval,slope,light,grad}=p;
  r(0,-96,360,338,grad(0,224,['#40233a','#c07b5b','#ffd699','#8e5849']));
  for(let i=-1;i<19;i++){r(i*22,-96,9,336,'#57264054');r(3+i*22,-96,2,336,'#ffdf9514');}
  for(let i=0;i<2;i++){
    const x=i?287:15;
    r(x,29,56,95,'#f7b063');r(x+2,30,52,94,'#78354a');
    slope(x+28,124,1,56,25,gold);slope(x+28,122,1,51,24,'#78354a');
    type(x+16,59,'CS',vellum,3);
  }
  oval(180,79,58,56,'#874348');oval(180,79,55,53,'#ed9965');oval(180,79,49,47,'#86424b');
  oval(180,79,47,45,'#ffc079');type(164,51,'PHD',plum,3);
  light(180,96,114,'#ffd77657');
  const cohort=photograph(s);
  for(const i of [0,4,1,3,2]){
    const x=180+(i-2)*66;
    portrait(p,cohort[i],x,[125,121,118,123,129][i],i===2?2.45:2.1,i>2);
    r(x-9,163,19,10,vellum);r(x-6,165,13,2,plum);
  }
  // Everyone is asked to hold still while the same handshake is restaged.
  line(102,177,135,192,ink,12);line(170,174,138,192,ink,12);
  const pi=appearance(cohort[1]),graduate=appearance(s.player.name);
  line(103,178,132,192,pi.shirt,9);line(170,177,143,190,graduate.shirt,9);
  box(130,187,19,10,ink,3);box(131,188,11,8,pi.skin,2);box(137,189,11,7,graduate.skin,2);
  r(137,192,8,3,'#301f4452');r(134,189,8,2,pi.skin);
  r(0,203,360,37,grad(203,37,['#d18a60','#823e42','#48273e']));
  biscuits(p,245,219,true);
  // A camera's viewfinder, not a title screen.
  for(const x of [22,338]) for(const y of [45,220]){
    line(x,y,x+(x<180?14:-14),y,white,2);line(x,y,x,y+(y<130?12:-12),white,2);
  }
  r(285,196,48,14,'#271a2cd1');type(292,200,'03:19 PM',white);
}

export function paintRite(p,s,scene,portrait) {
  if(scene==='hall') return hallway(p,s,portrait);
  if(scene==='photoExit') return photo(p,s,portrait);
  return room(p,s,portrait);
}

export function hallwayTick(p,frame) {
  clock(p,247,51,Math.floor(frame/6)%60);
  if(frame%34<3) p.light(132,170,46,'#ffe59465');
}

// The committee's only unanimous vote concerns the refreshments.
function thought(p,x,y,age,topic) {
  if(age<0) return;
  const {box,r,oval}=p;
  y+=age<2?3:age>12?2:0;
  box(x-17,y-11,34,24,ink,4);box(x-15,y-10,30,20,white,3);
  r(x-1,y+10,5,4,white);r(x+3,y+15,3,3,white);
  if(topic==='cake') {
    r(x-8,y-3,17,10,'#b55148');r(x-8,y+1,17,2,vellum);
    r(x-8,y-4,17,3,'#ec9776');r(x-2,y-7,5,4,'#c1324e');
  } else if(topic==='cookie') {
    oval(x,y,8,7,'#b66344');oval(x,y-1,8,6,gold);
    for(const [a,b] of [[-5,-2],[2,-4],[2,2]])r(x+a,y+b,3,2,plum);
  } else if(topic==='dots') {
    for(let i=0;i<3;i++) box(x-10+8*i,y-2-((age+i)%5<2?2:0),5,5,'#34787c',1);
  } else p.type(x-4,y-7,'?',plum,3);
}

function examTick(p,s,f,tap) {
  const last=s.milestoneKind==='defense';
  const snack=last && tap && tap.y>=164 && tap.x>140 && tap.x<230;
  const mail=last && tap && tap.y>=155 && !snack;
  const t=(1-Math.cos(f*.082))/2;
  const [x,y]=last?[171+t*91,101-t*45]:
    s.milestoneKind==='prelim'?[218+11*Math.cos(f*.14),84+9*Math.sin(f*.14)]:
      [207+t*43,54+t*19];
  p.light(x,y,7,'#ff334ab0');p.r(x-1,y-1,3,3,'#f63249');p.r(x,y,1,1,white);
  if(last && f%24<8) p.r(72,184,6,1,water);
  if(!tap) return;
  const start=Math.round(Math.max(0,Math.min(2,(tap.x-83)/98)));
  for(let i=0;i<3;i++) {
    const age=tap.age-Math.abs(start-i)*2;
    const topic=snack?(took(s,'eve','snacks')?'cake':'cookie'):mail?'dots':'question';
    thought(p,[64,181,277][i],last?81:i===1?64:76,age,topic);
  }
  if(mail) p.light(tap.x>180?279:78,166,35,'#93ffff83');
}

function waiting(p,f,tap) {
  const {r,line,box,light}=p;
  const step=f%87;
  if(step<28) r(88+3*step,172,13,2,plum);
  if(f%41<11) r(257,136,6,2,white);
  if(!tap) return;
  const a=tap.age;
  if(Math.abs(tap.x-247)<27 && Math.abs(tap.y-51)<24) {
    // The second hand briefly goes the wrong way. The exam doesn't.
    clock(p,247,51,Math.floor(f/6)-a*4);
    for(const d of [-1,1]) for(let i=0;i<2;i++)
      line(247+d*(18+i*5),44+i,247+d*(21+i*5),39+i+(a%3),gold,2);
    thought(p,210,65,a,'question');
  } else if(tap.x>=215) {
    light(261,138,26,'#78fff79a');
    thought(p,215,112-Math.min(a,6),a,'dots');
    line(231,117,252,134,white);
  } else {
    // While they deliberate, a paw under the door fishes for your pencil.
    const reach=Math.round(Math.sin((a+1)*Math.PI/17)*15);
    const x=138+Math.min(10,reach);
    light(138,174,42,'#ffbb5c70');
    box(130,172,14,reach+5,ink);
    box(131,172,12,reach+2,'#ee8944');
    r(131,174,6,2,'#a24a3b');r(137,178,6,2,'#a24a3b');
    box(130,170+reach,15,8,ink);box(131,170+reach,13,6,vellum);
    for(const i of [134,140])r(i,173+reach,1,3,'#c68660');
    line(x-29,183+reach,x+5,177+reach,ink,4);
    line(x-28,184+reach,x+4,178+reach,gold,2);r(x+4,177+reach,5,4,'#f66b67');
    thought(p,137,137,a,'dots');
  }
}

function retake(p,s,f,tap) {
  const {r,box,slope,line}=p;
  if(f%30<15) r(287,200,3,3,'#ff4a57');
  if(!tap) return;
  const a=tap.age,up=Math.round(16*Math.sin((a+1)*Math.PI/17));
  const nearest=Math.max(0,Math.min(4,Math.round((tap.x-48)/66)));
  const x=tap.y>82 && tap.y<158?48+66*nearest:180,y=80-up+(x===180?0:8);
  slope(x,y-14,79,3,14,ink);slope(x,y,2,79,14,ink);
  line(x-34,y,x,y-12,'#716284');line(x,y-12,x+33,y,'#55537f');
  line(x,y-2,x+28,y+1,gold,2);line(x+28,y+2,x+29+up/5,y+22,gold,2);
  r(x+27+up/5,y+21,6,9,gold);r(x-3,y-4,7,5,gold);
  // A little instant print develops in front of the lectern.
  const left=tap.x<180?214:77,top=166-up;
  r(left+2,top+3,68,49,ink);r(left,top,68,49,white);
  r(left+4,top+4,60,35,a<2?'#bd955f':'#a95455');
  if(a<2) return;
  for(const [i,name] of photograph(s).entries()) {
    const look=appearance(name),u=left+5+i*12,v=top+19+(i===2?-3:0);
    r(u,v+9,11,top+30-v,look.shirt);r(u+1,v,9,10,look.skin);r(u,v,11,4,look.hair);
    r(u+3,v+5,1,2,ink);r(u+7,v+5,1,2,ink);
    if(i===2 || x===48+66*i){r(u-1,v-2,14,4,ink);r(u+11,v,1,7,gold);}
  }
  for(let i=0;i<17;i++) {
    const dx=(i*41+(tap.count||0)*7)%238;
    r(62+dx,35+((i*17+a*4)%58),2+i%3,4-i%3,[gold,white,water,'#fa796b'][i%4]);
  }
}

export function animateRite(p,s,scene,frame,tap) {
  if(scene==='hall') waiting(p,frame,tap);
  else if(scene==='photoExit') retake(p,s,frame,tap);
  else if(scene==='exam') examTick(p,s,frame,tap);
}
