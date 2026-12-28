import { appearance } from './avatars.js';
import { activeLabmates,activePeers } from '../engine/state.js';
import { calendarOf,phdYear } from '../data/calendar.js';
import { sealedPaper,paperLetters } from '../data/story.js';
import { manuscripts,folio } from '../data/manuscripts.js';

// The room gets another draft. The red dot, somehow, never moves.
const ink='#101327', navy='#222341', linen='#fff3d4', sky='#9cedef', gold='#ffc065';
const dot='#eb354e', red='#a22449', axis='#31516c';
const seasons=[
  ['#5b6291','#f08d89','#ffcc7b','#f2a854','#ac5655','#684459'],
  ['#323565','#9383bd','#f2b5ae','#a4d8de','#5a81a1','#47466b'],
  ['#6781ab','#fabbae','#ffe294','#ffbbaf','#da7785','#7f4860'],
  ['#3378a1','#7fc3be','#ffe4a1','#ccd678','#488b7a','#376578'],
];
const clip=(x,min,max)=>Math.max(min,Math.min(max,x));

function seating(height) {
  // Phone controls and the desktop stats float over opposite edges of the art.
  const shift=Math.round(clip((215-height)*.53,-16,60));
  const arm=Math.round(clip(34500/height,52,78));
  const head=height>228?62:clip(Math.round((240-height)*.7+63-shift),63,99);
  return {shift,student:180-arm,advisor:180+arm,short:height<162,head};
}

function windows(p,pal) {
  const {r,line,grad,oval,slope,light}=p;
  r(0,0,95,160,grad(12,120,pal.slice(0,3)));
  light(55,74,57,'#ffecb951');oval(55,74,12,12,linen);
  for(let i=0;i<6;i++) r(i*17,44+i*4,24+i*3,2,'#ffefdf52');
  for(let i=0;i<7;i++) {
    const x=i*15,y=115-i*5%16;
    r(x,y,16,57,pal[5]);r(x+1,y-3,9,3,pal[5]);
    for(let j=0;j<3;j++) r(x+j*4+1,y+4,2,4,gold);
  }
  r(43,87,18,40,pal[5]);slope(52,69,21,1,18,pal[5]);r(52,64,1,9,pal[5]);
  r(42,86,20,2,navy);oval(52,94,5,5,linen);line(52,94,49,92,navy);line(52,94,52,90,navy);
  for(const [x,y] of [[5,87],[31,107],[85,89]]) {
    for(let i=0;i<14;i++) {
      const t=y+i*5,u=x+Math.round(Math.sin(i*1.7)*10);
      oval(u,t,14,9,pal[4]);oval(u-5,t-4,9,6,pal[3]);oval(u+4,t-4,6,6,pal[3]);
    }
    line(x-4,153,x+2,y+22,pal[5],2);line(x-1,y+34,x-9,y+19,pal[5],2);
  }
  for(const x of [1,33,66,90]) {
    r(x,0,5,157,ink);r(x,0,1,157,'#b06964');
  }
  for(const y of [41,77,122,151]) {r(0,y,95,5,ink);r(0,y,95,1,'#e79571');}
  // The blind is stuck halfway down on one side.
  for(let i=0;i<10;i++) {
    const y=4+i*6;
    r(0,y,94,5,navy);r(2,y+4,90,1,'#9b6167');
  }
  r(17,11,1,94,ink);r(16,103,3,7,gold);
  light(40,99,68,'#ffb85d45');
}

function blackboard(p,topic,repeat) {
  const {r,line,oval,box,type}=p;
  const chalk='#d0d6bb';
  if(topic==='theory') {
    for(const y of [51,70]) line(302,y,335,y,chalk);
    for(const x of [302,335]) line(x,51,x,70,chalk);
    line(302,51,335,70,chalk);
    if(repeat) line(302,70,335,51,gold);
    for(const x of [302,335]) for(const y of [51,70]) oval(x,y,3,3,chalk);
  } else if(topic==='robotics') {
    line(297,70,308,48,chalk,3);line(308,48,327,55,chalk,3);
    oval(309,49,4,4,gold);r(326,57,1,6,chalk);r(331,57,1,6,chalk);
    box(329,64,7,5,chalk,1);r(331,65,4,3,'#24565c');r(324,64,7,7,chalk);
    if(repeat) {r(324,52,11,2,gold);r(327,48,5,5,gold);}
  } else if(topic==='nlp') {
    type(299,53,'FINE.',chalk,2);line(298,67,336,65,gold);type(341,51,'?',gold,2);
  } else if(topic==='systems') {
    for(let i=0;i<15;i++) r(294+i*3,67-i%3,2,i%3+3,chalk);
    r(330,44,2,26,gold);type(333,42,'11S',gold);
  } else if(topic==='hci') {
    box(300,47,38,21,chalk);r(301,48,36,19,'#24565c');
    r(328,51,2,8,gold);r(312,57,17,2,gold);
    line(310,58,315,53,gold,2);line(310,58,315,63,gold,2);
  } else for(let i=0;i<9;i++) {
    const y=51+i*2;
    line(294+i*4,y,309+i*4,y-8,'#b6d2c481');
    oval(294+i*4,y,2,2,i===5?gold:'#a9c5b6');
  }
}

function room(p,pal,topic,repeat) {
  const {r,box,slope,line,grad,oval,light}=p;
  r(0,-160,360,470,grad(-62,304,[ink,'#4c4361','#815566','#433047',navy]));
  windows(p,pal);
  for(let i=0;i<15;i++) {r(24*i,157,2,53,navy);r(24*i+2,157,1,53,'#ffc47151');}
  r(0,154,360,6,ink);r(0,154,360,1,'#e4a77b');
  // A blackboard nobody has quite managed to erase.
  box(262,26,108,124,ink);r(267,30,95,115,grad(22,109,['#173240','#24565c','#26404d']));
  for(let i=0;i<23;i++) r(274+(i*19)%54,38+i*4,19+i%13,2,'#afdeca0e');
  // Keep the clue below the phone buttons, above the marker tray.
  p.ctx.save();p.ctx.translate(0,59);blackboard(p,topic,repeat);p.ctx.restore();
  for(let i=0;i<2;i++) for(let j=0;j<55;j++) {
    r(295+j,70+Math.round(11*Math.sin(j/6+i)),1,2,i?'#e7cb8f':'#9abfab');
  }
  r(291,70,62,1,'#a8ccc6');r(309,54,1,33,'#a8ccc6');
  r(267,143,93,4,'#b28070');r(307,141,11,2,linen);box(327,136,18,7,'#ad624d');
  // Ceiling coffer, screen rails and the gently overheating projector.
  r(0,-160,360,183,grad(-113,152,[navy,'#493852','#25223a']));
  for(const x of [-220,-80,70,290,440,580]) line(x,-141,180+(x-180)*.29,17,ink,6);
  for(const y of [-96,-35,15]) {r(0,y,360,7,ink);r(0,y+1,360,1,'#805166');}
  for(const x of [50,311]) {
    r(x,-120,2,147,ink);slope(x,22,57,24,10,navy);
    r(x-25,31,51,3,'#ffdeb0');r(x-18,33,37,2,linen);light(x,36,47,'#ffa85c46');
  }
  r(175,-76,10,77,ink);r(177,-76,2,74,'#9082a0');
  box(146,-9,68,24,ink,4);box(148,-9,64,21,'#b2a1ab',4);
  r(149,-6,62,16,navy);r(153,-8,54,1,linen);
  for(let i=0;i<5;i++) r(153+i*3,-3,1,10,'#968c9b');
  if(repeat>=3) {
    box(143,-11,75,27,ink,4);box(145,-9,71,22,'#aedce1',3);
    r(148,-8,64,2,linen);r(147,10,66,2,'#54899f');
    for(let i=0;i<5;i++) r(151,-4+i*3,15,1,axis);
  }
  r(201,4,4,2,'#6ffbd8');oval(181,2,11,9,ink);oval(181,2,8,7,'#5cbad2');
  oval(181,2,5,4,linen);light(181,4,41,'#89e9ffbb');
  slope(181,4,196,5,69,'#b0e8ff18');slope(181,4,114,4,64,'#b0e8ff12');
}

function slide(p,record,{short,head}) {
  const {r,line,box,grad,light,oval,type}=p;
  const {drafts,accepted,year}=record;
  for(const x of [93,269]) r(x,18,2,34,ink);
  box(82,40,196,11,ink);r(84,41,192,3,'#908ca2');r(87,41,149,1,'#c7cbca');
  r(90,49,180,111,'#111533a6');r(86,48,184,111,ink);
  r(89,49,178,107,'#93a4b8');
  r(92,52,172,99,grad(52,96,['#d5e9e9','#ffefd2','#eed7bc']));
  light(181,78,100,'#ffffecc2');r(84,156,188,4,navy);r(83,156,190,1,'#dabb9a');
  r(179,160,1,10,'#bbadab');box(177,168,5,5,linen,1);
  // One line from a never-ending slide deck. Lit tabs are published drafts.
  const number=folio(drafts+1);
  if(head===62) {
    r(104,62,2,9,axis);r(112,62,2,9,axis);
    r(106,69,2,3,axis);r(110,69,2,3,axis);r(108,66,2,4,axis);
    type(116,62,'ED',axis,2);type(135,67,String(year),axis);
    type(251-number.length*8,62,number,axis,2);
    r(104,76,147,1,'#a2b9ba');
  }
  const end=short?137:145, graph=short?14:21;
  for(let i=0;i<5;i++) r(129,84+i*12,105,1,'#78a4b534');
  for(let i=0;i<8;i++) r(129+i*15,83,1,end-83,'#78a4b534');
  if(head>62) {
    r(135,head-3,51,17,linen);
    type(138,head,number,axis,2);type(163,head-1,String(year),axis);
    r(158,head,1,11,'#aba594');
  }
  for(let i=0;i<Math.min(drafts,9);i++){
    const x=157+i*8,c=i<accepted?'#d18432':'#95b0c1';
    if(head===62) {
      r(x,61,6,10,c);r(x+1,62,4,6,i<accepted?'#ffe383':'#dae5e8');
      r(x+2,64,2,1,c);r(x+2,66,2,1,c);
    } else r(163+i*3,head+6,2,5,c);
  }
  r(129,83,2,end-83,axis);r(129,end,106,2,axis);
  for(let j=0;j<6;j++) r(143+j*17,end+2,1,2,axis);
  line(135,end-5,229,end-graph-5,'#4b85a1',2);
  for(const [x,t] of [[139,2],[145,-4],[149,1],[153,4],[158,-2],[164,-5],[166,1],[170,5],[175,1],
    [180,-6],[184,2],[188,-3],[191,5],[197,-3],[203,3],[208,6],[212,-2],[218,5],[222,-1]]) {
    const y=end-5-Math.floor((x-135)*graph/94)+t;
    oval(x,y,2,2,axis);r(x-1,y-1,2,2,'#50aab1');
  }
  // This is the one observation missing from the fit.
  if(record.pair) {
    oval(204,105,11,10,'#de927e');oval(204,105,10,9,linen);
    if(record.together) {oval(206,104,10,11,axis);oval(206,104,9,10,linen);}
  }
  light(204,105,16,'#ff927a74');oval(204,105,6,6,linen);oval(204,105,5,5,red);
  oval(204,104,4,4,dot);r(202,102,2,2,'#ffb5a3');
}

function person(p,name,x,y,prof,year) {
  const {ctx,r,line,oval,box,slope}=p;
  const {skin,hair,shirt,h}=appearance(name),cut=(h>>>9)%6;
  ctx.save();ctx.translate(x,y);
  if(prof) ctx.scale(-1,1);
  // A cardigan on one side of the table, a hood on the other.
  box(-20,11,39,48,ink,6);box(-18,13,35,45,shirt,5);
  r(-18,23,6,30,'#201e475f');r(14,21,2,34,'#adeaeb82');
  slope(1,13,2,20,19,navy);slope(1,13,1,16,16,linen);
  if(prof) {
    line(-10,16,-3,31,'#afc3d6',2);line(10,16,4,31,'#afc3d6',2);
    r(1,26,2,19,ink);r(0,34,4,2,gold);
  } else {
    for(const a of [-8,7]) r(a,18,1,13,'#fff2d6');
    if(year>=3) {
      line(-10,13,-1,35,'#ffa962',2);line(9,14,-1,35,'#ffa962',2);
      r(-4,34,9,10,linen);r(-3,35,7,3,'#417ea1');r(-2,40,5,1,navy);
    }
  }
  r(-5,4,12,12,ink);r(-4,7,10,8,skin);r(-4,9,10,5,'#8e345467');
  if(cut===1 || cut===2) {
    box(-18,-16,16,37,ink,4);box(-17,-14,13,34,hair,3);
    if(cut===2) {oval(-15,-17,9,8,ink);oval(-15,-17,8,7,hair);r(-20,-23,10,2,gold);}
  }
  box(-14,-19,30,29,ink,6);box(-12,-17,27,26,skin,5);box(-9,-5,24,17,ink,4);
  r(-10,6,5,4,ink);r(-8,7,5,3,skin);
  box(-9,-12,23,22,skin,3);r(13,-6,2,9,skin);r(-12,-9,6,15,'#80334866');
  r(13,-6,1,10,'#fff4bdab');r(12,4,1,3,'#fff4bdab');
  if(cut!==4) {
    box(-16,-23,33,16,ink,5);box(-15,-22,31,14,hair,4);
    r(-14,-16,8,16,hair);r(-7,-12,5,7,hair);r(0,-11,5,5,hair);
    r(-6,-8,17,2,'#652e4a4b');r(-14,-14,5,10,'#45214867');
    r(-4,-9,4,3,hair);r(4,-9,3,2,hair);
    r(-13,-20,5,2,hair);r(8,-20,5,2,hair);r(13,-18,2,3,hair);
    if(cut===5) r(5,-11,4,8,hair);
    if(cut===3) for(let j=0;j<4;j++) oval(-11+j*7,-19+Math.abs(j-2),6,6,hair);
    r(-10,-21,14,2,'#ffb07072');r(-13,-19,6,2,'#ffe0a251');r(11,-20,3,2,sky);r(14,-18,1,7,sky);
  } else {
    r(-12,-10,5,8,hair);r(-5,-16,12,2,'#ffe5be9a');r(9,-15,2,2,sky);
  }
  oval(-10,0,4,5,skin);r(-12,-1,3,2,'#af5956');r(-7,1,4,2,'#b52e4055');
  if((h>>>14)%4===0 && cut!==4) {
    r(-6,4,3,4,hair);r(-4,7,16,3,hair);r(-2,9,11,2,hair);
  }
  for(const a of [1,11]) {
    r(a-2,-6,4,1,ink);
    if((h>>>12)%3===0) {
      r(a-5,-4,9,8,ink);r(a-4,-3,7,6,'#a4ced3');r(a-4,-3,2,2,linen);r(-9,-4,23,1,ink);
    }
    r(a-1,-2,3,4,ink);r(a,-2,1,1,linen);
  }
  r(6,1,2,2,'#76374778');r(4,5,5,1,'#752737');
  if(!prof && year>=3) r(8,4,2,1,'#752737');
  if(prof) {
    // One hand on the chin, the other still holding a pen.
    line(12,37,2,16,ink,10);line(13,37,3,16,shirt,8);
    line(3,18,10,15,linen,2);
    oval(6,12,6,5,skin);r(7,7,6,3,skin);r(7,10,4,1,'#933d40');r(7,12,3,1,'#933d40');
    line(17,30,22,41,gold,2);oval(17,37,5,4,skin);
  } else {
    line(14,27,28,12,ink,9);line(15,27,29,12,shirt,7);
    line(24,16,29,20,linen,2);
    box(30,0,7,17,ink,1);r(32,2,3,4,'#e44555');r(32,7,3,3,sky);
    oval(30,12,5,5,skin);r(30,9,6,2,skin);r(30,13,6,2,skin);
  }
  ctx.restore();
}

function chair(p,x,y,color) {
  p.box(x-30,y,60,56,ink,6);p.box(x-28,y+1,56,55,color,5);
  p.r(x-23,y+2,46,2,'#ffa26486');p.r(x-21,y+9,42,2,'#2619345a');
}

function watcher(p,who,x,y,flip) {
  const {ctx,r,oval,box}=p;
  const {skin,hair,shirt,h}=appearance(who),cut=(h>>>9)%6;
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
  box(-25,15,51,43,ink,7);box(-23,17,47,38,shirt,6);
  r(-8,8,17,14,skin);r(-8,8,17,11,'#682c4688');
  oval(-1,0,19,21,ink);oval(-1,0,18,20,cut===4?skin:hair);
  if(cut===1 || cut===2) box(-20,0,30,30,hair,5);
  if(cut===2) {oval(-18,-15,10,9,ink);oval(-18,-15,9,8,hair);}
  if(cut===3) for(let j=-2;j<3;j++) oval(j*7,-15+Math.abs(j)*3,7,8,hair);
  if(cut!==4) {
    r(-17,-9,4,19,'#17152a44');r(-13,-6,3,21,'#17152a44');
    r(-8,3,5,14,'#17152a48');r(-4,7,7,9,'#17152a44');
    r(0,-9,9,2,'#ffe8c844');r(9,-7,4,2,'#ffe8c844');
  } else {
    oval(-3,10,12,8,hair);r(-15,2,26,7,hair);r(-16,0,8,7,hair);r(7,-1,6,8,hair);
    r(-15,2,21,5,'#3525454b');r(-15,6,5,4,'#3525454b');r(6,2,6,5,'#3525454b');
  }
  r(-10,-18,16,2,'#6be4ed78');r(7,-16,5,2,'#80e7f09c');r(12,-13,4,2,'#80e7f0a8');
  oval(15,4,4,6,skin);r(14,2,2,4,'#af5e55');
  if((h>>>12)%3===0) {r(13,-4,8,2,ink);r(20,-3,2,6,ink);}
  r(-16,7,26,6,'#17152a36');r(-20,22,40,2,'#1b193a74');
  r(-17,5,5,5,'#17152a47');r(-11,12,16,5,'#17152a4f');r(-8,17,9,2,'#17152a47');
  r(-19,18,10,2,'#fce5cc66');r(-15,20,24,2,'#1b193a74');r(9,18,8,2,'#b4d7e382');
  ctx.restore();
}

function table(p,s,a,record) {
  const {r,line,grad,oval,box,slope,light}=p;
  const {drafts,accepted,year}=record;
  const color=['#9d4c49','#246573','#754463'][(year-1)%3];
  const away=s.flags?.sabbaticalUntil>s.month || s.flags?.remoteAdvisor ||
    s.advisorMode?.id==='traveling' || !s.advisor;
  chair(p,a.advisor+3,137,color);
  if(!away) person(p,s.advisor.name,a.advisor,128,true,year);
  person(p,s.player?.name,a.student,113,false,year);
  r(0,171,360,144,navy);r(0,170,360,3,ink);
  for(const x of [37,308]) chair(p,x,154,color);
  slope(180,167,554,237,113,ink);slope(180,169,549,232,111,grad(169,96,['#d07957','#a05649','#543449']));
  for(let i=0;i<41;i++) {
    const x=(i*73)%336,y=172+((i*37)%77);
    if(x>65-(y-170) && x<257+(y-170)) r(x,y,18+(i*5)%48,1,'#ffdf9429');
  }
  for(const x of [54,108,234,292]) line(x,170,x+Math.floor((x-180)*.77),252,'#5b35435a');
  // The vacant chair still attends by video.
  if(away && s.advisor) {
    const x=a.advisor;
    box(x-22,140,44,31,ink);r(x-20,142,40,26,'#467193');
    const {hair,skin,shirt}=appearance(s.advisor.name);
    slope(x,160,29,8,8,shirt);oval(x,153,9,10,hair);box(x-7,150,15,12,skin);
    r(x-5,153,2,3,ink);r(x+3,153,2,3,ink);r(x-2,158,5,1,ink);
    r(x-23,170,46,2,'#9cc8d8');r(x+14,144,3,3,'#ef565e');
  }
  // Old drafts accumulate on the near end. Only a conference trip brings the cup.
  for(let j=0;j<Math.min(drafts+1,8);j++) {
    const x=191+j%3*3,y=188-j*3;
    r(x+1,y+1,39,19,'#713841');r(x,y,39,19,linen);
    r(x+6,y+4,20,1,axis);r(x+6,y+7,27,1,axis);r(x+6,y+10,25,1,axis);
    r(x+34,y+3,9,5,j<accepted?gold:'#8ed5d2');
  }
  line(213,204,231,184,ink,3);line(214,204,232,184,gold);
  const x=a.student+12;
  box(x-23,147,46,27,ink,3);box(x-21,148,42,24,'#526180');r(x-18,148,36,1,sky);
  r(x-25,172,51,3,'#8e98b1');
  // A sticker on the lid acquires a crown after the first paper.
  oval(x,161,7,6,'#ffb357');slope(x-4,154,6,2,6,'#ffb357');slope(x+4,154,6,2,6,'#ffb357');
  r(x-3,160,1,2,ink);r(x+2,160,1,2,ink);r(x-1,163,2,1,ink);
  if(accepted) {r(x-3,154,7,2,gold);for(const d of [-3,0,3]) r(x+d,152,1,2,gold);}
  if(s.journey?.trips?.length) {
    box(254,168,12,11,linen);r(257,170,7,7,'#a45649');box(241,164,18,18,'#427e91');
    oval(250,164,9,3,linen);oval(250,164,7,2,'#722e3f');r(245,170,9,5,'#99efe2');
  } else {
    slope(250,165,11,16,18,linen);r(241,163,18,4,navy);r(243,171,14,7,'#cc7a42');
  }
  oval(164,177,20,5,'#8b4246');oval(164,175,20,5,linen);
  for(let i=0;i<Math.max(0,3-drafts);i++) {
    const x=151+i*12;
    oval(x,173,7,4,'#b86146');oval(x,171,6,3,i===1?'#f68d9c':gold);oval(x,171,2,1,'#9f504f');
  }
  for(let i=0;i<Math.min(drafts*2,8);i++) r(155+(i*13)%22,173+i%4,2,1,'#bb6344');
  light(174,157,122,'#fff3ca22');
  const peers=activeLabmates(s);
  for(const [j,x] of [[0,85],[1,282],[2,147]]) {
    const y=197+j*4;
    if(j<peers.length) watcher(p,peers[(drafts+j)%peers.length].name,x,y,j===1);
    chair(p,x,y+30,j===1?navy:color);
  }
  r(0,185,360,95,grad(185,95,['#13143300','#13143342','#141329dd']));
}

export function paintLabSlide(p,s,top=0,height=240+top) {
  const a=seating(height),month=s.month||0;
  const drafts=s.projects?manuscripts(s).length:0;
  const hidden=sealedPaper(s)?paperLetters(s).filter(q=>q.file && !q.file.outcome.endsWith('Reject')).length:0;
  const accepted=Math.max(0,(s.counts?.accepted||0)-hidden);
  const meetings=s.journey?.pages?.filter(q=>q.kind==='labLoop')||[];
  const prev=meetings.at(-1),pair=prev?.choice==='pair';
  const together=pair && [...activeLabmates(s),...activePeers(s)].some(q=>q.id===prev.result);
  const record={drafts,accepted,year:phdYear(month),pair,together};
  const calendar=calendarOf(month,s),palette=seasons[Math.floor((calendar.month+3)%12/3)];
  p.ctx.save();p.ctx.translate(0,a.shift);
  room(p,palette,s.player?.profile?.topic,meetings.length);
  slide(p,{...record,year:calendar.year},a);
  table(p,s,a,record);
  p.light(64,130,149,palette[3]+'2a');
  p.light(283,154,123,palette[1]+'37');
  p.ctx.restore();
}

function pointer(p,x,y) {
  for(let i=0;i<9;i++) p.r(x,y+i,1+Math.min(i,6),1,ink);
  for(let i=1;i<7;i++) p.r(x+1,y+i+1,i,1,linen);
  p.line(x+3,y+7,x+5,y+11,ink,2);p.line(x+3,y+6,x+5,y+10,linen);
}

// Magnify the offending observation to see what it consists of.
function magnify(p,age) {
  const {oval,r,line}=p;
  const zoom=clip(Math.min(age+1,16-age)*4,4,19);
  line(209,110,210+zoom,111+zoom,ink,6);line(210,111,210+zoom,111+zoom,'#78bac8',2);
  oval(204,105,zoom+3,zoom+3,ink);oval(204,105,zoom+1,zoom+1,'#58afc3');oval(204,105,zoom,zoom,linen);
  if(zoom<16) {oval(204,105,4,4,dot);return;}
  r(192,96,1,19,axis);r(192,115,23,1,axis);line(195,112,215,105,'#77c1c6');
  for(const [x,y] of [[196,111],[199,113],[202,109],[206,110],[209,106],[214,105]]) r(x,y,2,2,axis);
  oval(210,98,3,3,dot);r(209,97,1,1,linen);
  line(190,95,195,90,'#d7ffff',2);line(193,96,196,93,'#fffefe',2);
}

export function animateLabSlide(p,s,scene,frame,tap,height=240) {
  const {r,line,oval,light}=p;
  const a=seating(height),f=frame%80;
  p.ctx.save();p.ctx.translate(0,a.shift);
  if(!tap?.still) {
    for(let i=0;i<6;i++) {
      const t=(f+i*13)%80;
      const x=180+Math.round(Math.sin(i*3.4+1)*t*.55);
      r(x,5+Math.floor(t*.42),1,1,t<48?'#fff5bf8f':'#e6f5ff73');
    }
    if(f<14) light(204,105,10+Math.abs(f-7),'#f9464b4d');
    if(!tap && f>24 && f<64) {
      const step=Math.min(1,(f-24)/14,(64-f)/10);
      pointer(p,149+Math.round(62*step),134-Math.round(27*step));
    }
  }
  if(tap) {
    const {age,x}=tap,y=tap.y-a.shift;
    const rx=a.student+33,ry=114;
    r(rx-2,ry,5,4,'#ffb8a0');light(rx,ry,17,'#ff595aa9');
    if(Math.hypot(x-204,y-105)<=19) magnify(p,age);
    else {
      const arc=Math.min(1,(age+1)/5);
      const aimX=rx+Math.round((204-rx)*arc),aimY=ry+Math.round((105-ry)*arc);
      line(rx,ry,aimX,aimY,'#ff3841a6');
      if(age>=4) {
        const d=clip(Math.min(age-2,17-age),2,7);
        oval(204,105,d+6,d+5,red);oval(204,105,d+4,d+3,linen);oval(204,105,4,4,dot);
        r(202,102,2,2,'#ffb5a3');
      }
      pointer(p,aimX+6,aimY+4);
    }
  }
  p.ctx.restore();
}
