import { interviewHost } from '../data/interview-story.js';

// The speaker, open notebook and back-up slide come from this application.
// All motion is local to the canvas. A tap never rolls an answer.
const ink='#101327',purple='#373252',cream='#ffedbd',ice='#abf1e0',gold='#ffbb5b',coral='#f77560';
export const dormArt=['interviewDesk','interviewLive','secondLink','courseDesk'];

function monitor(p) {
  const {box,r,oval,slope}=p;
  oval(181,205,127,11,'#21173688');
  box(87,58,186,131,ink,6);
  box(89,58,182,127,'#74829d',5);
  box(90,60,180,124,'#292744',5);
  box(92,62,176,120,ink,4);
  r(177,64,5,2,'#38627b');
  slope(180,184,218,180,20,ink);
  slope(180,185,211,179,17,'#9296ad');
  slope(180,185,204,176,11,'#535777');
  for(let i=0;i<3;i++) for(let j=0;j<17;j++) r(97+j*10-i*2,186+i*3,8,2,ink);
  r(155,197,47,5,'#adaac0');r(75,203,210,4,ink);r(78,203,204,2,'#585e80');
  r(156,203,45,2,'#353252');r(263,203,6,1,ice);
}

function graph(p,dx,dy) {
  const {r,line,oval}=p;
  r(dx,dy,94,58,cream);
  r(dx+7,dy+5,55,3,'#554967');r(dx+7,dy+9,38,1,'#b57663');
  for(let i=0;i<4;i++)r(dx+12,dy+16+i*10,74,1,'#d7c2a8');
  r(dx+11,dy+14,2,36,'#765261');r(dx+11,dy+49,75,1,'#765261');
  line(dx+15,dy+46,dx+80,dy+17,'#338c85',2);
  for(let i=0;i<12;i++){
    const x=dx+17+i*5,y=dy+43-Math.round(i*2.15)+Math.round(Math.cos(i*3)*3);
    oval(x,y,1,1,'#296176');
  }
  oval(dx+73,dy+40,3,3,'#d34946');
  line(dx+76,dy+36,dx+81,dy+29,'#c24d42');
  p.type(dx+82,dy+25,'?','#b8504b');
}

function prep(p,second) {
  const {r,box,type,light}=p;
  r(96,68,168,108,second?'#242c56':'#424e75');
  r(96,68,168,12,second?'#33798a':'#ab4949');
  for(let i=0;i<3;i++)r(100+5*i,73,3,3,[cream,ice,gold][i]);
  type(121,72,second?'MEET AGAIN':'SLIDES - V12',cream);
  if(second) {
    for(let i=0;i<5;i++){
      const y=85+i*16;
      box(101,y,158,13,i===0?'#697da6':'#353f6c');
      r(105,y+4,6,5,i?'#637498':gold);r(115,y+4,36,2,i?'#728db6':cream);r(115,y+8,63,1,'#7ebbbb');
    }
    box(131,89,101,77,ink,4);box(129,86,102,77,cream,4);
    r(129,89,102,13,coral);r(147,82,5,14,purple);r(209,82,5,14,purple);
    type(152,108,'ROUND 2','#873557',2);
    box(148,130,63,17,'#1c7d80',3);type(163,134,'JOIN',cream,2);
    light(181,143,54,'#5de4f644');
  } else {
    for(let i=0;i<4;i++){
      const y=84+i*21;
      r(103,y,30,17,i===2?gold:ink);r(104,y+1,28,15,cream);
      r(107,y+4,17,1,'#b96b5e');r(107,y+7,21,2,'#917677');r(107,y+11,15,1,'#917677');
    }
    graph(p,149,91);
    type(147,157,'IF ASKED...',gold);
    r(143,169,102,2,'#799cb3');r(143,169,73,2,ice);
  }
  light(201,119,123,'#79daff21');
}

function face(p,portrait,name,x,y,k,flip,bounds) {
  p.ctx.save();p.ctx.beginPath();p.ctx.rect(...bounds);p.ctx.clip();
  portrait(p,name,x,y,k,flip);
  p.ctx.restore();
}

function live(p,s,portrait) {
  const {r,box,oval,line,type,light}=p;
  const app=s.applications.find(a=>a.interview?.story && !a.interview.done);
  const second=app?.interview.qs.slice(0,app.interview.step).includes('returnCall');
  const {seed}=interviewHost(s,app,second?2:1);
  r(96,68,168,108,'#203049');
  r(99,72,101,85,second?'#8a647c':'#366677');
  r(101,74,97,81,second?'#b78379':'#427f87');
  for(const x of [104,173])for(let i=0;i<2;i++){
    r(x,84+i*26,20,3,'#3f354e');
    for(let j=0;j<4;j++)r(x+1+4*j,75+i*26+j,3,9-j,['#edb265','#a35661','#255771','#84c5aa'][j]);
  }
  face(p,portrait,seed,149,120,2,false,[101,74,97,81]);
  r(101,144,36,11,'#1a1b37c9');type(105,147,second?'GUEST':'HOST',cream);
  r(205,72,55,39,'#6e5779');
  face(p,portrait,s.player.name,232,95,1.1,true,[205,72,55,39]);
  r(205,114,55,43,'#f3d9ae');
  const pack=app?.interview.questions[0]?.choice;
  if(pack==='chalk') {
    r(205,114,55,43,'#204854');
    for(let i=0;i<3;i++){
      r(210,119+i*10,33-i*5,2,ice);r(211,123+i*10,20+i*4,1,cream);
      line(248,118+i*10,252,121+i*10,gold);line(252,121+i*10,255,116+i*10,gold);
    }
  } else if(pack==='read') {
    r(210,119,38,3,'#624461');
    for(let i=0;i<6;i++)r(210,126+i*4,42-i%3*3,1,'#875460');
    r(214,137,28,3,'#df655293');
  } else {
    p.ctx.save();p.ctx.translate(207,119);p.ctx.scale(.54,.54);graph(p,0,0);p.ctx.restore();
  }
  box(166,161,29,11,coral,3);r(174,165,11,2,cream);r(174,166,2,2,cream);r(183,166,2,2,cream);
  r(201,164,9,5,ice);r(211,165,3,3,ice);
  oval(146,165,2,4,cream);r(145,169,3,3,cream);r(142,171,9,1,cream);
  light(133,103,88,'#9bfbff1d');
}

function finalSheet(p,s) {
  const {box,r,line,oval,type}=p;
  oval(178,198,103,13,'#2c163da0');
  box(103,71,160,130,ink,3);box(103,69,158,129,'#ceb89d',3);
  box(97,64,155,130,ink,3);box(99,64,151,128,cream,3);
  for(let j=0;j<9;j++) {oval(105,73+j*13,2,2,'#ab8470');r(93,72+j*13,14,2,'#69899c');}
  const year=s.month>=12;
  r(114,65,1,127,'#d7756a');r(116,65,1,127,'#eaaa8e');
  type(128,78,year?'MIDTERM':'FINAL','#68374d',2);
  for(let i=0;i<13;i++)r(118,95+i*7,122,1,'#cab6ac');
  for(let i=0;i<8;i++){
    const y=102+i*7;
    r(124,y-4,38+(i*19)%45,2,'#664965');r(125,y-3,12+(i*13)%14,2,'#826072');
  }
  for(const [x,y,c] of [[125,168,'A'],[162,168,'B'],[199,168,'C']]){
    oval(x+7,y+3,7,7,'#986164');oval(x+7,y+3,6,6,cream);
    type(x+6,y+1,c,'#6a4361');
  }
  box(207,74,34,20,'#ebc081',2);
  type(213,79,'3.5','#b8394a',2);
  for(let i=0;i<3;i++) {
    line(200,114+i*14,205,118+i*14,'#bb3d46',2);line(205,118+i*14,215,108+i*14,'#bb3d46',2);
  }
  line(222,185,267,113,ink,6);line(223,185,268,113,'#f39750',4);line(224,185,269,113,'#ffcf61',2);
  line(225,185,221,191,'#e7b58d',3);r(221,191,2,3,ink);
  box(275,137,63,38,ink,3);box(277,139,59,34,'#3e364d',3);r(282,144,49,21,ink);
  type(287,151,'23:59','#ff9274',2);
}

export function paintDorm(p,s,scene,tools) {
  const {skyline,windowFrame,tabletop,lamp,mug,books,plant,portrait}=tools;
  const time=scene==='secondLink'?'dawn':scene==='interviewLive'?'evening':'night';
  skyline(p,time,false,s.program?.id);windowFrame(p,false);tabletop(p,154);lamp(p,19,183);
  plant(p,321,135);books(p,288,190,49,3);
  mug(p,43,173,'#cd6e57');
  p.light(176,139,111,'#ffa26445');
  if(scene==='courseDesk') return finalSheet(p,s);
  monitor(p);
  if(scene==='interviewLive') live(p,s,portrait); else prep(p,scene==='secondLink');
}

export function animateDorm(p,s,scene,frame,tap) {
  const {r,box,line,type,light,oval}=p;
  const wave=Math.round(Math.sin(frame*.48)*2);
  for(let j=0;j<4;j++) {
    const age=(frame+j*6)%24;
    r(54+wave+j%3,167-age,2,4,age<14?'#fce5b794':'#fce5b746');
  }
  if(scene==='courseDesk') {
    if(frame%10<6) r(303,151,3,10,ink);
    if(tap) {
      const x=132+37*((tap.count-1)%3);
      oval(x,171,10,10,'#c2444b');oval(x,171,8,8,cream);
      type(x-1,168,['A','B','C'][(tap.count-1)%3],'#a4334a');
    }
  } else if(scene==='interviewLive') {
    r(177,64,4,2,ice);light(179,65,6,'#54ffa7c0');
    for(let j=0;j<6;j++){
      const h=2+Math.round(4*Math.abs(Math.sin(frame+j*.8)));
      r(109+j*4,167-h,2,h*2,ice);
    }
    if(tap) {
      line(139,160,152,172,coral,2);
      box(126,127,49,14,ink,3);type(138,132,'MUTED',coral);
    }
  } else if(scene==='secondLink') {
    const a=frame%20;
    if(a<8) light(179,136,28+a*3,'#76fadc4d');
    if(tap) {box(143,105,73,17,purple,3);type(152,111,'MIC CHECK...',ice);}
  } else {
    const x=222+wave;
    line(x,134,x+6,141,ink,2);r(x,134,2,8,ink);r(x,136,3,4,cream);
    if(tap) {
      box(181,94,60,30,ink,3);box(182,95,58,28,'#b83b51',3);
      type(191,100,'N = 1',cream,2);type(198,114,'OOPS!',gold);
    }
  }
}
