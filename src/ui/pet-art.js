// The corner of the stack is just big enough for a dog with very short legs.
const ink='#201932',umber='#753d42',tan='#ba6846',honey='#efaa57';
const cream='#ffe3a3',white='#fff4d5',coral='#f77370';

function paw(p,x,y) {
  p.box(x,y,10,6,ink,1);p.box(x+1,y,8,5,cream,1);
  p.r(x+1,y+1,7,2,white);
  p.r(x+3,y+3,1,2,honey);p.r(x+6,y+3,1,2,honey);
}

function face(p,x,y,awake,happy=false,lift=0,look=0) {
  const {box,r}=p;
  // Broad ears follow the cheeks down to the table. The patch stops just
  // short of the blaze, so the two eyes stay readable even on a phone.
  for(const d of [-1,1]) {
    const a=x+d*12;
    box(a-3,y-7,7,15,ink);box(a+d-4,y-3,9,13+lift,ink);
    box(a-2,y-6,5,13,umber,1);box(a+d-3,y-2,7,11+lift,umber);
    r(a-1,y-5,3,11,tan);r(a+d-2,y,5,6+lift,tan);r(a+d,y-2,2,4,honey);
  }
  box(x-9,y-9,19,16,ink);r(x-7,y-8,15,12,cream);
  box(x-11,y-10,23,20,ink,5);box(x-10,y-9,21,18,cream,4);
  box(x-9,y-8,17,13,white,4);
  box(x+1,y-8,9,13,honey,3);r(x+4,y-7,5,2,tan);
  for(const a of [x-6+look,x+6+look]) {
    if(awake && !happy) {
      box(a-2,y-2,5,6,ink,1);r(a-1,y-2,2,2,white);r(a+1,y+2,1,1,tan);
    } else {
      r(a-2,y,5,1,ink);
      for(const d of [-2,2])r(a+d,y+(happy?1:-1),1,1,ink);
    }
    if(awake)r(a-2,y+4,4,2,coral);
  }
  box(x-6,y+3,13,6,white);
  r(x-3,y+3,7,3,ink);r(x-2,y+6,5,1,ink);r(x-2,y+3,2,1,'#96808b');
  r(x,y+7,1,2,umber);r(x-2,y+8,5,1,umber);
  if(awake) {box(x-2,y+8,5,5,ink,1);r(x-1,y+8,3,4,coral);r(x,y+8,1,2,'#b64461');}
}

export function dog(p,x,y) {
  const {r,box,oval}=p;
  oval(x,y,32,4,ink);
  oval(x+7,y-8,22,11,ink);oval(x+7,y-8,20,10,cream);
  oval(x+7,y-9,19,8,white);oval(x+15,y-9,11,7,honey);
  oval(x+18,y-8,8,5,tan);r(x+12,y-15,7,2,cream);
  box(x+11,y-7,15,10,ink,3);box(x+12,y-7,13,8,honey,3);
  paw(p,x+7,y-3);
  box(x-5,y-15,11,14,ink,3);box(x-6,y-14,11,12,'#339693');
  r(x+2,y-12,2,6,'#80e5bf');box(x,y-7,7,7,ink);box(x+1,y-6,5,5,'#ffb833',1);
  r(x+2,y-6,2,2,white);
  paw(p,x-26,y-3);paw(p,x-14,y-3);
  face(p,x-15,y-12,false);
}

function wag(p,x,y,phase,lift) {
  const a=x+26,b=y-8;
  const u=a+6+Math.round(Math.sin(phase)*5),v=b-lift;
  for(const [w,c,d] of [[7,ink,0],[5,honey,1]]) {
    p.line(a-4+d,b+d,u+d,v+6+d,c,w);
    p.line(u+d,v+6+d,u-2+d,v+d,c,w);
  }
  p.box(u-1,v+1,5,6,white,1);
}

function heart(p,x,y) {
  p.r(x-5,y-3,4,3,coral);p.r(x+1,y-3,4,3,coral);
  p.slope(x,y,1,12,6,coral);p.r(x-4,y-2,2,2,white);
}

function fetchToy(p,x,y,a,letter) {
  const {box,r,line,oval}=p;
  const t=Math.max(0,1-a/5,(a-11)/5);
  x-=Math.round(t*23);y-=Math.round(Math.sin(t*Math.PI)*18+t*3);
  if(letter) {
    // Somebody took the top sheet off the stack for you.
    box(x-11,y-1,23,14,ink,1);r(x-10,y,21,12,cream);
    line(x-10,y+10,x+1,y+1,tan);line(x+10,y+10,x,y+1,tan);
    p.slope(x,y,1,21,8,white);
    line(x-10,y,x,y+7,tan);line(x+10,y,x,y+7,tan);
    r(x-2,y+5,5,4,'#d94c57');r(x-1,y+5,2,1,coral);
  } else {
    oval(x,y+3,7,7,ink);oval(x,y+3,6,6,'#76af45');oval(x-1,y+2,5,5,'#c7e749');
    for(let i=0;i<9;i++)r(x-3+Math.round(Math.sin(i*.65)*2),y+i-1,2,1,white);
    r(x+1,y,3,2,white);
  }
}

function cap(p,x,y,a) {
  p.box(x-11,y+2,23,7,ink);
  p.slope(x,y-6,37,2,7,ink);p.slope(x,y+1,2,37,6,ink);
  p.line(x-12,y,x,y-4,'#646085');
  p.line(x,y,x+14,y+1,honey);
  const u=x+14+Math.round(3*Math.sin(a*.7));
  p.line(x+14,y+1,u,y+9,cream);p.box(u-1,y+9,4,5,honey,1);
}

export function animateDog(p,x,y,frame,tap) {
  const a=tap?.still?5:tap?.age;
  if(!(a>=0 && a<16)) {
    const f=frame%62;
    if(f<14) p.r(x+1,y-18,10,1,white);
    if(f>=39 && f<50) wag(p,x,y,f*.6,5+Math.round(5*Math.sin((f-39)*.3)));
    if(f>=43 && f<47) face(p,x-15,y-12,true);
    return;
  }
  const up=Math.min(a,3,15-a),cx=x-15,cy=y-12-up;
  const gift=tap.count%3;
  wag(p,x,y,a*1.1,10+up*2);
  face(p,cx,cy,true,a>=7 && a<=11,up,gift && (a<4||a>11)?-1:0);
  if(gift===0) cap(p,cx,cy-14,a);
  else fetchToy(p,cx,cy+9,a,gift===2);
  heart(p,x+Math.round(3*Math.sin(a*.6)),y-27-a*2);
}
