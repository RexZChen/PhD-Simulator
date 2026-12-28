import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { emptyMeta, loadSave, validRun, saveRun, writeSlot, readSlot } from '../src/engine/save.js';
import { exportBackup, importBackup } from '../src/engine/backup.js';
import { enterJourney, leaveJourney, journeyMoment, playPage, choosePage } from '../src/engine/journey.js';
import { enterStory, storyDispatch } from '../src/engine/story.js';
import { lastBuddy } from '../src/engine/buddy.js';
import { journeyScreen } from '../src/ui/journey.js';
import { chapterView, consequence } from '../src/ui/chapter.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { paperLetters, sealedPaper } from '../src/data/story.js';

const start=(seed=1,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const html=(s,readerPanel)=>journeyScreen(s,{screen:'game',readerPanel},emptyMeta(),[]);
const view=s=>chapterView(s,journeyMoment(s));
const choose=(s,custom=()=>null,settings={})=>{
  const scene=journeyMoment(s);
  assert.notEqual(scene.kind,'resume');
  const id=custom(scene)??scene.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)?.id??scene.options[0]?.id;
  return choosePage(s,id,settings);
};
function until(s,predicate,custom) {
  let n=0;
  while (!predicate(s,journeyMoment(s))) {
    assert.ok(n++<100);
    s=choose(s,custom);
    assert.ok(validRun(s));
  }
  return s;
}
const reach=(s,kind)=>until(s,(_,scene)=>scene.kind===kind);
function storage() {
  const values=new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}

test('drawing a life is the only start task and automatically filing has a real, bounded cost',()=>{
  const front=journeyScreen(null,{screen:'home'},emptyMeta(),[]);
  assert.match(front,/Appending “Ph\.D\.” to your name in six years<sup>\*<\/sup>\./);
  assert.match(front,/\* under ordinary circumstances, at least from what it says in their Program Details\./);
  assert.doesNotMatch(front,/three exams|advisor who thinks/i);
  assert.equal(front.match(/data-action="journey-start"/g).length,1);
  assert.doesNotMatch(front,/wiz-next|taskbar|desktop|checklist|story-speed|journey-pace/);
  const fees=new Set();
  for(let seed=1;seed<=25;seed++) {
    const s=start(seed),before=structuredClone(s);
    assert.equal(journeyMoment(s).kind,'route');
    const statement=choosePage(s,'topic');
    assert.equal(journeyMoment(statement).kind,'statement');
    const writer=choosePage(statement,'specific');
    assert.equal(journeyMoment(writer).kind,'writer');
    assert.equal(writer.applications.length,0);
    const sent=choosePage(writer,'rec-0');
    assert.deepEqual(s,before);
    assert.ok(['interview','letters'].includes(journeyMoment(sent).kind));
    assert.equal(sent.applications.length,6);
    const paid=s.player.stats.money-sent.player.stats.money;
    fees.add(paid);
    assert.equal(sent.journey.pages.at(-1).paid,paid);
    assert.ok(paid<=615);
    assert.ok(sent.applications.every(a=>!a.opened));
    assert.ok(validRun(sent));
  }
  assert.ok(fees.has(0) && fees.size>=2);
});

test('one envelope at a time and opening the packet agree on every admission and subsequent RNG',()=>{
  const s=reach(start(),'letters');
  const together=choosePage(s,'all');
  let slow=s;
  do {
    const {options,info}=journeyMoment(slow);
    const single=options.find(o=>o.id==='one');
    assert.ok(info.length);
    slow=choosePage(slow,single?.id||'all');
    assert.ok(consequence(slow,slow.journey.pages.at(-1)));
  } while(journeyMoment(slow).kind==='letters');
  for(const key of ['rng','applications','offers','history','player']) assert.deepEqual(slow[key],together[key]);
  assert.ok(journeyMoment(together).options.length>0);
});

test('a redraw cannot advance a beat. A stale input or an interrupted batch has no effects',()=>{
  const s=start(),before=structuredClone(s);
  const turn=journeyMoment(s);
  html(s);html(s,'menu');html(s,'journal');
  assert.deepEqual(s,before);
  assert.throws(()=>playPage(s,turn.token,'missing').next());
  const sent=choosePage(s,'rent');
  assert.throws(()=>playPage(sent,turn.token,'rent').next());
  const first=reach(sent,'buddy');
  const bookmark=structuredClone(first);
  const pending=playPage(first,journeyMoment(first).token,'later');
  pending.next();
  pending.return();
  assert.deepEqual(first,bookmark);
  assert.ok(validRun(first));
});

test('the first lunch changes the next scene, the generated message, and the next lunch',()=>{
  const s=reach(start(),'friday');
  const a=choosePage(s,'0'), b=choosePage(s,'1');
  assert.equal(journeyMoment(a).kind,'buddy');
  assert.equal(journeyMoment(b).kind,'buddy');
  assert.equal(lastBuddy(a).buddy.topic,'stayed');
  assert.equal(lastBuddy(b).buddy.topic,'missed');
  assert.notEqual(view(a).body,view(b).body);
  assert.notEqual(a.journey.rhythm,b.journey.rhythm);
  const stayed=reach(choosePage(a,'yes'),'friday'),missed=reach(choosePage(b,'later'),'friday');
  assert.notEqual(view(stayed).body,view(missed).body);
  assert.match(html(stayed,'journal'),/Nobody asks for minutes/);
  const off=choosePage(s,'0',{buddyEnabled:false});
  assert.equal(lastBuddy(off),undefined);
  assert.doesNotMatch(html(off),/data-scene="buddy"/);
});

test('the reader, manual plan and older story player share a real applicant and preserve earlier decisions',()=>{
  const v1=enterStory(prepareRun(drawApplicant(7)));
  const prepared=storyDispatch(v1,{type:'STORY',id:'prepare',value:'rent'});
  assert.equal(prepared.phase,'application');
  const s=enterJourney(structuredClone(prepared));
  assert.equal(journeyMoment(s).kind,'resume');
  assert.equal(s.rng,prepared.rng);
  const first=reach(choosePage(s,'go'),'friday');
  const work=choosePage(first,'1');
  const prior=structuredClone(work.journey.pages);
  leaveJourney(work);
  assert.equal(work.story.active,false);
  const desktop=dispatch(work,{type:'READ_MAIL_ALL'});
  assert.equal(desktop.journey.active,false);
  enterJourney(desktop);
  assert.deepEqual(desktop.journey.pages,prior);
  assert.equal(desktop.story.route,'rent');
  assert.equal(lastBuddy(desktop).buddy.topic,'missed');
  assert.equal(journeyMoment(desktop).kind,'buddy');
  assert.ok(validRun(desktop));
});

test('a review packet never gives away a verdict through the journal or after a backup import',()=>{
  const s=reach(start(),'paper');
  assert.ok(sealedPaper(s));
  const result=paperLetters(s)[0].file;
  const store=storage(),target=storage(),meta=emptyMeta();
  assert.ok(!saveRun(store,s,meta).error);
  assert.ok(!writeSlot(store,1,s));
  const backup=exportBackup(store,s,meta);
  assert.ok(!backup.error);
  assert.ok(!importBackup(target,backup.text).error);
  for(const resumed of [readSlot(target,1),loadSave(target).run]) {
    assert.ok(sealedPaper(resumed));
    assert.equal(journeyMoment(resumed).token,journeyMoment(s).token);
    assert.equal(view(resumed).body,view(s).body);
    // “Accept” can be a choice in an unrelated earlier event. The sealed
    // letter's venue and result must stay out of *all* openable records.
    for (const sheet of [null,'journal','file']) {
      const markup=html(resumed,sheet);
      assert.ok(!markup.includes(result.venue+': '+result.outcome));
      assert.ok(!markup.includes(result.venue+' · '+result.outcome));
      assert.ok(!markup.includes('Achievement unlocked: accepted.'));
    }
    const opened=choosePage(resumed,'open');
    assert.ok(consequence(opened,opened.journey.pages.at(-1)).includes(result.outcome));
    assert.ok(!sealedPaper(opened));
  }
});

test('deferring a dissertation question moves time forward and can only prompt once more',()=>{
  const s=until(start(),(_,scene)=>scene.key==='thesis_decide');
  const later=choosePage(s,'later');
  assert.notEqual(journeyMoment(later).key,'thesis_decide');
  const done=until(later,s=>s.phase==='ending',scene=>scene.key==='thesis_decide'?'later':null);
  const tries=done.journey.pages.filter(p=>p.key==='thesis_decide');
  assert.ok(tries.length<=2);
  if(tries.length===2) assert.ok(tries[1].month>=tries[0].month+5);
});

test('both speeds reach outcomes without desktop chores and keep milestones and exits in the player’s hands',()=>{
  const play=pace=>reach(start(64,pace),'end');
  const full=play('story'),quick=play('quick');
  assert.ok(full.journey.pages.length>quick.journey.pages.length);
  for (const run of [full,quick]) {
    assert.ok(validRun(run));
    assert.equal(run.story.choices.length,5);
    for(const kind of ['prelim','proposal','defense','job','student_email']) assert.ok(run.journey.pages.some(p=>p.key===kind),kind);
    assert.doesNotMatch(html(run,'journal'),/undefined|NaN|\{\w+\}/);
    assert.ok(run.ending);
    assert.ok(run.journey.pages.every((p,i,all)=>p.start===(all[i-1]?.end??p.start)));
  }
  const exam=reach(start(),'exam');
  assert.equal(choosePage(exam,'master').ending.id,'master');
});

test('journal references, dates and result text are localizable and validated before replacing an autosave',()=>{
  const s=reach(start(),'buddy');
  const ref=s.journey.pages[0];
  const store=storage();
  assert.ok(!saveRun(store,s,emptyMeta()).error);
  const before=structuredClone(s);
  try {
    setAppLanguage('zh');
    assert.match(html(s,'journal'),/例会/);
    assert.match(html(s),/博一/);
    assert.deepEqual(s,before);
  } finally {setAppLanguage('en');}
  ref.end=s.history.length+1;
  assert.equal(validRun(s),false);
  assert.ok(saveRun(store,s,emptyMeta()).error);
  assert.deepEqual(loadSave(store).run.journey,before.journey);
});
