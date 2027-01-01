import { project,routeView,flightLine,burst } from './route-path.js';
// A 360 × 180 illustrated world map shared by the ticket wallet, the
// moving yearbook and the full-size print. It never uses the game RNG.
const paper='#112344', sea='#16335a', light='#83f0d7', gold='#ffd278', pin='#ff886f';
const land=[
  // West to east. Shapes describe coastlines only.
  [-168,66,-161,71,-144,70,-131,72,-120,70,-106,73,-94,72,-90,66,-96,63,-89,57,-79,55,-84,63,-76,62,-64,58,-57,51,-66,46,-71,43,-75,40,-78,33,-81,30,-80,24,-84,27,-85,30,-94,29,-98,20,-90,19,-87,22,-89,16,-83,15,-79,9,-77,8,-78,6,-85,10,-92,15,-101,17,-108,23,-115,31,-111,23,-120,32,-125,45,-123,49,-131,54,-140,60,-149,60,-162,54,-166,56,-158,62],
  [-73,79,-59,83,-24,83,-17,77,-21,68,-45,60,-53,64,-53,71],
  [-88,68,-80,73,-65,69,-62,63,-75,65],[-124,76,-112,77,-99,75,-110,73],[-91,79,-76,82,-79,75,-91,73],
  [-81,22,-74,20,-83,21,-85,23],[-73,19,-68,18,-70,20],[-56,49,-54,47,-53,51],
  [-80,8,-72,12,-61,10,-49,2,-50,-1,-35,-6,-42,-23,-51,-27,-57,-36,-64,-41,-68,-53,-74,-55,-76,-48,-74,-30,-70,-19,-79,-8,-82,-4,-78,2],
  [-18,15,-13,28,-6,36,11,37,12,33,22,32,31,31,36,23,43,11,51,12,49,6,42,-2,40,-13,36,-19,35,-27,28,-34,18,-34,13,-25,11,-15,13,-6,9,1,1,5,-11,5],
  [49,-12,50,-20,45,-26,43,-17],
  [-10,36,-10,43,-3,44,-4,49,8,54,13,55,19,54,24,58,18,59,13,56,5,60,8,64,26,71,36,69,34,65,41,66,50,69,70,72,76,69,88,74,103,77,115,73,125,72,145,72,156,69,163,70,179,67,179,63,164,58,158,51,155,53,157,60,144,61,136,54,142,49,136,43,130,42,128,35,125,36,123,40,119,38,122,30,119,25,109,21,106,16,109,10,106,8,100,14,100,8,104,2,100,3,96,13,92,21,87,22,80,11,77,8,70,20,60,25,53,27,56,18,47,14,43,12,34,28,34,35,30,37,24,38,24,34,17,42,14,44,16,38,10,43,7,44,0,42,-5,36],
  [-8,58,-3,59,1,51,-6,50,-4,54],[-11,54,-7,56,-6,52,-10,51],[-24,65,-17,67,-13,64,-22,63],
  [132,33,140,38,143,45,146,43,142,36,135,33,130,31],[120,24,122,25,121,21],
  [95,6,104,-1,106,-6,100,-3],[105,-6,115,-7,115,-9,106,-8],[109,2,117,7,119,1,114,-4,109,-3],
  [119,19,123,17,126,6,123,8],[130,-2,141,-2,151,-7,146,-10,136,-6],
  [112,-21,122,-16,130,-12,138,-16,142,-10,147,-19,154,-27,150,-36,144,-39,132,-33,128,-32,116,-35,113,-29],
  [144,-41,148,-41,146,-44],[166,-45,173,-40,178,-36,174,-43,168,-47],
];
let dots;
function coastline() {
  const cells=new Set();
  for(const vertices of land) {
    const poly=[];
    for(let i=0;i<vertices.length;i+=2) poly.push(project([vertices[i],vertices[i+1]]));
    for(let y=12;y<166;y+=3) {
      const edges=[];
      poly.forEach(([ax,ay],i)=>{
        const [bx,by]=poly[(i+1)%poly.length];
        if((ay>y)!==(by>y)) edges.push(ax+(y-ay)*(bx-ax)/(by-ay));
      });
      edges.sort((a,b)=>a-b);
      for(let i=0;i<edges.length;i+=2) {
        for(let x=Math.ceil(edges[i]/3)*3;x<=edges[i+1];x+=3) cells.add(y*360+x);
      }
    }
  }
  return [...cells].map(n=>[n%360,Math.floor(n/360)]);
}

// At map scale Vancouver and Seattle are a pixel apart. Keep the
// endpoint on the correct coast, and move only the head of the pin.
// Returning to a place lights the same pin rather than adding a second.
export function atlasPins(places) {
  const unique=new Map();
  places.forEach(({lon,lat,kind,unplaced},i)=>{
    if(unplaced) return;
    const key=lon+','+lat;
    const mark=unique.get(key);
    if(mark) mark.last=i;
    else {
      const [x,y]=project([lon,lat]);
      unique.set(key,{x,y,kind,first:i,last:i});
    }
  });
  const marks=[...unique.values()];
  const placed=[];
  for(const a of marks) {
    const near=marks.filter(b=>b!==a && Math.hypot(a.x-b.x,a.y-b.y)<10);
    a.u=a.x; a.v=a.y;
    if(near.length || placed.some(b=>Math.abs(a.x-b.u)<10 && Math.abs(a.y-b.v)<10)) {
      const dx=near.reduce((v,b)=>v+a.x-b.x,0),dy=near.reduce((v,b)=>v+a.y-b.y,0);
      const angle=Math.atan2(dy,dx);
      outer:for(const d of [7,11,16,22,29]) {
        for(const turn of [0,1,-1,2,-2,3,-3,4]) {
          const t=angle+turn*Math.PI/4;
          const u=a.x+Math.round(d*Math.cos(t)),v=a.y+Math.round(d*Math.sin(t));
          if(u<13 || u>347 || v<14 || v>161 ||
              placed.some(b=>Math.abs(u-b.u)<10 && Math.abs(v-b.v)<10) ||
              marks.some(b=>b!==a && Math.hypot(u-b.x,v-b.y)<6)) continue;
          a.u=u; a.v=v;
          break outer;
        }
      }
    }
    placed.push(a);
  }
  return marks;
}

function globe(p,view) {
  const {r,box}=p;
  r(0,0,360,180,paper);box(4,4,352,172,'#254e73',12);box(6,6,348,168,sea,10);
  for(let x=14;x<348;x+=28) for(let y=11;y<168;y+=4) r(x,y,1,2,'#20416c');
  for(let y=23;y<166;y+=27) for(let x=10;x<345;x+=4) r(x,y,2,1,'#21436b');
  dots??=coastline();
  for(const [x,y] of dots) {
    const [u,v]=view?view.at(x,y):[x,y];
    const d=view?Math.max(2,Math.round(view.zoom*2)):2;
    if(u<9 || v<10 || u>351-d || v>169-d) continue;
    r(u,v,d,d,(x+y)%5===0?'#64b4bc':y>90?'#60a6b0':'#5696ac');
  }
}

export function atlasArt(p,f,frame=0) {
  const {r,light:glow,box}=p;
  globe(p);
  const routes=(f.routes||[]).filter(route=>!route.to.unplaced);
  const flying=Math.floor(Math.max(0,frame-1)/26)%routes.length;
  const marker=routes[flying]?.to;
  for(const [i,route] of routes.entries()) {
    if(i===flying) continue;
    flightLine(p,routeView(route),1,{plane:false,home:route.kind==='home'});
  }
  if(marker) {
    const view=routeView(routes[flying]);
    const progress=frame===0?.52:(frame-1)%26/25;
    flightLine(p,view,1,{plane:false,home:marker.kind==='home'});
    flightLine(p,view,progress,{home:marker.kind==='home',shuttle:routes[flying].shuttle});
  }
  const active=f.places.indexOf(marker);
  const marks=atlasPins(f.places);
  for(const {x,y,u,v} of marks) if(x!==u || y!==v) {
    p.line(x,y,u,v,paper,2);
    p.line(x,y,u,v,'#fff5cd');
    r(x-1,y-1,2,2,'#fff2ca');
  }
  marks.forEach(({u:x,v:y,first:i,kind,last})=>{
    const color=i===0?gold:kind==='trip'?pin:light;
    glow(x,y,11,color+'83');
    box(x-4,y-4,9,9,paper,2);
    box(x-3,y-3,7,7,color,2);
    r(x-1,y-1,3,3,i===0?paper:'#fffde5');
    if(marker && (i===active || last===active || marker.lon===f.places[i].lon && marker.lat===f.places[i].lat)) {
      const pulse=4+Math.floor(frame%40/5);
      for(const sign of [-1,1]) {
        r(x-1,y+sign*pulse,3,1,gold);
        r(x+sign*pulse,y-1,1,3,gold);
      }
    }
  });
  // Compass rose and airmail selvedge.
  for(let i=0;i<32;i++) r(18+10*i,170,7,2,i%2?light:pin);
  for(let d=-10;d<=10;d++) {
    const half=Math.floor((10-Math.abs(d))/3);
    r(30-half,141+d,1+half*2,d<0?gold:'#71a0b7');
    r(30+d,141-half,1,1+half*2,light);
  }
  r(29,140,3,3,paper);
  return routes[flying];
}

export function flightChart(p,route) {
  const view=routeView(route,true);
  globe(p,view);
  flightLine(p,view,0,{plane:false,wide:true});
  return view;
}

function waypoint(p,x,y,type,lit,t) {
  const {r,box,light}=p;
  const c=type==='home'?'#83f0d7':type==='trip'?pin:gold;
  const color=lit?c:'#8aadc5';
  light(x,y,lit?20:9,color+'aa');
  if(lit) {
    const pulse=11+Math.round(t*10)%10;
    for(const dir of [-1,1]) {
      r(x-1,y+dir*pulse,3,1,color);
      r(x+dir*pulse,y-1,1,3,color);
    }
  }
  box(x-6,y-6,13,13,paper,3);
  box(x-5,y-5,11,11,color,2);
  if(type==='home') {
    for(let i=0;i<4;i++)r(x-i,y-4+i,1+2*i,1,paper);
    r(x-2,y,5,4,paper); r(x,y+2,1,2,color);
  } else if(type==='trip') {
    r(x-2,y-2,5,5,lit?'#fff5d5':paper);
    r(x,y,1,1,color);
  } else {
    r(x-3,y-2,7,1,paper);r(x-2,y-3,5,1,paper);r(x,y-4,1,1,paper);
    for(let u=-2;u<=2;u+=2) r(x+u,y-1,1,4,paper);
    r(x-3,y+3,7,1,paper);
  }
}

// The chart is a regional close-up. The same geometry drives both the
// plane and its trail. In particular a Pacific flight never crosses Europe.
export function flightProgress(p,view,route,t,land=0) {
  const {kind}=route;
  const [x,y]=view.pos(0),[u,v]=view.pos(1);
  const same=Math.hypot(u-x,v-y)<11;
  if(!same || !land) waypoint(p,Math.round(x),Math.round(y),'school',true,t);
  if(!same && !land && !route.to.unplaced) waypoint(p,Math.round(u),Math.round(v),kind,false,t);
  flightLine(p,view,t,{wide:true,home:kind==='home',plane:!land,shuttle:route.shuttle});
  if(land) {
    waypoint(p,Math.round(u),Math.round(v),kind,true,t+land);
    burst(p,u,v,land,kind==='home'?light:gold);
  }
}
