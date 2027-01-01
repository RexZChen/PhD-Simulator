import test from 'node:test';
import assert from 'node:assert/strict';
import { askForPitch } from '../src/data/pitch.js';
import { topicsForPitch } from '../src/data/topic-cards.js';
import { looseEnd, finding } from '../src/data/loose-ends.js';
import { directions, followAxis, followGain, followHand, observation, openPlan,
  proposalSlide, startingWords, validFollow } from '../src/data/future-work.js';
import { caseFor, draftSlide, extraSeconds, linkBetween, replaceStudy, validSlide } from '../src/data/thesis-story.js';
import { stampsFor } from '../src/data/album.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { pinSlide } from '../src/engine/journey.js';
import { editPitch } from '../src/engine/pitch.js';
import { validRun } from '../src/engine/save.js';
import { suggestedPitch, preparedTalk, quickTest, punchline } from '../src/ui/coffee-break.js';
import { editResearch } from '../src/ui/research-desk.js';
import { oralQuestion } from '../src/ui/oral-script.js';
import { committeeNote, lastLine, promiseStatus } from '../src/ui/thesis-copy.js';
import { rewind, forks } from '../src/ui/rewind.js';
import { scene, pick } from './reader-helpers.js';
import { researchPath } from './research-path.js';

const {chapters,end}=researchPath();
const at=key=>chapters.find(c=>c.m.key===key);
const last=s=>s.journey.pages.at(-1);
const pencil=(s,mode,extra={})=>editPitch(s,{turn:scene(s).token,mode,...extra});
const getAgain=(run,index)=>{
  const gen=rewind(run,0,index);
  let result;
  do result=gen.next(); while(!result.done);
  return result.value;
};

test('six fields × 64 starts × nine distinct one-variable follow-ups, in either language',()=>{
  let count=0;
  const samples=[];
  for(const topic of Object.keys(topicsForPitch)) for(let i=0;i<64;i++){
    const words=i.toString(4).padStart(3,'0');
    const p={id:'a',kind:'main',pitch:words+'0',topic};
    const s={seed:i,projects:[p],player:{profile:{topic}},journey:{sceneSet:8,pages:[]}};
    const hand=[0,1,2].flatMap(n=>followHand(s,p,n));
    assert.equal(new Set(hand.map(m=>m.words)).size,9);
    assert.deepEqual(hand,[0,1,2].flatMap(n=>followHand(s,p,n)));
    for(const move of hand) {
      assert.equal(followAxis(s,p,move.words),move.axis);
      assert.equal(validFollow(s,p.id,move.words+'1'),true);
      assert.deepEqual(followGain(s,p.id,move.words),{[['novelty','evidence','reproducibility'][move.axis]]:4});
      const repeat={...s,projects:[p,{...p,id:'b',pitch:move.words+'2'}]};
      assert.deepEqual(followGain(repeat,p.id,move.words),{});
      assert.ok(looseEnd(p,move.axis).every(t=>t.length>3));
      count++;
    }
    assert.ok(finding(s,p).every(t=>t.length>3));
    assert.equal(observation(s,p),observation(s,{...p,id:'reframed',pitch:words+'2',status:'Rejected'}));
    samples.push({s,words});
  }
  assert.equal(count,3456);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    for(const {s,words} of samples) for(const axis of [0,1,2]) {
      for(const t of [quickTest(s,words,axis),punchline(s,words,axis)]) assert.ok(t.length>1);
    }
  }
});

test('one tap carries the paper into the next question, proposal and defense, including work still in review',()=>{
  for(const {s,m,next,opts} of chapters) {
    assert.ok(validRun(next),m.key);
    if(m.kind!=='labLoop') continue;
    assert.ok(askForPitch(s,{}));
    assert.equal(askForPitch(s,{pitchPapers:false}),false);
    const page=last(next),p=next.projects.find(q=>q.id===page.ref);
    assert.equal(p.pitch,opts.pitch);
    assert.equal(p.fromPaper,opts.fromPaper);
    if(!p.fromPaper) { assert.equal(m.key,'lab1'); continue; }
    assert.ok(validFollow(s,p.fromPaper,p.pitch));
    assert.ok(!openPlan(next));
  }
  const qual=at('proposal'),def=at('defense');
  assert.equal(at('prelim').opts.slide,undefined);
  assert.equal(qual.s.journey.slide,undefined);
  assert.deepEqual(qual.opts.slide.pending,[]);
  assert.deepEqual(proposalSlide(def.s),qual.opts.slide);
  const study=chapters.find(({s,m})=>m.kind==='labLoop' && openPlan(s));
  assert.equal(study.opts.fromPaper,qual.opts.slide.ids[2]);
  assert.equal(study.opts.pitch.slice(0,3),qual.opts.slide.plan);
  const slide=def.opts.slide;
  const story=caseFor(def.s,slide);
  assert.equal(story.answer.id,last(study.next).ref);
  assert.ok(slide.ids.includes(story.answer.id));
  assert.ok(slide.pending.includes(story.answer.id));
  assert.equal(last(def.next).slide.key,'defense');
  assert.equal(def.next.journey.slide,undefined);
  assert.ok(story.fit && story.contrast);
  assert.ok(stampsFor(end).includes('future') && stampsFor(end).includes('correction') && stampsFor(end).includes('keptWord'));
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const q=oralQuestion(preparedTalk(def.s),'defense');
    assert.match(q.line,/under review|还在审/);
    const page=end.journey.pages.find(p=>p.kind==='exam' && p.key==='defense');
    assert.deepEqual(oralQuestion(end,'defense','',page),q);
    assert.match(promiseStatus(end,page.slide),/In review|在审/);
    assert.ok(Object.values(q.replies).every(t=>t.length>3));
    for(const {s,opts:{slide:d}} of [qual,def]){
      assert.ok(validSlide(s,d));
      const bonus=extraSeconds(preparedTalk(s),d.key);
      assert.ok(bonus>=1 && bonus<=5);
      assert.equal(extraSeconds(s,d.key),0);
      assert.doesNotMatch([committeeNote(s,d),lastLine(s,d)].join(' '),/undefined|NaN/);
    }
  }
});

test('the three fast picks are editable, drafts take precedence and repeated experiments cannot farm the link bonus',()=>{
  const {s,m}=at('lab2'),parent=directions(s)[0];
  const open=editResearch(s,null,{op:'follow',turn:m.token}).desk;
  const picks=new Set();
  for(let n=0,desk=open;n<3;n++,desk=editResearch(s,desk,{op:'deal'}).desk) {
    for(let i=0;i<3;i++){
      const draft=editResearch(s,desk,{op:'take',id:String(i)}).run;
      const d=draft.topicDesk;
      picks.add(d.signed);
      assert.equal(d.signedSource,parent.id);
      assert.deepEqual(suggestedPitch(draft),{});
      assert.equal(draft.rng,s.rng);
      assert.ok(validRun(draft));
      const reworded=pencil(pencil(draft,'style',{id:2}),'sign');
      assert.equal(reworded.topicDesk.signedSource,parent.id);
      assert.equal(reworded.topicDesk.signed,d.words+'2');
      const more=pencil(reworded,'swap',{id:(i+1)%3});
      assert.equal(more.topicDesk.signedSource,parent.id);
      assert.deepEqual(suggestedPitch(more),{});
    }
  }
  assert.equal(picks.size,9);
  assert.equal(s.topicDesk,undefined);
  assert.deepEqual(suggestedPitch(pencil(s,'open')),{});
  assert.equal(suggestedPitch(s).fromPaper,parent.id);
  const old={...parent,pitch:undefined,submissionHistory:[{}]};
  assert.match(startingWords(s,old),/^[0-3]{3}$/);
  assert.equal(observation(s,old),undefined);
  assert.ok(stampsFor(researchPath(4).end).includes('branches'));
});

test('manual order swaps occupied slots, can tell another story, and restores exactly at a real fork',()=>{
  const {s,m,opts}=at('defense');
  const slide=opts.slide;
  const alt=replaceStudy(s,slide,0,slide.ids[1]);
  assert.deepEqual(alt.ids,[slide.ids[1],slide.ids[0],slide.ids[2]]);
  assert.ok(validSlide(s,alt));
  const pinned=pinSlide(s,m.token,alt);
  assert.equal(preparedTalk(pinned),pinned);
  assert.deepEqual(last(pick(pinned,'balanced')).slide,alt);
  assert.deepEqual(alt,pinned.journey.slide);
  assert.equal(s.journey.slide,undefined);
  const taken=editResearch(s,null,{op:'outline',turn:m.token}).desk;
  for(const i of [0,1,2]){
    const run=editResearch(s,taken,{op:'angle',id:String(i)}).run;
    assert.equal(run.journey.slide.lens,i);
    assert.ok(validRun(run));
  }
  const atExam=s.journey.pages.length;
  assert.ok(forks(end).includes(atExam));
  const again=getAgain(end,atExam);
  assert.equal(again.rng,s.rng);
  assert.deepEqual(draftSlide(again,'defense'),slide);
  assert.deepEqual(again.journey.pages.map(p=>[p.pitch,p.fromPaper,p.slide]),s.journey.pages.map(p=>[p.pitch,p.fromPaper,p.slide]));
  assert.equal(last(pick(again,'balanced',opts)).ref,last(at('defense').next).ref);
});

test('bad links, forged proposal targets, pending qualifiers and changed exam rosters are rejected',()=>{
  const {s,m,opts}=at('proposal'),d=opts.slide;
  for(const patch of [{plan:'xyz'},{plan:'0000'},{lens:9},{key:'defense'},{pending:[d.ids[0]]},
    {ids:[d.ids[0],d.ids[0],d.ids[1]]},{ids:['fake',...d.ids.slice(1)]},{pool:[...d.pool,'fake']}]) {
    const bad={...d,...patch};
    assert.throws(()=>pinSlide(s,m.token,bad));
    assert.throws(()=>pick(s,'balanced',{slide:bad}));
  }
  assert.throws(()=>pinSlide(s,'old',d));
  for(const tamper of [
    x=>{x.projects[0].fromPaper=x.projects[1].id;},
    x=>{x.projects[1].fromPaper='missing';},
    x=>{x.journey.pages.find(p=>p.fromPaper).fromPaper='missing';},
    x=>{proposalSlide(x).plan='bbbb';},
    x=>{proposalSlide(x).pool.push('fake');},
  ]){
    const bad=structuredClone(end);
    tamper(bad);
    assert.equal(validRun(bad),false);
  }
  const second=at('lab2').s,old=directions(second)[0];
  assert.throws(()=>pencil(second,'follow',{from:old.id,words:old.pitch.slice(0,3)}));
  assert.throws(()=>pick(second,'check',{pitch:old.pitch,fromPaper:old.id}));
  assert.equal(linkBetween({id:'a',pitch:'1110'},{id:'b',pitch:'1111'}).type,'repeat');
  assert.equal(linkBetween({id:'c',fromPaper:'a'},{id:'d',fromPaper:'a'}).type,'siblings');
});
