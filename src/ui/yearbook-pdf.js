import { getLanguage } from '../i18n/index.js';
import { schoolName } from '../i18n/companies.js';
import { playerName } from '../i18n/people.js';
import { stampsFor,revealedPapers } from '../data/album.js';
import { lifeStampsFor,stampCount,validLifeCollection } from '../data/life-album.js';
import { shortLabel } from '../data/calendar.js';
import { errandStats } from '../data/errands.js';
import { footprint } from '../data/footprint.js';
import { stampDesign } from './album.js';
import { postText,lastGoodbye } from './buddy-post.js';
import { placeName } from './footprint.js';
import { paperTitle,tr } from './reader-text.js';
import { printPage,printEdition,printSeal,printTools } from './yearbook-poster.js';
import { yearbookDocument } from './pdf-doc.js';

const {line,block,glyph,sans,mono}=printTools;
const serial=n=>String(n).padStart(2,'0');
const mint=['#c8fae8','#172547','#712557','#1c5e65','#6dcad6'];
const dusk=['#142c4f','#fff2db','#ffdc7f','#84ecdb','#56489d'];
const cherry=['#491e3e','#ffeaca','#ffc068','#ffa4ae','#a05253'];
const folios=(items,limit,props)=>{
  const count=Math.ceil(items.length/limit);
  const per=Math.ceil(items.length/count);
  return Array.from({length:count},(_,i)=>({...props,part:i,parts:count,first:i*per,
    items:items.slice(i*per,(i+1)*per)}));
};

// Construct a strictly public edition. The game state and the player's
// cross-life collection never go into the file. The optional favorite on
// the cover is a decoration. The stamp pages count this playthrough only.
export function publicYearbook(s) {
  const edition=printEdition(s);
  if(!edition) return null;
  const {run,pages}=edition;
  const school=schoolName(run.program?.name)||tr('Applications','申请季');
  const decisions=revealedPapers(run);
  const papers=decisions.filter(({file})=>!file.outcome.endsWith('Reject'));
  const stamps=[...stampsFor(run,decisions),...lifeStampsFor(run)];
  const flights=footprint(run).routes;
  const list=[];
  for(const page of pages) {
    if(page.kind==='final' && stamps.length) list.push(...folios(stamps,16,{
      kind:'stamps',colors:cherry,title:tr('Stamp book','本局集邮册'),label:school,
      count:stamps.length,signoff:lastGoodbye(run),
    }));
    list.push(page);
    if(page.kind==='work' && papers.length) list.push(...folios(papers,5,{
      kind:'publications',colors:mint,title:tr('Publications','录用论文'),label:school,count:papers.length,
    }));
    if(page.kind==='atlas' && flights.length) list.push(...folios(flights,8,{
      kind:'itinerary',colors:dusk,title:tr('Ticket stubs','我的票根'),label:school,count:flights.length,
    }));
  }
  return {run,pages:list};
}

function extra(c,card,s) {
  const {kind,title,items,colors:[,ink,accent,mark],first,parts,part,label,count}=card;
  line(c,label,72,194,41,750,sans,mark,876);
  line(c,title,72,297,85,860,sans,ink,680);
  const total=kind==='stamps'?count+' / '+stampCount:
    parts>1?serial(part+1)+' / '+serial(parts):'Nº '+serial(count);
  line(c,total,1008,304,47,780,mono,accent,225,'right');
  c.fillStyle=ink+'77';
  c.fillRect(72,379,936,3);
  if(kind==='publications') {
    const gap=Math.min(262,Math.floor(1050/items.length));
    for(const [i,{project,attempt,file}] of items.entries()) {
      const y=430+i*gap;
      const date=shortLabel(file.decided??file.month,s);
      line(c,serial(first+i+1),72,y,36,760,mono,accent,70);
      line(c,(file.venue||'')+' · '+date,152,y,35,800,sans,mark,537);
      const n=s.citations?.[project.id]||0;
      line(c,tr('Try '+attempt+' · '+n+' cites','第 '+attempt+' 投 · '+n+' 引'),1008,y,31,680,sans,accent,325,'right');
      const heading=paperTitle(project.title);
      block(c,heading,47,n=>'760 '+n+'px '+sans,840,gap-72,1.18).print(152,y+39,ink);
    }
    if(items.length<4) {
      const tries=items.reduce((n,o)=>n+o.attempt,0);
      glyph(c,'mail',111,1382,7,mark);
      line(c,tr('Submission receipts for these papers · '+tries,'这几篇论文，一共收了 '+tries+' 封投稿回执。'),
        175,1382,39,740,sans,ink,820);
    }
    return;
  }
  if(kind==='itinerary') {
    const gap=Math.min(179,Math.floor(1060/items.length));
    const start=452+(items.length<4?85:0);
    for(const [i,r] of items.entries()) {
      const y=start+i*gap;
      const date=Number.isInteger(r.month)?shortLabel(r.month,s):tr('Past trip','早期行程');
      const route=r.shuttle?tr('SHUTTLE','接驳车'):r.departure && r.arrival?r.departure+' → '+r.arrival:
        r.kind==='home'?tr('HOME','回家'):tr('CAMPUS','校园');
      c.fillStyle=mark;c.fillRect(76,y-15,16,16);
      if(i+1<items.length) for(let d=15;d<gap-25;d+=17) c.fillRect(82,y+d,4,8,mark+'aa');
      line(c,route,122,y-5,46,850,mono,accent,342);
      line(c,date,122,y+49,30,640,sans,ink,315);
      line(c,placeName(r.to),512,y-6,43,780,sans,ink,496);
      line(c,r.venue||tr('From ','从 ')+placeName(r.from)+tr('',' 出发'),512,y+49,30,670,sans,mark,490);
    }
    if(items.length<5) {
      const {regions,continents}=footprint(s);
      line(c,tr(regions.length+' countries & regions  ·  '+continents.length+' continents',
        regions.length+' 个国家和地区  ·  '+continents.length+' 个大洲'),72,1390,42,780,sans,accent);
    }
    return;
  }

  const cols=items.length>9?4:items.length>4?3:2;
  const rows=Math.ceil(items.length/cols);
  const pitch=936/cols,step=Math.min(328,Math.floor(819/rows));
  const size=Math.min(step*.63,pitch*.61),top=395+(819-rows*step)*.45;
  for(const [i,id] of items.entries()) {
    const row=Math.floor(i/cols),length=Math.min(items.length-row*cols,cols);
    const x=540+(i%cols-(length-1)/2)*pitch,y=top+row*step;
    printSeal(c,id,x,y+step*.405,size,((first+i)*13%5-2)*.048);
    line(c,stampDesign(id).title,x,y+step*.865,Math.min(39,step*.155),720,sans,ink,pitch-10,'center');
  }
  c.fillStyle=accent+'a0';c.fillRect(72,1242,936,3);
  const final=part===parts-1;
  const {count:orders,extra:expense,slower}=errandStats(s);
  const stats=[];
  if(orders) stats.push(tr(
    'I paid $'+expense+' extra over '+orders+' orders. Going myself would have been faster '+slower+' times.',
    '总共下了 '+orders+' 单，多花 $'+expense+'。其中有 '+slower+' 次，自己去反而更快。'));
  const dms=s.journey.phone?.pings?.length;
  if(dms) stats.push(tr('Labmates sent me '+dms+' messages. Somehow they knew when my reviews were in.',
    '同门给我发过 '+dms+' 条私信。他们好像总知道我哪天收到了审稿意见。'));
  stats.push(tr('Some of my best work was left off the CV.','简历实在写不下，这些功劳就记在这里。'),
    tr('I earned these in one PhD. My transcript mentions none of them.','这一页的章，一个都没印在正式成绩单上。'));
  const note=card.signoff && final?postText(card.signoff):stats[part%stats.length];
  line(c,card.signoff && final?'LabChat':tr('Off the record','简历之外'),72,1297,34,850,sans,accent);
  block(c,note,38,n=>'650 '+n+'px '+sans,936,131,1.34).print(72,1340,ink);
}

export function yearbookPDF(s,meta={}) {
  const edition=publicYearbook(s);
  if(!edition) return null;
  const {run,pages}=edition;
  const seal=validLifeCollection(meta)?meta.yearSeal:undefined;
  const name=playerName(run);
  const doc=yearbookDocument({language:getLanguage()==='zh'?'zh-CN':'en-US',
    title:tr('PhD Simulator · Yearbook','博士模拟器 · 年鉴')+' · '+name});
  for(const [index,card] of pages.entries()) {
    const lines=[];
    const canvas=printPage(edition,index,{lines,seal,extra});
    const label=card.colors?card.title:card.kind==='cover'?card.title:card.label;
    try {
      doc.page(canvas,lines,serial(index+1)+' · '+label);
    } finally {
      // Release the backing store between pages, particularly on iOS.
      canvas.width=canvas.height=1;
    }
  }
  return doc.finish();
}

// Keep the initial tap a normal download, including on an offline iPhone.
// Native sharing is opt-in and uses the exact same PDF on a second tap.
// Never pass the save or an app URL to a system sharing target.
function finished(holder,name,blob) {
  if(!holder) return;
  const line=document.createElement('span');
  line.textContent=tr('PDF ready','PDF 已生成')+' · '+(blob.size/1048576).toFixed(1)+' MB';
  holder.replaceChildren(line);
  const close=()=>{ if(line.isConnected) holder.replaceChildren(); };
  let files;
  try {
    if(typeof navigator.share==='function' && typeof navigator.canShare==='function') {
      const file=new File([blob],name,{type:'application/pdf'});
      if(navigator.canShare({files:[file]})) files=[file];
    }
  } catch { /* The download still works if browser policy disables sharing. */ }
  if(!files) { setTimeout(close,3400); return; }

  const share=document.createElement('button'),dismiss=document.createElement('button');
  share.type=dismiss.type='button';
  share.className='b-share';
  share.textContent=tr('Share','分享');
  share.setAttribute('aria-label',tr('Share yearbook PDF','分享年鉴 PDF'));
  dismiss.textContent='×';
  dismiss.setAttribute('aria-label',tr('Dismiss','关闭'));
  const returnToPDF=()=>{
    holder.closest('.b-actions')?.querySelector('[data-action=keep-pdf]')?.focus({preventScroll:true});
    close();
  };
  dismiss.addEventListener('click',returnToPDF);
  share.addEventListener('click',async()=>{
    if(share.disabled || !share.isConnected) return;
    share.disabled=true;
    try {
      await navigator.share({files});
      if(share.isConnected) returnToPDF();
    } catch (error) {
      // Canceling the OS sheet leaves the original download and button intact.
      if(error?.name!=='AbortError' && share.isConnected) {
        line.textContent=tr('Share from your Downloads folder.','请从下载目录分享。');
        share.remove();
        dismiss.focus({preventScroll:true});
      }
    } finally { share.disabled=false; }
  });
  holder.append(share,dismiss);
}

export function downloadPDF(s,meta,notice) {
  const blob=yearbookPDF(s,meta);
  if(!blob) return null;
  const link=document.createElement('a');
  const url=URL.createObjectURL(blob);
  link.href=url;
  link.download='phd-simulator-yearbook-'+getLanguage()+'.pdf';
  document.body.append(link);
  try { link.click(); }
  finally {
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  finished(notice,link.download,blob);
  return link.download;
}
