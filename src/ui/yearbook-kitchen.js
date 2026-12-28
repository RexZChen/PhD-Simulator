// Memories for the "Left off the CV" print. The windows are night blue,
// the worktop is warm. All motion is a function of the shared 80-frame loop.
const ink='#191637',wall='#343760',tile='#617ba0',sea='#2b9294',jade='#74e5c7';
const sun='#ffcb59',cream='#fff0c1',paper='#fff9e2',apricot='#ffab72',pink='#ff766b';
const rust='#893b4f',rose='#e33e4e',violet='#493661',mist='#a3ace0';

function room({r,line,oval,box,slope,light,grad,n},t,night) {
  // The cut-out of the window leaves a margin for the printed page.
  box(55,16,250,109,ink,8);box(58,18,244,99,wall,5);
  r(65,23,230,75,grad(23,75,night?['#202552','#41487f','#8176b0']:['#332660','#b06194','#ffa174']));
  for(let i=0;i<39;i++) r(67+n(222),25+n(37),1,1,'#fed6cf9a');
  for(const [x,y,delay] of [[109,38,1],[147,33,3],[216,43,5],[275,36,7]]) {
    const k=1+Math.round(1+Math.sin(t*2+delay));
    r(x-k,y,2*k+1,1,cream);r(x,y-k,1,2*k+1,cream);
  }
  light(203,42,37,'#fff09377');oval(203,42,11,11,cream);
  oval(198,40,2,2,'#ffdea4');r(204,45,5,2,'#ffdea4');
  for(let x=65;x<278;x+=16) {
    const y=55+n(16);
    r(x,y,21,99-y,'#494372');r(x,y,21,1,mist);
    if(n(2)) r(x+4,y-5,3,5,'#494372');
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) if(n(4)===1)
      r(x+2+4*i,y+3+5*j,2,2,apricot);
  }
  r(168,55,17,40,wall);slope(176,34,21,1,22,ink);
  r(175,28,2,13,ink);r(166,54,21,2,apricot);oval(176,63,5,5,sun);
  line(176,63,176,60,ink);line(176,63,179,64,ink);
  for(const x of [65,124,226,289]) {
    r(x,21,6,78,ink);r(x+1,23,1,75,tile);r(x+5,23,1,75,'#ffdda552');
  }
  for(const x of [92,96,173,263]) line(x,23,x-20,58,'#fedaff26',x===92?3:1);
  // Side tiles, hanging light, windowsill.
  for(const start of [35,294]) {
    box(start,63,31,57,ink);
    for(let j=0;j<3;j++) for(let i=0;i<2;i++) {
      const x=start+2+i*14,y=65+j*14;
      box(x,y,13,13,j+i===2?sea:tile,1);r(x+2,y+1,9,1,'#fffbdd52');
    }
  }
  r(56,91,247,6,ink);r(56,91,247,2,tile);
  r(79,7,3,30,ink);box(75,24,11,9,ink);
  slope(80,29,42,17,17,ink);oval(80,45,7,7,cream);
  slope(80,30,37,14,14,rose);slope(76,31,12,4,12,pink);
  r(61,43,39,3,sun);r(65,46,31,2,cream);
  light(80,55,51,night?'#ffcd6538':'#ffce619e');
}

function counter({r,oval,box,line}) {
  oval(180,151,134,12,'#0c2731');r(63,157,221,6,'#0f2834');
  box(31,130,298,23,ink,9);r(41,143,278,6,rust);r(42,149,270,2,ink);
  for(const [x,w,c] of [[42,35,pink],[89,95,'#cd5652'],[201,56,pink],[268,47,'#cd5652']]) r(x,143,w,4,c);
  for(let y=0;y<40;y++) {
    const i=16-Math.floor(y*.43);
    r(32+i,103+y,296-2*i,1,ink);
    r(35+i,105+y,290-2*i,1,y<16?'#dd6651':apricot);
  }
  for(let y=0;y<4;y++) line(40+y*3,139-9*y,321-y*4,139-9*y,'#c45b514f');
  r(37,141,285,3,ink);r(38,139,281,2,sun);
  for(const [x,y,w] of [[46,132,27],[63,136,35],[280,121,41],[245,136,50],[137,137,27],
    [94,128,47],[51,114,52],[280,133,22]]) r(x,y,w,1,cream);
}

function cup({r,box,oval,line},x,y,t) {
  oval(x,y+1,20,3,rust);box(x-20,y-19,12,14,ink,3);box(x-18,y-17,9,10,sun);
  box(x-16,y-15,7,6,wall);box(x-13,y-22,27,24,ink,4);box(x-11,y-20,23,20,sun);
  r(x-8,y-18,3,15,cream);r(x+6,y-19,5,16,'#f1834b');
  r(x-10,y-19,21,2,'#783841');r(x-11,y-22,22,2,cream);
  for(let i=0;i<2;i++) for(let j=0;j<15;j++){
    const a=1+Math.round(2*Math.sin(t*2-j*.35+i));
    r(x-5+i*7+a,y-25-j,2,1,j<9?'#fff5cdad':'#fff5cd73');
  }
  line(x+6,y-23,x+7,y-14,ink);r(x+5,y-14,6,7,rose);r(x+6,y-14,3,2,paper);
}

function sack({r,line,oval,box,type},small) {
  const x=small?226:216,y=small?79:42,w=small?50:72,h=132-y;
  oval(x+(w>>1),132,(w>>1)+6,5,rust);
  if(!small) {
    box(x+15,y-11,42,16,ink,5);box(x+18,y-8,36,13,apricot,4);
    box(x+24,y-5,24,9,wall,3);
  }
  box(x+4,y,w-8,h,ink,4);box(x,y+14,w,h-14,ink,5);
  box(x+6,y+2,w-12,h-5,apricot,3);box(x+2,y+16,w-4,h-18,apricot);
  box(x+5,y+15,w-13,h-19,cream,3);r(x+8,y+5,w-19,15,cream);
  r(x+8,y+1,w-15,5,rose);r(x+9,y+2,w-18,1,pink);
  for(let i=10;i<w-9;i+=5)r(x+i,y+9,3,1,rust);
  for(const [ax,b] of [[x+6,1],[x+w-8,-1]]) {
    for(let i=0;i<2;i++)line(ax,y+14+8*i,ax+7*b,y+19+6*i,apricot,2);
    line(ax,126,ax+b*6,117,apricot,2);
  }
  const m=x+(w>>1);
  if(!small) {
    // Rice stalks and a bowl above the red band.
    oval(m,79,21,15,sun);r(m-18,81,36,6,cream);
    for(const [dx,dy] of [[0,72],[-9,76],[10,76]]) oval(m+dx,dy,8,5,paper);
    line(m+7,80,m+19,65,ink,2);line(m+10,80,m+23,67,ink,2);
    r(m-17,79,34,4,sea);r(m-14,83,28,4,sea);r(m-10,87,20,3,sea);r(m-7,91,14,2,sea);
  }
  r(x+2,96,w-4,17,rose);r(x+w-9,96,7,17,rust);r(x+4,96,5,17,pink);
  type(m-15,99,'RICE',cream,2);
  type(m-(small?7:9),117,small?'5 LB':'25 LB',rust);
}

function rehearsal({r,line,box,oval,type},listen,t) {
  oval(146,133,66,5,rust);
  box(87,58,118,66,ink,5);box(89,60,114,64,'#565579',4);
  r(91,62,110,59,ink);r(94,65,104,53,cream);
  r(94,65,104,7,sea);r(97,67,13,2,paper);r(181,67,3,3,sun);r(187,67,3,3,pink);r(193,67,3,3,cream);
  // One old slide number becomes the new one.
  if(listen) {
    type(104,83,'06',rust,5);type(158,83,'01',sea,5);
    const x=145+Math.round(2*Math.sin(t*2));
    line(x-4,95,x+6,95,rose,2);line(x+1,90,x+6,95,rose,2);line(x+1,100,x+6,95,rose,2);
  } else {
    r(103,79,56,4,rust);r(104,90,35,3,wall);r(104,96,23,3,wall);r(104,102,40,3,wall);
    for(let i=0;i<5;i++) r(153+i*8,99-i*4,5,9+i*4,i%2?sea:rose);
  }
  r(96,114,98,1,apricot);r(96,114,17,1,rose);
  box(79,122,134,11,ink);r(80,125,132,5,mist);r(88,124,114,3,wall);
  for(let i=0;i<18;i++) r(91+i*6,124,1,3,mist);
  r(132,128,26,2,wall);r(89,130,114,1,cream);
}

function receipt({r,box,oval,type},p) {
  oval(151,133,45,5,rust);
  box(113,64,69,67,ink,3);r(116,66,63,64,cream);
  for(let i=0;i<8;i++) {
    r(116+8*i,62,4,4,cream);r(116+8*i,127,4,5,cream);
  }
  type(132,71,'MART',rust,2);
  for(let j=0;j<4;j++) {
    r(121,86+j*4,20+j%3*6,1,ink);r(158,86+j*4,14,1,rust);
  }
  r(121,102,52,2,rose);
  const item=p.choice==='delivery'?'18.00':p.choice==='dinner'?'14.00':'6C';
  type(172-item.length*8,108,item,wall,2);
  for(let i=0;i<14;i++)r(121+i*4,121,1+i%3,6,ink);
}

function chillies({r,oval,box,type,line},x,label) {
  oval(x,132,32,5,rust);
  box(x-26,65,52,68,ink,7);box(x-22,60,44,21,ink,4);
  box(x-23,67,46,63,rust,5);box(x-21,72,42,55,rose,4);
  r(x-17,67,4,60,pink);r(x+18,69,3,59,'#841338');
  for(let i=0;i<8;i++)r(x-18+i*5,73+(i%2)*2,2,2,sun);
  box(x-22,80,44,36,sun);r(x-20,80,3,36,cream);r(x+17,80,5,36,apricot);
  oval(x,98,14,13,cream);
  // Red chili with a small green stem.
  line(x-7,103,x,100,rose,4);line(x-8,104,x+6,92,rose,3);
  line(x,101,x+6,93,rose,5);line(x+1,97,x+5,93,pink,2);
  r(x+4,91,7,4,sea);r(x+7,89,6,3,sea);r(x-10,104,5,2,rose);
  box(x-25,48,50,18,ink,3);box(x-23,50,46,14,rose);
  for(let i=0;i<9;i++)r(x-21+i*5,51,2,11,pink);
  r(x-9,48,18,17,cream);type(x-5,50,label,ink,2);
}

function twoJars(p,page) {
  const {oval,r,line,box}=p;
  chillies(p,125,'A');chillies(p,187,'B');
  if(['guest','wall'].includes(page.key)) {
    const count=page.choice==='split'?3:2;
    for(let i=0;i<count;i++) {
      const x=233+i*14, d=(i-1)*8;
      line(x,104,x+d,61,ink,6);line(x+2,104,x+2+d,62,[jade,pink,sun][i],3);
      box(x+d-2,56,12,16,ink);r(x+d+1,56,7,13,cream);
      for(let j=0;j<4;j++)r(x+d+1,57+j*3,3,1,mist);
    }
    oval(247,131,27,5,rust);box(224,90,47,44,ink,5);box(227,92,41,38,sea,4);
    r(227,92,41,5,jade);r(230,96,4,27,jade);r(245,105,6,6,sun);r(251,111,6,6,sun);
  } else {
    // A brass key on its split ring.
    oval(249,125,35,6,rust);line(232,122,271,122,ink,6);r(235,123,40,4,sun);
    for(const x of [259,268])r(x,126,5,5,sun);
    oval(235,122,12,10,ink);oval(235,122,10,8,sun);oval(235,122,5,4,rust);
    oval(222,118,9,7,ink);oval(222,118,7,5,mist);oval(222,118,5,3,apricot);
    line(235,116,239,116,cream,2);r(246,123,20,1,cream);
  }
}

function awake({r,oval,box,type,light,line},t) {
  oval(151,132,69,6,rust);
  box(90,73,125,59,ink,6);box(93,76,119,53,'#54406d',4);
  box(96,81,113,43,ink,3);r(103,69,20,4,ink);r(128,69,10,4,ink);
  r(103,78,100,1,mist);
  type(113,90,'1',pink,5);type(155,90,'43',pink,5);
  if(Math.cos(10*t)>-.3)type(133,90,':',pink,5);
  type(99,90,'AM',sun);r(102,99,3,3,sun);light(149,100,66,'#ff746425');
  // Concentric rings mark a bass note in the upstairs apartment.
  oval(254,131,34,6,rust);
  box(228,59,52,73,ink,6);r(230,59,48,64,tile);
  for(let i=0;i<10;i++)r(232+i*4,62,2,48,i%2?'#7896af':'#6d87aa');
  oval(254,61,25,5,ink);oval(254,61,23,4,cream);oval(254,62,20,3,tile);
  box(232,84,44,43,sea,4);r(232,85,44,3,jade);
  r(234,84,7,42,'#71d2c8');r(267,84,6,41,'#25758a');r(235,65,3,51,paper);
  oval(254,84,22,6,jade);oval(254,84,19,4,sea);
  const a=5+Math.round(8*(1+Math.sin(10*t))*.65);
  oval(254,84,a,3,cream);oval(254,84,a-2,2,jade);
  r(241,89,2,28,'#9bfff2');r(237,122,31,2,cream);
  for(const x of [223,283]) line(x,68,x+(x===223?-4:4),70+Math.round(Math.sin(10*t)*3),sun,2);
}

export function kitchen(p,page,t) {
  const night=page.kind==='neighbor';
  room(p,t,night);
  counter(p);
  if(night) awake(p,t);
  else if(page.kind==='flatmate') twoJars(p,page);
  else {
    sack(p,page.result==='full');
    if(page.key==='return' && page.choice!=='dinner') rehearsal(p,page.choice==='listen',t);
    else receipt(p,page);
  }
  cup(p,73,129,t);
}
