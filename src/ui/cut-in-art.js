// Tiny, silent cutaways. All movement is a function of the shot's own
// playhead. Nothing here knows whether a choice succeeds or spends money.
import { miniTote } from './grocery-art.js';
import { neighborhoodStore,hasMiniTote } from '../data/grocers.js';
import { appearance } from './avatars.js';

const ink='#14142e',shade='#352346',paper='#fff2cd',sun='#ffce55',red='#f05744',ice='#6ae8ee';
const palette={
  accept:['#62226a','#f85557','#ffb438',paper],
  talk:['#28174f','#784da5','#ee7378',sun],
  doze:['#124960','#1e806d','#63976e',paper],
  nervous:['#161f4e','#524987','#986c8e','#acd8ff'],
  prize:['#513995','#df5046','#f6a331','#fffbc8'],
  reject:['#13133c','#364b99','#312964','#83e7ff'],
  submit:['#164178','#117bab','#31c6bf',paper],
  stamp:['#923459','#dd5042','#ff964c',sun],
  pay:['#0b274b','#118275','#a5d44c',paper],
  fees:['#22245d','#5f4b9e','#bc689e','#eeccff'],
  groceries:['#1b3853','#0d8290','#45b880',paper],
  bowl:['#782053','#c63140','#ff7939',paper],
  coffee:['#432361','#ad3841','#ff8741',sun],
  nap:['#271e57','#344894','#528bcd',ice],
  compute:['#122f53','#125989','#109b9a','#7ffdc6'],
};
const ramp=t=>Math.max(0,Math.min(1,t));
const pop=t=>1-(1-ramp(t))**3;
const wave=t=>Math.sin(t*Math.PI*2);
function at({ctx},x,y,k,draw) {
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(k,k);
  draw();
  ctx.restore();
}

function star({r},x,y,k,color) {
  r(x-k,y-5*k,2*k,10*k,color);
  r(x-4*k,y-k,8*k,2*k,color);
  r(x-2*k,y-2*k,4*k,4*k,color);
  r(x-1,y-2,2,4,'#fffada');
}
function medal(p,x,y,k) {
  const {oval,r,line}=p;
  at(p,x,y,k,()=>{
    oval(0,0,10,10,shade);oval(0,0,9,9,'#ff912a');
    oval(0,-1,9,8,sun);oval(0,-1,6,6,'#ed8728');
    line(-7,-6,-3,-9,paper,2);r(3,5,4,1,paper);
    star(p,0,-1,1,'#ffe67c');
  });
}

// Keep the student's palette, hairstyle and glasses from the dinner portrait.
function closeUp(p,name,x,y,mood,t) {
  const {r,line,box,oval,slope}=p;
  const {hair,skin,shirt,h}=appearance(name);
  const style=(h>>>9)%6,bad=mood==='reject',sleep=mood==='nap',eat=mood==='bowl';
  const cheer=mood==='accept' || mood==='prize';
  const lift=pop((t-.12)*4);
  at(p,x,y,2,()=>{
    box(-34,13,68,34,ink,8);box(-32,15,64,32,shirt,6);
    r(-24,17,5,29,'#ffe39e5e');r(17,21,13,18,'#0e13394f');
    slope(1,20,1,29,17,shade);slope(1,20,1,24,14,paper);
    if(cheer) for(const side of [-1,1]) {
      const fx=side*37,fy=23-36*lift-3*wave(4*t+side/5);
      line(side*21-5,17,fx-6,fy,ink,15);
      line(side*21-4,18,fx-5,fy,shirt,12);
      box(fx-7,fy-7,16,15,ink,3);box(fx-5,fy-5,12,11,skin,2);
      r(fx-3,fy-4,8,2,'#fff3be8c');
      box(fx-11*side-3,fy-1,8,6,ink);box(fx-10*side-2,fy,6,4,skin,1);
    }
    if(style===1 || style===2) {
      box(-26,-13,29,43,ink,7);box(-24,-11,25,39,hair,5);
      if(style===2){oval(-21,-19,10,10,ink);oval(-21,-19,8,8,hair);}
    }
    box(-21,-20,44,43,ink,8);box(-19,-18,40,39,skin,7);
    box(-24,-2,10,12,ink,2);box(-22,0,7,8,skin);
    r(-18,-5,6,20,'#6832465e');r(-14,15,28,5,'#74304e26');
    if(style!==4){
      box(-22,-29,46,22,ink,6);box(-20,-27,42,18,hair,5);
      r(-20,-16,10,17,hair);r(-12,-16,8,11,hair);r(-4,-13,6,10,hair);
      r(1,-13,7,8,hair);r(16,-12,5,7,hair);
      if(style===3) for(let j=0;j<4;j++) oval(-14+j*10,-24,8,7,hair);
      if(style===5) box(-2,-14,18,8,hair);
      r(-15,-24,27,3,'#ffce845a');r(-12,-23,10,2,'#fff3cb78');
    } else {r(-19,-12,7,13,hair);r(-16,-17,4,7,hair);}
    if(bad) {
      for(let j=0;j<8;j++) r(-13,-7+j,33,1,'rgba(39,30,99,'+(.82-.08*j)+')');
      for(let j=0;j<6;j++) r(-10+j*5,-6,2,3+(j*13%5),'#33104c78');
    }
    for(const i of [-5,12]){
      r(i-4,7,9,3,bad?'#68497965':'#f346588a');
      if(cheer || eat || sleep) {
        const d=sleep?-3:3;
        line(i-4,2,i,2-d,ink,2);line(i,2-d,i+4,2,ink,2);
      } else {
        oval(i,1,5,5,ink);oval(i,1,4,4,paper);
        r(i,0,2,2,ink);
      }
      if((h>>>12)%3===0) {
        r(i-7,-5,14,1,ink);r(i-7,6,14,1,ink);
        for(const a of [-7,6]) r(i+a,-4,1,10,ink);
        line(i-5,0,i-3,-3,paper);r(2,-1,4,1,ink);r(-18,-4,6,1,ink);
      }
      if(bad && lift>0) {
        const len=Math.round(lift*31);
        r(i-3,7,7,len,'#56acfd');r(i-2,7,4,len,'#92f3ff');
        for(let j=0;j<4;j++) {
          const a=Math.floor((j*9+t*48)%34);
          if(a<len) r(i-2,7+a,2,3,'#fffcf1');
        }
      }
    }
    if(cheer) {
      box(-3,10,15,10,ink,2);r(0,16,10,3,red);r(-2,10,13,3,paper);
    } else if(eat || sleep) oval(5,14,eat?5:3,eat?4:2,shade);
    else {line(1,14,4,12,ink,2);line(4,12,8,14,ink,2);}
  });
}

function ginger(p,x,y,kind,t){
  const {r,box,oval,line,slope}=p;
  at(p,x,y,2,()=>{
    const fur='#ff9f3c';
    box(-22,8,44,18,ink,5);box(-21,9,42,16,fur,5);
    for(const i of [-12,11]){
      slope(i,-20,19,3,14,ink);slope(i,-18,15,1,12,fur);slope(i,-15,10,1,9,'#ce5351');
    }
    box(-19,-11,38,26,ink,5);box(-17,-10,34,24,fur,4);
    for(let i=0;i<3;i++) r(-7+5*i,-10,4,7-3*Math.abs(i-1),'#d45526');
    oval(-3,9,12,5,paper);
    for(const i of [-11,5]){
      if(kind==='reject'||kind==='nap') line(i-3,0,i+3,i<0?-1:1,ink,2);
      else oval(i,0,2,3,ink);
      r(i-3,5,6,2,'#ec6262');
    }
    r(-5,5,4,2,ink);r(-7,7,3,1,ink);r(-2,7,3,1,ink);
    for(let i=0;i<2;i++) for(const side of [-1,1])
      line(side*12,6+i*2,side*23,4+i*6,ink);
    if(kind==='reject') {
      // The lab cat brought a tissue.
      const d=Math.round(5*pop(t*3));
      box(-30-d,9,19,9,ink);box(-29-d,10,17,7,fur);
      box(-40-d,3,19,20,ink);box(-39-d,4,17,18,'#fff9e2');
      r(-34-d,-2,9,6,paper);r(-36-d,7,3,12,'#b8e3f2');
      box(-27-d,10,7,7,ink);box(-26-d,11,5,5,paper,1);
    }
  });
}

// Being asked a question and being asked to give a talk both put
// the student under the spotlight, for very different reasons.
function spotlight(p,s,kind,t){
  const {oval,r,line,light,box,slope}=p;
  const u=pop((t-.18)*4);
  if(kind==='talk') {
    for(let i=0;i<6;i++) r(44+i*63,37,8,186,'#160d3b53');
    slope(175,50,227,49,135,'#fffdae54');
    light(164,112,111,'#fff7b56e');
    closeUp(p,s.player.name,169,216-95*u,'fees',t);
    // The microphone rises in front of the podium.
    const y=243-92*u;
    box(77,y+22,184,80,ink,4);r(81,y+26,176,10,'#c15a60');r(81,y+29,176,3,sun);
    line(212,y+25,199,y,ink,7);line(212,y+25,199,y,'#b4b1d0',3);
    oval(198,y,12,10,ink);oval(198,y,10,8,'#676586');r(191,y-6,9,3,paper);
    for(let i=0;i<4;i++)r(192+i*4,y-2,2,7,shade);
    for(const i of [68,260,288]) {
      star(p,i,118+33*wave(t+i*.07),i%3+1,paper);
    }
    const sweat=97+29*wave(t-.3);
    oval(207,sweat,4,7,ice);r(205,sweat-4,2,4,paper);
  } else {
    const sleepy=kind==='doze';
    const y=132+5*wave(t*3)-u*17;
    closeUp(p,s.player.name,120+(sleepy?0:wave(6*t)*2),y,sleepy && u<.7?'nap':'fees',t);
    const x=246+67*(1-u);
    if(sleepy) {
      // The Z over the desk is interrupted by a chalk question mark.
      if(u<.7) p.type(168,114-u*38,'Z',paper,3);
      r(0,177,360,13,'#784543');r(0,177,360,3,sun);
      box(x-34,81,69,67,ink,12);box(x-30,85,61,59,paper,9);
      slope(x-18,140,1,18,16,ink);slope(x-18,137,1,13,14,paper);
      box(x-12,94,27,19,ink);box(x-6,100,14,9,paper);
      r(x-16,105,19,10,paper);r(x-3,111,8,12,ink);r(x-2,128,7,7,ink);
      hit(p,146,119,t);
    } else {
      // The advisor is just off camera. Their glasses reflect the figure.
      line(x-81,97,x+80,97,ink,6);
      for(const dx of [-30,30]){
        const left=x+dx-25;
        box(left,77,52,48,ink,8);box(left+4,81,44,40,'#203361',5);
        for(let j=0;j<4;j++) r(left+9,88+j*8,34,1,'#5589c9');
        for(let j=0;j<5;j++) r(left+9+j*6,110-3*j,4,6+3*j,j===2?red:ice);
        line(left+7,105,left+25,82,'#e1faff96',5);
      }
      r(x-16,139,32,3,ink);
      for(let j=0;j<3;j++) {
        const pos=(t*81+j*17)%47;
        oval(153+j*6,112+pos,3,5,ice);
      }
    }
  }
}

function reaction(p,s,kind,t) {
  const {r,line,box}=p;
  const bad=kind==='reject',special=kind==='prize';
  const lift=pop(t*4);
  if(bad) {
    for(let i=0;i<46;i++){
      const y=43+(i*11+210*t)%165;
      line(i*8-2,y,i*8-7,y+16,'#a1f2ff91');
    }
    closeUp(p,s.player.name,97+Math.round(wave(t*9)*3*(1-t)),105+21*lift,kind,t);
    ginger(p,309-78*pop((t-.13)*3),212-89*pop((t-.14)*3),kind,t);
    for(let i=0;i<3;i++) {
      const y=73+i*3+9*lift;
      line(163+8*i,y,163+8*i,y+15-i*2,'#9b95fa',3);
    }
  } else {
    const cx=special?154:165;
    closeUp(p,s.player.name,cx,225-(special?90:103)*lift+5*wave(t*3),kind,t);
    for(let i=0;i<34;i++){
      const x=(i*173+20*wave(t+i*.3))%350,y=44+(i*41+175*t)%160;
      if(Math.abs(x-cx)>46) r(x,y,3+i%3,6-i%4,[ice,sun,'#ff6e96',paper][i%4]);
    }
    if(special) {
      const y=56+24*pop((t-.16)*4)+2*wave(t*3);
      box(cx-27,y+10,54,9,shade);box(cx-25,y+9,50,8,sun);
      r(cx-23,y+12,46,2,'#ee7932');r(cx-2,y+11,5,4,red);
      for(const i of [-1,0,1]) {
        const x=cx+i*19-2;
        line(x,y+3,x,y+8,sun,6);star(p,x+2,y,2,paper);
      }
    }
    for(let i=0;i<4;i++) star(p,[37,90,261,310][i],126+31*wave(.35*i+t*.7),i%2+1,paper);
    if(special) medal(p,253,123+6*wave(t*3),1.85);
  }
}

function paw(p,x,y,k=1) {
  const {box,r}=p;
  at(p,x,y,k,()=>{
    box(-18,-110,36,110,ink,4);box(-16,-109,32,108,'#ffb849',4);
    for(let i=0;i<5;i++) r(i%2?-16:0,-24-13*i,16,6,'#dd612a');
    box(-26,-13,52,24,ink,7);box(-24,-11,48,20,paper,6);
    for(const i of [-9,7]) r(i,1,2,9,'#b17161');
  });
}

function hit(p,x,y,t){
  const k=pop((t-.28)*3);
  if(!k || k===1) return;
  for(let i=0;i<13;i++){
    const a=2*Math.PI*i/13;
    const dx=Math.cos(a),dy=Math.sin(a)*.59;
    const d=42+k*97;
    p.line(x+d*dx,y+d*dy,x+(d-26)*dx,y+(d-26)*dy,i%3?paper:sun,3);
  }
}
function paperwork(p,s,kind,t){
  const {r,line,box,slope,oval,type}=p;
  const stamp=kind==='stamp';
  const d=ramp(t/.3)**3,e=pop((t-.39)*3);
  const x=stamp?189:130,y=119-(1-d)*82-e*90;
  if(stamp) {
    box(80,96,183,120,ink,5);box(83,99,177,114,paper,5);
    type(98,111,'CV',shade,3);
    for(let i=0;i<8;i++) r(98,134+i*6,48-(i%3)*6,3,'#ba8264');
    if(d===1){
      oval(x,142,24,20,'#b13548');oval(x,142,20,16,paper);
      for(const i of [-12,-4,4,12]) oval(x+i,133+Math.abs(i)*.45,3,4,red);
      oval(x,147,10,6,red);
    }
    box(x-41,y-1,82,26,ink,5);r(x-38,y+3,76,15,'#cb3f42');
    r(x-37,y+4,74,4,'#ffbb63');r(x-26,y+4,10,4,paper);
    r(x-16,y-14,32,15,shade);
    paw(p,x,y-14,1.3);
    if(e>0) ginger(p,289,213-74*e,kind,t);
  } else {
    const press=19*d*(1-e),key=118+press;
    box(5,152,352,46,ink,5);r(0,157,360,19,'#664278');
    for(let i=0;i<8;i++){
      const left=i*48-10;
      box(left,129,44,37,ink,4);box(left+3,131,38,27,'#8796cb',3);
      box(left+3,131,38,17,'#dbe3ff',3);r(left+12,137,19,4,'#596592');
    }
    box(x-61,key-4,122,54,ink,7);box(x-58,key-1,116,44,'#be3343',5);
    box(x-57,key,114,30,red,4);r(x-48,key,95,3,'#ffb459');
    type(x-30,key+9,'ENTER',paper,3);
    paw(p,x,y+press-10,1.4);
    // The manuscript gets airborne only once the server accepted the upload.
    if(d===1){
      const u=pop((t-.3)*2),fx=166+107*u,fy=161-71*u;
      for(let j=0;j<3;j++) line(fx-100+j*20,fy+12+j*10,fx-34,fy+3+j*9,sun,3);
      box(fx-32,fy-20,64,43,ink,4);r(fx-29,fy-17,58,37,paper);
      line(fx-29,fy-17,fx,fy+5,'#c47651',3);line(fx+28,fy-17,fx,fy+5,'#c47651',3);
      star(p,fx+30,fy-17,2,paper);
    }
  }
  hit(p,x,142,t);
}
function wallet(p,s,kind,t){
  const {r,box,line,oval}=p;
  const spend=kind==='fees',u=spend?t:1-t;
  const y=125+19*wave(t*2);
  closeUp(p,s.player.name,96,y,spend?'fees':'accept',t);
  const x=214,yw=127+Math.abs(wave(u*2))*8;
  box(x-56,yw-24,112,71,ink,7);box(x-53,yw-21,106,65,'#8e4642',6);
  box(x-49,yw-17,98,12,shade,5);
  for(let i=0;i<3;i++){
    const v=ramp((u-.1*i)*1.5);
    const fx=x+(22+i*23)*v,fy=yw-82*v+23*v*v;
    box(fx-36,fy-15,72,37,ink);r(fx-34,fy-13,68,33,'#70b37b');
    box(fx-30,fy-9,60,24,'#c3ef9f',5);oval(fx,fy+3,9,10,'#4e9065');
    line(fx-2,fy,fx+1,fy-3,paper,2);r(fx+1,fy-3,2,11,paper);r(fx-3,fy+8,10,2,paper);
    if(spend) for(const side of [-1,1]) {
      const wy=7*wave(4*t+i*.25);
      for(let j=0;j<3;j++) line(fx+side*29,fy+8,fx+side*(52-5*j),fy+wy-7+j*7,paper,6);
    }
  }
  box(x-56,yw,112,52,ink,7);box(x-53,yw+3,106,45,'#cb6840',6);
  for(let j=0;j<11;j++) r(x-47+j*9,yw+8,5,2,'#ffbb6e');
  box(x+19,yw+14,39,22,ink);box(x+21,yw+16,35,18,'#8e4746');oval(x+31,yw+24,6,6,sun);
  if(!spend) for(let j=0;j<4;j++) medal(p,161+j*41,86+26*wave(t+j*.3),1.2);
}

function snack(p,s,kind,t){
  const {r,box,oval,line,slope}=p;
  const drink=kind==='coffee',x=220,y=153+3*wave(t*3);
  const pull=pop((t-.14)*2);
  const mouth=90+47*pull;
  closeUp(p,s.player.name,mouth-10,107+3*wave(4*t),kind,t);
  if(drink) {
    const fx=224-35*pull;
    box(fx+29,y-24,32,40,ink,6);box(fx+31,y-21,27,34,paper,4);box(fx+34,y-15,18,22,shade);
    box(fx-42,y-34,84,66,ink,7);box(fx-39,y-31,78,59,paper,5);
    r(fx-33,y-29,9,53,'#bfdbeb');oval(fx,y-32,41,9,ink);
    oval(fx,y-33,38,8,paper);oval(fx,y-32,34,6,'#6d3533');r(fx-20,y-35,14,2,'#ffc586');
    star(p,fx,y,3,'#25898a');
  } else {
    const dx=18*(1-pull);
    // Pull uneven strands up and out of the bowl.
    for(let j=0;j<6;j++){
      const start=mouth+4+dx+j*1.6;
      for(let a=0;a<75;a++){
        const l=a/75,sy=135-35*Math.sin(l*Math.PI)+l*18;
        r(start+74*l,sy+4*wave(l*1.5+3*t)+j*2,3,3,j%2?'#ffba3f':paper);
      }
    }
    for(let j=0;j<2;j++) {
      line(mouth+25,115+j*8,305-j*12,56+j*16,shade,7);
      line(mouth+25,115+j*8,305-j*12,56+j*16,'#ffae4c',3);
    }
    slope(x,y,65,123,45,ink);slope(x,y+3,60,113,38,'#f9eecc');
    slope(x,y+12,80,103,7,'#c62d47');
    oval(x,y,63,12,ink);oval(x,y-2,60,10,paper);oval(x,y-2,56,8,'#ce5b28');
    for(let i=0;i<9;i++) r(x-35+i*8,y-i%3*3,6,4,i%2?sun:'#55ad51');
    const ey=y-10-28*Math.sin(t*Math.PI);
    oval(x+25,ey,19,14,shade);oval(x+25,ey,17,13,paper);
    oval(x+25,ey,9,8,'#ff9927');r(x+20,ey-5,6,3,'#fffbab');
    star(p,x+44,ey-10,1,paper);
  }
  for(let i=0;i<3;i++) for(let j=0;j<6;j++){
    const rel=(j*6+t*39)%36;
    r(216+i*13+3*wave(rel/36),112-rel,5,6,'#fffada8a');
  }
}

function snooze(p,s,kind,t){
  const {oval,r,line,box,type}=p;
  const quiet=t>.35,x=226+(quiet?0:4*wave(t*10)),y=126+10*pop((t-.35)*4);
  box(34,136,166,61,ink,10);box(37,139,160,55,'#847ab4',9);
  closeUp(p,s.player.name,113,133+3*wave(t),kind,t);
  oval(105,184,96,23,'#aea8e1');
  for(const a of [-1,1]) {
    oval(x+a*25,y-31,18,14,ink);oval(x+a*25,y-31,16,12,red);
    r(x+a*25-7,y-40,12,3,paper);
    line(x+a*22,y+26,x+a*30,y+47,ink,5);
    if(!quiet) for(let j=0;j<2;j++) {
      const fx=x+a*(48+j*8);
      line(fx,y-41,fx+a*6,y-24,sun,2);
    }
  }
  oval(x,y,41,41,ink);oval(x,y,38,38,red);oval(x,y,33,33,shade);
  oval(x,y,30,30,paper);
  for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12;
    r(x+Math.sin(a)*26-1,y+Math.cos(a)*26-1,3,3,ink);
  }
  line(x,y,x-13,y+8,ink,4);line(x,y,x,y-21,ink,3);oval(x,y,4,4,red);
  paw(p,x,84-60*(1-pop((t-.06)*4)),.87);
  hit(p,x,86,t);
  if(quiet) for(let j=0;j<2;j++) type(145+j*15,98-14*j+6*wave(t),'Z',paper,2+j);
}
function server(p,s,kind,t){
  const {box,r,oval,line}=p;
  for(let i=0;i<4;i++){
    const y=76+i*27-25*(1-pop(5*t-i*.35));
    box(78,y,182,29,ink,4);box(80,y+2,178,25,'#4e5296',4);
    r(84,y+3,166,3,'#7f8dd6');r(88,y+8,104,14,shade);
    for(let j=0;j<12;j++) r(92+j*8,y+10,5,10,j<(48*t-12*i)?ice:'#645b92');
    for(let j=0;j<2;j++) {
      const x=213+j*26,a=(t*4)*Math.PI;
      oval(x,y+15,11,11,ink);
      for(let k=0;k<4;k++){
        const b=a+k*Math.PI*.5;
        line(x-1,y+14,x-1+7*Math.cos(b),y+14+7*Math.sin(b),ice,3);
      }
    }
  }
  ginger(p,287,194-66*pop(t*3),kind,t);
  if(t>.4) star(p,265,90,2,sun);
}

// Bagging the last apple. The cat appears in the second bag, just in
// time for the very long receipt to start printing.
function checkout(p,s,kind,t) {
  const {oval,r,line,box,type}=p;
  const shop=neighborhoodStore(s);
  const x=150-66*pop(t*3),y=126+3*wave(t*2);
  closeUp(p,s.player.name,x,y,'bowl',t);
  const left=225+94*(1-pop(t*3));
  ginger(p,left+50,188-79*pop((t-.28)*4),kind,t);
  for(let i=0;i<5;i++) {
    const u=pop((t-.065*i)*3);
    const cx=left-64+i*16+126*(1-u),cy=115+7*(i%2)+41*(1-u)-30*Math.sin(u*Math.PI);
    oval(cx,cy,14,13,ink);
    oval(cx,cy,12,11,[red,sun,'#8bd158'][i%3]);
    line(cx-4,cy-5,cx-7,cy-2,paper,3);
    line(cx,cy-9,cx+3,cy-17,shade,2);oval(cx-3,cy-14,4,2,'#44a57a');
  }
  for(const a of [-37,48]) {
    const bx=left+a;
    if(a<0 && shop?.id==='trader' && hasMiniTote(s)) {
      miniTote(p,bx-2,193,1.52);
      continue;
    }
    box(bx-39,126,78,67,ink,3);r(bx-36,128,72,61,'#d58a48');r(bx-34,129,60,55,'#ffc876');
    r(bx-37,128,74,7,paper);r(bx-36,135,72,3,'#ac5934');
    if(a<0) {
      r(bx-27,141,48,26,shop?.ink||'#457074');
      type(bx-14,146,shop?.sign||'OK',paper,3);
    }
  }
  const tape=pop((t-.36)*3);
  if(tape>0) {
    const top=172-80*tape;
    r(306,top,29,100,paper);
    for(let i=0;i<11;i++)r(310,top+6+6*i,19-i%3*3,2,i===9?red:shade);
    star(p,136,90+15*wave(t*2),2,sun);
    star(p,301,88+5*wave(t*3),1,paper);
  }
}

const scenes={accept:reaction,prize:reaction,reject:reaction,submit:paperwork,stamp:paperwork,
  talk:spotlight,nervous:spotlight,doze:spotlight,
  pay:wallet,fees:wallet,groceries:checkout,bowl:snack,coffee:snack,nap:snooze,compute:server};

// Inclined comic panel. Outside the ribbon the live movie keeps playing.
// A short horizontal wipe avoids a frame of white or page-wide shaking.
export function cutIn(p,s,kind,t){
  if(!(t>0 && t<1) || !scenes[kind]) return;
  const {ctx,r,line,light,grad}=p;
  const [a,b,c,accent]=palette[kind];
  const left=370*(1-pop((1-t)*5)),right=370*pop(t*5);
  const tilt=kind==='reject'?1:-1;
  const y=x=>125+tilt*(x-180)*.075;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left,y(left)-61);ctx.lineTo(right,y(right)-61);
  ctx.lineTo(right,y(right)+61);ctx.lineTo(left,y(left)+61);ctx.closePath();
  ctx.clip();
  r(0,0,360,240,grad(63,132,[a,b,c]));
  light(175,133,117,accent+'82');
  if(kind!=='reject') for(let i=0;i<31;i++){
    const x=(i*67-300*t+390)%430-50;
    const h=65+i*17%126;
    r(x,h,18+i*11%64,1+i%3,i%3?'#fffad94a':'#2e163c40');
  }
  scenes[kind](p,s,kind,t);
  for(const edge of [-1,1]) {
    const top=edge<0?-61:54;
    line(0,y(0)+top,360,y(360)+top,ink,8);
    line(0,y(0)+top+3,360,y(360)+top+3,accent,2);
  }
  ctx.restore();
}
