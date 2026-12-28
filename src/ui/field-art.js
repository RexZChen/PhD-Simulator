// People in this hotel are fictional. Use the same faces on their badges,
// in conversation and on the two small prints that find their way home.
import { appearance } from './avatars.js';
import { postcard,animatePostcard } from './postcards.js';

const ink='#11162e', deep='#252444', violet='#50436c', mint='#79e0d1',
  gold='#ffbd60',paper='#ffe9b7',vermilion='#f77858',blue='#538bc8',wall='#934e56';

function lanyard(p,x,y,k=1,color=gold) {
  const {line,r,box}=p;
  line(x-7*k,y+12*k,x,y+22*k,color,k);line(x+8*k,y+12*k,x,y+22*k,color,k);
  box(x-5*k,y+21*k,11*k,10*k,ink,k);
  r(x-4*k,y+22*k,9*k,8*k,paper);r(x-4*k,y+22*k,9*k,2*k,color);
  r(x-2*k,y+26*k,6*k,k,wall); r(x-2*k,y+28*k,4*k,k,violet);
}
function cup(p,x,y) {
  const {r,box,slope}=p;
  slope(x,y,11,16,20,ink);slope(x,y+1,9,14,18,paper);r(x-6,y+6,13,8,wall);
  box(x-9,y-2,19,4,ink,1);r(x-7,y-2,15,2,'#90929a');
}
function board(p,x,y,code) {
  const {r,box,type,n,line}=p;
  box(x-2,y-2,58,87,ink);box(x,y,54,83,paper);
  r(x+1,y+1,52,15,blue); type(x+5,y+5,code,paper);
  for(let i=0;i<3;i++) r(x+5,y+20+i*4,n(22)+20,2,violet);
  r(x+5,y+35,43,20,'#356079');
  for(let i=0;i<36;i++) {
    const a=50-i%9;
    r(x+7+i,y+a+n(5)-3,1,1,mint);
  }
  line(x+6,y+52,x+46,y+38,gold);
  for(let j=0;j<2;j++) for(let i=0;i<5;i++) r(x+5+j*22,y+59+i*4,n(6)+13,1,wall);
  r(x+3,y+1,7,2,ink);r(x+43,y+1,7,2,ink);
}
function coffee(p,s,portrait) {
  const {r,line,grad,type,box}=p;
  postcard(p,s);
  r(0,-96,360,337,'#312a5a35');
  for(let x=45;x<361;x+=126) {
    r(x,-96,7,300,ink);r(x+1,-96,2,300,violet);
  }
  r(0,-96,360,140,ink);r(0,44,360,2,gold);
  // A poster with the last result still pencilled in.
  r(0,58,110,147,deep);r(0,62,107,138,'#685281');
  board(p,-11,75,'P 07');board(p,49,75,'P 08');
  r(103,58,6,150,ink);r(12,178,94,5,ink);
  for(const [x,y,j] of [[137,123,1],[190,127,0],[263,105,1]]) {
    portrait(p,j?'Hall'+x:s.player.name,x,y,j && x>200?2:1,!!j);
    lanyard(p,x,y,j && x>200?2:1,j?gold:mint);
  }
  r(0,166,360,82,grad(166,70,[wall,deep,ink]));
  r(0,168,360,12,'#b06055');r(0,179,360,2,gold);r(0,181,360,6,ink);
  box(153,144,26,32,paper);line(156,169,174,152,blue,2);r(158,149,5,3,vermilion);
  // Conference coffee urn and stacks of cups.
  box(19,95,46,74,ink,6);box(22,99,40,58,'#78879a',3);r(26,100,6,52,'#d7c6ba');
  r(46,102,12,52,'#465470');r(20,103,44,5,ink);r(36,94,17,5,ink);
  box(25,112,35,15,ink);type(31,117,'DECAF',gold);
  r(47,133,20,6,ink);r(63,135,6,8,deep);r(53,128,4,6,vermilion);
  for(let i=0;i<4;i++) cup(p,87,138+i*4);
  cup(p,66,150);cup(p,211,149);cup(p,315,153);
}
function elevator(p,s,name,portrait) {
  const {r,line,box,grad,light,type}=p;
  r(0,-96,360,337,grad(-46,286,[ink,wall,'#d58360',deep]));
  r(0,163,360,77,deep);
  for(let x=0;x<360;x+=36) {
    r(x,0,2,163,'#723b56');r(x+1,0,1,163,'#fecb9a');
    line(x*2-180,240,x,164,violet);
  }
  box(100,33,160,146,ink,6);box(104,37,152,141,violet,4);
  r(109,42,142,137,ink);
  r(112,44,136,18,deep);r(169,48,20,10,ink);
  for(const x of [112,181]) {
    r(x,62,67,114,grad(62,115,['#d09781','#f5c99d','#796381','#514979']));
    r(x+3,63,3,112,paper);r(x+42,62,15,114,'#6339634a');
  }
  r(112,62,136,2,gold);r(110,176,139,3,gold);r(109,178,141,3,ink);
  r(267,95,9,24,ink);r(269,99,5,5,gold);r(269,109,5,5,mint);
  for(const x of [76,294]) {
    r(x-12,41,23,6,ink);r(x-6,44,12,14,gold);r(x-5,45,10,11,paper);
    light(x,54,55,'#ffb35486');
  }
  board(p,11,70,'P 14');
  portrait(p,s.player.name,116,112,2);lanyard(p,116,112,2,mint);
  portrait(p,name,233,96,2,true);lanyard(p,233,96,2);
  // The visiting speaker is carrying a rather ordinary paper cup.
  cup(p,195,121);r(193,135,17,7,appearance(name).skin);
  box(206,139,35,9,ink,1);type(210,141,'KEYNOTE',gold);
  r(0,175,360,66,grad(175,62,['#14133100','#12132b']));
  r(88,163,11,43,ink);r(91,154,5,41,mint);r(87,154,13,5,ink);
  box(84,181,37,34,ink,4);box(86,183,33,31,vermilion);
  r(90,185,5,24,gold);r(103,188,12,9,paper);
  // A tiny green mechanical arrow above the doors.
  line(157,50,161,54,mint,2);line(165,50,161,54,mint,2);
}
function hall(p,s,portrait) {
  const {r,box,line,type,grad,light,n,oval}=p;
  const qa=s.trip.talkDone;
  r(0,-96,360,338,grad(-76,305,[ink,deep,'#6b4c83',deep]));
  for(let x=0;x<360;x+=18) {
    r(x+1,30,9,120,'#221e479a');r(x+6,31,2,120,'#bb86a256');
  }
  for(const x of [44,180,314]){
    box(x-19,32,38,7,ink);r(x-12,38,24,2,gold);
    light(x,42,35,'#ffd08260');p.slope(x,40,109,24,115,'#ffe19f12');
  }
  box(94,53,191,100,ink,3);r(98,57,183,91,qa?'#fff3d4':'#e5e2ce');
  r(95,54,189,4,'#adb1c3');
  r(99,58,181,19,'#354374');type(110,64,qa?'QUESTIONS':'RESULTS',paper,2);
  type(255,66,qa?'12':'07','#e0e6ff');
  r(106,83,98,57,'#305875');
  for(let i=0;i<6;i++) r(115+15*i,86,1,49,'#7ebcc349');
  for(let i=0;i<4;i++) r(109,92+i*12,91,1,'#7ebcc349');
  for(let i=0;i<33;i++) {
    const x=112+n(84),y=131-Math.round((x-112)*.34)+n(12)-6;
    r(x,y,2,2,mint);
  }
  line(110,132,197,101,'#ffc079',2);oval(165,94,3,3,vermilion);
  type(215,86,'FIG. 3',wall);r(215,95,51,2,wall);
  for(let i=0;i<3;i++) r(215,102+i*4,32+n(20),1,violet);
  for(let i=0;i<7;i++) r(215+i*7,135-i*2-n(5),5,7+i*2,i===6?vermilion:blue);
  light(185,118,100,'#dfe5ff26');
  r(0,153,360,87,grad(153,54,['#835066','#271f41',ink]));r(0,153,360,2,gold);
  portrait(p,s.player.name,67,115,2);lanyard(p,67,115,2,mint);
  box(26,143,86,55,ink,3);r(29,147,80,47,'#41375d');r(29,147,80,5,'#b3524b');
  type(42,160,'ROOM 3B',paper,2);box(47,128,39,20,ink);r(49,130,35,15,violet);r(65,136,4,3,mint);
  r(99,118,2,27,ink);line(99,118,89,112,ink,2);box(85,109,8,6,deep);
  // Silhouettes stay behind the speaker's notes and in front of the stage.
  for(let k=0;k<2;k++) for(let i=0;i<10;i++) {
    const x=12+40*i-(k?6:15),y=179+27*k+n(7),h=k?16:12;
    const c=k?ink:deep;
    box(x-h,y-h-2,2*h,2*h+9,ink,6);box(x-h+1,y-h,2*h-3,2*h+5,c,5);
    r(x-h+5,y-h,9,1,k?violet:'#976981');
    box(x-h-8,y+12,h*2+16,27,ink,8);
    if(k===0 && i%4===0) {box(x-11,y+9,29,19,ink);r(x-9,y+11,25,15,blue);}
  }
  if(qa) {
    line(232,196,219,140,ink,10);box(216,132,15,20,ink,3);r(217,126,3,16,ink);r(222,125,3,13,ink);
    type(221,111,'?',wall,2);
  }
  box(296,84,38,18,ink);type(301,90,'00:00',vermilion);
}
export const fieldArt=['postcard','teaBreak','encounter','lectureHall'];
export function paintField(p,s,scene,name,portrait) {
  if(scene==='postcard') return postcard(p,s);
  if(scene==='teaBreak') return coffee(p,s,portrait);
  if(scene==='encounter') return elevator(p,s,name,portrait);
  return hall(p,s,portrait);
}
export function animateField(p,s,scene,f,tap) {
  const {r,box,line,type,oval,light}=p;
  if(scene==='postcard') return animatePostcard(p,s,scene,f,tap);
  if(scene==='teaBreak') {
    for(let j=0;j<4;j++) {
      const t=(f+j*5)%21;
      r(212+Math.round(4*Math.sin(t/4)),147-t,2,4,t>14?'#ffebc329':'#ffedde80');
    }
    if(tap) {
      const h=7-Math.abs(7-tap.age);
      r(64,144,2,6,'#874332');r(64,145+h,2,2,'#c27a44');light(66,147,12,'#ffb25d66');
      box(31,68,70,19,ink);type(38,73,'DECAF!!',gold,2);
    }
  } else if(scene==='encounter') {
    const level=3-(Math.floor(f/16)%3);
    r(171,48,16,10,ink);type(175,48,'0'+level,gold,2);
    if(tap) {
      if(tap.age<2 && !tap.still) r(0,-96,360,337,'#fffee9aa');
      for(const x of [57,300]) for(const y of [65,170]) {
        line(x,y,x+(x<100?14:-14),y,paper,2);line(x,y,x,y+(y<100?14:-14),paper,2);
      }
    }
  } else {
    const x=tap?Math.round(tap.x):Math.round(165+20*Math.sin(f/12)),y=tap?Math.round(tap.y):Math.round(109+15*Math.cos(f/8));
    r(298,86,34,14,ink);type(301,90,s.trip.talkDone?'00:00':'00:'+String(59-f%60).padStart(2,'0'),f%8<4?gold:vermilion);
    if(!s.trip.talkDone || tap) {
      line(87,120,x,y,'#ef4d463d');oval(x,y,2,2,'#fa5143');light(x,y,8,'#ff711f8f');
    }
    if(s.trip.talkDone && f%14<6) {r(218,109,13,15,paper);type(221,109,'?',wall,2);}
  }
}
