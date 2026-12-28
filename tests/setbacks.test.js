import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { setbackScene, playSetback } from '../src/engine/setbacks.js';
import { setbackName, setbackView } from '../src/ui/setback-scenes.js';
import { chapterView, consequence, historyTitle } from '../src/ui/chapter.js';
import { personalScene } from '../src/engine/personal.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { validRun } from '../src/engine/save.js';

function firstDay() {
  let s=enterJourney(prepareRun(drawApplicant(1)));
  while(s.phase!=='playing') s=choosePage(s,journeyMoment(s).options[0].id);
  return s;
}
const student=firstDay();
const quietMonth=(seed,month=41)=>({...structuredClone(student),seed,month});
const cases={car:20,bus:26,breakin:14,leak:3,low:8};

test('one isolated draw for a quiet week in years two to four, for about a quarter of lives',()=>{
  const s=quietMonth(1),years=new Set(),incidents=new Set();
  let count=0;
  for(let seed=1;seed<=4096;seed++) {
    s.seed=seed;
    for(let month=12;month<48;month++) {
      s.month=month;
      const scene=setbackScene(s);
      if(!scene) continue;
      years.add(Math.floor(month/12)+1);
      incidents.add(scene.key);
      count++;
      break;
    }
  }
  assert.ok(count/4096>.25 && count/4096<.31);
  assert.deepEqual(years,new Set([2,3,4]));
  assert.deepEqual(incidents,new Set(Object.keys(cases)));
  assert.equal(s.rng,student.rng);
});

test('no extra choice during an exam, trip, crisis or another personal interruption',()=>{
  const s=quietMonth(cases.low);
  assert.ok(setbackScene(s));
  for(const other of [
    {month:11},{month:48},{month:43},{leaveWeeks:1},{turnBite:.15},{crunch:{type:'deadline'}},
    {milestones:{...s.milestones,prelim:'conditional'}},{crisis:{resolved:false}},
    {lastCrisisMonth:39},{event:'halloween'},{pendingRelocation:{}},{flags:{remoteTerm:true}},
    {internship:{start:40,end:42}},{pendingTrip:{}},{story:{...s.story,mail:{open:false}}},
    {journey:{...s.journey,pages:[{kind:'sickDay',month:41}]}},
    {journey:{...s.journey,pages:[{kind:'exam',month:40}]}},
    {journey:{...s.journey,pages:[{kind:'setback',month:15}]}},
  ]) assert.equal(setbackScene({...s,...other}),undefined,JSON.stringify(other));
});

test('the car belongs to the player only when an earlier purchase is on record',()=>{
  const s=quietMonth(cases.car);
  const shared=setbackScene(s);
  assert.equal(shared.info.own,false);
  assert.match(setbackView(s,shared).body,/got a ride/);
  const commute='firstyear_life_bus_schedule';
  s.history.push({i18n:{ev:commute,ch:'car'}});
  const car=setbackScene(s);
  assert.ok(car.info.own);
  assert.match(setbackView(s,car).body,/1,100/);
  s.history.pop();
  s.journey.pages.push({kind:'event',key:commute,month:7,choice:'car'});
  assert.ok(setbackScene(s).info.own);
});

test('every response has a bilingual receipt, preserves the clock and can lead to a private conversation',()=>{
  try {
    for(const [key,seed] of Object.entries(cases)) {
      const s=quietMonth(seed);
      s.player.stats.money=3;
      const before=structuredClone(s);
      const scene=setbackScene(s);
      assert.equal(scene.key,key);
      assert.equal(scene.options.length,2);
      for (const [i,{id}] of scene.options.entries()) {
        const draft=structuredClone(s);
        const p={kind:'setback',month:s.month,key,choice:id};
        const price=i?scene.info.price:0;
        playSetback(draft,p);
        assert.ok(validRun(draft));
        draft.journey.pages.push(p);
        assert.equal(draft.rng,s.rng);
        assert.equal(draft.month,s.month);
        assert.equal(draft.player.stats.money-(draft.debt||0),3-(s.debt||0)-price);
        assert.ok(draft.turnBite>0 && draft.turnBite<=.1);
        assert.deepEqual(draft.relationship,s.relationship);
        assert.deepEqual(draft.scheduled,s.scheduled);
        assert.equal(draft.player.stats.health,s.player.stats.health);
        assert.equal(setbackScene(draft),undefined);
        const follow=personalScene(draft);
        assert.equal(follow.kind,'confide');
        assert.equal(follow.key,key);
        assert.ok(follow.options.some(o=>o.id==='private'));
        for(const lang of ['en','zh']) {
          setAppLanguage(lang);
          const view=setbackView(s,scene);
          assert.equal(view.title,setbackName(p));
          assert.deepEqual(setbackScene(s),scene);
          const label=JSON.stringify(view.labels[id]);
          assert.ok(label);
          if(price) assert.ok(label.includes('$'+price) && /credit|card|信用卡/.test(label));
          for(const text of [view.title,view.body,label,entryText(draft,draft.history[p.note])]) {
            assert.doesNotMatch(text,/undefined|\[object|NaN/);
            assert.equal(/[\u4e00-\u9fff]/.test(text),lang==='zh',text);
          }
        }
      }
      assert.deepEqual(s,before);
    }
  } finally {setAppLanguage('en');}
});

test('a saved life resumes at the choice of listener with the incident already paid for',()=>{
  let s=enterJourney(prepareRun(drawApplicant(3)));
  for(let i=0;i<60 && journeyMoment(s).kind!=='setback';i++) {
    s=choosePage(s,journeyMoment(s).options[0].id);
  }
  const scene=journeyMoment(s);
  assert.equal(scene.kind,'setback');
  const after=choosePage(s,scene.options[0].id);
  const saved=JSON.parse(JSON.stringify(after));
  assert.ok(validRun(saved));
  assert.equal(saved.month,s.month);
  const page=saved.journey.pages.at(-1);
  const follow=journeyMoment(saved);
  assert.equal(follow.kind,'confide');
  assert.equal(follow.key,scene.key);
  assert.ok(follow.options.some(o=>o.id==='private'));
  try {
    for (const language of ['zh','en']) {
      setAppLanguage(language);
      assert.equal(chapterView(s,scene).title,historyTitle(saved,page));
      assert.equal(consequence(saved,page),entryText(saved,saved.history[page.note]));
      assert.equal(journeyMoment(saved).token,follow.token);
    }
  } finally {setAppLanguage('en');}
  const later=choosePage(saved,'private');
  assert.ok(validRun(later));
  assert.equal(later.journey.pages.filter(p=>p.kind==='setback').length,1);
});
