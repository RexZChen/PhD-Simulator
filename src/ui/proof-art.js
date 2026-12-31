// The same desk on four different nights. Draw on an integer grid so the
// city, the blinking insertion point and the little hands scale together.
const ink='#14172c',desk='#774353',blue='#464677',cream='#ffedbf',mint='#84e7cf',rose='#ff8d8a';
const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
export function paintDesk(canvas,kind,t,scores,yes) {
  const ctx=canvas.getContext('2d');
  const box=(x,y,w,h,c)=>{
    ctx.fillStyle=c;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const writing=kind==='proof'||kind==='reply';
  const dawn=writing?ramp(t,.28,.93):0;
  const frame=Math.floor(72*t), typing=writing && (t<.29 || t>.45 && t<.84);
  // Window and apartment blocks. One by one the other lights go out.
  box(0,0,240,144,ink);
  for(let i=0;i<10;i++){
    box(0,i*9,240,9,'hsl('+(241-17*dawn-i*5*dawn)+' 39% '+(16+i*2+dawn*(12+i*2))+'%)');
  }
  for(let i=0;i<52;i++) box(i*73%237,i*37%52,1,1,i%4===Math.round(t*6)%4?cream:'#b6c8fb90');
  for(let i=0;i<18;i++) {
    const x=i*15-4,y=33+Math.floor(Math.sin(i*37)*13)+7*(i%3);
    box(x,y,14,62,'#272340'); box(x+3,y-3,6,3,'#272340');
    for(let k=0;k<12;k++) {
      if((k*17+i*13)%7>2+t*3)box(x+2+k%3*4,y+3+Math.floor(k/3)*6,2,3,(i+k)%2?'#eea275':'#967fa4');
    }
  }
  for(let i=0;i<26;i++){
    const x=i*71%240,y=(i*41+frame*(i%3+1))%88;
    box(x,y,1,3,'#a8cafa60');box(x-1,y+3,1,2,'#a8cafa50');
  }
  box(32,0,5,96,ink); box(202,0,5,96,ink); box(0,85,240,11,ink);
  box(0,96,240,48,desk); box(0,97,240,2,'#cd7861');
  for(let i=0;i<32;i++)box(i*31%240,101+(i*7)%41,3+i%15,1,'#391d3e60');
  box(44,100,154,8,'#412238');
  // Papers and a pencil on the left, a mug and a clock on the right.
  for(let i=0;i<5;i++){
    box(i*2,112-i*3,40,9,i%2?cream:'#dca670');box(i*2,119-i*3,40,2,'#ac6158');
  }
  for(let i=0;i<6;i++)box(i*5,105-i,6,3,i?'#e67553':ink);
  box(211,95,21,5,ink);box(215,75,14,22,'#cd6956');box(217,76,10,19,'#ffb96a');
  box(229,78,6,11,'#ffb96a');box(229,80,4,7,ink);box(216,75,12,2,ink);
  for(let i=0;i<9;i++)box(221+Math.sin((frame+i)*.44)*2,71-i*2,2,2,'#fffada89');
  box(185,101,39,14,ink);
  const number=writing?Math.floor(109+t*258):kind==='reviews'?137:418;
  const digit=(n,x,y,size,color)=>{
    const rows=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'][n];
    for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(rows[j])&(4>>i))box(x+i*size,y+j*size,size,size,color);
  };
  const clock=[0,Math.floor(number/60),Math.floor(number%60/10),number%10];
  clock.forEach((v,i)=>digit(v,187+i*8+(i>1?4:0),103,2,rose));
  if(frame%12<8){box(203,105,2,2,rose);box(203,109,2,2,rose);}
  // Monitor.
  box(109,79,22,22,ink);box(89,101,62,3,ink);
  box(49,12,142,81,ink);box(51,14,138,76,'#615479');box(53,16,134,72,ink);
  box(55,18,130,67,'#232746');box(55,18,130,7,blue);
  [rose,'#fbd08d',mint].forEach((c,i)=>box(58+i*4,20,2,2,c));
  box(175,89,3,1,mint);
  if(writing) {
    // Coloured source on the left. The preview recompiles line by line.
    box(59,29,11,52,'#363957');box(133,29,46,52,cream);
    box(138,34,32,2,ink);box(144,38,19,1,blue);
    const u=.49+.51*ramp(t,0,.25)-.72*ramp(t,.28,.45)+.72*ramp(t,.45,.83);
    for(let i=0;i<12;i++){
      const y=31+4*i;
      box(65,y,2,1,'#9185bc');
      const width=(i*23%32)+19;
      const used=ramp(u*12,i,i+1);
      box(72,y,Math.min(11,used*width),2,i%3?mint:rose);
      box(85,y,Math.max(0,used*width-13),2,i%3?'#bdc9eb':'#ffce94');
      if(used===1 && i<10)box(137,y+12,27+i*13%11,1,'#725462');
    }
    if(frame%9<6) box(73+u*7,31+Math.floor(u*12)*4,2,3,cream);
    if(t>.81)box(137,75,31,2,'#ee9869');
  } else if(kind==='reviews') {
    const gap=Math.min(31,Math.floor(126/Math.max(scores.length,1)));
    const lo=Math.min(...scores);
    scores.forEach((v,i)=>{
      const x=121+(i-scores.length/2)*gap,y=31+6*(1-ramp(t,.05+i*.09,.24+i*.09));
      const open=t>.12+i*.09, c=v<5?rose:v>=7?mint:cream;
      box(x,y,gap-2,45,blue);box(x+1,y+1,gap-4,43,'#181e38');
      if(open){
        const left=x+gap/2-(v===10?8:4);
        String(v).split('').forEach((d,j)=>digit(d,left+8*j,y+6,2,c));
        for(let l=0;l<4;l++)box(x+4,y+22+l*4,gap-9-(i*l%5),2,'#999eca');
        if(t>.62 && v===lo)box(x,y+43,gap-2,2,c);
      } else box(x+gap/2-4,y+12,7,2,blue);
    });
  } else {
    const open=ramp(t,.22,.53);
    const c=t<.52?cream:yes?mint:rose;
    box(93,49,54,30,'#cf7155');
    for(let i=0;i<13;i++)box(93+i*2,49-i*open,54-i*4,2,'#e88d60');
    const y=50-22*open;
    box(98,y,44,26,cream);box(102,y+4,32,2,blue);
    for(let i=0;i<3;i++)box(102,y+9+i*4,22+i*5,1,'#af8376');
    if(t>.52)box(100,y+19,40,4,c);
    for(let i=0;i<14;i++){
      box(93,49+i*2,i*2,2,'#ffb870');box(147-i*2,49+i*2,i*2,2,'#f3a362');
    }
    box(92,75,56,4,'#ffcf84');box(115,66,10,9,ink);box(117,67,6,6,c);
    if(t>.53)for(let i=0;i<12;i++){
      const x=i%2?70+i:158+i,y2=27+(frame+11*i)%50;
      box(x,y2,2,yes?2:6,c);
      if(yes)box(x-1,y2+1,4,1,c);
    }
  }
  // Foreground, two sleeves, alternating keystrokes.
  box(66,109,108,28,ink);box(65,136,110,3,'#b36a62');
  for(let i=0;i<52;i++)box(69+i%13*8,111+Math.floor(i/13)*6,6,4,i===frame%52 && typing?cream:'#665874');
  for(let i=0;i<2;i++){
    const a=typing?(frame+i*3)%5:0,x=i?143+a:71-a,y=116+a+(typing?0:6);
    box(x-1,y+5,28,23,ink);box(x,y+4,26,18,'#d38369');
    for(let j=0;j<4;j++)box(x+j*6,y-4+(j+i+a)%3*2,5,14,'#ffc386');
    box(x+(i?-5:23),y+9,8,7,'#ffc386');box(x-3,y+15,31,10,blue);
    box(x-3,y+16,31,2,'#9095be');
  }
}
