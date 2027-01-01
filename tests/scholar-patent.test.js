import test from 'node:test';
import assert from 'node:assert/strict';
import { shortLabel } from '../src/data/calendar.js';
import { answerOfficeAction, doPatentMeeting, finishPatentAfterDegree, nextPatentMeeting,
  openPatent, patentEntry, patentMonth } from '../src/engine/patent.js';
import { myProfile } from '../src/engine/scholar.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { personName, playerName } from '../src/i18n/people.js';
import { scholarApp } from '../src/ui/apps/scholar.js';
import { indexedPatent } from '../src/ui/patent-index.js';
import { manuscriptNames } from '../src/ui/paper-titles.js';
import { inventionNames,inventionTopic } from '../src/data/invention-names.js';
import { topicsForPitch,pitchTitle,pitchCards } from '../src/data/topic-cards.js';
import { phonePage } from '../src/ui/phone.js';
import { filterAppRows } from '../src/ui/phone-pages.js';
import { firstPaper } from './proof-path.js';

const mobile=(s,phoneSort='cites')=>phonePage(s,{phoneFocus:'scholar',phoneSort});
const row=html=>html.match(/<details class="pa-article pa-patent"[\s\S]*?<\/details>|<article class="sch-paper sch-patent"[\s\S]*?<\/article>/)?.[0]||'';
const records=s=>[row(mobile(s)),row(scholarApp(s,{}))];
const published=firstPaper().paper.next;

test('the office files the research in all 384 card combinations, independently of the title style',()=>{
  const distinct=[new Set(),new Set()];
  for(const field of Object.keys(topicsForPitch)) for(let i=0;i<64;i++) {
    const words=i.toString(4).padStart(3,'0');
    const [subject,issue,method]=pitchCards(field,words);
    const title=style=>pitchTitle(field,words+style)[0];
    const names=inventionTopic(title(0));
    assert.deepEqual(inventionTopic(title(1)),names);
    assert.deepEqual(inventionTopic(title(2)+' · Study 9'),names);
    for(const word of [subject.name[0],issue.when,method.name[0]]) assert.ok(names[0].includes(word.toLowerCase()));
    for(const word of [subject.name[1],issue.context,method.name[1]]) assert.ok(names[1].includes(word));
    names.forEach((v,n)=>distinct[n].add(v));
  }
  assert.deepEqual(distinct.map(s=>s.size),[384,384]);
  assert.equal(inventionTopic('My private drawing board'),undefined);
});

test('both Scholar profiles keep a joke in the related paper and out of its patent after switching languages',()=>{
  const s=structuredClone(published);
  const project=s.projects.find(p=>p.status==='Accepted');
  const title=pitchTitle('robotics','0002');
  Object.assign(project,{topic:'robotics',pitch:'0002',title:title[0]});
  try {
    setAppLanguage('zh');
    openPatent(s,project.id);
    draft(s);
    assert.equal(indexedPatent(s),null);
    s.month=s.patent.filedMonth;
    patentMonth(s);
    const inventions=[
      'Method and system for detecting grasp failures by robot arms in afternoon glare using slow-motion studies',
      '一种通过慢动作分析检测午后逆光下机械臂抓取失误的方法与系统',
    ];
    for(const [i,lang] of ['en','zh'].entries()) {
      setAppLanguage(lang);
      const item=indexedPatent(s);
      assert.equal(item.title,inventions[i]);
      assert.ok(item.details.some(([,v])=>v===title[i]));
      for(const html of records(s)) assert.ok(html.includes(item.title) && html.includes(title[i]));
    }
  } finally {setAppLanguage('en');}
});

function disclose() {
  const s=structuredClone(published);
  openPatent(s,s.projects.find(p=>p.status==='Accepted').id);
  return s;
}
function draft(s) {
  while(nextPatentMeeting(s)) {
    s.player.stats.energy=100;
    doPatentMeeting(s,nextPatentMeeting(s).choices[0].id);
  }
}
function filed() {
  const s=disclose();
  draft(s);
  s.month=s.patent.filedMonth;
  patentMonth(s);
  return s;
}

test('a disclosure and a scheduled filing stay private until the filing actually happens',()=>{
  const s=disclose();
  assert.deepEqual(records(s),['','']);
  draft(s);
  assert.deepEqual(records(s),['','']);
  s.month=s.patent.filedMonth;
  assert.deepEqual(records(s),['','']);
  patentMonth(s);
  const entry=patentEntry({...s});
  for(const html of records(s)) {
    for (const text of [entry.title,entry.inventors,entry.venue,entry.year,shortLabel(s.month,s)])
      assert.ok(html.includes(text),String(text));
    assert.ok(!html.includes(shortLabel(s.patent.actionMonth,s)));
  }
});

test('the mobile index searches the title and team, sorts by filing year and keeps the original lab',()=>{
  const s=filed();
  const {inventor,school}=s.patent;
  s.advisor={...s.advisor,name:'Someone Else'};
  s.program={...s.program,name:'A Different University'};
  const before=structuredClone(s);
  const item=row(mobile(s));
  assert.match(item,/data-app-item/);
  assert.ok(item.includes(inventor.name) && item.includes(school.name) && item.includes(s.player.name));
  assert.doesNotMatch(item,/Someone Else|A Different University/);
  const result={textContent:item.replace(/<[^>]*>/g,' ')},empty={};
  const closest=()=>({querySelectorAll:()=>[result],querySelector:()=>empty});
  for(const value of [inventor.name.toUpperCase(),school.name,s.patent.title.toLowerCase(),'impossible match']) {
    filterAppRows({closest,value});
    assert.equal(result.hidden,value==='impossible match');
    assert.equal(empty.hidden,!result.hidden);
  }
  const sorted=mobile(s,'year');
  assert.match(sorted,/pa-article pa-patent[\s\S]*class="pa-article"/);
  const earlier=structuredClone(s);
  earlier.patent.filedMonth=1;
  assert.match(mobile(earlier,'year'),/class="pa-article"[\s\S]*pa-article pa-patent/);
  assert.deepEqual(s,before);
});

test('the pending record never reveals the next decision or contributes a random citation',()=>{
  const s=filed();
  const papers=myProfile(s);
  s.month=s.patent.actionMonth;
  patentMonth(s);
  for(const item of records(s)) assert.match(item,/Response needed/);
  s.player.stats.energy=100;
  answerOfficeAction(s,'fight');
  const pending=records(s);
  for(const item of pending) {
    assert.match(item,/Response submitted/);
    assert.ok(!item.includes(shortLabel(s.patent.decidedMonth,s)));
  }
  for(const win of [true,false]) {
    const outcome=structuredClone(s);
    outcome.patent.wonAction=win;
    assert.deepEqual(records(outcome),pending);
    outcome.month=s.patent.decidedMonth;
    patentMonth(outcome);
    const before=structuredClone(outcome);
    for(const item of records(outcome)) {
      assert.match(item,win?/US Patent — granted/:/Application — abandoned/);
      assert.ok(item.includes(shortLabel(outcome.month,outcome)));
      assert.match(item,/aria-label="Patent citations are not tracked">—/);
    }
    assert.deepEqual(records(outcome),records(outcome));
    assert.deepEqual(myProfile(outcome),papers);
    assert.deepEqual(outcome,before);
  }
});

test('localized patent titles survive reload in either language, and legacy inventors stay unknown',()=>{
  try {
    setAppLanguage('zh');
    const s=JSON.parse(JSON.stringify(filed()));
    const original=s.patent.title;
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      for(const item of records(s)) {
        assert.match(item,lang==='zh'?/一种.+的方法与系统/:/Method and system for/);
        assert.ok(item.includes(personName(s.patent.inventor)));
        assert.ok(item.includes(playerName(s)));
      }
    }
    assert.equal(s.patent.title,original);
    s.patent.inventor=null;
    s.patent.title='<b>Filed title</b>';
    for(const item of records(s)) {
      assert.match(item,/&lt;b&gt;Filed title&lt;\/b&gt;/);
      assert.match(item,/没有可确认的发明人姓名/);
      assert.ok(!item.includes(personName(s.advisor)));
    }
  } finally {setAppLanguage('en');}
});

test('an alumni decision records the real filing and decision dates after the student clock stops',()=>{
  const s=disclose();
  draft(s);
  s.epilogue={year:3};
  finishPatentAfterDegree(s,'fight');
  assert.ok(s.month<s.patent.filedMonth);
  const {details}=indexedPatent(s);
  for(const date of [s.patent.filedMonth,s.patent.actionMonth,s.patent.decidedMonth])
    assert.ok(details.some(([,value])=>value===shortLabel(date,s)));
});
test('each manuscript has a bilingual invention name and Scholar links back to the original paper',()=>{
  const keys=Object.keys(manuscriptNames);
  assert.deepEqual(Object.keys(inventionNames).sort(),[...keys].sort());
  for(const lang of [0,1]) assert.equal(new Set(keys.map(k=>inventionTopic(k)[lang])).size,keys.length);
  const title='On the Hardness of Finishing';
  assert.deepEqual(inventionTopic(title+' · Study 9'),inventionTopic(title));
  const s=structuredClone(published);
  const project=s.projects.find(p=>p.status==='Accepted');
  project.title=title;
  try {
    setAppLanguage('zh');
    openPatent(s,project.id);
    draft(s);
    s.month=s.patent.filedMonth;
    patentMonth(s);
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const item=indexedPatent(s);
      assert.ok(item.title.includes(inventionTopic(title)[lang==='zh'?1:0]));
      assert.ok(!item.title.includes(manuscriptNames[title]));
      assert.ok(item.details.some(([,v])=>v===(lang==='zh'?manuscriptNames[title]:title)));
    }
  } finally {setAppLanguage('en');}
});
