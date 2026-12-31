import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { oralStyle, questionCount, sideOfTable, photograph } from '../src/data/oral.js';
import { emptyMeta } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage } from '../src/i18n/index.js';
import { oralQuestion, minutes, examiner, silence } from '../src/ui/oral-script.js';
import { oralOpening, oralRound, oralMinutes, oralVerdict } from '../src/ui/oral-view.js';
import { chapterView, chapterDate, consequence } from '../src/ui/chapter.js';
import { journeyScreen } from '../src/ui/journey.js';

const atExam=(s,key)=>readUntil(s,(_,m)=>m.kind==='exam' && m.key===key);
const send=(s,answers)=>pick(s,oralStyle[answers.at(-1)],{answers});
const last=s=>s.journey.pages.at(-1);
const clean=markup=>assert.doesNotMatch(markup,/undefined|NaN|\[object Object\]|\{[a-zA-Z]+\}/);
const codes=['b','h','r','_'];
await loadLanguage('zh');

test('each of the six research topics brings a different piece of the first Wednesday to the prelim',()=>{
  const s=atExam(1,'prelim');
  const phrases={
    theory:['vertices','四个点'],ml:['nineteen seeds','另外十九次'],nlp:['fine','挺好的'],
    hci:['Three seconds','三秒'],robotics:['cup at four','四点摔杯子'],systems:['Eleven seconds','十一秒'],
  };
  for(const [topic,phrase] of Object.entries(phrases)) {
    const student=structuredClone(s);
    student.player.profile.topic=topic;
    for(const [i,lang] of ['en','zh'].entries()) {
      setAppLanguage(lang);
      assert.ok(oralQuestion(student,'prelim').line.includes(phrase[i]));
    }
  }
  setAppLanguage('en');
});

test('every reachable prefix offers three short replies in both languages and leaves the simulation unchanged',()=>{
  for(const key of Object.keys(questionCount)) {
    const s=atExam(1,key), saved=structuredClone(s);
    const m=scene(s);
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const intro=oralOpening(s,m,chapterView(s,m),emptyMeta().settings,chapterDate(s),'');
      clean(intro);
      assert.match(intro,/oral-start/);
      assert.doesNotMatch(intro,/data-id="master"|role="timer"/);
      let prefixes=[''];
      for(let depth=0;depth<questionCount[key];depth++) {
        for(const a of prefixes) {
          const question=oralQuestion(s,key,a);
          assert.deepEqual(Object.keys(question.replies),['b','h','r']);
          assert.ok(question.line && Object.values(question.replies).every(r=>typeof r==='string' && r.length));
          assert.ok(examiner(s,question.seat));
          const markup=oralRound(s,key,a,4000,'ask',false);
          clean(markup);
          assert.equal((markup.match(/data-action="oral-answer"/g)||[]).length,3);
          assert.match(markup,/role="timer"/);
          assert.doesNotMatch(oralRound(s,key,a,4000,'ask',true),/role="timer"/);
          const pause=oralRound(s,key,a,4000,'pause',false);
          assert.doesNotMatch(pause,/data-action="oral-answer"/);
          const timeout=oralRound(s,key,a,0,'silence',false);
          assert.ok(timeout.includes(silence(key)));
          assert.doesNotMatch(timeout,/data-action="oral-answer"/);
        }
        prefixes=prefixes.flatMap(a=>codes.map(id=>a+id));
      }
    }
    assert.deepEqual(s,saved);
  }
  setAppLanguage('en');
});

test('each promise at the qual returns as a different last question at the defense',()=>{
  const s=atExam(1,'proposal');
  for(const [code,expected] of Object.entries({bb:/stopping rule/,bh:/How short/,br:/second paper/,b_:/do next/})) {
    const defense=atExam(send(s,code),'defense');
    const q=oralQuestion(defense,'defense','b');
    assert.match(q.line,expected);
    if(code==='bh') assert.match(q.replies.h,/Six pages/);
    if(code==='b_') assert.match(q.replies.h,/don’t know yet/);
  }
});

test('a later advisor, a retake and another language do not rewrite the first transcript',()=>{
  let s=atExam(17,'proposal');
  const lines=['','b'].map(a=>oralQuestion(s,'proposal',a));
  s=send(s,'bh');
  assert.equal(last(s).ref,'conditional');
  const index=s.journey.pages.length-1;
  s=atExam(s,'proposal');
  assert.match(oralQuestion(s,'proposal').line,/next result contradicts/);
  s=send(s,'bb');
  s.advisor.ambition=0;
  const first=s.journey.pages[index];
  const transcript=minutes(s,first);
  assert.deepEqual(transcript,lines.map((q,i)=>({line:q.line,reply:q.replies['bh'[i]]})));
  assert.match(oralVerdict(s,first),/Revise/);
  assert.match(oralVerdict(s,last(s)),/Passed/);
  setAppLanguage('zh');
  const zh=oralMinutes(s,first);
  clean(zh);
  assert.match(zh,/修改再审/);
  assert.match(zh,/保留一个小章节/);
  setAppLanguage('en');
});

test('no seal in the corridor, even after opening the transcript in another language',()=>{
  let s=send(atExam(1,'defense'),'_b');
  assert.equal(scene(s).kind,'corridor');
  const index=s.journey.pages.length-1;
  const before=structuredClone(s);
  for(const lang of ['zh','en']) {
    setAppLanguage(lang);
    const journal=journeyScreen(s,{screen:'game',readerPanel:'journal'},emptyMeta(),[]);
    clean(journal);
    assert.ok(journal.includes(silence('defense')));
    assert.doesNotMatch(journal,/o-seal|o-arrived|data-oral="welcome"/);
    assert.equal(oralVerdict(s,last(s)),'');
  }
  assert.deepEqual(s,before);
  s=pick(s,'phone');
  assert.equal(scene(s).kind,'photoExit');
  assert.match(oralVerdict(s,s.journey.pages[index]),/Passed/);
  assert.match(journeyScreen(s,{screen:'game'},emptyMeta(),[]),/data-oral="welcome"/);
});

test('an independent chair gets the middle seat, the introduction and the handshake exactly once',()=>{
  const s=atExam(1,'defense');
  for(const person of s.committee) {
    s.flags.independentChair=person;
    const seats=sideOfTable(s);
    assert.equal(seats[1],person);
    assert.ok(examiner(s,1).includes(person.split(' ').at(-1)));
    assert.equal(new Set(seats).size,3);
    const photo=photograph(s);
    assert.equal(photo[1],person);
    assert.equal(photo[2],s.player.name);
    assert.ok(photo.includes(s.advisor.name));
    assert.equal(new Set(photo).size,5);
  }
});

test('a concern about fit never hides the condition, retake date or a voluntary MS',()=>{
  setAppLanguage('en');
  const s=send(atExam(13,'prelim'),'bbb');
  const page={...last(s),result:'payroll,fit'};
  assert.equal(page.ref,'retake');
  assert.match(consequence(s,page),/retake in .*2030.+funding/);
  const condition={...page,ref:'conditional',nextExam:undefined};
  assert.match(consequence(s,condition),/Conditional pass.+end of year three/);
  assert.match(consequence(s,{...page,ref:'master',choice:'master'}),/chose to leave/);
  setAppLanguage('zh');
  assert.match(consequence(s,page),/2030年11月.+经费/);
  assert.match(consequence(s,condition),/有条件通过.+博三/);
  setAppLanguage('en');
});
