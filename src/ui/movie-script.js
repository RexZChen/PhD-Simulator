import { periodStart,periodEnd,dayOfWeek,weekFor,plans,monthFor,startsAt,endsAt,fixedMeeting,absenceOn,hearing,planAt } from '../data/agenda.js';
import { classMeetings } from '../data/timetable.js';
import { townWeather } from '../data/campus-weather.js';
import { calendarOf,SHORT } from '../data/calendar.js';
import { groceryOrder,hasMiniTote } from '../data/grocers.js';
import { couriers } from '../data/errands.js';
import { errandStatus } from '../data/errand-stories.js';
import { counter,specials } from '../data/pocket.js';
import { extraActivities } from '../data/agenda-activities.js';
import { quickRead } from '../data/journey.js';
import { shortcutsByStat } from '../data/quick-actions.js';
import { phoneStories } from '../data/phone-stories.js';
import { thresholds } from '../data/state-choices.js';
import { readings } from '../data/degree.js';
import { blockReason,paperWorkAt,walkingWith,activityWho } from '../engine/agenda.js';
import { entryText,firstName } from '../engine/state.js';
import { taskName } from './weekly.js';
import { tr,local } from './reader-text.js';

const basic={
  lab:['Running experiments','跑实验'],write:['Writing the paper','写论文'],study:['In the stacks','图书馆自习'],
  class:['In class','上课'],meeting:['Lab meeting','组会'],shift:['Campus shift','校内打工'],
  phone:['Checking in','回消息'],walk:['Crossing campus','走过校园'],meal:['Meal break','吃口饭'],rest:['Back at home','回宿舍休息'],
};
const focusKind={
  coursework:'study',research:'lab',experiments:'lab',write:'write',writing:'write',polish:'write',teach:'class',
  coordinate:'phone',network:'phone',feedback:'phone',life:'walk',sleep:'rest',rest:'rest',internship:'lab',
  career:'write',practice:'study',talk:'meeting',study:'study',read:'study',revise:'write',writingQuality:'write',
};
const focusLabels={
  coursework:['Catching up on coursework','赶作业'],practice:['Practicing for the committee','准备考试'],
  internship:['On the internship','在公司实习'],teach:['Office hours','给学生答疑'],feedback:['Asking for feedback','请同门帮忙看稿'],
  career:['Revising the CV','改简历'],polish:['One last pass at the figures','最后改一次图'],
  coordinate:['Chasing coauthors','催合作者回信'],network:['Catching up with colleagues','联系同行'],
};
export function campusTitle(focus) {
  return local(focusLabels[focus]||basic[focusKind[focus]||'study']);
}
const activityKind={
  paper:'lab',study:'study',jobs:'study',practice:'phone',break:'rest',friend:'phone',crunch:'write',shift:'shift',
  seminar:'class',teach:'class',international:'walk',firstgen:'meal',alumni:'meeting',proof:'meeting',writing:'write',
  reproduce:'lab',rehearse:'meeting',coffee:'meal',exchange:'phone',games:'meal',pantry:'shift',groceries:'walk',
  mealprep:'meal',laundry:'rest',carcare:'walk',pet:'rest',swim:'walk',nap:'rest',support:'phone',
};
const purchaseKind={
  bowl:'meal',wash:'rest',pool:'walk',compute:'lab',mock:'meeting',pin:'phone',print:'write',parcel:'phone',
  sofa:'rest',till:'phone',dinner:'meal',chair:'write',
};

const midnight=minute=>minute>=1080;
const clock=value=>String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
const minutes=text=>{const [hour,minute]=text.split(':').map(Number);return hour*60+minute;};
export const timestamp=(s,{day,minute})=>{
  const {month}=calendarOf(s.month,s);
  const weekday=dayOfWeek(s,s.month,day);
  return tr(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][weekday]+' · '+SHORT[month-1]+' '+day,
    month+'月'+day+'日 周'+'日一二三四五六'[weekday])+'　'+clock(minute);
};
const compare=(a,b)=>a.day-b.day || a.start-b.start;
const overlap=(a,b)=>a.day===b.day && a.start<b.end && b.start<a.end;
const incoming=(shot,live)=>!live || shot.day>live.day || shot.day===live.day && shot.end>live.minute;
const asSlot=(day,slot,fields)=>({day,start:startsAt[slot],end:endsAt[slot],...fields});

function personal(s,a) {
  const group=extraActivities[a.id]?.group;
  let kind=activityKind[a.id] || ({study:'study',home:'phone',life:'walk',people:'meal',care:'rest',culture:'meal'})[group] || 'walk';
  if(absenceOn(s,a.week,a.day)) return;
  const fixed=fixedMeeting(s,a.week,a.day,a.slot);
  const clash=s.summons?.answered && s.summons.from==='advisor' && s.summons.move!=='decline' &&
    s.summons.keep<.7 && s.summons.block?.week===a.week && s.summons.block?.day===a.day && s.summons.block?.slot===a.slot;
  const title=taskName(s,a);
  if(clash || fixed || hearing(s,s.month)?.day===a.day && a.slot===1)
    return asSlot(a.day,a.slot,{kind:'meeting',id:clash?'advisor':fixed,title:tr('Meeting instead of ','开会挤掉了 · ')+title,source:'fixed',block:a.slot});
  if(a.rules && blockReason(s,a)) return asSlot(a.day,a.slot,{kind:'rest',id:'break',
    title:tr('Rest instead of ','改为休息 · ')+title,source:'plan',block:a.slot});
  if(a.id==='paper') {
    const {project,writing}=paperWorkAt(s);
    kind=!project?'study':writing?'write':'lab';
    const name=project?local(basic[kind]):tr('Reading the papers I cited','补读参考文献');
    return asSlot(a.day,a.slot,{kind,id:a.id,title:name,source:'plan',block:a.slot});
  }
  if(a.id==='friend') {
    const person=walkingWith(s);
    return asSlot(a.day,a.slot,{id:a.id,kind:person?'walk':'phone',ref:person?.id,source:'plan',block:a.slot,
      title:person?tr('Walking with '+firstName(person.name),'和 '+firstName(person.name)+' 散步'):tr('Calling home','给家里打电话')});
  }
  const ref=a.ref??activityWho(s,a)?.id;
  return asSlot(a.day,a.slot,{kind,id:a.id,title,source:'plan',block:a.slot,ref,...a.store && {store:a.store}});
}

// Different parts of the same job. Changing a camera angle or the
// length of the montage must never draw from the simulation's RNG.
const parts={
  write:[['study','Checking the citations','核对引用'],['lab','Checking a figure against the raw data','对着原始数据检查图表']],
  research:[['study','Looking up a method','查实验方法'],['write','Writing up the experiment','整理实验记录']],
  practice:[['write','Condensing the answers','把答案改短一点'],['study','Prepping for questions','准备老师可能追问的题']],
  rest:[['walk','Taking the long way home','绕点远路回家'],['meal','A meal away from the laptop','把电脑合上吃顿饭'],['phone','Catching up after work','下班回个消息']],
};
parts.writing=parts.write;

function opening(s,day,salt,off) {
  const part=parts[s.focus];
  let kind=focusKind[s.focus]||'study',title=campusTitle(s.focus);
  const recent=s.journey.pages.findLast(p=>p.kind==='campus');
  if(off) return {kind:'rest',title:local(basic.rest),source:'break'};
  if(part && recent?.key==='campus-'+s.focus && (salt%3 || s.tempo==='day')) {
    const [image,en,zh]=part[(day+s.month+s.seed)%part.length];
    kind=image;
    title=tr(en,zh);
  }
  return {kind,source:'focus',title};
}

// Build a short cut of the real calendar. Every personal booking makes the
// cut. Sample recurring classes and meetings once per period. The open gaps
// are quiet moments in this period's focus, never additional stat rewards.
export function movieShots(s) {
  const first=periodStart(s),last=periodEnd(s);
  const length=last-first+1;
  const salt=(s.seed+Math.imul(s.month+1,157)+first*13)>>>0;
  const quick=quickRead(s);
  let chain=0;
  for(let i=s.journey.pages.length-1;i>=0 && s.journey.pages[i].kind==='campus';i--) chain++;
  const shots=[],add=shot=>{
    if(shot && shot.day>=first && shot.day<=last && !shots.some(a=>overlap(a,shot))) shots.push(shot);
  };
  const away=day=>absenceOn(s,weekFor(s.month,day),day);
  for(const a of plans(s)) if(!a.result && monthFor(a.week)===s.month) add(personal(s,a));
  const classes=classMeetings(s).filter(c=>c.day>=first && c.day<=last);
  const lesson=classes[salt%classes.length];
  const meetings=[];
  for(let day=first;day<=last;day++) {
    if(away(day)) continue;
    for(const slot of [0,1]) {
      const type=fixedMeeting(s,weekFor(s.month,day),day,slot);
      if(type) meetings.push(asSlot(day,slot,{kind:'meeting',id:type,source:'fixed',
        title:type==='advisor'?tr('One-on-one with the PI','和导师单独见面'):local(basic.meeting)}));
    }
  }
  // A short opening leaves today's three personal slots available. Quick
  // makes a run of quiet months progressively shorter, even on a deadline
  // week. Only recurring background work competes for the remaining shots.
  const focus=opening(s,first,salt,away(first));
  add({day:first,start:480,end:510,...focus});
  const scheduled=meetings[(salt>>>2)%meetings.length];
  const showClass=lesson && (!quick || !scheduled || first===1 && !s.month || salt%3!==0);
  const cut=quick && chain>=2;
  const compressed=quick && (chain>0 || length<=9);
  if(!cut && showClass) add({day:lesson.day,start:minutes(lesson.start),end:minutes(lesson.end),kind:'class',id:lesson.course,
    title:local(lesson.title),place:local(lesson.room),source:'class'});
  if(!cut && scheduled && (!showClass || !quick && length>=10)) add(scheduled);

  function interlude(target,hour,offset) {
    const day=Math.min(last,first+Math.floor(length*target));
    const tired=s.player.stats.energy<thresholds.energy || s.player.stats.health<thresholds.health;
    const choices=['meal','walk','phone','rest'].filter(k=>k!==focus.kind);
    const kind=away(day) || tired && offset===1 && focus.kind!=='rest'?'rest':choices[(salt+offset)%choices.length];
    add({day,start:hour,end:hour+30,kind,source:'break',title:local(basic[kind])});
  }
  if(!cut && length>=4 && (!compressed || !showClass && !scheduled)) interlude(.43,720,1);
  if(!cut && length>=11 && (!quick || !compressed && !scheduled && !lesson)) {
    if(!quick && focus.kind!=='rest' && salt%3!==0) {
      const day=first+Math.floor(length*.79);
      if(!away(day)) add({day,start:1080,end:1140,...focus});
    } else interlude(.79,1080,2);
  }
  if(!quick && length>=13 && !lesson && !scheduled) interlude(.29,1080,3);
  return shots.sort(compare).filter(a=>incoming(a,s.journey.live)).map(a=>dress(s,a,salt));
}

function dress(s,a,salt) {
  const m=calendarOf(s.month,s).month;
  const season=m<=2 || m===12?'winter':m<=5?'spring':m<=8?'summer':'fall';
  const weather=townWeather(s,a);
  return {...a,...a.store==='trader' && hasMiniTote(s) && {tote:true},focus:s.focus,variant:(salt+a.day*17+a.start*3)>>>0,season,weather,night:weather?.dark??midnight(a.start),
    stress:Math.round(s.player.hidden.stress)>=thresholds.stress,
    tired:Math.round(s.player.stats.energy)<thresholds.energy || Math.round(s.player.stats.health)<thresholds.health};
}

// A purchase or reply can cut straight into today's scene. This insert is
// visual only: the effect, the time and the price all come from the receipt.
function changed(s,previous) {
  const values=game=>{
    const {energy,confidence}=game.player.stats;
    const {stress,loneliness}=game.player.hidden;
    const {coursework,readiness,career}=game;
    return {...readings(game),energy,confidence,stress,loneliness,coursework,readiness,career};
  };
  const old=values(previous),now=values(s);
  function compare(prev,current,keys) {
    if(!prev || !current) return;
    for(const k of keys) {
      const n=Math.round(current[k])-Math.round(prev[k]);
      if(n && Number.isSafeInteger(n)) {
        old[k]=0;
        now[k]=n;
      }
    }
  }
  for(const a of s.projects) compare(previous.projects.find(b=>b.id===a.id),a,
    ['progress','draft','evidence','writingQuality','reproducibility']);
  compare(previous.player.skills,s.player.skills,Object.keys(s.player.skills));
  for(const a of s.peers) compare(previous.peers.find(b=>b.id===a.id),a,['bond']);
  for(const a of s.contacts||[]) compare(previous.contacts?.find(b=>b.id===a.id),a,['regard']);
  const order=['money','progress','draft','coursework','readiness','career','stress','health','bond','regard','advisor',
    'loneliness','energy','hope','confidence','visibility',...Object.keys(now)];
  return [...new Set(order)].map(key=>({key,n:Math.round(now[key])-Math.round(old[key])})).filter(c=>c.n);
}

export function cutaway(s,previous) {
  const insert=intervention(s,previous);
  if(!insert) return;
  const {day,minute}=s.journey.live;
  const salt=(s.seed+Math.imul(s.month+1,157)+periodStart(s)*13)>>>0;
  return dress(s,{day,start:minute,end:minute,...insert},salt);
}
// Use an existing set or prop only when the student's actual shortcut
// calls for it. The subtitle will come from the completed action, even
// when a gamble backfires.
const quickSet={
  energy:'rest',stress:'rest',gpa:'study',research:'write',prep:'meeting',experiment:'lab',
  career:'write',hope:'phone',health:'walk',advisor:'phone',visibility:'phone',money:'phone',
};
const setForAction={
  meal:['breakfast','snacks','catering','market','gradcoffee','coffee','sticker'],
  study:['puzzle','margins','list','papercheck','cards','reference','book'],
  phone:['silence','webinar','unsubscribe','recording','typo','outsider','photos','guestview','tribute','carpool','clinic','mug'],
  class:['swap','office','speaker','fan','proctor','tutor'],
  lab:['question','bug','demo','poster','before','study','secondbench'],
  write:['shredder','sheet','index','thread','guide','newsDesk','publicCaption','desk'],
  walk:['claw','squash','tour','cat','pool','move','postcard'],
  meeting:['myrole','mistake','cvtrade','shortlist','obscure','quote','talk','seminarSwap','libraryDemo'],
  rest:['sleep','hammock','onion'],
};
const propForAction={
  sleep:'nap',pool:'swim',gradcoffee:'coffee',coffee:'coffee',vent:'support',proctor:'seminar',tutor:'teach',
  summary:'practice',notes:'practice',market:'groceries',snacks:'groceries',friend:'friend',
  myrole:'mock',mistake:'mock',survey:'support',secondbench:'reproduce',
};
function intervention(s,previous) {
  if(!s?.journey?.live || !previous?.journey?.live || s.history.length<=previous.history.length) return;
  const recent=a=>a && a.note>=previous.history.length;
  const block=plans(s).find(a=>a.liveAt===s.journey.pages.length && recent(a));
  if(block) {
    const original=planAt(previous,block.week,block.day,block.slot);
    const shot=original && personal(previous,original);
    if(!shot) return;
    return {...shot,title:['done','short'].includes(block.result)?shot.title:taskName(s,block),source:'result',result:block.result,
      note:block.note,changes:changed(s,previous)};
  }
  const order=s.journey.errands?.at(-1);
  if(recent(order)) {
    const status=order.via==='bro' && order.result==='ok'?'arrived':order.result;
    return {id:order.via,kind:'delivery',order,title:local(couriers[order.via])+' · '+local(errandStatus[status]),
      note:order.note,source:'errand',changes:changed(s,previous)};
  }
  const purchase=s.journey.purchases?.at(-1);
  if(recent(purchase)) {
    const basket=groceryOrder(s,purchase.id);
    if(basket) return {id:'groceries',store:basket.shop.id,kind:'walk',title:basket.shop.name,
      note:purchase.note,source:'purchase',changes:changed(s,previous)};
    const item=[...counter,...specials].find(c=>c.id===purchase.id);
    if(item) return {id:item.id,kind:purchaseKind[item.id]||'meal',title:local(item.name),note:purchase.note,source:'purchase',changes:changed(s,previous)};
  }
  const phone=s.journey.phone;
  const action=[s.journey.boosts?.at(-1),phone?.actions?.at(-1),
    phone?.followups?.at(-1),phone?.applications?.at(-1)].find(recent);
  if(!action) return;
  const {stat,id,note}=action;
  const idea=shortcutsByStat[stat]?.find(a=>a.id===id);
  const kind=idea?(Object.keys(setForAction).find(k=>setForAction[k].includes(id))||quickSet[stat]):'phone';
  const submitted=action===phone?.applications?.at(-1);
  const story=action===phone?.followups?.at(-1) && phoneStories[action.key];
  const title=idea?local(idea.name):story?local(story.title):
    submitted?tr('Application sent','投出一份申请'):tr('Message sent','消息已发出');
  return {kind,id:idea?propForAction[id]:undefined,action:id,title,note,source:'action',changes:changed(s,previous)};
}
export function shotReceipt(s,cut) {
  if(!cut || !s.history[cut.note]) return '';
  const text=entryText(s,s.history[cut.note]).split('\n');
  return text.at(-1);
}
