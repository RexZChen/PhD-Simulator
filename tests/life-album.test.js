import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { errandMenu,orderErrand } from '../src/engine/errands.js';
import { emptyMeta,saveRun,loadSave } from '../src/engine/save.js';
import { exportBackup,importBackup,previewBackup } from '../src/engine/backup.js';
import { trialStorage } from '../src/dev/chapters.js';
import { planToken } from '../src/data/agenda.js';
import { setPlan } from '../src/engine/agenda.js';
import { progressCampus } from '../src/engine/campus.js';
import { startRoutine,routineToken } from '../src/engine/routines.js';
import { stampGroups,lifeCards,lifeIds,groupIds,lifeStampsFor,validLifeCollection,stampCount } from '../src/data/life-album.js';
import { esc } from '../src/ui/helpers.js';
import { album,stampDesign,chosenSeal,foundStamps } from '../src/ui/album.js';
import { dashView } from '../src/ui/dashbox.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { stampIds } from '../src/data/album.js';

const s=readUntil(1,'lab1'),live=pick(s,'check',{cinema:true,paperWork:true});
const book=(s,id,slot=2,store)=>setPlan(s,{turn:planToken(s),week:0,day:1,slot,id,store});
const buy=(s,id)=>orderErrand(s,errandMenu(s).find(o=>o.id===id));

test('six tabs, unique IDs, every secret has a bilingual clue and no locked title or artwork in the DOM',()=>{
  const keys=Object.keys(stampGroups).flatMap(groupIds);
  assert.equal(keys.length,stampCount);
  assert.equal(new Set(keys).size,70);
  assert.equal(lifeIds.length,50);
  assert.equal(lifeIds.filter(k=>lifeCards[k].hint).length,20);
  assert.deepEqual(groupIds('paper'),stampIds);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      for(const id of keys) {
        const {title,path}=stampDesign(id);
        assert.ok(title && path && !String(path).includes('undefined'));
        if(!lifeCards[id]?.hint) continue;
        const {group,hint}=lifeCards[id];
        const shown=album(live,emptyMeta(),[],id,group);
        assert.ok(shown.includes(esc(hint[lang==='zh'?1:0])),id);
        assert.ok(shown.includes('???'));
        assert.ok(!shown.includes('>'+title+'<'));
        assert.doesNotMatch(shown,/undefined|NaN/);
        const got=album(live,{...emptyMeta(),lifeStamps:[id]},[],id,group,[id]);
        assert.ok(got.includes(esc(title)));
        assert.match(got,/journey-seal/);
        assert.ok(foundStamps([id]).includes(esc(title)));
      }
    }
  } finally {setAppLanguage('en');}
});

test('only receipts count. Browsing, canceled groceries and a sealed decision award nothing',()=>{
  const base=lifeStampsFor(live);
  assert.deepEqual(base,[]);
  dashView(live,{dashTab:'meal'});
  const reserved=book(live,'groceries',2,'trader');
  assert.deepEqual(lifeStampsFor(reserved),base);
  const canceled=progressCampus(book(reserved,'clear'),{day:1,minute:1260});
  assert.deepEqual(lifeStampsFor(canceled),base);
  const complete=progressCampus(book(book(reserved,'shift',0),'break',1),{day:1,minute:1260});
  for(const key of ['clockIn','basket','fullDay']) assert.ok(lifeStampsFor(complete).includes(key),key);
  const seal=readUntil(newJourney(prepareRun(drawApplicant(4))),'paper');
  assert.deepEqual(lifeStampsFor(seal),[]);
  assert.equal(saveRun(trialStorage(),seal,emptyMeta()).meta.lifeStamps,undefined);
});

test('repeating a real Trader Jokes trip earns a tote, four seasons and a later-term stamp',()=>{
  const scheduled=book(s,'groceries',2,'trader');
  const weekly=startRoutine(scheduled,{month:0,day:1,slot:2,every:'week',turn:routineToken(scheduled)}).run;
  assert.ok(!lifeStampsFor(weekly).includes('tinyBag'));
  const term=readUntil(weekly,(s,m)=>s.month>6 || m.kind==='end');
  const keys=lifeStampsFor(term);
  assert.ok(keys.includes('tinyBag'));
  assert.ok(keys.includes('sameAgain'));
  assert.equal(keys.includes('quarterly'),false);
  // Summer has no automatic course timetable. Make the summer trip by hand.
  const summer={...term,journey:{...term.journey,purchases:[{month:10,id:'basket-trader'}]}};
  assert.ok(lifeStampsFor(summer).includes('quarterly'));
});

test('delivery stamps are retained across lives but never earn paper rewards or leak an unearned favorite',()=>{
  const shop=buy(live,'zoom.grocery.trader');
  const keys=lifeStampsFor(shop);
  assert.ok(keys.includes('emptyPorch') && keys.includes('toDoor'));
  assert.ok(!keys.includes('basket'));
  const storage=trialStorage(),earned=saveRun(storage,shop,emptyMeta()).meta;
  assert.equal(earned.paperStamps,undefined);
  assert.deepEqual(earned.lifeStamps,keys);
  earned.yearSeal='emptyPorch';
  assert.match(chosenSeal(earned),/emptyPorch/);
  const second=saveRun(storage,shop,earned);
  assert.ifError(second.error);
  assert.deepEqual(second.meta.lifeStamps,keys);
  const restart=newJourney(prepareRun(drawApplicant(8)));
  assert.deepEqual(lifeStampsFor(restart),[]);
  assert.ifError(saveRun(storage,restart,second.meta).error);
  const backup=exportBackup(storage);
  assert.ifError(backup.error);
  const next=trialStorage();
  assert.ifError(importBackup(next,backup.text).error);
  assert.equal(loadSave(next).meta.yearSeal,'emptyPorch');
  for(const edit of [{lifeStamps:null},{lifeStamps:['basket','basket']},{lifeStamps:['oops']},
    {lifeStamps:['accept']},{yearSeal:'accept'},{yearSeal:'tinyBag'},{yearSeal:'constructor'}]) {
    const data=JSON.parse(backup.text);
    Object.assign(data.data.meta,edit);
    assert.ok(!validLifeCollection(data.data.meta));
    assert.ok(previewBackup(JSON.stringify(data)).error);
  }
  assert.equal(scene(shop).kind,'campus');
});

test('a returning speaker can collect by city or by three distinct editions of an annual meeting',()=>{
  const visit=(cityId,month,venue='CSCWhy',grade='good')=>({cityId,month,venue,grade});
  const unlocked=(...trips)=>lifeStampsFor({...s,month:72,journey:{...s.journey,trips}}).includes('returning');
  const first=visit('yokohama',25),second=visit('mexicocity',49),third=visit('sandiego',61);
  assert.ok(unlocked(first,visit('yokohama',46,'CHIll')));
  assert.ok(unlocked(first,second,third));
  assert.ok(!unlocked(first,second));
  assert.ok(!unlocked(first,second,visit('sandiego',49)));
  assert.ok(!unlocked(first,second,visit('seoul',61,'UISTed')));
  assert.ok(!unlocked(first,second,visit('sandiego',61,'CSCWhy','remote')));
  assert.ok(!unlocked(...[first,second,third].map(v=>({...v,venue:'Workshop on Almost Working'}))));
});
