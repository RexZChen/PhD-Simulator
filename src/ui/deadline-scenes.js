import { SHORT } from '../data/calendar.js';
import { observances } from '../data/observances.js';
import { venueById } from '../data/venues.js';
import { firstName } from '../engine/state.js';
import { chapter, tr, local } from './reader-text.js';
import { submissionBody, venueHint } from './lab-scenes.js';

export function deadlineName(p) {
  const name=local(observances[p.result]?.name);
  return [venueById[p.key]?.name,name].filter(Boolean).join(' · ') || tr('Two deadlines, one day','两本日历');
}

function echo(p) {
  return local({
    work:observances[p?.result]?.echo || ['Last time you made the group photo on FaceTime.','上次合照里的你是部手机。'],
    cover:['Last time you traded shifts.','上回是同学帮你换了班。'],
    early:['Last time you finished early.','你上次提前交了稿。'],
    freeze:['Last time they left you a question mark.','还记得上回那个问号吗？'],
    switch:['Last time, picking a venue took two hours.','上次“投稿策略”讨论了两小时。'],
  }[p?.choice]);
}

export function deadlineView(s,{info,options}) {
  const {occasion:o,venue,previous,friend,alt,required}=info;
  const event=observances[o.id];
  const title=o.id==='potluck'?local(observances[o.civic].name):local(event.name);
  const close=tr(`Due ${SHORT[o.month-1]} ${o.by}`,`${o.month} 月 ${o.by} 日截稿`);
  const body=local(event.line)+'\n'+(previous?echo(previous):required?tr('“No extra run, no submission.”','导师说，少跑这组实验就不许投。'):
    ['leftovers','winter'].includes(o.id)?'':tr('The lab wants one more run that day.','组里偏要在这天多跑一组实验。'));
  const original=venue.name+' · '+venueHint(s,venue);
  const canSwitch=alt && (!options || options.some(o=>o.id==='switch'));
  const details=submissionBody(s,original,canSwitch?[venue,alt]:[venue]);
  return chapter('lab',title,body.trim()+'\n'+details,{
    early:[tr('Finish the paper early','提前投稿，空出当天'),tr('Your earlier work bought you time','之前赶出来的进度够用')],
    freeze:[tr('Submit as is and go','现在就投，按时赴约'),tr('Your advisor wanted the extra run','少做一轮，导师可能不满')],
    work:[required?tr('Stay and run the test for this venue','想投这里，就得留下加班'):tr('Work through the event','不去赴约，留下补实验'),
      tr('Stronger evidence · less sleep','证据更扎实，少睡一晚')],
    cover:friend && [tr(`Swap shifts with ${firstName(friend.name)}`,`和 ${firstName(friend.name)} 换班`),
      tr('Cover their shift tomorrow','明天上午替对方值班')],
    switch:canSwitch && [tr('Switch venues to ','改投 ')+alt.name,venueHint(s,alt)+tr(' · Trust −5',' · 信任 −5')],
  },close);
}

export function calendarMemory(s) {
  const pages=s.journey?.pages.filter(p=>p.kind==='deadline')||[];
  return pages.map(p=>{
    const title=local(observances[p.result]?.name);
    return title+' · '+(p.choice==='work'?tr('I missed it','没能赴约'):
      p.choice==='cover'?tr('We swapped shifts','有人换班'):tr('I made it','赶上了'));
  }).join(' / ');
}
