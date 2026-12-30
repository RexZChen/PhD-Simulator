import test from 'node:test';
import assert from 'node:assert/strict';
import { start, readUntil, pick, scene } from './reader-helpers.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { canDelegate, delegateApplications } from '../src/engine/application-pass.js';
import { emptyMeta, loadSave, saveRun, validRun } from '../src/engine/save.js';
import { applicantTrack } from '../src/ui/reader-progress.js';
import { delegateButton, delegationReceipt, filingFee } from '../src/ui/application-pass.js';
import { rewind } from '../src/ui/rewind.js';

function finish(flow) {
  let step;
  do step=flow.next(); while(!step.done);
  return step.value;
}
const delegate=(s,settings)=>finish(delegateApplications(s,scene(s).token,settings));

test('only the four named decisions accept a current token, never the first decision or a sealed letter',()=>{
  const ready=readUntil(1,'statement'),m=scene(ready),before=structuredClone(ready);
  assert.ok(canDelegate(ready,m));
  assert.match(applicantTrack(ready,m),/journey-auto-apply/);
  assert.throws(()=>finish(delegateApplications(ready)));
  assert.throws(()=>finish(delegateApplications(ready,scene(start(1)).token)));
  assert.equal(canDelegate(ready,{...m,options:[{id:'new'}]}),false);
  assert.equal(canDelegate({...ready,event:'fee'},m),false);
  const call=readUntil(1,'interview');
  assert.equal(canDelegate(call,{...scene(call),key:'new-question'}),false);
  const gift=start(1);
  gift.deskNote={id:1,from:'Last student',kept:false};
  for(const s of [gift,start(1),delegate(ready),readUntil(1,'offer'),readUntil(16,'again'),readUntil(1,'friday')]) {
    assert.equal(canDelegate(s,scene(s)),false);
    assert.equal(delegateButton(s,scene(s)),'');
    assert.throws(()=>delegate(s));
  }
  assert.deepEqual(ready,before);
});

test('both priorities use ordinary playable answers, including interviews, with identical outcomes and RNG',()=>{
  const fees=new Set(),counts=new Set(),writers=new Set();
  for(const route of ['topic','rent']) for(const seed of [1,2,4,11,13,16]) {
    const ready=pick(start(seed),route),before=structuredClone(ready);
    const settings={pace:seed%2?'quick':'story',buddyEnabled:seed%2===0};
    const result=delegate(ready,settings);
    assert.deepEqual(ready,before);
    assert.ok(validRun(result));
    assert.equal(scene(result).kind,'letters');
    assert.ok(result.applications.every(a=>!a.opened));
    const pages=result.journey.pages.slice(1);
    assert.equal(pages[0].choice,route==='rent'?'friend':'specific');
    assert.equal(pages[1].paid,ready.player.stats.money-result.player.stats.money);
    fees.add(pages[1].paid);
    writers.add(pages[1].choice);
    counts.add(result.applications.filter(a=>a.interview).length);
    let manual=ready;
    for(const page of pages) {
      assert.equal(page.delegated,true);
      assert.equal(scene(manual).kind,page.kind);
      manual=pick(manual,page.choice,settings);
    }
    for(const page of result.journey.pages) delete page.delegated;
    assert.deepEqual(result,manual);
  }
  assert.deepEqual([...fees].sort((a,b)=>a-b),[0,540,615]);
  assert.ok(counts.has(0) && counts.has(1) && counts.has(2));
  assert.equal(writers.size,2);
});

test('a bilingual fee quote and a single receipt survive saving without revealing outcomes',()=>{
  const writer=readUntil(11,'writer');
  assert.equal(filingFee(writer),'Up to $615');
  const waived=structuredClone(writer);
  waived.prep.waivers=true;
  assert.equal(filingFee(waived),'Up to $0');
  const after=delegate(writer);
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(saveRun(storage,after,emptyMeta()).error,null);
  const saved=loadSave(storage).run;
  assert.deepEqual(saved.journey.pages,after.journey.pages);
  const paid=writer.player.stats.money-saved.player.stats.money;
  const receipt=delegationReceipt(saved);
  assert.ok(receipt.includes('$'+paid));
  assert.equal(delegationReceipt(pick(saved,'one')),'');
  assert.equal(delegationReceipt(readUntil(11,'letters')),'');
  const publicInfo={phase:saved.phase,journey:{pages:saved.journey.pages}};
  assert.equal(delegationReceipt(publicInfo),receipt);
  try {
    setAppLanguage('zh');
    assert.match(delegateButton(writer,scene(writer)),/费用最多 \$615/);
    assert.ok(delegationReceipt(publicInfo).includes('花了 $'+paid));
    assert.match(delegationReceipt(publicInfo),/拆信得你来/);
  } finally {setAppLanguage('en');}
});

test('mid-call and second-cycle delegation preserve earlier replies, with no second filing charge',()=>{
  for(const s of [pick(readUntil(1,'interview'),'pitch'),readUntil(13,'reuse'),pick(pick(readUntil(16,'again'),'next'),'topic')]) {
    const first=s.journey.pages.length;
    assert.doesNotMatch(delegateButton(s,scene(s)),/\$/);
    const after=delegate(s);
    assert.equal(scene(after).kind,'letters');
    assert.deepEqual(after.journey.pages.slice(0,first),s.journey.pages);
    if(scene(s).kind==='reuse') assert.equal(after.journey.pages[first].choice,'same');
    assert.equal(after.player.stats.money,s.player.stats.money);
    assert.match(delegationReceipt(after),/1 interview\./);
    assert.doesNotMatch(delegationReceipt(after),/\$/);
    assert.ok(after.applications.every(a=>!a.opened));
  }
});

test('an unexpected interruption stops filing without answering it or charging for unsent applications',()=>{
  const ready=readUntil(11,'statement');
  ready.eventQueue.push('union_meeting');
  const after=delegate(ready);
  assert.equal(scene(after).kind,'event');
  assert.equal(after.event,'union_meeting');
  assert.equal(after.applications.length,1);
  assert.equal(ready.player.stats.money-after.player.stats.money,90);
  assert.match(delegationReceipt(after),/1 filed for \$90\.$/);
  assert.equal(canDelegate(after,scene(after)),false);
  assert.ok(validRun(after));
});

test('a yearbook replay retains delegated pages and stops before opening the same mail',()=>{
  const sealed=delegate(readUntil(1,'statement'));
  const end=readUntil(sealed,'end');
  const back=finish(rewind(end,0,sealed.journey.pages.length));
  assert.deepEqual(back.journey.pages,sealed.journey.pages);
  assert.equal(scene(back).kind,'letters');
  assert.equal(back.rng,sealed.rng);
  assert.equal(delegationReceipt(back),delegationReceipt(sealed));
  const invalid=structuredClone(back);
  invalid.journey.pages[0].delegated=true;
  assert.equal(validRun(invalid),false);
});
