import { calendarOf, daysIn, phdYear, SHORT } from '../data/calendar.js';
import { hearing, today, monthFor, periodOf, canPlan, lastMonth } from '../data/agenda.js';
import { unlockedPhones } from '../data/phone.js';
import { manuscripts, underway, waiting, folio } from '../data/manuscripts.js';
import { sealedPaper } from '../data/story.js';
import { revealedPapers } from '../data/album.js';
import { venueMonth } from '../data/venue-calendar.js';
import { milestoneOf } from '../engine/time.js';
import { esc } from './helpers.js';
import { tr, local, paperTitle } from './reader-text.js';

const yearName=n=>tr('Year '+n,'博'+('〇一二三四五六七八九'[n]||n));
const exams={prelim:['Prelim','预考'],proposal:['Qualifying exam','资格考'],defense:['Defense','答辩']};
const votes={
  pass:['Passed','通过'],conditional:['Conditional pass','有条件通过'],revisions:['Revisions','需要修改'],
  retake:['Retake','需要再考'],waiting:['Waiting for the vote','等投票'],fail:['Didn’t pass','未通过'],denied:['Didn’t pass','未通过'],
};
function outcome(e) {
  if(e.kind==='proposal' && e.result==='conditional') return tr('Revise and re-present','修改后重讲');
  return e.result && votes[e.result]?local(votes[e.result]):'';
}
const names={
  sent:['Submitted','投稿'],again:['Resubmitted','重投'],win:['Accepted','录用'],reject:['Rejected','退稿'],
  target:['Submission planned','计划投稿'],deadline:['Deadline','截稿'],decision:['Decision expected','预计出结果'],
  deposit:['Deposit due','交终稿'],start:['First day','入学'],response:['Rebuttal sent','提交回应'],
};
const valid=m=>Number.isInteger(m) && m>=0;
const describe=e=>local(exams[e.kind]||names[e.kind]);
const monthName=(s,e)=>{
  const {year,month}=calendarOf(e.month,s);
  return tr(SHORT[month-1]+(e.day?' '+e.day+',':'')+' '+year,year+'年'+month+'月'+(e.day?e.day+'日':''));
};

// Rebuild from the actual receipts. A venue selection is not a submission,
// a booked exam can move, and a sealed result must not have a colour yet.
export function degreeEvents(s) {
  const events=[];
  if(!s?.program) return events;
  const pages=s.journey?.pages||[];
  const validDay=(month,day)=>month===s.month && day<currentDay(s)?null:day;
  const past=(kind,month,more={})=>{
    if(valid(month) && month<=s.month) events.push({kind,month,...more});
  };
  const plan=(kind,month,more={})=>{
    if(valid(month) && month>=s.month && s.phase==='playing' && !s.milestones?.graduated)
      events.push({kind,month,planned:true,...more});
  };
  past('start',0,{day:1});
  for(const [index,p] of pages.entries()) {
    if(p.kind!=='exam' || !Object.hasOwn(exams,p.key) || p.choice==='master') continue;
    const out=pages[index+1];
    const result=p.ref==='waiting' && out?.kind==='corridor'?out.ref:p.ref;
    past(p.key,p.month,{result,attempt:p.value});
  }
  // A desktop exam has a milestone but no reader page. Prefer the
  // original vote when a conditional prelim was later cleared by a paper.
  const g=s.milestones||{};
  function recorded(kind,month,result) {
    if(!['pass','conditional'].includes(result) ||
        events.some(e=>e.kind===kind && (e.month===month || e.result==='pass'))) return;
    past(kind,month,{result});
  }
  recorded('prelim',g.prelimMonth,g.prelim);
  if(g.proposal==='pass') recorded('proposal',g.scope?.month??g.proposalMonth,'pass');
  if(valid(s.thesis?.defendedMonth)) recorded('defense',s.thesis.defendedMonth,'pass');
  else if(g.defense==='pass') recorded('defense',g.defenseMonth,'pass');
  const next=milestoneOf(s);
  if(valid(next?.month) && !events.some(e=>e.month===next.month && e.kind===next.kind)) {
    const exam=hearing(s,next.month);
    plan(next.kind,next.month,{day:exam?.kind===next.kind?validDay(next.month,exam.day):null});
  }
  if(s.thesis && !s.thesis.deposited) plan('deposit',s.thesis.dueMonth);

  const opened=new Set(revealedPapers(s).map(d=>d.file));
  const hidden=sealedPaper(s);
  for(const [index,p] of manuscripts(s).entries()) {
    const no=folio(index+1);
    const paper={no,project:p.id,title:p.title};
    for(const [i,file] of (p.submissionHistory||[]).entries()) {
      const attempt=i+1;
      const details={...paper,venue:file.venue,attempt};
      past(i?'again':'sent',file.month,details);
      const review=pages.find(page=>page.kind==='review' && page.ref===p.id && page.value===attempt && page.choice!=='abandon');
      if(review) past('response',review.month,details);
      if(!opened.has(file)) continue;
      // Older desktop saves may have an acceptance date only on the
      // manuscript. An automatic turn starts before the decision arrives.
      const lastAccepted=p.status==='Accepted' && attempt===p.submissionHistory.length;
      const m=file.decided??(lastAccepted?p.timeline?.decision:null)??pages.find(page=>
        page.kind==='paper' && (page.ref===p.id && page.value===attempt ||
          page.batch?.some(d=>d.id===p.id && d.attempt===attempt)))?.month;
      past(file.outcome.endsWith('Reject')?'reject':'win',m,details);
    }
    if(hidden || !underway(p)) continue;
    if(waiting(p)) {
      plan('decision',p.timeline?.decision,{...paper,venue:p.submissionHistory?.at(-1)?.venue});
    } else if(valid(p.targetMonth) && p.targetMonth>=s.month && (p.targetVenueId || p.targetVenue)) {
      const match=venueMonth(s,p.targetMonth).deadlines.find(v=>v.target.includes(no));
      // A posted date is a reminder. Submissions are accepted throughout
      // the round's month, even after the calendar flag has passed.
      const day=validDay(p.targetMonth,match?.day);
      plan(day?'deadline':'target',p.targetMonth,{...paper,day,venue:match?.name||p.targetVenue});
    }
  }
  return events.sort((a,b)=>a.month-b.month || Number(!!a.planned)-Number(!!b.planned) || (a.day||0)-(b.day||0));
}

const currentDay=s=>monthFor(periodOf(s))>s.month?daysIn(s.month,s):today(s);
function clock(s,stamp) {
  const day=stamp?.day??currentDay(s);
  const minute=stamp?.minute??0;
  return s.month+(day-1+minute/1440)/daysIn(s.month,s);
}
export function degreeProgress(s,stamp=s.journey?.live) {
  const year=phdYear(s.month),years=Math.max(5,year),at=clock(s,stamp);
  return {year,years,at,fraction:at/(12*years)};
}

const pct=f=>(100*f).toFixed(5)+'%';
const tone=e=>exams[e.kind]?'exam':e.kind==='win'?'win':e.kind==='reject'?'reject':
  ['sent','again','target','deadline'].includes(e.kind)?'paper':e.kind==='start'?'start':'other';
const importance={exam:5,paper:4,win:3,reject:2,other:1};
const short=e=>describe(e)+(e.no?' #'+e.no:'');
function label(s,e) {
  const result=outcome(e);
  return [monthName(s,e),short(e),e.venue,result].filter(Boolean).join(' · ');
}

// The compact rail has limited space. Keep exams and uploads in front,
// combine adjacent symbols, and leave every individual entry in the list.
function marks(s,progress,events,large) {
  const {at,years}=progress;
  const step=large?1.3:3;
  const recent=!large && events.findLast(e=>!e.planned && e.kind!=='start');
  const pins=[];
  const selected=events.filter(e=>e.kind!=='start' && e.month<years*12)
    .sort((a,b)=>importance[tone(b)]-importance[tone(a)] || b.month-a.month);
  for(const e of selected) {
    const time=e.month+(e.day?(e.day-1)/daysIn(e.month,s):.5);
    const point=e.planned?Math.max(time,at):Math.min(time,at);
    const close=pins.find(pin=>pin.list[0].planned===e.planned && pin.band===band(e) && Math.abs(pin.point-point)<step);
    if(close) close.list.push(e);
    else pins.push({point,band:band(e),list:[e]});
  }
  function band(e) {
    if(exams[e.kind]) return 1;
    return large && (tone(e)==='win' || tone(e)==='reject' || e.kind==='decision')?2:0;
  }
  return pins.map(({point,list})=>{
    const e=list[0];
    // A reply may share a dot with its submission. Remember the opened
    // event itself, so a change of language or a menu never replays it.
    const key=recent && list.includes(recent)?[recent.kind,recent.month,recent.no,recent.attempt].join('.'):'';
    return `<i class="d-pin" data-tone="${tone(e)}" data-kind="${e.kind}" data-count="${list.length}"${key?' data-receipt="'+esc(key)+'"':''}
      ${e.planned?'data-future':''} style="--d-place:${pct(point/(years*12))}" title="${esc(list.map(item=>label(s,item)).join(' · '))}"></i>`;
  }).join('');
}
function rail(s,p,events,large=false) {
  const ticks=Array.from({length:p.years},(_,i)=>`<i${i>=5?' class="d-plus"':''}></i>`).join('');
  return `<span class="d-rail" style="--d-now:${pct(p.fraction)};--d-grow:${(8-p.years)*5}%" aria-hidden="true">
      <span class="d-base">${ticks}</span><span class="d-ink"></span>
      <span class="d-divide">${ticks}</span>${marks(s,p,events,large)}<span class="d-cursor"></span>
    </span>`;
}
const yrCount=p=>yearName(p.year)+(p.year>5?
  tr(' · +'+(p.year-5),' · 延'+(p.year-5)+'年'):tr(' / 5',' / 5年'));
export function degreeLine(s) {
  const p=degreeProgress(s),events=degreeEvents(s);
  const next=events.find(e=>e.planned);
  const recent=events.findLast(e=>!e.planned && e.kind!=='start');
  const spotlight=recent && recent.month===s.month?recent:next||recent;
  const text=spotlight?[spotlight.planned?tr('Next','接下来'):tr('Latest','最近'),short(spotlight),monthName(s,spotlight)].join(' · '):'';
  const brief={proposal:['Qual','资格考'],decision:['Results','出结果'],target:['Submit','投稿'],
    response:['Rebuttal','回应'],again:['Resubmit','重投'],deposit:['Deposit','交终稿']};
  const compact=spotlight && (brief[spotlight.kind]?local(brief[spotlight.kind]):describe(spotlight));
  const tag=spotlight && (spotlight.planned?tr('Next · ','待办 · '):tr('Last · ','最近 · '))+compact;
  const info=[yrCount(p),spotlight?label(s,spotlight):'',tr('See your PhD timeline','看读博时间轴')].filter(Boolean).join(' · ');
  return `<button type="button" class="v-degree" data-action="journey-timeline" aria-haspopup="dialog"
      data-years="${p.years}" data-year="${p.year}" data-month="${s.month}" data-run="${esc(s.seed)}"
      aria-label="${esc(info)}" title="${esc(info)}">
    <span class="d-readout"><b>${yrCount(p)}</b><span>${esc(text)}</span>${spotlight?`<small><span>${esc(tag)}</span><span>${esc(compact)}</span></small>`:''}<i aria-hidden="true">›</i></span>
    ${rail(s,p,events)}
  </button>`;
}

// Link only to actions already available in the current run. In particular,
// the timeline can't expose an unopened verdict or reserve a distant date.
function jump(s,e,review) {
  let link,text;
  if(e.planned && e.day && e.month>=monthFor(periodOf(s)) && e.month<=lastMonth(s) && canPlan(s)) {
    link=`data-action="journey-next-booking" data-month="${e.month}" data-day="${e.day}"`;
    text=tr('Calendar','看日历');
  } else if(review && e.project && e.attempt) {
    link=`data-action="journey-app-view" data-service="openreview" data-id="papers" data-record="${esc(e.project)}" data-attempt="${e.attempt}"`;
    text=tr('OpenRegret','看投稿');
  } else return '';
  const key=[e.kind,e.no||e.month,e.attempt].join('-');
  return `<button type="button" class="d-jump" ${link} data-jump="${esc(key)}"
    aria-label="${esc(text+' · '+label(s,e))}">${text} ›</button>`;
}
function details(s,e,review) {
  const result=outcome(e);
  const detail=[e.venue,paperTitle(e.title)].filter(Boolean).join(' · ');
  return `<li data-kind="${e.kind}" data-tone="${tone(e)}">
      <span class="d-event" aria-hidden="true"></span>
      <div><strong>${esc(short(e))}</strong>${result?`<b>${esc(result)}</b>`:''}
      ${detail?`<p>${esc(detail)}</p>`:''}</div>
      <div class="d-when"><time>${monthName(s,e)}</time>${jump(s,e,review)}</div>
    </li>`;
}
export function degreeSheet(s) {
  const p=degreeProgress(s),events=degreeEvents(s);
  const plans=events.filter(e=>e.planned),log=events.filter(e=>!e.planned).reverse();
  const review=!sealedPaper(s) && unlockedPhones(s).includes('openreview');
  const extra=p.years-5;
  const years=Array.from({length:p.years},(_,i)=>
    `<span${i+1===p.year?' aria-current="date"':''}>${tr('Y'+(i+1),yearName(i+1))}</span>`).join('');
  const note=extra?tr('The brochure said five years. The striped segments are your extensions.','当年填的「预计五年」还在。斜纹是延毕多出来的时间。'):
    tr('The five-year plan stretches if you need more time.','先按五年算。要是没毕业，时间轴会跟着往后长。');
  return `<section class="d-sheet">
    <div class="d-card">
      <div><strong>${yrCount(p)}</strong><time>${monthName(s,{month:s.month})}</time></div>
      <div class="d-years" style="--d-grow:${(8-p.years)*5}%" aria-hidden="true">${years}</div>
      ${rail(s,p,events,true)}
      <div class="d-legend">${[['exam',tr('Exam','考试')],['paper',tr('Submission','投稿')],['win',tr('Accepted','录用')],['reject',tr('Rejected','退稿')]].map(([tone,name])=>
        `<span data-tone="${tone}"><i class="d-event"></i>${name}</span>`).join('')}</div>
      <p>${note}${plans.length?tr(' Hollow marks are upcoming.','空心标记是接下来的安排。'):''}</p>
    </div>
    ${plans.length?`<h3>${tr('Coming up','接下来')}</h3><ul class="d-next">${plans.map(e=>details(s,e,review)).join('')}</ul>`:''}
    <h3>${tr('Past events','已发生')}</h3><ul>${log.map(e=>details(s,e,review)).join('')}</ul>
    <button type="button" class="d-open" data-action="journey-journal">${tr('Read the full journal ›','回顾全部故事 ›')}</button>
  </section>`;
}

// Animate only elapsed game time. When the rail grows, start at the old
// physical position, then settle the cursor on the newly scaled axis.
export function setDegreeTime(node,s,stamp) {
  if(node) node.style.setProperty('--d-now',pct(degreeProgress(s,stamp).fraction));
}
// Wait for the decision film to close. A vote or an upload can happen
// in the same minute and should still draw the eye to its new marker.
export function markReceipt(root,previous,quiet) {
  const pin=root.querySelector('.v-degree [data-receipt]');
  if(!pin?.animate || quiet || matchMedia('(prefers-reduced-motion: reduce)').matches ||
     pin.dataset.receipt===previous) return;
  pin.animate([{boxShadow:'0 0 0 1px #ffefbf'},{boxShadow:'0 0 0 6px #ffefbf00'}],
    {duration:1050,easing:'ease-out'});
}

export function growDegree(root,previous,quiet) {
  const button=root.querySelector('.v-degree');
  if(!button || !previous || quiet || matchMedia('(prefers-reduced-motion: reduce)').matches ||
    previous.dataset.run!==button.dataset.run) return;
  const rail=button.querySelector('.d-rail'),old=previous.querySelector('.d-rail');
  const from=parseFloat(old.style.getPropertyValue('--d-now'));
  const to=parseFloat(rail.style.getPropertyValue('--d-now'));
  const elapsed=to-from*previous.dataset.years/button.dataset.years;
  const growth=Number(button.dataset.years)-Number(previous.dataset.years);
  if(!rail.animate || growth<0 || growth>1 || elapsed>12 || (growth?elapsed<-.00001:elapsed<=0)) return;
  const options={duration:growth?920:600,easing:'ease-out'};
  rail.querySelector('.d-ink').animate([{width:from+'%'},{width:to+'%'}],options);
  rail.querySelector('.d-cursor').animate([{left:from+'%'},{left:to+'%'}],options);
  if(growth) {
    rail.animate([{width:'calc(100% - '+old.style.getPropertyValue('--d-grow')+')'},
      {width:'calc(100% - '+rail.style.getPropertyValue('--d-grow')+')'}],options);
  }
}
