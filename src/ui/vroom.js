// Six cameras, five colleagues and a chair. The room belongs to the candidate.
// Draw in whole pixels, cropping the edges of each feed on narrower monitors.
const ink='#101327',shell='#20233e',cream='#fff0ce',coral='#ff7978',live='#83f7ba';
const skin=['#a76246','#d89368','#f6bc89','#d38b66','#ffd19f','#975639'];
const hair=['#291e31','#e5d7c6','#a04538','#50506a','#22213b','#32213b'];
const suits=['#b44962','#32476b','#247375','#614062','#4b5571','#35647a'];

function monitor(height) {
  // Very short screens get a single filmstrip under the phone buttons.
  // Very tall ones lose the sides of the desk to object-fit:cover.
  const strip=height<162, cols=strip?6:height>484?2:3;
  const visible=360*Math.min(1,336/height);
  const w=strip?54:Math.max(52,Math.min(78,2*Math.floor((visible-66)/(2*cols))));
  const h=strip?42:cols===2?46:Math.min(54,2*Math.floor((height-78)/4));
  const width=cols*w, total=h*6/cols;
  const x=180-width/2-(height>336?7:0);
  const clearance=strip?6:Math.max(0,(192-height)/2);
  const mid=height>336?72:Math.round(126+(240-height)*(height>240 ? .56 : .26)+clearance);
  return {x,y:mid-total/2,w,h,width,total,cols};
}

function apartment(p,a) {
  const {r,line,grad,oval,light,n,box,slope}=p;
  const desk=a.y+a.total+10, horizon=a.y-21;
  r(0,-96,360,338,grad(-96,desk+96,['#0d1535','#2a3470','#8c709c','#f89d84']));
  for(let i=0;i<60;i++) r(n(360),n(horizon+94)-96,1,1,'#ffefe59a');
  const tall=a.y<22, moon=tall?-70:horizon-17, mx=tall?245:190;
  light(mx,moon,53,'#8997fa84');oval(mx,moon,12,12,cream);oval(mx-5,moon-4,11,11,'#303970');
  for(let i=0;i<2;i++) for(let x=-3;x<360;x+=21) {
    const y=Math.min(desk,horizon+n(50)+42*i), c=i?shell:'#393c65';
    r(x,y,21,desk-y,c);r(x+3,y-4,8,4,c);
    if(n(7)===2) {r(x+9,y-20,1,20,c);r(x+9,y-20,1,2,coral);}
    for(let j=0;j<7;j++) for(let k=0;k<3;k++) {
      if(n(3)===0) r(x+3+5*k,y+j*8+5,3,4,n(5)?'#7e82bc':'#ffc17b');
    }
  }
  for(const x of [25,139,303]) {r(x,-96,9,306,ink);r(x+1,-96,2,306,'#373559');}
  r(0,horizon-42,360,7,ink);r(0,horizon-41,360,1,'#414767');
  r(0,desk-20,360,22,ink);r(0,desk-20,360,2,'#705a78');
  r(0,desk,360,240-desk,grad(desk,66,['#6f4052','#3f2941','#211d39']));
  for(let i=0;i<20;i++) r(n(357),desk+n(61),20+n(58),1,'#e0817547');
  const lamp=Math.min(78,a.x-20), head=a.y+26;
  if(lamp>20) {
    line(12,desk+6,3,head+27,ink,6);line(3,head+28,lamp-8,head,ink,5);
    oval(5,head+28,5,5,'#885266');oval(5,head+28,2,2,ink);
    box(1,desk+5,38,7,ink);
    oval(lamp,head+15,9,8,'#ffe4a0');slope(lamp,head,40,16,16,'#ba4c43');
    slope(lamp-5,head+1,19,7,15,'#ed7951');r(lamp-20,head+15,40,3,'#ffb45c');
    light(lamp,head+18,79,'#ffac5277');light(lamp,head+20,29,'#ffe691b9');
  }
  light(180,desk,127,'#7ebeff65');
  oval(180,desk+27,159,14,'#170f2966');
}

function mug(p,x,y) {
  const {box,r,oval}=p;
  box(x+6,y-16,12,12,cream);box(x+9,y-14,6,8,'#775263');
  box(x-11,y-20,22,21,'#e4b59f',3);r(x-6,y-19,13,19,cream);r(x-5,y-12,9,5,'#6180a6');
  oval(x,y-20,10,3,cream);oval(x,y-20,8,2,'#633548');r(x-5,y-20,6,1,'#b56348');
}

function computer(p,a) {
  const {r,box,slope,line,oval}=p;
  const {x,y,width:w,total:t}=a, cx=x+w/2, bottom=y+t+20;
  box(x-10,y-13,w+20,t+35,ink,5);box(x-9,y-13,w+18,t+33,'#737b9b',5);
  box(x-8,y-11,w+16,t+30,shell,4);
  r(x-4,y-13,w+8,1,'#bcbdd1');r(x-9,y-7,1,t+20,'#ffc397');
  box(cx-10,y-10,20,6,ink);oval(cx,y-7,2,2,'#415477');r(cx,y-8,1,1,'#9ccfef');
  r(cx+6,y-8,2,2,live);r(x-2,y-2,w+4,t+4,ink);
  for(const [u,c] of [[-28,'#b9cadf'],[-14,'#b9cadf'],[0,'#ff6960'],[14,'#b9cadf'],[28,'#b9cadf']]) {
    const px=cx+u, py=bottom-13;
    if(u===0) {
      box(px-7,py-2,15,10,c);r(px-4,py+1,9,2,cream);r(px-4,py+3,2,2,cream);r(px+3,py+3,2,2,cream);
    } else if(u===-28) mic(p,px,py+2,c);
    else if(u===-14) {r(px-4,py,6,5,c);r(px+3,py,2,5,c);r(px+2,py+1,1,3,c);}
    else if(u===14) {box(px-4,py-1,9,7,c,1);line(px-3,py+6,px,py+4,c);}
    else for(let j=-1;j<2;j++) r(px-1+j*3,py+2,2,2,c);
  }
  slope(cx,bottom,w+60,w+16,27,'#828baa');slope(cx,bottom,w+56,w+15,25,'#4e5476');
  const keys=Math.floor(w/18);
  for(let j=0;j<4;j++) for(let i=-keys;i<keys;i++)
    r(cx+i*9-j%2*4,bottom+3+j*4,8,3,ink);
  r(cx-23,bottom+20,46,5,'#373e5b');r(x-30,bottom+26,w+60,3,ink);
  if(w<300) {
    const edge=x+w+22;
    oval(edge+4,bottom+13,22,5,'#180f2b88');mug(p,edge,bottom+12);
    r(x-26,bottom-12,23,19,'#ffbf6c');r(x-24,bottom-8,18,1,'#ab6057');
    r(x-24,bottom-5,14,1,'#ab6057');r(x-24,bottom-2,17,1,'#ab6057');
  }
}

function mic(p,x,y,c) {
  const {r}=p;
  r(x-1,y-4,3,5,c);r(x-3,y-1,1,3,c);r(x+3,y-1,1,3,c);
  r(x-2,y+2,5,1,c);r(x,y+3,1,1,c);r(x-2,y+4,5,1,c);
}

function office(p,i) {
  const {r,line,grad,oval,slope}=p;
  const [a,b]=[['#85495c','#de8656'],['#195357','#6abeb5'],['#9773a6','#ffc09d'],
    ['#60709b','#a6c8dc'],['#a27363','#ffd39c'],['#424777','#7998dc']][i];
  r(-39,-27,78,54,grad(-27,54,[a,b]));
  if(i===0 || i===5) {
    for(let y=-6;y<=23;y+=21) {
      r(-39,y,78,3,'#3f2a4b');
      for(let j=0;j<16;j++) {
        const h=10+(j*7+i+y)%9;
        r(j*5-39,y-h,4,h,['#623958','#e09d63','#3c4259','#ae5a60','#598584'][(i+j*3)%5]);
        r(j*5-39,y-4,4,1,'#ffecbe88');
      }
    }
  } else if(i===1) {
    r(-39,-20,78,41,'#24394e');r(-39,-19,78,37,'#285455');r(-39,18,78,2,'#d7ad79');
    for(let j=-1;j<2;j++) {
      line(15+j*6,7,23+j*6,-9,'#a4cbbd');line(23+j*6,-9,32,1,'#a4cbbd');
    }
    for(let j=0;j<5;j++) r(-35+j*3,-11,2,1+(j*7)%10,'#98d4c3');
    r(20,16,6,2,cream);
  } else if(i===2) {
    r(-32,-22,27,19,'#604973');r(-30,-20,23,15,'#fce5cc');
    slope(-24,-17,13,1,11,'#eb815e');slope(-17,-18,18,1,12,'#89537c');
    r(27,0,2,24,shell);slope(28,-9,20,11,12,'#ffe896');
  } else if(i===3) {
    r(-36,-27,47,51,'#fae2cf');r(-34,-26,43,44,'#88c8e3');
    for(let j=0;j<4;j++) r(-34,-19+j*8,43,2,'#bbdde5');
    r(-23,-26,2,44,cream);
    for(let j=0;j<4;j++) oval(24+j%2*4,-6+j*5,6,4,j%2?'#427180':'#275265');
    r(20,10,14,10,'#c47866');
  } else {
    for(let j=0;j<2;j++) {
      const x=j*44-29;
      r(x,-20,16,19,'#664158');r(x+1,-19,14,17,cream);r(x+4,-15,8,2,'#ad7774');
      r(x+4,-11,6,1,'#ad7774');r(x+9,-8,3,3,'#c65652');
    }
  }
}

function colleague(p,i) {
  const {r,box,oval,line,slope}=p;
  const face=skin[i],cap=hair[i];
  if(i===0) oval(4,-16,8,6,cap);
  if(i===2 || i===3) {box(-14,-13,28,30,cap,6);oval(0,-9,13,10,cap);}
  if(i===4) {oval(0,-6,16,15,ink);oval(0,-6,14,13,'#caa7ff');}
  slope(0,11,56,17,17,suits[i]);slope(0,11,2,16,16,'#ffe2c7');
  r(-5,7,11,8,face);r(-5,9,11,4,'#60233d50');
  if(i===1) {slope(0,15,7,3,12,'#9b3b57');r(-2,14,5,3,'#d35c5d');}
  if(i===5) {r(-7,13,15,7,'#b43651');r(-2,14,5,5,'#ff746d');}
  if(i===0) for(let j=-3;j<=3;j++) r(j*3,20-Math.abs(j)*2,2,2,cream);
  if(i===3) {line(-7,11,3,17,'#e47362',5);line(7,11,-4,18,'#ffb566',5);}
  oval(0,-5,13,14,cap);
  for(const x of [-12,12]) oval(x,1,2,4,face);
  box(-11,-12,23,22,face,4);box(-8,5,17,7,face,3);
  r(8,-7,4,13,'#63203929');r(-10,-5,1,8,'#ffe7c661');
  if(i===5) {oval(0,-8,11,9,face);r(-5,-14,5,1,'#fec393bb');}
  else if(i===1) {
    oval(-3,-15,9,4,cap);r(-9,-17,9,1,cream);r(-10,6,3,4,cap);r(8,6,3,4,cap);
    oval(0,10,8,4,cap);r(-9,6,19,3,cap);
  } else if(i===2) {
    for(let j=-2;j<=2;j++) oval(j*5,-14+Math.abs(j),5,5,cap);
    r(-6,-18,7,1,'#eb8664');r(-13,5,2,2,cream);r(12,5,2,2,cream);
  } else {
    oval(i===3?5:-5,-12,8,5,cap);r(-7,-16,7,2,i===3?'#cec3c9':'#6d4b68');
    if(i===3) {r(9,-12,3,7,'#ada7bc');r(-12,-11,3,6,'#ada7bc');}
    if(i===4) for(const x of [-16,12]) {box(x,-5,5,10,ink);r(x+1,-4,2,7,'#cba5fc');}
  }
  for(const x of [-5,5]) {
    if(i===0 || i===3 || i===5) {
      const rim=i===0?'#802c4e':shell;
      box(x-5,-5,11,8,rim);r(x-4,-4,9,6,'#cbe8e9');r(x-3,-4,3,2,'#fff5db');
      r(-1,-3,3,1,rim);
    } else r(x-2,-6,5,1,i===1?cream:ink);
    r(x-1,-2,3,4,ink);r(x-1,-2,1,1,cream);
  }
  r(0,2,2,2,'#74334585');r(-3,6,6,1,ink);
  if(i===1) {r(-2,6,4,3,'#60203e');r(-2,6,4,1,cream);}
  if(i===2 || i===3) {r(-4,5,2,1,ink);r(2,5,2,1,ink);}
  if(i===4) {line(14,3,11,8,ink);r(6,7,6,3,ink);r(7,7,3,1,'#cac9e4');}
  if(i===5) {r(-6,5,13,3,cap);r(-2,7,5,1,cream);}
  if(i===0 || i===2) {r(-9,3,4,2,'#dc606b');r(6,3,4,2,'#dc606b');}
}

function kitten(p,x,y) {
  const {oval,r,slope,line}=p;
  for(const d of [-1,1]) {
    slope(x+7*d,y-13,11,2,10,'#ce6944');slope(x+7*d,y-11,6,1,8,'#ffb2a1');
  }
  oval(x,y,12,8,'#ffaf55');oval(x,y+5,9,4,cream);
  for(const d of [-1,1]) {
    r(x+d*5-1,y-2,3,4,ink);r(x+d*5-1,y-2,1,1,cream);
    line(x+d*7,y+3,x+d*14,y+1,ink);line(x+d*7,y+4,x+d*14,y+5,ink);
    r(x+d*3-1,y-7,2,3,'#c05b3a');
  }
  r(x-1,y-8,3,5,'#c05b3a');r(x-1,y+2,3,2,'#b85550');
}

function camera(p,a,i) {
  const {ctx}=p;
  const x=a.x+(i%a.cols+.5)*a.w, y=a.y+(Math.floor(i/a.cols)+.5)*a.h;
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.rect(-a.w/2+2,-a.h/2+2,a.w-4,a.h-4);ctx.clip();
}

function mute(p,x,y) {
  p.box(x-6,y-6,13,13,'#1c1732cf');
  mic(p,x,y,coral);p.line(x-4,y-4,x+4,y+4,ink,2);p.line(x-4,y-4,x+4,y+4,coral);
}

export function paintVroom(p,s,height=240) {
  const a=monitor(height);
  apartment(p,a);computer(p,a);
  const x=10-a.w/2,y=a.h/2-10;
  for(let i=0;i<6;i++) {
    if(i===1) p.box(a.x+a.w,a.y,a.w,a.h,live);
    camera(p,a,i);office(p,i);colleague(p,i);
    if(i===2) kitten(p,-x-3,y+3);
    if(i===4) {
      p.box(-17,y+2,35,7,ink);
      for(let k=-3;k<=3;k++) p.r(k*4,y+4,3,1,'#9ea2cd');
      p.oval(-8,y+1,5,2,skin[i]);p.oval(9,y+1,5,2,skin[i]);
    }
    if(i===1) {
      p.box(x-6,y-6,13,13,ink);
      for(let j=-1;j<=1;j++) p.r(x+3*j-1,y-4+2*Math.abs(j),2,8-4*Math.abs(j),live);
    } else mute(p,x,y);
    p.ctx.restore();
  }
}

// The armchair member, the chair, the chair's cat, coffee, minutes, Wi-Fi.
function reply(p,i,w,h,age) {
  const {r,line,oval,box,type}=p;
  const x=w/2-12, up=Math.min(age+1,4,16-age), bob=Math.round(Math.sin(age*.65)*2);
  const y=(4-up)*5+bob;
  if(i===0) {
    const u=x+bob;
    line(x-7,24,u,y+3,suits[i],6);oval(u,y-1,5,6,skin[i]);
    for(let j=-2;j<2;j++) r(u+j*3,y-10+Math.abs(j),2,8,skin[i]);
    line(u-8,y+1,u-2,y+2,skin[i],3);
    line(u-7,y-12,u-10,y-15,cream,2);line(u+5,y-12,u+8,y-15,cream,2);
  } else if(i===1) {
    mute(p,-x-2,h/2-10);r(-3,6,6,4,hair[i]);r(-2,7,5,1,ink);
    box(x-11,y-15,20,16,cream,3);r(x-8,y+1,4,3,cream);
    type(x-8,y-12,'?!','#ad354e',2);
  } else if(i===2) {
    const k=x-1-(up-1)*3;
    oval(k+7,y+16,16,13,'#ea894d');kitten(p,k,y);
    oval(k-10,y+11,4,4,cream);oval(k-10,y+12,2,2,coral);
    r(k-7,y+8,1,2,coral);r(k-11,y+8,2,2,coral);
    const v=-x+1, t=y-11;
    r(v-5,t,4,2,coral);r(v+1,t,4,2,coral);
    for(let j=0;j<6;j++) r(v-6+j,t+2+j,12-j*2,1,coral);
  } else if(i===3) {
    mug(p,-3,26+(4-up)*5);
    oval(9,17+(4-up)*5,4,5,skin[i]);
    for(let j=0;j<2;j++) {
      const t=(age*2+j*8)%16;
      r((j?1:-5)+bob,y+2-t,2,4,'#fff8ddbb');
    }
  } else if(i===4) {
    box(-18,y-19,34,15,cream,4);r(-10,y-5,5,4,cream);
    for(let j=-1;j<2;j++) oval(j*8,y-11-(Math.floor(age/2)%3===j+1?2:0),2,2,shell);
  } else {
    r(-w/2,-h/2,w,h,'#101327ba');
    for(let j=0;j<8;j++) {
      const angle=Math.PI*j/4;
      r(Math.round(Math.cos(angle)*9)-1,Math.round(Math.sin(angle)*9)-1,3,3,
        j===age%8?cream:(j+1)%8===age%8?live:'#8994b6');
    }
  }
}

export function animateVroom(p,s,scene,frame,tap,height=240) {
  const a=monitor(height), {x,y,w,h,cols}=a;
  const u=tap && Math.floor((tap.x-x)/w), v=tap && Math.floor((tap.y-y)/h);
  const focus=!tap?-1:u>=0 && u<cols && v>=0 && v<6/cols?v*cols+u:2;
  if(!tap?.still) {
    const f=frame%72;
    if(f<45 && focus!==1) {
      const cx=x+w+10,cy=y+h-10;
      p.r(cx-5,cy-5,11,11,ink);
      for(let j=-1;j<=1;j++) {
        const d=1+(f*3+j*5+12)%4;
        p.r(cx+j*3-1,cy-d,2,d*2,live);
      }
      if(f%5<2) p.r(x+1.5*w-2,y+h/2+8,4,2,'#60203e');
    }
    const blink=Math.floor(f/12);
    if(f%12===2 && blink!==focus) {
      camera(p,a,blink);
      for(const d of [-5,5]) {
        p.r(d-1,-2,3,4,[0,3,5].includes(blink)?'#cbe8e9':skin[blink]);
        p.r(d-2,0,5,1,ink);
      }
      p.ctx.restore();
    }
    if(f>14 && f<36) {
      camera(p,a,4);p.oval(f%4<2?-8:9,h/2-11,4,2,skin[4]);p.ctx.restore();
    }
    if(f===9 || f===10) {
      camera(p,a,2);p.r(w/2-9,h/2-11,2,4,'#ffb2a1');p.ctx.restore();
    }
  }
  if(tap) {
    camera(p,a,focus);reply(p,focus,w,h,tap.age);p.ctx.restore();
  }
}
