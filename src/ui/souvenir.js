// A keepsake printed entirely on the device. Draw the same objects as the
// reader, at an integer pixel scale, without inspecting the visible screen.
import { playerName } from '../i18n/people.js';
import { calendarOf } from '../data/calendar.js';
import { schools, topics } from '../data/catalog.js';
import { schoolName } from '../i18n/companies.js';
import { deskObjects } from '../data/desk-objects.js';
import { endingCopy } from './ending-copy.js';
import { past, totalCites } from '../data/degree.js';
import { lastMonth, totalMonths } from '../data/horizon.js';
import { getLanguage, t } from '../i18n/index.js';
import { tr } from './reader-text.js';
import { deskPortrait } from './pixel-campus.js';

const night='#101327', wax='#ffc470', warm='#fff3d8', mint='#7adbd0';
const sans='"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const serif='"Iowan Old Style",Georgia,"Songti SC","Noto Serif CJK SC",serif';
const mono='"SFMono-Regular",Menlo,Consolas,monospace';
const date=({year,month})=>year+'.'+String(month).padStart(2,'0');
const printedDate=s=>date(calendarOf(s.program?Math.min(s.month,lastMonth(s)):s.april?-5:-6,s));
const printable=s=>s?.phase==='ending' && !!s.ending;
const knownName=s=>s.drawn===true && !s.originalForm;

function memory(s,objects) {
  const exit=past(s,'photoExit')?.choice;
  const sunday=past(s,'sunday')?.choice;
  if(exit==='eat' && sunday==='send') return tr(
    ['I still have the blurry picture with the cake.','We’re both still online on Sundays.'],
    ['吃蛋糕的那张糊照，我还留着。','周日，我和导师的头像也都还亮着。']);
  if(exit==='eat') return tr(
    ['We shared the last slice of cake.','Nobody asked about authorship.'],
    ['我们分了最后一块蛋糕。','这一次，没有人问署名顺序。']);
  if(exit==='rest' && sunday==='walk') return tr(
    ['I shut the laptop in a second.','Learning to rest took a little longer.'],
    ['合上电脑只花了一秒。','学会休息，花的时间稍微长了一点。']);
  if(exit==='rest') return tr(
    ['I gave myself the rest of the day off.','I kept waiting for a second message.'],
    ['我给自己放了半天假。','还是忍不住等着第二条消息。']);
  if(exit==='list' && sunday==='walk') return tr(
    ['I made a list after my defense.','The first thing I finished was a walk.'],
    ['答辩完，我列了一张待办清单。','第一件完成的事，是出去走了走。']);
  if(exit==='list') return tr(
    ['I started a list for tomorrow.','The space after “1.” is still empty.'],
    ['我习惯性地列起了明天的任务。','写完「一、」，后面一直空着。']);
  if(!s.program) {
    if(s.journey?.pages.some(p=>p.kind==='correction' && p.key==='april')) return tr(
      ['I spent fourteen minutes telling my family.','I still have the first email.'],
      ['那十四分钟，我都在给家里报喜。','第一封邮件，我一直没删。']);
    if(s.journey?.pages.some(p=>p.kind==='correction')) return tr(
      ['They took back the offer.','They let me keep the PDF.'],
      ['他们收回了录取通知。','倒是允许我留着那份 PDF。']);
    if(s.applications.some(a=>a.wasWaitlisted)) return tr(
      ['I took the city out of my weather app.','I still know the rent there.'],
      ['我把那座城市从天气预报里删了。','那里的房租，我还记得。']);
    return tr(['I can type “Dear Professor” in my sleep.','Tonight I’m just going to sleep.'],
      ['我闭着眼都能打出「尊敬的教授」。','今晚闭上眼，我只想睡一觉。']);
  }
  if(s.ending.id==='master') return tr(
    ['I wrote “just a master’s.”','Then I deleted the first word.'],
    ['我写下「只拿到了硕士」。','又把第一个字删掉了。']);
  if(past(s,'alumni')?.choice==='no') return tr(
    ['My advisor asked for a small favor.','I learned a new way to sign off.'],
    ['导师又问，能不能帮个小忙。','我终于学会了怎样给邮件收尾。']);
  if(past(s,'letterHome')?.choice==='keep') return tr(
    ['I saved one email from my advisor.','There was no deadline in it.'],
    ['我收藏了导师的一封邮件。','里面没有截止日期。']);
  if(objects.film) return tr(
    ['I kept the ticket from that movie.','Try fitting a Saturday on a CV.'],
    ['那张电影票，我留到了今天。','简历里没地方写那个周六。']);
  if(s.story?.choices[0]===0) return tr(
    ['Friday lunch, 12:04. Repeat weekly.','End date still set to “Never.”'],
    ['周五 12:04，午饭。每周重复。','结束日期，至今还是「永不」。']);
  if(objects.mug) return tr(
    ['The paper has its own citation count.','I still use the mug every morning.'],
    ['论文有自己的引用数。','会议送的杯子，我每天早上都用。']);
  return tr(['I deleted the recurring meeting.','My calendar asked if I meant all of them.'],
    ['我删掉了日历里的组会。','它问我，是只删这一次，还是所有？']);
}

function trace(s,objects) {
  const labels={
    film:tr('Film stub','电影票根'),key:tr('Lab key','实验室钥匙'),train:tr('Ticket','车票'),
    mug:tr('CS mug','会议杯'),photo:tr('Photo','合影'),badge:tr('ID badge','实习工牌'),
    grant:tr('Fellowship','奖学金'),poster:tr('Poster','海报'),note:tr('Note','便签'),diploma:tr('Diploma','学位证'),
  };
  const kept=Object.entries(labels).filter(([id])=>objects[id]).map(([,label])=>label);
  if(kept.length) return kept.slice(0,3).join('   ·   ');
  if(!s.program && past(s,'correction')) return tr('Original offer saved as PDF','录取通知 · 已保存原件');
  return t(topics[s.player.profile.topic] || 'Computer Science');
}

function counts(s) {
  if(s.program) {
    const cites=totalCites(s);
    return [
      [Math.min(s.month+1,totalMonths(s)),tr('Months','在读月数')],
      [s.counts.accepted,tr('Accepted','论文录用')],
      cites?[cites,tr('Citations','引用')]:[s.meetingStats.held,tr('Meetings','开会次数')],
    ];
  }
  const pages=s.journey?.pages||[];
  const files=pages.filter(p=>p.phase==='prep' && p.paid!=null).reduce((n,p)=>n+p.value,0);
  const calls=new Set(pages.filter(p=>p.kind==='interview' || p.kind==='reuse').map(p=>p.again+'-'+p.ref+'-'+(p.round||1)));
  return [
    [s.flags.secondCycle?2:1,tr('Cycles','申请轮次')],
    [files || s.applications.length,tr('Files sent','递交申请')],
    [calls.size || s.applications.filter(a=>a.interview?.done).length,tr('Interviews','面试')],
  ];
}

function title(s) {
  const result=endingCopy(s).title;
  // A legacy or imported title could contain a player's entered name.
  return knownName(s) || !s.player.name ? result : result.replaceAll(s.player.name,tr('Anonymous','匿名'));
}

export function souvenirDetails(s) {
  if(!printable(s)) return null;
  const name=knownName(s)?playerName(s):tr('Anonymous','匿名');
  const school=schoolName(s.program?.id==='northquay'?'North Quay University':schools.find(sc=>sc.id===s.program?.id)?.name);
  const place=school || (s.program?tr('Computer Science','计算机系'):tr('Admissions','申请季'));
  const start=calendarOf(s.program?0:-11,s.program?s:null);
  const objects=deskObjects(s);
  return {
    name,place,title:title(s),lines:memory(s,objects),trace:trace(s,objects),
    start:date(start),end:printedDate(s),stats:counts(s),
    seal:s.milestones.graduated?tr('Ph.D.','博士'):s.ending.id==='master'?tr('M.S.','硕士'):tr('FILED','存档'),
  };
}

function type(ctx,text,x,y,size,weight,family,color,width,align='left') {
  ctx.textAlign=align;
  ctx.fillStyle=color;
  ctx.font=`${weight} ${size}px ${family}`;
  const measured=ctx.measureText(text).width;
  if(measured>width) {
    const reduced=Math.max(Math.round(size*.67),Math.floor(size*width/measured));
    ctx.font=`${weight} ${reduced}px ${family}`;
  }
  ctx.fillText(text,x,y,width);
}

// Small pixel mortarboard, drawn using the same stepped edges as the title.
function cap(ctx,x,y,u) {
  ctx.fillStyle=wax;
  for(let n=0;n<5;n++) {
    const width=3+4*(n>2?4-n:n);
    ctx.fillRect(x+(11-width)*u/2,y+n*u,width*u,u);
  }
  ctx.fillRect(x+2*u,y+5*u,7*u,2*u);
  ctx.fillRect(x+3*u,y+7*u,5*u,u);
  ctx.fillStyle='#ff8765';
  ctx.fillRect(x+9*u,y+3*u,u,4*u);
  ctx.fillRect(x+9*u-u/2,y+7*u,2*u,u);
}

function stamp(ctx,details) {
  const ink='#b64c3c';
  ctx.save();
  ctx.translate(902,1262);
  ctx.rotate(-.16);
  ctx.strokeStyle=ctx.fillStyle=ink;
  ctx.globalAlpha=.91;
  for(const [radius,width] of [[94,6],[82,2]]) {
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.lineWidth=width;ctx.stroke();
  }
  for(const [cx,cy,r] of [[-32,-46,6],[0,-51,12],[32,-46,6]]) {
    ctx.beginPath();
    for(let i=0;i<8;i++) {
      const angle=Math.PI*i/4,d=i%2?r*.36:r;
      ctx.lineTo(cx+Math.cos(angle)*d,cy+Math.sin(angle)*d);
    }
    ctx.fill();
  }
  type(ctx,details.seal,0,13,44,800,sans,ink,133,'center');
  ctx.fillRect(-57,25,114,3);
  type(ctx,details.end,0,55,23,700,mono,ink,108,'center');
  ctx.restore();
}

function receipt(ctx,details) {
  const x=60,y=1138,w=960,h=248;
  const paper=ctx.createLinearGradient(x,y,x+w,y+h);
  paper.addColorStop(0,'#fff2d6');paper.addColorStop(1,'#ffe2b0');
  ctx.fillStyle=paper;
  ctx.beginPath();ctx.moveTo(x,y);
  for(let i=0;i<w;i+=16) {ctx.lineTo(x+i+8,y+7);ctx.lineTo(x+i+16,y);}
  ctx.lineTo(x+w,y+h);
  for(let i=w;i>0;i-=16) {ctx.lineTo(x+i-8,y+h-7);ctx.lineTo(x+i-16,y+h);}
  ctx.closePath();ctx.fill();
  // Perforated counterfoil.
  ctx.fillStyle=night;
  for(const cy of [y,y+h]) {
    ctx.beginPath();ctx.arc(778,cy,17,0,2*Math.PI);ctx.fill();
  }
  ctx.fillStyle='#99744c85';
  for(let i=1163;i<1360;i+=16) ctx.fillRect(776,i,3,9);
  for(let i=96;i<740;i+=15) ctx.fillRect(i,1298,8,2);
  details.stats.forEach(([value,label],i)=>{
    const x=181+234*i;
    type(ctx,String(value),x,1227,66,700,mono,night,198,'center');
    type(ctx,label,x,1272,29,650,sans,'#584838',212,'center');
  });
  type(ctx,details.trace,418,1351,30,650,sans,'#315760',634,'center');
  stamp(ctx,details);
}

export function souvenirCanvas(s) {
  const card=souvenirDetails(s);
  if(!card) return null;
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1440;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle=night;
  ctx.fillRect(0,0,1080,1440);
  const zh=getLanguage()==='zh';
  cap(ctx,60,26,6);
  type(ctx,tr('PhD Simulator','博士模拟器'),148,66,42,700,zh?sans:serif,warm,486);
  type(ctx,card.start+' — '+card.end,1020,62,31,600,mono,'#c7cce3',399,'right');

  const desk=document.createElement('canvas');
  desk.width=360;desk.height=240;
  const run=knownName(s)?s:{...s,player:{...s.player,name:'Anonymous'}};
  deskPortrait(desk,run);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(desk,0,96,1080,720);
  const dusk=ctx.createLinearGradient(0,741,0,816);
  dusk.addColorStop(0,'#10132700');dusk.addColorStop(1,night);
  ctx.fillStyle=dusk;ctx.fillRect(0,741,1080,75);

  type(ctx,card.name+'    /    '+card.place,60,864,34,650,sans,mint,960);
  type(ctx,card.title,57,960,84,750,zh?sans:serif,warm,966);
  const style=zh?sans:serif;
  ctx.font=`500 43px ${style}`;
  const widest=Math.max(...card.lines.map(line=>ctx.measureText(line).width));
  const size=Math.min(43,Math.floor(43*960/widest));
  card.lines.forEach((line,i)=>type(ctx,line,60,1028+57*i,size,500,style,'#eeeaf1',960));
  receipt(ctx,card);
  return canvas;
}

// Keep this synchronous for the user gesture on phones. The image contains
// only locally drawn pixels, with no external resources to fetch or upload.
export function downloadSouvenir(s) {
  const canvas=souvenirCanvas(s);
  if(!canvas) return null;
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');
  link.download=`phd-simulator-postcard-${printedDate(s)}.png`;
  document.body.append(link);
  try {link.click();} finally {link.remove();}
  return link.download;
}
