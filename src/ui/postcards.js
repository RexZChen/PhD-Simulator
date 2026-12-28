// Departure-board codes are painted on the cases, never used for routing.
// The artwork has its own stream of detail. It never advances the simulation.
import { appearance } from './avatars.js';

const ink='#141630', cream='#fff4c4', fire='#ff9c53', gilt='#ffdb86', mint='#77e0d4';
const palettes={
  plum:['#1b2355','#5f539c','#ee8292','#ffc790','#ffd690','#a97992','#73567f','#433856','#28264a','#af6380'],
  bay:['#142851','#3973a6','#6ec6d2','#ffdda3','#fff7cc','#8cb2bb','#587996','#354c76','#212c54','#358499'],
  rose:['#211c58','#744d91','#ed7791','#ffad7d','#fff07b','#b46583','#874b72','#542f5a','#35274b','#9e4b7e'],
  gold:['#443575','#b76591','#ffab7b','#ffe098','#fffbd2','#c28075','#975c67','#67465e','#422d4c','#a85f6a'],
  cobalt:['#0d1536','#293479','#625eb0','#e184af','#ffeead','#754f97','#4c4079','#2b3263','#1c224c','#474994'],
};
// code, sky, dominant silhouette, foreground, optional backdrop
const views={
  vancouver:['YVR','bay','sails','sea','snow'], neworleans:['MSY','rose','balconies','tram'],
  sandiego:['SAN','gold','marina','palm'], paris:['CDG','plum','lattice','river'],
  vienna:['VIE','gold','opera','tram'], singapore:['SIN','cobalt','marinaBay','palm'],
  seoul:['ICN','plum','namsan','river','ridge'], rio:['GIG','rose','sugarloaf','palm','ridge'],
  seattle:['SEA','bay','needle','sea','rainier'], nashville:['BNA','plum','bat','street'],
  denver:['DEN','gold','peaks','street','snow'], miami:['MIA','rose','deco','palm'],
  bangkok:['BKK','gold','temple','river'], yokohama:['HND','plum','wheel','sea'],
  barcelona:['BCN','gold','basilica','sea','ridge'], atlanta:['ATL','cobalt','spire','street'],
  austin:['AUS','plum','capitol','river'], boston:['BOS','rose','beacon','sea'],
  prague:['PRG','cobalt','twins','bridge','ridge'], philadelphia:['PHL','gold','hall','street'],
  montreal:['YUL','plum','olympic','river','ridge'], honolulu:['HNL','bay','diamond','palm','ridge'],
  budapest:['BUD','rose','parliament','river'], baltimore:['BWI','bay','wharf','sea'],
  santaclara:['SJC','gold','campus','street','ridge'], pittsburgh:['PIT','plum','steel','bridge','ridge'],
  munich:['MUC','gold','onion','tram','snow'], tokyo:['HND','rose','tower','street','fuji'],
  kyoto:['KIX','plum','pagoda','river','ridge'], london:['LHR','cobalt','westminster','river'],
  amsterdam:['AMS','gold','canal','river'], copenhagen:['CPH','bay','nyhavn','sea'],
  stockholm:['ARN','plum','cityHall','sea'], lisbon:['LIS','rose','belem','tram','ridge'],
  zurich:['ZRH','bay','minsters','river','snow'], dublin:['DUB','gold','liffey','bridge'],
  hongkong:['HKG','cobalt','bank','sea','ridge'], sydney:['SYD','gold','operaHouse','sea'],
  melbourne:['MEL','plum','flinders','tram'], mexicocity:['MEX','rose','angel','street','ridge'],
  capetown:['CPT','bay','table','sea','ridge'], taipei:['TPE','cobalt','taipei','street','ridge'],
  addis:['ADD','gold','unity','street','ridge'], hamburg:['HAM','rose','philharmonic','sea'],
  glasgow:['GLA','bay','armadillo','bridge'], toronto:['YYZ','cobalt','cn','sea'],
};
function design(id) {
  const [code,sky,site,shore,hills]=views[id]||['TBA','plum','spire','river'];
  return {code,sky,site,shore,hills,c:palettes[sky]};
}
// In the short phone crop the gap between the roofs and the spires is as
// important as the landmark. Keep the centre backlit, especially on the quay.
const gables=new Set(['lattice','opera','twins','basilica','parliament','onion','canal','nyhavn',
  'minsters','liffey','belem','cityHall','pagoda','armadillo','philharmonic','balconies','beacon']);
const quays=new Set(['sails','needle','table','diamond','operaHouse','marina','wharf','tower',
  'olympic','sugarloaf','campus','westminster','flinders','temple','steel','capitol']);
function horizon(p,id,d) {
  const {r,grad,oval,n,light,box,ctx,slope}=p;
  const {site,c,hills}=d;
  const old=gables.has(site),low=old || quays.has(site);
  const sx=['sugarloaf','table','campus','diamond','tower','liffey','operaHouse','armadillo'].includes(site)?252:107;
  const sy=low?90:95;
  r(0,-96,360,338,grad(-42,188,c.slice(0,4)));
  const offset=((id?.length||0)+d.code.charCodeAt(2)*3)%17;
  for(let i=0;i<offset;i++) n(1);
  for(let i=0;i<62;i++) r(n(360),n(148)-96,1,1,'#ffecdb98');
  light(sx,sy,84,'#ffbc5fbb'); oval(sx,sy,20,20,c[4]);
  for(let i=0;i<5;i++) r(sx-21,sy-1+i*4,43,i<2?1:2,c[3]+'a2');
  // Long bands of backlit cloud.
  for(let i=0;i<9;i++) {
    const x=n(420)-35,y=n(90)+10;
    for(let j=0;j<4;j++) {
      const w=n(47)+6,px=x+n(50),py=y-n(7);
      box(px,py,w,3+n(3),'#ffcfa737',1); r(px+3,py+4,w-2,1,'#ffdeae7e');
    }
    r(x-17,y+8,n(106)+9,1,'#ffd9a98c');
  }
  if(hills==='rainier' || hills==='fuji') {
    const fuji=hills==='fuji',peak=fuji?114:263;
    for(let i=-92;i<=92;i+=2) {
      const z=Math.max(0,Math.abs(i)-(fuji?8:12));
      const y=Math.round(68+z*.91-z*z*.004+(fuji?0:Math.sin(i/5)*3+n(3)));
      const snow=Math.max(0,(fuji?19:31)-z*.49-n(5));
      r(peak+i,y,2,146-y,c[5]);
      if(snow) r(peak+i,y,2,snow,i<0?cream+'cc':'#e1f4ff99');
    }
  } else if(hills) for(let layer=0;layer<2;layer++) {
    let edge=105;
    for(let x=-2;x<362;x+=2) {
      const top=117+15*layer-49*Math.abs(Math.cos((x-25+65*layer)/100))+
        Math.sin(x/11)*6+Math.sin(x/4)*2;
      edge+=Math.max(-3,Math.min(3,top-edge))+n(3)-1;
      const h=Math.min(153,Math.round(edge)+(old?12:0));
      r(x,h,2,154-h,c[5+layer]+'a0');
      if(!layer && hills==='snow' && h<98) r(x,h,2,Math.max(1,(98-h)*.48+n(3)),cream+'a0');
    }
  }
  // Procedural window patterns alternate between the two city blocks.
  const town=(x,w,y,layer)=>{
    const col=c[5+layer];
    r(x,y,w,156-y,col);r(x,y,2,155-y,c[4]+'4f');
    if(old) {
      const h=4+n(6),m=x+(w>>1);
      slope(m,y-h,w+3,n(3)?w-4:2,h,col);
      r(x-1,y,w+2,1,c[4]+'77');
      if(n(3)) r(x+3,y-h-4,2,7,col);
      if(!layer && Math.abs(m-182)>65 && !n(6)) {
        r(m-3,y-17,7,18,col);slope(m,y-31,9,1,15,col);r(m,y-36,1,9,col);
      }
    } else {
      if(n(2)) r(x+2,y-2,w-5,3,col);
      if(w>12 && n(2)) r(x+w-4,y-8,1,10,col);
    }
    r(x+w-4,y+1,4,154-y,'#2d225d44');
    for(let a=x+2;a<x+w-2;a+=3) for(let b=y+3;b<153;b+=4)
      if(n(4)===0) r(a,b,n(2)+1,2,n(3)?c[4]+'a1':'#93e4ef90');
  };
  for(let k=0;k<3;k++) for(let x=-9;x<360;) {
    const w=(old?12:6)+n(9+k*4),edge=Math.abs(180-x)/170;
    const y=old?133+k*9-n(10+edge*16):low?130+k*9-n(14+edge**2*26):116+k*12-n(15+edge**2*39);
    town(x,w,Math.floor(y),k);
    x+=w+1;
  }
  const lamp=['#ffe39c','#fe9279','#79e7de'];
  for(let j=0;j<8;j++){
    const x=n(356),y=low?132+n(16):108+n(31);
    r(x,y,2,154-y,c[7]);r(x,y-2,2,2,lamp[j%3]);light(x+1,y,5,'#ff966885');
  }
  ctx.save();
  // One uninterrupted centrepiece. Leave an opening for the setting sun.
  ctx.translate(site==='sugarloaf'||site==='table'||site==='diamond'?143:187,154);
  landmark(p,site,c);
  ctx.restore();
  r(0,153,360,3,c[8]);
  for(let i=0;i<130;i++) r(n(360),151+n(4),1+n(3),1,i%3?gilt:mint);
}
function landmark(p,site,c) {
  const {r,line,oval,box,slope,n,light}=p;
  const wall=c[7], shade=c[8],rim=c[3], glass=c[6];
  const windows=(x,y,w,h,dx=5,dy=6)=>{
    for(let u=x;u<x+w;u+=dx) for(let v=y;v<y+h;v+=dy)
      r(u,v,dx>4?2:1,dy>4?3:2,n(3)?gilt:glass);
  };
  const block=(x,y,w,h,lit=true)=>{
    r(x,y,w,h,wall); r(x,y,w,1,rim);r(x+w-4,y,4,h,shade);
    r(x,y,2,h,glass);
    if(lit) windows(x+3,y+3,w-7,h-4);
  };
  const needle=(x,y,w=3)=>{
    r(x,y,w,24,shade);r(x,y,1,24,rim);r(x,y-2,w,2,'#ff7872');light(x,y,5,'#ff714f91');
  };
  const arch=(x,y,w,h,col,ties=0)=>{
    let old=y;
    for(let i=0;i<=w;i++) {
      const height=Math.round(y-h*Math.sqrt(1-(i*2/w-1)**2));
      r(x+i,Math.min(height,old),1,Math.abs(height-old)+2,col);
      if(ties && i%ties===0) r(x+i,height,1,y-height,col);
      old=height;
    }
  };
  switch(site) {
    case 'table':case 'sugarloaf':case 'diamond': {
      for(let x=-118;x<118;x++) {
        const hill=site==='table'?Math.min(1,Math.max(0,2.4-Math.abs(x)/41)):
          site==='diamond'?Math.max(0,1-Math.abs(x-12)/107):Math.pow(Math.max(0,1-(x/51)**2),.58);
        if(hill<=0) continue;
        const h=Math.max(1,Math.round(hill*(site==='diamond'?54:73)+3*Math.sin(x/5)+n(3)));
        r(x,-h,1,h,wall);
        if(x>0) r(x,-h,1,n(1+h/3),glass);
        if(x>1 && n(3)===1) r(x,-h,1,n(7),rim);
      }
      if(site==='sugarloaf') {
        line(-133,-27,1,-78,shade);line(-133,-25,1,-76,shade);
        r(-5,-78,12,8,shade);r(-7,-80,15,2,rim);
        for(const [x,y] of [[-56,-56],[-92,-42]]) {
          r(x,y,1,6,shade);box(x-5,y+5,11,8,shade,1);r(x-4,y+6,9,3,cream);r(x-4,y+10,9,2,fire);
        }
      }
      break;
    }
    case 'lattice': {
      for(const f of [-1,1]) {
        for(let i=0;i<88;i++){
          const x=f*Math.round(1+34*(i/88)**2.8);
          r(x-2,-89+i,6,1,shade);r(x-2,-89+i,1,1,rim);
        }
        line(f*5,-40,f*20,-1,wall,3);
        for(let i=0;i<3;i++) line(f*(6+i*5),-34+i*10,f*(17+i*6),-25+i*10,shade,2);
      }
      for(const [y,w] of [[-81,6],[-42,13],[-22,24]]) {
        r(-w,y,w*2,4,shade);r(-w,y,w*2,1,gilt);
        for(let x=-w;x<w;x+=3) r(x,y+3,1,2,gilt);
      }
      for(let x=-22;x<=22;x++) r(x,-18+x*x/30,1,4,shade);
      r(-1,-90,2,9,shade);light(0,-87,9,'#ffb04e99');r(-1,-88,3,2,cream);
      break;
    }
    case 'tower': {
      // Tokyo Tower's painted truss against the snow on Fuji.
      const red='#ff6745';
      for(let i=0;i<5;i++) r(-1,-87+3*i,3,3,i%2?cream:red);
      slope(0,-75,16,3,38,red);
      for(const y of [-69,-58,-47]) r(-4,y,9,4,cream);
      for(const f of [-1,1]) {
        line(7*f,-42,29*f,0,shade,4);line(7*f,-42,28*f,0,red,3);
        line(2*f,-42,19*f,0,red,2);
        for(let j=0;j<3;j++) line(f*(-6-j*5),-40+j*10,f*(12+j*5),-30+j*10,j===1?cream:fire,2);
      }
      for(const [y,w] of [[-65,6],[-46,14]]) {
        r(-w,y,2*w,7,red);r(-w,y+1,2*w,4,shade);r(1-w,y+2,2*w-3,2,cream);
      }
      for(const x of [-55,42,63]) {
        const h=23+n(17);
        block(x,-h,15,h,false);
        for(let y=-h+3;y<0;y+=5) r(x+2,y,11,2,y%2?mint:fire);
      }
      break;
    }
    case 'taipei': {
      needle(-1,-105,2);block(-5,-88,10,14);block(-16,-28,32,28);
      for(let j=0;j<7;j++) {
        const y=-78+j*8;
        slope(0,y,17,25,9,shade);
        r(-12,y,25,2,mint);r(-10,y+3,15,3,glass);
        r(-7,y+3,1,3,cream);r(3,y+3,1,3,cream);
      }
      r(-2,-88,4,9,fire);light(0,-85,8,'#ff856635');break;
    }
    case 'marinaBay': {
      for(const x of [-36,-8,20]) {
        block(x,-56,19,56,false);
        for(let i=0;i<11;i++) r(x+1,-53+i*5,14,2,i%3?mint:gilt);
        line(x-7,0,x+1,-52,glass,4);
      }
      oval(1,-57,50,5,wall);r(-45,-60,92,3,cream);r(-28,-64,51,4,shade);
      for(let j=0;j<6;j++) oval(j*7-20,-65,4,3,c[6]);break;
    }
    case 'namsan': {
      oval(0,3,67,24,wall);oval(-6,4,49,22,shade);
      r(-3,-69,7,51,wall);r(-3,-69,2,51,rim);
      block(-10,-68,21,15,false);r(-11,-65,23,4,gilt);r(-11,-57,23,1,mint);
      needle(-1,-87,3);for(let y=-84;y<-68;y+=6) r(-2,y,5,2,fire);
      r(-6,-70,13,3,shade);break;
    }
    case 'needle': {
      // The legs pinch together before flaring back out under the saucer.
      r(-2,-60,5,60,shade);r(-1,-57,2,52,fire);
      for(const f of [-1,1]) {
        line(f*14,-61,f*4,-37,shade,3);line(f*4,-37,f*14,0,shade,3);
        line(f*14,-60,f*4,-37,cream);line(f*4,-37,f*14,0,cream);
      }
      needle(-1,-86,2);slope(0,-81,14,3,12,shade);
      slope(0,-72,47,16,8,cream);
      oval(0,-64,26,4,shade);r(-21,-65,43,2,gilt);
      for(let x=-18;x<=18;x+=6) r(x,-65,1,2,wall);
      slope(0,-60,14,34,6,wall);r(-13,-58,27,2,rim);break;
    }
    case 'cn': {
      for(const x of [-65,65,84]) {const h=55-n(18);block(x,-h,14,h);}
      slope(-9,-68,16,3,68,glass);slope(-11,-63,7,2,63,'#c7ccec');
      r(-8,-62,2,62,shade);r(-10,-86,2,23,cream);
      for(let y=-85;y<-70;y+=4) r(-10,y,2,2,'#ff577b');
      r(-12,-77,6,4,shade);
      slope(-9,-69,25,9,6,shade);slope(-9,-63,9,25,9,shade);
      r(-21,-64,25,3,fire);r(-19,-59,21,1,mint);
      // The dome on the waterfront sits right at the foot of the tower.
      oval(29,-6,39,19,glass);oval(36,-5,32,18,wall);
      for(const w of [77,53,25]) arch(29-(w>>1),-6,w,19,w===77?cream:glass);
      r(-12,-10,83,10,shade);r(-12,-11,83,2,mint);windows(-8,-7,77,3);break;
    }
    case 'sails': {
      for(const x of [-158,92,111]) {block(x,-55,18,55,false);r(x+1,-53,7,49,glass);r(x+2,-51,2,41,mint);}
      // Five white peaks along Canada Place, foreshortened towards the harbour.
      for(let i=4;i>=0;i--) {
        const x=-76+34*i-i*i,h=53-i*5,w=40-i*3;
        r(x+1,-h-18,1,h+5,shade);
        for(let j=0;j<h;j++) {
          const end=Math.round(w*(j/h)**1.85);
          r(x,-h-13+j,end+2,1,cream);r(x,-h-13+j,end*.3,1,'#a9d1da');
        }
        line(x+1,-h-13,x+w,-13,shade);
      }
      r(-75,-74,1,17,wall);r(-74,-74,13,7,'#e94d58');r(-70,-74,5,7,cream);r(-68,-72,1,3,fire);
      block(-81,-14,155,14);r(-84,-4,162,4,shade);r(-79,-13,153,2,mint);break;
    }
    case 'operaHouse': {
      arch(-165,-18,146,45,shade,7);arch(-162,-18,143,39,shade);r(-184,-19,171,4,shade);
      for(const x of [-151,-46]) {block(x,-52,12,52,false);r(x,-51,2,30,fire);}
      // Overlapping ceramic shells, with the smaller hall facing the other way.
      for(const [x,w,h,f] of [[-43,44,38,1],[-22,61,57,1],[5,46,46,1],[50,41,37,-1],[91,48,30,-1]]) {
        for(let i=0;i<h;i++) {
          const b=i/h,dx=Math.floor(w*.42*b),len=1+Math.round(w*(.92*Math.sqrt(b)-.4*b));
          const a=x+f*dx-(f===1?0:len),y=i-h-12;
          r(a,y,len,1,cream);
          const edge=Math.round(len*(.1+.53*b));
          r(f===1?a:a+len-edge,y,edge,1,f===1?'#e49573':'#c47f77');r(a+len-1,y,1,1,wall);
        }
      }
      block(-45,-14,133,14);r(-48,-14,141,2,gilt);r(-56,-4,155,5,shade);break;
    }
    case 'armadillo': {
      // The old cantilever crane and the silver ribs on the Clyde.
      r(-85,-56,8,56,shade);r(-91,-65,46,6,shade);r(-88,-68,12,3,fire);
      line(-85,-40,-91,-60,wall,3);line(-79,-40,-51,-60,wall,3);
      r(-50,-61,1,17,shade);r(-51,-44,3,4,fire);
      for(let j=0;j<5;j++) {
        const x=j*14-4,h=55-j*7;
        for(let i=-47;i<=38;i++) {
          const y=Math.round(h*(1-(i/47)**2));
          r(x+i,-y-5,1,y+5,glass);r(x+i,-y-5,1,y*.34,'#c7e1d9');
          r(x+i,-y-5,1,2,cream);r(x+i,-y-3,1,2,wall);
        }
      }
      r(-58,-10,152,11,wall);windows(-54,-8,140,4,4);break;
    }
    case 'marina': {
      // Hotel del Coronado and the high span across the bay.
      for(let i=0;i<79;i++) {
        const x=42+i,y=-12-Math.round(i*.33);
        r(x,y,1,4,glass);if(i%16===0) r(x,y+3,4,-y,wall);
      }
      block(-74,-22,142,24,false);r(-74,-22,141,20,cream);
      slope(-4,-31,154,119,10,'#b34651');
      for(let x=-70;x<67;x+=6) r(x,-19,4,15,wall);
      for(const x of [-45,12]) {
        const h=x<0?35:53,w=x<0?12:21;
        r(x-w,-h+16,w*2,h-15,cream);slope(x,-h-11,2*w+10,3,28,'#b34651');
        r(x,-h-23,1,15,shade);r(x+1,-h-23,9,5,fire);
        for(let i=x-w+2;i<x+w;i+=6) r(i,-h+19,3,h-20,shade);
      }
      r(-73,-9,140,2,cream);break;
    }
    case 'temple': {
      for(const x of [-35,35,0]) {
        const h=x?49:83,w=x?11:20;
        slope(x,-h,w*2,1,h,gilt);r(x,-h-4,1,9,shade);
        for(let i=1;i<=5;i++) {
          const y=Math.round(-h+i*h/6),a=Math.round(w*i/6);
          r(x-a-2,y,a*2+5,4,wall);r(x-a-3,y,a*2+7,1,fire);r(x-1,y-4,3,5,cream);
        }
      }
      block(-57,-10,114,10);break;
    }
    case 'pagoda': {
      needle(-1,-87,2);
      for(let j=0;j<5;j++) {
        const y=-73+j*15;
        const w=15+j*3;
        block(-w*.5,y+5,w,13);
        slope(0,y,w*2,4,8,shade);
        r(-w,y+7,w*2,2,fire);r(-w+1,y+9,w*2-2,1,cream);
        line(-w-3,y+4,-w+1,y+7,rim);line(w+3,y+4,w-1,y+7,rim);
      }
      break;
    }
    case 'wheel':case 'steel':case 'olympic':case 'philharmonic': {
      if(site==='wheel') {
        block(43,-74,24,75);slope(55,-79,24,16,6,shade);
        for(let i=0;i<88;i++) {
          const a=Math.PI*i/44,x=Math.round(36*Math.sin(a)),y=Math.round(36*Math.cos(a))-40;
          if(i%4===0) line(0,-40,x,y,shade);
          r(x-1,y-1,3,3,i%4?rim:i%8?fire:mint);
        }
        line(-15,0,0,-40,shade,2);line(15,0,0,-40,shade,2);
        r(-5,-42,10,5,gilt);
      } else if(site==='olympic') {
        for(let i=0;i<5;i++) line(-27+12*i,-14,22,-71,glass);
        for(let i=0;i<13;i++) line(17+i,-73,39+i*1.6,-1,wall);
        oval(0,-10,52,15,shade);oval(-6,-14,42,10,glass);
        line(17,-72,40,-14,rim,2);r(17,-74,13,2,gilt);r(-44,-14,82,2,rim);
      } else if(site==='steel') {
        for(let i=-1;i<=1;i++) {
          const x=i*59;
          block(x-4,-49,9,47,false); r(x-4,-48,10,2,gilt);
          if(i<1) for(let j=0;j<60;j++){
            const y=Math.round(-45+21*Math.sin(Math.PI*j/59));
            r(x+j,y,2,2,fire); if(j%6===0) r(x+j,y,1,-17-y,rim);
          }
        }
        r(-97,-18,193,5,fire);
      } else {
        block(-45,-28,90,28);
        for(let i=-42;i<42;i++){
          const h=21+Math.round(9*Math.cos(.105*i+.84));
          r(i,-27-h,1,h,i%3?glass:mint);
          r(i,-29-h,1,2,cream);
        }
      }
      break;
    }
    case 'wharf': {
      // Baltimore's brick Power Plant still has all four smokestacks.
      for(const x of [-59,-42,-25,-8]) {
        slope(x,-65,9,5,45,'#9b5250');r(x-2,-63,2,37,fire);
        r(x-4,-67,9,5,shade);r(x-3,-59,6,3,cream);
      }
      r(-75,-32,83,32,'#ae5351');r(-78,-34,89,4,shade);
      for(let x=-70;x<3;x+=9) {
        oval(x,-22,3,5,wall);r(x-3,-22,7,17,wall);r(x-2,-23,3,12,gilt);
      }
      block(17,-23,65,23,false);slope(34,-52,37,1,29,glass);
      for(let i=0;i<37;i++) r(34+i,-51+i*.78,1,29-i*.77,mint);
      line(17,-23,34,-53,cream);line(34,-53,72,-23,cream);r(18,-21,60,2,fire);break;
    }
    case 'balconies':case 'canal':case 'nyhavn':case 'deco':case 'beacon': {
      const many=site==='canal',port=site==='nyhavn',modern=site==='deco';
      const w=many?17:port?23:28;
      for(let j=-4;j<=4;j++) {
        const x=j*(w+1),y=-24-n(many?24:14);
        const hue=port?['#b7494c','#e4a247','#478796','#ba604a',cream][(j+4)%5]:
          modern?['#ec9181','#8bcaba','#fbcd93'][Math.abs(j)%3]:[site==='beacon'?'#9b4a4b':fire,glass,wall,shade,'#b27576'][n(5)];
        if(many || port || site==='beacon') {
          if(many && j%2) for(let i=0;i<4;i++) r(x-8+i*2,y-3-i*3,17-i*4,4,hue);
          else slope(x,y-11,w,port?1:6,12,port?shade:hue);
          r(x-3,y-10,6,7,shade);r(x-2,y-8,3,3,gilt);
        } else r(x-11,y-3,23,4,hue);
        r(x-(w>>1),y,w,-y,hue);r(x-(w>>1),y,w,1,rim);
        for(let k=y+4;k<-2;k+=9) {
          if(modern) r(x-(w>>1)+2,k,w-4,4,wall);
          else windows(x-(w>>1)+2,k,w-2,5,4,6);
          r(x-(w>>1),k+5,w,1,modern?mint:shade);
          if(site==='balconies') for(let z=0;z<w;z+=2) r(x-(w>>1)+z,k+6,1,3,shade);
        }
      }
      if(modern) {
        for(let i=0;i<3;i++) r(i*6-7,-61+i*6,5,60-i*6,i===1?cream:mint);
        box(-27,-39,28,11,shade);p.type(-23,-36,'HOTEL',mint);
      }
      if(site==='balconies') {
        r(-23,-32,46,32,cream);
        for(const x of [-18,18,0]) {
          const y=x?-43:-54;
          r(x-6,y,13,-y,cream);slope(x,y-24,17,1,24,shade);r(x,y-29,1,10,gilt);
          for(let k=y+3;k<0;k+=13) {oval(x,k+2,3,4,wall);r(x-3,k+3,7,5,wall);}
        }
        oval(0,-46,5,5,gilt);r(-24,-17,49,2,wall);
      }
      if(site==='beacon') {
        // The narrow white steeple rises well above the brick row houses.
        block(-12,-38,24,38);r(-9,-54,18,19,cream);r(-6,-65,12,11,cream);
        for(const x of [-7,-2,3]) r(x,-51,3,10,shade);
        r(-11,-55,22,2,shade);r(-8,-66,16,2,shade);slope(0,-82,14,1,17,cream);
        r(0,-87,1,8,shade);r(-4,-85,9,1,shade);
        oval(63,-37,17,16,fire);oval(59,-40,11,13,gilt);
        block(43,-38,41,38);r(43,-39,41,3,cream);r(62,-59,3,8,gilt);
      }
      if(port) {
        for(const x of [-40,-3]) {
          r(x,-66,2,65,ink);line(x,-63,x-32,-4,shade);line(x,-57,x+33,-4,shade);
          r(x+2,-65,14,6,'#eb4a50');r(x+6,-65,1,6,cream);r(x+2,-63,14,1,cream);
        }
        slope(-20,-8,74,95,9,ink);r(-67,-10,95,2,cream);
      }
      break;
    }
    case 'liffey': {
      slope(0,-88,7,1,88,shade);r(-1,-87,1,86,cream);
      block(-64,-27,38,27);slope(-45,-37,40,4,10,shade);
      arch(-89,0,178,20,wall);arch(-89,-3,178,20,cream,12);
      arch(-89,0,178,17,cream);
      for(const x of [-53,0,53]) {
        const y=x?-29:-34;
        r(x,y,2,15,shade);box(x-2,y-4,6,7,gilt,1);light(x,y,10,'#ffc4507d');
      }
      break;
    }
    case 'minsters': {
      block(-45,-23,91,23);slope(0,-46,80,54,24,'#814a58');
      for(const x of [-19,19]) {
        block(x-9,-56,19,56,false);oval(x,-57,10,9,shade);
        for(const v of [-10,6]) r(x+v,-66,4,14,wall);
        r(x-11,-55,23,3,gilt);r(x,-72,1,9,shade);
        for(const v of [-5,0,5]) r(x+v,-47,2,13,cream);
      }
      oval(0,-26,5,5,mint);r(-4,-13,9,13,shade);
      break;
    }
    case 'campus':case 'angel':case 'bank':case 'bat':case 'peaks':case 'unity':case 'spire': {
      if(site==='campus') {
        for(let i=-3;i<=3;i++) {
          block(i*21-10,-24,20,24);slope(i*21,-32,23,3,9,'#a34e52');
        }
        block(-9,-54,18,54);slope(0,-66,22,10,12,shade);
      } else if(site==='angel') {
        block(-6,-64,12,64,false);r(-8,-64,16,3,gilt);block(-17,-14,34,14);
        oval(0,-71,3,7,gilt);oval(0,-79,2,2,gilt);
        for(const f of [-1,1]) {
          line(0,-70,15*f,-80,gilt,4);line(12*f,-78,9*f,-70,gilt,2);
        }
        light(1,-71,17,'#ffd57b68');
      } else {
        const crown=site==='spire';
        const high=site==='bat'||site==='bank';
        block(-16,-65,32,65,site!=='bank');r(-15,-65,4,64,glass);
        if(crown) slope(0,-87,34,1,25,shade);
        if(crown) needle(-1,-93,2);
        if(high) for(const x of [-15,8]) {block(x,-72,8,72,false);needle(x+3,-86,2);}
        if(site==='bank') for(let j=0;j<3;j++){
          line(-14,-63+j*21,14,-42+j*21,mint);line(14,-63+j*21,-14,-42+j*21,mint);
        }
        if(site==='peaks') {
          // Denver's curved cash register and a row of white tent roofs.
          oval(0,-65,16,11,wall);r(-12,-70,24,3,gilt);
          for(let x=-61;x<70;x+=24) {slope(x,-31,30,1,25,cream);slope(x+5,-22,13,2,16,glass);}
          block(-75,-8,150,8);
        }
        if(site==='unity') {
          slope(0,-71,34,12,26,glass);r(-7,-72,14,2,gilt);
          for(let y=-64;y<0;y+=5) r(-12,y,21,2,mint);
          oval(-28,-14,36,13,gilt);r(-63,-14,72,14,shade);r(-62,-13,70,3,fire);
        }
      }
      break;
    }
    default: {
      const clock=['hall','westminster','flinders'].includes(site);
      const gothic=site==='twins',bud=site==='parliament',london=site==='westminster';
      const towers=clock?[site==='flinders'?-34:london?36:5]:site==='basilica'?[-29,-15,15,29]:
        site==='capitol'?[]:site==='cityHall'?[-40]:site==='belem'?[17]:bud?[-63,-32,32,63]:[-19,19];
      block(-53,-23,106,23);
      slope(0,-33,115,93,10,shade);
      if(bud) {
        r(-78,-24,156,24,wall);windows(-74,-20,148,19,4);
        oval(0,-39,19,24,'#ae4249');slope(0,-73,25,2,17,'#ae4249');
        for(let x=-15;x<=15;x+=5) line(x/3,-61,x,-39,gilt);
        block(-19,-38,38,38);r(-20,-39,40,4,gilt);r(-1,-82,2,14,shade);
      } else if(['capitol','opera','flinders'].includes(site)) {
        oval(0,-35,19,19,wall);r(-19,-38,39,2,gilt);needle(-1,-62);
        for(let i=-2;i<=2;i++) r(i*6,-36,2,13,rim);
      }
      for(const x of towers) {
        const w=clock?18:site==='cityHall'||site==='belem'?23:bud?9:12;
        const y=clock?-68:gothic?-56:site==='basilica'?-56+Math.abs(x)/2:bud?-38:site==='belem'?-43:-49;
        block(x-w/2,y,w,-y);
        r(x-w/2-2,y-2,w+4,3,rim);
        if(site==='onion') oval(x,y-8,8,8,shade);
        else if(gothic) {
          slope(x,y-31,18,1,30,shade);r(x,y-35,1,7,gilt);
          for(const dx of [-8,8]) {slope(x+dx,y-20,6,1,17,shade);r(x+dx,y-21,1,3,gilt);}
          for(const dx of [-3,2]) r(x+dx,y+4,2,13,rim);
        } else if(site==='belem') {
          for(let i=-12;i<=12;i+=5) r(x+i,y-5,3,6,rim);
          for(const i of [-13,12]) {r(x+i-2,y-9,6,15,gilt);slope(x+i,y-17,8,2,9,wall);}
        } else if(site==='cityHall') {
          r(x-10,y-12,21,12,shade);slope(x,y-28,22,6,16,'#3e6775');
          r(x,y-37,1,10,shade);for(const dx of [-4,0,4]) r(x+dx-1,y-38,3,3,gilt);
        } else slope(x,y-18,w+2,1,17,shade);
        if(clock) {
          if(london) {
            for(let i=-9;i<=9;i+=6) r(x+i,y,2,-y,gilt);
            for(let i=-48;i<15;i+=12) {r(i,-40,4,26,wall);slope(i+2,-49,5,1,9,gilt);}
            r(-51,-25,110,2,gilt);
          }
          oval(x,y+9,7,7,shade);oval(x,y+9,5,5,cream);
          r(x,y+6,1,4,wall);r(x,y+9,4,1,shade);
        }
      }
      if(gothic) {slope(0,-51,32,1,24,wall);oval(0,-33,4,5,gilt);}
      if(site==='basilica') {slope(0,-88,23,2,61,wall);r(-3,-85,7,2,gilt);}
      for(let i=-6;i<=6;i++) {oval(i*8,-9,2,4,shade);r(i*8-2,-9,5,9,shade);}
    }
  }
}

function palm(p,x,y,h) {
  const {line,r,oval}=p;
  for(let i=0;i<h;i++) r(x+Math.round(Math.sin(Math.PI*i/h)*5),y-h+i,5,1,i%4===0?'#47284a':'#291e41');
  for(let a=-3;a<=3;a++) {
    const dx=Math.cos(a*.74)*39,dy=Math.sin(a*.74)*24;
    for(let i=0;i<35;i++) {
      const px=x+Math.round(i/34*dx),py=y-h+Math.round(i/34*dy+-11*Math.sin(i/34*3));
      line(px,py,px+Math.sign(dx)*4,py+4+(i%3)*2,ink,2);
      r(px,py-2,3,2,i%5?'#254258':'#51707a');
    }
  }
  oval(x,y-h,5,5,ink);
}
function promenade(p,d,s) {
  const {r,line,oval,box,n,grad,light,type}=p;
  const {c,shore}=d;
  const street=shore==='tram'||shore==='street';
  r(0,156,360,68,grad(156,66,[c[9],c[7],c[8]]));
  for(let i=0;i<230;i++) {
    const px=n(360),py=156+n(47);
    r(px,py,n(10)+1,1,(n(3)?c[4]:c[6])+(n(2)?'69':'3a'));
  }
  if(street) {
    r(0,159,360,5,c[8]);
    for(let x=-13;x<360;x+=36) r(x,177,20,2,c[3]);
    for(const y of [168,186,190]) r(0,y,360,1,c[3]+'bd');
    if(shore==='tram') {
      r(0,117,127,1,ink);line(68,118,81,132,ink,2);line(54,132,67,118,ink,2);
      box(-12,131,115,46,ink,5); box(-10,133,111,39,fire,4);
      r(-8,137,108,18,cream);
      for(let x=-6;x<100;x+=15) {
        r(x,138,12,15,c[7]);r(x,138,11,7,gilt);oval(x+6,151,4,5,ink);
      }
      for(const x of [18,79]) {oval(x,174,6,6,ink);oval(x,174,3,3,c[7]);}
      r(0,162,100,2,gilt); r(88,158,9,5,cream);light(98,161,19,'#ffb4478a');
    }
  } else {
    for(let x=58;x<360;x+=110) {
      for(let i=0;i<16;i++) r(x+n(16),156+i*2,n(6)+1,1,gilt+'98');
    }
    if(['sea','palm'].includes(shore)) {
      for(const [x,y,h] of [[225,176,22],[265,163,12],[241,165,10]]) {
        r(x,y-h,1,h,c[7]);
        for(let i=0;i<h-3;i++) r(x+1,y-h+i,i/2,1,cream);
        r(x-6,y-1,18,2,c[8]);r(x-3,y+2,12,1,cream);
      }
    }
    if(shore==='bridge') {
      r(0,159,360,6,c[8]);r(0,159,360,1,gilt);
      for(let i=0;i<7;i++) r(28+i*52,164,5,26,ink);
    }
    // A waist-high railing on the near bank.
    for(let x=0;x<360;x+=28) {r(x,176,3,29,ink);r(x,176,1,20,c[6]);}
    r(0,176,360,3,ink);r(0,175,360,1,gilt);r(0,191,360,1,c[8]);
  }
  r(0,199,360,42,grad(199,36,[c[8],ink]));r(0,198,360,2,c[6]);
  for(let i=0;i<45;i++) r(n(360),201+n(24),n(48),1,i%2?c[6]+'41':ink);
  if(shore==='palm') {palm(p,29,204,112);palm(p,321,199,97);}
  // Arrival sign and a very small traveller, complete with the poster tube.
  const x=shore==='tram'?288:66;
  r(x,85,4,121,ink);line(x,86,x+22,86,ink,4);
  r(x+17,88,10,4,ink);r(x+18,92,8,2,cream);light(x+21,94,23,'#ffd37582');
  box(x-17,103,39,24,ink);box(x-15,105,35,20,'#285674');
  type(x-9,110,d.code,cream,2); r(x-12,121,29,1,mint);
  const a=appearance(s.player.name);
  oval(143,205,27,3,ink);box(137,188,11,15,ink);
  r(140,193,2,10,c[6]);r(145,193,2,10,c[6]);
  box(133,175,19,20,ink,3);box(135,176,15,15,a.shirt);
  box(135,161,15,17,ink,3);box(137,163,12,12,a.skin,3);box(136,161,12,10,a.hair);r(137,165,5,10,a.hair);
  r(148,169,1,2,ink);
  r(145,179,2,5,gilt); r(144,184,5,5,cream);
  box(132,179,10,14,ink);r(133,180,7,9,'#ce6944');r(134,182,5,2,gilt);
  line(135,194,127,157,ink,5);line(136,194,128,157,mint,2);r(126,156,7,3,ink);
  r(154,183,2,11,ink);box(151,188,13,15,ink);r(153,190,9,10,fire);
  r(155,191,2,8,gilt);r(159,191,1,8,'#a54a3a');r(152,202,3,3,ink);r(160,202,3,3,ink);
}

export function postcard(p,s) {
  const town=s.trip?.cityId;
  const d=design(town);
  horizon(p,town,d);
  promenade(p,d,s);
}

export function animatePostcard(p,s,scene,f,tap) {
  const {r,line,oval,box,type,light}=p;
  const d=design(s.trip?.cityId);
  const x=(f*2+32)%441-44, y=Math.round(87-x/7);
  const swift=ink;
  // Aircraft and broken vapour trail.
  for(let i=0;i<42;i++) if(i%6) r(x-1-i,y+Math.round(i/7),2,1,i<18?'#ffeecc88':'#ffdba744');
  line(x,y,x+16,y-2,swift,2);
  line(x+1,y,x-2,y-3,swift,2);line(x+8,y,x+4,y-5,swift,2);line(x+11,y,x+6,y+5,swift,2);
  r(x+15,y-2,2,1,cream);
  const blink=f%30;
  if(blink<4) light(x+8,y,6,'#ff836acc');
  const street=d.shore==='street'||d.shore==='tram';
  if(street) {
    const tx=380-f*4%460;
    box(tx,174,33,8,ink);box(tx+7,169,18,8,ink);r(tx+9,171,13,3,d.c[6]);
    r(tx,178,4,2,gilt);light(tx,178,13,'#ffaf556b');r(tx+31,177,2,2,'#ff694b');
    for(let i=0;i<2;i++) oval(tx+6+i*20,182,2,2,ink);
  } else {
    for(let i=0;i<22;i++) {
      const px=(i*67+f)%363,py=157+(i*19)%17;
      if((f+3*i)%16<8) r(px,py,2+(i*3)%4,1,i%3?cream:mint);
    }
  }
  for(let j=0;j<3;j++) {
    const bx=361-((f+55+j*16)%381), by=Math.round(95+6*Math.cos(f/13+j));
    const wing=(f+j)%8<4?-2:1;
    line(bx-3,by+wing,bx,by,swift);line(bx,by,bx+3,by+wing,swift);
  }
  if(!tap) return;
  const ax=Math.max(42,Math.min(318,tap.x)),ay=Math.max(93,Math.min(176,tap.y));
  // A tap takes a souvenir photograph. Keep it on screen in reduced motion.
  if(tap.age<2 && !tap.still) r(0,-96,360,338,'#fffada8a');
  for(const a of [-1,1]) for(const b of [-1,1]){
    line(ax+32*a,ay+20*b,ax+22*a,ay+20*b,cream,2);
    line(ax+32*a,ay+20*b,ax+32*a,ay+11*b,cream,2);
  }
  box(ax-19,ay+14,39,12,ink);
  type(ax-14,ay+17,d.code+' '+String(tap.count%100).padStart(2,'0'),cream);
}
