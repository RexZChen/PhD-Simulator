// The survey was blank. The same lamp, cat and graduation photo came along.
// All five places have a view before the second choice is made.
const ink='#201d38',wine='#623448',paper='#ffe7bc',honey='#ffb957',teal='#227578',red='#d55446';
const skies={
  inherit:['#403860','#d46e67','#ffd187','#b56a60','#83495a','#512f4a'],
  travel:['#1b587d','#51c1ce','#fff0ad','#51969c','#2b7884','#234659'],
  pivot:['#101338','#382874','#cf6985','#6a436e','#483258','#251e45'],
  care:['#457aab','#f69f78','#ffe19d','#9c9575','#527871','#344b55'],
  looking:['#273257','#786d98','#f9b083','#955b74','#684767','#3e3155'],
};

function view(p,path,end) {
  const {n,r,grad,oval,slope,light,line}=p;
  const coast=path==='travel' && end!=='home';
  const town=path==='care'||end==='home'||end==='wait';
  const colors=skies[town?'care':path]||skies.looking;
  const [,,,far,middle,near]=colors;
  r(0,-96,360,337,grad(-56,166,colors.slice(0,3)));
  if(path==='pivot') {
    for(let i=0;i<122;i++) {
      const x=n(360),y=n(177)-84;
      r(x,y,1,1,paper);
      if(i%13===1){r(x-1,y,3,1,paper);r(x,y-2,1,5,paper);}
    }
    line(218,22,179,42,'#e5e9ffa1');r(177,41,3,2,paper);light(178,42,13,'#fff8cd88');
  } else {
    const x=town?129:212;
    light(x,56,71,'#ffd57bba');oval(x,56,15,15,'#fff0b4');
    for(let i=0;i<15;i++) {
      const a=n(370)-18,b=n(106)-24;
      r(a,b,n(32)+16,2,'#fff5cd85');r(a+9,b-2,n(23)+6,2,'#fff8db70');
    }
    for(const [a,b] of [[152,64],[160,57],[170,61]]) {
      r(a,b,3,1,near);r(a+2,b+1,2,1,near);r(a+4,b,3,1,near);
    }
  }
  for(let i=0;i<2;i++) for(let x=0;x<360;x+=2) {
    const y=79+15*i+Math.sin(x/35+3*i)*8+Math.cos(x/12)*3+n(3);
    r(x,y,2,90,i?middle:far);
  }
  if(coast) {
    r(0,96,360,61,grad(96,60,['#80d1cb',teal,'#234859']));
    for(let i=0;i<142;i++)r(n(360),96+n(57),n(13)+2,1,'#d7f0d260');
    for(let i=0;i<19;i++) r(204+n(15)-i/3,97+i*2,n(12)+4,1,'#ffe9a698');
    slope(123,94,77,32,14,near);slope(123,68,16,8,29,paper);
    r(117,77,12,5,red);r(116,89,14,5,red);
    r(115,66,16,3,near);r(118,58,10,8,near);r(120,59,6,6,honey);
    slope(123,52,16,1,6,red);light(123,62,18,'#ffb74a96');
    for(let i=0;i<19;i++) r(248-i*.7,86+i,1+i*.7,1,paper);
    r(250,84,1,23,near);slope(248,106,17,25,5,near);
    r(243,113,13,1,paper);
  } else if(path==='inherit') {
    for(const x of [115,137]) {
      slope(x,58,12,7,49,near);r(x-5,58,10,4,paper);r(x-4,69,9,3,red);
      for(let j=0;j<6;j++) oval(x-j*5,54-j*3,3+j,2+j/2,'#ffdab75b');
    }
    r(0,104,360,48,near);
    for(let x=0;x<360;x+=39) {
      for(let i=0;i<16;i++)r(x,88+i,2+i*2.35,1,near);
      for(let k=3;k<36;k+=8)r(x+k,106,6,16,n(3)?middle:honey);
      r(x,115,39,2,near);
    }
  } else if(path==='pivot') {
    oval(134,94,22,21,near);r(112,93,44,55,near);
    r(110,93,48,2,far);r(117,99,8,4,middle);r(140,99,8,4,honey);
    line(128,78,116,60,near,5);line(118,65,129,81,far);r(114,59,7,3,near);
  } else {
    for(let x=-10;x<360;) {
      const w=17+n(19),y=town?105+n(14):68+n(58);
      r(x,y,w,160-y,near);r(x,y,w/3,160-y,middle);
      if(town) {
        slope(x+(w>>1),y-13,w+4,w-10,13,wine);r(x+4,y-16,3,10,near);
        r(x,y-1,w,1,honey);
      } else r(x+4,y-4,w-8,5,middle);
      for(let a=x+4;a<x+w-4;a+=7)for(let b=y+4;b<150;b+=10)r(a,b,4,6,n(4)?far:honey);
      x+=w+2;
    }
  }
}

function photo(p,portrait,s,x,y,k=1) {
  const {ctx,r}=p;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  r(1,2,37,43,'#21152f75');r(0,0,36,43,paper);r(3,3,30,32,'#bc7f74');
  ctx.beginPath();ctx.rect(3,3,30,32);ctx.clip();
  portrait(p,s.player.name,18,21,.78,false,true);
  ctx.restore();
}

function clock(p,x,y,noon) {
  const {oval,r,line}=p;
  r(x-10,y+11,4,5,ink);r(x+7,y+11,4,5,ink);
  oval(x,y,16,16,ink);oval(x,y-1,15,15,red);oval(x,y-1,12,12,paper);
  for(const [a,b] of [[0,10],[0,-10],[-10,0],[10,0]]) r(x+a,y+b-1,1,1,wine);
  line(x,y,x-1,y-10,ink);line(x,y,noon?x-2:x-7,noon?y-7:y+4,ink,2);
  oval(x,y,1,1,red);
}

function pen(p,x,y,c=teal) {
  p.line(x,y,x+29,y-19,ink,5);p.line(x,y,x+29,y-19,c,3);
  p.line(x+25,y-17,x+29,y-19,honey,3);p.line(x+1,y+1,x-4,y+4,paper,2);
  p.r(x-5,y+5,2,1,ink);
}

function notebook(p,end) {
  const {box,r,line,oval}=p;
  box(114,103,127,68,ink);box(116,101,123,67,teal);
  for(const x of [120,178]) {
    r(x,101,57,63,'#b5765a');r(x,99,57,62,paper);
    r(x,99,57,2,'#fff6d0');r(x+3,161,53,1,paper);
    if(end==='home') continue;
    r(x+4,105,48,5,teal);
    for(let i=0;i<8;i++){
      const y=114+i*6;
      r(x+4,y,47,1,'#bcab8c');r(x+6,y-2,12+i%4*3,1,wine);
      r(x+39+i%3,y-2,7,1,i%3?teal:red);
    }
    r(x+32,110,1,47,'#d98171');
  }
  r(175,101,3,61,'#bf886a');r(177,160,4,13,red);
  if(end==='run') {
    // A hard hat on the factory ledger.
    oval(217,163,32,6,ink);
    p.ctx.save();p.ctx.beginPath();p.ctx.rect(191,130,57,31);p.ctx.clip();
    oval(222,155,25,22,ink);oval(222,155,23,20,'#db6d2f');
    oval(218,151,20,16,honey);box(213,133,8,23,'#d06a2e');
    r(214,133,4,21,'#ffe17b');r(197,152,46,5,'#ee9236');
    p.ctx.restore();box(186,159,63,6,honey);r(189,159,56,2,'#ffe68b');
  } else if(end==='hand') {
    box(173,125,69,55,ink);r(174,123,66,54,'#fff7d4');
    for(let j=0;j<7;j++)r(178,130+j*7,58,1,'#b6d3bf');
    line(181,153,181,129,teal);line(181,153,230,153,teal);
    for(let i=0;i<46;i++) r(i+182,143+Math.cos(i/6)*6-i*.12,2,2,red);
    r(181,159,26,2,wine);r(181,164,43,1,wine);
  } else if(end==='home') {
    // A sketch of the lighthouse from the hostel and a recipe.
    r(124,133,47,18,'#8dc6ba');r(124,133,47,2,teal);
    p.slope(138,119,10,5,20,red);r(134,125,8,2,paper);r(134,117,8,3,teal);
    oval(158,116,7,7,honey);r(128,140,21,2,teal);r(151,144,13,1,paper);
    oval(207,121,18,11,teal);oval(207,119,16,10,'#fff7df');oval(205,119,6,6,honey);
    for(let j=0;j<4;j++)r(184,136+j*5,34+j%3*5,1,wine);
  }
  pen(p,149,180,end==='home'?red:teal);
}

function trip(p,end) {
  const {box,oval,line,r}=p;
  if(end==='home') notebook(p,end);
  else {
    // An unfolded rail map. The ticket cuts across the passport.
    r(130,100,103,60,ink);r(129,98,102,60,paper);r(132,101,96,44,'#72bbb0');
    oval(155,113,21,11,'#ebdb9e');oval(205,130,23,13,'#ead99d');
    for(const x of [163,196])r(x,98,2,60,'#866c6459');
    for(let j=0;j<19;j++)r(155+j*3,110+j+Math.sin(j*.7)*3,2,2,wine);
    for(const [x,y] of [[155,110],[183,120],[211,131]])oval(x,y,3,3,red);
    box(107,117,52,66,ink);box(107,115,50,65,'#24445e');r(111,116,1,63,teal);
    oval(133,143,12,12,honey);oval(133,143,11,11,'#24445e');
    oval(133,143,6,12,honey);oval(133,143,5,11,'#24445e');
    r(122,142,23,1,honey);r(123,162,20,2,honey);
    if(end==='stay') {
      oval(195,120,13,13,wine);oval(195,120,11,11,honey);oval(195,120,6,6,'#8ec1a5');
      line(204,129,219,144,wine,6);line(204,129,219,144,honey,4);
      line(211,138,206,143,honey,3);line(217,144,212,149,honey,3);
    }
  }
  const y=end==='home'?160:150;
  box(170,y+2,79,31,ink);box(169,y,79,30,paper);
  r(169,y+4,79,6,red);r(175,y+13,30,3,teal);r(175,y+20,18,2,wine);
  for(let i=0;i<5;i++)r(217,y+2+i*6,1,3,wine);
  for(let i=0;i<9;i++)r(223+i*2,y+13,1,9-i%3,ink);
}

function orrery(p,end) {
  const {r,box,oval,line,light}=p;
  oval(178,166,45,8,ink);oval(178,162,43,8,wine);oval(178,159,40,6,honey);
  box(159,151,37,8,'#ca703b');r(174,99,8,57,'#ba6c43');r(174,125,3,28,honey);
  for(const [x,y] of [[122,106],[231,119],[201,80]])line(177,142,x,y,honey,2);
  for(let i=0;i<360;i+=2) {
    const a=i*Math.PI/180;
    r(175+Math.cos(a)*63,112+Math.sin(a)*14-Math.cos(a)*6,2,1,'#ffc379b0');
  }
  light(177,108,58,'#ffb93cad');oval(177,108,19,19,'#ec7337');
  oval(175,105,17,17,honey);oval(174,104,15,15,'#ffe074');
  oval(168,97,5,3,'#fff9c4');oval(201,80,5,5,'#f67b66');
  oval(122,106,11,11,ink);oval(122,105,10,10,'#267796');oval(120,103,8,7,'#74c6ba');
  r(115,100,7,4,'#50865a');r(118,102,5,6,'#50865a');r(125,105,5,4,'#71a668');
  oval(231,118,15,15,'#b55b55');oval(229,115,13,12,'#ff9562');
  line(208,124,251,111,paper,3);line(211,127,247,116,honey);
  if(end==='maker') {
    box(147,154,65,21,ink);r(149,155,61,17,paper);
    for(let j=0;j<3;j++)r(154,158+j*3,49-j*3,1,wine);
    r(154,168,18,2,teal);r(180,168,14,2,red);
    pen(p,220,181,red);
  } else if(end==='write') {
    r(157,152,85,32,ink);r(155,150,84,31,'#abd4b9');
    r(160,154,23,3,teal);r(217,155,16,5,paper);r(160,163,70,1,teal);
    line(207,173,222,167,wine);line(213,168,229,174,wine);
    pen(p,120,180);
  }
}

function family(p,end,mug) {
  const {box,r,line,oval}=p;
  box(119,87,119,78,ink);box(121,89,115,73,teal);
  r(124,101,109,58,paper); r(125,94,105,4,'#93d1b3');
  // Tuesday and Thursday mornings used to be the last two open squares.
  const sticky=['#e37b63','#8ab79d','#ffbf5b','#aba1bd'];
  for(let i=0;i<7;i++) {
    const x=127+i*15;
    box(x+3,84,5,9,ink,1);r(x+4,85,2,6,'#ebc48a');
    for(let j=0;j<4;j++) {
      const y=104+j*13;
      r(x,y,13,11,'#d7b283');
      const free=!j&&(i===3||i===1&&end!=='flex');
      r(x,y,13,10,free?'#fffbd7':sticky[(i*3+j*j+i*j)%4]);
      if(!free) {r(x+2,y+3,7+i%3,1,wine);r(x+2,y+6,3+j,1,wine);}
    }
  }
  if(end==='flex') {
    clock(p,234,144,true);
    box(115,155,100,29,ink);box(116,153,98,27,'#9296b3');
    r(119,154,92,2,'#ced8df');r(117,178,96,2,'#e1e1dc');r(155,180,22,2,wine);
    oval(165,166,7,4,'#dadbce');r(191,160,14,7,teal);r(193,162,7,2,paper);
  } else if(end==='hold') {
    mug(p,213,147,paper);
    for(const x of [217,225]) {
      line(x,144,x+3,139,'#fff6dcc7',2);line(x+3,138,x,134,'#fff6dcc7',2);
    }
    for(const x of [147,174]) {
      line(x,172,x-11,157,wine,2);
      oval(x,171,13,8,ink);oval(x,171,11,6,'#c7c7ba');line(x-6,173,x,167,paper,2);
    }
  } else pen(p,195,181,red);
}

function survey(p,s,portrait,end) {
  const {r,box,oval,line}=p;
  if(end==='wait') {
    clock(p,119,137,false);
    box(218,113,26,51,ink);box(220,116,22,42,teal);r(225,160,12,1,paper);
    oval(231,129,5,5,paper);oval(231,138,8,5,paper);oval(231,150,4,4,'#91dfab');
    oval(174,158,46,22,ink);oval(174,154,46,22,'#95c6b6');oval(174,152,42,19,paper);
    box(179,135,28,26,wine);box(179,134,28,24,'#cb6b33');box(181,136,24,20,'#ffa956');
    box(187,141,11,7,'#ffec93');
    oval(161,151,23,14,'#dc9f62');oval(161,149,23,14,'#fff8df');
    oval(162,149,10,9,'#eb862e');oval(161,148,9,8,'#ffc540');oval(158,145,3,2,paper);
    return;
  }
  box(131,86,96,86,ink);box(133,87,92,82,'#a8593f');
  r(138,91,82,72,paper);box(161,83,37,13,ink);box(163,84,33,10,'#7f8296');r(166,86,27,2,paper);
  r(144,101,46,4,teal);
  for(let i=0;i<3;i++) {
    const y=112+i*10;
    r(145,y,6,6,wine);r(146,y+1,4,4,paper);r(155,y+1,40+i*6,2,'#b17867');
  }
  r(144,143,69,14,red);r(145,144,67,12,'#fff8d6');
  if(end==='temp') {
    line(145,113,148,116,teal,2);line(148,116,154,109,teal,2);
    line(210,133,229,103,teal,4);line(229,104,235,118,teal,4);line(235,118,210,133,teal,4);
    box(192,132,48,48,ink);box(193,132,46,45,paper);r(193,134,46,7,red);
    r(207,133,7,3,ink);photo(p,portrait,s,195,142,.55);
    for(let i=0;i<8;i++)r(218+i*2,146,1,16-i%3,ink);
    r(198,169,35,3,teal);line(198,171,233,141,red,2);
  } else pen(p,206,176);
}

export function paintAfterDesk(p,s,portrait,{windowFrame,tabletop,lamp,cat,mug,plant}) {
  const {outside:path,nextLife:end}=s.jobs;
  const day=path!=='pivot'&&(path!=='looking'||end==='wait');
  view(p,path,end);
  windowFrame(p,day);
  photo(p,portrait,s,261,64);
  p.r(272,61,14,6,'#ffdb98ca');
  tabletop(p,145,day);
  lamp(p,34,163);plant(p,321,135,day);cat(p,278,157);mug(p,76,165,'#e47149');
  p.oval(180,168,79,10,'#21152f80');
  switch(path) {
    case 'inherit':notebook(p,end);break;
    case 'travel':trip(p,end);break;
    case 'pivot':orrery(p,end);break;
    case 'care':family(p,end,mug);break;
    case 'looking':survey(p,s,portrait,end);break;
  }
}

// Life after the survey. The only thing that follows you everywhere is
// the cat, which has its own plans for the graduation photo.
function heart(p,x,y) {
  p.box(x-8,y-5,8,7,red);p.box(x,y-5,8,7,red);
  p.slope(x,y,1,16,8,red);p.r(x-5,y-3,3,2,paper);
}

function wake(p,tap,hat) {
  const {r,box,slope,oval}=p;
  for(const x of [256,268]) {
    r(x,145,5,4,paper);r(x+1,144,3,5,ink);r(x+2,144,1,1,paper);
  }
  if(hat==='helmet') {
    oval(263,133,14,9,honey);box(246,132,34,5,'#fc913b');r(259,124,3,11,paper);
  } else if(hat) {
    slope(263,119,42,2,8,ink);slope(263,127,1,42,8,ink);
    r(276,128,2,12,honey);r(275,137,4,5,honey);r(261,125,5,3,honey);
  }
  heart(p,hat?292:267,124-tap.age*(hat?1:2));
}

function delivery(p,a) {
  // It fits on the spreadsheet. At the bend the driver backs up.
  const {box,r,oval,line}=p;
  const x=115+7*Math.min(a,9,21-a),y=135+(a%2);
  box(x-1,y+1,42,20,ink);r(x,y,25,17,honey);r(x+2,y+2,21,13,'#fff6d8');
  r(x+11,y,3,17,'#e68c48');box(x+26,y+3,14,14,red);r(x+29,y+5,9,6,teal);
  r(x+30,y+5,2,4,paper);r(x+37,y+13,5,3,paper);
  for(const k of [8,33]){oval(x+k,y+20,5,5,ink);oval(x+k,y+20,2,2,paper);}
  if(a>=7) {
    line(x+42,y+5,x+48,y+1,wine,2);r(x+44,y+10,7,2,wine);
  }
}

function flight(p,a,home) {
  const d=home?-1:1;
  const point=i=>[178+d*(7*i-50),125-i*3-38*Math.sin(i*Math.PI/16)];
  for(let i=0;i<a;i++)p.r(...point(i),3,2,wine);
  const [x,y]=point(a);
  for(let i=0;i<=32;i++) {
    const top=-4-Math.round(i/4);
    const bottom=Math.round(i<10?i/2-4:i<18?i-9:9-(i-18)*1.5);
    p.r(x+(i-16)*d,y+top,1,1+bottom-top,i<10?paper:'#fff8df');
  }
  p.line(x-16*d,y-4,x+16*d,y-12,ink);
  p.line(x+16*d,y-12,x+2*d,y+9,ink);
  p.line(x-16*d,y-4,x+2*d,y+9,ink);
  p.line(x-6*d,y+1,x+15*d,y-11,'#746a83',2);
}

function visitor(p,tap) {
  const {r,slope,oval,light}=p;
  const x=(tap.x<140?122:tap.x>212?231:177)+Math.round(Math.cos(tap.age*.38)*7);
  const y=53+Math.round(4*Math.sin(tap.age*.6));
  slope(x,y+5,50,12,105-y,'#80fce368');
  light(x,106,38,'#83fff884');
  oval(x,y-3,12,11,ink);oval(x,y-3,10,9,'#94e6d4');
  r(x-5,y-8,3,6,ink);r(x+3,y-8,3,6,ink);
  oval(x,y+3,23,7,ink);oval(x,y+2,21,5,'#aa8dab');
  r(x-17,y,35,2,paper);
  for(let i=0;i<5;i++) r(x-15+i*7,y+3,4,3,(i+Math.floor(tap.age/2))%5?honey:'#86ffe2');
}

function dayOff(p,tap) {
  const {box,r}=p;
  const k=Math.max(0,Math.min(6,Math.floor((tap.x-126)/15)));
  const x=127+15*k,up=Math.min(46,tap.age*5+5);
  // The cup and clock sit in front of the last two columns.
  const h=k===6?22:k===5?38:49;
  r(x,104,13,h,'#fffbd7');
  for(let i=0;i<4;i++) {
    const b=x+(i-1.5)*up*.65,y=104+13*i-up;
    box(b-1,y+1,15,12,wine,1);r(b,y,13,11,[honey,'#99d6c6','#c2b9ec','#f38961'][i]);
    r(b+3,y+3,6,1,wine);r(b+3,y+6,3,1,wine);
  }
  heart(p,x+7,104+Math.floor(h/2));
}

function forms(p,a) {
  const {r,box}=p;
  // Checking "Other" opens another required field. And another.
  for(let i=0;i<Math.min(4,1+Math.floor(a/2));i++) {
    const x=139+6*i,y=131-i*11;
    box(x,y,78,35,ink);r(x+2,y+1,74,31,paper);r(x+2,y+1,74,7,teal);
    r(x+6,y+3,26,2,paper);r(x+7,y+13,64,14,red);r(x+8,y+14,62,12,'#fff5cf');
    r(x+12,y+16,2,8,wine);r(x+64,y+17,2,6,red);r(x+62,y+19,6,2,red);
  }
}

import { animateDog } from './pet-art.js';
export function animateAfterDesk(p,s,scene,frame,tap) {
  if(scene!=='elsewhere') return;
  const {outside:path,nextLife:end}=s.jobs;
  const {r,light}=p;
  const f=frame%34;
  if(s.flags?.dog) {
    const pet=tap && ((tap.x>236 && tap.x<321 && tap.y>50 && tap.y<170) ||
      path==='inherit' && end==='run' && tap.x>194 && tap.x<247 && tap.y>128 && tap.y<168);
    animateDog(p,278,157,frame,pet?tap:null);
    if(pet) return;
  } else if(f<7) r(286,153-Math.round(3*Math.sin(f/2)),8,3,'#f99e48');
  if(path==='inherit') {
    for(let i=0;i<2;i++) r(112+i*22-f/2,54-f*.5,4+f*.23,2,'#ffecb668');
  } else if(path==='travel' && end!=='home') {
    if(f<13) light(123,62,16,'#fff68e91');
    r(242+f*.3,118,6,1,'#ffebc495');
  } else if(path==='pivot') {
    const x=175+Math.cos(frame*.07)*63,y=112+Math.sin(frame*.07)*14-Math.cos(frame*.07)*6;
    light(x,y,6,'#ffe08578');r(x-1,y-1,3,3,paper);
  } else if(path==='looking') {
    if(end==='wait') light(231,150,8,'#9bffbe73');
    else if(f%17<8) r(148,146,2,8,ink);
  }
  if(!tap) return;
  const {x,y,age:a}=tap;
  if(x>244 && x<316 && y>50 && y<168) return wake(p,tap,y<115?'cap':null);
  if(path==='inherit' && end==='run' && x>194 && x<247 && y>128 && y<168) return wake(p,tap,'helmet');
  if(path==='inherit') delivery(p,a);
  else if(path==='travel') flight(p,a,end==='home');
  else if(path==='pivot') visitor(p,tap);
  else if(path==='care') dayOff(p,tap);
  else if(end==='wait') {
    r(157,146,2,3,ink);r(165,146,2,3,ink);r(160,152,5,1,ink);
    r(159,151,1,1,ink);r(165,151,1,1,ink);
    heart(p,230,106-a*2);
  } else forms(p,a);
}
