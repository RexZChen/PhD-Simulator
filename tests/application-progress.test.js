import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, entryText, mailSender } from '../src/engine/state.js';
import { dispatch, prepareRun } from '../src/engine/game.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { enterStory, remainingFiles, storyDispatch } from '../src/engine/story.js';
import { choiceUnavailable, templateById } from '../src/engine/events.js';
import { interviewStep, nextStep } from '../src/engine/apply.js';
import { interviewQuestions } from '../src/data/threads.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { t } from '../src/i18n/index.js';
import { chapterView, chapterDate, consequence } from '../src/ui/chapter.js';
import { storyApp } from '../src/ui/story.js';
import { applicationProgress } from '../src/ui/application-progress.js';

const start=(seed,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const next=(s,id)=>choosePage(s,id??journeyMoment(s).options[0].id);
const progress=s=>applicationProgress(s,journeyMoment(s));
function reach(s,kind) {
  for(let i=0;i<60;i++) {
    if(journeyMoment(s).kind===kind) return s;
    s=next(s);
  }
  assert.fail('Missing '+kind);
}

test('a gift and the opening decisions precede the interviews without advancing the simulation',()=>{
  const gift=start(1);
  gift.deskNote={id:1,from:'Last student',kept:false};
  assert.match(progress(gift).goal,/gift/);
  let s=next(gift,'leave');
  for(const [index,goal] of [/six schools/,/four pages to two/,/third reference/,/4 questions/].entries()) {
    const snapshot=structuredClone(s);
    const row=progress(s);
    assert.equal(row.current,index+1);
    assert.match(row.goal,goal);
    assert.deepEqual(s,snapshot);
    s=next(s);
  }
  assert.equal(progress(next(reach(s,'offer'))),null);
  assert.equal(applicationProgress(null,null),null);
});

test('call number, question position and remaining personal answers are independent',()=>{
  const second=reach(start(13),'reuse');
  assert.match(progress(second).goal,/Call 2 of 2 .*Reuse 1 answer\?/);
  const manual=next(second,'manual');
  assert.match(progress(manual).goal,/4 questions/);
  let s=next(second,'same');
  for(const n of [3,2,1]) {
    assert.match(progress(s).goal,new RegExp('Call 2 of 2 .*'+n+' question'));
    s=next(s);
  }
  assert.equal(journeyMoment(s).kind,'letters');
  const retry=next(reach(start(16),'again'));
  const call=next(retry,'topic');
  assert.match(progress(call).goal,/Call 1 of 1 .*Reuse 3 answers/);
  const question=next(call,'same');
  assert.match(progress(question).goal,/1 question left/);
  assert.match(chapterView(question,journeyMoment(question)).kicker,/Question 3\/4/);
  assert.equal(journeyMoment(next(question)).kind,'letters');
  try {
    setAppLanguage('zh');
    assert.match(progress(question).goal,/第1场.*亲答1题/);
    assert.match(chapterView(question,journeyMoment(question)).kicker,/第3题（共4题）/);
  } finally {setAppLanguage('en');}
});

test('a first-generation answer leaves one specific advisor observation in either language',()=>{
  try {
    for (const [seed,en,zh] of [
      [4,/check in once in a while/,/隔一阵/],
      [16,/how the paper is doing/,/指的是论文/],
      [36,/cover for you in a pinch/,/帮忙顶一下/],
    ]) {
      setAppLanguage(seed===16?'zh':'en');
      let s=start(seed);
      for (let i=0;i<25 && journeyMoment(s).key!=='first_gen';i++) s=next(s);
      assert.equal(journeyMoment(s).key,'first_gen');
      const answer=next(s,'no');
      const saved=JSON.parse(JSON.stringify(answer));
      for (const [lang,expected,max] of [['en',en,132],['zh',zh,54]]) {
        setAppLanguage(lang);
        const reply=consequence(saved,saved.journey.pages.at(-1));
        assert.match(reply,expected);
        assert.ok(reply.length<=max);
        assert.doesNotMatch(reply,/\{hint\}|three things|三件/);
      }
    }
  } finally {setAppLanguage('en');}
});

test('the October restart remembers school priorities and keeps old timeline translations available',()=>{
  const spring=reach(start(16),'again');
  const retry=next(spring);
  const correction=reach(start(131),'correction');
  const checkPrompt=pattern=>{
    assert.match(progress(spring).stage,pattern);
    assert.match(chapterView(spring,journeyMoment(spring)).labels.next,pattern);
    assert.match(chapterView(correction,journeyMoment(correction)).labels.release[1],pattern);
    assert.match(storyApp(spring,{}),pattern);
    assert.match(nextStep(spring).label,pattern);
    assert.match(nextStep(spring).detail,pattern);
  };
  checkPrompt(/October/);
  assert.match(chapterDate(spring),/Apr 2028/);
  assert.match(chapterDate(retry),/Oct 2028/);
  assert.equal(progress(retry).current,1);
  assert.match(progress(retry).goal,/Lab fit came first/);
  assert.match(entryText(retry,retry.history.at(-1)),/October/);
  const same=reach(next(retry,'topic'),'letters');
  const changed=reach(next(retry,'rent'),'letters');
  assert.match(progress(same).goal,/Still prioritizing lab fit/);
  assert.match(progress(changed).goal,/Switched to rent/);
  try {
    setAppLanguage('zh');
    checkPrompt(/十月/);
    assert.match(progress(changed).goal,/改为先算房租/);
    assert.match(entryText(retry,retry.history.at(-1)),/又到十月/);
    assert.match(mailSender(retry,retry.inbox[0]),/春天/);
    assert.match(t('A year passes. You have the statement, the letters, and now you know what a long shot looks like.'),/一年过去了/);
  } finally {setAppLanguage('en');}
});

test('only visible envelope counts affect the goal, through waitlists and corrections',()=>{
  const march=reach(start(131),'letters');
  const wait=next(march);
  const april=next(wait,'wait');
  assert.match(progress(next(march,'one')).goal,/5 letters/);
  assert.match(progress(wait).goal,/April/);
  assert.match(progress(april).goal,/2 April updates/);
  for(const s of [march,april]) {
    const scene=journeyMoment(s);
    const expected=progress(s);
    const hidden=structuredClone(s);
    hidden.offers=['a','b','c'];
    hidden.applications=hidden.applications.map(()=>null);
    assert.deepEqual(applicationProgress(hidden,{...scene,info:scene.info.map(()=>null)}),expected);
  }
  const correction=next(april);
  assert.match(progress(correction).goal,/funding/);
  assert.match(progress(reach(start(4),'correction')).goal,/withdrawal/);
  assert.match(progress(next(correction)).goal,/statement and letters/);
  const end=reach(march,'end');
  assert.equal(progress(end),null);
});

test('desktop handoffs include partial preparation, application filing and old interviews without ids',()=>{
  const writer=reach(start(1),'writer');
  leaveJourney(writer);
  const resumed=enterJourney(dispatch(writer,{type:'PREP',id:'letter_ask',target:'rec-0'}));
  assert.equal(journeyMoment(resumed).kind,'resume');
  assert.equal(progress(resumed).current,3);
  const desk=enterStory(prepareRun(drawApplicant(1)));
  const filing=enterJourney(storyDispatch(desk,{type:'STORY',id:'prepare',value:'topic'}));
  assert.equal(filing.phase,'application');
  assert.equal(progress(filing).current,3);
  const legacy=reach(start(1),'interview');
  delete journeyMoment(legacy).info.app.interview.qs;
  assert.ok(progress(legacy).goal.includes(interviewQuestions.length+' questions'));
  const label='Question 1/'+interviewQuestions.length;
  assert.ok(chapterView(legacy,journeyMoment(legacy)).kicker.includes(label));
  assert.ok(storyApp(legacy,{}).includes(label));
  let s=reach(start(1),'interview');
  leaveJourney(s);
  for(let i=0;i<4;i++) {
    const app=s.applications.find(a=>a.interview);
    s=dispatch(s,{type:'INTERVIEW',schoolId:app.schoolId,id:interviewStep(app).options[0].id});
  }
  assert.match(storyApp(s,{}),/The calls are over/);
  assert.match(progress(enterJourney(s)).goal,/March/);
});

test('a desktop applicant with no invitations never gets told the calls are over',()=>{
  const desk=enterStory(prepareRun(drawApplicant(1)));
  let s=storyDispatch(desk,{type:'STORY',id:'prepare',value:'topic'});
  for(let i=0;i<8 && (remainingFiles(s).length || s.event);i++) {
    const choice=s.event && templateById[s.event].choices.find(c=>!choiceUnavailable(s,c));
    s=storyDispatch(s,choice?{type:'CHOICE',id:choice.id}:{type:'STORY',id:'file'});
  }
  s=storyDispatch(s,{type:'ADMISSIONS'});
  assert.equal(s.applications.some(a=>a.interview),false);
  assert.match(storyApp(s,{}),/No interviews this cycle/);
  try {
    setAppLanguage('zh');
    assert.match(storyApp(s,{}),/这轮没有面试/);
    assert.doesNotMatch(storyApp(s,{}),/通话结束/);
  } finally {setAppLanguage('en');}
});

test('the six segments never step back within a cycle, even with April updates and quick play',()=>{
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      for(const seed of [1,4,6,13,16,47,131]) {
        let s=start(seed,seed%2?'quick':'story'),cycle=false,last=0;
        for(let i=0;i<65 && !s.program && !s.ending;i++) {
          if(!cycle && s.flags.secondCycle) {cycle=true;last=0;}
          const row=progress(s);
          assert.equal(row.total,6);
          assert.ok(last<=row.current && row.current<=row.total);
          assert.ok(row.stage.length<=(lang==='zh'?10:24),row.stage);
          assert.ok(row.goal.length<=(lang==='zh'?22:46),row.goal);
          assert.equal(/[\u4e00-\u9fff]/.test(row.goal),lang==='zh');
          last=row.current;
          const scene=journeyMoment(s);
          const inspect=scene.options.find(o=>['wait','one'].includes(o.id));
          s=next(s,inspect?.id);
        }
        assert.ok(s.program || s.ending);
        assert.equal(last,6);
      }
    }
  } finally {setAppLanguage('en');}
});
