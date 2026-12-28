// Three illustrated plates for the last chapter. Only the frame counter moves.
// The same frame is also the print original for that player's saved yearbook.
import { appearance } from './avatars.js';
import { kitchenMemory } from '../data/kitchen.js';
import { purchaseMemory } from '../data/purchase-memory.js';
import { kitchen } from './yearbook-kitchen.js';
import { familyGift, dinnerForTwo } from './yearbook-purchases.js';

const ink='#181438',plum='#412454',paper='#fff1cc',sun='#ffcb59',lime='#cbfa76';
const rose='#ff736f',coral='#e94b52',peach='#ffac7c',mint='#85ebcd',sea='#2c9297';

// Flat planes, cut out along pixel rows. All the cutouts are convex.
function facet(p,color,...points) {
  let top=180,bottom=0;
  for(let i=1;i<points.length;i+=2) {
    top=Math.min(top,points[i]);bottom=Math.max(bottom,points[i]);
  }
  for(let y=top;y<bottom;y++) {
    let a=360,b=0;
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
      const t=points[i+1],u=points[j+1];
      if((t<=y)===(u<=y)) continue;
      const x=Math.round(points[i]+(points[j]-points[i])*(y-t)/(u-t));
      a=Math.min(a,x);b=Math.max(b,x);
    }
    if(b>=a)p.r(a,y,b-a+1,1,color);
  }
}

function star(p,x,y,k,c) {
  for(let i=0;i<k;i++) {
    const w=Math.round(k*(1-i/k)**2);
    p.r(x-w,y+i,2*w+1,1,c);
    if(i) p.r(x-w,y-i,2*w+1,1,c);
    p.r(x-w,y-i,w+1,1,paper);
  }
  p.r(x-k,y,2*k+1,1,c);
}

function scarf(p,x,y,t) {
  const d=Math.round(3*Math.sin(t*2));
  facet(p,coral,x-6,y+3,x-22,y-1+d,x-36,y+d,x-32,y+6+d,x-15,y+9,x-3,y+8);
  p.line(x-6,y+3,x-22,y-1+d,rose,2);
  p.r(x-37,y+d,8,2,rose);p.r(x-35,y+7+d,8,2,coral);
  for(const a of [-26,-22]) p.line(x+a,y+1+d,x+a+2,y+7+d,sun,2);
  p.box(x-13,y,21,7,ink);p.box(x-12,y-1,19,6,rose);p.r(x-10,y+3,15,2,coral);
}

// Faces use the class roster's hair, glasses and complexion. The cover and
// the last bus stop show the same person, even when years have passed.
function face(p,x,y,who,k,looking,blink,smile) {
  const {ctx,r,box,oval}=p;
  const {skin,hair,h}=who,style=(h>>>9)%6;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  if(style===1||style===2) {
    box(-11,-9,22,22,ink,4);box(-10,-8,20,20,hair,3);
    if(style===2){oval(-7,-10,5,5,ink);oval(-7,-10,4,4,hair);}
  }
  box(-10,-10,21,20,ink,5);box(-9,-9,19,18,skin,4);
  box(-9,-8,19,13,skin,4);r(-8,3,4,4,'#963e5c4d');r(-6,7,9,2,'#76364b47');
  if(style!==4){
    box(-10,-12,20,10,ink,3);box(-9,-11,18,8,hair);
    r(-9,-6,5,9,hair);r(-5,-6,3,4,hair);r(0,-5,4,3,hair);
    if(looking<=0)r(7,-7,3,7,hair);
    if(style===3) for(let i=-7;i<=8;i+=5){oval(i,-9,4,4,ink);oval(i,-8,4,4,hair);}
    if(style===5) r(-2,-6,3,6,hair);
    r(-6,-10,7,1,'#ffd9a951');r(-8,-8,3,1,'#ffd9a951');
    if(smile) {r(-7,-12,10,1,peach);r(-9,-11,3,1,peach);}
  } else {
    r(-9,-4,2,6,hair);r(-4,-8,6,1,'#ffe8be74');
  }
  box(looking<0?8:-10,1,4,4,skin,1);
  const a=looking*2;
  for(const u of [a-4,a+4]) {
    if(blink) {r(u-1,1,4,1,ink);r(u,0,2,1,ink);}
    else {r(u,0,2,3,ink);r(u,0,1,1,paper);}
    if((h>>>12)%3===0) {
      r(u-2,-1,6,1,ink);r(u-2,3,6,1,ink);
      r(u-2,0,1,3,ink);r(u+3,0,1,3,ink);r(a,0,2,1,ink);
    }
  }
  r(a-6,4,3,1,'#fb735ca8');r(a+5,4,3,1,'#fb735ca8');
  if(smile){r(a-2,5,6,2,ink);r(a-1,6,4,2,coral);r(a-1,5,4,1,paper);}
  else r(a,6,3,1,plum);
  ctx.restore();
}

function companion(p,x,y,k,dog,t,blink) {
  const {ctx,r,box,line,slope,oval}=p;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const coat=dog?paper:peach,dark=dog?'#b86848':'#d55242';
  const swish=Math.round(4*Math.sin(t*2)),end=dog?-11:-22;
  for(const [w,c,d] of [[7,ink,0],[5,dark,1]]) {
    line(7+d,-6+d,15+d,-10+d,c,w);
    line(15+d,-10+d,16+swish+d,end+d,c,w);
  }
  box(16+swish,end,7,6,ink);box(17+swish,end+1,5,4,coat,1);
  box(-10,-16,23,17,ink,4);box(-9,-15,21,15,coat,3);
  box(-8,-7,15,7,paper);r(8,-7,3,4,dark);
  if(!dog)for(const d of [-9,7]){
    slope(d,-29,13,2,13,ink);slope(d,-26,9,1,10,peach);slope(d,-23,5,1,6,coral);
  }
  box(-14,-22,27,17,ink,4);box(-13,-21,25,15,coat,4);
  if(dog) {
    box(0,-20,11,12,sun,3);
    for(const a of [-17,9]) {
      box(a,-20,8,15,ink);box(a+1,-19,6,13,dark);
      r(a+2,-17,2,7,peach);
    }
  } else {
    for(let i=0;i<3;i++) slope(-5+i*4,-21,1,3,5,dark);
    for(const d of [-1,1]) {
      line(d*8,-11,d*16,-12,paper);line(d*9,-9,d*15,-8,paper);
    }
  }
  for(const u of [-8,3]){
    if(blink)r(u,-12,4,1,ink);
    else {box(u,-15,4,5,ink,1);r(u+1,-15,2,2,paper);}
  }
  box(-6,-11,10,5,paper,1);r(-3,-11,4,2,dog?ink:coral);
  r(-2,-9,2,2,ink);r(-3,-8,4,1,ink);
  if(dog)r(-2,-7,3,3,rose);
  r(-6,-5,13,2,sea);r(-1,-5,4,3,sun);
  for(const u of [-11,4]) {
    box(u,-5,8,6,ink);box(u+1,-4,6,4,paper,1);r(u+4,-2,1,2,peach);
  }
  ctx.restore();
}

function pages(p,x,y,w,i) {
  const {r,line,box}=p;
  const end=x+w;
  box(x-1,y-1,w+2,18,ink);
  r(x,y,w,15,'#ed996d');r(x+1,y,w-12,13,paper);
  r(x+4,y+1,w-22,2,'#fffae5');r(end-11,y,11,12,peach);
  for(let j=0;j<3;j++) {
    const d=(i*9+j*17)%40;
    r(x+1,y+5+j*3,14+d,1,peach);r(x+40+d,y+5+j*3,w-43-d,1,'#de8762');
    r(end-24+d%9,y+6+j*3,20,1,'#b35956');
  }
  r(x,y+13,w,2,'#ac5160');r(x+4,y+15,w-3,1,ink);
  r(x+9,y-1,23,1,paper);line(end-11,y,end-3,y+6,'#ad4456');
  if(i%2===0) {
    r(end-23,y+5,31,7,ink);r(end-24,y+4,30,6,i===2?rose:lime);
    r(end-16,y+5,2,5,'#c151553f');
  } else {
    r(x-10,y+3,44,7,ink);r(x-9,y+3,42,5,i===3?mint:sun);
  }
}

function thesis(p) {
  const {r,box,slope,line}=p;
  // Offsets keep the pile one draft away from falling over.
  [[49,148,253],[76,133,211],[65,118,245],[108,103,166],[127,88,123],[155,73,93]]
    .forEach(([x,y,w],i)=>pages(p,x,y,w,i));
  // A torn-out figure clipped to the front of the stack.
  r(148,102,62,54,'#58225269');r(146,98,60,54,ink);r(147,99,58,52,paper);
  slope(198,142,17,1,10,peach);r(151,105,24,3,plum);r(151,111,43,1,'#ac7a70');
  r(153,116,43,23,'#f1bc8d');r(156,119,38,18,'#ffdfaa');
  for(let i=0;i<5;i++) {
    const h=[5,9,8,13,17][i];
    r(158+7*i,137-h,5,h,i===4?coral:sea);
  }
  line(153,143,169,143,'#bc816b');line(153,146,180,146,'#bc816b');
  box(184,94,12,17,ink);box(186,96,8,13,paper);
  r(189,98,2,8,plum);r(187,94,8,2,mint);
  r(97,132,7,25,coral);slope(100,154,1,7,6,coral);
}

function mail(p,x,y,w,h,returned) {
  const {r,box,line,oval,slope}=p;
  const mid=x+Math.floor(w/2),fold=y+Math.floor(h*.55);
  box(x-2,y-2,w+4,h+4,ink);box(x,y,w,h,returned?peach:'#ffdc96');
  line(x,y+h-1,mid,y+Math.floor(h*.34),'#bd5e58',2);
  line(x+w-2,y+h-1,mid,y+Math.floor(h*.34),'#c66d58',2);
  slope(mid,y,1,w,fold-y+1,paper);
  line(x,y+1,mid,fold,'#d78469');line(x+w-1,y,mid,fold,'#d78469');
  r(x+4,y+2,w-8,2,'#fffbdd');
  if(returned) {
    // A red return stamp with the arrow pointing back to the sender.
    r(mid-9,fold-7,22,15,coral);r(mid-7,fold-5,18,11,paper);
    r(mid-4,fold-2,11,3,coral);r(mid+5,fold,2,4,coral);
    for(let i=0;i<5;i++)r(mid-6+i,fold-1-i,1,1+i*2,coral);
  } else {
    oval(mid,fold,7,7,'#8e3452');oval(mid,fold-1,6,6,coral);
    r(mid-3,fold-4,6,2,rose);r(mid-1,fold-2,2,4,sun);
  }
}

function mountainOfMail(p) {
  mail(p,148,73,98,35,false);mail(p,104,102,77,31,true);
  mail(p,183,101,79,30,false);mail(p,53,121,90,42,false);
  mail(p,226,121,79,42,true);mail(p,134,119,94,44,true);
}

function boulder(p,applicant) {
  const {oval,r,line}=p;
  const edge=applicant?peach:'#9f88eb',face=applicant?paper:'#cec0ff';
  const base=applicant?'#d37562':'#6d52af',deep=applicant?'#a04356':'#473584';
  oval(208,45,32,30,ink);oval(208,45,30,29,deep);
  facet(p,base,181,34,190,22,206,16,226,23,237,42,224,62,198,70,181,55);
  facet(p,edge,181,35,194,20,207,16,215,32,201,46,183,48);
  facet(p,face,180,35,191,21,206,16,208,23,191,30);
  facet(p,face,181,36,191,34,186,48,182,54);
  facet(p,edge,207,16,224,22,233,34,215,31);
  facet(p,edge,198,70,184,59,181,52,194,51);
  facet(p,deep,204,53,228,41,224,60,205,69);
  facet(p,plum,217,57,237,47,231,61,221,69,209,74);
  line(185,30,194,21,paper,2);r(196,19,7,2,paper);
  line(201,46,211,41,deep,2);line(211,41,219,44,deep,2);
  line(211,41,214,35,deep);line(192,28,197,35,base,2);
  r(228,37,4,3,edge);r(201,60,4,3,edge);r(198,56,2,2,face);
}

function climb(p,s,f,t) {
  const {r,line,box,slope}=p;
  const who=appearance(s.player?.name),grad=!!s.milestones?.graduated;
  const a=Math.round(1.3*Math.sin(t*2));
  // One shoe has slipped back a step.
  for(const [w,c,d] of [[11,ink,0],[7,'#4e4b85',2]]) {
    line(138+d,65+d,126+d,75+d,c,w);line(126+d,75+d,115+d,92+d,c,w);
    line(139+d,65+d,151+d,68+d,c,w);line(151+d,68+d,145+d,78+d,c,w);
  }
  for(const [x,y] of [[113,96],[144,81]]) {
    box(x,y,16,7,ink);r(x+1,y+1,9,3,rose);r(x,y+5,16,2,paper);
  }
  line(138,60,150,49,ink,16);line(140,61,152,50,grad?plum:lime,12);
  line(139,65,152,52,grad?'#856aba':'#62bb83',6);
  line(139,62,151,51,grad?sun:lime,3);
  scarf(p,151,51,t);
  face(p,157+a,42+a,who,1,1,f===33||f===34,false);
  for(const [w,c,d] of [[10,ink,0],[6,grad?plum:lime,2]]) {
    line(148+d,54+d,163+d,58+d,c,w);line(163+d,58+d,173+d,49+d,c,w);
  }
  line(152,56,165,60,grad?sun:paper,2);line(165,60,175,51,grad?sun:paper,2);
  box(173,46,9,10,ink);box(174,47,7,8,who.skin);r(176,47,5,2,'#ffdea684');
  if(grad) {
    box(145+a,25+a,23,9,ink);
    slope(156+a,16+a,41,2,7,ink);slope(156+a,23+a,2,41,7,ink);
    line(139+a,22+a,156+a,16+a,'#9578c1',2);
    line(156+a,16+a,174+a,22+a,'#6e539d');
    line(143+a,23+a,156+a,24+a,sun,2);r(142+a,23+a,2,14,sun);
    box(140+a,34+a,6,6,sun,1);r(141+a,35+a,2,5,peach);
  }
}

function cover(p,s,f,t) {
  const {r,oval}=p;
  for(let i=0;i<30;i++) {
    const x=23+(i*79)%311,y=18+(i*53)%136;
    r(x,y,1+i%2,2,i%4?'#8069b8':'#eec7b3');
  }
  // Four repeating colors let the orbit turn slowly across the loop seam.
  for(let i=0;i<12;i++) {
    const a=t/3+i*Math.PI/6+.19;
    const x=180+Math.round(Math.cos(a)*151);
    const y=90+Math.round(Math.sin(a)*66);
    star(p,x,y,i%4===0?8:4,[sun,peach,lime,paper][i%4]);
  }
  oval(179,156,147,9,ink);
  if(s.program) thesis(p);else mountainOfMail(p);
  boulder(p,!s.program);
  climb(p,s,f,t);
  companion(p,280,s.program?117:120,1,!!s.flags?.dog,t,f===24||f===25);
  // A loose page takes the scenic route down the hill.
  const x=67+Math.round(Math.sin(t)*5),y=58+Math.round(Math.cos(t)*6);
  facet(p,paper,x,y,x+22,y+6,x+15,y+30,x-8,y+24);
  facet(p,peach,x,y,x+8,y+3,x-3,y+8);
  for(let i=0;i<3;i++)p.line(x+3-i,y+10+i*4,x+14-i,y+13+i*4,'#a85e69');
  r(x+11,y+21,4,4,coral);
}

function cafe(p,t,pet) {
  const {r,line,oval,slope,light}=p;
  // A string of bulbs above the booth. The shaded lamps echo Friday lunch.
  for(let i=0;i<16;i++) {
    const x=36+i*18,y=17+Math.round(11*Math.sin(i*Math.PI/16));
    line(x,y,x+18,17+Math.round(11*Math.sin((i+1)*Math.PI/16)),'#286569');
    if(i===7 || i===8 || i===9 || i===0 || i===15) continue;
    r(x,y,1,6,'#68ada0');oval(x,y+6,3,3,[sun,rose,mint][i%3]);
    r(x-1,y+4,2,2,paper);light(x,y+6,9,'#ffb57347');
  }
  for(const x of [44,316]) {
    const y=49+Math.round(1.3*Math.sin(t));
    r(x-1,15,3,y-14,'#287375');
    light(x,y+15,29,'#ffbd624f');
    oval(x,y+13,8,7,sun);oval(x-1,y+13,6,5,paper);
    slope(x,y,40,9,13,ink);slope(x-2,y+1,31,8,11,sea);
    slope(x-5,y+2,15,4,10,mint);
    r(x-20,y+11,41,3,ink);r(x-18,y+13,37,2,peach);
    for(const d of [-1,1])line(x+d*5,y+24,x+d*8,y+28,sun,2);
  }
  for(const d of [-1,1]) {
    const x=180+d*(pet?112:123);
    for(const [w,h,a] of [[11,23,1],[9,17,16],[15,9,-14]]) {
      const u=x+d*a, y=122-h;
      oval(u,y,w,h,'#166363');
      line(u+d*3,y-h+5,x,119,'#34947c',2);
    }
  }
}

function friend(p,x,y,name,color,looking,blink) {
  const {box,r,slope}=p;
  const who=appearance(name);
  box(x-36,y+17,73,43,ink,10);box(x-33,y+19,67,40,color,9);
  slope(x,y+19,1,31,18,ink);slope(x,y+20,1,23,13,paper);
  r(x-26,y+25,5,20,'#fff3b944');r(x+21,y+25,7,23,'#0e203743');
  box(x-9,y+8,19,19,ink);box(x-7,y+9,15,15,who.skin);
  face(p,x,y,who,2,looking,blink,true);
}

function coffee(p,x,y,c,t) {
  const {r,box,oval}=p;
  oval(x,y+1,20,5,'#893c4977');oval(x,y-1,18,4,creamSaucer);
  box(x+9,y-17,12,13,ink,3);box(x+10,y-16,10,11,c);box(x+11,y-13,6,5,ink,1);
  box(x-12,y-20,25,20,ink,4);box(x-11,y-19,23,18,c,4);
  r(x-8,y-15,3,9,'#fff5ce80');r(x+6,y-16,4,12,'#46204b50');
  oval(x,y-19,12,4,ink);oval(x,y-19,11,3,paper);oval(x,y-18,9,2,'#73354b');
  r(x-6,y-19,5,1,peach);
  // Two curls of steam. Keep them behind the faces even in the print frame.
  for(let i=0;i<9;i++) {
    const w=2+Math.floor(i/4);
    const dx=Math.round(2*Math.sin(i*.7+t*2));
    r(x-5+dx,y-24-i*2,w,2,i>5?'#fff9d059':'#fff9d09e');
    if(i<6)r(x+2-dx,y-24-i*2,2,2,'#fff9d09e');
  }
}

const creamSaucer='#ffe3ba';
function pastry(p,x,y) {
  const {r,oval,slope}=p;
  oval(x,y+4,36,9,'#8e384456');oval(x,y+2,33,9,sea);
  oval(x,y,33,9,paper);oval(x,y,28,6,'#f8bf89');
  // One croissant left. Nobody's reached for it yet.
  for(const d of [-1,1]) {
    slope(x+d*20,y-5,1,12,9,'#9b4352');
    oval(x+d*16,y-5,8,8,'#9b4352');oval(x+d*16,y-6,7,6,'#ef813f');
    oval(x+d*11,y-9,7,9,'#a94e45');oval(x+d*11,y-9,6,8,'#ffae43');
    r(x+d*11-3,y-14,6,3,paper);
  }
  oval(x,y-10,9,10,'#a94e45');oval(x,y-11,7,9,sun);r(x-4,y-17,8,3,paper);
  r(x+10,y+3,3,2,'#b45a40');r(x+14,y+1,2,2,'#b45a40');
}

function life(p,s,f,t) {
  const order=purchaseMemory(s);
  if(order && order.id!=='dinner') {
    return familyGift(p,order.id,t,(x,y)=>face(p,x,y,appearance(s.player?.name),1,0,f===24||f===25,true));
  }
  const memory=!order && kitchenMemory(s);
  if(memory) return kitchen(p,memory,t);
  const {oval,r,line,box}=p;
  const pet=!order && (s.flags?.cat||s.flags?.dog);
  const friends=s.peers||[];
  const table=friends.find(a=>a.id===s.story?.tablePeer)||friends[0];
  const other=friends.find(a=>a!==table);
  const name=s.player?.name;
  cafe(p,t,pet);
  if(order) {
    friend(p,122,62,name,rose,1,f===33||f===34);
    friend(p,238,62,order.name,mint,-1,f>=47&&f<51);
  } else if(pet) {
    friend(p,134,64,name,rose,1,f===33||f===34);
    for(const [w,c,d] of [[17,ink,0],[12,rose,2]]) {
      line(150+d,84+d,181+d,69+d,c,w);
      line(181+d,69+d,207+d,69+d,c,w);
    }
  } else {
    friend(p,180,57,name,rose,0,f===33||f===34);
    friend(p,102,69,table?.name||'Friday',mint,1,f>=47&&f<51);
    friend(p,257,69,other?.name||'Lunch',sun,-1,f>=9&&f<12);
  }
  oval(180,139,130,26,'#11273b');
  oval(180,130,126,33,ink);oval(180,129,123,31,'#964153');
  oval(180,124,123,32,'#f97454');oval(180,119,124,31,sun);
  oval(180,119,121,29,'#ed8758');oval(179,116,110,24,'#fca65f');
  for(const x of [95,115,137,223,246,265])r(x,126+(x%7),12,2,'#e87248');
  if(order) return dinnerForTwo(p,t);
  if(pet) {
    const dog=!!s.flags.dog;
    companion(p,229,102,2,dog,t,f===24||f===25);
    const a=26+Math.round(3*Math.sin(t*2)),u=191+Math.round(Math.sin(t*2)*2);
    const hand=appearance(name).skin;
    box(u,67,13,16,ink,3);box(u+1,68,11,14,hand,3);
    for(let i=0;i<3;i++)r(u+6,70+i*4,7,3,hand);
    r(u+3,68,6,2,'#ffecbe88');
    coffee(p,118,127,mint,t);
    pastry(p,189,136);
    if(dog) {
      oval(252,123,13,4,'#a9454c67');oval(252,115,9,9,ink);oval(252,115,7,7,lime);
      for(let i=0;i<11;i++)r(248+Math.round(Math.sin(.56*i)*2),110+i,2,1,paper);
    } else {
      line(248,118,260,127,coral,2);line(260,127,271,121,coral,2);
      oval(245,118,12,7,ink);oval(245,118,10,5,mint);
      oval(246,114,4,4,sea);r(238,117,3,3,ink);
    }
    box(168,a,10,8,rose);box(178,a,10,8,rose);p.slope(178,a+6,1,20,11,rose);
    r(171,a+2,4,2,paper);
  } else {
    for(const [x,d,color,person] of [[78,1,mint,table?.name||'Friday'],[269,-1,sun,other?.name||'Lunch']]) {
      line(x,91,x-8*d,106,ink,14);line(x+2,91,x-8*d+2,106,color,10);
      box(x-3,105,14,12,ink,3);box(x-2,106,12,10,appearance(person).skin);
      r(x,107,6,2,'#ffeeb177');r(x,111,8,1,'#742b434d');
    }
    coffee(p,109,128,paper,t);coffee(p,244,126,rose,t+2);
    coffee(p,181,114,mint,t+4);
    pastry(p,179,143);
  }
}

function horizon(p,t) {
  const {oval,r,line,slope,grad}=p;
  // The dawn starts inside an oval, then spreads out past its edges in
  // long bands of cloud, water and asphalt.
  oval(180,83,124,68,grad(15,107,['#65569a','#d36a92','#ff9965','#ffdb84']));
  for(const [x,y] of [[45,69],[63,45],[104,24],[130,42],[157,30],[176,36],[248,36],[295,52],[312,68]])
    star(p,x,y,x%3+2,paper);
  oval(207,87,39,39,'#ffb56d');oval(207,87,35,35,'#ffd979');
  oval(207,87,32,32,paper);
  for(const [x,y,w] of [[85,48,38],[240,59,61],[118,71,79],[162,85,58],[280,80,40]]) {
    const u=x+Math.round(Math.sin(t+y)*3);
    r(u,y,w,2,'#ffbe91');r(u+8,y-3,Math.floor(w*.4),3,'#ffad87');
    r(u-10,y+2,w+19,1,'#ffedb5');
  }
  for(const [x,y,w] of [[68,84,66],[114,73,91],[148,84,74],[232,88,86],[267,76,76],[302,91,64]])
    slope(x,y,w,3,111-y,'#b36382');
  for(const [x,y,w] of [[86,86,79],[145,97,86],[269,91,89],[303,93,59]]) {
    slope(x,y,w,5,111-y,'#774975');
    line(x-1,y,x+Math.floor(w/2)-1,110,'#ff9174');
  }
  r(65,110,239,24,grad(110,25,['#ffb977','#dc7180','#784b80']));
  for(let i=0;i<17;i++){
    const x=207+Math.round(9*Math.sin(i*31+t*2));
    const w=30-i;
    r(x-(w>>1),111+i,w,1,i%3?sun:paper);
    r(128+i*43%153,111+i,10,1,'#f2a892');
  }
  // The clock seen through the lab window is still just visible.
  r(247,102,51,10,plum);slope(273,96,55,42,7,plum);
  r(261,82,16,24,ink);slope(269,65,21,1,18,ink);r(269,61,1,8,ink);
  line(269,66,261,82,'#e57672');
  oval(269,90,5,5,peach);r(269,86,1,5,ink);r(266,90,4,1,ink);
  for(let i=0;i<8;i++)r(249+i*6,104,2,4,i%3?peach:'#99527a');
  for(const [x,y,w] of [[39,109,91],[48,115,112],[55,121,129],[242,112,74],[261,119,63],[224,127,106]])
    r(x,y,w,6,plum);
  for(const [x,y,w] of [[25,113,80],[59,119,81],[240,115,77],[257,120,74],[277,126,43]])
    r(x,y,w,3,'#744572');
  for(const [x,y,h] of [[51,84,38],[67,90,24],[293,91,35],[306,80,50],[321,99,30]]) {
    slope(x,y,Math.floor(h*.55),1,h,ink);slope(x,y+5,Math.floor(h*.55),2,h-3,ink);
  }
  // A small flock above the ridge.
  for(const [x,y] of [[192,43],[204,36],[218,41]]) {
    const a=x+Math.round(8*Math.sin(t)),b=y+Math.round(2*Math.cos(t*2+x));
    const dy=Math.round(2*Math.sin(t*4+y))-1;
    for(const d of [-1,1]) {
      line(a,b,a+d*3,b+dy,plum);r(a+d*3-1,b+dy,3,1,plum);
    }
  }
}

function stop(p) {
  const {box,r,line,oval}=p;
  r(47,131,269,14,ink);r(30,137,302,6,ink);r(22,143,316,5,'#583968');
  r(34,148,283,8,'#38295c');r(63,156,222,4,'#38295c');
  for(const [x,y,w] of [[30,150,46],[94,150,78],[204,150,38],[265,150,51],[153,159,55]])
    r(x,y,w,2,y===159?'#86567d':'#e27f74');
  r(79,142,171,2,'#9b5674');r(99,142,47,1,peach);
  // A bench and the pictogram on the last stop out of town.
  for(const x of [88,127]) {
    r(x,115,4,22,ink);line(x,124,x-5,136,ink,3);
  }
  for(const y of [114,120,126]) {
    r(81,y,55,5,ink);r(82,y,54,1,'#dc7162');r(82,y+1,49,2,'#8e4b66');
  }
  r(72,73,6,64,ink);r(76,80,2,50,'#df745f');
  oval(75,70,19,19,ink);oval(75,70,16,16,rose);oval(75,70,13,13,paper);
  box(65,60,21,18,ink,4);box(67,63,17,8,mint);
  r(75,62,1,10,ink);r(69,73,3,2,sun);r(79,73,3,2,sun);
  for(const x of [68,79])r(x,76,4,4,ink);
  box(67,91,17,18,ink);r(69,93,13,14,paper);
  for(let i=0;i<4;i++)r(71,95+i*3,9,1,i?'#af6364':coral);
}

function dawn(p,s,f,t) {
  const {r,line,box,oval}=p;
  horizon(p,t);stop(p);
  const who=appearance(s.player?.name);
  oval(142,138,38,3,ink);
  for(const x of [133,143]) {
    r(x,114,7,24,ink);r(x+1,119,4,15,'#493971');
    box(x,134,12,5,ink,1);r(x+1,138,10,1,paper);
  }
  box(127,99,25,25,ink,4);box(129,99,21,23,who.shirt,3);
  r(148,103,2,16,peach);r(131,119,18,3,'#3b2b5b');
  line(145,104,149,116,ink,6);line(147,104,150,114,'#574265',3);
  box(149,117,6,5,who.skin,1);
  box(119,103,17,20,ink,4);box(121,105,12,16,sea);r(123,111,8,3,mint);
  scarf(p,141,100,t);
  face(p,142,92,who,1,1,f===43||f===44,false);
  box(154,108,11,18,ink,1);r(156,111,7,13,peach);
  for(const x of [151,167])oval(x,137,2,2,ink);
  box(147,118,26,19,ink,3);box(149,120,22,15,sun);
  r(150,121,20,2,paper);r(150,130,21,4,'#ec784b');
  for(const x of [152,166])r(x,120,2,15,'#8e445b');
  r(158,123,6,6,paper);r(158,123,6,2,sea);
}

export function yearbookArt(p,s,kind,frame=0) {
  const f=frame%80,t=f*Math.PI/40;
  if(kind==='cover') cover(p,s,f,t);
  if(kind==='life') life(p,s,f,t);
  if(kind==='final') dawn(p,s,f,t);
}
