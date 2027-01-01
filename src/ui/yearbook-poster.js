// One print from the open spread. Everything, including the little portrait,
// is drawn from the run, independent of screen size and animation timing.
import { printContext } from './pdf-doc.js';
import { stampDesign } from './album.js';
import { schoolName } from '../i18n/companies.js';
import { playerName } from '../i18n/people.js';
import { bookPages } from './yearbook-copy.js';
import { paintPlate } from './pixel-campus.js';
import { tr } from './reader-text.js';

// Paper, ink, accent, mark, wash in yearbook.css.
const inks={
  cover:['#25194b','#fff2cf','#d4fc78','#ff9870','#794899'],
  mail:['#ff9266','#261537','#5d123b','#791934','#ffcb60'],
  work:['#92ebc8','#101d38','#512056','#731654','#6be0b8'],
  time:['#482780','#fff4d8','#ffdb78','#ff9f91','#a85be1'],
  atlas:['#112344','#fff2dc','#ffd278','#7be4e0','#3864aa'],
  life:['#0e3943','#fff2ce','#ffe084','#85e6cd','#1a8379'],
  timeline:['#ffe6ad','#291d48','#812443','#91254e','#ffad7e'],
  reply:['#7b2256','#fff8d5','#f4ff8e','#ffb6a2','#cd4351'],
  final:['#231c46','#fff1df','#ffce85','#ffaf93','#59498f'],
};
const sans='system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
const serif='Georgia,"Songti SC","Noto Serif CJK SC",serif';
const mono='Menlo,Consolas,monospace';
const number=n=>String(n).padStart(2,'0');
const margin=72, width=936;

function line(c,text,x,y,size,weight,family,color,w=width,align='left') {
  c.fillStyle=color;
  c.textAlign=align;
  c.font=weight+' '+size+'px '+family;
  // Variable fonts change their widths slightly at smaller optical sizes.
  let measured=c.measureText(text).width;
  while(measured>w && size>20) {
    size=Math.max(20,Math.min(size-1,Math.floor(size*w/measured)));
    c.font=weight+' '+size+'px '+family;
    measured=c.measureText(text).width;
  }
  c.fillText(text,x,y,w);
}

// Keep punctuation beside its word and use the local dictionary, when
// available, to avoid breaking Chinese words between lines.
function wordsOf(text) {
  const cjk=Intl.Segmenter && /\p{Script=Han}/u.test(text);
  const boundaries=cjk && new Set(Array.from(new Intl.Segmenter('zh',{granularity:'word'}).segment(text),part=>part.index));
  const words=[];
  const token=/[“‘「『（《]*(?:[\p{Script=Latin}\d]+(?:[._:/’'-][\p{Script=Latin}\d]+)*|\S)[.,;:?!。，？！、；：”’」』）…》]*\s*/gu;
  for(const match of text.matchAll(token)) {
    if(boundaries && !boundaries.has(match.index) && words.length) words[words.length-1]+=match[0];
    else words.push(match[0]);
  }
  return words;
}

function block(c,text,size,style,w,h,leading) {
  const words=wordsOf(text);
  for(;;size-=2) {
    c.font=style(size);
    const step=Math.round(size*leading);
    const maxRows=Math.max(1,Math.floor(h/step));
    if(size>24 && c.measureText(text).width>w*maxRows) continue;
    // Fewest lines first. Among balanced alternatives, prefer a pause in
    // the text, even when it leaves the first line shorter than the second.
    const best=[];
    best[words.length]={cost:0};
    for(let i=words.length-1;i>=0;i--) {
      let row='';
      for(let j=i;j<words.length;j++) {
        row+=words[j];
        const label=row.trimEnd(),fraction=c.measureText(label).width/w;
        if(fraction>1 && j!==i) break;
        const pause=/[.!?。？！][”」』]?$/u.test(label);
        const cost=10+(1-fraction)**2+best[j+1].cost-(pause ? .08 : 0);
        if(!best[i] || best[i].cost>cost) best[i]={cost,label,next:j+1};
      }
    }
    const rows=[];
    for(let i=0;i<words.length;i=best[i].next) rows.push(best[i].label);
    if(size>24 && (rows.length>maxRows || rows.some(t=>c.measureText(t).width>w))) continue;
    if(rows.length>maxRows) {
      rows.length=maxRows;
      rows[maxRows-1]+='…';
    }
    return {
      height:step*rows.length,
      print(x,y,color) {
        c.fillStyle=color;
        c.font=style(size);
        c.textAlign='left';
        rows.forEach((row,i)=>c.fillText(row,x,y+step*(i+.5),w));
      },
    };
  }
}

// Pixel marks for the calendar and the three figures beneath a plate.
const marks={
  star:'01001003807c1ff07c038010010',
  cap:'00e003f80ffe1fff07fd01f1064d07fd03fb',
  mail:'0001ff1831451291111011ff',
  talk:'1ff10117d1011791011ff040080',
  question:'07c08200200e018010000010010',
  cash:'0001ff1111291291111ff',
  cross:'0001830c606c03806c0c6183000',
  together:'0c61ef0c60000ee111111111',
  cite:'00300300301b01b01b0db0db0db',
  cancel:'0441ff1011ff1291111291011ff',
  bolt:'00c0180300600fe00c018030060',
  cup:'0500280001fe10910910e090060',
  moon:'0380600c40ce0c40c006203c018',
  globe:'07c0aa1291291ff1291290aa07c',
  compass:'07c08210510d13916114108207c',
  ticket:'1ff1091080891081091ff',
  heart:'0000ee1ff1ff0fe07c038010',
  key:'00e01b01101b03e0600f01c0180',
  reload:'03807c1f31e11e10011830fe038',
  paper:'1f811411e10117d10117d1011ff',
  pen:'00600f01703a07c0f80b01201c0',
};
function glyph(c,icon,x,y,u,color) {
  const cap=icon==='cap',cols=cap?13:9;
  const rows=(marks[icon]||marks.star).match(cap?/..../g:/.../g);
  if(cap) u-=2;
  c.fillStyle=color;
  rows.forEach((row,i)=>{
    const bits=parseInt(row,16);
    for(let n=0;n<cols;n++) if(bits & (1<<n))
      c.fillRect(Math.round(x+(cols/2-1-n)*u),Math.round(y+(i-rows.length/2)*u),u,u);
  });
}

function paper(c,colors,index,total,footer) {
  const [base,ink,accent,mark,wash]=colors;
  c.fillStyle=base;
  c.fillRect(0,0,1080,1620);
  for(const [x,y,a] of [[315,630,'87'],[990,1930,'72']]) {
    const light=c.createRadialGradient(x,y,0,x,y,1000);
    light.addColorStop(0,wash+a);
    light.addColorStop(1,wash+'00');
    c.fillStyle=light;
    c.fillRect(0,0,1080,1620);
  }
  const segment=(width+12)/total;
  for(let n=0;n<total;n++) {
    c.fillStyle=n===index?accent:ink+(n<index?'a3':'33');
    c.fillRect(margin+Math.round(n*segment),48,Math.round(segment)-12,9);
  }
  line(c,tr('YEARBOOK','非正式成绩单'),margin,108,32,750,sans,ink);
  line(c,number(index+1)+' / '+number(total),1008,108,34,700,mono,ink,300,'right');
  c.fillStyle=ink+'77';
  c.fillRect(margin,1491,width,3);
  glyph(c,'cap',104,1553,7,mark);
  line(c,tr('PhD Simulator','博士模拟器'),153,1555,36,750,sans,ink,325);
  line(c,footer,1008,1555,32,650,sans,accent,516,'right');
}

function stats(c,items,[,ink,,mark]) {
  c.fillStyle=ink+'77';
  c.fillRect(margin,1269,width,3);
  items.forEach(([icon,value,label],i)=>{
    const x=margin+i*320;
    glyph(c,icon,x+24,1351,5,mark);
    line(c,value,x+70,1354,74,800,sans,ink,222);
    line(c,label,x,1432,32,600,sans,ink,288);
  });
}

function story(c,card,colors) {
  const {kind,big,label,title,body,echo}=card;
  const [,ink,accent]=colors;
  const literary=['life','final','reply'].includes(kind);
  const bottom=card.stats?1234:echo?1280:1440;
  const heading=size=>literary?tr('italic ','')+'bold '+size+'px '+serif:'850 '+size+'px '+sans;
  const headingSize=card.stats?108:118;
  const h=big==null && block(c,title,headingSize,heading,width,card.stats?150:276,1.15);
  const headingHeight=h?h.height:216;
  const available=bottom-683;
  const bodySize=card.stats?48:54;
  const story=block(c,body,bodySize,n=>'500 '+n+'px '+sans,width,available-headingHeight-102,1.43);
  const y=683+Math.max(0,(available-headingHeight-story.height-102)/2);
  line(c,label,margin,y+24,42,750,sans,accent);
  if(h) h.print(margin-4,y+76,ink);
  else {
    c.textAlign='left';
    c.fillStyle=ink;
    c.textBaseline='alphabetic';
    c.font='850 '+(String(big).length>3?192:232)+'px '+sans;
    c.fillText(big,margin-9,y+262);
    const dx=Math.round(c.measureText(big).width)+19;
    line(c,title.trim(),margin+dx,y+262,90,850,sans,ink,width-dx);
    c.textBaseline='middle';
  }
  story.print(margin,y+headingHeight+102,ink);
  if(echo) {
    c.fillStyle=accent;
    c.fillRect(margin,1324,8,105);
    const extra=block(c,echo,38,n=>'600 '+n+'px '+sans,width-40,136,1.3);
    extra.print(margin+40,1376-extra.height/2,accent);
  }
  if(card.stats) stats(c,card.stats,colors);
}

function dates(c,card,[base,ink,accent,mark]) {
  line(c,card.label,margin,221,43,700,mono,accent);
  line(c,card.title,margin-5,338,115,850,sans,ink);
  const step=Math.min(250,1020/card.rows.length);
  const first=946-(card.rows.length-1)*step/2;
  c.fillStyle=ink+'88';
  for(let y=first;y<first+(card.rows.length-1)*step;y+=22) c.fillRect(129,y,6,9);
  card.rows.forEach(({date,icon,text},i)=>{
    const y=first+step*i;
    c.fillStyle=i%2?mark:ink;
    c.beginPath();c.arc(132,y,58,0,Math.PI*2);c.fill();
    glyph(c,icon,132,y,7,base);
    const caption=block(c,text,53,n=>'750 '+n+'px '+sans,774,130,1.18);
    const top=y-26-caption.height/2;
    line(c,date,230,top+18,34,700,sans,mark);
    caption.print(230,top+52,ink);
  });
}

export function printEdition(s) {
  if(s?.phase!=='ending' || !s.ending || !s.journey?.pages) return null;
  const hidden=s.drawn!==true || !!s.originalForm;
  const anonymous=tr('Anonymous','匿名');
  const run=hidden?{...s,player:{...s.player,name:anonymous}}:s;
  const pages=bookPages(run);
  // An old, already formatted ending may contain the typed name. Leave
  // ordinary words alone if a player entered an initial or a name like Li.
  if(hidden && s.player.name) for(const card of pages) for(const key of card.kind==='cover'?['title','body']:['echo']) {
    if(card[key]) card[key]=card[key].replaceAll(s.player.name,(name,i,text)=>{
      const adjacent=(text[i-1]||'')+(text[i+name.length]||'');
      return /^[a-z]{1,3}$/i.test(name) && /[a-z]/i.test(adjacent)?name:anonymous;
    });
  }
  return {run,pages};
}

export function printSeal(c,id,x,y,size,tilt=0) {
  const {path,paper,ink}=stampDesign(id);
  c.save();
  c.translate(x,y);
  c.rotate(tilt);
  c.scale(size/28,size/28);
  c.translate(-14,-14);
  c.fillStyle=c.strokeStyle=paper;
  c.lineWidth=2;
  c.setLineDash([2,2]);
  c.strokeRect(2,2,24,24);
  c.fillRect(2,2,24,24);
  c.fillStyle=ink;
  c.fillRect(4,4,20,20);
  c.translate(6,6);
  c.fillStyle=paper;
  c.fill(new Path2D(path),'evenodd');
  c.restore();
}

export const printTools={line,block,glyph,sans,serif,mono};

export function printPage({pages,run},index,{seal,lines,extra}={}) {
  const at=Math.min(pages.length-1,Math.max(0,Math.trunc(index)||0));
  const card=pages[at],colors=card.colors||inks[card.kind==='market'?'time':card.kind];
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1620;
  canvas.dataset.print=number(at+1)+'-'+card.kind;
  const c=printContext(canvas,lines);
  c.textBaseline='middle';
  const footer=card.caption?card.caption+'   ·   '+tr(card.choices+' decisions',card.choices+' 次选择'):playerName(run);
  paper(c,colors,at,pages.length,footer);
  if(card.kind==='cover' && run.program?.name) {
    line(c,schoolName(run.program.name),548,108,32,750,sans,colors[2],458,'center');
  }
  if(card.colors) extra(c,card,run);
  else if(card.rows) dates(c,card,colors);
  else {
    const art=document.createElement('canvas');
    art.width=360;art.height=180;
    paintPlate(art,run,card.kind,0);
    c.imageSmoothingEnabled=false;
    c.drawImage(art,0,138,1080,540);
    art.width=art.height=1;
    if(card.kind==='cover' && seal) printSeal(c,seal,920,557,188,-.18);
    story(c,card,colors);
  }
  return canvas;
}

export function yearbookCanvas(s,index=0,seal) {
  const edition=printEdition(s);
  return edition?printPage(edition,index,{seal}):null;
}

// Synchronous data URLs keep the download inside the tap on mobile browsers.
export function downloadYearbook(s,index=0,seal) {
  const canvas=yearbookCanvas(s,index,seal);
  if(!canvas) return null;
  const link=document.createElement('a');
  link.download='phd-simulator-yearbook-'+canvas.dataset.print+'.png';
  link.href=canvas.toDataURL('image/png');
  document.body.append(link);
  try {link.click();} finally {link.remove();}
  return link.download;
}
