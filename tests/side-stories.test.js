import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene, start, pick } from './reader-helpers.js';
import { sideHistory, sequence, validSideStories } from '../src/data/side-stories.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { newJourney } from '../src/engine/journey.js';
import { sideStoryScene, playSideStory } from '../src/engine/side-stories.js';
import { validRun } from '../src/engine/save.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { sideStoryView, sideStoryNotes, sideStoryAfterword } from '../src/ui/side-stories.js';
import { paintSideStory, animateSideStory } from '../src/ui/side-art.js';
import { rewind, forks } from '../src/ui/rewind.js';

await loadLanguage('zh');
const template=readUntil(start(1,'quick'),'lab1');
function student(seed=1,pace='quick') {
  const s=structuredClone(template);
  Object.assign(s.journey,{objectives:true,highlights:true,pace,replayable:false});
  Object.assign(s,{month:9,seed});
  s.milestones.proposalMonth=null;
  return s;
}
function act(s,choice) {
  const m=sideStoryScene(s);
  assert.ok(m,'no side story at month '+s.month);
  const p={kind:m.kind,key:m.key,choice,month:s.month,phase:s.phase,start:s.history.length,again:false,auto:0};
  playSideStory(s,p,m);
  p.direct=p.end=s.history.length;
  s.journey.pages.push(p);
  assert.ok(validSideStories(s));
  assert.equal(sideStoryScene(s),undefined);
  return p;
}

test('the first choice can end the arc. A prior save, an exam week or a pending move gets no interruption',()=>{
  for(const seed of [1,2]) {
    const s=student(seed);
    for(const delta of [{journey:{...s.journey,objectives:false}},{stage:'milestone'},{crunch:{type:'prelim'}},
      {leaveWeeks:1},{month:20},{event:'test'},{pendingRelocation:{}},{turnBite:.4},{flags:{remoteTerm:true}},
      {story:{mail:{open:false}}},{trip:{}},{summons:{}},{lastCrisisMonth:8},{internship:{start:8,end:12}}])
      assert.equal(sideStoryScene({...s,...delta}),undefined);
    const old=sideStoryScene(s);
    const p=act(s,'pass');
    s.month=45;
    assert.equal(sideStoryScene(s),undefined);
    assert.equal(sideStoryNotes(s),'');
    assert.equal(sideStoryAfterword(s),'');
    assert.throws(()=>playSideStory(s,p,old));
  }
});

test('both lengths, every branch, and both languages keep the same record through a transfer',()=>{
  const ends=new Set(),routes=new Set();
  function visit(s,months) {
    if(!months.length) {
      const book=sideHistory(s);
      ends.add(book.at(-1).choice);
      const arc=book[0].key==='botFold'?'bot':'tape';
      assert.deepEqual(book.map(p=>p.key),sequence(arc,book.length));
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        assert.ok(sideStoryAfterword(s));
        assert.equal((sideStoryNotes(s).match(/<li>/g)||[]).length,book.length);
      }
      return;
    }
    s.month=months[0];
    const m=sideStoryScene(s);
    assert.ok(m,'missing chapter '+months[0]);
    routes.add(m.key);
    if(sideHistory(s).length) assert.equal(m.info.away,true);
    const before=structuredClone(s);
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const page=sideStoryView(s,m);
      assert.doesNotMatch(JSON.stringify(page),/undefined|NaN|\[object Object\]/);
      assert.ok(page.body && page.title && page.kicker);
      for(const o of m.options) assert.ok(page.labels[o.id]);
    }
    assert.deepEqual(s,before);
    for(const {id} of m.options) {
      if(id==='pass') continue;
      const d=structuredClone(s);
      const p=act(d,id);
      assert.equal(d.rng,before.rng);
      assert.equal(p.ref,sideHistory(d)[0].ref);
      assert.equal(d.player.stats.money,s.player.stats.money-({mail:12,taxi:18}[id]||0));
      d.program.id='new-campus';
      d.journey.pace=d.journey.pace==='quick'?'story':'quick';
      visit(d,months.slice(1));
    }
  }
  try {
    for(const seed of [1,2]) {
      visit(student(seed),[9,30,46]);
      visit(student(seed,'story'),[9,16,30,46]);
    }
    assert.equal(routes.size,8);
    assert.equal(ends.size,8);
  } finally {setAppLanguage('en');}
});

test('your own tape or paper keeps its first choice, including an early ending',()=>{
  const s=student(2);
  act(s,'nod');
  assert.match(sideStoryAfterword(s),/nods/);
  s.month=31;
  assert.throws(()=>playSideStory(s,{kind:'sideStory',key:'botMove',choice:'taxi'},sideStoryScene(s)));
  act(s,'mail');
  s.month=45;
  assert.match(sideStoryView(s,sideStoryScene(s)).body,/say yes/);
  act(s,'march');
  assert.match(sideStoryAfterword(s),/nodding/);
  for(const invalid of [{key:'tapeLast'},{ref:'unknown'},{choice:'parade'},{value:4},{note:null}]) {
    const d=structuredClone(s);
    Object.assign(sideHistory(d).at(-1),invalid);
    assert.equal(validSideStories(d),false);
  }
  const tape=student();
  act(tape,'bell');
  tape.month=30;
  act(tape,'voices');
  tape.month=46;
  const last=sideStoryView(tape,sideStoryScene(tape));
  assert.match(last.body,/library.+familiar taps/s);
  assert.deepEqual(sideStoryScene(tape).options.map(o=>o.id),['booth','wait']);
});

test('the final choice is replayable without losing earlier chapters or drawing a new cast',()=>{
  const s=readUntil(newJourney(prepareRun(drawApplicant(1))),'end');
  const pages=sideHistory(s);
  assert.equal(pages.length,3);
  assert.ok(validRun(s));
  const index=s.journey.pages.indexOf(pages.at(-1));
  assert.ok(forks(s).includes(index));
  const replay=rewind(s,0,index);
  let result;
  do result=replay.next();while(!result.done);
  const prior=result.value;
  assert.equal(scene(prior).key,pages.at(-1).key);
  assert.deepEqual(sideHistory(prior),pages.slice(0,-1));
  const other=scene(prior).options.find(o=>o.id!==pages.at(-1).choice);
  const branch=pick(prior,other.id);
  assert.ok(validRun(branch));
  assert.notEqual(sideStoryAfterword(branch),sideStoryAfterword(s));
});

test('both films respond to taps and repaint deterministically without spending a turn',()=>{
  const frame=(s,art,n,tap)=>{
    const ops=[];
    const record=(...args)=>{
      for(const x of args) if(typeof x==='number') assert.ok(Number.isFinite(x));
      ops.push(args);
    };
    const p={ctx:{save:record,restore:record,translate:record},n:k=>k-1,grad:(y,h,colors)=>colors[0]};
    for(const key of ['r','box','line','light','oval','slope','type']) p[key]=record;
    paintSideStory(p,s,art,(_,who)=>record(who),170);
    animateSideStory(p,s,art,n,tap,170);
    return ops;
  };
  for(const seed of [1,2]) {
    const s=student(seed),before=structuredClone(s);
    const art=sideStoryView(s,sideStoryScene(s)).art;
    const start=frame(s,art,0,null);
    assert.notDeepEqual(start,frame(s,art,7,null));
    assert.notDeepEqual(start,frame(s,art,0,{age:5,still:true}));
    assert.deepEqual(start,frame(s,art,0,null));
    assert.deepEqual(s,before);
  }
});
