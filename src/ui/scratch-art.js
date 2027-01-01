import { tr } from './reader-text.js';
import { outcome } from './decision-reveal.js';

// All textures here are drawn at two device pixels per layout pixel.
// No image downloads or readback of player data. The ink layer is made
// only after the player deliberately starts rubbing the foil.
const {floor,round,PI,cos,sin}=Math;
const ink='#152640',white='#fffaee';
const surface=(w,h)=>{
  const panel=document.createElement('canvas');
  panel.width=w*2;panel.height=h*2;
  const c=panel.getContext('2d');
  c.scale(2,2);
  return c;
};
function lettering(c,x,y,text,color,size,maxWidth) {
  c.fillStyle=color;
  c.textAlign='center';
  c.textBaseline='middle';
  c.font='900 '+size+'px system-ui, -apple-system, "Noto Sans CJK SC", sans-serif';
  c.fillText(text,x,y,maxWidth);
}
function star(c,x,y,k,tone) {
  c.fillStyle=tone;
  c.fillRect(x-k,y-1,2*k+1,2);c.fillRect(x-1,y-k,2,2*k+1);
  if(k>=5)c.fillRect(x-2,y-2,4,4);
}

function token(c,x,y,r) {
  c.save();
  c.translate(x,y);
  c.scale(r/14,r/14);
  c.rotate(-.27);
  const disk=(u,v,k,color)=>{
    c.fillStyle=color;
    for(let i=-k;i<=k;i++) {
      const w=round(Math.sqrt(k*k-i*i));
      c.fillRect(u-w,v+i,2*w+1,1);
    }
  };
  disk(1,2,14,'#5b3646'); disk(1,2,13,'#c4673b');disk(0,0,14,'#653346');
  disk(0,0,13,'#ffd44e');disk(0,0,10,'#b85c2c');disk(0,0,9,'#ffb333');
  c.fillStyle='#fffaad';c.fillRect(-6,-12,8,2); c.fillRect(-10,-9,4,2);
  for(const [x,y] of [[-5,-2],[-2,-5],[2,-5],[5,-2],[0,2]]) {
    disk(x,y+1,x?1:4,'#a05527');disk(x,y,x?1:4,'#fff0a0');
  }
  star(c,8,-9,4,'#fffde1');c.restore();
}

function foil(w,h) {
  const c=surface(w,h);
  const sheen=c.createLinearGradient(0,0,w,h*.65);
  ['#8cafd0','#def4ee','#c1bee9','#fcf5e1','#d4e5f4','#9bcde1','#d3c9f0'].forEach((col,i)=>sheen.addColorStop(i/6,col));
  c.fillStyle=sheen;c.fillRect(0,0,w,h);
  for(let y=-13;y<h+20;y+=13) for(let x=-13;x<w+10;x+=12) {
    const n=x+(floor(y/13)%2)*6;
    c.fillStyle='#ffffff46';c.fillRect(n,y,3,3);
    c.fillStyle='#4b4c9240';c.fillRect(n+2,y+2,2,2);
    c.fillRect(n-5,y+5,1.5,1.5);
  }
  // Banknote rosettes at both edges.
  for(const [cy,color] of [[2,'#48598977'],[h-2,'#43588a70']]) {
    c.strokeStyle=color;
    c.lineWidth=.85;
    for(let i=0;i<5;i++){
      c.beginPath();
      for(let x=0;x<w+3;x+=2)c.lineTo(x,cy+(i*1.5+4)*sin(x*.14+i*.7));
      c.stroke();
    }
  }
  for(const [u,v] of [[.11,.22],[.9,.76],[.64,.18],[.36,.79],[.06,.61],[.82,.19]]) star(c,u*w,v*h,3,white);
  const small=w<215;
  const r=Math.min(w*.081,h*.218,20);
  token(c,w*.165,h*.49,r);
  const title=tr('Scratch here','刮开看结果');
  const size=Math.min(26,h*.32,w*.102);
  lettering(c,w*.59,h*.46+1.6,title,white,size,w*.59);
  lettering(c,w*.59,h*.46,title,ink,size,w*.59);
  const y=round(.723*h);
  const a=round(w*(small ? .4 : .42)),b=round(w*.76);
  c.fillStyle='#334a6a';
  c.fillRect(a,y,b-a,1.6);
  for(let i=0;i<=4;i++) for(const d of [1,-1]){
    c.fillRect(a+i,y+d*i,2,2);c.fillRect(b-i,y+d*i,2,2);
  }
  return c;
}

function verdict(file,w,h) {
  const c=surface(w,h);
  const ok=!file.outcome.endsWith('Reject');
  const rare=ok && file.outcome!=='Accept';
  const base=ok?(rare?'#fcdd7e':'#c6ffe4'):'#ffdbca';
  const tone=ok?rare?'#7b4316':'#0a6052':'#912c3a';
  c.fillStyle=base;c.fillRect(0,0,w,h);
  c.save();
  c.translate(w/2,h/2);
  c.fillStyle=ok?'#fffecc84':'#ffb7a56b';
  for(let i=0;i<22;i++) {
    c.rotate(PI/11);c.beginPath();c.moveTo(0,0);c.lineTo(w,-.07*w);c.lineTo(w,.07*w);c.closePath();c.fill();
  }
  c.restore();
  c.strokeStyle=tone;
  c.lineWidth=1.6;
  c.setLineDash([6,3]);
  c.strokeRect(4,4,w-8,h-8);
  // Keep the award/round on a separate line even on a 320px phone.
  const short=rare?'Accept':file.outcome==='Phase-One Reject'?'Reject':file.outcome;
  const label=outcome({outcome:short});
  const hint=({
    'Award nomination':tr('★ Award nomination','★ 最佳论文提名'),
    Oral:tr('Oral presentation','口头报告'),
    Spotlight:tr('Spotlight','亮点报告'),
    'Phase-One Reject':tr('After round one','第一轮'),
    'Desk Reject':tr('Before peer review','未送外审'),
  })[file.outcome] || (ok?tr('CAMERA READY','准备交终稿'):tr('BACK TO DRAFTS','回到草稿箱'));
  const size=Math.min(31,h*.381);
  lettering(c,w/2,h*.431+1.4,label,white,size,w*.86);
  lettering(c,w/2,h*.431,label,tone,size,w*.86);
  lettering(c,w/2,h*.74,hint,tone,Math.min(h*.175,14),w*.79);
  for(const u of [.1,.9]) star(c,u*w,h*.22,4,tone);
  return c.canvas;
}

export function printTicket(canvas,letter,still) {
  const box=canvas.getBoundingClientRect();
  const w=Math.max(1,round(box.width)),h=Math.max(1,round(box.height));
  if(!box.width || !box.height) return;
  canvas.width=w*2;canvas.height=h*2;
  const ctx=canvas.getContext('2d');
  const cover=foil(w,h);
  const chips=[];
  let print;
  const draw=(age=0,clear=false)=>{
    if(print) ctx.drawImage(print,0,0);
    if(!clear) ctx.drawImage(cover.canvas,0,0);
    if(!still) {
      ctx.save();ctx.scale(2,2);
      for(const {x,y,vx,vy,k,life,c} of chips) {
        const t=(age-life)/480;
        if(t<0 || t>=1) continue;
        ctx.globalAlpha=1-t*t;
        ctx.fillStyle=c;
        ctx.fillRect(x+vx*t,y+vy*t+56*t*t,k,k*.65+1);
      }
      ctx.restore();
    }
  };
  draw();
  const {min}=Math;
  const radius=min(h*.31,w*.151);
  function rub([xf,yf],ms,emit) {
    print??=verdict(letter.file,w,h);
    const x=xf*w,y=yf*h;
    cover.globalCompositeOperation='destination-out';
    cover.fillStyle='#000';
    cover.beginPath();cover.arc(x,y,radius,0,2*PI);cover.fill();
    // Tiny irregular teeth along the outside edge of the coin.
    for(let i=0;i<22;i++) {
      const a=i/22*PI*2,k=radius+1.65*sin(x+i*7+y);
      cover.fillRect(round(x+k*cos(a))-1,round(y+k*sin(a))-1,3,3);
    }
    if(!emit || still) return;
    for(let i=0;i<5;i++) {
      const v=i*49+x+y;
      chips.push({x:x+radius*cos(v),y:y+radius*sin(v),vx:cos(v)*27,vy:-16-26*sin(v)**2,
        k:1+i%3,life:ms,c:['#fffef3','#9e9ade','#323f70','#66aedd','#ffb566'][i]});
    }
    if(chips.length>105) chips.splice(0,chips.length-105);
  }
  return {draw,rub,rx:radius/w,ry:radius/h};
}
