import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { answerAdvisor } from '../src/engine/callbacks.js';
import { playCareer } from '../src/engine/careers.js';
import { applyInternships } from '../src/engine/internship.js';
import { ensureJobs, jobsMonth, liveOffers } from '../src/engine/jobsearch.js';
import { playPromise } from '../src/engine/promises.js';
import { entryText, mailBody } from '../src/engine/state.js';
import { openTimeline, playTimelineMove } from '../src/engine/timeline.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { careerView } from '../src/ui/career-scenes.js';
import { dossier } from '../src/ui/dossier.js';
import { requirement } from '../src/data/degree.js';

function student(seed=1) {
  const s=candidate(seed);
  s.journey={pages:[]};
  ensureJobs(s);
  return s;
}

function answer(s,play,kind,choice) {
  const page={kind,choice,month:s.month};
  play(s,page);
  s.journey.pages.push(page);
  return page;
}

const offer=()=>({stage:'offer',employerId:'alder_state',deadlineMonth:40,track:'tenure_track',quiet:true});
const receipt=(s,p)=>entryText(s,s.history[p.note]);
const letter=s=>careerView(s,{kind:'letterHome'}).body;

test('putting an offer on the table reveals the search, even on a refusal or an immediate yes',()=>{
  for(const seed of [1,3,4]) {
    const s=student(seed);
    s.jobs.apps.push(offer());
    s.jobs.heat=100;
    if(seed===4) {
      Object.assign(s.advisor,{toxicity:1,ambition:1,caring:95});
      Object.assign(s.relationship,{trust:99,satisfaction:99});
    }
    const page=answer(s,playCareer,'clock','show');
    assert.equal(page.result,seed===3?'refused':'date');
    assert.equal(!!s.flags.usedOfferAsLeverage,seed!==4);
    assert.ok(s.jobs.secret.disclosed);
    assert.equal(s.jobs.secret.reaction,null);
    assert.equal(s.jobs.heat,0);
    assert.equal(s.jobs.apps[0].quiet,false);
    const rng=s.rng,drag=s.letterDrag;
    for(let i=0;i<8;i++) { s.month++; jobsMonth(s); }
    assert.equal(s.jobs.secret.discovered,false);
    assert.equal(s.letterDrag,drag);
    assert.equal(s.rng,rng);
  }
});

test('a private defense request stays private, while a classic offer move reveals it without erasing discovery',()=>{
  for(const choice of ['ask','wait']) {
    const s=student();
    s.jobs.apps.push(offer());
    answer(s,playCareer,'clock',choice);
    assert.equal(s.jobs.secret.disclosed,false);
    assert.equal(s.jobs.apps[0].quiet,true);
  }
  for(const known of [false,true]) {
    const s=student();
    s.jobs.apps.push(offer());
    if(known) Object.assign(s.jobs.secret,{discovered:true,reaction:'chill',tell:'calendar'});
    openTimeline(s);
    playTimelineMove(s,'offer');
    assert.equal(s.jobs.secret.discovered,known);
    assert.equal(s.jobs.secret.disclosed,!known);
    assert.equal(s.jobs.secret.reaction,known?'chill':null);
    assert.equal(s.jobs.apps[0].quiet,false);
  }
});

test('an internship offer does not manufacture a conversation with a successor',()=>{
  for(const choice of ['private','tell']) {
    const s=student(3);
    const search=answer(s,playCareer,'internSearch',choice);
    const [intern]=applyInternships(s);
    newAdvisor(s);
    assert.notEqual(s.advisor.id,search.ref);
    const trust=s.relationship.trust;
    const page=answer(s,playCareer,'internOffer',intern.id);
    assert.equal(s.relationship.trust,trust);
    assert.match(receipt(s,page),/When would you leave/);
    assert.match(s.history[page.note].i18n.pair[1],/什么时候走/);
  }
});

test('an earlier exchange about minutes only persuades the same supervisor',()=>{
  for(const changed of [false,true]) {
    const s=student();
    answer(s,answerAdvisor,'againPlease','minutes');
    if(changed) newAdvisor(s);
    Object.assign(s.advisor,{management:80,ambition:80,toxicity:80});
    Object.assign(s.relationship,{trust:35,satisfaction:35});
    const record=answer(s,playPromise,'minutes','mail');
    assert.equal(record.result,changed?'seen':'confirmed');
  }
});

test('a delayed defense only gets an HR follow-up when an actual employer is waiting',()=>{
  for(const stage of ['none','withdrawn','expired','rejected','offer','ordinary']) {
    const s=student();
    if(stage==='ordinary') s.jobs.apps.push(offer());
    else if(stage!=='none') s.jobs.regional={stage};
    else s.jobs.noSearch=true;
    const p=answer(s,playPromise,'signature','agree');
    const [en,zh]=s.history[p.note].i18n.pair;
    const waiting=stage==='offer' || stage==='ordinary';
    assert.match(en,waiting?/HR asks/:/student ID/);
    assert.match(zh,waiting?/人事/:/学生证/);
  }
});

test('the graduate letter and its reply remember who covered the talk and who said “I miss you”',async()=>{
  await loadLanguage('zh');
  try {
    for(const mode of ['covered','fever','key','changed']) {
      const s=student();
      s.advisor.caring=mode==='fever'?20:80;
      answer(s,answerAdvisor,'sickDay','rest');
      if(mode==='key' || mode==='changed') answer(s,answerAdvisor,'key','open');
      if(mode==='changed') newAdvisor(s);
      const p=answer(s,playCareer,'letterHome','thank');
      setAppLanguage('en');
      assert.equal(letter(s).includes('I gave your talk'),mode==='covered');
      assert.equal(letter(s).includes('I should have covered'),mode==='fever');
      assert.equal(letter(s).includes('I miss you.'),mode==='key');
      assert.match(receipt(s,p),mode==='key'?/I miss you too\./:/I miss you\./);
      setAppLanguage('zh');
      assert.equal(letter(s).includes('替你讲组会'),mode==='covered');
      assert.equal(letter(s).includes('那天该我来讲'),mode==='fever');
      assert.match(receipt(s,p),mode==='key'?/我也挺想您/:/我挺想您/);
    }
  } finally { setAppLanguage('en'); }
});

test('ordinary offer mail requests an estimate and keeps signing open past the negotiation window',async()=>{
  await loadLanguage('zh');
  const s=student(3);
  s.jobs.apps.push({...offer(),stage:'onsite',nextAt:0,odds:{offer:1},history:[],quiet:false});
  s.rng=1;
  jobsMonth(s);
  const mail=s.inbox[0];
  assert.equal(liveOffers(s).length,1);
  s.month=s.jobs.apps[0].deadlineMonth+1;
  jobsMonth(s);
  assert.equal(liveOffers(s).length,0);
  assert.equal(s.jobs.apps[0].stage,'offer');
  try {
    assert.match(mailBody(s,mail),/wait until graduation/);
    setAppLanguage('zh');
    assert.match(mailBody(s,mail),/正式签约可以等到你毕业/);
  } finally { setAppLanguage('en'); }
});

test('the dossier follows the actual sick-day decision and forgets a former PI’s reply',async()=>{
  await loadLanguage('zh');
  const cases=[
    ['rest',85,/Covered the meeting/,/替你顶了组会/],
    ['rest',25,/Kept you on the agenda/,/还排了组会汇报/],
    ['send',85,/last week’s slide/,/上周的幻灯片/],
    ['join',25,/presented with a fever/,/发着烧做完了汇报/],
  ];
  try {
    for(const [id,caring,en,zh] of cases) {
      const s=student();
      s.story={choices:[]};
      s.advisor.caring=caring;
      answer(s,answerAdvisor,'illness','quiet');
      answer(s,answerAdvisor,'sickDay',id);
      setAppLanguage('en');
      assert.match(dossier(s),en);
      setAppLanguage('zh');
      assert.match(dossier(s),zh);
      newAdvisor(s);
      assert.doesNotMatch(dossier(s),zh);
    }
  } finally {setAppLanguage('en');}
});

test('industry preparation neither invents publications nor promises an interview',async()=>{
  await loadLanguage('zh');
  const s=student();
  s.counts.accepted=0;
  assert.ok(!s.projects.some(p=>p.status==='Accepted'));
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const before=careerView(s,{kind:'practice',info:true});
      const skipped=careerView(s,{kind:'practice',info:false});
      assert.match(before.body,/if you get there|要是能过筛/);
      assert.doesNotMatch(before.body,/publications|发表清单/);
      assert.doesNotMatch(skipped.body+skipped.kicker+skipped.title,/interview|面试|白板/i);
      const normal=careerView(s,{kind:'clock',info:{...offer(),name:'Alder State'}});
      assert.match(normal.body,/until graduation|等到毕业/);
    }
  } finally {setAppLanguage('en');}
});

test('a grant favor only says “again” for work already done for this supervisor',()=>{
  const s=student();
  const label=()=>careerView(s,{kind:'alumni',info:{referred:true}}).labels.help;
  assert.doesNotMatch(label(),/again/);
  s.journey.pages.push({kind:'fund',choice:'help',ref:s.advisor.id});
  assert.match(label(),/again/);
  newAdvisor(s);
  assert.doesNotMatch(label(),/again/);
  s.requests.push({templateId:'grant',status:'done',advisorId:s.advisor.id});
  assert.match(label(),/again/);
});

test('an approved dissertation and alternative qualifications display their real status',()=>{
  const s=student();
  s.story={choices:[]};
  s.jobs.track='teaching_faculty';
  s.counts.taSemesters=0;
  s.player.skills.teaching=80;
  s.journey.pages.push({kind:'portfolio',choice:'teach'});
  const teaching=dossier(s);
  assert.match(teaching,/j-met"><span>✓<\/span>Teaching terms or portfolio/);
  assert.doesNotMatch(teaching,/Teaching terms or portfolio <b>0\/2/);
  assert.match(teaching,/committee needs an approved dissertation/);
  s.letters={asked:Array.from({length:4},()=>({kind:'collaborator',status:'yes'}))};
  assert.match(dossier(s),/Supervisor’s letter missing/);
  s.projects.push({kind:'thesis',status:'Ready'});
  s.counts.accepted=1;
  assert.match(dossier(s),/Dissertation approved. The lead paper requirement is still open/);
  s.counts.accepted=requirement(s,'defense').need;
  assert.match(dossier(s),/Dissertation approved. A defense date still needs to be booked/);
});
