import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, readUntil, scene, start } from './reader-helpers.js';
import { oralModifier, oralStyle, questionCount, validAnswers } from '../src/data/oral.js';
import { lastPage } from '../src/data/journey.js';
import { dispatch, vivaModifier } from '../src/engine/game.js';
import { enterJourney, leaveJourney, pendingTransition, playPage } from '../src/engine/journey.js';
import { storyDispatch } from '../src/engine/story.js';
import { hardQuestion } from '../src/engine/rites.js';
import { emptyMeta, loadSave, readSlot, saveRun, validRun, writeSlot } from '../src/engine/save.js';
import { forkIndex, rewind } from '../src/ui/rewind.js';

const exam=key=>(s,m)=>m.kind==='exam' && m.key===key;
const attempts=s=>s.journey.pages.filter(p=>p.kind==='exam');
const storage=()=>{
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
};

test('all complete short orals have a bounded effect and exactly one final approach',()=>{
  assert.deepEqual(questionCount,{prelim:3,proposal:2,defense:2});
  assert.deepEqual(oralStyle,{b:'balanced',h:'honest',r:'bold',_:'balanced'});
  for(const [key,n] of Object.entries(questionCount)) {
    let codes=[''];
    for(let i=0;i<n;i++) codes=codes.flatMap(a=>Object.keys(oralStyle).map(b=>a+b));
    for(const code of codes) {
      for(const id of ['balanced','honest','bold','master'])
        assert.equal(validAnswers(key,id,code),oralStyle[code.at(-1)]===id);
      assert.ok(Math.abs(oralModifier(key,code))<=.04);
    }
    assert.equal(oralModifier(key),0);
    assert.equal(oralModifier(key,'b'.repeat(n)),0);
    assert.ok(oralModifier(key,'_'.repeat(n))<0);
  }
  assert.ok(oralModifier('prelim','hhb')>0);
  assert.ok(oralModifier('proposal','bb')>oralModifier('proposal','rb'));
});

test('an omitted oral stays neutral, including in quick mode. Explicit answers still work',()=>{
  for(const pace of ['story','quick']) {
    const s=readUntil(start(1,pace),exam('prelim'));
    const before=structuredClone(s);
    const skipped=pick(s,'balanced');
    const heard=pick(s,'balanced',{answers:'bbb'});
    assert.equal(Object.hasOwn(lastPage(skipped),'answers'),false);
    assert.equal(lastPage(heard).answers,'bbb');
    delete lastPage(heard).answers;
    assert.deepEqual(heard,skipped);
    assert.equal(pick(s,'balanced',{answers:'___'}).milestones.prelim,'pass');
    assert.deepEqual(s,before);
  }
});

test('the approach, exact answer count and exam page are checked at play and on load',()=>{
  const s=readUntil(1,exam('prelim')), token=scene(s).token;
  const heard=pick(s,'balanced',{answers:'bhb'});
  for(const answers of [null,4,{},['b','h','b'],'','bb','bbr','hbh','b_b_','bh\nb','b!b']) {
    assert.throws(()=>pick(s,'balanced',{answers}));
    const bad=structuredClone(heard);
    lastPage(bad).answers=answers;
    assert.equal(validRun(bad),false);
  }
  assert.throws(()=>playPage(heard,token,'balanced',{answers:'bbb'}).next());
  assert.throws(()=>pick(s,'master',{answers:'bbb'}));
  assert.equal(pick(s,'master').ending.id,'master');
  const other=start(1);
  assert.throws(()=>pick(other,scene(other).options[0].id,{answers:'bbb'}));
  for(const fields of [{kind:'petition'},{choice:'master'},{key:'proposal'},{phase:'prep'},{hard:true}]) {
    const bad=structuredClone(heard);
    Object.assign(lastPage(bad),fields);
    assert.equal(validRun(bad),false);
  }
  assert.ok(validRun(heard));
});

test('a close prelim can turn on a candid answer and rewind repeats that exact vote',()=>{
  const s=readUntil(77,exam('prelim'));
  const skipped=pick(s,'balanced'),heard=pick(s,'balanced',{answers:'hhb'});
  assert.equal(lastPage(skipped).ref,'conditional');
  assert.equal(lastPage(heard).ref,'pass');
  for(const key of ['grade','result','rng','value']) assert.equal(lastPage(skipped)[key],lastPage(heard)[key]);
  const end=readUntil(heard,'end'),at=forkIndex(end);
  assert.ok(at>=heard.journey.pages.length);
  const flow=rewind(JSON.parse(JSON.stringify(end)));
  let step=flow.next();
  while(!step.done) step=flow.next();
  const back=step.value;
  assert.ok(validRun(back));
  assert.equal(back.rng,end.journey.pages[at].rng);
  assert.deepEqual(attempts(back),end.journey.pages.slice(0,at).filter(p=>p.kind==='exam'));
  assert.deepEqual(attempts(back)[0],attempts(heard)[0]);
});

test('a second hearing owns its answers, while a publication petition has no oral',()=>{
  const s=readUntil(16,exam('proposal'));
  assert.equal(lastPage(pick(s,'balanced')).ref,'pass');
  const first=pick(s,'balanced',{answers:'rb'});
  assert.equal(lastPage(first).ref,'conditional');
  assert.equal(lastPage(first).hard,hardQuestion(s,'proposal'));
  const resit=readUntil(first,exam('proposal'));
  assert.equal(resit.month,lastPage(first).nextExam);
  const second=pick(resit,'balanced',{answers:'bb'});
  assert.deepEqual(attempts(second).filter(p=>p.key==='proposal').map(p=>[p.value,p.answers]),[[1,'rb'],[2,'bb']]);
  const petition=readUntil(8,(_,m)=>m.kind==='petition' && m.key==='defense');
  assert.throws(()=>pick(petition,'extend',{answers:'bb'}));
  const extended=pick(petition,'extend');
  assert.equal(extended.milestones.defenseAttempts,0);
  assert.equal(lastPage(extended).answers,undefined);
});

test('a very close defense uses the saved answers only after the door opens',()=>{
  const defense=readUntil(140,exam('defense'));
  const skipped=pick(defense,'balanced'),silent=pick(defense,'balanced',{answers:'__'});
  assert.equal(lastPage(skipped).ref,'waiting');
  assert.equal(lastPage(silent).ref,'waiting');
  assert.equal(skipped.rng,silent.rng);
  assert.deepEqual(skipped.milestones,silent.milestones);
  assert.deepEqual(skipped.history,silent.history);
  const store=storage();
  assert.equal(saveRun(store,silent,emptyMeta()).error,null);
  assert.equal(lastPage(pick(skipped,'wait')).ref,'pass');
  assert.equal(lastPage(pick(loadSave(store).run,'wait')).ref,'revisions');
});

test('a saved hallway keeps the defense sealed and the second defense gets a new vote',()=>{
  const defense=readUntil(167,exam('defense'));
  const hall=pick(defense,'bold',{answers:'rr'});
  assert.equal(lastPage(hall).ref,'waiting');
  assert.equal(scene(hall).kind,'corridor');
  assert.ok(pendingTransition(hall));
  assert.equal(hall.rng,defense.rng);
  assert.equal(hall.history.length,defense.history.length);
  assert.equal(hall.milestones.defenseAttempts,0);
  assert.throws(()=>pick(hall,'wait',{answers:'bb'}));
  const store=storage();
  assert.equal(saveRun(store,hall,emptyMeta()).error,null);
  assert.equal(writeSlot(store,1,hall),null);
  for(const restored of [loadSave(store).run,readSlot(store,1)]) {
    assert.ok(validRun(restored));
    assert.equal(lastPage(restored).answers,'rr');
    assert.equal(lastPage(restored).hard,hardQuestion(defense,'defense'));
    assert.equal(scene(restored).kind,'corridor');
    const heard=pick(restored,'wait',{pace:'quick'});
    assert.equal(lastPage(heard).ref,'revisions');
    assert.equal(lastPage(heard).answers,undefined);
    assert.equal(heard.milestones.defenseAttempts,1);
  }
  const first=pick(hall,'wait'),retry=readUntil(first,exam('defense'));
  assert.equal(retry.month,lastPage(first).nextExam);
  const second=pick(retry,'bold',{answers:'hr'});
  assert.equal(scene(second).kind,'corridor');
  assert.equal(second.milestones.defenseAttempts,1);
  const passed=pick(second,'wait');
  assert.equal(scene(passed).kind,'photoExit');
  assert.equal(passed.milestones.defenseAttempts,2);
  assert.deepEqual(attempts(passed).filter(p=>p.key==='defense').map(p=>p.answers),['rr','hr']);
});

test('desktop performance and a previously open viva never borrow a reader score',()=>{
  const s=readUntil(1,exam('prelim'));
  leaveJourney(s);
  const room=dispatch(s,{type:'MILESTONE',id:'balanced'});
  assert.equal(room.minigame,'viva');
  const tally={land:6,composure:99};
  assert.ok(vivaModifier({tally})>.04);
  assert.ok(dispatch(room,{type:'VIVA',tally}).achievements.includes('heldtheroom'));
  assert.throws(()=>dispatch(room,{type:'VIVA',answers:'bbb'}));
  assert.throws(()=>storyDispatch(s,{type:'STORY',id:'exam',value:'balanced',answers:'bbb'}));
  const quick=storyDispatch(s,{type:'STORY',id:'exam',value:'balanced'});
  const neutral=dispatch(room,{type:'VIVA',tally:null});
  assert.deepEqual(quick.milestones,neutral.milestones);
  assert.equal(quick.rng,neutral.rng);
  const reader=enterJourney(room);
  assert.throws(()=>dispatch(reader,{type:'VIVA',tally,answers:'bbb'}));
  assert.equal(scene(reader).kind,'resume');
  const resumed=pick(reader,'go');
  assert.equal(resumed.milestones.prelimAttempts,1);
  assert.equal(attempts(resumed).length,0);
});
