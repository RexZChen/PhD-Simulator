// Little still lifes from the student's receipts. The printed frame shows
// both till keys and a full receipt even with motion switched off.
const ink='#181438',plum='#412454',paper='#fff1cc',sun='#ffcb59',lime='#cbfa76';
const rose='#ff736f',coral='#e94b52',peach='#ffac7c',mint='#85ebcd',sea='#2c9297';

function heart(p,x,y) {
  p.box(x-10,y,10,8,coral);p.box(x,y,10,8,coral);
  p.slope(x,y+6,1,20,11,coral);p.r(x-7,y+2,4,2,paper);
}

function sofa(p,t,caller) {
  const {box,r,oval,slope,light,line}=p;
  // Standing lamp, matching pair of cushions, the old woven throw.
  r(65,49,6,95,ink);r(66,53,2,91,peach);oval(68,147,21,5,ink);oval(67,145,16,3,peach);
  light(68,54,39,'#ffd57c77');oval(68,56,11,6,paper);
  slope(68,21,53,30,35,ink);slope(68,23,47,26,32,sun);slope(64,23,28,16,30,paper);
  r(43,53,51,3,rose);r(53,56,1,18,peach);oval(53,74,2,3,sun);
  for(const x of [100,264]) {box(x,134,18,20,ink);r(x+3,141,11,10,'#863d46');}
  box(87,55,204,81,ink,11);box(90,57,198,75,'#ad3c52',10);
  for(const x of [93,190]) {
    box(x,58,95,55,peach,8);box(x,61,95,51,rose,8);
    box(x+3,66,92,44,coral,8);box(x+6,63,82,32,rose,7);
    for(const a of [27,68]) {oval(x+a,82,5,4,peach);oval(x+a,80,5,4,coral);r(x+a-1,79,3,2,'#ac3a50');}
    box(x,103,96,23,ink,6);box(x+2,105,92,18,coral,5);box(x+3,105,90,10,peach,4);
    r(x+6,108,84,5,rose);
  }
  box(89,124,201,21,ink,4);box(92,126,194,16,'#a23855',4);r(98,126,182,4,coral);
  for(const x of [74,257]) {
    box(x,92,48,53,ink,8);box(x+3,95,42,47,'#bc3a50',6);
    box(x+4,95,37,42,rose,5);box(x+3,94,42,12,peach,5);
    r(x+6,100,35,5,rose);r(x+7,96,23,2,paper);
  }
  box(125,54,44,52,sea,3);r(126,54,34,48,mint);r(128,55,4,48,paper);
  slope(145,102,51,35,11,mint);r(120,113,51,27,sea);r(122,113,45,21,mint);
  for(const x of [135,151]) {line(x-4,83,x+3,76,sea,3);line(x+4,76,x+11,83,sea,3);}
  for(const y of [62,66,120,125])r(y<100?126:121,y,y<100?33:47,2,sea);
  for(let i=0;i<8;i++)r(123+i*6,133,3,7+i%3,paper);
  // A phone propped up on the arm nearest the TV.
  light(275,80,36,'#96fcff58');oval(277,98,21,4,'#ac424b');
  box(258,43,38,56,ink,4);box(261,46,32,49,mint,3);
  box(262,47,30,47,sea,2);r(271,46,12,3,ink);
  box(263,78,28,16,rose,6);caller(277,68);
  box(263,85,28,9,ink);box(274,87,7,5,coral,1);
  for(let i=0;i<3;i++) {
    const h=4+Math.round(Math.sin(3*t+i*1.6)*3);
    r(301+i*5,69-Math.floor(h/2),3,h,mint);
  }
}

function register(p,t) {
  const {r,box,slope,oval}=p;
  r(232,57,17,30,ink);r(235,65,4,16,sea);
  box(204,28,77,39,ink,6);box(207,31,71,33,mint,4);
  box(210,34,65,27,'#184355',3);p.type(220,40,'0.00',lime,3);
  r(216,38,2,5,sea);r(213,45,2,3,sea);
  box(85,67,190,75,ink,6);box(88,69,184,70,sea,5);
  slope(180,71,217,180,51,ink);slope(180,72,210,175,48,mint);
  box(71,117,218,36,ink,5);box(74,119,212,31,sea,4);
  box(78,123,204,23,ink,3);box(80,125,200,18,'#42617b',3);
  r(83,126,191,2,'#7798a1');box(159,132,42,7,ink);r(162,132,36,3,paper);
  for(const x of [93,255]) {oval(x,135,5,5,ink);oval(x,134,3,3,sun);r(x,133,1,4,ink);}
  // Two keys to the right of the number pad. The reply follows the question.
  box(170,76,94,40,sea,4);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++) {
    const x=176+i*13-j*2,y=80+j*11;
    box(x,y,11,10,ink,1);box(x+1,y,9,7,paper,1);r(x+3,y+1,4,2,'#bf785a');
  }
  for(const [x,c,a] of [[232,sun,.8],[251,rose,2.1]]) {
    const d=Math.abs(t-a)<.2?3:0;
    box(x-3,82,18,30,ink,3);box(x-2,82+d,16,25,c,2);
    r(x+1,84+d,10,3,paper);r(x+2,99+d,9,3,plum);
    r(x+3,93+d,2,3,plum);r(x+8,93+d,2,3,plum);
  }
  box(90,89,75,27,sea,5);box(95,94,65,13,ink);
  const y=20+Math.round(2*Math.sin(t*2));
  r(101,y+4,54,99-y,ink);r(104,y+4,48,96-y,paper);
  box(98,y,57,13,ink,4);box(100,y+2,52,10,peach,3);r(106,y+2,44,10,paper);
  r(104,89,48,7,'#efc097');r(104,96,48,3,'#da8982');
  heart(p,128,y+12);
  for(const [i,w] of [19,26,14].entries()) {r(110,y+33+i*5,w,2,'#b76767');r(139,y+33+i*5,7,2,plum);}
  for(let i=0;i<14;i++)r(109+i*3,y+53,1+i%2,8,plum);
  r(94,111,12,2,lime);
}

function parcel(p,t) {
  const {r,box,oval,slope,line}=p;
  // A second use for the same cardboard, this time full of snacks.
  box(97,44,166,107,ink,3);r(100,47,160,79,'#8e4351');
  slope(180,24,164,148,25,ink);slope(180,26,158,144,21,peach);
  r(166,26,28,21,sun);
  for(const [x,y,c] of [[122,59,rose],[158,38,mint],[220,46,sun]]) {
    box(x-21,y,47,57,ink,4);r(x-18,y+3,41,50,c);
    for(let i=0;i<6;i++) r(x-17+i*7,y,4,5,c);
    r(x-17,y+6,39,2,paper);r(x-13,y+11,5,33,'#fff5ce68');
    oval(x+3,y+27,15,14,paper);oval(x+3,y+26,12,11,'#cc7648');
    for(const [u,v] of [[-2,-5],[6,-4],[2,4],[9,1],[-5,1]])r(x+u,y+v+26,3,3,'#73354b');
  }
  box(169,67,41,55,ink,5);r(172,69,35,50,coral);r(174,77,31,32,paper);
  box(167,60,45,13,ink);box(169,62,41,9,'#568be7');r(172,63,28,2,mint);
  for(const d of [-1,1]) {
    const x=180+d*81;
    slope(x+d*5,50,19,4,34,ink);slope(x+d*8,53,16,2,30,peach);
    for(let j=0;j<49;j++) {
      const top=84+Math.floor(j/4);
      r(x+d*j,top,1,39,ink);
      if(j<46) {
        r(x+d*j,top+3,1,33,'#e98748');
        r(x+d*j,top+3,1,3,sun);
        r(x+d*j,top+29,1,7,'#c45b42');
      }
    }
    line(x+d*20,106,x+d*35,110,peach,2);
  }
  box(95,84,170,70,ink);r(98,87,164,64,'#dc7846');r(98,87,150,60,peach);
  r(98,89,162,4,sun);r(166,87,28,63,sun);r(170,87,5,62,paper);
  // The lifted corner reveals the old address.
  box(126,95,97,46,'#ab5248');r(127,96,94,43,'#e5a56f');
  for(let i=0;i<5;i++)line(136+i*5,130,140+i*5,124,plum,2);
  r(134,134,29,1,plum);
  const fold=29+Math.round(Math.sin(t)*3);
  for(let j=0;j<43;j++) {
    const dx=Math.max(0,fold+j-42);
    r(128+dx,95+j,93-dx,1,paper);
    if(dx) r(128+dx,95+j,fold-dx+1,1,mint);
  }
  for(let i=0;i<13;i++)r(133+i*3,101,1+i%2,9,ink);
  for(const x of [168,200])r(x,123,x===168?26:14,3,sea);
  r(168,129,40,2,sea);r(134,113,22,2,plum);
  heart(p,199,100);
  r(232,125,10,2,plum);r(232,129,6,2,plum);
}

export function familyGift(p,id,t,caller) {
  p.oval(180,86,131,69,'#145358');p.oval(180,86,120,63,'#196062');
  for(const [x,y] of [[56,73],[88,37],[267,26],[300,57],[316,114],[43,118]]) {
    const k=3+Math.round(1.5*Math.sin(t*2+x));
    p.r(x-k,y,2*k+1,1,mint);p.r(x,y-k,1,2*k+1,sun);p.r(x-1,y-1,3,3,paper);
  }
  p.oval(180,149,137,14,'#14283d');p.oval(180,148,122,10,ink);
  if(id==='sofa') sofa(p,t,caller);
  if(id==='till') register(p,t);
  if(id==='parcel') parcel(p,t);
}

export function dinnerForTwo(p,t) {
  const {r,slope,oval,line}=p;
  for(const d of [-1,1]) {
    const x=180+d*59;
    oval(x,125,27,6,'#a54845');oval(x,125,17,4,ink);
    slope(x,102,29,60,23,ink);slope(x,102,26,55,23,paper);
    slope(x,112,30,41,8,sea);slope(x,114,31,36,3,mint);
    oval(x,102,30,9,ink);oval(x,102,27,7,paper);oval(x,103,25,5,'#c96136');
    for(let i=0;i<4;i++)line(x-17+i*5,105,x-12+i*5,100,sun,2);
    oval(x+10,102,7,5,paper);oval(x+10,102,4,3,sun);
    for(const u of [-15,0,17])r(x+u,103+u%3,4,2,'#478547');
    for(const i of [0,4])line(x+d*(16+i),101,x+d*(29+i*2),81,plum,2);
    for(let i=0;i<8;i++) {
      const a=Math.round(2*Math.sin(i*.65+t*2+d));
      r(x-4+a,93-2*i,3,2,'#fff9d079');r(x+4-a,93-i,2,1,'#fff9d0ad');
    }
  }
  // The boat is folded from a receipt, with a little of the barcode left.
  oval(180,138,29,5,'#b94b42');
  slope(180,102,43,1,30,ink);slope(180,105,37,1,27,paper);
  for(let i=0;i<24;i++)r(180,107+i,1+Math.floor(i*.65),1,'#f8bc99');
  slope(180,117,35,71,23,ink);slope(180,120,32,60,17,paper);
  for(let i=0;i<14;i++) r(180-i,122+i,2*i+1,1,mint);
  for(let i=0;i<6;i++)r(156+3*i,122,1+i%2,4,sea);
  r(176,132,8,2,sea);
}
