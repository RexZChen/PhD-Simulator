// The same little town appears from the plane, in lab windows and on the
// walk to campus. A 360 x 168 world is cropped to the real pane. Animation
// uses movie seconds. The horizon never depends on which window drew first.
import { coastPalms,warmDesert } from '../data/campus-weather.js';

const {floor,round,abs,sin,cos,PI}=Math;
const mod=(n,k)=>((n%k)+k)%k;
const ink='#1c203c',cream='#fff0c8',peach='#ffae73',gold='#ffd46c',red='#cc4f4b';
const ice='#e6f4f3',pine='#22495c',foam='#8ae4dd';
const palettes={
  day:['#357cbf','#83cde0','#ffe4b9','#829ab2','#567392','#304666','#ffc776'],
  lake:['#4c70a9','#84bcd1','#ffdfb4','#76849e','#57658a','#393a63','#ffb768'],
  spring:['#6a89c4','#9bd7e0','#ffd6ab','#a88dac','#755e8b','#42345f','#ffb591'],
  fall:['#4f78ad','#ebaba5','#ffe6ab','#b47a85','#885f75','#4a3758','#ffb25b'],
  desert:['#754f97','#e7797e','#ffd77d','#c46b68','#a04a53','#592b48','#ffb762'],
  shore:['#166db2','#42bed0','#fff0ad','#689da3','#306d83','#243e64','#ffe58c'],
  dawn:['#4d518d','#dd82a0','#ffe09c','#ad6d8b','#725980','#3a365f','#ffb45c'],
  evening:['#4f417e','#ec7782','#ffcf69','#a3556b','#6c4165','#392749','#ff9957'],
  night:['#0d153e','#313572','#bc6388','#473e74','#2d315a','#182042','#9d77ad'],
  arctic:['#091c48','#106282','#82d2c0','#427b9c','#2b496d','#152942','#699bc0'],
  winter:['#4d85b5','#abd4e4','#fff0d3','#8597b2','#566990','#344665','#bed7e7'],
  fog:['#7796a7','#bac9ce','#feecd2','#a3acb0','#70839a','#465773','#fcd6af'],
  rain:['#45527c','#8294b1','#f7c7af','#8584a2','#535b80','#302e50','#cfa39b'],
};
function colors(w) {
  const {zone}=w.town;
  const key=w.dark?(zone==='aurora'?'arctic':'night'):w.rain?'rain':w.fog?'fog':
    w.light!=='day'?w.light:w.snow||w.cover?'winter':zone==='desert'?'desert':
    coastPalms(w.town)?'shore':['lakes','sound'].includes(zone)?'lake':
    w.leaf==='fall'?'fall':w.leaf==='spring'?'spring':'day';
  const [a,b,c,far,mid,near,rim]=palettes[key];
  return {a,b,c,far,mid,near,rim,lit:w.dark?gold:cream,white:w.dark?'#aabde3':ice};
}
function at(p,x,y,draw,flip=1) {
  const {ctx}=p;
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(flip,1);
  draw();
  ctx.restore();
}
function northernLights(p,t) {
  const {r}=p;
  for(let i=0;i<190;i++) {
    const x=i*2-8;
    const y=round(34+9*sin(i*.083+t*.6)+6*sin(i*.138-t*.45)+9*cos(i*.043+t*.37));
    const h=round(25+8*sin(i*.139+t)+i*17%11);
    const c=sin(.047*i+t*.35)>-.5?'#5cffc3':'#aa83ff';
    r(x,y-h,2,h,c+'19');
    r(x,y-h*.6,2,h*.67,c+'25');
    r(x,y-7,2,9,c+'45');r(x,y,2,2,c+'78');
    r(x,y+3,2,6,c+'28');
  }
  p.light(216,43,86,'#75ffc636');
}

function sky(p,w,c,t,pan) {
  const {r,oval,light,line}=p;
  const {dark,rain,snow,light:time}=w;
  const dawn=time==='dawn',dusk=time==='evening';
  r(-12,-184,384,600,p.grad(-4,123,[c.a,c.b,c.c]));
  if(dark && !rain) {
    for(let i=0;i<92;i++) {
      const x=mod(i*43+91,360),y=mod(113*i*i+79*i,168)-86;
      r(x,y,1,1,sin(t+i)>.1?'#ffd9a8':'#c3eeed86');
      if(i%13===2 && sin(t*2+i)>.3) {
        r(x-1,y,3,1,ice);r(x,y-2,1,5,ice);
      }
    }
    if(w.aurora) northernLights(p,t);
  }
  const sunX=round((dusk?260:dawn?91:dark?80:116)-pan*.03);
  const height=Math.min(1,Math.max(0,(w.minute-w.rise)/(w.set-w.rise)));
  const sunY=dark?36:dawn||dusk?66:round(63-39*sin(height*PI));
  if(!rain && !snow && !w.fog) {
    light(sunX,sunY,dark?33:72,dark?'#ffd6904d':'#fff4a8ba');
    light(sunX,sunY,dark?20:38,dark?'#fff5b347':'#fff5ae8a');
    const size=dark?11:dawn||dusk?21:15;
    oval(sunX,sunY,size,size,dark?'#fff4c8':'#fffacb');
    if(dark) {
      oval(sunX-3,sunY-2,2,2,'#edd3ae');oval(sunX+3,sunY+4,3,2,'#efd2a5');
    }
  }
  const count=w.aurora?4:rain||snow?23:w.fog?18:12;
  for(let i=0;i<count;i++) {
    const x=round(mod(133*i+97+t*(w.windy?7:2)*(1+i%3)*.65-pan*.08,501))-82;
    const y=round(2+(i*61)%76+(w.aurora?47:w.fog?20:0));
    const a=dark?'#9084c230':rain?'#aea5bf61':'#fff0d68e';
    const b=dark?'#ddaadb3b':rain?'#d8cddf6f':'#fff8ddaf';
    for(let j=0;j<4;j++) {
      const width=15+(i*5+j*8)%24,height=1+((i*3+j*14)%6);
      r(x+12*j,y-height,width,height,a);
      r(x+12*j+1,y-height,width-3,1,b);
    }
    r(x-5,y,56,1,b);r(x+32,y+4,24+i%11,1,b);
  }
  if(!rain && !dark && !snow && !w.fog) {
    for(let i=0;i<5;i++) {
      const x=round(mod(t*12+i*11+188-pan*.12,447))-40;
      const y=round(43+sin(i*1.72+t)*3+abs(i-2)*4);
      const flap=round(sin(t*7+i)*2);
      line(x-3,y-flap,x,y+1,c.near);line(x,y+1,x+3,y-flap,c.near);
    }
  }
}

// Broken rock faces, each on its own parallax plane. The snow line
// follows the ridge, even where another peak interrupts the outline.
function ridge(p,peaks,bottom,body,face,cap,dx=0) {
  const {r}=p;
  for(let i=1;i<peaks.length;i++) {
    const [x0,y0]=peaks[i-1],[x1,y1]=peaks[i];
    for(let x=x0;x<x1;x++) {
      const a=round(y0+(y1-y0)*(x-x0)/(x1-x0));
      const y=a+(x*47%13<3?1:0);
      if(y>=bottom) continue;
      r(x-dx,y,1,bottom-y,y1>y0?body:face);
      if(cap && y<cap[0]) {
        const d=round((cap[0]-y)*.38+2*sin(.51*x)+sin(x*.15)*3);
        if(d>0) r(x-dx,y,1,d,cap[y1>y0?1:2]);
      }
    }
  }
}
function peaks(p,w,c,pan) {
  const q=w.town.zone,nd=w.dark;
  const dx=round(pan*.065);
  const top=w.cover?88:52;
  const snow=[top,nd?'#8798c3':'#bad7e5',nd?'#abccdc':'#fff2d6'];
  const layer=(points,ice,fill=c.far,face=c.rim)=>ridge(p,points,129,fill,face,ice,dx);
  if(q==='aurora') {
    const mt=w.id==='fairbanks';
    layer([[-48,91],[11,82],[66,51],[94,72],[131,58],[175,81],[209,69],[252,mt?56:32],[278,57],
      [293,46],[319,66],[349,55],[410,80]],snow,c.far,nd?'#7fa4c4':'#b8c5e1');
    layer([[-45,81],[15,63],[43,73],[63,71],[115,90],[127,82],[158,92],[211,78],[253,91],[325,63],[387,79],[440,70]],
      w.cover?[72,snow[1],snow[2]]:null,c.mid,c.far);
  } else if(q==='island') {
    // Diamond Head's rim in Honolulu. A broad shield above Hilo Bay.
    const rim=w.id==='hilo'?[[-30,97],[22,92],[76,78],[147,59],[177,50],[211,49],[241,55],[308,75],[390,87],[435,84]]:
      [[-30,102],[124,98],[170,87],[210,64],[245,55],[255,51],[275,58],[279,65],[286,65],[315,95],[411,102]];
    layer(rim,null,nd?'#253754':'#34797a',nd?'#385572':'#54a282');
    if(w.id==='hilo') {
      for(let j=0;j<3;j++){p.oval(186+j*7-dx,48,2,2,c.white);p.r(184+j*7-dx,49,5,1,c.near);}
      layer([[-48,82],[26,77],[86,88],[149,78],[193,95],[247,85],[278,88],[315,73],[426,76]],null,
        nd?'#122949':'#20686a',nd?'#243756':'#337b65');
    } else for(let i=0;i<8;i++) {
      const left=247-dx-i*5,y=57+i*2;
      p.line(left,y,left-21-i*3,98,nd?'#141c4133':'#11464852',4);
      p.line(left+3,y+1,left-18-i*3,98,nd?'#141c4133':'#aed68063',2);
    }
  } else if(q==='sound' || q==='rockies') {
    const near=nd?'#544f78':'#847594';
    const color=q==='sound'?nd?'#425471':'#7197ab':near;
    layer([[-65,85],[8,60],[49,81],[99,50],[145,73],[201,55],[220,46],[249,28],[263,31],
      [277,47],[289,49],[322,73],[357,55],[410,62],[455,52]],q==='sound'?[61,snow[1],snow[2]]:snow,color,nd?'#8681a3':'#c8afbc');
    if(['boulder','schoolofvibes'].includes(w.id))
      layer([[-42,113],[24,70],[36,85],[83,45],[92,73],[129,54],[141,86],[180,60],[198,96],[268,80],[417,91]],null,
        nd?'#3d365c':'#a05a56',nd?'#754761':'#ea925f');
    else layer([[-65,94],[19,70],[49,73],[80,85],[119,87],[184,68],[226,81],[239,76],[315,89],[404,64],[449,65]],null,c.mid,c.far);
  } else if(q==='desert' || q==='valley') {
    layer([[-45,82],[17,52],[64,69],[92,59],[131,69],[178,85],[240,60],[256,66],[304,45],[367,73],[445,57]],
      w.id==='losalamosly' && w.cover?snow:null,c.far,nd?'#955271':'#e28b70');
    layer([[-45,84],[18,82],[36,73],[68,72],[78,88],[101,78],[127,78],[147,94],[203,84],[245,95],[277,69],[299,69],[322,83],[412,81]],null,c.mid,c.far);
  } else {
    const hills=['hills','river','bay','maple','pines','surf','delta'].includes(q);
    const y=hills?83:104;
    for(let x=-1;x<362;x+=2) {
      const a=x+dx;
      const top=round(y+(10*sin(a*.037)+6*sin(a*.083)+2*sin(a*.74))*(hills?1:.35));
      p.r(x,top,2,129-top,c.far);
    }
  }
}

const waterfront=w=>{
  const {zone}=w.town;
  return ['island','river','boston','subway'].includes(zone) ||
    ['northwestern','uchicago','udub','wiscornsin','rochester','minnesota','buffalonely','cornhell',
      'georgetown','hopkins','northquay','ucsf','brrkeley','stanfurd','santacruz','ucsandiego','santabarbara',
      'anchorage','fairbanks','miami','ucf','lsu','utawesome','vermont','stony','brown','penn','yail'].includes(w.id);
};
function skyline(p,w,c,pan) {
  const {r}=p;
  const {id,town:{metro,zone}}=w;
  const big=zone==='subway'||metro==='chicago',coast=waterfront(w);
  const city=big || ['boston','river','capital'].includes(zone) ||
    ['ucsf','miami','northquay','twerk','minnesota','udub','ricearoni','alohastate','utawesome','penn','vegas','uclost','uscry'].includes(id);
  const bottom=coast?109:129;
  const size=city?20:27;
  const dx=round(.11*pan),seed=abs(round(w.town.lon*17));
  for(let i=floor(dx/size)-1;i<floor((dx+360)/size)+2;i++) {
    const n=mod(391*i+seed,47),x=i*size-dx;
    if((!city && (n<19 || zone==='island' || zone==='aurora')) ||
       ((id==='alohastate'||id==='udub'||zone==='capital') && x>166 && x<303)) continue;
    const h=(big?32:city?17:8)+(city?n:floor(n*.55)),y=bottom-h,b=size-2+n%6;
    const shade=n%3?c.mid:c.near;
    r(x,y,b,h,shade);r(x,y,b*.28,h,c.far);
    r(x,y,b,1,w.cover?ice:c.rim);
    if(i%3===0) {r(x+3,y-4,9,4,shade);r(x+4,y-8,1,7,shade);}
    if(!city && n%3) {p.slope(x+(b>>1),y-7,b+2,1,7,shade);r(x+4,y-6,4,6,shade);}
    for(let k=3;k<h-4;k+=6) for(let j=3;j<b-3;j+=5) {
      const lit=((n+j*3+k*7)%17)<(w.dark?7:2);
      r(x+j,y+k,3,city?2:4,lit?c.lit:i%2?'#9cc1d166':'#22234644');
    }
  }
}

function tower(p,w,c,x,y,style) {
  const {r,line,oval,slope}=p;
  const top=c.near,side=c.mid,flag=w.dark?gold:'#ed5947';
  at(p,x,y,()=>{
    if(style==='needle') {
      // Seattle's saucer on three tapering legs.
      line(-11,1,-1,-50,top,3);line(10,1,1,-50,top,3);r(-1,-51,3,51,side);
      r(-8,-18,17,3,side);r(-2,-72,4,18,top);r(0,-82,1,15,c.near);
      r(-1,-82,3,2,flag);oval(0,-51,15,4,top);
      slope(0,-63,33,5,8,top);oval(0,-55,19,3,top);r(-15,-54,31,3,c.lit);
      for(let j=-13;j<=13;j+=4) r(j,-54,1,4,top);
      r(-11,-60,24,2,c.rim);
    } else if(style==='water') {
      for(const i of [-1,1]) {
        line(i*15,1,i*9,-37,top,3);line(i*12,-8,-i*11,-29,top,1);
      }
      oval(0,-35,15,6,top);r(-16,-49,33,13,top);r(-14,-49,24,14,side);
      slope(0,-56,37,2,9,top);r(-16,-47,32,1,w.cover?ice:c.rim);
      r(0,-59,1,4,top);
      p.type?.(-4,-44,w.town.state,cream);
    } else if(style==='dome') {
      r(-28,-26,57,26,top);r(-19,-34,39,12,side);
      oval(0,-34,18,16,top);oval(-3,-34,13,15,side);
      r(-3,-53,7,6,top);r(-1,-59,3,7,top);
      r(-29,-26,59,3,w.cover?ice:c.rim);r(-20,-34,41,2,c.rim);
      for(let i=-23;i<=24;i+=6) {r(i,-21,3,19,side);r(i,-20,1,18,c.rim);}
    } else if(style==='tower') {
      r(-16,-37,32,37,top);r(-11,-58,22,24,top);r(-8,-69,16,12,top);
      r(-5,-78,10,9,top);r(0,-93,2,16,top);r(-1,-93,3,2,flag);
      r(-4,-77,8,6,red);r(-6,-68,12,3,cream);r(-8,-62,16,4,'#649df9');
      for(let y=-55;y<-2;y+=5) for(let i=-8;i<10;i+=4)
        r(i,y,2,3,(i*7+y*11)%4===0?c.lit:c.far);
    } else if(style==='gothic') {
      r(-15,-49,31,49,top);r(-13,-49,17,49,side);
      for(const x of [-16,-7,4,13]) {
        r(x,-54,4,46,top);slope(x+2,-65,7,1,13,top);
        r(x+1,-53,2,29,c.rim);r(x,-58,4,2,c.rim);
      }
      r(-11,-43,23,2,top);r(-13,-38,26,12,side);r(-13,-25,26,2,top);
      for(let j=0;j<2;j++) for(let i=-10;i<12;i+=6) {
        const y=-34+j*15;
        r(i,y,3,7,w.dark?gold:c.near);
        slope(i+1,y-3,3,1,3,w.dark?gold:c.near);
      }
    } else {
      r(-15,-37,30,37,top);r(-11,-37,17,37,side);
      r(-10,-49,21,19,top);
      slope(0,-69,27,1,22,top);slope(-3,-63,15,1,15,side);
      r(0,-76,1,12,top);r(1,-75,9,5,flag);
      r(-15,-31,31,1,w.cover?ice:c.rim);
      oval(0,-39,7,7,ink);oval(0,-39,5,5,c.lit);
      const hour=w.minute/60;
      line(0,-39,round(3*sin(hour*PI/6)),round(-39-3*cos(hour*PI/6)),ink);
      line(0,-39,round(4*sin(hour*PI*2)),round(-39-4*cos(hour*PI*2)),ink);
      for(let j=-10;j<=11;j+=5) r(j,-22,2,13,w.dark?c.lit:c.near);
    }
  });
}

function bridge(p,w,c,x,y,style,t) {
  const {r,line}=p;
  const hue=style==='gold'?(w.dark?'#8f4456':'#b84235'):style==='steel'?c.near:'#d5b255';
  const rim=style==='steel'?c.far:w.dark?'#d57f69':'#ffe49e';
  const base=y+23;
  for(let j=-94;j<89;j+=2) {
    const top=round(y-8-26*(j/96)**2);
    r(x+j,top,2,2,hue);
    if(j%8===0)r(x+j,top,1,y-top,hue);
  }
  for(const sign of [-1,1]) {
    const a=x+sign*91;
    r(a-7,y,14,base-y,c.near);
    for(const k of [-5,3]){
      r(a+k,y-41,4,62,hue);r(a+k,y-41,1,60,rim);r(a+k,y-42,3,2,gold);
    }
    for(let i=0;i<4;i++)r(a-4,y-35+i*10,8,3,hue);
    line(a,y-34,a+sign*74,y-2,hue,2);
  }
  r(x-188,y,376,5,hue);r(x-185,y,370,1,rim);
  for(let i=0;i<9;i++){
    const dx=x+round(mod(27*i*i+t*18,380))-190;
    r(dx,y-3,6,3,i%2?c.near:cream);r(dx+6,y-2,1,2,gold);
  }
}
function windFarm(p,c,t,x) {
  const {r,line}=p;
  for(let i=0;i<3;i++) {
    const xx=x+i*36,yy=73+12*(i%2);
    r(xx,yy,2,50,c.near);r(xx-1,yy-2,4,4,c.rim);
    for(let j=0;j<3;j++) {
      const a=PI*2/3*j+t*1.1;
      const ex=xx+16*sin(a),ey=yy+16*cos(a);
      line(xx,yy,ex,ey,c.white,1);line(xx+1,yy+1,ex,ey,c.white);
    }
  }
}
function grain(p,c,x,w) {
  for(let j=0;j<4;j++) {
    const a=x+j*13;
    p.r(a,84,12,44,c.near);p.r(a+1,84,7,42,c.mid);
    p.slope(a+6,77,13,3,7,w.cover?ice:c.near);
    p.r(a+1,85,1,34,c.rim);
  }
  p.r(x+32,63,15,65,c.near);p.r(x+33,63,9,65,c.mid);
  p.slope(x+40,57,18,1,7,w.cover?ice:c.near);
  p.line(x,75,x+37,69,c.near,3);
}

function localLandmarks(p,w,c,t,pan) {
  const {r,oval,slope,line}=p;
  const {town:{zone,metro},id}=w;
  const dx=round(pan*.16);
  const spot=(x,type)=>tower(p,w,c,x-dx,waterfront(w)?109:123,type);
  const span=(x,type)=>bridge(p,w,c,x-dx,98,type,t);
  if(zone==='subway') {
    spot(167,'tower');span(328,'steel');
    r(222-dx,32,8,77,c.near);r(225-dx,25,2,7,c.near);
  } else if(zone==='boston') {
    spot(id==='mitt'?149:96,'dome');
    spot(id==='bu'?176:259,'clock');
    // Low brick arches across the Charles and a string of lit carriages.
    for(let j=0;j<9;j++) {
      const x=j*49-dx;
      r(x,96,50,5,c.near);r(x,100,6,10,c.near);
      for(let i=0;i<7;i++) r(x+i+5,101,1,8-i,c.near);
    }
    const train=round(mod(t*28+106,564))-100;
    for(let i=0;i<3;i++) {
      const x=train+i*35;
      r(x,86,33,10,c.near);r(x+1,87,31,7,'#db685c');r(x+1,87,31,1,cream);
      for(let j=0;j<5;j++)r(x+3+6*j,89,4,3,c.lit);
    }
  } else if(zone==='bay') {
    if(id!=='santacruz') span(208,id==='stanfurd'||id==='sjsu'?'steel':'gold');
    if(id==='brrkeley') spot(76,'clock');
    if(id==='ucsf') slope(195-dx,36,23,1,73,c.near);
    if(id==='santacruz')spot(240,'water');
  } else if(zone==='sound') {
    if(id==='udub')spot(136,'needle');
    else if(id==='northquay') {spot(176,'needle');spot(69,'tower');}
    else spot(121,'clock');
  } else if(zone==='prairie') {
    windFarm(p,c,t,209-dx);spot(140,'water');grain(p,c,43-dx,w);
  } else if(zone==='river') {
    if(id==='washu') {
      for(let i=-39;i<=39;i++) {
        const h=round(37+71*(i/39)**2);
        r(161-dx+i,h,3,5,c.white);r(162-dx+i,h+2,3,5,c.mid);
      }
    } else if(id==='melon') spot(122,'gothic');
    span(id==='washu'?337:210,id==='melon'?'yellow':'steel');
  } else if(metro==='chicago') {
    // A black, stepped bundle of towers with two red beacons.
    for(let j=0;j<4;j++) {
      const x=155-dx+j*10,y=[58,32,32,51][j];
      r(x,y,11,109-y,c.near);r(x+1,y+1,2,106-y,c.mid);
      for(let i=y+4;i<106;i+=5) if(i%4)r(x+4,i,5,1,c.rim);
      if(j===1||j===2){r(x+5,y-14,1,16,c.near);r(x+4,y-15,3,2,red);}
    }
  } else if(zone==='capital') {
    if(id==='hopkins') {
      r(159-dx,59,6,49,c.near);line(164-dx,59,217-dx,65,c.near,3);
      line(178-dx,62,162-dx,84,c.near);r(210-dx,65,1,22,c.near);r(208-dx,85,5,5,c.near);
    } else {
      spot(237,'dome');r(114-dx,45,9,67,c.white);slope(118-dx,34,10,1,12,c.white);
      r(121-dx,45,2,62,c.rim);
    }
  } else if(id==='losalamosly') {
    oval(137-dx,87,29,25,c.white);r(109-dx,88,57,37,c.near);r(127-dx,63,5,25,c.mid);
    r(103-dx,88,68,4,c.rim);
  } else if(id==='vegas') {
    r(170-dx,40,4,85,c.near);r(171-dx,17,1,27,c.near);oval(172-dx,44,10,7,c.mid);
    r(163-dx,43,19,2,gold);r(164-dx,46,17,2,red);
    slope(260-dx,69,117,1,54,c.near);slope(283-dx,73,71,1,50,c.mid);
  } else if(zone==='island' || zone==='aurora' || zone==='desert') {
    if(id==='fairbanks') {
      r(34-dx,88,28,21,c.near);r(41-dx,94,5,7,c.lit);
      slope(47-dx,74,36,3,15,w.cover?ice:c.mid);r(53-dx,72,6,13,c.near);
      for(let i=0;i<3;i++)oval(56-dx+round(4*sin(t+i)),72-round(mod(t*6+i*7,20)),3+i,2+i,'#f3d9d35b');
    }
  } else if(['tamu','utd','utawesome'].includes(id)) {
    if(id==='utawesome') {spot(216,'dome');spot(116,'clock');}
    else {spot(220,'water');spot(118,'clock');}
  } else if(zone==='gulf' || zone==='surf' || zone==='valley') {
    if(id==='ricearoni'||id==='caltek')spot(155,'dome');
    else if(!waterfront(w)) spot(126,'water');
  } else {
    spot(136+(round(abs(w.town.lon)*45)%68),
      ['duke','yail','princetron','penn','vt','cornhell'].includes(id)?'gothic':
      ['notreshame','wiscornsin','uva','unc'].includes(id)?'dome':'clock');
    if(zone==='delta' || zone==='lakes' && !waterfront(w))spot(282,'water');
  }
}

function water(p,w,c,t,pan) {
  const {zone}=w.town;
  const {r,line,oval}=p;
  const warm=zone==='island'||zone==='surf'||zone==='gulf';
  const base=w.dark?'#18274f':warm?'#166e95':'#355679';
  const lit=w.dark?'#595783':warm?'#5ed2cd':'#88abc6';
  const frozen=w.cover && (w.id==='fairbanks'||w.id==='wiscornsin');
  r(0,109,360,182,p.grad(108,69,[lit,base]));
  r(0,109,360,1,c.rim);
  for(let i=0;i<78;i++) {
    const x=round(mod(i*83+t*(1+i%3)*1.6-pan*.28,396))-22,y=112+(i*i*13)%53;
    const shimmer=abs(x-108)<19 || w.dark && i%5===3;
    r(x,y,5+i%13,1,shimmer?gold+'9c':cream+'65');
    if(i%3===0)r(x+3,y+1,7,1,base+'a6');
  }
  if(frozen) {
    for(let i=0;i<21;i++) {
      const x=mod(i*59-round(pan*.28),412)-22,y=114+i%4*6;
      oval(x,y,24,2,c.white);r(x-18,y,31,1,ice);
    }
    return;
  }
  const boat=zone==='sound'||w.id==='anchorage'||zone==='subway'||w.id==='alohastate';
  const x=round(mod((boat?103:210)+t*(boat?8:4)-pan*.35,588))-43, y=round(124+sin(t*3));
  at(p,x,y,()=>{
    if(boat) {
      r(-39,2,13,1,foam);r(-30,4,43,1,foam);
      r(-25,-4,52,5,c.near);r(-23,1,42,2,c.near);r(-16,-11,32,8,cream);
      r(-19,-11,38,2,w.id==='udub'?'#33807c':red);r(-11,-15,17,5,cream);
      r(-5,-19,1,5,c.near);r(-4,-18,5,3,red);
      for(let j=0;j<7;j++)r(-14+4*j,-8,3,3,w.dark?gold:pine);
    } else {
      r(-1,-22,1,24,c.near);
      for(let i=0;i<17;i++)r(-2-round(i*.55),-21+i,round(i*.55)+1,1,i<11?cream:peach);
      r(-12,-1,22,3,c.near);r(-9,2,16,1,c.near);
      line(-16,4,12,4,foam);
    }
  });
  if(warm) for(let j=0;j<8;j++) {
    const a=mod(j*65-t*14,448)-74,y=round(140+4*sin(2*t+j));
    r(a,y,54,2,foam);r(a+7,y-1,31,2,ice);
  }
  if(w.id==='fairbanks' && !w.cover)r(0,109,360,21,'#83ba9b57');
}

const grove={
  winter:['#2c395a','#475e81','#98afce','#e2f1e8'],
  spring:['#6d4266','#b66d8c','#ed9caa','#ffd9be'],
  summer:['#143b51','#226560','#619557','#bbcc72'],
  fall:['#672e4d','#a6474e','#e66a3e','#ffc559'],
};
function fir(p,x,y,h,c,cap) {
  const {r,slope}=p;
  r(x-1,y-h+5,3,h-5,c.near);
  for(let i=0;i<3;i++) {
    const b=y-h+round(i*h*.22),n=round(h*.45),w=round(h*(.29+i*.11));
    slope(x,b,w,1,n,c.near);slope(x-2,b+1,round(w*.6),1,n-3,c.mid);
    if(cap) {
      slope(x,b,round(w*.76),1,round(n*.72),c.white);
      slope(x+1,b+3,round(w*.67),1,round(n*.58),c.mid);
    }
  }
}

function palm(p,x,y,h,c,t,wind,style) {
  const {r,line,oval}=p;
  const a=style%2?1:-1;
  const k=h/87;
  // Lean is set by the tree's world position. Only the tips move.
  const cx=x+round(a*13*k);
  for(let i=0;i<h;i++) {
    const xx=x+round(a*13*k*(1-i/h)**2);
    r(xx-2,y-h+i,5,1,c.near);
    if(i%5!==0)r(xx-2,y-h+i,1,1,c.rim);
  }
  for(let i=0;i<9;i++) {
    const d=i%2?1:-1,span=k*(19+i%4*7);
    const top=30-i*2;
    const color=i%3?c.near:'#286666';
    for(let j=0;j<19;j++) {
      const f=j/18;
      const xx=cx+round(span*f*d+(wind?5:1)*f);
      const yy=y-h+round(k*(f*(f*top*1.35-top*1.6)+f*(i*5-15)+f*f*3*sin(t*2+i)));
      r(xx,yy,3,round(k*(4*sin(PI*f)+1))+1,color);
      if(j%3 && j>4) line(xx,yy+1,xx+d*2,yy+round(10*k*sin(PI*f)),color);
      if(i<3 && j<13)r(xx,yy,2,1,'#acc771');
    }
  }
  oval(cx,y-h,5,4,c.near);oval(cx-4,y-h+4,3,3,'#89414a');
}
function cactus(p,x,y,h,c,w) {
  const {box,r,oval}=p;
  const tint=w.dark?c.near:'#2d635b';
  box(x-5,y-h,11,h,tint,3);r(x-3,y-h+3,2,h-4,'#a4b86a');
  for(const d of [-1,1]) {
    const a=x+d*(d>0?14:12),bottom=y-round(h*(d===1?.36:.49));
    box(a-3,bottom-18,8,21,tint,3);r(Math.min(a,x),bottom-4,abs(a-x)+2,6,tint);
    r(a-1,bottom-16,1,13,'#85b467');
    if(w.season==='spring')oval(a,bottom-19,4,2,red);
  }
}

// Used by both the panorama and the passing foreground of the walk.
export function roadsideTree(p,w,x,y,h,t=0,style=0) {
  const c=colors(w);
  if(coastPalms(w.town)) return palm(p,x,y,h,c,t,w.windy,style);
  if(warmDesert(w.town)) {
    if(style%3 || h>51)return cactus(p,x,y,h,c,w);
    for(let i=-4;i<=4;i++) p.line(x,y,x+i*4,y-(20-abs(i)*3),'#20625d',3);
    return;
  }
  const conifer=['aurora','rockies','sound'].includes(w.town.zone) ||
    ['maple','pines'].includes(w.town.zone) && style%2===0;
  if(conifer) return fir(p,x,y,h,c,w.cover);
  const {r,oval,line}=p;
  const [a,b,d,e]=w.dark?[c.near,c.mid,c.far,c.rim]:grove[w.leaf];
  const cy=y-round(h*.63),u=round(h*.26);
  r(x-2,cy-5,5,y-cy+6,c.near);
  for(const side of [-1,1])line(x,cy+u,x+side*u,cy,c.near,3);
  if(w.leaf==='winter' && !w.cover) {
    line(x,cy+6,x-2,y-h,c.near,2);
    for(const side of [-1,1])for(let i=0;i<3;i++)
      line(x+u*side*.67,cy+u*.44,x+u*side*i*.6,cy-u*.65+i*3,c.near,2);
    return;
  }
  for(let i=0;i<7;i++) {
    const xx=x+round(u*.73*cos(2*i+style)),yy=cy+round(u*.63*sin(2*i+style));
    oval(xx,yy,round(u*.85),u,i<3?a:b);
    oval(xx-2,yy-3,round(u*.75),round(u*.65),d);
    r(xx-u*.56,yy-u*.69-2,u,2,e);r(xx-u*.65,yy-u*.56-1,round(u*.45),2,e);
  }
  if(w.cover)r(x-1,y-4,2,4,c.white);
}
function facade(p,w,c,x,y,n) {
  const {r,slope,line}=p;
  const brick=w.dark?c.mid:['#a35251','#b57958','#a76957','#975468'][n%4];
  const height=26+n%3*6,width=46+n%5*7;
  const top=y-height;
  const sunny=coastPalms(w.town)||warmDesert(w.town);
  const color=sunny && !w.dark?'#e4ad78':brick;
  r(x,top,width,height,c.near);r(x,top,width-11,height,color);
  if(!sunny) {
    slope(x+round(width/2),top-9,width+6,width-14,10,c.near);
    r(x+6,top-9,8,10,c.near);r(x+7,top-8,4,7,c.mid);
    if(w.cover)line(x+6,top-9,x+width-9,top-9,c.white,2);
  }
  r(x-2,top,width+4,3,w.cover?ice:c.rim);r(x-2,top+3,width+4,2,c.near);
  for(let j=6;j<height-6;j+=12)for(let k=4;k<width-14;k+=8) {
    const lit=(k+j+n*19)%7>=(w.dark?2:5);
    r(x+k-1,top+j,7,8,c.near);r(x+k,top+j+1,5,6,lit?gold:'#42516d');
    r(x+k+2,top+j+1,1,6,c.near);r(x+k-1,top+j+8,7,1,c.rim);
    if(sunny) p.oval(x+k+2,top+j+1,2,2,lit?gold:'#42516d');
  }
}
function streets(p,w,c,t,pan) {
  const {r}=p;
  if(waterfront(w))water(p,w,c,t,pan);
  else {
    r(0,129,360,72,c.near);
    const countryside=['prairie','valley'].includes(w.town.zone) || w.town.zone==='aurora';
    if(countryside) {
      r(0,119,360,47,w.cover?c.white:w.dark?c.near:w.season==='summer'?'#94af57':'#dc934e');
      for(let i=-1;i<28;i++) {
        const x=mod(i*17-pan*.4,450)-50;
        p.line(x,122,x+(x-180)*.34,159,c.mid+'7d',2);
      }
    }
    for(let j=-1;j<10;j++) {
      const x=j*61-round(mod(pan*.29,61));
      if(countryside && j!==1 && j!==5) continue;
      facade(p,w,c,x,151,j+4);
    }
  }
  if(w.fog) {
    r(0,44,360,84,p.grad(44,84,['#ffe7d500','#fff7e391','#ffedda11']));
    for(let i=0;i<7;i++) r(mod(i*103+t*4,468)-84,84+i*3,85,2,'#fff8e585');
  }
  if(w.town.zone==='aurora' || (w.town.zone==='sound' && w.id!=='udub')) {
    for(let i=0;i<30;i++) {
      if(w.id==='anchorage' && i>7 && i<21) continue;
      const x=round(mod(i*29-pan*.28,419))-20;
      fir(p,x,109,19+i%5*5,c,w.cover);
    }
  }
  const bottom=w.cover?c.white:coastPalms(w.town)?'#226161':c.near;
  r(0,155,360,131,bottom);
  for(let i=0;i<14;i++) {
    let x=round(mod(i*37+19-pan*.42,418))-30;
    if(waterfront(w) && x>46 && x<309)continue;
    if((warmDesert(w.town)||coastPalms(w.town)) && i%2 && i!==1)continue;
    roadsideTree(p,w,x,159,21+i%5*6,t,i);
  }
  r(0,159,360,9,c.near);r(0,159,360,2,w.cover?ice:c.rim);
}

export function falling(p,w,t,width,height) {
  const {rain,snow,windy,leaf}=w;
  const flurry=snow || rain,fall=leaf==='fall';
  if(!flurry && !fall && leaf!=='spring' && !windy) return;
  const n=round((flurry?58:windy?14:9)*Math.min(1,width*height/32000));
  for(let i=0;i<n;i++) {
    const x=round(mod(i*37+sin(2*t+i)*3-t*(rain?30:windy?25:6),width));
    const y=round(mod(i*73+t*(rain?118:snow?18+i%11:14+i%17),height));
    if(rain) p.line(x,y,x-2,y+7,'#c7e9f882');
    else if(snow) p.r(x,y,i%2+1,2,'#f9ffffd5');
    else {
      const q=round(sin(i+4*t)*2);
      p.line(x,y,x+2,y+q,leaf==='spring'?'#ffdabd':fall?'#ffb34e':'#f5eabc99');
    }
  }
}

export function vista(p,w,t,width=360,height=168,pan=0,above=0) {
  const {ctx}=p;
  const k=Math.max(width/360,height/168);
  ctx.save();
  ctx.beginPath();ctx.rect(0,-above,width,height+above);ctx.clip();
  ctx.translate(round((width-k*360)*.5),round((height-k*168)*.5));ctx.scale(k,k);
  pan=Math.min(560,Math.max(-20,pan));
  const c=colors(w);
  sky(p,w,c,t,pan);
  peaks(p,w,c,pan);
  skyline(p,w,c,pan);
  localLandmarks(p,w,c,t,pan);
  streets(p,w,c,t,pan);
  ctx.restore();
}
