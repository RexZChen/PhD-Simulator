import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { newJourney } from '../src/engine/journey.js';
import { redraw } from '../src/engine/redraw.js';
import { validRun,emptyMeta,saveRun,loadSave } from '../src/engine/save.js';
import { exportBackup,importBackup,previewBackup } from '../src/engine/backup.js';
import { purchase,shelf,canShop } from '../src/engine/pocket.js';
import { stampsFor,validStamps,lastDecisions,revealedPapers,canWear,stampIds,paperBests,validBests } from '../src/data/album.js';
import { itemPrice,counter } from '../src/data/pocket.js';
import { album,nextLifeGoal,stampTarget } from '../src/ui/album.js';
import { newBest } from '../src/ui/decision-reveal.js';
import { rewind } from '../src/ui/rewind.js';
import { journeyScreen } from '../src/ui/journey.js';

const fresh=(seed=1,count)=>newJourney(prepareRun(drawApplicant(seed)),{},count);
const storage=()=>{let value=null;return {getItem:()=>value,setItem:(_,text)=>{value=text;}};};
const drain=it=>{let step;do step=it.next();while(!step.done);return step.value;};
const open=(s,opts)=>pick(s,'open',opts);
const buy=(s,id)=>purchase(s,{turn:scene(s).token,id});

test('the first envelope is real even on Quick. No stamp, animation, or different preview betrays a decision',()=>{
  const s=readUntil(fresh(),'paper'),disk=storage(),meta=emptyMeta();
  assert.equal(s.journey.pace,'quick');
  assert.equal(revealedPapers(s).length,0);
  assert.deepEqual(stampsFor(s),[]);
  assert.deepEqual(lastDecisions(s),[]);
  assert.equal(saveRun(disk,s,meta).meta.paperStamps,undefined);
  assert.equal(saveRun(disk,s,meta).meta.paperBests,undefined);
  const target=stampTarget(scene(s),meta,s);
  const html=album(s,meta);
  const changed=structuredClone(s);
  scene(changed).info[0].file.outcome='Reject';
  assert.equal(stampTarget(scene(changed),meta,changed),target);
  assert.equal(album(changed,meta),html);
  assert.deepEqual(stampsFor(changed),[]);
  const next=open(s);
  assert.equal(lastDecisions(next)[0].project.id,scene(s).info[0].project.id);
  assert.equal(lastDecisions(next)[0].file.outcome,scene(s).info[0].file.outcome);
  assert.ok(stampsFor(next).includes('accept'));
  assert.ok(stampsFor(next).includes('clean'));
  assert.ok(validRun(next));
});

test('manually opening mail keeps Quick for everything else and survives a full rewind',()=>{
  const first=readUntil(fresh(),'paper');
  const manual=open(first,{handMail:true});
  assert.equal(manual.journey.pace,'quick');
  assert.equal(manual.journey.pages.at(-1).handMail,true);
  let s=manual,second=false;
  while(s.phase!=='ending') {
    const m=scene(s);
    if(m.kind==='paper') second=true;
    const o=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
    s=pick(s,o.id,{handMail:true});
    assert.ok(s.journey.pages.length<150);
  }
  assert.ok(second);
  const at=s.journey.pages.findLastIndex(p=>p.mode&8);
  const draft=drain(rewind(s,0,at));
  assert.equal(draft.rng,s.journey.pages[at].rng);
  assert.deepEqual(draft.journey.pages.filter(p=>p.kind==='paper'),s.journey.pages.slice(0,at).filter(p=>p.kind==='paper'));
  assert.ok(validRun(draft));
});

test('the album persists across draws, does not double count a reload, and exports with its cosmetic',()=>{
  const s=open(readUntil(fresh(),'paper')),store=storage();
  const first=saveRun(store,s,emptyMeta()).meta;
  assert.ok(canWear(first,'sprout'));
  assert.equal(canWear(first,'cosmos'),false);
  assert.equal(canWear(first,'<svg>'),false);
  first.settings.headwear='sprout';
  const stamped=saveRun(store,s,first).meta;
  assert.deepEqual(stamped.paperStamps,first.paperStamps);
  assert.equal(stamped.paperBests.wins,1);
  assert.deepEqual(stamped.paperBests,first.paperBests);
  const draw=fresh(11,stamped.paperStamps.length);
  assert.equal(saveRun(store,draw,stamped).error,null);
  assert.deepEqual(loadSave(store).meta.paperStamps,first.paperStamps);
  const backup=exportBackup(store);
  assert.equal(backup.error,null);
  const next=storage();
  assert.equal(importBackup(next,backup.text).error,null);
  assert.equal(loadSave(next).meta.settings.headwear,'sprout');
  assert.deepEqual(loadSave(next).meta.paperStamps,stamped.paperStamps);
  assert.deepEqual(loadSave(next).meta.paperBests,stamped.paperBests);
  for(const records of [null,{wins:1,streak:3},{wins:2,streak:1,first:-1},{wins:1.2,streak:1}]) {
    const data=JSON.parse(backup.text);
    data.data.meta.paperBests=records;
    assert.equal(validBests(records),false);
    assert.ok(previewBackup(JSON.stringify(data)).error);
  }
  for(const ids of [[...stampIds,'invalid'],[1],['elite','elite'],null]) {
    const data=JSON.parse(backup.text);
    data.data.meta.paperStamps=ids;
    assert.equal(validStamps(ids),false);
    assert.ok(previewBackup(JSON.stringify(data)).error);
  }
});

test('records take each best from one life, never concatenate streaks and offer a goal after the final stamp',()=>{
  const paper=(decided,outcome='Accept')=>({file:{outcome,decided}});
  const a=paperBests([paper(8),paper(12),paper(13,'Reject'),paper(14),paper(15)]);
  assert.deepEqual(a,{first:9,wins:4,streak:2});
  const b=paperBests([paper(7),paper(9,'Desk Reject'),paper(10)],a);
  assert.deepEqual(b,{first:8,wins:4,streak:2});
  assert.equal(newBest(a,b),'first');
  const c=paperBests([paper(8),paper(12),paper(13,'Oral')],b);
  assert.deepEqual(c,{first:8,wins:4,streak:3});
  assert.equal(newBest(b,c),'streak');
  assert.equal(newBest(c,paperBests([],c)),'');
  assert.match(nextLifeGoal({paperStamps:stampIds,paperBests:c}),/5/);
  assert.match(nextLifeGoal({paperStamps:stampIds.slice(0,15)}),/data-id="sweep"/);
  assert.equal(nextLifeGoal({}),'');
});

test('the same submission can earn a comeback stamp. A later loss does not remove a prior sweep',()=>{
  const file=outcome=>({outcome,venueId:'workshop',month:1,decided:2});
  const project=(id,...outcomes)=>({kind:'main',id,submissionHistory:outcomes.map(file)});
  const s={projects:[project('a','Reject','Accept'),project('b','Reject','Reject','Oral')]};
  assert.deepEqual(stampsFor(s),['accept','reject','comeback','early','tenacious','oral']);
  const run={projects:[project('a','Accept'),project('b','Accept'),project('c','Accept'),project('d','Reject')]};
  assert.ok(stampsFor(run).includes('sweep'));
  run.projects[0].prior=true;
  assert.equal(stampsFor(run).includes('sweep'),false);
});

test('starter vouchers use a frozen balance, charge zero once, and replay at the same price',()=>{
  for(const [id,n] of [['bowl',3],['compute',6],['mock',10]]) {
    const item=counter.find(x=>x.id===id);
    assert.equal(itemPrice(fresh(1,n-1),item),item.price);
    assert.equal(itemPrice(fresh(1,n),item),0);
    assert.equal(itemPrice(fresh(1,n),item,[{id}]),item.price);
  }
  const draw=fresh(1,10);
  assert.equal(redraw(draw,scene(draw).token,null,2).journey.starterStamps,10);
  const s=readUntil(draw,'friday');
  const broke=structuredClone(s);broke.player.stats.money=0;
  assert.equal(canShop(broke),true);
  assert.equal(shelf(broke).items.find(o=>o.item.id==='bowl').item.price,0);
  assert.match(journeyScreen(broke,{screen:'game'},emptyMeta(),[]),/Free|免单/);
  const next=buy(s,'bowl');
  assert.equal(next.player.stats.money,s.player.stats.money);
  assert.equal(next.journey.purchases[0].price,0);
  assert.ok(validRun(next));
  assert.throws(()=>buy(next,'bowl'));
  const forged=structuredClone(next);
  forged.journey.starterStamps=2;
  assert.equal(validRun(forged),false);
  const end=readUntil(next,'end');
  const at=end.journey.pages.findLastIndex(p=>p.mode&8);
  const draft=drain(rewind(end,0,at));
  assert.deepEqual(draft.journey.purchases,end.journey.purchases);
  assert.equal(draft.journey.starterStamps,10);
  assert.ok(validRun(draft));
});
