import test from 'node:test';
import { castText } from '../src/i18n/people.js';
import assert from 'node:assert/strict';
import { drawApplicant,entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney,journeyMoment,choosePage,leaveJourney,playPage } from '../src/engine/journey.js';
import { petScene,careForPet } from '../src/engine/pets.js';
import { companion,companions,replacement,vetFees } from '../src/data/pets.js';
import { monthlyBudget,monthlyLedger } from '../src/engine/life.js';
import { eligible,templateById,pushEvent,openNext,resolveChoice } from '../src/engine/events.js';
import { emptyMeta,validRun,saveRun,loadSave } from '../src/engine/save.js';
import { chapterView,consequence,historyTitle } from '../src/ui/chapter.js';
import { journeyScreen } from '../src/ui/journey.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function reach(seed,key,pet='dog') {
  let s=enterJourney(prepareRun(drawApplicant(seed)),'story');
  for(let turn=0;turn<115 && s.phase!=='ending';turn++) {
    const m=journeyMoment(s);
    if(m.key===key) return s;
    const id=m.kind==='roommate'?pet:m.key==='walk'?'friend':null;
    const answer=m.options.find(o=>o.id===id) ||
      m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,answer.id);
  }
  assert.fail('No '+key+' on route '+seed);
}

// Inspect the exact debit and the time reserved for the next turn before
// the reader advances through background work or a monthly pay cycle.
function settle(state,choice) {
  const s=structuredClone(state);
  const {kind,key,options}=petScene(s);
  assert.ok(options.some(o=>o.id===choice));
  const p={kind,key,choice,month:s.month};
  careForPet(s,p);
  s.journey.pages.push(p);
  assert.deepEqual([s.rng,s.month,s.week,s.day],[state.rng,state.month,state.week,state.day]);
  assert.ok(entryText(s,s.history[p.note]));
  assert.equal(historyTitle(s,p),chapterView(state,petScene(state)).title);
  assert.throws(()=>careForPet(s,p));
  return s;
}

test('one flyer gives a real choice, with one up-front fee and one monthly food charge',()=>{
  const s=reach(3,'roommate'),m=journeyMoment(s);
  assert.deepEqual(m.options.map(o=>o.id),['post','cat','dog']);
  const ordinary=monthlyBudget(s).food;
  for(const id of ['post','cat','dog']) {
    const pet=companions[id];
    const draft=settle(s,id);
    assert.equal(companion(draft),pet??null);
    assert.equal(s.player.stats.money-draft.player.stats.money,pet?.adoption||0);
    assert.equal(monthlyBudget(draft).food-ordinary,pet?.monthly||0);
    assert.ok(!(draft.flags.cat && draft.flags.dog));
    const n=choosePage(s,id);
    assert.ok(validRun(n));
    assert.equal(companion(n),pet??null);
    assert.throws(()=>playPage(n,m.token,id).next());
    leaveJourney(n);
    assert.equal(eligible(n,templateById.pet),false);
    assert.equal(petScene(n),undefined);
    n.month++;
    const plain=structuredClone(n);
    delete plain.flags.cat;
    delete plain.flags.dog;
    assert.equal(monthlyLedger(n).food-monthlyLedger(plain).food,pet?.monthly||0);
    if(!pet) {
      enterJourney(n);
      for(;n.month<=53;n.month++) assert.equal(petScene(n),undefined);
    }
  }
  assert.equal(companion(s),null);
});

test('an existing adoption, unaffordable month or other urgent scene cannot create a second pet',()=>{
  const s=reach(3,'roommate');
  for(const changes of [
    {month:5},{month:17},{event:'pet'},{seen:{pet:1}},{scheduled:[{id:'pet'}]},
    {leaveWeeks:1},{pendingRelocation:{}},{turnBite:.15},{crisis:{resolved:false}},
    {flags:{remoteTerm:true}},{trip:{}},{pendingTrip:{}},{summons:{}},{crunch:{type:'prelim'}},
    {player:{...s.player,stats:{...s.player.stats,money:649}}},
    {milestones:{...s.milestones,defenseMonth:s.month+1}},{story:{...s.story,mail:{open:false}}},
    {internship:{start:s.month,end:s.month+1}},
  ]) assert.equal(petScene({...s,...changes}),undefined);
  const dog=settle(s,'dog'),snapshot=structuredClone(dog);
  assert.throws(()=>careForPet(dog,{kind:'roommate',key:'roommate',choice:'cat'}));
  assert.deepEqual(dog,snapshot);
});

test('the first seven months also count from an adoption on the original desktop',()=>{
  const s=reach(3,'roommate');
  leaveJourney(s);
  s.month=14;
  pushEvent(s,'pet');
  openNext(s);
  resolveChoice(s,'adopt');
  assert.equal(s.history.at(-1).i18n.ev,'pet');
  assert.equal(companion(s),companions.cat);
  s.stage='plan';
  enterJourney(s);
  for(;s.month<21;s.month++) assert.equal(petScene(s),undefined);
  assert.equal(petScene(s).kind,'petCare');
  assert.equal(petScene(s).key,'monitor');
});

test('a cable and a monitor have different prices but both can wait or be borrowed',()=>{
  for(const [seed,key] of [[3,'monitor'],[7,'cable']]) {
    const s=reach(seed,key,'cat');
    const pet=s.journey.pages.find(p=>p.kind==='roommate');
    assert.equal(pet.choice,'cat');
    assert.ok(s.month>=pet.month+7);
    const paid=settle(s,'buy'),waiting=settle(s,'wait');
    const savings=x=>x.player.stats.money-x.debt;
    assert.equal(savings(s)-savings(paid),replacement[key]);
    assert.equal(savings(s),savings(waiting));
    assert.equal(waiting.turnBite,.14);
    const {info}=petScene(s);
    const friend=settle(s,'friend');
    assert.equal(friend.journey.pages.at(-1).ref,info.id);
    assert.ok(consequence(friend,friend.journey.pages.at(-1)).includes(info.name));
    assert.equal(savings(s),savings(friend));
    friend.month+=8;
    assert.equal(petScene(friend),undefined);
    s.peers.forEach(w=>w.status='remote');
    assert.deepEqual(petScene(s).options.map(o=>o.id),['buy','wait']);
    assert.throws(()=>careForPet(s,{kind:'petCare',key,choice:'friend'}));
    assert.doesNotMatch(journeyScreen(s,{screen:'game'},emptyMeta(),[]),/undefined|NaN/);
  }
});

test('dog care takes either time, $25 or a favor from a present, trusted peer',()=>{
  const s=reach(3,'walk'),m=petScene(s);
  assert.equal(companion(s),companions.dog);
  const late=settle(s,'walk'),paid=settle(s,'pay'),friend=settle(s,'friend');
  assert.equal(late.turnBite,.11);
  assert.equal(s.player.stats.money-paid.player.stats.money,25);
  const bond=x=>x.peers.find(p=>p.id===m.info.id).bond;
  assert.equal(bond(friend),Math.min(100,bond(s)+4));
  assert.equal(friend.journey.pages.at(-1).ref,m.info.id);
  assert.equal(s.player.stats.money,friend.player.stats.money);
  s.story.choices[0]=1;
  s.peers.forEach(w=>w.bond=10);
  assert.deepEqual(petScene(s).options.map(o=>o.id),['walk','pay']);
  assert.throws(()=>careForPet(s,{kind:'petCare',key:'walk',choice:'friend'}));
});

test('a vet visit waits for a free turn and the more expensive late slot protects the seminar',()=>{
  const s=reach(10,'vet');
  const walk=s.journey.pages.find(p=>p.kind==='petCare');
  assert.equal(walk.key,'walk');
  assert.ok(s.month>=walk.month+8);
  assert.equal(petScene({...s,turnBite:.29}),undefined);
  for(const [choice,time] of [['now',.24],['split',.1],['late',0]]) {
    const n=settle(s,choice);
    assert.equal(n.turnBite,time);
    assert.equal(s.player.stats.money-n.player.stats.money,vetFees[choice]);
    assert.equal(n.journey.pages.at(-1).ref,choice==='split'?petScene(s).info.id:undefined);
    n.month+=10;
    n.turnBite=0;
    assert.equal(petScene(n),undefined);
  }
  s.peers.forEach(p=>p.status='remote');
  assert.deepEqual(petScene(s).options.map(o=>o.id),['now','late']);
});

test('the same pet, caregiver and receipt survive save, translation and a desktop round trip',async()=>{
  await loadLanguage('zh');
  const s=reach(10,'vet');
  const m=journeyMoment(s);
  const snapshot=structuredClone(s);
  const en=chapterView(s,m);
  assert.equal(en.title,chapterView(s,journeyMoment(s)).title);
  assert.deepEqual(s,snapshot);
  const n=choosePage(s,'split');
  const p=n.journey.pages.at(-1);
  assert.ok(validRun(n));
  assert.equal(p.ref,m.info.id);
  const values=new Map();
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  assert.ok(!saveRun(storage,n,emptyMeta()).error);
  const restored=loadSave(storage).run;
  leaveJourney(restored);
  enterJourney(restored);
  assert.equal(companion(restored),companions.dog);
  assert.ok(validRun(restored));
  try {
    setAppLanguage('zh');
    const zh=chapterView(s,journeyMoment(s));
    assert.notEqual(zh.title,en.title);
    assert.equal(historyTitle(restored,p),zh.title);
    assert.ok(zh.labels.split.includes(castText(s,m.info.name)));
    const receipt=consequence(restored,p);
    assert.match(receipt,/大修.*204/);
    assert.ok(receipt.includes(castText(s,m.info.name)));
    const file=journeyScreen(restored,{screen:'game',readerPanel:'file'},emptyMeta(),[]);
    assert.match(file,/每天六点遛狗/);
    assert.match(file,/\$75/);
  } finally {setAppLanguage('en');}
  assert.match(consequence(restored,p),/Major.*\$204/);
});
