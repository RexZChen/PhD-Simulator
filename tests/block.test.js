import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { blockBudget,carPrice,carMonthly,rentalMonthly,rentalMonths } from '../src/data/transport.js';
import { blockScene,playBlock } from '../src/engine/block.js';
import { monthlyBudget,monthlyLedger } from '../src/engine/life.js';
import { setbackScene } from '../src/engine/setbacks.js';
import { drawApplicant,entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney,journeyMoment,choosePage,leaveJourney } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { blockName,blockView } from '../src/ui/block-scenes.js';
import { chapterView,consequence,historyTitle } from '../src/ui/chapter.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function student(seed=1,id='cornbelt',month=9) {
  const s=candidate(1);
  s.seed=seed;
  s.program.id=id;
  s.story={choices:[0],tablePeer:s.peers[0].id,route:'research'};
  s.journey={active:true,pages:[],rhythm:'people'};
  s.player.stats.money=6000;
  s.debt=0;
  s.month=month;
  s.milestones.prelimMonth=20;
  s.milestones.proposalMonth=35;
  return s;
}

function answer(s,id) {
  const m=blockScene(s);
  assert.ok(m?.options.some(o=>o.id===id),id+' unavailable on '+m?.key);
  const p={kind:m.kind,key:m.key,choice:id,month:s.month};
  const before=s.rng;
  playBlock(s,p);
  assert.equal(s.rng,before);
  assert.equal(s.month,p.month);
  assert.ok(entryText(s,s.history[p.note]));
  s.journey.pages.push(p);
  return p;
}

const shop=()=>{
  const s=student();
  answer(s,'bus');
  s.month+=2;
  return s;
};

test('geography, outstanding debt and old bus choices matter before a commute is offered',()=>{
  const s=student(),old='firstyear_life_bus_schedule';
  assert.equal(blockScene(s).key,'loop');
  assert.equal(blockScene(student(2,'wiscornsin')).key,'transfer');
  assert.equal(blockScene(student(1,'columbiad')),undefined);
  const normal={mode:null,monthly:0,commute:0};
  assert.deepEqual(blockBudget(s),normal);
  for(const other of [
    {journey:undefined},{month:2},{month:14},{pendingRelocation:{}},{turnBite:.15},
    {eventQueue:['halloween']},{program:{...s.program,country:'CA'}},{flags:{remoteTerm:true}},
    {seen:{[old]:1}},{scheduled:[{id:old}]},{history:[{i18n:{ev:old,ch:'car'}}]},
    {journey:{...s.journey,pages:[{kind:'event',key:old,choice:'car',month:5}]}},
    {journey:{...s.journey,pages:[{kind:'lease',month:8}]}},
  ]) {
    const here={...s,...other};
    assert.equal(blockScene(here),undefined);
    assert.deepEqual(blockBudget(here),normal);
  }
  s.debt=s.player.stats.money-carPrice;
  assert.deepEqual(blockScene(s).options.map(o=>o.id),['bus','rent']);
  assert.throws(()=>playBlock(s,{kind:'ride',key:'loop',choice:'buy'}));
  s.player.stats.money=100;
  assert.match(blockView(s,blockScene(s)).labels.rent[1],/credit/);
  const before=s.debt;
  answer(s,'rent');
  assert.equal(s.debt-before,rentalMonthly-100);
});

test('the first bill lands once, followed by three rental bills or continuing ownership costs',()=>{
  for(const choice of ['buy','rent','bus']) {
    const s=student();
    const ordinary=monthlyBudget(s).other;
    const before=s.player.stats.money;
    const ride=answer(s,choice);
    assert.equal(ride.ref,s.program.id);
    const paid=before-s.player.stats.money;
    assert.equal(paid,{buy:carPrice,rent:rentalMonthly,bus:0}[choice]);
    s.journey.active=false;
    let total=paid;
    for(let i=1;i<=rentalMonths+1;i++) {
      s.month++;
      const current=monthlyLedger(s).other-ordinary;
      assert.equal(current,choice==='buy'?carMonthly:choice==='rent' && i<rentalMonths?rentalMonthly:0);
      total+=current;
    }
    if(choice==='rent') assert.equal(total,rentalMonthly*rentalMonths);
    assert.equal(blockBudget(s).commute,choice==='buy'?0:2);
    s.program.id='wiscornsin';
    assert.equal(blockBudget(s).mode,choice==='buy'?'buy':null);
    s.program.id=ride.ref;
    s.relocationHistory=[{status:'completed',resolvedMonth:ride.month+1}];
    assert.equal(blockBudget(s).mode,choice==='buy'?'buy':null);
  }
});

test('a bus pass, a rental and a car give different versions of the same transport setback',()=>{
  for(const seed of [20,26]) {
    const s=student(seed,'cornbelt',42);
    assert.equal(setbackScene(s).key,seed===20?'car':'bus');
    assert.equal(setbackScene(s).info.own,false);
    const p={kind:'ride',ref:s.program.id,month:40,choice:'rent'};
    s.journey.pages.push(p);
    assert.equal(setbackScene(s),undefined);
    p.choice='buy';
    assert.equal(setbackScene(s).key,'car');
    assert.equal(setbackScene(s).info.own,true);
    p.choice='bus';
    assert.equal(setbackScene(s).info.own,false);
  }
});

test('the person who made room in the car asks for a rehearsal and remembers the answer',()=>{
  const s=shop(),driver=s.peers[0],before=driver.bond;
  const p=answer(s,'ask');
  assert.equal(p.ref,driver.id);
  assert.equal(p.result,'lift');
  assert.equal(driver.bond,before+4);
  s.month+=2;
  s.story.tablePeer=s.peers[1].id;
  assert.equal(blockScene(s).key,'return');
  assert.equal(blockScene(s).info.id,driver.id);
  for(const id of ['listen','dinner','pass']) {
    const t=structuredClone(s);
    assert.equal(answer(t,id).ref,driver.id);
    assert.equal(t.peers[0].bond,driver.bond+{listen:8,dinner:5,pass:-2}[id]);
    if(id==='listen') assert.equal(t.player.skills.communication,s.player.skills.communication+3);
    if(id==='dinner') assert.equal(t.player.stats.money,s.player.stats.money-14);
    t.month+=2;
    assert.equal(blockScene(t),undefined);
  }
  driver.status='remote';
  assert.equal(blockScene(s),undefined);
  driver.status='active';
  s.program.id='wiscornsin';
  assert.equal(blockScene(s),undefined);
});

test('no ride or no lift means no request for a return favor',()=>{
  for(const choice of ['buy','rent']) {
    const s=student();
    answer(s,choice);
    for(s.month=11;s.month<=36;s.month++) assert.equal(blockScene(s),undefined);
  }
  for(const choice of ['delivery','carry','ask']) {
    const s=shop();
    s.story.choices=[1];
    for(const w of [...s.peers,...s.labmates]) w.bond=11;
    const p=answer(s,choice);
    if(choice==='ask') assert.equal(p.result,'full');
    if(choice==='delivery') assert.equal(s.player.stats.money,6000-18);
    s.month+=2;
    assert.equal(blockScene(s),undefined);
  }
  const alone=shop();
  for(const w of [...alone.peers,...alone.labmates]) w.status='remote';
  assert.equal(blockScene(alone),undefined);
});

test('noise reports never offer a welfare check, and none of the responses promises quiet',()=>{
  const loud=student(23,'cornbelt',32);
  const quiet=student(48,'cornbelt',32);
  assert.equal(blockScene(loud).key,'noise');
  assert.throws(()=>playBlock(loud,{kind:'neighbor',key:'noise',choice:'check'}));
  assert.throws(()=>playBlock(loud,{kind:'neighbor',key:'help',choice:'check'}));
  for(const choice of ['manager','talk','report','avoid']) {
    const s=structuredClone(loud);
    assert.equal(answer(s,choice).result,'awake');
    assert.ok(s.player.stats.energy<loud.player.stats.energy);
    s.month+=2;
    assert.equal(blockScene(s),undefined);
    if(choice!=='avoid') assert.equal(answer(structuredClone(quiet),choice).result,'quiet');
  }
  loud.journey.pages.push({kind:'flatmate',key:'wall',month:12});
  assert.equal(blockScene(loud),undefined);
  const help=student(59,'cornbelt',32);
  const m=blockScene(help);
  assert.equal(m.key,'help');
  assert.match(blockView(help,m).body,/Help me/);
  assert.deepEqual(m.options.map(o=>o.id),['check','staff']);
  for(const choice of ['check','staff']) assert.equal(answer(structuredClone(help),choice).result,'reported');
  const hostile=student(8,'cornbelt',32);
  assert.equal(blockScene(hostile).key,'noise');
  const atDoor=structuredClone(hostile);
  assert.equal(answer(atDoor,'talk').result,'threat');
  assert.equal(answer(hostile,'manager').result,'awake');
  assert.ok(atDoor.player.hidden.stress>hostile.player.hidden.stress);
});

test('all six scenes and their receipts are bilingual, without changing the state during a read',async()=>{
  await loadLanguage('zh');
  const second=shop();
  answer(second,'ask');
  second.month+=2;
  try {
    for(const s of [student(),student(2,'wiscornsin'),shop(),second,student(23,'cornbelt',32),student(59,'cornbelt',32)]) {
      const m=blockScene(s),snapshot=structuredClone(s);
      setAppLanguage('en');
      const view=blockView(s,m);
      setAppLanguage('zh');
      const zh=blockView(s,m);
      assert.notEqual(view.body,zh.body);
      assert.equal(zh.title,blockName(m));
      assert.deepEqual(snapshot,s);
      for(const {id} of m.options) {
        assert.ok(view.labels[id] && zh.labels[id]);
        assert.notDeepEqual(view.labels[id],zh.labels[id]);
        const out=structuredClone(s);
        const p=answer(out,id),entry=out.history[p.note];
        setAppLanguage('zh');
        const translated=entryText(out,entry);
        setAppLanguage('en');
        assert.notEqual(translated,entryText(out,entry));
      }
    }
  } finally {setAppLanguage('en');}
});

test('the reader keeps the driver in the bookmark across a visit to desktop mode',()=>{
  let s=enterJourney(prepareRun(drawApplicant(1)),'story');
  const seen=[];
  for(let turn=0;turn<70 && s.phase!=='ending';turn++) {
    const m=journeyMoment(s);
    const choice=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    const next=choosePage(s,choice.id);
    if(m.kind==='ride' || m.kind==='groceries') {
      const p=next.journey.pages.at(-1);
      assert.equal(chapterView(s,m).title,historyTitle(next,p));
      assert.ok(consequence(next,p));
      assert.ok(validRun(next));
      seen.push(p);
      if(m.key==='shop') {
        leaveJourney(next);
        assert.equal(blockBudget(next).mode,'bus');
        s=enterJourney(next,'story');
        continue;
      }
      if(m.key==='return') break;
    }
    s=next;
  }
  assert.deepEqual(seen.map(p=>p.choice),['bus','ask','listen']);
  assert.equal(seen[1].ref,seen[2].ref);
});
