import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { lifeActionById } from '../src/data/life.js';
import { drawApplicant, entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { choiceUnavailable, templateById } from '../src/engine/events.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { doLifeAction, monthlyBudget, monthlyLedger } from '../src/engine/life.js';
import { commitRelocation, processRelocation } from '../src/engine/relocation.js';
import { flatmateScene, playFlatmate } from '../src/engine/flatmates.js';
import { flatmateView, flatmateName } from '../src/ui/flatmate-scenes.js';
import { chapterView, historyTitle, consequence } from '../src/ui/chapter.js';
import { validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function tenant(seed=1) {
  const s=enterJourney(candidate(seed));
  s.month=5;
  s.story.route='rent';
  s.player.profile.household='alone';
  s.player.stats.money=100;
  s.player.stats.energy=80;
  s.player.hidden.loneliness=30;
  s.program.rent=2300;
  s.program.stipend=2800;
  s.housing.rentDelta=0;
  return s;
}

const balance=s=>s.player.stats.money-(s.debt||0);
function answer(s,id) {
  const {kind,key}=flatmateScene(s);
  const page={kind,key,choice:id,month:s.month,phase:s.phase,again:false,start:s.history.length,auto:0};
  const {month,rng}=s;
  playFlatmate(s,page);
  page.direct=page.end=s.history.length;
  s.journey.pages.push(page);
  assert.equal(s.month,month);
  assert.equal(s.rng,rng);
  assert.ok(validRun(s));
  return page;
}

test('only a genuine housing decision changes rent, starting with the next ledger',()=>{
  const s=tenant();
  s.housing.rentDelta=80;
  const settled=monthlyLedger(s);
  const solo=structuredClone(s);
  const quote=flatmateScene(s);
  const action=lifeActionById.roommate;
  assert.equal(quote.info.rent,settled.rent);
  assert.equal(quote.info.shared,settled.rent-420);
  const p=answer(s,'share');
  answer(solo,'solo');
  assert.equal(s.ledger.rent,settled.rent);
  assert.equal(balance(s),balance(solo));
  assert.equal(s.player.stats.energy,solo.player.stats.energy-action.cost.energy);
  assert.equal(s.player.hidden.loneliness,solo.player.hidden.loneliness-8);
  assert.equal(s.player.hidden.stress,solo.player.hidden.stress+3);
  assert.equal(p.value,420);
  assert.throws(()=>doLifeAction(s,'roommate'));
  assert.ok(choiceUnavailable(s,templateById.lease.choices.find(c=>c.id==='roommate')));
  s.month++;
  solo.month++;
  assert.equal(monthlyLedger(s).rent,monthlyLedger(solo).rent-420);
  assert.equal(balance(s)-balance(solo),420);
  for(;solo.month<36;solo.month++) assert.equal(flatmateScene(solo),undefined);
});

test('households, existing leases, scheduled events and a pet all keep their own meaning',()=>{
  const s=tenant();
  for(const household of ['partner','kids']) {
    const home=structuredClone(s);
    home.player.profile.household=household;
    assert.equal(flatmateScene(home),undefined);
  }
  for(const other of [
    {flags:{partner:true}},{flags:{roommate:true}},{flags:{moved:true}},{scheduled:[{id:'roommate'}]},
    {program:{...s.program,rent:1100}},{month:12},{month:1},{turnBite:.1},{crunch:{type:'exam'}},
    {leaveWeeks:1},{pendingRelocation:{}},{lifeCooldowns:{further:120}},
  ]) assert.equal(flatmateScene({...s,...other}),undefined);
  const comfortable=structuredClone(s);
  comfortable.player.stats.money=5000;
  comfortable.story.route='topic';
  comfortable.program.stipend=6000;
  assert.equal(flatmateScene(comfortable),undefined);
  s.player.profile.household='partnerFar';
  s.flags.cat=true;
  const food=monthlyBudget(s).food;
  const scene=flatmateScene(s);
  assert.match(flatmateView(s,scene).body,/Chair/);
  answer(s,'share');
  assert.equal(monthlyBudget(s).food,food);
  assert.equal(s.flags.cat,true);
});

test('the desktop move is honored, the legacy kitchen sequel is left alone and an interschool move clears the lease',()=>{
  const desktop=tenant();
  doLifeAction(desktop,'roommate');
  assert.equal(flatmateScene(desktop),undefined);
  desktop.month+=6;
  assert.equal(flatmateScene(desktop).kind,'flatmate');
  const s=tenant(4);
  answer(s,'share');
  s.month+=6;
  answer(s,'home');
  s.turnBite=0;
  s.flags.roommate=true;
  s.scheduled.push({id:'roommate',week:62});
  const quote=commitRelocation(s);
  s.month=quote.moveMonth;
  assert.ok(processRelocation(s));
  assert.equal(s.housing.rentDelta,0);
  assert.equal(s.flags.roommate,undefined);
  assert.equal(s.lifeCooldowns.roommate,undefined);
  assert.ok(!s.scheduled.some(e=>e.id==='roommate'));
  s.month+=3;
  assert.equal(flatmateScene(s),undefined);
});

test('one household issue has real costs and an earned favor can be collected once',()=>{
  try {
    for (const [seed,key] of [[1,'power'],[2,'guest'],[4,'keys'],[11,'wall']]) {
      const s=tenant(seed);
      answer(s,'share');
      s.month+=6;
      const scene=flatmateScene(s);
      assert.equal(scene.key,key);
      const before=structuredClone(s);
      for (const {id} of scene.options) {
        const draft=structuredClone(s);
        const p=answer(draft,id);
        const bills={pay:-46,compare:-12,split:18,plugs:-8};
        assert.equal(balance(draft)-balance(s),bills[id]||0);
        if(id==='home' || id==='compare') assert.ok(draft.turnBite>0);
        if(id==='plugs') assert.ok(draft.player.stats.health<s.player.stats.health);
        for(const lang of ['en','zh']) {
          setAppLanguage(lang);
          const v=flatmateView(s,scene);
          assert.equal(v.title,flatmateName(p));
          assert.ok(v.labels[id]);
          if(bills[id]) assert.ok(JSON.stringify(v.labels[id]).includes('$'+Math.abs(bills[id])));
          for(const text of [v.title,v.body,entryText(draft,draft.history[p.note])]) {
            assert.equal(/[\u4e00-\u9fff]/.test(text),lang==='zh',text);
          }
        }
        draft.turnBite=0;
        draft.month++;
        assert.equal(flatmateScene(draft),undefined);
        draft.month++;
        if(id!=='home') assert.equal(flatmateScene(draft),undefined);
        else {
          assert.equal(flatmateScene(draft).key,'favor');
          const laundry=structuredClone(draft);
          const hope=laundry.player.stats.hope;
          answer(laundry,'laundry');
          assert.ok(laundry.player.stats.energy>draft.player.stats.energy);
          assert.ok(laundry.player.stats.hope>hope);
          answer(draft,'dinner');
          assert.equal(balance(draft)-balance(s),14);
          draft.month++;
          assert.equal(flatmateScene(draft),undefined);
        }
      }
      assert.deepEqual(s,before);
    }
  } finally {setAppLanguage('en');}
});

test('the actual story keeps the shared rent and the key favor across saves and languages',()=>{
  let s=enterJourney(prepareRun(drawApplicant(8)));
  const visited=[];
  for(let i=0;i<60;i++) {
    const scene=journeyMoment(s);
    const housing=['lease','flatmate'].includes(scene.kind);
    const id=scene.kind==='lease'?'share':scene.options[0].id;
    const prior=s;
    s=choosePage(s,id);
    if(!housing) continue;
    visited.push(scene.key);
    s=JSON.parse(JSON.stringify(s));
    assert.ok(validRun(s));
    const p=s.journey.pages.at(-1);
    try {
      for(const lang of ['zh','en']) {
        setAppLanguage(lang);
        assert.equal(historyTitle(s,p),chapterView(prior,scene).title);
        assert.equal(consequence(s,p),entryText(s,s.history[p.note]));
      }
    } finally {setAppLanguage('en');}
    if(scene.key==='favor') break;
  }
  assert.deepEqual(visited,['lease','keys','favor']);
  assert.equal(s.ledger.rent,s.program.rent-420);
});
