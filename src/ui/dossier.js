import { stateButton } from './state-signals.js';
import { companyName } from '../i18n/companies.js';
import { lastYearNotes } from './last-year-scenes.js';
import { temperBadge } from './temperament.js';
import { openQuestion, negotiating } from '../data/defense-talk.js';
import { contactsBook } from './circle.js';
import { souvenirs } from './field-scenes.js';
import { distinctionShelf } from './distinctions.js';
import { shortLabel } from '../data/calendar.js';
import { lastMonth, longRun, NOTICE_MONTH } from '../data/horizon.js';
import { personalFile } from '../data/nightline.js';
import { deskObjects } from '../data/desk-objects.js';
import { requirement,past,totalCites,transcript } from '../data/degree.js';
import { careerPath,placementGoals,roles,destinations,boardSearch } from '../data/placements.js';
import { sealedPaper } from '../data/story.js';
import { lastSpan } from '../data/journey.js';
import { calendarMemory } from './deadline-scenes.js';
import { familyMeans } from '../engine/elsewhere.js';
import { monthlyStatement } from './monthly-statement.js';
import { householdReceipt } from './support-scenes.js';
import { windowButton } from './town-view.js';
import { currentHousehold,hasPartner } from '../engine/state.js';
import { cold } from '../engine/callbacks.js';
import { companion } from '../data/pets.js';
import { blockBudget } from '../data/transport.js';
import { prof,examName,tr,local } from './reader-text.js';
import { esc,money } from './helpers.js';
import { applicantTrack, goalTrack, researchRecord, statLink } from './reader-progress.js';
import { meetingNotes } from './defense-talk.js';
import { currentObjective, defenseRecord } from './defense.js';
import { objectiveRun } from '../data/objectives.js';
import { marks } from './passage.js';
import { quickValues,workStep } from '../engine/quick-actions.js';

const labels=()=>({
  hope:tr('Hope','希望'),health:tr('Health','健康'),advisor:tr('Advisor','导师'),
  visibility:tr('Reach','曝光'),money:tr('Balance','结余'),
});
const roleGoals=()=>({
  portfolio:tr('Portfolio','个人作品集'),letters:tr('References including your PI','推荐信，含导师'),
  colleague:tr('Outside support','组外同行支持'),profile:tr('Research visibility','学术曝光'),
  support:tr('Advisor support or a strong letter','导师支持或强推'),
  classes:tr('Teaching terms or portfolio','助教经历或教学作品集'),cv:tr('Résumé','一页简历'),coding:tr('Coding practice','编程面试准备'),
  alumni:tr('Industry contact or internship','业界联系或实习'),career:tr('Job readiness','求职准备'),
});
const clock=(s,g)=>shortLabel(g.date,s);
const metric=g=>({
  course:tr('Coursework','课程'),papers:tr('First-author papers','主导论文'),edits:tr('Revisions','修改'),
})[g.metric];
function expectation(g) {
  if(g.desired==='submitted') return tr('a submission','投出一篇');
  if(g.desired==='draft') return tr('a draft','交一版初稿');
  return tr(`${g.desired} accepted`,`录用 ${g.desired} 篇`);
}
function deadline(s,g) {
  if(g.kind==='defense' && s.milestones.defenseMonth==null)
    return tr('Defense pending','答辩待定');
  return clock(s,g)+' · '+examName(g.kind);
}

function number(v) {
  if (Math.abs(v)<10000) return money(v);
  return (v<0?'−':'')+'$'+(Math.abs(v)/1000).toFixed(1)+'k';
}
const glyphs={
  hope:'M5 0h2v3h2v1h3v2h-2v1H8v2h1v3H7v-1H5v1H3V9h1V7H2V6H0V4h3V3h2z',
  health:'M1 2h1V1h3v2h2V1h3v1h1v1h1v4h-2v2H8v2H7v1H5v-1H4V9H2V7H0V3h1z',
  advisor:'M0 1h12v5h-1v1H8V6H4v1H1V6H0V4h1v1h2V4H1v5h2v1h6V9h2V4H9v1h2v4h1v1h-2v1H8v1H4v-1H2v-1H0z',
  visibility:'M0 4h2V2h2V1h4v1h2v2h2v4h-2v2H8v1H4v-1H2V8H0zm2 1v2h2v2h4V7h2V5H8V3H4v2zm3-1h2v1h1v2H7v1H5V7H4V5h1z',
  money:'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zm2 2v1H3v3h4v1H3v2h2v1h2V9h2V5H5V4h4V3H7V2z',
  energy:'M6 0h5L7 5h4L3 12l2-5H1z',
  stress:'M3 0h2v3H3zM7 0h2v3H7zM1 4h10v2H1zM2 7h8v2H8v2H4V9H2z',
  gpa:'M1 0h8v2h2v10H1zM3 2v2h4V2zm0 4v1h6V6zm0 3v1h6V9z',
  career:'M4 0h4v2h4v9H0V2h4zm1 1v1h2V1zM1 4v2h4V5h2v1h4V4z',
  research:'M2 0h6l3 3v9H2zm1 4v1h7V4zm0 2v1h5V6zm0 2v1h6V8z',
  experiment:'M4 0h4v1H7v3l4 5v3H1V9l4-5V1H4zm2 5L4 8h4z',
  prep:'M0 1h5v1h2V1h5v9H8v1H4v-1H0zm2 2v5h3V3zm5 0v5h3V3z',
};
export const statName=id=>labels()[id]||({
  energy:tr('Energy','精力'),stress:tr('Stress','压力'),gpa:'GPA',
  research:tr('Draft','写稿'),prep:tr('Exam prep','备考'),
  experiment:tr('Experiment','实验'),career:tr('Job prep','求职准备'),
})[id];
export const statValue=(id,n)=>n==null?'—':id==='money'?money(n):id==='gpa'?n.toFixed(2):n+(id==='research'?'%':'');
export const statIcon=id=>`<svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${glyphs[id]}"/></svg>`;
const field=(key,value)=>`<div class="j-field"><span>${esc(key)}</span><b>${esc(value)}</b></div>`;
const check=(met,label,value='',stat)=>`<li class="${met?'j-met':''}"><span>${met?'✓':'○'}</span>${esc(label)} ${statLink(value,stat,'placement')}</li>`;
const status=v=>v<30?'j-low':'';
function strip(s,full=false,guide=false) {
  const values=marks(s);
  if(!values) return '';
  const before=lastSpan(s)?.before;
  return Object.entries(labels()).map(([k,name])=>{
    const v=values[k];
    const change=!before||sealedPaper(s)?0:v-before[k];
    const delta=change?(change>0?'+':'')+(k==='money'?money(change):change):'';
    const value=k!=='money'?v:full?money(v):number(v);
    if(full) {
      const current=`${value}${change?'   ('+delta+')':''}`;
      if(s.phase!=='playing'||s.milestones.graduated) return field(name,current);
      return `<button type="button" class="j-field j-stat-row" data-action="journey-stat" data-id="${k}" data-stat="${k}"
        aria-expanded="false"><span>${statIcon(k)}${name}</span><b>${esc(current)}</b></button>`;
    }
    const warn=k==='visibility'?'':k==='money'?v<0?'j-low':'':status(v);
    const mark=change?`<i aria-hidden="true" class="${change>0?'up':'down'}"></i>`:'';
    const label=name+' '+value+(change?' ('+delta+')':'');
    const tip=label+tr(' · See a quick action',' · 查看能立刻做的事');
    const cue=guide && k==='advisor'?`<small class="j-stat-guide" aria-hidden="true">${tr('Tap a stat · 1 move/month','点数值选行动 · 每月限一次')}</small>`:'';
    return `<button type="button" class="j-stat ${warn}" data-stat="${k}" data-action="journey-stat" data-id="${k}" title="${esc(tip)}" aria-label="${esc(tip)}" aria-expanded="false"><span>${statIcon(k)}${name}</span><b>${value}${mark}</b>${cue}</button>`;
  }).join('');
}
export function instruments(s,scene) {
  if(scene && !s.program) return applicantTrack(s,scene);
  if(!s.program || s.phase!=='playing' || s.milestones.graduated) return '';
  return `<div class="j-hud">
    <span class="j-stats">${strip(s,false,scene?.kind==='course' && !s.journey.boosts?.length)}</span>
    ${goalTrack(s,scene)}
    ${scene?.kind==='campus'?'':stateButton(s,scene,statName)}
  </div>`;
}

function objectiveFile(s) {
  const g=currentObjective(s);
  if(!g) return '';
  const row=(name,value,tone='',stat)=>{
    const mark=tone==='j-met'?'✓':tone==='j-low'?'!':tone==='j-credit'||tone==='j-chapter'?'＋':'○';
    return `<li class="${tone}"><span aria-hidden="true">${mark}</span>${esc(name)}${statLink(value,stat,'objective')}</li>`;
  };
  const yes=ok=>ok?'j-met':'';
  const tally=Math.min(g.need,g.have)+'/'+g.need;
  const date=g.date!=null?' · '+clock(s,g):'';
  let title=examName(g.kind)+date;
  let evidence,why='';
  if(g.kind==='prelim') {
    evidence=row(tr('One submission','投出一篇'),g.caption,yes(g.submitted),g.submitted?null:workStep(s))+
      row(tr('GPA ≥ 3.5','GPA 至少 3.5'),g.gpa.toFixed(2),g.gpa>=3.5?'j-met':'j-low','gpa');
    why=g.gpa<3.5?tr('A paper acceptance won’t override the GPA cutoff. Keep your GPA at 3.5 or higher.',
      '课程先别落下。GPA 低于 3.5，有录用信也进不了考场。'):
      g.submitted?tr('You qualify for the exam. Your PI’s vote still matters.',
        '有资格进考场了。导师肯不肯替你说话，还得看当天。'):
        tr('Submit a paper. You can take the prelim while it’s under review.',
          '先投出去。预考不用等审稿人回信。');
  } else if(g.kind==='proposal') {
    if(g.condition) title=tr('Conditional pass','预考有条件通过')+date;
    evidence=row(tr('First-author acceptances','一作录用'),tally,yes(g.eligible),g.eligible?null:workStep(s))+
      row(tr('Qual date','资格考排期'),g.booked?tr('Booked','已预约'):g.eligible?
        tr('Ask my advisor','找导师约考'):tr('Not yet open','尚未开放'),yes(g.booked));
    why=tr('Only first-author papers accepted during this PhD count. Your other publications stay on your CV.',
      '只算入学后录用的一作。合写的也能放进简历，约考时不算。');
  } else if(g.kind==='defense') {
    const ready=s.projects.some(p=>p.kind==='thesis' && p.status==='Ready');
    title=tr('Defense','答辩')+date;
    evidence=row(tr('New work after the qual','开题后新作'),tally,yes(g.have>=g.need),g.have<g.need?workStep(s):null)+
      row(g.minAccepted!=null?tr(`Accepted ≥ ${g.minAccepted}`,`录用至少 ${g.minAccepted} 篇`):tr('Accepted','已录用'),
        g.accepted,yes(g.bound || g.appendixDue?g.accepted>0:g.agreed && g.accepted>=g.minAccepted))+
      row(tr('Under review','在审'),g.agreed?tr(`${g.review} · ${g.credited} count`,`${g.review} 篇 · 计入 ${g.credited} 篇`):
        tr(`${g.review} · Still negotiating`,`${g.review} 篇 · 待商量`),g.credited?'j-credit':'')+
      (g.appendixDue?row(tr('Appendix','附录'),tr('In progress','待补写'),''):'')+
      (g.chapters?row(tr('Thesis chapters','附录抵扣'),tr(`${g.chapters} counted`,`计入 ${g.chapters} 章`),'j-chapter'):'')+
      row(tr('Dissertation','毕业论文'),ready?tr('Approved','已获批'):tr('Needs approval','待获批'),yes(ready),
        s.activeProjectId==='thesis'?workStep(s):null);
    why=(g.extra?tr('You proposed three new studies. The committee added one more during Q&A. ','开题时提了三项，答问时委员又加了一项。'):
      tr('You proposed three new studies. ','开题报告里写了三项新工作。'))+
      tr(`The ${g.baseline} papers you had at the qual stay on your CV. This count starts at zero.`,
        `当时已录用的 ${g.baseline} 篇留在履历里。新进度从零算起。`);
  } else evidence=row(tr('Revisions','修改进度'),tally,yes(g.have>=g.need));
  const limit=longRun(s) && s.month>NOTICE_MONTH && shortLabel(lastMonth(s),s);
  return `<section class="j-objectives" data-objective="${g.kind}">
    <h3>${esc(title)}</h3>
    ${limit?`<p>${tr(`Enrolled through ${limit} · funding is separate`,`学籍到 ${limit} · 经费另算`)}</p>`:''}
    <ul class="j-evidence">${evidence}</ul>
    <blockquote><b>${esc(prof(s.advisor))}</b>${esc(g.note)}</blockquote>
    ${why?`<p>${esc(why)}</p>`:''}
  </section>`;
}

function previousGoals(s) {
  const g=requirement(s);
  const negotiated=g.kind==='defense' && negotiating(s);
  const pending=negotiated && openQuestion(s);
  const goal=pending?check(false,tr('First-author papers','主导论文'),g.have+' / ?'):check(g.have>=g.need,(negotiated?tr('Agreement · ','谈定条件 · '):g.lab>g.school?tr('Lab · ','课题组 · '):tr('Department · ','学院 · '))+metric(g),g.have+'/'+g.need);
  const contract=defenseRecord(s);
  const marks=transcript(s);
  const record=g.kind!=='prelim'?'':check(marks.gpa>=3,tr('Course GPA','在读 GPA'),marks.gpa.toFixed(2)+' / 3.00')+
    check(marks.example,tr('Work sample','代表作或实验报告'))+
    (marks.assigned?check(!marks.teaching,tr('TA grades submitted','助教成绩已提交')):'');
  const advisor=negotiated || g.advisorMet==null?'':check(g.advisorMet,prof(s.advisor)+' · '+expectation(g));
  const late=g.kind==='defense' && s.milestones.defenseMonth==null;
  const ready=late && s.projects.some(p=>p.kind==='thesis' && p.status==='Ready');
  const note=pending?tr('Ask your PI how many papers you’ll need to defend.','和导师商量答辩篇数。'):ready && g.have<g.need?tr('Dissertation approved. The lead paper requirement is still open. Funding ends ',
    '毕业论文已获批。主导论文还没凑够。经费截止于 ')+clock(s,g):
    ready?tr('Dissertation approved. A defense date still needs to be booked. Funding ends ',
      '毕业论文已获批，答辩日期待定。经费截止于 ')+clock(s,g):
    late?tr('The committee needs an approved dissertation. Funding ends ','毕业论文先要获批。经费截止于 ')+clock(s,g):
    g.kind==='deposit'?tr('Upload the final copy after revisions.','修改完成后提交最终版。'):
    tr('The department checks eligibility. Your PI’s support can sway a vote or help you get an extension.',
      '学院先查你能不能参加答辩。到投票和申请延期时，导师的态度很重要。');
  return `<h3>${esc(deadline(s,g))}</h3><ul>${goal}${advisor}${record}</ul><p>${esc(note)}</p>
    ${contract?`<h3>${tr('Before the defense','答辩门槛')}</h3><p>${esc(contract)}</p>
      <p>${tr('Your CV keeps everything. Only first-author papers from this PhD count here.',
      '合写论文和入学前的成果都记进简历。答辩只算读博期间你主导的论文。')}</p>`:''}`;
}

function extraActions(s) {
  const values=quickValues(s);
  const chips=['energy','stress','gpa','prep','experiment','research','career'].filter(key=>values[key]!=null || key==='research');
  const spent=s.journey.boosts?.at(-1)?.month===s.month;
  const label=spent?tr('Extra action used · Next one available next month','本月已行动 · 下月再来'):
    tr('Tap a number · One extra action per month','点数值选行动 · 每月共一次');
  return `<p class="j-stat-caption">${label}</p><div class="j-file-actions" role="group" aria-label="${label}">
    ${chips.map(key=>`<button type="button" class="j-stat-chip" data-stat="${key}" data-id="${key}" data-action="journey-stat"
      aria-expanded="false"><span>${statIcon(key)}${statName(key)}</span><b>${statValue(key,values[key])}</b></button>`).join('')}
  </div>`;
}

function targets(s) {
  if (s.milestones.graduated || s.phase!=='playing') return '';
  const list=placementGoals(s);
  const path=careerPath(s);
  const label=local(roles[s.jobs.track]) || (path==='academic'?tr('Academic path','学术方向'):tr('Industry path','业界方向'));
  const dest=local(destinations[past(s,'region')?.choice]);
  const offer=s.jobs?.regional;
  const f=s.jobs.faculty;
  const queue=f && !offer?local({
    sent:['Checking references','正在核对推荐信'],zoom:['Video interview','视频初面'],waiting:['Waiting for the shortlist','等待到校名单'],
    campus:['Campus visit','到校面试'],voting:['Awaiting the vote','等待投票'],closed:['Search closed','本轮招聘结束'],
  }[f.stage]):'';
  const filed=boardSearch(s)?s.jobs.apps.filter(a=>a.track==='tenure_track').length:0;
  const search=filed?tr(`Applications sent through the job board · ${filed}`,`已在招聘系统投递 ${filed} 份申请`):
    queue ? companyName(f.org)+' · '+queue:!f && s.jobs.track==='tenure_track'?
    tr('This checklist gets your application ready. The department decides who gets an interview.','材料齐了才能参选初面，还得跟其他申请人比排名。'):'';
  const signed=offer?.stage==='offer' ? local(roles[offer.kind])+' · '+local(destinations[offer.region])+' · '+
    tr('Start by ','最晚入职 ')+shortLabel(offer.startBy,s):'';
  // A strong letter or a teaching portfolio can fulfill the goal on its
  // own. A checked 0/2 or 44/66 makes the alternative look like a bug.
  const progress=item=>{
    if(item.id==='letters' && !item.met && item.have>=item.need)
      return tr('Supervisor’s letter missing','缺导师推荐信');
    return item.need>1 && item.met===(item.have>=item.need)?item.have+'/'+item.need:'';
  };
  return `${objectiveRun(s)?objectiveFile(s):previousGoals(s)}
    ${extraActions(s)}
    ${meetingNotes(s)}
    ${lastYearNotes(s)}
    ${researchRecord(s)}
    ${signed?`<h3>${tr('Offer on file','收到的录用')}</h3><p>${esc(signed)}</p>`:''}
    ${list.length?`<h3>${esc([label,dest].filter(Boolean).join(' · '))}</h3>${search?`<p>${esc(search)}</p>`:''}<ul>${list.map(g=>check(g.met,roleGoals()[g.id],progress(g),({career:'career',profile:'visibility',support:'advisor'})[g.id])).join('')}</ul>`:''}`;
}

function advisorMemory(s,p) {
  if(p.kind==='key') return p.choice==='open'?tr('You let them in at 11:47 p.m.','夜里 11:47 你替导师开了门'):
    tr('Texted after hours about a missing key','深夜来消息说忘带了钥匙');
  if(p.kind==='nextPaper') return tr('Two days from congratulations to “What’s next?”','道贺两天后就问下一篇');
  if(p.kind==='sickDay') {
    if(p.choice==='send') return tr('Praised last week’s slide','夸了你上周的幻灯片');
    if(p.choice==='join') return tr('You presented with a fever','你发着烧做完了汇报');
    if(cold(s)) return tr('Kept you on the agenda','请假那周还排了组会汇报');
    return tr('Covered the meeting for you','生病那周替你顶了组会');
  }
  if(p.choice==='work') return tr('A thumbs-up for the 2:10 a.m. slides','凌晨 2:10 发的幻灯片只收到了一个赞');
  if(p.choice==='quiet') return tr('Didn’t get your sick note','没收到你的病假条');
  return p.result==='ask'?tr('Told you to rest','说让你好好休息'):
    tr('Took you off the agenda','把你的汇报从议程上撤了');
}

function personal(s) {
  const x={...s.player.profile,household:currentHousehold(s)};
  const pet=companion(s);
  const ride=blockBudget(s);
  const rows=[];
  const add=(q,key)=>{ if(personalFile[key][x[key]]) rows.push(field(q,local(personalFile[key][x[key]]))); };
  if(past(s,'course') || s.month>10) add(tr('Family','成长背景'),'firstGen');
  if(past(s,'term') || past(s,'illness') || past(s,'together')) {
    const shared=s.flags.roommate || s.lifeCooldowns?.roommate;
    if(x.household==='alone' && shared) rows.push(field(tr('At home','家里'),tr('A shared apartment','跟室友合租')));
    else if(x.household==='kids' && !hasPartner(s)) rows.push(field(tr('At home','家里'),tr('A small child','年幼的孩子')));
    else add(tr('At home','家里'),'household');
  }
  if(s.counts.rejected || past(s,'illness') || past(s,'petition')) add(tr('What I fear','最怕什么'),'fear');
  if(s.debt || past(s,'gap') || past(s,'crisis') || s.month>=42) add(tr('My limit','我的底线'),'dealbreaker');
  if(past(s,'payday') || past(s,'holiday') || past(s,'gap') || past(s,'otherLife')) rows.push(field(tr('Family finances','家境'),{
    business:tr('Family business','家里有自己的企业'),ordinary:tr('Getting by','普通家庭'),tight:tr('Not much to spare','家里也不宽裕'),
  }[familyMeans(s)]));
  const memory=calendarMemory(s);
  if(memory) rows.push(field(tr('Family calendar','家里的日历'),memory));
  if(pet) rows.push(field(local(pet.name),tr(`$${pet.monthly}/mo · ${s.flags.dog?'Daily walk':'Cat supplies'}`,`每月 $${pet.monthly} · ${s.flags.dog?'每天六点遛狗':'猫粮和猫砂'}`)));
  if(ride.mode) {
    const type={bus:tr('Bus pass','公交卡'),rent:tr('Shared rental','合租车'),buy:tr('Used car','二手车')};
    rows.push(field(tr('Commute','通勤'),type[ride.mode]+(ride.monthly?' · '+money(ride.monthly)+tr('/mo',' / 月'):'')));
  }
  const recent=s.journey.pages.findLast(p=>['illness','sickDay','nextPaper','key'].includes(p.kind) && p.ref===s.advisor?.id);
  if(recent) rows.push(field(prof(s.advisor),advisorMemory(s,recent)));
  return rows.join('')||`<p>${tr('Spend more time together to learn what they’re like.','多相处几次，就知道对方什么脾气了。')}</p>`;
}

const itemText=s=>({
  map:tr('The campus map. Three circles around Room 214.','校园地图。214 室被圈了三次。'),
  frog:tr('A tiny frog in a graduation cap. It’s your turn.','一只戴博士帽的小青蛙。群里已经有十七个人回了「接」。'),
  note:tr('A lunch note tucked into the keyboard','塞在键盘下的午餐便条'),
  film:tr('The ticket from the Saturday you kept','那个没加班的周六留下的电影票'),
  train:tr('A ticket creased in four places','折了四次的车票'),
  grant:tr('Open Door Fellowship · portable funding','独立奖学金证书 · 转学仍有效'),
  poster:tr('My first conference poster','第一张会议海报')+' · '+(s.journey.trips?.[0]?.venue||''),
  mug:tr('A conference mug that survived the flight','飞了一圈还没碎的会议杯'),
  badge:tr('My internship badge','实习工牌')+' · '+companyName(s.lastInternship?.company || s.internship?.company || ''),
  photo:tr('A photo of people I can still call','一张合照，有些人现在还能打电话'),
  key:tr('A spare key and a late-night favor','备用钥匙和半夜的人情'),
  diploma:tr('A diploma in a cheap frame','装在廉价相框里的博士证书'),
  tote:tr('The mini tote from Trader Jokes. Lunch on weekdays. Six chargers at conferences.',
    'Trader Jokes 迷你帆布袋。平时装饭，开会装六个充电器。'),
  pin:tr('A pin with a small red dot, just off center','一枚红点徽章，点偏在右上角'),
  print:tr('A bound copy of my first paper. The other one went home.','第一篇论文印了两本，留在这儿的是其中一本'),
});
export function drawer(s) {
  if(!s?.program) return '';
  const items=deskObjects(s),labels=itemText(s);
  const things=Object.entries(items).filter(([,seen])=>seen).map(([id])=>`<p data-keepsake="${id}">${esc(labels[id])}</p>`).join('');
  return things?`<section class="j-things"><h3>${tr('On my desk','桌上留下的东西')}</h3>${things}</section>`:'';
}
export function dossier(s) {
  if(!s.program) return '';
  if(sealedPaper(s)) return `<p>${tr('Open the letter to update this record.','拆信后就能看见更新后的记录。')}</p>`;
  const visit=s.program.visiting;
  const notice=s.advisorTenure?.status==='notice'?s.advisorTenure:null;
  return `<section class="j-file">
    <p>${esc(s.program.name)} · ${esc(prof(s.advisor))}</p>
    ${visit?field(tr('Visiting student','访问生'),visit.host+tr(' · Return to my university to defend',' · 回原校答辩')):''}
    ${notice?field(tr('Advisor leaves by','导师聘期截止'),shortLabel(notice.departureMonth,s)):''}
    ${targets(s)}
    ${windowButton(s)}
    ${past(s,'committee')?`<div class="j-field j-roster"><span>${tr('Committee','学位委员会')}</span>
      ${s.committee.map(name=>`<b>${esc(name)}${name===s.flags.independentChair?tr(' · Chair',' · 答辩主席'):''}</b>`).join('')}</div>`:''}
    ${s.flags.independentChair && (!past(s,'committee') || !s.committee.includes(s.flags.independentChair))?
      field(tr('Chair','答辩主席'),s.flags.independentChair):''}
    <h3>${esc(s.player.name)}</h3>
    ${strip(s,true)}
    ${temperBadge(s,true)}
    ${s.debt?`<div class="j-field">${tr('Card debt','其中负债')}${statLink(money(s.debt),s.phase==='playing' && !s.milestones.graduated?'money':null,'debt')}</div>`:''}
    ${contactsBook(s)}${monthlyStatement(s)}${householdReceipt(s)}
    ${field(objectiveRun(s)?tr('CV totals · First author / coauthor / citations','履历累计 · 一作 / 合作 / 被引'):
      tr('First-author papers / coauthored papers / citations','主导论文 / 合作论文 / 被引'),[s.counts.accepted,s.counts.collabPapers||0,totalCites(s)].join(' / '))}
    <h3>${tr('What I’ve learned','慢慢发现的事')}</h3>
    ${personal(s)}
    ${drawer(s)}${souvenirs(s)}
    ${distinctionShelf(s)}
  </section>`;
}
