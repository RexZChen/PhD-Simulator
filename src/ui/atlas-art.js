// A 360 × 180 illustrated world map shared by the ticket wallet, the
// moving yearbook and the full-size print. It never uses the game RNG.
const paper='#112344', sea='#16335a', light='#83f0d7', gold='#ffd278', pin='#ff886f';
const project=([lon,lat])=>[Math.round(180+lon*.927),Math.round(104-lat*1.08)];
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

function track(p,a,b,frame,moving) {
  const [x,y]=a,dx=b[0]-x,dy=b[1]-y;
  const length=Math.hypot(dx,dy);
  if(length<5) return;
  const arch=Math.min(48,Math.sqrt(length)*3.1,Math.min(y,b[1])-9);
  const pos=t=>[x+t*dx,y+t*dy-4*arch*t*(1-t)];
  for(let n=0;n<length;n+=3) {
    const t=n/length;
    p.r(...pos(t),2,1,moving?'#fff5cd':'#9bc8e3');
  }
  if(!moving) return;
  const t=(frame/80+.52)%1;
  const [cx,cy]=pos(t);
  const angle=Math.atan2(dy-4*arch*(1-2*t),dx);
  const stripe=(u,v)=>[cx+u*Math.cos(angle)-v*Math.sin(angle),cy+u*Math.sin(angle)+v*Math.cos(angle)];
  p.light(cx,cy,13,'#fff6bb70');
  for(const [color,w] of [[paper,4],['#fff2ca',2]]) {
    for(const [u,v] of [[-6,0],[-3,5],[-3,-5],[-6,2],[-6,-2]]) {
      const from=stripe(u,v);
      const to=stripe(v===0?6:u===-6?-4:1,0);
      p.line(...from,...to,color,w);
    }
  }
}

// At map scale Vancouver and Seattle are a pixel apart. Keep the
// endpoint on the correct coast, and move only the head of the pin.
// Returning to a place lights the same pin rather than adding a second.
export function atlasPins(places) {
  const unique=new Map();
  places.forEach(({lon,lat,kind},i)=>{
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

export function atlasArt(p,f,frame=0) {
  const {r,light:glow,box}=p;
  r(0,0,360,180,paper);box(4,4,352,172,'#254e73',12);box(6,6,348,168,sea,10);
  for(let x=14;x<348;x+=28) for(let y=11;y<168;y+=4) r(x,y,1,2,'#20416c');
  for(let y=23;y<166;y+=27) for(let x=10;x<345;x+=4) r(x,y,2,1,'#21436b');
  dots??=coastline();
  for(const [x,y] of dots) r(x,y,2,2,(x+y)%5===0?'#64b4bc':y>90?'#60a6b0':'#5696ac');
  const points=f.places.map(place=>project([place.lon,place.lat]));
  let last=0;
  for(let i=1;i<points.length;i++) if(Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])>=5) last=i;
  // Geographic stops, not a reconstruction of actual flight paths.
  for(let i=1;i<points.length;i++) track(p,points[i-1],points[i],frame,i===last);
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
    if(last===points.length-1) {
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
}
