import { pick } from '../engine/probability.js';

export const dinnerSpot=s=>pick({rng:(s.seed^0x43414645)>>>0},['noodles','pizza','rice','soup']);

const ink='#201934',light='#fff0c1',gold='#ffd170',mint='#84e1cb';
const course=s=>s.journey.pages.at(-1)?.kind==='temper'?2:s.journey.pages.at(-1)?.kind==='motivation'?1:0;

function bowl(p,x,dish) {
  const {oval,r,slope,line}=p;
  oval(x,185,34,6,'#341d3b88');
  slope(x,162,28,68,25,ink);slope(x,162,25,62,23,'#cf7966');
  slope(x-5,162,17,46,21,light);
  oval(x,162,34,9,ink);oval(x,162,31,7,light);oval(x,162,29,6,'#c16739');
  const rice=dish==='rice';
  oval(x,rice?157:161,25,rice?10:5,rice?light:'#fed066');
  for(let i=0;i<13;i++)r(x+p.n(36)-18,p.n(6)+(rice?151:157),4,2,['#579754','#ed935e','#af582d'][i%3]);
  if(dish==='noodles') {
    oval(x-10,157,8,4,light);oval(x-10,157,4,3,'#ec9040');
    for(let i=0;i<2;i++)line(x+9+4*i,160,x+24+i*7,136,'#783842',2);
  }
  r(x-17,173,33,2,'#b5544f');
}

function pizza(p,last) {
  const {oval,line,slope}=p;
  oval(180,178,65,21,ink);oval(180,174,64,21,'#bb7960');oval(180,171,63,20,light);
  if(last) {
    slope(180,158,46,4,23,'#b85c33');slope(180,158,37,2,20,gold);
    oval(175,174,5,3,'#c34841');oval(182,166,5,3,'#c34841');return;
  }
  oval(180,167,56,18,'#ae4939');oval(180,164,56,18,'#e5904c');oval(180,163,50,15,gold);
  for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12;
    oval(180+Math.round(Math.cos(a)*37),162+Math.round(Math.sin(a)*10),5,3,i%4?'#bd4147':'#6d8b40');
  }
  for(const [x,y] of [[54,0],[0,17],[38,12],[38,-12]])line(180+x,164+y,180-x,164-y,'#a34639');
}

export function paintDinner(p,s,{portrait,mug}) {
  const {r,box,type,oval,line}=p;
  const dish=dinnerSpot(s),step=course(s);
  // A diner booth under the lanterns. Both people stay on screen as
  // plates arrive and the order changes.
  box(45,120,270,33,ink,6);box(48,123,264,28,'#9b4249',4);r(52,126,256,2,'#da7657');
  for(let x=58;x<313;x+=15)r(x,130,2,20,'#693550');
  p.ctx.save();p.ctx.beginPath();p.ctx.rect(0,0,360,149);p.ctx.clip();
  portrait(p,s.player.name,106,114,2.1);
  portrait(p,'dinner guest '+s.seed,251,112,2.25,true);
  p.ctx.restore();
  r(0,149,360,3,'#ffd57d');
  if(dish==='pizza') {
    pizza(p,step===2);
    for(let i=0;i<=Math.min(1,step);i++) {
      const x=i===0?78:273;
      box(x,150,22,33,ink);r(x+2,152,18,28,'#bf4453');r(x+2,159,18,8,light);
      r(x-2,149,26,4,light);line(x+11,149,x+9,138,mint,2);
    }
    return;
  }
  mug(p,57,171,mint);mug(p,285,164,light);
  const served=dish==='rice' || (dish==='noodles'?step>0:step===2);
  if(served) for(const x of [112,246]) bowl(p,x,dish);
  if(dish==='noodles') {
    box(150,140,60,35,ink,4);box(153,143,54,24,'#235261');type(158,149,'03:00',mint,2);
    r(160,172,40,4,ink);r(156,176,48,3,'#975443');
  } else if(dish==='soup') {
    box(161,134,39,55,ink,4);box(164,138,33,44,'#e68056');type(170,143,'ORDER',light);
    for(let i=0;i<step+1;i++) {r(169,152+i*10,8,6,gold);r(180,154+i*10,12,2,light);}
  } else {
    oval(180,173,27,6,'#351c3588');box(159,151,43,22,ink);box(161,151,39,19,'#cd7552');
    oval(181,152,22,6,ink);oval(181,152,20,4,light);
    if(step>0)oval(181,150,17,6,'#fff8dd');
  }
}

export function animateDinner(p,s,frame,tap) {
  const {r,box,type,oval}=p;
  const step=course(s),dish=dinnerSpot(s);
  for(const x of dish==='pizza'?[168,190]:dish==='soup' && step<2 || dish==='noodles' && !step?[]:[115,239]){
    for(let i=0;i<3;i++){
      const t=(frame+x+i*9)%27;
      r(x+Math.sin((t+x)/4)*3+i*5,151-t,2,5,t<13?'#fff5cd88':'#fff5cd37');
    }
  }
  const last=s.journey.pages.at(-1)?.choice;
  const words={question:'WHY?',teach:'PROF?',build:'DEMO?',demo:'APP!',explain:'AHA!',rerun:'OH!'};
  const text=tap?'CV!':words[last]||'PHD?';
  const y=95+Math.round(Math.sin(frame/5)*2);
  const bg=tap?gold:mint;
  box(149,y,61,23,ink,5);box(151,y+2,57,19,bg,4);
  p.slope(204,y+15,2,9,10,bg);
  type(180-text.length*4,y+6,text,ink,2);
  if(!step && dish==='noodles' && frame%8<4)r(173,149,5,10,'#235261');
  if(tap) for(let i=0;i<6;i++) {
    const a=i*Math.PI/3,d=tap.age*1.6;
    oval(tap.x+Math.sin(a)*d,tap.y+Math.cos(a)*d,2,2,i%2?mint:light);
  }
}

// The menu lowers to reveal the friend, replacing the applicant envelope
// on this opening only. The reader already handles reduced motion.
export function dinnerMenu(p,drop) {
  const {box,r,type,oval}=p;
  const y=61+Math.round(drop*194);
  box(80,y,200,165,ink,7);
  box(83,y+3,194,158,'#9b4249',6);
  for(const x of [88,182]) {
    box(x,y+9,90,145,light,4);
    r(x+6,y+14,78,2,'#d58f6c');
    type(x+29,y+24,'MENU',ink,2);
    for(let i=0;i<3;i++) {
      const row=y+53+33*i;
      oval(x+21,row,14,9,'#b36a4e');
      oval(x+21,row-2,14,8,gold);
      oval(x+20+i,row-2,8,5,['#d84b4c','#60a78d','#f69c4e'][i]);
      r(x+41,row-6,32,3,ink);
      r(x+41,row,26,2,'#ae7157');
      r(x+41,row+4,18,2,'#ae7157');
    }
  }
  r(177,y+9,6,145,'#b7634f88');
}
