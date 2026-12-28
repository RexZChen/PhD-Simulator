import { score } from '../data/score.js';

// The synth works one measure at a time. Two mono buffers cover the gap
// while the browser is busy drawing a new scene or resolving a semester.
// No samples to download, timer per note or simulation RNG.
export const sampleRate=24000;
const rate=sampleRate;
const waves={};
for(const [name,duty] of Object.entries({bass:0,glass:0,pulse:.25,reed:.5,pluck:.125})) {
  // A small number of harmonics softens the pulse on phone speakers.
  const table=waves[name]=new Float32Array(512);
  for(let i=0;i<512;i++) {
    const phase=i/512;
    if(!duty) table[i]=1-4*Math.abs(.5-phase);
    else for(let h=1;h<=10;h++) table[i]+=4/Math.PI*Math.sin(h*Math.PI*duty)/h*Math.cos(h*phase*Math.PI*2)*(1-h/12);
  }
}

export function measure(id,number) {
  const {beats,bpm,bars,style}=score[id];
  const index=number%bars.length,{chord,line}=bars[index];
  const verse=Math.floor(number/bars.length)%4;
  const [bass,a,b,c,d]=chord;
  const swing=style==='swing'||style==='walk'?.14:style==='desk'?.08:0;
  const step=30/bpm,frames=Math.round(rate*step*beats*2);
  const out=new Float32Array(frames);
  const at=x=>Math.round((x+(x%2===1?swing:0))*rate*step);
  function note(voice,pitch,pos,length,gain) {
    const begin=at(pos),end=Math.min(frames,at(pos+length));
    const wave=waves[voice],speed=512*440*2**((pitch-69)/12)/rate;
    const ring=voice==='glass', attack=rate*(ring?.018:.005);
    const fall=voice==='bass'?1.1:voice==='pluck'?4.4:ring?2.8:1.75;
    const release=Math.min(.09*rate,(end-begin)/3);
    const decay=Math.exp(-fall/Math.max(1,end-begin));
    let amp=gain,phase=0;
    for(let i=begin;i<end;i++) {
      const sample=wave[phase&511]+(ring?.16*wave[(phase*3)&511]:0);
      out[i]+=sample*amp*Math.min(1,(i-begin)/attack,(end-i-1)/release);
      phase+=speed;
      amp*=decay;
    }
  }
  // One dry noise channel for a brushed snare, a hi-hat, or a distant clock.
  function noise(pos,seconds,gain) {
    let reg=317+index*13+at(pos),previous=0;
    const start=at(pos),end=Math.min(frames,start+Math.floor(rate*seconds));
    for(let i=start;i<end;i++) {
      reg=(reg>>>1)^(-(reg&1)&0xb400);
      const n=(reg&255)/128-1;
      const e=(end-i-1)/(end-start);
      out[i]+=(n-previous*.64)*e*e*gain*Math.min(1,(i-start)/28);
      previous=n;
    }
  }
  const sparse=verse===1 && index%4<2 || verse===3 && index%2===1;
  const quiet=['hush','vigil','rain','dawn'].includes(style);
  const treble=quiet || verse===1?'glass':style==='rush'?'reed':'pulse';
  const pluck=(pitch,pos,length=1.35,gain=.063)=>note('pluck',pitch,pos,length,gain);
  if(!sparse || index%2===0) line.forEach((v,i)=>{
    if(typeof v!=='number') return;
    let n=1;
    while(line[i+n]==='-') n++;
    const len=quiet?n+1.25:n-.06;
    note(treble,v,i,len,quiet?.154:.112);
    if((verse===2 || style==='dawn') && n>1) note('glass',v+12,i+.3,n+.5,.057);
  });

  note('bass',bass,0,quiet?6:style==='rush'?1.36:2.68,.22);
  if(quiet) {
    const ritual=style==='vigil';
    note('glass',a,0,5,.11);
    note('glass',b,ritual?2:1,5,.085);
    note('glass',c,ritual?4:3,4,.09);
    if(style!=='hush') note('bass',bass+7,4,3,.12);
    if(ritual) for(let j=0;j<8;j+=2) {
      noise(j,.054,j===0?.077:.043);
      note('reed',bass+12,j,.48,.062);
    }
    if(style==='dawn') pluck(verse%2?d:c,5,2,.049);
    if(style==='rain') {
      // Soft pairs of drops against the window on the way home.
      pluck(b+12,1,1.44,.038);
      pluck(verse%2?d:c,5,1.65,.055);
      pluck(a,5.75,1.75,.046);
    }
  } else if(style==='waltz') {
    for(const pos of [2,4]) {
      note('glass',pos===2?a:b,pos,1.8,.14);
      pluck(pos===2?c:d,pos);
    }
  } else {
    const fast=style==='rush',walking=style==='walk';
    note('bass',bass+7,4,fast?1.2:2.3,.16);
    if(fast || walking) {
      note('bass',bass+12,2,1.42,.155);
      note('bass',bass+12,6,1.33,.142);
    }
    const pattern=fast?[a,c,b,d,a,b,d,b]:verse%2?[a,b,d,c]:[b,a,c,b];
    pattern.forEach((p,i)=>pluck(p,fast?i:2*i+1,fast?.86:1.26));
    if(!sparse) {
      for(let j=1;j<8;j+=2) noise(j,.033,.031);
      noise(2,.085,.047);
      noise(6,.103,.052);
      if(fast) noise(index%2?7.5:3.5,.04,.038);
    }
  }
  // A quiet answer from the opposite wall. Fade the return before the
  // next downbeat, keeping independently generated measures click-free.
  const delay=Math.round(step*1.5*rate);
  for(let i=delay;i<frames;i++) out[i]+=out[i-delay]*(quiet?.185:.12)*Math.min(1,(frames-i-1)/1800);
  return out;
}
