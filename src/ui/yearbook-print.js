// The remaining plates are diagrams. A letter, a verdict or a mark on the
// clock always represents something that happened in this particular file.
import { verdicts } from '../data/story.js';

const cream='#ffefbf', butter='#ffcc59', raspberry='#ed5063', plum='#54274c', ink='#20173f';
const blue='#463b89',night='#292258',mint='#84eec9',lime='#d0f96c',rose='#ff8174',sage='#116358';
const tau=2*Math.PI;
function star({r},x,y,c,size=1) {
  r(x-size,y-4*size,2*size,8*size,c);
  r(x-4*size,y-size,8*size,2*size,c);
  r(x-2*size,y-2*size,4*size,4*size,c);
}
function scatter(p,t,color) {
  for(let i=0;i<34;i++) {
    const x=14+p.n(330),y=13+p.n(154);
    if(i%6===0) star(p,x,y,color,Math.cos(i+t*2)>.5?1.5:1);
    else p.r(x,y,2,2,color);
  }
}
function envelope({box,r,line},x,y,c) {
  box(x-17,y-11,36,25,ink);
  r(x-14,y-8,30,18,c);
  line(x-14,y+8,x-3,y,plum,2);
  line(x+14,y+8,x+4,y,plum,2);
  line(x-14,y-8,x,y+2,plum,2);
  line(x+14,y-8,x,y+2,plum,2);
  box(x-2,y,6,6,raspberry,1);
}
function post(p,t,count) {
  const {oval,r,box,line}=p;
  scatter(p,t,'#ffd3a1');
  oval(180,88,72,72,butter);
  for(let j=0;j<4;j++) {
    const x=180,y=68+j*7;
    r(x-77-j,y,154+j*2,2,'#ffb060');
  }
  oval(180,157,63,6,'#ac2e52');
  r(170,108,22,47,ink);
  r(174,108,10,47,plum);
  r(176,117,3,36,'#a34160');
  box(159,151,44,7,ink);
  oval(177,77,32,31,ink);
  box(145,76,71,44,ink);
  box(179,46,22,71,ink);
  oval(200,77,32,31,ink);
  box(183,76,49,44,ink);
  oval(200,77,28,27,blue);
  r(180,50,21,66,blue);
  r(200,75,28,41,blue);
  r(205,80,23,36,night);
  r(221,69,4,43,'#7864b8');
  oval(176,77,28,27,plum);
  r(149,77,55,39,plum);
  oval(176,77,25,24,ink);
  r(152,77,49,39,ink);
  r(154,75,4,34,'#784361');
  line(158,69,166,60,'#ffb45c',2);
  const x=213,y=80;
  const tip=Math.sin(t+1)*.31;
  line(x,y,x+Math.sin(tip)*34,y-35,raspberry,4);
  const top=x+Math.sin(tip)*34;
  box(top-1,y-38,21,13,ink);
  r(top+1,y-36,17,9,rose);
  oval(215,82,5,5,ink); oval(215,82,3,3,butter);
  // One envelope per application. Later cycles use the second color.
  const inside=Math.max(0,count-6);
  for(let i=0;i<inside;i++) envelope(p,175+((i%3)-1)*3,96-i*4,cream);
  for(let i=0;i<Math.min(6,count);i++) {
    const a=Math.PI+Math.sin(t)*.16+(i%3-1)*.82+(i>2?Math.PI:0);
    const dx=Math.cos(a)*121,dy=Math.sin(a)*58;
    const sway=Math.cos(t+i*4)*4;
    envelope(p,180+dx+sway,91+dy+Math.sin(t*2+i)*6,i%2?mint:cream);
  }
}
function output(p,t,files) {
  const {r,line,box,oval}=p;
  scatter(p,t,'#57776c');
  oval(181,83,74,73,'#ffd980');
  for(let i=0;i<3;i++) {
    const x=140+i*4,y=21+i*4+Math.sin(t*2)*4;
    box(x-3,y-3,81,69,ink);
    r(x,y,75,66,cream);
    for(let k=0;k<4;k++) r(x+8,y+7+k*6,k===0?37:57,2,k===0?raspberry:blue);
  }
  oval(180,127,99,10,'#4ab79c');
  box(105,59,150,62,ink,7);
  box(109,63,142,54,night,5);
  r(114,65,132,9,'#817ac0');r(114,74,132,4,blue);
  box(114,81,132,25,blue);
  box(125,94,111,12,ink);
  for(let i=0;i<3;i++) r(223+i*6,84,4,4,Math.sin(t*6+i*1.6)>.2?mint:ink);
  for(let j=0;j<4;j++) r(118,84+j*4,3,2,night);
  for(let j=0;j<21;j++) r(140-j,98+j,80+2*j,1,j===20?ink:cream);
  const values=files.filter(f=>verdicts.has(f.outcome));
  const n=values.length;
  // A manuscript can be turned down and submitted again. Never collapse
  // those two envelopes onto one checkmark.
  const size=Math.min(30,Math.floor(310/Math.max(1,n)));
  for(let i=0;i<n;i++) {
    const x=180+(i-n/2)*size,y=136+Math.sin(t*2+i*.73)*3;
    const yes=!values[i].outcome.endsWith('Reject');
    const w=size-3,h=Math.round(w*1.18),mark=yes?mint:rose;
    box(x,y,w,h,ink);
    if(w>12) {
      r(x+3,y+3,w-6,h-6,yes?sage:plum);
      const l=x+Math.floor(w*.23),a=y+h*.33,b=y+h*.65;
      if(yes) {
        line(l,a+4,l+w*.18,b,mark,3);line(l+w*.18,b,x+w*.73,a-1,mark,3);
      } else {
        line(l,a,x+w*.68,b,mark,3);line(x+w*.68,a,l,b,mark,3);
      }
    } else r(x+1,y+1,w-2,h-2,mark);
  }
  for(const d of [-1,1]) {
    const x=181+99*d,y=72+Math.sin(t*2+d)*4;
    for(let j=0;j<6;j++) r(x+j*d,y+j*4,d*(12+j*4),3,ink);
    for(let j=0;j<6;j++) r(x+(j-2)*d,y+j*4-2,d*(12+j*4),2,cream);
  }
}
function calendar(p,t,k) {
  const {r,line,oval,box}=p;
  scatter(p,t,'#ba9fe1');
  oval(181,93,76,76,ink);oval(181,89,76,76,rose);oval(181,89,69,69,cream);
  oval(181,89,63,63,night);oval(181,89,45,45,ink);
  for(let i=0;i<60;i++) {
    const a=tau*i/60;
    const hand=(n,l,c)=>line(181+Math.cos(a)*n,89+Math.sin(a)*n,181+Math.cos(a)*(n+l),89+Math.sin(a)*(n+l),c,2);
    hand(59,i%5?2:-5,i%5?'#7766ab':butter);
  }
  const total=k.meetings+k.cancelled;
  for(let i=0;i<Math.min(360,total);i++) {
    const a=tau*(i/Math.max(1,total)-.25),d=71;
    r(180+Math.cos(a)*d,88+Math.sin(a)*d,3,3,i<k.meetings?night:cream);
  }
  line(179,87,179+Math.sin(t)*44,87-Math.cos(t)*44,butter,4);
  line(178,86,178-24,86-11,cream,6);
  line(180,88,180+Math.sin(t*4)*48,88-Math.cos(t*4)*48,raspberry,2);
  oval(181,89,6,6,rose);oval(181,89,2,2,ink);
  for(const d of [-1,1]) {
    const x=181+104*d,y=77+d*Math.sin(2*t)*9;
    box(x-24,y-23,48,50,ink,4);box(x-21,y-20,42,44,cream);
    r(x-21,y-20,42,10,raspberry);
    for(let j=0;j<3;j++) r(x-14+j*12,y-26,4,9,ink);
    for(let j=0;j<3;j++) for(let i=0;i<4;i++)r(x-16+j*11,y-6+i*6,9,4,'#e3b585');
    if(d===-1) {
      line(x-13,y-8,x+9,y+13,raspberry,4);line(x-13,y+13,x+9,y-8,raspberry,4);
    } else {
      line(x-14,y+1,x-5,y+10,sage,4);line(x-5,y+10,x+12,y-7,sage,4);
    }
    for(let i=0;i<3;i++) r(x+d*(28+i*6),y-6+i*6,12*d,3,butter);
  }
}
function sealed(p,t) {
  const {oval,r,line,box}=p;
  scatter(p,t,'#c7abff');
  oval(180,90,78,78,'#8353b3');
  const y=76+Math.round(3*Math.cos(t));
  oval(180,158,78,7,'#2c174f');
  for(let i=0;i<53;i++) {
    const w=2*i;
    r(180-w,y-54+i,w*2,2,ink);
    if(i>2) r(180-w+5,y-52+i,w*2-10,2,plum);
  }
  for(let j=2;j>=0;j--) {
    const l=110+j*7,h=y-47-j*6;
    box(l-2,h-2,145,86,ink);
    box(l,h,141,82,[cream,butter,rose][j]);
    for(let i=0;i<5;i++) r(l+14,h+14+8*i,[56,100,84,108,71][i],3,i===0?raspberry:plum);
  }
  box(76,y-3,208,79,ink);
  r(79,y,202,73,plum);
  for(let i=0;i<72;i++) {
    const w=Math.min(101,2+Math.floor(i*1.72));
    r(79,y+i,w,1,i%12===0?'#f57274':raspberry);
    r(281-w,y+i,w,1,i%12===0?'#ff8b67':rose);
    const b=Math.min(100,(i-17)*2);
    if(b>0) r(180-b,y+i,b*2,1,'#ffb070');
  }
  const z=y+28;
  oval(180,z,23,23,plum);oval(180,z,20,20,raspberry);oval(180,z,16,16,butter);
  star(p,180,z,plum,3);
  for(const d of [-1,1]) {
    const h=y+Math.sin(d+t*2)*4;
    line(180+d*119,h,180+d*133,h-12,butter,3);
    line(180+d*121,h+12,180+d*146,h+8,cream,3);
    line(180+d*118,h+25,180+d*133,h+29,rose,3);
  }
}
function asterisk(p,t) {
  const {line,oval}=p;
  scatter(p,t,cream);
  for(let i=0;i<3;i++) {
    const a=t+i*tau/3;
    const x=180+Math.cos(a)*116,y=85+Math.sin(a)*53;
    if(i===2)envelope(p,x,y,cream);
    else star(p,x,y,i?lime:rose,3);
  }
  for(const [off,c] of [[6,ink],[0,butter]]) {
    for(let i=0;i<6;i++) {
      const a=i*tau/6+Math.sin(t)*.12;
      line(170+off,81+off,170+Math.cos(a)*54+off,81+Math.sin(a)*54+off,c,20);
    }
    oval(180+off,91+off,18,18,c);
  }
  p.r(163,85,5,7,ink);p.r(192,85,5,7,ink);
  p.r(175,96,10,3,ink);
}
export function printArt(p,kind,frame,k) {
  const t=tau*(frame%80)/80;
  if(kind==='mail') post(p,t,k.schools);
  if(kind==='work') output(p,t,k.files);
  if(kind==='time') calendar(p,t,k);
  if(kind==='reply') asterisk(p,t);
  if(kind==='market') sealed(p,t);
}
