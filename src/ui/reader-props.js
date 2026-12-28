// Small objects whose appearance is paid for by a previous scene.
// Every drawing uses the room's 360-pixel grid. No simulation RNG here.
const ink='#12152a',paper='#ffe8b7',ochre='#ca784c',honey='#ffd56f',green='#8eeb85',mint='#84e1cf';

export function campusMap(p,x,y) {
  const {r,line,oval,type}=p;
  r(x+2,y+2,37,33,'#281d3a');r(x,y,37,33,paper);
  for(const [a,b,w,h] of [[2,2,9,7],[15,2,8,7],[25,3,7,5],[2,11,6,9],[13,13,16,6],[12,24,7,7],[23,24,12,6]])
    r(x+a,y+b,w,h,'#76a99b');
  line(x,y+21,x+33,y+10,'#b18558',2);line(x+8,y+30,x+15,y+2,'#b18558',2);
  r(x+20,y,1,33,'#a46b5959');r(x,y+15,37,1,'#a46b5959');
  oval(x+23,y+17,10,7,'#a83338');oval(x+23,y+17,8,6,paper);
  type(x+18,y+15,'214',ink);
  line(x+15,y+23,x+27,y+26,'#bd493b');r(x+13,y-2,12,5,'#fff5bdaa');
}

// An original little ceramic good-luck charm. Only appears after the
// committee has made the title official.
export function tinyDoctor(p,x,y) {
  const {r,box,oval,line,slope}=p;
  oval(x,y,14,2,'#171a34');
  box(x-11,y-13,23,14,ink,3);box(x-10,y-12,21,12,'#329567',3);
  box(x-10,y-12,19,8,green,3);box(x-6,y-5,13,5,'#ffe898',2);
  for(const dx of [-6,6]) {
    oval(x+dx,y-12,5,5,ink);oval(x+dx,y-12,4,4,green);oval(x+dx,y-12,3,3,'#fefbd2');
    oval(x+dx+1,y-12,1,2,ink);r(x+dx,y-14,1,1,'#ffffff');
    box(x+dx*2-2,y-3,6,4,ink);box(x+dx*2-1,y-2,4,2,green);
  }
  r(x-3,y-7,7,1,ink);r(x-4,y-8,1,1,ink);r(x+4,y-8,1,1,ink);
  r(x-9,y-7,3,1,'#ee887b');r(x+7,y-7,3,1,'#ee887b');
  slope(x-1,y-23,24,2,4,ink);slope(x-1,y-19,4,24,4,ink);
  line(x-11,y-20,x,y-23,'#8482ae');line(x,y-23,x+10,y-19,'#7775a0');
  r(x+10,y-19,1,8,honey);r(x+10,y-13,3,4,'#ffb250');
}

export function admissionsScreen(p,subject) {
  const {r,type,box,line}=p;
  r(140,120,77,46,'#192e50');r(140,120,77,7,'#4e8e94');
  if(subject==='statement') {
    type(143,121,'SOP.TEX',paper);
    for(let i=0;i<2;i++) {
      const x=150+i*27;
      r(x+2,131,23,32,'#1c1732');r(x,130,23,31,paper);
      r(x+3,133,10,2,ochre);
      for(let j=0;j<7;j++)r(x+3,138+j*3,17-(i+j)%3*3,1,'#91605a');
    }
    const red='#e05349';
    line(151,138,169,136,red);line(152,140,169,138,red);line(197,134,203,132,red);
    box(201,130,11,9,'#fe8468');r(204,133,6,1,paper);r(204,135,4,1,paper);
  } else {
    type(143,121,'LETTERS   2/3',paper);
    for(let i=0;i<3;i++) {
      const y=131+i*11;
      r(148,y,8,8, i===2?honey:mint);r(149,y+1,6,6,'#253153');
      if(i<2) {line(149,y+4,151,y+6,mint);line(151,y+6,156,y+1,mint);}
      r(161,y+2,24-i*4,2,paper);r(161,y+6,32-i*4,1,'#7096ae');
      if(i<2) r(198,y+3,7,1,mint);
      else type(199,y+2,'?',honey);
    }
  }
}

export function caseCover(p,drop) {
  const {r,line,box,type,oval}=p;
  const x=94,y=65+Math.round(drop*201);
  box(x,y,172,151,ink,5);box(x+1,y+1,170,148,'#bd6e47',5);
  box(x+2,y+2,168,139,'#f6bb71',4);
  for(let i=0;i<5;i++) r(x+3,y+10+i*21,166,1,'#c6754422');
  r(x+1,y+138,170,4,'#dc8248');
  for(const offset of [2,3]) {
    line(x+offset,y+5,x+87,y+50+offset,'#955246');
    line(x+170-offset,y+5,x+87,y+50+offset,'#955246');
  }
  for(const spot of [49,71]){
    oval(x+86,y+spot,9,9,'#9b4339');oval(x+86,y+spot,7,7,'#da5940');
    oval(x+86,y+spot,3,3,honey);
  }
  line(x+80,y+46,x+91,y+75,paper);line(x+80,y+74,x+91,y+47,paper);
  box(x+41,y+95,90,25,'#f4db9d');
  type(x+48,y+101,'APPLICANT',ink,2);type(x+120,y+101,'?',ochre,2);
  r(x+49,y+114,73,2,'#b66947');
}
