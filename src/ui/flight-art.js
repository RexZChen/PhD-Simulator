import { schools } from '../data/catalog.js';
import { townWeather } from '../data/campus-weather.js';
import { vista,falling } from './town-art.js';
import { postcard as campusArrival } from './town-street.js';
import { paint,portrait } from './pixel-campus.js';
import { flightChart,flightProgress } from './atlas-art.js';
import { routeView } from './route-path.js';
import { animatePostcard,postcard } from './postcards.js';

const dark='#15182f',cream='#fff0c8',peach='#ff8b67',yellow='#ffd770',aqua='#82eddc';
const {sin,round}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-(1-clamp(t))**3;
const fade=t=>clamp(t)**2*(3-2*clamp(t));

function sparkle(p,x,y,k) {
  if(k<1) return;
  p.r(x-k,y,2*k+1,1,cream);p.r(x,y-k,1,2*k+1,cream);
  if(k>2)p.r(x-1,y-1,3,3,cream);
}

function cloud(p,x,y,c,scale=1) {
  p.ctx.save();p.ctx.translate(round(x),round(y));p.ctx.scale(scale,scale);
  p.r(-43,-3,81,6,c);p.box(-30,-9,48,9,c,4);
  p.box(-14,-16,26,17,c,5);p.box(8,-7,22,10,c,3);
  p.r(31,-4,17,3,c);p.r(-36,6,42,1,c);
  p.ctx.restore();
}

function distantSky(p,t,night) {
  const {r,box,oval,light,grad}=p;
  const sun=night?'#ffe9b2':'#fff4ab';
  r(0,0,360,240,grad(0,185,night?['#172046','#504279','#c06a95','#fbab85']:['#235a9e','#72cacc','#ffdd8f','#fb9777']));
  light(262,81,73,sun+'80');oval(262,81,25,25,sun);
  for(let i=0;i<32;i++) {
    const x=(i*67+11)%360,y=8+i*17%66;
    if(night) sparkle(p,x,y,round(1.3+1.2*sin(t*4+i)));
    else r(x,y,6+i%15,1,'#fffae650');
  }
  for(let i=0;i<6;i++) {
    const x=((452+i*157-44*t)%471)-58,y=24+i*85%99;
    cloud(p,x,y,i%2?'#ffdab299':'#ffeecc88',i%3*.45+.5);
  }
  for(let k=0;k<2;k++) for(let i=0;i<26;i++) {
    const x=i*18-Math.floor(60*t*(k+1))%18-30,y=172-k*2-((i*11+23*k)%37);
    const c=k?'#393960':'#69577a';
    box(x,y,12+i%7,68,c,2);r(x+4,y-4,2,6,c);
    for(let b=0;b<8;b++) if((i+b*3)%4!==2) r(x+3+5*(b%2),y+5+(b>>1)*6,2,3,(b+i)%4?'#efaa78':'#ffe679');
  }
}

function airport(p,t,night,shuttle,weather) {
  const {r,box,line,light}=p;
  if(weather) vista(p,weather,t*2,360,182,89*t);
  else distantSky(p,t,night);
  if(shuttle) {
    // At a local venue the same skyline moves past the bus windows.
    r(0,175,360,65,dark);
    r(0,179,360,8,weather?.cover?'#dbedf0':'#91809b');
    r(0,190,360,32,'#474363');
    for(let i=0;i<6;i++) {
      const x=round((i*149+580-t*396)%635)-85;
      r(x,129,6,62,dark);box(x-18,107,41,38,'#283e55',9);
      box(x-11,97,32,28,'#416466',11);
      r(x-6,99,21,4,'#667968');
      r(x-5,214,56,4,cream);
      r(x+62,110,4,70,dark);r(x+57,110,14,4,yellow);
      light(x+64,114,11,'#ffd8916b');
    }
    return;
  }
  // Control tower, approach lights, terminal window reflections.
  const tower=round(89-t*123);
  r(tower-8,114,17,74,'#31385b');r(tower-3,124,3,60,'#4e5473');
  r(tower,73,2,28,dark);r(tower+6,85,2,18,dark);
  r(tower-12,96,25,10,dark);p.slope(tower,101,21,39,23,dark);
  p.slope(tower,104,19,32,13,'#ed906d');
  for(let i=-1;i<=1;i++)line(tower+i*9,102,tower+i*6,117,dark,2);
  r(tower-21,100,43,3,'#554660');r(tower-19,120,39,2,'#262943');
  if(t%.45<.31) {r(tower-1,71,4,3,'#ff6a6e');light(tower,72,9,'#ff8777aa');}
  r(0,176,360,64,dark);r(0,178,360,13,weather?.cover?'#acc6db':'#58506b');r(0,183,360,2,'#fbba77');
  r(0,196,360,28,'#393c59');r(0,218,360,2,'#fedb8a');
  for(let x=-110-round((t*584)%110);x<400;x+=110) {
    r(x,206,64,5,cream);r(x+17,226,78,2,'#de9962');
    for(let i=0;i<3;i++){r(x+34*i,189,4,2,aqua);light(x+34*i+2,190,10,'#4ed6ed99');}
  }
}

function campusBus(p,t) {
  const {r,box,oval,ctx,line,light}=p;
  const x=round(-117+272*ease(t*1.35)+350*fade((t-.58)/.63));
  const y=round(147+sin(t*39)*1.5);
  oval(x,205,97,6,'#1514309a');
  ctx.save();ctx.translate(x,y);
  box(-91,-19,187,68,dark,8);box(-88,-16,181,62,'#ffc552',6);
  r(-82,-16,165,5,cream);r(-87,20,179,5,'#c86437');
  r(-87,26,179,3,cream);r(-86,36,178,6,'#e2803a');
  for(let i=0;i<6;i++){
    const u=-82+i*22;
    box(u,-7,20,24,dark,2);r(u+2,-5,16,19,'#466487');
    r(u+3,-5,3,18,'#7896a3');
    if(i===1 || i===3) {
      r(u+6,3,9,10,'#eeaa7a');r(u+5,1,11,6,dark);
      r(u+12,7,2,2,dark);r(u+4,11,13,4,'#5bddca');
    }
  }
  r(51,-7,21,51,dark);
  for(const u of [53,62]){r(u,-4,8,34,'#496080');r(u+2,-4,2,32,'#708da3');}
  box(75,-8,20,27,dark,3);r(78,-5,15,20,'#5e7d90');
  r(86,28,8,5,cream);r(-89,31,7,5,'#ed4f3d');light(94,32,12,'#ffe79999');
  r(-93,40,11,5,'#a8b2bc');r(83,40,15,5,'#a8b2bc');
  for(const u of [-54,30]){
    oval(u,46,13,13,dark);oval(u,46,8,8,'#9bafbf');
    line(u-4*round(sin(t*30)),42,u+4*round(sin(t*30)),50,dark,3);
  }
  // The poster tube is the only passenger allowed on the roof.
  r(-73,-25,100,7,dark);r(-69,-24,92,5,'#eff9db');r(-33,-25,7,7,'#c75530');
  ctx.restore();
}

function aircraft(p,t) {
  const {ctx,r,box,line,oval,light}=p;
  const x=round(-84+500*t),h=fade((t-.35)/.78);
  const y=round(170-h*111);
  const landing=clamp(1.15-(t-.46)*4);
  oval(x,202,round(96*(1-h)),4,'#0e133b88');
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.29*fade((t-.27)/.25));
  for(let b=0;b<2;b++) {
    const dy=b*4+1;
    r(-150-b*8,dy,72,2,b?'#ffd3a9aa':'#fffadf99');
  }
  for(const [color,d] of [[dark,2],['#ff8853',0]]) {
    p.slope(-72,-44-d,44+2*d,17+2*d,42,color);
    line(-78,-41,-93,-6,color,6+d);
    box(-96-d,-3-d,32+2*d,6+2*d,color);
  }
  r(-78,-39,14,4,cream);r(-75,-33,5,14,cream);r(-80,-29,15,4,cream);
  line(-1,-9,-18,-30,dark,11);line(-1,-9,-18,-30,'#c7cac8',9);
  // Wheels lift off before they fold up into the fuselage.
  for(const u of [-23,53]) if(landing>0) {
    const v=round(11+14*landing);
    line(u+4,10,u,v,dark,3);
    oval(u,v,5,5,dark);oval(u,v,2,2,'#8293ac');
  }
  for(const [d,c] of [[2,dark],[0,'#fff0c8']]) {
    box(-76-d,-14-d,141+2*d,29+2*d,c,9);
    oval(56,1,21+d,14+d,c);oval(69,5,13+d,9+d,c);
    p.slope(-74,-9-d,28+2*d,21+2*d,16,c);
  }
  r(-62,-14,118,3,'#fffede');r(-70,6,147,4,'#79d7c6');
  r(-64,11,132,3,'#5180a7');r(-60,14,119,1,'#435579');
  r(58,-7,10,7,'#233865');r(70,-3,6,4,'#283553');r(58,-6,9,2,'#72cccc');
  for(let i=-57;i<55;i+=10) {
    box(i,-6,6,8,'#315073',1);r(i+1,-5,4,3,'#ffc980');r(i+1,-5,2,2,cream);
  }
  box(-71,-6,10,15,'#abb8ae');box(-70,-5,8,13,cream);r(-69,-3,6,4,'#3d5672');
  // Swept wing and engine.
  for(let i=0;i<22;i++) {
    const x=8-i*2;
    r(x-1,3+i,23-Math.floor(i*.47),2,dark);
    if(i>0 && i<21)r(x+1,3+i,18-Math.floor(i*.47),1,i<3?'#fff5cd':'#bcc5d0');
  }
  box(-13,10,31,16,dark,5);box(-11,11,27,13,'#3885ae',4);
  r(-7,12,17,3,aqua);oval(13,17,5,7,cream);oval(13,17,3,5,'#325078');r(13,16,2,3,aqua);
  if(t%.32<.2) {r(-37,23,4,3,'#ff716c');light(-35,24,10,'#ff6458c0');}
  ctx.restore();
}

export function homeScene(p,s,t,occasion) {
  const {r,box,oval,line,light}=p;
  r(0,0,360,240,'#573954');
  for(let i=0;i<19;i++){r(i*20,0,2,240,'#493149');r(i*20+3,0,1,240,'#75445a');}
  // The door is open. Someone left the porch light on and a late
  // dinner out. No arbitrary relatives or cultural props are inferred.
  box(27,8,154,200,dark,5);
  r(35,16,138,178,p.grad(16,151,['#1a2450','#595c99','#ff9d90']));
  for(let i=0;i<18;i++)sparkle(p,44+i*39%120,20+i*11%77,round(1.4+sin(i+5*t)));
  oval(119,56,14,14,cream);oval(124,52,13,13,'#373f76');
  for(let j=0;j<14;j++){
    const x=35+j*10,y=122-j*19%23;
    r(x,y,8,72,'#302f52');r(x+2,y+7,2,4,peach);
    if(j%2)r(x+5,y+17,2,4,yellow);
  }
  r(36,159,136,35,'#253356');r(37,161,136,2,'#e78370');
  r(0,194,360,46,'#31203c');
  for(let i=0;i<7;i++) r(i*60+17,194,2,46,'#573551');
  const a=round(109-60*ease(t*1.6));
  r(35,17,a,180,'#d88553');r(39,20,a-9,172,'#914f4d');
  box(44,26,a-19,74,'#774448');box(44,111,a-19,72,'#693e45');oval(a+22,111,4,4,yellow);
  const x=round(109+18*ease(t*2)),y=round(122+3*sin(t*9));
  for(let sign of [-1,1]) {
    r(x+sign*16-7,165,14,24,dark);box(x+sign*16-8,186,20,7,'#26223f');
  }
  portrait(p,s.player.name,x,y,1.55,false,occasion==='celebration');
  const bag=x+49;
  box(bag-5,y+25,14,23,dark);r(bag-2,y+29,8,13,cream);box(bag-14,159,33,33,dark,5);
  box(bag-12,161,29,29,peach,4);r(bag-7,163,4,26,'#ec634e');r(bag+5,163,4,26,'#b7464d');
  r(bag-4,169,14,8,cream); r(bag-3,171,9,3,'#548cbd');
  box(259,74,63,46,dark,2);box(262,77,57,40,cream);r(265,81,51,12,'#ef785d');
  p.type(271,97,'HOME',dark,2);
  light(259,67,113,'#ffa65788');
  line(253,0,253,26,dark,3);p.slope(255,24,80,40,30,dark);
  p.slope(255,25,75,38,27,'#ed7151');r(217,51,76,4,yellow);
  oval(255,55,14,4,cream);light(255,56,80,'#ffd583b5');
  r(196,172,164,68,dark);r(198,174,162,28,'#be5e4d');
  r(198,174,162,4,'#ffc374');r(198,199,162,8,'#693846');
  oval(254,182,45,6,'#653649');p.slope(254,159,32,76,24,'#ffdf9d');
  oval(254,158,38,9,cream);oval(254,159,32,6,'#bf5b32');
  for(let i=0;i<11;i++)r(230+i*23%49,155+(i*3%7),6,4,i%2?yellow:aqua);
  for(let i=0;i<3;i++)for(let j=0;j<18;j++) {
    const v=(j+round(t*19)+i*5)%24;
    r(237+i*16+sin(v*.37)*4,150-v,3,2,'#ffeeb46a');
  }
  box(308,150,29,31,dark);box(310,152,25,27,'#3994a0');r(311,152,23,4,aqua);
  line(274,158,294,134,dark,2);line(273,159,287,132,dark,2);
  if(occasion==='short') {
    // At 3 a.m. the advisor is still on the other side of the screen.
    box(294,131,62,43,dark,3);r(298,135,54,34,'#326a8a');
    for(let i=0;i<3;i++) {
      const px=301+i*17;
      box(px,143,15,20,'#234062',1);
      oval(px+7,150,4,4,['#fa995c','#ffe38b','#ad6647'][i]);
      box(px+3,156,9,5,i===1?aqua:peach);
    }
    const mic=round(t*3)%3;
    r(301+mic*17,164,15,2,aqua);
    p.type(304,137,'03',cream);r(313,138,1,1,cream);r(313,140,1,1,cream);
    p.type(316,137,'00',cream);
    r(289,174,70,6,dark);r(291,174,66,2,'#9397b8');
    light(318,148,65,'#71e6ff47');
  }
  r(0,227,360,13,'#17192e');
}

const chartBase=(route,seed)=>{
  const panel=document.createElement('canvas');
  panel.width=360;panel.height=180;
  const p=paint(panel,seed);
  if(!route.to.unplaced) return {panel,view:flightChart(p,route)};
  // A student can decline to name a country. Use a cloudscape rather
  // than placing a fictitious home pin on the map.
  p.r(0,0,360,180,p.grad(0,180,['#162b51','#2a5587','#af88a6']));
  for(let i=0;i<9;i++)cloud(p,(i*143)%360,i*21,'#d4def456');
  return {panel,view:routeView(route,true)};
};

function clouds(p,t) {
  if(t<=0 || t>=1) return;
  const x=round(-442+1224*t);
  for(let j=0;j<6;j++){
    const v=sin(j*3.3)*53;
    cloud(p,x+v,11+55*j,'#c1dfe8',7.4);
    cloud(p,x-25+v,20+55*j,'#fff4dc',6.9);
  }
}

export function paintFlight(canvas,s,route) {
  const seed=s.seed+(route.month||0);
  const home=route.kind==='home';
  const visit={player:s.player,trip:route.to};
  // Derive both ends from the recorded leg. A later move or visit
  // must not change the view on an earlier ticket.
  const at=place=>({...s,month:route.month??0,
    program:schools.find(sc=>sc.id===place.schoolId) || {id:place.schoolId}});
  const night=home || seed%2===0;
  const away=townWeather(at(route.from),{day:12,minute:night?1260:1030});
  const next=route.to.schoolId && at(route.to);
  const local=next && townWeather(next,{day:13,minute:910});
  const {panel,view}=chartBase(route,seed);
  const end=document.createElement('canvas');
  end.width=360;end.height=240;
  if(route.kind==='trip') postcard(paint(end,seed),visit);
  const cache=document.createElement('canvas');
  cache.width=360;cache.height=240;
  return (t,still=false)=>{
    const p=paint(cache,seed);
    if(t<.23) {
      airport(p,t/.23,night,route.shuttle,away);
      if(route.shuttle) campusBus(p,t/.23);
      else aircraft(p,t/.23);
      if(away?.snow || away?.rain) falling(p,away,t*7,360,240);
    } else if(t<.752 || !home && !local && route.kind!=='trip') {
      p.r(0,0,360,240,'#112344');
      p.ctx.drawImage(panel,0,30);
      p.ctx.save();
      p.ctx.translate(0,30);
      flightProgress(p,view,route,fade((t-.254)/.347),clamp((t-.601)*7.5));
      p.ctx.restore();
      for(let j=0;j<41;j++) {
        const x=round((j*37+t*65)%358);
        sparkle(p,x,j%2?17:222,round(1.1+sin(j+t*22)));
      }
    } else if(home) homeScene(p,s,(t-.752)/.248,route.to.occasion);
    else if(local) {
      const travel=(t-.752)/.248;
      campusArrival(p,next,local,travel*2.7,{arrival:true,travel:1-(1-travel)**2});
    } else {
      p.ctx.drawImage(end,0,0);
      animatePostcard(p,visit,null,round(51+200*(t-.752)),null);
    }
    if(!still) {
      clouds(p,(t-.174)/.112);
      if(home || local || route.kind==='trip') clouds(p,(t-.696)/.112);
    }
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache,0,0);
  };
}
