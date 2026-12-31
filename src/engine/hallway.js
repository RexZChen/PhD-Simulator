import { agency } from '../data/intervention.js';
import { quickRead } from '../data/journey.js';
import { manuscripts } from '../data/manuscripts.js';
import { questioners,talkSlots } from '../data/conference.js';
import { venueById } from '../data/venues.js';
import { schools } from '../data/catalog.js';
import { decision,narrate } from './terms.js';
import { effects, firstName } from './state.js';
import { meetContact,contactLabel } from './network.js';
import { random,roll,clamp } from './probability.js';
import { applyStoryDraft } from './story.js';

// The roll belongs to this particular conference. It cannot be redrawn by
// refreshing the page, inspecting an invitation or changing languages.
const toss=(s,salt)=>random({rng:(s.seed^Math.imul(s.month+11,0x297a2d39)^salt)>>>0});
const stars={
  ml:['Leonie Moss','Vic Rook','Hana Bell','Nolan Venn'],
  theory:['Sasha Lind','Minh Park','Nella Field'],
  nlp:['Vera Slate','Ana Quill','Yuri Mercer'],
  systems:['Jules Page','Kenji Lowe','Alva Pratt'],
  robotics:['June Sato','Imani Cruz','Miro Frost'],
  hci:['Eden West','Lei Gold','Sofia Webb'],
};
const accepted=p=>p.status==='Accepted' && venueById[p.venueId]?.tier===1;
// The audience knows the lab in which you trained. Switching groups later
// neither confers that introduction retroactively nor takes it away.
function firstLab(s) {
  const start=s.story?.joined;
  if(!start) return {program:s.program,advisor:s.advisor};
  return {program:schools.find(x=>x.id===start.schoolId)||s.program,
    advisor:s.advisors?.find(x=>x.id===start.advisorId)||s.advisor};
}
export function starIntroduction(s) {
  const p=s.projects.find(x=>x.id===s.trip?.projectId);
  const {program,advisor}=firstLab(s);
  if(!p || !accepted(p) || !(program?.prestige>=90 && advisor?.prestige>=85 && advisor?.connections>=85)) return false;
  const reports=p.submissionHistory?.at(-1)?.reviewers;
  const scores=reports?.length?reports:p.reviewers;
  const mean=scores?.length?scores.reduce((a,x)=>a+x.score,0)/scores.length:0;
  if(!(mean>=7) || s.counts.accepted<3 || manuscripts(s).filter(accepted).length<2) return false;
  return toss(s,0x5c4e1b09)<.12;
}
function sighting(s) {
  if(s.journey.pages.some(p=>p.kind==='sighting') || toss(s,0x19cd4b21)>=.055) return;
  const roster=stars[s.player.profile.topic]||stars.ml;
  const name=roster[Math.floor(toss(s,0x71ee50cd)*roster.length)];
  if(s.contacts?.some(c=>c.name===name) || name===s.advisor.name) return;
  return decision('sighting',['photo','ask','poster'],{name},s.trip.cityId);
}

export const liveKinds=['sighting','podium','floor','mixer','byline','figure'];
const onTrip=(s,k)=>s.journey.pages.findLast(p=>p.kind===k && p.month===s.month &&
  (k==='trip'?p.ref===s.trip.projectId:p.key===s.trip.cityId));
const day=id=>({type:'TRIP_DAY',id});
const restOfTrip={action:{type:'STORY',id:'conference',value:'learn'}};

export function fieldwork(s) {
  if(!agency(s) || s.trip?.phase!=='days') return;
  const t=s.trip;
  const started=onTrip(s,'trip');
  if(!started) {
    if(t.day!==0 || quickRead(s) && (!s.journey.highlights || s.journey.pages.some(p=>p.kind==='trip'))) return;
    // A repeat venue can reuse the itinerary chosen there. A first visit,
    // a hands-on player and the rare keynote encounter always get a say.
    const prior=s.journey.trips?.findLast(v=>v.venue===t.venueName);
    const plan=prior && s.journey.pages.findLast(p=>p.kind==='trip' && p.month<=prior.month && p.result===t.venueId);
    if(plan && ['learn','meet'].includes(plan.choice) && !s.journey.pages.at(-1)?.handsOn && !sighting(s))
      return {action:{type:'STORY',id:'conference',value:plan.choice}};
    const stop=decision('trip',['learn','meet','enter'],t);
    // Keep both one-tap itineraries, including the previous default. The
    // reader gives the walk-in route the large button on the ticket.
    for(const o of stop.options) if(o.id!=='enter') o.action={type:'STORY',id:'conference',value:o.id};
    return stop;
  }
  if(started.choice!=='enter') return;
  if(quickRead(s) && s.journey.pages.at(-1)!==started && !(s.journey.highlights && (started.mode&2))) return restOfTrip;
  const guest=sighting(s);
  if(guest) return guest;
  if(t.day===t.talkDay && !t.talkDone)
    return decision('podium',['demo','limits','pitch'],t,t.cityId);
  if(t.qa && !t.qaDone) {
    const q=questioners.find(a=>a.id===t.qa[t.qaIndex]);
    if(q) return decision('floor',Object.keys(q.options),q,t.cityId);
  }
  if(!onTrip(s,'mixer')) return decision('mixer',['question','dataset','tour','skip'],t,t.cityId);
  // A tour can end in an encounter with the PI. After the encounter the
  // room is still booked and all remaining days must be accounted for.
  if(t.day<t.talkDay && !t.talkDone) return {action:day('sessions')};
  return restOfTrip;
}

function star(s,p,{name}) {
  p.ref=name;
  p.result=s.trip.cityId;
  if(p.choice==='photo') {
    effects(s,{hope:6});
    narrate(s,p,'The picture is sharp. Both of you are looking at different phones.',
      '照片拍得很清楚。你看着自己的手机，大教授看着旁边那台。');
    return;
  }
  if(p.choice==='poster') {
    s.trip.connections+=2;
    effects(s,{skill:{networking:2}});
    narrate(s,p,'The student at the next poster has been guarding the bags. They know exactly which line of your code is slow.',
      '隔壁海报前看包的学生看过你的代码，还记得拖慢整个程序的是哪一行。');
    return;
  }
  if(starIntroduction(s)) {
    const who=meetContact(s,{kind:'prof',where:'conference',venue:s.trip.venueName,name,regard:61,keynote:true});
    if(who) {
      who.clout=98;
      who.talks=1;
      p.value=2;
      s.trip.connections++;
      const pi=firstLab(s).advisor.name;
      narrate(s,p,name+' recognizes '+pi+'’s name. Then the outlier in Figure 3. “Send me that plot. The one you left out.”',
        name+' 认出了 '+pi+' 的名字，又认出了图三那个异常值。“没放进论文的那张图，发我看看。”');
      return;
    }
  }
  if(toss(s,0x38d25709)<.32) {
    p.value=1;
    effects(s,{readiness:3});
    narrate(s,p,'“Try it without the normalization.” They step into the elevator. Your notebook stays open to that sentence all week.',
      '“试过用原始数据直接跑吗？”电梯门合上了。你把这句话抄在本子上，后面一周都在试。');
  } else {
    p.value=0;
    narrate(s,p,'“Send me an email.” The person behind you is told to send one too.',
      '“给我发封邮件吧。”你身后那位也领到了同样的任务。');
  }
}

function podium(s,p) {
  const skill=s.player.skills.communication;
  const chance=clamp(.19+skill/210+s.readiness/470+s.player.stats.energy/650,.18,.84);
  const hits=talkSlots.filter(()=>roll(s,chance)).length;
  const demo=p.choice==='demo',pitch=p.choice==='pitch';
  // A demo can go wrong; a short limitations slide is more predictable.
  const final=demo?clamp(hits+(roll(s,.7)?2:-2),0,6):pitch?Math.min(6,hits+2):Math.max(3,hits);
  const tally={hits:final,hype:pitch?3:0,misses:6-final};
  applyStoryDraft(s,{type:'TRIP_TALK',tally});
  p.result=s.trip.talk.grade;
  p.value=s.trip.talk.poise;
  const good=['great','good'].includes(p.result);
  narrate(s,p,...(good?
    ['Someone takes a photo of the plot. You almost turn around to look at it too.',
      '有人举起手机拍屏幕。你回头看了一眼，想知道自己哪页幻灯片这么值钱。']:
    ['The chair holds up the one-minute sign. You’re still on the slide with the outline.',
      '主席举起「还剩一分钟」。屏幕上还挂着目录。']));
}

function floor(s,p,q) {
  const t=s.trip;
  applyStoryDraft(s,{type:'TRIP_QA',id:p.choice});
  p.ref=q.id;
  p.result=p.choice===q.best?'landed':'missed';
  // Give the first question to the player. The remaining audience members
  // use the ordinary travel simulation, with the same risk as a short trip.
  while(t.qaIndex<t.qa.length) {
    const other=questioners.find(a=>a.id===t.qa[t.qaIndex]);
    const chance=.16+s.player.skills.communication/160+s.readiness/500;
    applyStoryDraft(s,{type:'TRIP_QA',id:roll(s,clamp(chance,.15,.85))?other.best:'timeout'});
  }
  p.value=t.qaResults.filter(r=>r.good).length;
}

function mixer(s,p) {
  const t=s.trip;
  if(p.choice==='skip') {
    narrate(s,p,'You hang the DO NOT DISTURB sign on both sides of the door.',
      '「请勿打扰」的牌子，门里门外各挂了一块。');
    return applyStoryDraft(s,day('sleep'));
  }
  if(p.choice==='tour') {
    const old=s.player.stats.money-(s.debt||0);
    const next=applyStoryDraft(s,day('explore'));
    p.value=old-(next.player.stats.money-(next.debt||0));
    p.result=String(t.seenAttractions.at(-1));
    return next;
  }
  const lab=p.choice==='dataset';
  const c=meetContact(s,{kind:lab?'postdoc':'prof',where:lab?'poster':'conference',
    venue:t.venueName,regard:lab?63:53});
  if(c) {
    p.ref=c.id;
    c.talks++;
    const name=lab?firstName(c.name):contactLabel(c);
    narrate(s,p,lab?name+' turns over the poster map. You sketch the one line missing from their script. They take the map home.':
      name+' writes a private email address on the program. “My university is changing the other one. Again.”',
      lab?name+' 把会场地图翻过来。你在背面补上了程序缺的那行代码。散会后，这张地图被叠好塞进了电脑包。':
        name+' 在手册上写了私人邮箱。“学校那个又要换了。”');
  } else {
    narrate(s,p,'You trade a good question and forget to trade names.','你们聊出了个好问题，散场才想起没交换名字。');
  }
  return applyStoryDraft(s,day(lab?'posters':'coffee'));
}

// A conference address is still a perishable thing. Only the player who
// actually sent the missing experiment can turn it into a working relationship.
export function followUp(s) {
  if(!agency(s) || s.stage!=='plan' || s.leaveWeeks || s.pendingRelocation || s.crunch) return;
  const pages=s.journey.pages;
  const meeting=pages.find(p=>p.kind==='sighting' && p.value===2);
  if(meeting && s.month>meeting.month && !pages.some(p=>p.kind==='figure')) {
    const person=s.contacts?.find(c=>c.name===meeting.ref && c.met===meeting.month && c.status==='active');
    if(person) return decision('figure',s.player.stats.energy>=9?['plot','pdf','later']:['pdf','later'],
      {person,city:meeting.key},person.id);
  }
  return bylineScene(s);
}

function figure(s,p) {
  const who=s.contacts.find(c=>c.id===p.key);
  p.ref=who.id;
  if(p.choice==='later') {
    effects(s,{energy:3});
    who.regard=clamp(who.regard-9);
    narrate(s,p,'The draft starts “Sorry for the delay.” Every week it gets a little more accurate.',
      '草稿第一句是「抱歉这么晚才回」。每过一周，这句话就更准确一点。');
    return;
  }
  who.lastContact=s.month;
  who.talks++;
  if(p.choice==='plot') {
    effects(s,{energy:-9,readiness:5,academicCapital:3});
    who.regard=clamp(who.regard+13);
    who.done++;
    narrate(s,p,who.name+' sends back a plot of their own. Same outlier. “We thought it was the cable.”',
      who.name+' 回了一张他们组的图。异常值在同一个位置。“我们一直以为是那根数据线坏了。”');
  } else {
    who.regard=clamp(who.regard+1);
    narrate(s,p,'“Thanks!” comes back in four seconds. The attachment takes twelve to download.',
      '四秒后，回信到了。“谢谢！”你试着下了一遍附件，花了十二秒。');
  }
}

// A small but real technical contribution. No lead-paper credit. Merely
// passing someone in a corridor never puts the player's name on a paper.
export function bylineScene(s) {
  if(!agency(s) || s.stage!=='plan' || s.thesis || s.leaveWeeks || s.pendingRelocation || s.crunch ||
     s.journey.pages.some(p=>p.kind==='byline')) return;
  const help=s.journey.pages.findLast(p=>p.kind==='mixer' && p.choice==='dataset' && p.ref &&
    s.month-p.month>=2 && s.month-p.month<=10);
  if(!help) return;
  const person=s.contacts?.find(c=>c.id===help.ref && c.status==='active');
  if(!person) return;
  return decision('byline',['yes','thanks'],{person,city:help.key},help.ref);
}
function credit(s,p) {
  const c=s.contacts.find(c=>c.id===p.key);
  p.ref=c.id;
  c.lastContact=s.month;
  c.regard=clamp(c.regard+8);
  c.talks++;
  if(p.choice==='yes') {
    effects(s,{energy:-4,academicCapital:4});
    c.done++;
    s.counts.collabPapers=(s.counts.collabPapers||0)+1;
    // The collaborators cite the method presented at that conference.
    const projectId=s.journey.pages.findLast(x=>x.kind==='trip' && x.choice==='enter' && x.month===c.met)?.ref;
    if(projectId) s.pendingCites=[...(s.pendingCites||[]),{projectId,n:3,from:'collaboration',due:s.month+3}];
    p.result='published';
    narrate(s,p,'You check the proof. Six authors. Your contribution still fits on the back of the conference map.',
      '你核完校样，数了数，六位作者。你负责的那一行代码，现在还写在会场地图背面。');
  } else {
    p.result='acknowledged';
    effects(s,{hope:2});
    narrate(s,p,'There you are, between the cluster and the grant number.','你的名字出现在致谢里。排在计算集群之后，基金编号之前。');
  }
}

export function playFieldwork(s,p,scene) {
  if(p.kind==='trip') {
    p.ref=s.trip.projectId;
    p.result=s.trip.venueId;
    p.value=s.trip.yours;
    narrate(s,p,'Your badge is printed in two seconds. Finding the poster tube takes twenty minutes.',
      '打胸牌用了两秒。找回海报筒用了二十分钟。');
    return applyStoryDraft(s,day('posters'));
  }
  if(p.kind==='sighting') star(s,p,scene.info);
  else if(p.kind==='podium') podium(s,p);
  else if(p.kind==='floor') floor(s,p,scene.info);
  else if(p.kind==='mixer') return mixer(s,p);
  else if(p.kind==='byline') credit(s,p);
  else if(p.kind==='figure') figure(s,p);
  return s;
}
