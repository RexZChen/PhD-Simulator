import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney, journeyMoment as scene, choosePage } from '../src/engine/journey.js';
import { setPlan, movePlan } from '../src/engine/agenda.js';
import { lockedAt, periodOf, plans, planAt, planToken } from '../src/data/agenda.js';
import { progressCampus } from '../src/engine/campus.js';
import { purchase } from '../src/engine/pocket.js';
import { appIdeas, appListings, appSlots, applyAppTask } from '../src/engine/app-work.js';
import { respond } from '../src/ui/phone.js';
import { saveRun, loadSave, emptyMeta, validRun } from '../src/engine/save.js';
import { clearProvenance } from '../src/i18n/index.js';
import { forks, rewind } from '../src/ui/rewind.js';

function reload(s) {
  const data=new Map();
  const disk={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.ok(validRun(s));
  assert.equal(saveRun(disk,s,emptyMeta()).error,null);
  const saved=loadSave(disk);
  assert.equal(saved.error,null);
  return saved.run;
}

const pick=(s,id,cinema=true)=>choosePage(s,id,{cinema,paperWork:true});
const book=(s,week,day,slot,id)=>setPlan(s,{turn:planToken(s),week,day,slot,id});
const posting=s=>appListings(s).find(a=>!a.gate.blocked && !a.sponsorBlocked);
function until(s,stop) {
  for(let i=0;i<260;i++) {
    const m=scene(s);
    if(stop(s,m)) return s;
    const next=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
    assert.ok(next,'Unexpected stop at '+m.key);
    s=pick(s,next.id);
  }
  assert.fail('No matching decision');
}

// Use one real transcript so each cutoff must reconstruct the same past.
function play() {
  // Match a fresh page load, even if a different test just rendered school
  // names and left translations in the in-memory provenance cache.
  clearProvenance();
  const start=newJourney(prepareRun(drawApplicant(1)));
  let s=until(start,(_,m)=>m.key==='lab1');
  s=book(s,0,1,0,'shift');
  s=book(s,0,4,2,'friend');
  const lab=book(s,4,1,2,'practice');
  const campus=pick(lab,'check');
  assert.equal(scene(campus).kind,'campus');
  s=progressCampus(campus,{day:1,minute:720});
  assert.equal(s.player.stats.money,campus.player.stats.money+44);
  s=purchase(s,{id:'bowl',turn:scene(s).token});
  assert.equal(s.player.stats.money,campus.player.stats.money+44-14);
  s=respond(s,{service:'outlook',id:'piano',turn:scene(s).token});
  s=movePlan(s,{turn:planToken(s),week:0,day:4,slot:2,toWeek:0,toDay:1,toSlot:1});
  s=book(s,0,1,2,'study');
  s=reload(progressCampus(s,{day:1,minute:960}));
  const [boost]=appIdeas(s,'slack');
  s=applyAppTask(s,{kind:'now',service:'slack',id:boost.idea.id,turn:boost.turn});
  const coffee=appSlots(s,'slack').find(a=>a.id==='coffee');
  s=applyAppTask(s,{...coffee,kind:'book',service:'slack'});
  s=book(s,0,2,2,'jobs');
  // The evening study session and next day's interview finish in one jump.
  s=progressCampus(s,{day:2,minute:1260});
  const course=pick(s,'go');
  assert.equal(scene(course).kind,'course');

  // Leave cinema off for one automatic stretch, then turn it back on.
  s=pick(pick(course,'class',false),'hold',false);
  s=until(s,(v,m)=>m.kind==='campus' && v.journey.live.day===1 &&
    [0,2].every(i=>!lockedAt(v,periodOf(v),1,i)) && posting(v));
  const w=periodOf(s);
  s=book(book(s,w,1,0,'break'),w,1,2,'friend');
  s=progressCampus(s,{day:1,minute:720});
  s=applyAppTask(s,{kind:'apply',service:'linkedin',id:posting(s).id,turn:scene(s).token});
  s=progressCampus(s,{day:1,minute:1260});
  const afterJob=until(s,(_,m)=>m.options.length>1);
  const end=reload(until(afterJob,v=>v.phase==='ending'));
  return {lab,campus,course,afterJob,end};
}

let sample;
const life=()=>sample??=play();
function replay(end,expected) {
  clearProvenance();
  const at=expected.journey.pages.length;
  assert.ok(forks(end).includes(at));
  const it=rewind(end,0,at);
  let step;
  do step=it.next(); while(!step.done);
  const restored=step.value;
  assert.ok(validRun(restored));
  assert.equal(scene(restored).token,scene(expected).token);
  assert.equal(restored.rng,expected.rng);
  assert.deepEqual(restored.history,expected.history);
  assert.deepEqual(restored.journey.pages,expected.journey.pages);
  assert.deepEqual(restored.journey.agenda,expected.journey.agenda);
  assert.deepEqual(restored.player,expected.player);
  assert.deepEqual(restored.journey.phone,expected.journey.phone);
  assert.deepEqual(restored.journey.purchases,expected.journey.purchases);
  assert.deepEqual(restored.journey.boosts,expected.journey.boosts);
  return restored;
}

test('rewinding before the film keeps original dates without granting later pay or moving the visit',()=>{
  const {lab,end}=life();
  const before=replay(end,lab);
  assert.equal(planAt(before,0,4,2).id,'friend');
  assert.equal(planAt(before,0,1,1),undefined);
  assert.ok(plans(before).every(a=>a.liveAt===undefined && a.note===undefined && !a.result));
});

test('campus receipts interleave with a purchase, email, rescheduled visit and app shortcut',()=>{
  const {lab,campus,course,end}=life();
  const back=replay(end,course);
  const [shift,visit,study,jobs,coffee,later]=plans(back);
  const page=campus.journey.pages.length;
  assert.equal(shift.page,lab.journey.pages.length);
  assert.equal(visit.page,page);
  assert.equal(planAt(back,0,4,2),undefined);
  assert.ok([shift,visit,study,jobs].every(a=>a.liveAt===page && a.result==='done'));
  const {purchases,phone,boosts}=back.journey;
  const order=[shift,purchases[0],phone.actions[0],visit,boosts[0],study,jobs];
  assert.deepEqual(order.map(a=>a.note),order.map((_,i)=>campus.history.length+i));
  assert.equal(coffee.id,'coffee');
  assert.equal(coffee.liveAt,undefined);
  assert.equal(coffee.result,'done');
  assert.equal(later.result,undefined);
  assert.equal(back.journey.live,undefined);
});

test('a later job application retains its hiring draw between two live blocks across a mode change',()=>{
  const {course,afterJob,end}=life();
  const back=replay(end,afterJob);
  const [application]=back.journey.phone.applications;
  const [morning,evening]=plans(back).filter(a=>a.liveAt===application.page);
  assert.ok(morning.note<application.note && application.note<evening.note);
  assert.equal(back.journey.pages[course.journey.pages.length+1].cinema,undefined);
  assert.equal(back.journey.pages[application.page].cinema,true);
  assert.deepEqual(back.jobs.apps,afterJob.jobs.apps);
});

test('swapping two campus receipts aborts rewind without changing the ending',()=>{
  const {end,course}=life();
  const damaged=structuredClone(end);
  const a=planAt(damaged,0,1,2),b=planAt(damaged,0,2,2);
  [a.note,b.note]=[b.note,a.note];
  const before=structuredClone(damaged);
  assert.throws(()=>replay(damaged,course),/no longer plays out the same way|无法原样重演/);
  assert.deepEqual(damaged,before);
});
