import { revealedPapers } from '../data/album.js';
import { shortLabel } from '../data/calendar.js';
import { cities } from '../data/conference.js';
import { conferenceVisits,footprint } from '../data/footprint.js';
import { travelSummary,homeLine,placeName,routeCodes } from './footprint.js';
import { PATENT } from '../data/patent.js';
import { unlockedPhones } from '../data/phone.js';
import { reviewView } from '../engine/paper.js';
import { t } from '../i18n/index.js';
import { esc,money } from './helpers.js';
import { filingTitle,indexedPatent } from './patent-index.js';
import { tr,local,paperTitle } from './reader-text.js';

const refused=({file})=>file.outcome.endsWith('Reject');
const stages={
  meetings:['University review','学校评估中'], drafting:['Attorney drafting','律师起草中'],
  filed:['Filed','已提交申请'], action:['Office action','收到审查意见'], responded:['Response filed','已提交答复'],
  granted:['Granted','已授权'], abandoned:['Closed','已终止'],
};
export const hasTrips=s=>conferenceVisits(s).length>0 ||
  !!s.player?.profile?.international && footprint(s).routes.some(r=>r.kind==='home');
export const hasRejections=s=>revealedPapers(s).some(refused);
export const hasPatent=s=>!!s.patent && Object.hasOwn(stages,s.patent.stage);

function deepLink(s,service,record,attempt,text) {
  if(!unlockedPhones(s).includes(service)) return '';
  const tab=service==='scholar'?'articles':'papers';
  return `<button type="button" class="xa-jump" data-action="journey-app-view" data-id="${tab}"
    data-service="${service}" data-record="${esc(record)}" data-attempt="${attempt}" data-jump="${esc(record)}-${attempt}">
    ${text}<svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8"/></svg></button>`;
}

const talk={
  great:['Stayed for the whole talk. Even the people with flights.','赶飞机的人都听到了最后。'],
  good:['You got a question about the actual paper. Frame it.','真有人问了论文里的问题。值得纪念。'],
  ok:['The timer went red. You made it to the last slide.','计时器红了。好在下一页就是“谢谢”。'],
  rough:['The moderator saved you with “We’re out of time.”','主持人的“时间到了”救了你。'],
  none:['Kept the badge. Lost the receipt.','胸牌还在。发票呢？'],
};

function download(id,where,route) {
  const description=tr('Save postcard','保存明信片');
  return `<footer><div class="xa-ports"><i aria-hidden="true"></i>${esc(routeCodes(route))}</div><button type="button" data-action="journey-ticket" data-id="${id}"
    aria-label="${description} · ${esc(where)}">${description}<span aria-hidden="true">↓</span></button></footer>`;
}

function familyTicket(s,route) {
  const {to,visit}=route;
  const name=placeName(to);
  return `<article class="xa-home xa-postcard">
    <header><b>${tr('Home visit','回家探亲')}</b><time>${shortLabel(to.month,s)}</time></header>
    <canvas width="360" height="240" data-home="${visit}" role="img" aria-label="${esc(name)}"></canvas>
    <h3>${esc(name)}</h3><p>${esc(homeLine(to))}</p>
    ${download('home-'+visit,name,route)}
  </article>`;
}

export function tripView(s,wrap=false) {
  const f=footprint(s);
  // Keep the conference indices: old postcards and their download names
  // stay stable when a homecoming is interleaved with conference trips.
  const homes=new Map(f.routes.filter(r=>r.kind==='home').map(r=>[r.to,r]));
  const visited=f.places.filter(p=>p.kind==='trip' || homes.has(p));
  const list=visited.reverse().map(place=>{
    if(homes.has(place)) return familyTicket(s,homes.get(place));
    const i=place.tripIndex,v=f.trips[i];
    const city=t(cities[v.cityId].name);
    const figures=[
      [tr('Out of pocket','自付'),Number.isFinite(v.paid)?money(v.paid):null],
      [tr('Conversations','交谈次数'),v.conn],
      [tr('Citations','带回引用'),v.cites],
    ].filter(([,n])=>n!=null);
    return `<article class="xa-ticket xa-postcard">
      <header><b>${esc(v.venue||tr('Conference visit','线下参会'))}</b><time>${v.month==null?'':shortLabel(v.month,s)}</time></header>
      <canvas width="360" height="240" data-visit="${i}" role="img" aria-label="${esc(city)}"></canvas>
      <h3>${esc(city)}</h3>
      ${figures.length?`<dl>${figures.map(([title,n])=>`<div><dt>${title}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>`:''}
      ${v.grade && Object.hasOwn(talk,v.grade)?`<p>${local(talk[v.grade])}</p>`:''}
      ${download(i,city,f.routes.find(r=>r.tripIndex===i))}
    </article>`;
  }).join('');
  return `<div class="xa-trips">${travelSummary(f,{expanded:wrap || !f.trips.length,run:s})}
    ${list?`<div class="xa-caption"><b>${tr('Postcards','明信片')} · ${visited.length}</b></div>${list}`:''}</div>`;
}

// Rejections belong to attempts, while a comeback belongs to a manuscript.
// Both figures must ignore the letter currently waiting to be opened.
export function binView(s) {
  const seen=revealedPapers(s),no=seen.filter(refused).reverse();
  const recovered=new Map(seen.filter(x=>!refused(x)).map(x=>[x.project.id,x]));
  const saved=new Set(no.filter(x=>recovered.get(x.project.id)?.attempt>x.attempt).map(x=>x.project.id));
  const title=tr('Rejection letters','收到拒信');
  const lead=saved.size?tr('Papers rescued','改投后录用')+' · '+saved.size:
    tr('Auto-delete is disabled by your advisor.','导师已禁用“一键清空”。');
  const cards=no.map(({file,project,attempt})=>{
    const later=recovered.get(project.id);
    const back=later && later.attempt>attempt;
    const date=shortLabel(file.decided??file.month,s);
    const top=(file.reviewers||[]).reduce((best,r,i)=>Number.isFinite(r?.score) && (!best || r.score>best.r.score)?{r,i}:best,null);
    let note='';
    if(top) {
      const review=reviewView(top.r,top.i);
      note=`<details><summary>${tr('My nicest reviewer','最客气的一位')} · ${top.r.score}/10</summary>
        <blockquote>${esc(review.text)}</blockquote></details>`;
    } else if(file.outcome==='Desk Reject') {
      note=`<p>${tr('No reviews. The editor handled this one personally.','没有评语。编辑亲自拒的。')}</p>`;
    }
    const comeback=back?`<aside>✓ ${tr('Later accepted by ','后来被 ')}${esc(later.file.venue)}${tr('',' 录用')} · ${shortLabel(later.file.decided??later.file.month,s)}</aside>`:'';
    return `<article class="xa-letter">
      <header><span>${esc(file.venue)} · ${date}</span><b>${t(file.outcome)}</b></header>
      <h3>${esc(paperTitle(project.title))}</h3>
      ${comeback}${note}
      ${deepLink(s,'openreview',project.id,attempt,tr('Open submission #'+attempt,'重看第 '+attempt+' 次投稿'))}
    </article>`;
  }).join('');
  return `<div class="xa-bin"><div class="xa-tally"><b>${no.length}</b><div><h3>${title}</h3><span>${lead}</span></div></div>${cards}</div>`;
}

const guidance={
  meetings:['Three short meetings. The word “short” is not legally binding.','一共三场短会。“短”字没有法律效力。'],
  drafting:['The attorney is turning your one sentence into three pages.','律师正在把你的一句话扩写成三页。'],
  filed:['It has a filing date. You can finally put it on your CV.','终于有了申请日。简历上可以加一行了。'],
  action:['First rejection. You’ll get a chance to respond with the attorney.','第一次被驳回。接下来要和律师商量怎么回。'],
  responded:['Your reply is in. Refreshing this page does not bill the attorney.','答复已交。放心刷新，这步律师不收费。'],
  granted:['The patent is yours to list. Royalties require someone to buy a license.','简历上能写“已授权”了。想拿分成，还得有人买许可。'],
  abandoned:['Case closed. You can keep the paper.','申请到此为止。论文还在。'],
};

export function patentView(s) {
  const pt=s.patent,record=indexedPatent(s);
  // Filing and decision dates can exist many months before the event.
  // Read only completed steps and the same public index as Scholar.
  const dated=m=>Number.isInteger(m) && m<=s.month?shortLabel(m,s):'';
  const lines=[[tr('Disclosure received','学校收到发明说明'),dated(pt.startedMonth)]];
  lines.push([tr('Meetings held','已开会议'),Math.min(pt.meeting||0,PATENT.meetings)+' / '+PATENT.meetings]);
  if(record) lines.push([tr('Patent application filed','正式提交申请'),dated(pt.filedMonth)]);
  if(record && pt.stage!=='filed' && dated(pt.actionMonth)) lines.push([tr('First office action','首次审查意见'),dated(pt.actionMonth)]);
  if(pt.responded && ['responded','granted','abandoned'].includes(pt.stage))
    lines.push([tr('Response submitted','已提交答复'),dated(s.journey.pages.find(p=>p.kind==='patentAction')?.month)]);
  if(['granted','abandoned'].includes(pt.stage)) lines.push([local(stages[pt.stage]),dated(pt.decidedMonth)]);
  const source=pt.project?.title;
  return `<div class="xa-ip">
    <article>
      <header><b>${tr('Invention disclosure','发明档案')}</b><span>${local(stages[pt.stage])}</span></header>
      <h3>${esc(filingTitle(pt))}</h3>
      ${source?`<p>${tr('Based on ','源自论文《')}${esc(paperTitle(source))}${tr('','》')}</p>`:''}
      <ol>${lines.map(([label,val])=>`<li><b>${label}</b><span>${val}</span></li>`).join('')}</ol>
      <aside>${local(guidance[pt.stage])}</aside>
      ${s.flags?.ipInformed && Number.isFinite(pt.share?.you)?`<p>${tr('Your share of inventor royalties','发明人收益中你的分成')} · ${pt.share.you}%</p>`:''}
      ${record?deepLink(s,'scholar','patent',0,tr('View filing in Scholar','去 Scholar 看申请记录')):''}
    </article>
  </div>`;
}
