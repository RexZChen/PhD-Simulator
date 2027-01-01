// Shots use seconds on the movie clock. Every pose can be redrawn after
// pausing, seeking or resizing without advancing the student's story.
import { vista,falling } from './town-art.js';
import { appearance } from './avatars.js';
import { facultySearch } from '../data/placements.js';

const ink='#101327',plum='#352440',cream='#ffefc8',gold='#ffc763',mint='#84e7ce',red='#f37767';
const {sin,cos,round,floor,abs,max,min}=Math;
const mix=(a,b,f)=>round(a+(b-a)*f);
const clamp=v=>max(0,min(1,v));
function ease(t,a,b) {
  const x=clamp((t-a)/(b-a));
  return x*x*(3-2*x);
}
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const nod=(t,a,b)=>sin(Math.PI*clamp((t-a)/(b-a)));

function clockTower(p,o,x,y,w,h,tower) {
  const {r,line,light,oval,slope,grad}=p;
  const {t,night,variant,season}=o;
  const winter=season==='winter',fall=season==='fall',rain=!winter && variant%3===2;
  const sky=night?['#101938','#344983','#c1768c']:rain?['#40536c','#8ca5b5','#dce0cf']:
    fall?['#797db0','#f5a483','#ffe09c']:['#568fbd','#a4dae1','#fff0bf'];
  const far=night?'#343864':'#79849d',wall=night?'#23284b':'#826277';
  const base=y+round(h*.77),cx=x+round(w*(variant%2 ? .28 : .72));
  r(x,y,w,h,grad(y,h,sky));
  for(let i=0;i<38;i++) {
    const a=x+(31*i+variant)%w,b=y+(17*i)%round(h*.42);
    if(night) r(a,b,1,1,sin(t*1.7+i)>0?'#fffad3':'#abbdee8f');
    else if(i%4===0) r(x+((a+w+floor(t*2))%(w+37))-32,b,17+i,2,'#fffada77');
  }
  if(!rain && tower) {
    const a=x+round(w*(variant%2 ? .68 : .34)),b=y+round(h*.3);
    light(a,b,41,'#ffe7a283');oval(a,b,9,9,'#fff2bb');
    if(night) {oval(a-3,b,2,2,'#efca98');r(a+3,b-4,2,3,'#f1ce99');}
  }
  for(let i=0;i<w;i+=14) {
    const top=base-8-(i*13+variant)%19;
    r(x+i,top,15,h,far);r(x+i+4,top-4,5,4,far);
    for(let j=2;j<14;j+=4) r(x+i+j,top+3,2,4,night && (i+j)%3?gold:'#b4b1b2');
  }
  if(tower) {
    r(cx-11,base-29,23,h,wall);r(cx+6,base-26,5,h,'#33274760');
    r(cx,base-59,1,20,ink);slope(cx,base-54,29,2,26,ink);slope(cx-1,base-51,21,2,21,far);
    r(cx-14,base-29,29,3,ink);
    oval(cx,base-16,9,9,ink);oval(cx,base-16,7,7,cream);
    line(cx,base-16,cx+3,base-18,plum);line(cx,base-16,cx+round(5*sin(t*.4)),base-16-round(5*cos(t*.4)),plum);
  }
  const canopy=night?'#212747':fall?'#ae5346':winter?'#bdcedb':'#397778';
  for(let i=-5;i<w+16;i+=15) {
    const b=base+5+(i*7)%9;
    oval(x+i,b,14,12,canopy);r(x+i-5,b-10,15,2,winter?'#f5f8ef':'#ffc37f54');
  }
  r(x,base+11,w,h,wall);
  for(let i=0;i<20;i++) {
    const u=x+(29*i+floor(t*3)+round(3*sin(t+i))+w)%w;
    const v=y+(19*i+floor(t*(rain?50:9+i%7)))%h;
    if(rain) line(u,v,u-2,v+5,'#c8dcf57a');
    else if(winter || fall || season==='spring') r(u,v,2,fall?3:2,winter?'#fffdf3':fall?gold:'#ffd0c7ca');
  }
}

// Clip the view before drawing mullions, instruments and the student.
function windowView(p,o,x,y,w,h,tower=true) {
  const {ctx,r}=p;
  r(x-6,y-6,w+12,h+15,ink);r(x-4,y-4,w+8,h+9,'#895355');
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(o.weather) {
    ctx.translate(x,y);
    vista(p,o.weather,o.t,w,h);
    falling(p,o.weather,o.t,w,h);
  } else clockTower(p,o,x,y,w,h,tower);
  ctx.restore();
  r(x,y,w,4,'#13143065');r(x,y,3,h,'#17173463');
  const panes=w>170?3:w>78?2:1;
  for(let i=1;i<panes;i++) {
    const a=x+round(i*w/panes);
    r(a-2,y,5,h,ink);r(a+3,y,1,h,'#d4977c');
  }
  r(x,y+round(h*.23),w,4,ink);r(x-7,y+h+3,w+14,3,'#d38a65');
}

function books(p,x,y,w,count) {
  const {r}=p;
  for(let i=0;i<count;i++) {
    const a=x+(i%2?4:0),b=y-8*(i+1);
    r(a-1,b,w+2,9,ink);r(a,b+1,w,7,['#9e4f50','#467e87','#9a6b93','#ae713c'][i%4]);
    r(a+3,b+2,w-5,4,'#ecc391');r(a+5,b+4,w-8,1,'#c49573');
    if(i%3===0) r(a+w-12,b+3,4,9,red);
  }
}
function shelves(p,x,y,w,rows) {
  const {r}=p;
  r(x,y,w,rows*35+4,ink);
  for(let i=0;i<rows;i++) {
    const b=y+35*(i+1);
    for(let j=4;j<w-8;) {
      const col=(j*31+i*7)%13,h=18+col,bw=4+col%5;
      r(x+j,b-h,bw,h-3,['#96504c','#456675','#a77957','#544970','#9b895d'][col%5]);
      r(x+j,b-h,1,h-3,'#ffe5aca3');r(x+j+1,b-h+3,bw-2,1,'#ffdea491');
      if(col%2) r(x+j+1,b-9,bw-2,3,'#e1ba91');
      j+=bw+1;
    }
    r(x,b-3,w,5,'#75434a');r(x,b-3,w,1,'#b67a5e');
  }
  r(x,y,4,rows*35+5,'#593440');r(x+w-4,y,4,rows*35+5,'#593440');
}
function table(p,y,night=false) {
  const {r,line,grad}=p;
  const edge=night?'#966056':'#d18a61';
  r(0,y-3,360,243-y,ink);
  r(0,y,360,50,grad(y,49,[edge,night?'#643a47':'#ab6350']));
  for(let i=-4;i<5;i++) {
    line(180+i*43,y,180+i*55,y+49,'#44203468');
    line(181+i*43,y,181+i*55,y+49,'#ffc07947');
  }
  for(let i=0;i<42;i++) r(i*53%355,y+5+i*13%42,6+i%23,1,i%3?'#52213c31':'#ffce8b49');
  r(0,y+48,360,3,'#f5aa7375');r(0,y+51,360,4,'#45243c');
  r(0,y+55,360,14,night?'#38213b':'#774046');
}

function cup(p,x,y,t,color=red) {
  const {box,r,line}=p;
  box(x+6,y-16,10,12,ink);box(x+8,y-14,6,8,color);r(x+8,y-12,4,4,plum);
  box(x-10,y-20,21,21,ink);box(x-8,y-18,17,17,color);
  r(x-6,y-16,2,12,'#fff1c775');r(x+5,y-17,4,14,'#4822484f');
  r(x-7,y-18,15,2,cream);r(x-5,y-18,11,1,'#55253b');
  for(let i=0;i<2;i++) for(let j=0;j<4;j++) {
    const b=y-23-j*4,a=x+i*5+round(2*sin(t*4-j));
    line(a,b,x+i*5+round(2*sin(t*4-j-1)),b-4,'#fff6d154');
  }
}
function chair(p,x,y) {
  const {box,r}=p;
  box(x-43,y+5,86,75,ink,8);box(x-40,y+8,80,73,'#514352',7);
  r(x-37,y+12,73,3,'#876270');r(x-39,y+15,5,54,'#9b6a62');
}

// The eye line is the anchor for each shot. The shirt, glasses, six haircuts
// and jewelry come from the same name as the student's ID photo.
function person(p,name,x,y,o,{dir=1,k=2,lean=0,look=0,mood='',talk=false,staff=false}={}) {
  const {ctx,r,box,oval,line}=p;
  const {skin,hair,h,shirt}=appearance(name);
  const cut=(h>>>9)%6,glasses=(h>>>12)%3===0,beard=(h>>>14)%4===0 && cut!==4;
  const {t}=o,tense=!staff && o.stress,sleepy=!staff && o.tired;
  const sway=round(sin(t*(tense?4:2)+x)*1.3);
  const blink=(t+(h%29)*.1)%3.1<.15 || sleepy && (t+.1)%4.4<.73;
  const up=tense?2:0;
  const drop=sleepy?4+round(6*nod(t%4.4,0,.8)):0;
  const cx=round(x+lean+(tense?sin(t*16):0)),cy=round(y+sway+drop);
  ctx.save();ctx.translate(round(x+lean*.55),cy);ctx.scale(dir*k,k);
  box(-16,12,32,28,ink,4);box(-15,13,30,27,shirt,4);
  r(-14,15,3,22,'#ffecb84f');r(10,16,5,24,'#1b153c6c');
  for(let i=0;i<8;i++) r(i-7,13+i,15-2*i,1,cream);
  box(-5,7,10,8,ink);r(-4,8,8,6,skin);r(-4,8,8,4,'#65374e77');
  if(staff) {
    line(-7,13,0,23,ink);line(7,13,0,23,ink);r(-1,16,2,7,'#963e40');
    r(6,23,6,4,cream);r(7,24,4,1,'#68678a');
  } else {
    line(-7,14,-3,19,'#efebd8ad');line(8,14,4,19,'#efebd8ad');
    r(-5,17,1,7,cream);r(5,17,1,9,cream);r(-6,23,2,1,gold);r(5,25,2,1,gold);
  }
  ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.scale(dir*k,k);
  if(cut===1 || cut===2) {
    box(-14,-10,11,26,ink);box(-13,-10,9,25,hair);
    r(-11,-1,7,15,'#2d173c6e');r(-13,-3,1,14,'#ffc47181');
    if(cut===2) {
      oval(-11,-13,7,7,ink);oval(-11,-13,6,6,hair);r(-15,-17,5,1,'#ffcb94ac');
      r(-14,-10,6,1,red);
    }
  }
  box(-11,-14,23,23,ink,4);box(-7,4,17,7,ink);
  box(-10,-13,21,21,skin,4);box(-6,4,15,6,skin);
  r(-9,-7,4,12,'#63234458');r(-6,5,4,3,'#63234458');r(9,-7,1,9,'#ffd9a879');
  if(cut===4) {
    r(-10,-7,3,6,hair);r(-6,-12,7,1,'#ffe5be9e');r(-7,-11,2,2,'#ffebc99c');
  } else {
    box(-12,-16,24,11,ink,3);r(-12,-10,5,11,ink);box(-11,-15,22,9,hair);
    r(-11,-10,6,11,hair);r(-8,-8,5,5,hair);r(0,-9,4,5,hair);r(8,-8,3,3,hair);
    if(cut===3) for(let j=0;j<4;j++) {
      const a=-9+j*6,b=j%3?-14:-11;
      oval(a,b,5,5,ink);oval(a,b,4,4,hair);r(a-2,b-3,3,1,'#ffcf92a6');
    }
    else { r(-7,-15,11,1,'#ffe1a985');r(-9,-14,5,1,'#ffe9b782'); }
    if(cut===5) {r(-1,-9,3,6,hair);r(4,-8,3,4,hair);r(-8,-5,2,9,hair);}
    r(-11,-12,1,9,'#ffd29974');r(9,-13,1,4,'#beeeff99');
  }
  box(-12,-2,6,7,ink,1);box(-11,-1,5,5,skin,1);r(-10,1,2,2,'#97475982');
  if((h>>>16)%5===0) r(-10,4,2,2,gold);
  if(beard) {r(-6,5,3,3,hair);r(-4,7,12,2,hair);r(-2,9,9,1,hair);r(8,4,2,3,hair);}
  const surprise=mood==='gasp',smile=mood==='smile',brow=surprise?-5:-4;
  for(const a of [-1,7]) {
    const glance=look>0?1:0;
    r(a-2,brow,4,1,ink);
    if(tense) r(a===-1?a-2:a+1,brow+1,2,1,ink);
    if(sleepy) r(a-2,2,4,1,'#6f394990');
    r(a-2,3,4,1,'#e56a6159');
    if(glasses) {
      box(a-3,-3,7,6,ink,1);r(a-2,-2,5,4,skin);r(a-2,-2,5,4,'#b5ebf350');
      r(a-2,-2,2,1,'#fffbdd');r(-8,-2,5,1,ink);r(2,-1,3,1,ink);
    }
    if(blink || smile) {r(a-1,0,3,1,ink);if(smile)r(a,-1,1,1,ink);}
    else r(a,-1+glance,2,sleepy?1:surprise?4:2,ink);
  }
  r(4,2,2,1,'#9b4e466c');
  if(surprise || talk && sin(t*18)>0) box(2,5,4,3,'#693044',1);
  else {r(1,5,5,1,'#652e40');if(smile)r(6,4,1,1,'#652e40');}
  if(tense && (t%2.8)<1.9) {
    const b=-7+floor(t%2.8*4);
    r(-9,b,1,3,'#b5f6ff');r(-10,b+2,3,2,'#6abfda');r(-9,b+2,1,1,cream);
  }
  ctx.restore();
  return {x:round(x+lean*.55),y:cy+14*k-up,cx,cy,k,skin,shirt};
}

// The elbow hangs just outside the torso until a hand goes up. Project
// that pose into the intersection of two arm-length discs. This lets a
// forearm point toward the camera without its elbow crossing the chest.
function reach(p,who,side,x,y,tool='') {
  const {r,line,oval,box}=p,{k,skin,shirt}=who;
  const sx=who.x+side*10*k,sy=who.y;
  const length=15*k,limit=min(1,(2*length-2)/max(1,Math.hypot(x-sx,y-sy)));
  x=mix(sx,x,limit);y=mix(sy,y,limit);
  const dx=x-sx,dy=y-sy,mx=sx+dx*.5,my=sy+dy*.5;
  const rise=clamp((8*k-dy)/(11*k));
  const vx=sx+side*k*(5+10*rise)-mx,vy=sy+12*k+rise*(.5*dy-10*k)-my;
  const want=max(1,Math.hypot(vx,vy)),d=abs(dx*vx+dy*vy)/(2*want);
  const h=min(1,(Math.sqrt(max(0,d*d+length*length-(dx*dx+dy*dy)/4))-d)/want);
  const ex=round(mx+vx*h),ey=round(my+vy*h);
  for(const [color,w] of [[ink,k*4+1],[shirt,k*4]]) {
    line(sx-w,sy-w,ex-w,ey-w,color,w*2);
    line(ex-w,ey-w,x-w,y-w,color,w*2-1);
    oval(sx,sy,w,w,color);oval(ex,ey,w,w,color);
  }
  line(sx-3*k,sy-2*k,ex-3*k,ey-2*k,'#ffeab94d',k);
  line(ex-k,ey+2*k,x-k,y+2*k,'#22173857',k);
  r(ex-2*k,ey+k,4*k,k,'#23123266');
  line(mix(ex,x,.7)-k,mix(ey,y,.7)-2*k,x-k,y-k,'#fff2c64d',k);
  if(tool==='pen' || tool==='edit') {
    const color=tool==='edit'?'#d7364d':gold;
    line(x+6,y-16,x-6,y+6,ink,3);
    line(x+7,y-15,x-5,y+4,color,2);
    r(x+6,y-16,3,2,cream);r(x-6,y+7,2,2,tool==='edit'?'#9e2039':ink);
  }
  const w=k*3;
  box(x-w-1,y-w,2*w+2,2*w+2,ink);box(x-w,y-w+1,2*w,2*w,skin,1);
  r(x-w+1,y-w+1,2*w-3,1,'#ffebc993');r(x-w+1,y+w-2,2*w-2,2,'#8233435e');
  if(tool==='raise') {
    for(let i=0;i<3;i++) {
      r(x-5+i*4,y-13-(i%2),4,10,ink);r(x-4+i*4,y-12-(i%2),2,9,skin);
    }
    r(x-9,y-7,5,8,ink);r(x-8,y-6,5,7,skin);
  } else if(tool==='point') {
    r(x-w,y-w-4,2*w,6,ink);r(x-w+1,y-w-3,2*w-2,7,skin);
  } else {
    r(x+side*(w-1)-2,y-2,4,k+1,skin);
    r(x-w+1,y+1,w,1,'#76365761');
  }
}
function remark(p,x,y,text,c=gold) {
  const {r,type,box}=p,w=8*text.length+10;
  box(x,y,w,20,ink);box(x+1,y+1,w-2,18,c);
  r(x+5,y+19,6,2,ink);r(x+6,y+18,4,3,c);r(x+6,y+21,2,2,c);
  type(x+5,y+5,text,ink,2);
}

function page(p,x,y,w,h,progress) {
  const {r}=p;
  r(x+1,y+3,w,h,'#441d389c');r(x,y,w,h,cream);r(x+6,y,1,h,'#de9773');
  for(let i=0;i<floor((h-4)/4);i++) {
    r(x+2,y+4+i*4,w-4,1,'#bea6a270');
    const inked=clamp(progress*7-i);
    if(inked) r(x+9,y+3+i*4,floor((w-13-i*7%12)*inked),1,'#514465');
  }
}
// Short chalk headings for the actual sections in the student's calendar.
const syllabus={
  ml:['ML','LOSS'],nlp:['NLP','A B C'],systems:['SYS','A + B'],theory:['ALGO','N + 1'],
  hci:['HCI','N : 5'],robotics:['ROBOT','X + Y'],proof:['PROOF','N + 1'],machine:['LAB','RUN 1'],
  critique:['PAPER','R1 R2'],springLab:['DEMO','RUN 2'],methods:['DESIGN','A : B'],
  secondFall:['STATS','N : 3'],writing:['DRAFT','V + 1'],oral:['ORAL','Q + A'],section:['DRILL','2 + 2'],
  teach:['TA','Q + A'],
};
// During office hours the student is the one answering. Lean over the
// exercise, underline the error and let the visitor finish the last line.
function officeHours(p,s,o) {
  const {t,night,progress}=o;
  const beat=t%5.5;
  const answer=hold(beat,.82,1.66,3.2,3.88),gotIt=hold(beat,3.15,3.81,4.7,5.21);
  chair(p,94,110);chair(p,220,107);
  const guest=person(p,'Office hours '+o.variant%7,94,114-7*gotIt,{...o,stress:false,tired:false},
    {talk:beat<1,lean:6-2*answer,look:answer>.55?1:0,mood:gotIt>.55?'smile':''});
  const who=person(p,s.player.name,218,101+10*answer,o,
    {dir:-1,lean:-12*answer,look:answer>.46?1:0,talk:answer>.4,mood:gotIt>.6?'smile':''});
  table(p,161,night);
  books(p,38,190,43,2);cup(p,296,189,t,'#c29965');
  page(p,110,166,86,39,.32+progress*.68);
  p.type(145,170,'HW '+(o.variant%8+1),plum);
  const mark=ease(beat,1.65,2.9);
  if(mark>0) p.line(151,180,151+round(22*mark),180,red,2);
  reach(p,who,1,239,168);
  reach(p,who,-1,mix(193,157+22*mark,answer),mix(164,173+sin(beat*13),answer),'edit');
  reach(p,guest,-1,94,166);
  reach(p,guest,1,129+round(gotIt*(6+4*sin(t*12))),173+round(6*gotIt),'pen');
  if(beat<1.6) remark(p,130,79,'?',cream);
  if(gotIt>.45) remark(p,130,79,'!',mint);
}
function lecture(p,s,o) {
  const {r,box,type,grad,line,light,oval}=p;
  const {t,night,variant,progress,tired,stress}=o;
  const beat=t%6,hand=hold(beat,1.8,2.38,3.54,4.14);
  const attention=hold(beat,1.27,1.8,3.95,4.58);
  r(0,0,360,240,grad(0,165,night?['#2d2943','#504051']:['#e1ac79','#ae6b52']));
  windowView(p,o,-19,7,93,119);
  r(0,129,360,55,'#663b43');r(0,133,360,2,'#d88759');
  for(let i=0;i<21;i++) r(i*18,136,2,43,'#3b253d');
  box(83,22,242,106,ink);r(86,25,236,99,'#cd8554');r(89,28,230,92,plum);
  r(91,30,226,88,grad(30,88,['#194052','#286459','#183442']));
  for(let j=0;j<68;j++) r(92+j*29%196,32+j*31%83,10+j%20,1,'#e3fadb13');
  r(82,121,244,6,ink);r(84,122,240,2,'#e7a25b');
  r(186,119,9,2,cream);r(275,114,19,6,'#a7664e');
  const teaching=o.id==='teach' || o.source==='focus' && o.focus==='teach';
  const [title,note]=teaching?syllabus.teach:Object.hasOwn(syllabus,o.id)?syllabus[o.id]:
    ['CS '+(501+variant%7),['A + B','N : 1','X + Y'][variant%3]];
  type(102,40,title,cream,2);
  line(103,55,156,54,gold);
  type(103,64,note,mint,2);
  const plot=['ml','methods','secondFall'].includes(o.id);
  const branches=['proof','nlp','theory'].includes(o.id);
  const nodes=plot?[[178,83],[193,74],[209,53+variant%12],[225,45]]:
    branches?[[201,44],[181,63],[222,63],[172,84],[190,84]]:
    variant%2?[[181,73],[209,47],[227,69],[201,88]]:[[178,51],[181,78],[201,61],[222,47],[221,81]];
  if(plot) {line(171,43,171,91,cream);line(171,91,229,91,cream);}
  for(let i=0;i<nodes.length-1;i++) {
    line(...nodes[branches?floor(i/2):i],...nodes[i+1],'#b0e2d4');
    if(i>0 && !plot && !branches) line(...nodes[0],...nodes[i+1],'#77c3b9');
  }
  for(const [x,y] of nodes) {oval(x,y,5,5,cream);oval(x,y,3,3,'#31605b');}
  const index=(variant+floor(t/2))%nodes.length,target=nodes[index],next=nodes[(index+1)%nodes.length];
  const shift=ease(t%2,1.58,2);
  if(beat>3.1) oval(...target,3,3,gold);
  for(let i=0;i<6;i++) r(267,46+i*9,25+i*7%19,2,i===variant%6?gold:'#a9d5bd');
  for(const x of [133,270]) {
    r(x,0,2,13,plum);box(x-37,10,75,8,ink);r(x-34,14,69,3,cream);
    light(x,20,64,night?'#ffd18d55':'#fff6b934');
  }
  if(teaching) return officeHours(p,s,o);
  const teacher=person(p,s.committee?.[0]||'faculty',251,89,o,
    {k:1,dir:-1,staff:true,talk:hand<.6,lean:round(3*sin(t*2))});
  const tx=224+round(5*sin(t*2.7)),ty=mix(85+5*cos(t*4),100,hand);
  line(tx,ty,mix(target[0],next[0],shift),mix(mix(target[1],next[1],shift),110,hand),'#ffd98f',2);
  reach(p,teacher,-1,tx,ty);reach(p,teacher,1,266,119);
  r(205,120,87,29,ink);r(207,122,83,27,'#865041');r(211,124,75,3,'#d99964');
  if(hand>.86) remark(p,264,64,'?',cream);
  for(const [i,x] of [[0,31],[1,323]]) {
    chair(p,x,134);
    person(p,s.peers?.[i]?.name||'student'+i,x,141,o,{k:1,staff:true,dir:i? -1:1,look:1});
  }
  chair(p,125,114);
  const who=person(p,s.player.name,131,117-10*attention,o,
    {lean:8-7*attention,look:attention<.6?1:0,talk:hand>.8,mood:hand>.7 && stress?'gasp':''});
  table(p,170,night);
  books(p,38,190,43,2);cup(p,296,189,t,'#c29965');
  page(p,103,175,48,31,.6);page(p,154,175,72,31,.16+.84*progress);
  for(let i=0;i<5;i++) r(149,178+i*5,7,2,plum);
  const penX=166+floor((t*12)%20),penY=173+floor(t%1.5*2)*4;
  if(hand>.15) line(177,190,198,181,gold,2);
  reach(p,who,-1,120,178);
  reach(p,who,1,mix(penX,173,hand),mix(penY+sin(t*19),who.cy-(tired?2:11),hand),hand>.34?'raise':'pen');
  if(beat>4.5 && beat<5.6) remark(p,stress?166:161,82,stress?'...':'!',stress?red:mint);
}

function keyboard(p,x,y,n,t) {
  const {r,box}=p;
  box(x,y,77,18,ink);r(x+2,y+2,73,13,'#64526a');
  for(let row=0;row<3;row++) for(let i=0;i<11;i++) {
    const on=n && (floor(t*18)+i+11*row)%14===0;
    r(x+3+i*6+row,y+3+row*4,5,3,on?mint:'#b1acb9');
  }
  r(x+24,y+11,31,3,'#ebe2d5');
}
function servers(p,x,t) {
  const {r,box}=p;
  box(x,7,56,169,ink);
  for(let i=0;i<7;i++) {
    const y=13+i*22;
    r(x+4,y,48,20,'#3e4660');r(x+5,y+2,45,17,'#1d243f');
    for(let j=0;j<7;j++) r(x+9+4*j,y+5,2,10,ink);
    for(let j=0;j<3;j++) r(x+41,y+4+4*j,5,2,(floor(t*4)+i+j*2)%4?j?mint:gold:'#315158');
  }
}
function instrument(p,topic,t) {
  const {line,oval,r}=p;
  if(topic==='robotics') {
    const x=223+round(10*sin(t*3)),y=93+round(8*cos(t*3));
    r(191,115,22,4,'#86a2ad');line(200,114,x,y,mint,3);line(x,y,254,98,gold,3);
    for(const [a,b] of [[201,114],[x+1,y+1],[255,99]]) oval(a,b,3,3,cream);
    r(250,102,2,6,gold);r(259,102,2,6,gold);r(252,110,7,7,red);
  } else if(topic==='nlp') {
    for(let i=0;i<14;i++) for(let j=0;j<6;j++) {
      const heat=sin(i*4+j*9+t);
      r(188+i*7,79+j*7,5,5,i===2*j+1?gold:heat>.6?mint:heat>0?'#5199ae':'#275e7d');
    }
  } else if(topic==='systems') {
    for(let i=0;i<15;i++) {
      const height=round(19+5*sin(i*7)+10*cos(t*2+i));
      r(190+i*6,117-height,4,height,height>30?gold:mint);
    }
  } else if(topic==='hci') {
    for(const x of [190,239]) {
      r(x,84,38,28,'#aac3cf');r(x+2,86,34,24,'#245069');r(x+10,99,19,6,mint);
    }
    for(let i=0;i<11;i++) oval(211+i*5+round(5*cos(t+i)),98+round(7*sin(t+i*4)),1,1,gold);
  } else {
    let prev=topic==='theory'?113:82;
    for(let i=1;i<=30;i++) {
      const b=topic==='theory'?113-round(i*i/30):82+round(25*(1-Math.exp(-i*.14))+3*sin(i*.7+t*2));
      line(186+(i-1)*3,prev,186+i*3,b,mint,2);
      if(i%4===0) r(186+i*3,b-1,2,4,cream);
      prev=b;
    }
  }
}
function experiment(p,s,o) {
  const {r,box,oval,line,light,grad,type}=p;
  const {t,variant,progress,stress,night}=o,beat=t%5.8;
  const look=hold(beat,1.2,2.2,2.7,3.1),result=hold(beat,2.67,3,4.35,5.08);
  const bug=(variant+floor(t/5.8))%3===1;
  r(0,0,360,240,grad(0,155,night?['#101932','#283b59']:['#314766','#64899a']));
  windowView(p,o,67,-16,226,138);
  servers(p,-2,t);servers(p,306,t+.7);
  for(let i=0;i<4;i++) {
    line(3,43+i*7,24,64+i*6,ink,3);line(24,64+i*6,24,184,ink,3);
    line(3,43+i*7,24,64+i*6,i%2?red:'#5681a2');
  }
  table(p,168,true);
  oval(236,177,49,6,'#18112d87');
  box(208,170,61,9,ink);r(225,149,27,24,ink);r(230,149,14,22,'#4e4b66');
  box(172,51,127,106,ink,5);box(175,54,121,99,'#45506a');
  r(178,58,115,89,ink);r(181,61,109,83,grad(61,83,['#142c47','#15435c']));
  const topic=s.projects?.find(a=>a.id===s.activeProjectId)?.topic||s.player.profile?.topic||'ml';
  r(181,61,109,11,'#235875');type(186,64,(syllabus[topic]?.[0]||'CS')+' RUN '+((variant+floor(t/5.8))%99+1),cream);
  for(let i=0;i<3;i++) r(273+5*i,65,3,3,[red,gold,mint][i]);
  for(let i=0;i<6;i++) {
    r(187,79+i*8,96,1,'#7dc7d325');r(187+i*18,79,1,42,'#7dc7d325');
  }
  instrument(p,topic,t);
  r(187,126,96,2,'#215b6f');r(187,126,round(96*progress),2,mint);
  type(187,134,round(100*progress)+' OF 100',mint);
  r(278,149,6,2,sin(t*6)>.3?gold:mint);
  if(result>.1) {
    const by=mix(101,83,result);
    box(204,by,66,28,ink);box(206,by+2,62,24,bug?red:mint);
    type(220,by+7,bug?'NAN':'+.1',ink,3);
  }
  light(228,106,94,bug && result>.8?'#ef727940':'#5eefff40');
  chair(p,112,107);
  const who=person(p,s.player.name,127,116-7*result+3*look,o,
    {lean:round(10*look-9*result),look:beat<1.6 || beat>4.9?1:0,mood:result>.65?bug?'gasp':'smile':''});
  table(p,183,true);
  keyboard(p,139,184,beat<2 || beat>4.9,t);
  oval(231,192,9,6,ink);r(229,187,1,4,mint);
  line(232,186,246,178,ink);line(246,178,291,178,ink);
  cup(p,75,194,t,'#6680a1');
  reach(p,who,-1,mix(140+3*sin(t*5),bug?84:104,result),mix(184+2*sin(t*22),bug?113:149,result));
  reach(p,who,1,mix(165+7*sin(t*4),bug?155:167,result),mix(186+2*cos(t*25),bug?128:110,result));
  if(result>.8) remark(p,142,66,bug || stress?'?!':'+.1',bug?red:mint);
  light(164,125,69,'#73f4e62b');
}

// A revision has three distinct beats: type, find the typo in print,
// and reach for the coffee. The pen stays on the page during the sip.
function manuscript(p,s,o) {
  const {r,line,oval,box,type,grad,light,slope}=p;
  const {t,night,variant,progress}=o;
  const beat=t%6.4,proof=hold(beat,1.3,1.94,3.8,4.35),sip=hold(beat,4.42,5,5.64,6.21);
  const mark=ease(beat,2,3.5);
  r(0,0,360,240,grad(0,190,night?['#1a1735','#473056','#6f3a43']:['#533955','#c27665','#db995d']));
  windowView(p,o,40,8,152,125);
  shelves(p,276,12,97,5);
  for(const [x,y,c] of [[206,31,cream],[223,36,'#e7af67'],[252,53,mint]]) {
    r(x+2,y+2,20,20,'#301a3470');r(x,y,20,20,c);
    r(x+3,y+6,11,1,'#875069');r(x+3,y+10,14,1,'#875069');
    box(x+7,y-1,4,4,red,1);
  }
  chair(p,213,109);
  const who=person(p,s.player.name,207,113+6*proof-5*sip,o,
    {dir:-1,lean:round(-9+8*proof-3*sin(t*1.6)+11*sip),look:sip>.7?0:1,mood:sip>.8?'smile':''});
  table(p,170,night);
  // Keep the search materials separate from a paper, even on a day when
  // another writing appointment briefly interrupts the career focus.
  const career=o.source==='focus' && o.focus==='career';
  const letter=career && s.jobs && (s.jobs.track==='teaching_faculty' || facultySearch(s));
  const length=round(4+progress*(career?5:13));
  box(54,85,101,91,ink,4);box(58,89,93,82,'#425371');r(60,92,89,75,'#293657');
  r(61,93,87,9,'#496085');type(66,95,career?'JOB SEARCH':'FINAL '+(1+(variant%98)),cream);
  r(62,107,14,18,'#8e9eb6');r(62,129,14,18,'#95a1b3');
  r(81,105,61,60,cream);
  if(career) {
    type(87,108,'CV',plum,2);r(105,110,32,2,'#41647c');r(105,114,21,1,'#41647c');
    type(65,112,'CV',ink);
    if(letter) type(64,134,'LTR',ink);
  } else {
    r(90,110,43,3,'#574662');r(97,116,29,1,'#9b6161');
  }
  for(let i=0;i<length;i++) {
    const x=career?86+(i%3?5:0):86+27*floor(i/9),y=121+4*(i%9);
    const w=i===length-1?6+floor((t*15)%(career?33:15)):career?(i%3?45-i*11%13:21):23-(i*7%5);
    r(x,y,w,2,career && !(i%3)?'#276d74':'#64526a');
    if(i===length-1 && sin(t*9)>0) r(x+w+1,y-1,1,4,red);
  }
  r(120,169,21,2,'#98aeba');box(53,175,108,16,ink);keyboard(p,85,175,proof<.5,t);
  light(115,132,69,'#99dafb30');
  books(p,24,201,43,2);
  for(let i=0;i<3;i++) page(p,165+i*4,170+i*3,67,35,.87);
  r(183,182,34,2,red);type(letter?202:212,197,letter?'DEAR':career?'CV':'R2',plum);
  const x=188+round(mark*29),y=188+round(1.7*sin(mark*17));
  if(mark>0) line(188,188,x,y,'#b82f46',2);
  if(proof<.24) line(198,199,227,188,'#b52f45',3);
  const leftX=mix(146+4*sin(7*t),x+6,proof);
  const mugX=mix(161,who.cx-15,sip),mugY=mix(201,who.cy+28,sip)-round(7*sin(Math.PI*sip));
  const grip=hold(beat,3.98,4.35,6.21,6.4);
  oval(161,201,14,3,'#3b1a3b69');
  reach(p,who,1,234+round(3*sin(t*2)),176);
  reach(p,who,-1,mix(leftX,mugX+13,grip),mix(mix(176+sin(t*19)*2,y-5,proof),mugY-9,grip),proof>.24?'edit':'');
  cup(p,mugX,mugY,t,'#c75855');
  if(beat>2.8 && beat<3.8) remark(p,174,83,'?!',cream);
  // The desk lamp lights the marked copy, leaving the bookcase in shadow.
  oval(322,187,19,5,ink);r(309,182,25,4,'#c69557');
  line(320,181,343,94,ink,7);line(322,181,345,94,'#ce8058',3);
  line(344,96,305,65,ink,7);line(346,96,307,65,'#d2925b',3);
  oval(345,98,6,6,ink);oval(345,98,3,3,gold);
  slope(297,65,51,17,28,ink);slope(297,68,43,15,23,'#bb5746');
  r(279,91,37,4,'#fff3a6');slope(295,94,167,34,97,'#ffb64417');
  light(296,97,81,'#ffd56a88');light(258,170,83,'#ffd5664b');
  for(let i=0;i<3;i++) {
    const a=68+i*11,b=202+i%2*4;
    oval(a,b,7,5,'#8f5f55');box(a-6,b-6,11,10,cream);line(a-3,b+1,a,b-3,'#bb8571');
  }
}

// The PI homes in on the outlier, then hands the floor back.
function discussion(p,s,o) {
  const {r,box,line,type,oval,light,grad}=p;
  const {t,night,variant,progress,stress}=o,beat=t%6;
  const pi=hold(beat,.12,.87,2.24,2.9),student=hold(beat,3,3.67,4.9,5.65);
  r(0,0,360,240,grad(0,165,night?['#352341','#795157']:['#b77562','#deae81']));
  windowView(p,o,-13,0,77,142);windowView(p,o,296,0,78,142,false);
  box(67,14,225,129,ink,4);box(70,17,219,122,'#a9b5b4');
  r(73,20,213,116,grad(20,116,night?['#c2bbac','#f2d89e']:['#fff2c6','#dbc5a3']));
  r(69,135,222,5,'#493149');r(176,132,15,3,'#245577');
  type(86,34,'PLAN '+['A','B','C'][variant%3],'#464360',2);
  for(let i=0;i<3;i++) {
    r(91,56+i*8,6,5,'#834155');r(92,57+i*8,4,3,cream);
    if(i<floor(progress*3)) line(92,57+i*8,97,53+i*8,'#258567',2);
    r(103,57+i*8,31+i*5,2,'#8a615d');
  }
  // Two competing fits through the same points. Neither line moves the data.
  line(162,37,162,100,'#35435b',2);line(162,100,230,100,'#35435b',2);
  for(let i=0;i<8;i++) oval(169+7*i,88-3*i+round(sin(i+variant)*6),2,2,'#614e6a');
  const outlier=202+variant%3*5;
  oval(outlier,47,3,3,red);
  line(165,90,225,65,'#376b84',2);
  if(pi>.6 || beat>2) {
    for(let i=0;i<24*ease(beat,.8,1.6);i++) {
      const a=i/12*Math.PI;
      r(outlier+round(10*cos(a)),47+round(8*sin(a)),2,2,'#c34947');
    }
    type(228,39,'?','#a44245',2);
  }
  if(beat>3) line(166,96,mix(166,222,student),mix(96,44,student),'#47996e',2);
  for(let i=0;i<3;i++) r(245,44+10*i,26-i*4,2,'#995365');
  light(158,18,81,'#fff7ca49');
  chair(p,93,104);chair(p,266,102);
  const advisor=person(p,s.advisor?.name||'PI',253,108-5*pi,o,{dir:-1,staff:true,talk:pi>.3,lean:-6*pi+3*student});
  const who=person(p,s.player.name,104,111-6*student+3*nod(beat,1.2,2.4),o,
    {lean:student*7-pi*4,talk:student>.6,mood:pi>.75 && stress?'gasp':''});
  table(p,169,night);
  page(p,148,174,64,30,progress);r(156,186,37,2,'#bd3954');
  line(180,200,215,189,'#314776',3);
  cup(p,312,187,t,'#7f963c');cup(p,49,185,t,'#72939f');
  const px=mix(211,212,pi),py=mix(173,108+sin(7*t),pi);
  line(px,py,mix(185,outlier,pi),mix(181,48,pi),'#9d4246',3);
  reach(p,advisor,-1,px,py);reach(p,advisor,1,264,180);
  reach(p,who,-1,101,175);
  reach(p,who,1,mix(148,155,student),mix(176,115+sin(6*t)*5,student),student>.4?'point':'');
  if(beat>1.3 && beat<2.8) remark(p,139,92,stress?'...':'?',gold);
  if(student>.9) remark(p,182,105,'...',mint);
}

// A borrowing privilege no student ID gets you. The cat wakes when
// the page reaches its paw and settles down again once you've turned it.
function libraryCat(p,x,y,t,f) {
  const {oval,r,line,slope}=p;
  const b=y+round(sin(t*2)),orange='#e79445',tip='#a75237';
  for(let i=0;i<16;i++) {
    const a=x+28+i,c=b-4+round(4*sin(i/8))+round(5*(i/16)*sin(t*3));
    r(a,c,4,4,i%8<4?tip:orange);
  }
  oval(x+14,b-7,20,10,ink);oval(x+14,b-7,19,9,orange);
  for(let i=0;i<3;i++) r(x+11+6*i,b-15,3,7-i,tip);
  const a=b-8-round(4*f);
  for(const u of [x-7,x+7]) {slope(u,a-14,10,1,11,ink);slope(u,a-11,7,1,8,orange);}
  oval(x,a,12,8,ink);oval(x,a,11,7,orange);oval(x-3,a+3,6,3,cream);
  for(const u of [x-8,x]) r(u,a-1,4,1+round(f*2),ink);
  r(x-5,a+1,2,2,tip);
  line(x-11,a+1,x-16,a-1,cream);line(x-11,a+2,x-17,a+3,cream);
  oval(x-2-round(f*6),y+1,7,3,orange);r(x-7-round(f*6),y,4,2,cream);
}
function study(p,s,o) {
  const {r,line,grad,oval,box,slope,light,type}=p;
  const {t,night,variant,progress,tired}=o,beat=t%5.4;
  const turn=ease(beat,2.4,3.54),lift=sin(turn*Math.PI),paw=hold(beat,1.3,1.94,2.43,3.5);
  r(0,0,360,240,grad(0,182,night?['#211c38','#452640']:['#7c514c','#b97950']));
  windowView(p,o,101,-6,158,150);
  shelves(p,-8,3,102,5);shelves(p,266,3,102,5);
  r(94,0,8,162,'#542d40');r(258,0,8,162,'#542d40');
  for(let i=0;i<8;i++) {
    r(99,0,9-i,8*i,plum);r(252+i,0,9-i,8*i,plum);
    r(104,0,8*(8-i),4*i,plum);r(193+8*i,0,66-8*i,4*i,plum);
  }
  chair(p,174,99);
  const doze=tired?hold(beat,.12,1.27,1.81,2.34):0;
  const who=person(p,s.player.name,174,98+round(16*doze+3*sin(t*3)),o,
    {dir:variant%2?1:-1,lean:round(5*sin(t*2)+7*paw),look:1,mood:paw>.7?'gasp':''});
  table(p,169,night);
  books(p,251,185,61,4);libraryCat(p,267,149,t,paw);
  books(p,13,187,45,5);
  // Brass reading lamp.
  oval(76,179,21,5,ink);oval(76,177,17,4,'#b47445');
  r(71,92,9,84,ink);r(73,95,5,80,'#b97b48');r(74,97,2,78,'#ffd77e');
  box(43,78,67,26,ink,7);box(45,80,63,21,'#2c8467',6);
  r(50,82,52,4,'#7bd4a8');r(45,97,63,4,'#18514a');
  r(49,102,53,4,'#ffec93');r(58,103,1,28,ink);oval(58,132,2,2,gold);
  slope(85,106,144,51,78,'#fff29124');light(79,110,66,'#ffdb6f90');
  // The page bows as it passes the spine. Use the same curve to locate
  // the fingertips so the sheet never disappears beneath a raised hand.
  const edge=round(54*cos(turn*Math.PI)),rise=round(lift*32);
  const leafX=u=>178+round(edge*u+14*lift*sin(Math.PI*u));
  oval(178,199,74,11,'#3e1f3a90');box(114,164,126,42,plum);
  box(117,165,120,37,'#ce9963');
  for(const x of [119,179]) {
    r(x,159,57,38,cream);r(x,196,57,2,'#ac8154');r(x,199,57,1,cream);
    for(let i=0;i<7;i++) r(x+5,163+i*4,32+i*5%16,1,'#aa845d');
    r(x+6,163+(variant%5)*4,30,3,'#ebac416d');
  }
  type(212,190,String(1+floor(199*progress)),'#745448');
  r(175,160,2,43,'#a36343');r(177,176,3,35,red);
  if(lift>.01) for(let j=0;j<=72;j++) {
    const b=round(j/72*rise),x=leafX(j/72);
    r(x,159-b,2,37,turn<.5?'#ffe9b6':'#fff6d2');
    r(x,159-b,2,1,'#ce9963');
    if(j>6 && j<65) for(let i=0;i<6;i++) r(x,164-b+i*4,2,1,'#b39979');
  }
  const moving=hold(beat,1.98,2.4,3.54,4);
  reach(p,who,-1,136+round(10*sin(t*4)),176+round(sin(1.7*t)*5),'point');
  reach(p,who,1,mix(213,leafX(.8),moving),mix(174,162-.8*rise,moving));
  if(doze>.8) remark(p,202,67,'Z',cream);
  if(paw>.8) remark(p,240,96,'!',gold);
  light(135,180,69,'#ffdf8127');
}

export function academicFrame(p,s,{kind,id,source,focus,t=0,progress=0,variant=0,night=false,season='fall',stress=false,tired=false,weather}) {
  const shot={id,source,focus,t,progress:clamp(progress),variant,night,season,stress,tired,weather};
  p.ctx.save();
  if(kind==='class') lecture(p,s,shot);
  else if(kind==='lab') experiment(p,s,shot);
  else if(kind==='write') manuscript(p,s,shot);
  else if(kind==='meeting') discussion(p,s,shot);
  else study(p,s,shot);
  p.ctx.restore();
}
