import { monthOf } from '../data/calendar.js';
import { coveredInSnow } from '../data/campus-weather.js';
import { schools } from '../data/catalog.js';

// Sky and buildings come first, then these trees, then the actual windows.
// The host campus is the view from the desk, even when the registrar and
// the diploma still belong to the previous school.
const palms=['uscry','alohastate','hilo','uclost','ucsandiego','caltek','santabarbara','riverside','irvine','miami','ucf','florida'];
const coast=['alohastate','ucsandiego'];
const bay=['brrkeley','stanfurd'];
const plains=['uiucorn','purdont','cornbelt','state','michigoon'];
const lakes=['cornhell','notreshame','wiscornsin','buffalonely'];
const desert=['solarstate','losalamosly','tucson','vegas'];
const cactusTowns=['solarstate','tucson','vegas'];
const city=['columbiad','nyuniverse','newyikes','twerk'];
const northern=s=>s.program.country==='CA' || s.program.id==='northquay';
const waterfrontCampus=id=>coast.includes(id)||bay.includes(id)||lakes.includes(id)||id==='melon';

export function snowyCampus(s,time) {
  if(!s?.program) return false;
  return coveredInSnow(s,monthOf(s.month),time);
}

function season(s,time) {
  const m=monthOf(s.month);
  if(snowyCampus(s,time)) return 'snow';
  if(palms.includes(s.program.id) || cactusTowns.includes(s.program.id)) {
    if(m>=3 && m<=5) return 'flowers';
    if(m>=9 && m<=11) return 'turning';
    return m>=6 && m<=8?'green':'evergreen';
  }
  const warm=s.program.climate==='warm';
  if(warm && (m===12 || m===1)) return 'evergreen';
  if(m===(warm?2:s.program.climate==='mild'?3:4)) return 'flowers';
  if(m===9) return warm?'green':'turning';
  if(m===10 || m===11 && warm) return 'gold';
  if(m===11 || m===12 && !warm) return 'copper';
  if((m===3 && s.program.climate==='cold') || m<=2) return 'buds';
  return 'green';
}

// Each campus keeps its branches from one visit to the next. Drawing them
// must not even advance the paint stream used for the books on the desk.
function landscape(id) {
  let seed=97;
  for(const c of String(id)) seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  return limit=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor((seed/4294967296)*limit);
  };
}

const leafColors={
  turning:['#392b47','#713f42','#af5640','#de9041','#ffd271'],
  gold:['#472640','#8d3840','#dc5836','#ffa645','#ffe08c'],
  copper:['#442642','#793443','#ab4532','#da6940','#ffb555'],
  green:['#132f46','#1c5456','#347765','#7ca962','#d3ce6b'],
  evergreen:['#1b2b48','#225164','#2b6968','#51907b','#aad1a0'],
  flowers:['#653650','#b05773','#f18ca1','#ffd1bd','#fff0cb'],
  buds:['#3a3550','#5b4856','#936253','#d1916f','#f4be90'],
};

function twig(p,points,width,wood,rim,frost) {
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    const weight=Math.max(1,width-i+1);
    p.line(x,y,u,v,wood,weight);
    if(weight>=2 && Math.abs(u-x)>=Math.abs(v-y)) {
      p.line(x,y,u,v,rim);
      if(frost) p.line(x,y-1,(x+3*u)>>2,((y+3*v)>>2)-1,'#eee1dc');
    }
  }
}

// A stepped silhouette with a few bright tips along its sunward edge.
function leaves(p,n,x,y,radius,colors) {
  const {r}=p;
  const [shadow,base,tone,light,sun]=colors;
  for(let i=0;i<8;i++){
    const u=x+n(radius*2)-radius,v=y+n(radius)-Math.floor(radius/2);
    const w=2+n(Math.ceil(radius/2)),h=2+n(Math.ceil(radius/3));
    const c=v>y?base:tone;
    r(u-w,v-h+2,w*2,h*2,shadow);
    r(u-w+1,v-h,w*2-2,h*2+3,shadow);
    r(u-w,v-h+1,w*2-1,h,c);
    r(u-w+1,v-h,w,h,c);
    if(i>2 && v<=y+1) {
      r(u-w+1,v-h-1,w+1,2,light);
      r(u-w-1,v-h,3,2,i===7?sun:light);
      r(u+2,v-h-2,2,1,sun);
    }
  }
}

function bough(p,n,which,right,day) {
  const {ctx}=p;
  const snow=which==='snow';
  const bare=snow || which==='buds';
  const wood=day?'#49344b':'#231f38',rim=day?'#996054':'#613951';
  ctx.save();
  if(right) {ctx.translate(360,-11);ctx.scale(-1,1);}
  const branch=(width,...points)=>twig(p,points,width,wood,rim,snow);
  branch(7,[-9,132],[14,106],[25,98],[41,91],[55,79],[74,71],[85,62]);
  branch(5,[8,114],[9,87],[5,68],[12,53],[10,37]);
  branch(3,[8,79],[30,71],[38,61],[56,55]);
  branch(2,[32,68],[25,53],[29,43]);
  branch(2,[44,89],[39,78],[42,72]);
  branch(2,[52,83],[71,82],[78,76]);
  branch(2,[58,79],[56,67],[50,60]);
  branch(2,[68,74],[83,75],[92,70]);
  branch(2,[76,71],[73,64],[77,58]);
  // The left tip reaches past the mullion even on a narrow portrait crop.
  if(!right) {
    branch(2,[90,71],[97,65],[106,64]);
    branch(1,[95,67],[94,60],[99,56]);
  }
  if(!snow) {
    const colors=leafColors[which];
    const clusters=[[5,52,15],[24,56,11],[11,70,12],[32,66,8],[43,57,9],
      [54,58,8],[24,46,8],[5,39,10],[67,74,8],[75,68,6],[83,76,6],
      [46,76,8],[39,83,7],[59,79,6],[22,92,9],[8,84,11],[7,105,14]];
    if(!right) clusters.push([91,70,6],[95,61,6],[102,65,4]);
    for(const [x,y,r] of clusters) {
      const radius=bare?2:which==='copper'?Math.ceil(r*.53):r;
      leaves(p,n,x+n(5)-2,y+n(5)-2,radius,colors);
    }
  }
  ctx.restore();
}

function palm(p,x,y,lean,day,which) {
  const {line,r}=p;
  const bark=day?'#614050':'#27213f',leaf=day?'#255556':'#173345';
  const rim=which==='turning'?(day?'#dd9b4b':'#aa6c4a'):
    which==='evergreen'?(day?'#60a395':'#377c87'):day?'#87b660':'#507c68';
  twig(p,[[x+lean*2,154],[x+lean,y+32],[x,y]],4,bark,'#b37756',false);
  for(const dir of [-1,1]) for(const [spread,lift,sag] of [[17,17,5],[29,11,13],[25,6,26],[12,2,28]]){
    let a=x,b=y;
    for(let i=1;i<=spread;i++) {
      const t=i/spread;
      const u=x+dir*i,v=y-Math.sin(t*1.9)*lift+t*t*t*sag;
      const length=Math.floor(Math.sin(t*Math.PI)*6);
      if(i%3!==0) line(u,v,u-dir*2,v+length,leaf,2);
      line(a,b,u,v,t<.62?rim:leaf);
      a=u;b=v;
    }
  }
  r(x-1,y,4,4,bark);
}

function sparrow(p,x,y) {
  const {ctx,r}=p;
  ctx.save();ctx.translate(x,y);
  const feathers=['','#271e35','#6c4251','#d76946','#ffac67','#f9d5a5','#fff5dc'];
  const sprite=['      1111','     133331','    12335114','   122335544','  123422551',
    ' 1222325651','1222115551','11 111111','    1  1'];
  sprite.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')r(i-5,j-8,1,1,feathers[v]);}));
  ctx.restore();
}

// A strip between the roofs and the horizon. Keep the two teaching halls
// and the front of the clock tower exposed, even in the narrow desk view.
function ridge(p,points,base,color) {
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    for(let a=x;a<u;a+=2) {
      const b=Math.round(y+(v-y)*(a-x)/(u-x));
      p.r(a,b,Math.min(2,u-a),base-b,color);
    }
  }
}

function water(p,day,snow,time) {
  const {r,grad}=p;
  const colors=snow?['#c2bfd0','#ebd9ce']:
    time==='dawn'?['#ffcc98','#528294']:day?['#71c6cb','#3f8099']:
    time==='evening'?['#b97d9b','#3a496f']:['#536085','#21385a'];
  r(84,79,119,23,grad(79,24,colors));
  r(84,78,119,1,day?'#fff1c8':'#e7abb1');
  for(let i=0;i<36;i++) {
    const x=88+i*29%106,y=81+i*13%20;
    r(x,y,3+i%5,1,i%3?'#d7f0f455':'#24315251');
  }
  for(let i=0;i<10;i++)r((day?105:124)+Math.sin(i*9)*5,80+i*2,4+i%7,1,'#ffd7af92');
}

function waterfront(p,id,day,snow,time) {
  const {r,slope}=p;
  const shade=day?'#554356':'#291f3f',far=day?'#667488':'#494569';
  const green=day?(time==='dawn'?'#947163':'#4a7569'):'#273452';
  if(coast.includes(id)) {
    // The lee side of the island, or the end of the pier at San Delaygo.
    if(id==='ucsandiego'){
      r(237,79,45,16,day?'#5eaabc':'#515d82');
      r(237,78,45,1,day?'#fff1c8':'#e7abb1');
      r(242,81,40,3,shade);r(242,76,40,1,shade);
      for(let x=243;x<281;x+=8)r(x,76,2,19,shade);
      r(239,88,10,1,'#ffded494');r(261,92,11,1,'#ffded494');
    } else {
      ridge(p,[[236,88],[249,76],[255,72],[268,47],[274,55],[278,53],[300,72]],95,green);
      ridge(p,[[253,94],[266,71],[268,74],[273,65],[290,87]],95,shade);
    }
  } else {
    ridge(p,[[84,78],[118,69],[124,70],[147,62],[169,75],[182,70],[203,73]],82,far);
    ridge(p,[[84,72],[105,64],[124,73],[154,76],[174,70],[185,72],[203,65]],81,green);
  }
  water(p,day,snow,time);
  ridge(p,[[84,87],[94,87],[103,91],[119,95],[127,101]],111,shade);
  if(bay.includes(id) || id==='melon') {
    const c=id==='melon'?'#ffbf57':day?'#bb453d':'#d66453';
    const cable=id==='melon'?'#ffbf57':day?'#943e44':'#ffa678';
    r(102,78,101,4,shade);r(101,78,102,2,c);
    for(const x of [140,187]){
      r(x-3,46,7,48,shade);
      for(const d of [-3,2])r(x+d,46,2,47,c);
      for(let i=0;i<3;i++)r(x-2,48+i*10,5,2,c);
      r(x-3,45,2,2,'#ffec93');r(x+1,45,2,2,'#ffec93');
      r(x-5,92,11,3,shade);r(x-4,96,7,1,c);
    }
    for(let x=100;x<202;x++){
      const d=((x-140+47)%47)/47,y=49+Math.round(91*d*(1-d));
      r(x,y,1,2,cable);
      if(x%6===1) r(x,y,1,78-y,id==='melon'?c:cable);
      if(!day && x%11===5) r(x,77,2,1,'#ffea94');
    }
    if(id!=='melon' && time!=='day') {
      r(103,69,55,2,'#ffedda80');r(146,72,48,2,'#ffeddc68');r(127,75,47,1,'#ffeddc99');
    }
  } else if(!snow) {
    const x=coast.includes(id)?162:130;
    r(x,57,1,32,shade);
    for(let i=0;i<23;i++) {
      const w=1+Math.floor(i*.63);
      r(x-1-w,62+i,w,1,i===18?'#f97648':'#fff4d9');
      if(i>7)r(x+2,62+i,1+Math.floor((i-7)*.56),1,'#ffba78');
    }
    slope(x-1,86,16,28,5,shade);r(x-12,86,23,1,'#ff955b');r(x-7,94,12,1,'#fff5cf');
    if(!day)p.light(x,59,5,'#ffbc847a');
  }
}

function heartland(p,id,day,which) {
  const {r,line,oval,slope}=p;
  const snow=which==='snow',fall=['turning','gold','copper'].includes(which);
  const dark=day?'#573950':'#291f40',steel=day?'#97605b':'#4b435e';
  const light=day?'#ffe9b9':'#d9b1a2',field=snow?'#e1e4e6':day?(fall?'#e6ac50':'#a3af60'):(fall?'#815268':'#435368');
  r(84,78,119,24,field);r(84,78,119,3,steel);
  for(let i=0;i<10;i++) line(128+i*4,84,86+i*12,101,snow?'#abacbb':day?'#99614699':'#31283f99');
  if(id==='purdont') {
    // The local grain elevator is a better route marker than the map.
    for(const x of [148,161,174]){
      r(x,54,13,39,dark);r(x,54,10,37,steel);r(x+1,55,3,35,light);
      slope(x+6,47,14,2,8,snow?light:dark);
    }
    r(158,39,14,16,dark);r(159,40,9,15,steel);r(161,42,5,3,'#ffcb71');
    slope(165,34,19,4,6,dark);
  } else {
    for(const x of [154,168])line(x,57,x+(x<160?-5:5),94,dark,2);
    line(153,65,171,87,dark);line(170,65,151,87,dark);
    r(151,75,21,2,dark);r(160,34,1,10,dark);
    oval(161,56,15,9,dark);r(146,46,31,11,dark);r(147,46,27,11,steel);
    slope(161,37,34,3,10,dark);slope(159,38,27,3,8,snow?light:steel);
    r(148,47,6,9,light);r(147,51,29,4,'#ca4d46');r(145,46,32,1,light);
    r(160,33,2,2,'#ff7258');if(!day)p.light(161,34,7,'#ff786780');
  }
  r(115,81,18,11,'#aa4b44');slope(124,73,23,4,9,snow?light:dark);
  r(121,85,6,7,dark);r(130,84,2,2,light);
}

function mesa(p,day,high) {
  const far=day?'#b66a58':'#694666',wall=day?'#94414a':'#352946';
  ridge(p,[[84,78],[99,68],[132,69],[146,63],[150,53],[178,53],[181,69],[203,80]],102,far);
  ridge(p,[[84,70],[113,70],[127,88],[149,86],[158,79],[162,61],[171,61],[174,72],[198,92],[203,92]],102,wall);
  ridge(p,[[235,82],[247,73],[249,56],[257,56],[261,71],[281,81],[299,78]],95,far);
  p.r(151,53,25,2,day?'#ffb979':'#bd6f65');
  p.r(152,55,4,19,'#ffb05e55');p.r(165,61,3,13,'#ffb05e55');
  if(high) {
    // The white shutters on the observatory face the darker side of the mesa.
    p.oval(163,49,10,10,wall);p.oval(161,49,8,9,day?'#ffdeb4':'#928295');
    p.r(160,39,4,9,wall);p.r(151,47,24,6,wall);p.r(152,48,18,4,far);
    p.r(154,49,3,2,'#ffcc7c');
  }
}

function cactus(p,x,y,day,which) {
  const {r,box}=p;
  const shade=day?'#24474c':'#18263d',green=day?'#427563':'#235458';
  const edge=which==='evergreen'?'#8dc6ab':day?'#bfbb65':'#63997b';
  for(const [a,b,w,base] of [[x,y,13,151],[x-17,y+14,9,y+34],[x+20,y+4,10,y+28]]){
    if(a!==x) {
      box(Math.min(a,x),base-8,Math.abs(a-x)+w,9,shade);
      r(Math.min(a,x)+3,base-7,Math.abs(a-x),4,green);
    }
    box(a,b,w,base-b,shade,3);box(a+1,b+1,w-4,base-b-4,green);
    r(a+2,b+3,1,base-b-8,edge);
    for(let i=6;i<base-b-5;i+=6) r(a+4,b+i,2,1,edge);
    if(which==='flowers'||which==='turning'){
      box(a+1,b-5,8,6,which==='flowers'?'#ff697d':'#bf3e55');
      r(a+3,b-6,4,3,which==='flowers'?'#fff2b0':'#ffb161');
    }
  }
}

function landmarks(p,s,n,day,which,time) {
  const {r,line,oval,light,slope}=p;
  const id=s.program.id;
  const snow=which==='snow';
  const face=day?'#ad7469':'#49395e',shade=day?'#70485a':'#262540';
  const rim=day?'#f7b583':'#986074',glass=day?'#703f57':'#ffce87';
  if(waterfrontCampus(id)) waterfront(p,id,day,snow,time);
  if(plains.includes(id)) heartland(p,id,day,which);
  else if(desert.includes(id)) mesa(p,day,id==='losalamosly');
  else if(northern(s)) {
    // North Quay's observation deck, with frost on the north parapet.
    const x=160;
    slope(x,54,13,3,49,shade);slope(x-1,54,6,2,49,face);
    line(x-1,55,x-5,102,rim);
    r(x-1,28,3,17,shade);r(x,18,1,16,shade);
    for(let i=0;i<3;i++) r(x-1,27+5*i,3,2,i===1?'#eec8b8':'#d25654');
    oval(x,52,10,5,shade);r(x-11,45,23,7,face);
    oval(x,44,11,3,shade);
    r(x-10,46,21,4,shade);
    for(let a=-9;a<10;a+=3)r(x+a,47,2,2,n(3)?glass:face);
    r(x-11,50,23,1,'#e56e55');r(x-10,52,20,1,rim);
    r(x-9,43,19,1,snow?'#ffeedc':rim);
    r(x-1,18,3,2,'#ff7461');light(x,19,7,'#ff635785');
    // Small red and white flag on the arts building below.
    r(176,69,1,33,shade);r(177,70,19,11,'#b53447');r(181,70,11,11,'#fff0d6');
    r(186,71,1,9,'#bd3947');r(185,72,3,5,'#bd3947');r(183,75,7,2,'#bd3947');
    r(182,74,2,1,'#bd3947');r(189,74,2,1,'#bd3947');r(184,77,5,1,'#bd3947');
  } else if(id==='umassive') {
    // A very tall, very red stacks building out on the valley floor.
    r(147,41,33,61,shade);r(147,41,25,61,face);r(147,41,32,1,rim);
    for(let i=0;i<11;i++)for(let j=0;j<4;j++) {
      r(149+j*6,44+i*5,4,2,n(4)?shade:glass);
    }
  } else if(id==='ricearoni' || id==='yail') {
    const gothic=id==='yail';
    r(130,76,67,26,shade);r(130,78,62,24,face);
    for(let x=136;x<197;x+=13) {
      oval(x,89,5,6,shade);r(x-5,89,11,13,shade);
      r(x-2,88,4,2,glass);
    }
    for(const x of [140,187]) {
      r(x-7,59,15,20,shade);r(x-7,59,11,20,face);
      slope(x,44,gothic?14:22,gothic?1:6,16,gothic?shade:'#a04d48');
      r(x-4,63,5,9,glass);r(x-1,63,1,9,shade);
      r(x-8,59,16,1,snow?'#fff1dc':rim);r(x-7,74,14,1,rim);
      if(gothic)r(x,38,1,12,shade);
    }
    r(130,76,67,2,snow?'#fff1dc':rim);
  } else if(city.includes(id)) {
    // A stepped office building with a scattering of occupied floors.
    const x=169+n(8);
    for(let i=0;i<4;i++) {
      const w=3+i*3,y=34+i*10;
      r(x-w,y,w*2+1,101-y,shade);r(x-w,y,w,101-y,face);r(x-w,y,w,1,rim);
      for(let j=x-w+2;j<=x+w-1;j+=3) {
        for(let k=y+3;k<(i===3?99:y+10);k+=4) if(!n(3)) r(j,k,1,2,glass);
      }
    }
    r(x,20,1,17,shade);r(x-1,19,2,2,'#ff7b5c');
    r(139,85,11,9,shade);r(139,87,9,2,face);slope(144,80,14,1,5,shade);
    line(140,94,149,102,shade);line(149,94,140,102,shade);
  } else if(['schoolofvibes','udub'].includes(id)) {
    // The top of the ridge shows through a gap to the right of the chapel.
    for(const [x,y,w] of [[288,56,28],[265,40,32],[251,63,14]]) {
      const high=day?'#7b647c':'#554569';
      for(let j=0;y+j<107;j++) {
        const d=Math.floor(j*.7+n(3)),left=Math.max(239,x-d);
        r(left,y+j,x+d+1-left,1,high);
        r(x+Math.floor(j*.17),y+j,Math.ceil(d*.8),1,face);
        if(j<w*.29+n(4)) r(left,y+j,d+1,1,day?'#fff1c8':'#f1bfd0');
      }
    }
    for(let x=237;x<324;) {
      const y=85+n(15),w=8+n(13);
      r(x,y,w,109-y,shade);
      for(let a=2;a<w-1;a+=4) r(x+a,y+3,2,2,n(2)?glass:face);
      x+=w;
    }
  } else if(['mitt','notreshame','wiscornsin','caltek','harvarsity','princetron','utawesome'].includes(id)) {
    const x=170;
    oval(x,88,18,17,shade);oval(x-2,88,15,16,face);oval(x-6,86,8,11,rim);
    r(x-3,69,7,5,shade);r(x-2,70,2,3,glass);r(x,64,1,5,shade);
    if(id==='utawesome') {
      r(x-1,51,2,16,shade);r(x+1,51,13,8,'#fff8df');
      r(x+1,55,13,4,'#c6493b');r(x+1,51,5,8,'#24446b');r(x+2,54,2,2,'#fff8df');
    }
    r(x-21,87,42,18,shade);r(x-21,87,42,1,snow?'#fff0df':rim);
    for(let a=-17;a<18;a+=5) {r(x+a,90,3,11,face);r(x+a,90,1,11,rim);}
  }
}

// A permanent move puts the new colors on both sides of the clock. A
// visiting appointment retains one banner from the degree-granting school.
function banners(p,s) {
  const {id,visiting}=s.program;
  if(!visiting && !s.relocationHistory?.some?.(m=>m?.status==='completed' && m.schoolId===id)) return;
  const colors={navy:'#294573',red:'#a63a45',gold:'#eca651',teal:'#268980',cream:'#ffe2ae',slate:'#536179'};
  for(const [x,school] of [[205,visiting?.homeId||id],[229,id]]) {
    const crest=schools.find(a=>a.id===school)?.crest;
    const base=colors[crest?.c1]||colors.navy,trim=colors[crest?.c2]||colors.gold;
    p.r(x,82,6,16,base);p.r(x,98,2,2,base);p.r(x+4,98,2,2,base);
    p.r(x,82,6,1,trim);p.r(x+1,88,4,2,trim);p.r(x+2,87,2,4,trim);
    p.r(x+5,83,1,16,'#1514306b');
  }
}

function glass(p,n,snow) {
  const {r,line}=p;
  if(snow) {
    for(let i=0;i<130;i++) {
      const x=n(360),y=n(245)-95;
      if(x>=207 && x<=231 && y>=52 && y<=76) continue;
      r(x,y,1+n(2),1,'#e1f3ffd9');
      if(!n(9)) {r(x+1,y-1,1,3,'#f9fbffac');r(x,y,3,1,'#f9fbffac');}
    }
    for(const [a,b] of [[205,47],[237,47]]) line(a,b,220,22,'#fff1ea');
    r(205,78,32,1,'#e1f0ff');
    for(let x=0;x<360;x+=6) r(x,151-n(3),7,5,'#c6daea');
  } else {
    for(let i=0;i<97;i++) {
      const x=n(360),y=n(238)-92;
      if(x>=208 && x<=233 && y>=45 && y<=75) continue;
      line(x,y,x-1,y+n(6)+1,'#d7e4ff58');
      if(!n(3)) {
        r(x-2,y+7,3,2,'#26386871');r(x-1,y+8,2,1,'#d8eaffaf');
      }
    }
  }
}

export function drawWindow(p,s,time,panorama=false) {
  if(!s?.program) return;
  const n=landscape(s.program.id);
  const day=time==='day'||time==='dawn';
  const which=season(s,time),snow=which==='snow';
  const id=s.program.id;
  if(!panorama) landmarks(p,s,n,day,which,time);
  banners(p,s);
  // Only the landscape receives the cool glaze. Lamp, window and desk are
  // painted by the caller after restoring the original canvas state.
  p.ctx.save();
  if(palms.includes(id)) {
    palm(p,52+n(5),71,6,day,which);
    palm(p,308+n(5),56,-9,day,which);
    if(which==='flowers') {
      for(const [x,y] of [[15,88],[35,96],[56,102],[288,80],[319,85],[345,72]])
        leaves(p,n,x,y,10,leafColors.flowers);
    }
  } else if(cactusTowns.includes(id)) {
    cactus(p,47,51,day,which);
    cactus(p,299,42,day,which);
  } else {
    bough(p,n,which,false,day);
    bough(p,n,which,true,day);
    if((snow || which==='buds' || which==='copper') && time!=='rain')
      sparrow(p,63,75);
  }
  if(!day) {
    const glaze=p.ctx.createLinearGradient(0,0,360,0);
    const c=time==='rain'?'#19224767':'#19113b4d';
    for(const [offset,color] of [[0,c],[.17,c],[.32,'#19113b00'],[.68,'#19113b00'],[.83,c],[1,c]])
      glaze.addColorStop(offset,color);
    p.r(0,0,360,153,glaze);
  }
  p.ctx.restore();
  const weather=landscape(s.program.id+'-'+s.month);
  if(snow || time==='rain') glass(p,weather,snow);
  else if(which==='green' && !day && !desert.includes(id)) {
    for(const [x,y] of [[40,89],[61,64],[94,86],[301,52],[328,76]]) {
      p.light(x,y,7,'#f9da6766');p.r(x,y,1,1,'#fff5b0');
    }
  }
}

// The transparent animation layer is above the actors. Each strip stops at
// the first foreground prop. Keep the campus clock face clear.
const topPanes=[[0,17],[25,53],[86,190],[284,52],[344,16]];
const cafeTop=[[0,17],[25,23],[52,26],[86,190],[284,26],[314,22],[344,16]];
const labPanes=[[0,17,150],[25,47,94],[86,36,47],[122,20,78],[142,59,75],
  [201,38,38],[239,37,68],[284,52,68],[344,16,93]];
const paperPanes=[[0,17,109],[25,53,70],[86,14,70],[100,101,53],
  [201,38,38],[239,37,53],[284,52,51],[344,16,51]];
const cafePanes=[[0,17,91],[25,23,45],[52,26,45],[86,60,82],[146,55,113],
  [201,38,38],[239,37,79],[284,26,45],[314,22,45],[344,16,113]];

export function clipCampusSky(ctx,scene='lab') {
  ctx.beginPath();
  const cafe=scene==='lunch'||scene==='photo';
  const panes=cafe?cafePanes:['home','chat','lab'].includes(scene)?labPanes:
    ['file','letter','offer','report'].includes(scene)?paperPanes:null;
  if(panes) {
    for(const [x,w] of cafe?cafeTop:topPanes) ctx.rect(x,-96,w,88);
    for(const [x,w,height] of panes) {
      let h=height;
      if(scene==='chat' && x<244 && x+w>116) h=Math.min(h,42);
      if(scene==='photo' && x===146) h=66;
      ctx.rect(x,1,w,h);
    }
    if(cafe) {
      ctx.rect(25,70,53,14);ctx.rect(284,70,52,12);
    }
  } else {
    // In the courtyard the trees and path lights are in front of the
    // weather. The graduate's mortarboard reaches above the crowd.
    const head=scene==='grad'||scene==='future'?81:152;
    ctx.rect(0,-96,360,61);
    ctx.rect(94,-35,15,183);
    ctx.rect(109,-35,25,Math.min(head,108)+35);
    ctx.rect(134,-35,67,head+35);
    ctx.rect(201,-35,38,73);
    ctx.rect(239,-35,22,Math.min(head,108)+35);
  }
  ctx.clip();
}

export function drawWeather(p,s,time,frame,scene='lab') {
  if(!s?.program) return;
  const which=season(s,time),snow=which==='snow',rain=time==='rain' && !snow;
  const id=s.program.id;
  const dark=time==='evening'||time==='night';
  const summer=which==='green' && dark && !desert.includes(id);
  const petals=which==='flowers' || (['turning','gold','copper'].includes(which)
    && !palms.includes(id) && !cactusTowns.includes(id));
  const sparkle=waterfrontCampus(id) && (scene==='lunch'||scene==='campus');
  const beacon=dark && plains.includes(id) && id!=='purdont';
  if(!rain && !snow && !summer && !petals && !sparkle && !beacon) return;
  const {ctx,r}=p;
  ctx.save();
  clipCampusSky(ctx,scene);
  if(snow || rain) {
    for(let i=0;i<(snow?41:64);i++) {
      const t=frame+i*113;
      const wind=snow?Math.sin(t/12)*5:-t;
      const x=Math.floor(((i*97+wind)%360+360)%360);
      const y=Math.floor((i*41+frame*(snow?.9+i%3*.45:7+i%3*2))%252)-97;
      if(rain) {
        const length=5+i%5,half=Math.ceil(length/2);
        r(x,y,1,half,'#c9daf35c');
        r(x-1,y+half,1,length-half,'#c9daf35c');
      }
      else r(x,y,1+i%2,1+i%2,i%3?'#e1f3ffd9':'#fff4e8');
    }
    ctx.restore();
    return;
  }
  if(sparkle) {
    for(let i=0;i<4;i++) {
      const t=(frame+15*i)%43;
      if(t<18) r(149+i*11+Math.floor(t/5),96-i%2*4,1+Math.min(t,18-t)/2,1,'#fff2cdbd');
    }
  }
  if(beacon && frame%42<6) {
    p.light(161,34,8,'#ff815a88');r(160,33,2,2,'#ffdc90');
  }
  if(summer) {
    for(let i=0;i<6;i++) {
      const t=frame+i*101;
      const x=(i%2?313:47)+Math.sin(t/16)*18,y=68+Math.cos(t/17)*28;
      if(t%35<21) {
        p.light(x,y,7,'#f3d54c91');
        r(x,y,t%35<10?2:1,1,'#fff7ba');
      }
    }
  } else if(petals) {
    const flower=which==='flowers';
    for(let i=0;i<6;i++) {
      const t=frame+i*167;
      const y=49+Math.floor((t*(.65+i%3*.2))%95);
      const x=(i%2?307:35)+Math.sin(t/9)*9+(i%2?-1:1)*(y-49)*.55;
      r(x,y,2,1,flower?'#ffced2':'#ffb457');
      r(x+Math.sin(t/3),y+1,1,1,flower?'#e6899a':'#d75933');
    }
  }
  ctx.restore();
}
