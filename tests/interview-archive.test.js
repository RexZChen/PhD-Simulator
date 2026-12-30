import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { newJourney,leaveJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun,emptyMeta,saveRun,loadSave } from '../src/engine/save.js';
import { interviewHost,validInterviewReference } from '../src/data/interview-story.js';
import { interviewEntry,interviewTurn } from '../src/engine/interview-story.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { personName } from '../src/i18n/people.js';
import { threadDialog,status } from '../src/ui/apps/gradapply.js';
import { storyApp } from '../src/ui/story.js';
import { avatar } from '../src/ui/avatars.js';
import { esc } from '../src/ui/helpers.js';

const fresh=seed=>newJourney(prepareRun(drawApplicant(seed)));
const first=s=>pick(s,scene(s).options[0].id);
const pages=s=>s.journey.pages.filter(p=>!p.again && ['interviewPrep','interview'].includes(p.kind));
const transcript=s=>pages(s).map(p=>interviewEntry(s,p));
const bothLanguages=run=>{
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      run(lang);
    }
  } finally {setAppLanguage('en');}
};
function reload(s) {
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  return loadSave(storage).run;
}

test('the desk and story panel label preparation, distinguish both interviewers, and retain the player’s name',()=>{
  for(const [seed,speaker] of [[6,'student'],[18,'faculty']]) {
    const s=readUntil(fresh(seed),'returnCall');
    const {app}=scene(s).info;
    leaveJourney(s);
    s.player.name='<A & B>';
    const original=structuredClone(s);
    const host=interviewHost(s,app,1);
    const guest=interviewHost(s,app,2);
    assert.equal(guest.speaker,speaker);
    assert.equal(host.seed,s.advisors.find(a=>a.id===app.poiId).name);
    assert.equal(guest.seed,speaker==='student'?'lab student '+app.schoolId:
      s.advisors.find(a=>a.schoolId===app.schoolId && a.id!==app.poiId).name);
    assert.equal(interviewTurn(s,app,app.interview.step+1),null);
    bothLanguages(lang=>{
      const active=interviewTurn(s,app);
      const log=threadDialog(s,{thread:app.schoolId+':interview'});
      const story=storyApp(s,{});
      const desk=status(s,{guideOff:true});
      const first=interviewTurn(s,app,0);
      assert.equal(first.heading,lang==='en'?'First interview prep':'初面准备');
      assert.equal(active.heading,lang==='en'?'Callback prep':'二面准备');
      if(guest.person) assert.ok(active.byline.includes(personName(guest.person)));
      else assert.equal(active.byline,lang==='en'?'A PhD student in the lab':'组里的博士生');
      assert.ok(log.includes(esc(first.byline)+' · '+first.heading));
      assert.ok(log.includes(esc(active.byline)+' · '+active.heading));
      assert.ok(log.includes(avatar(host.seed,26)));
      assert.ok(log.includes(avatar(guest.seed,26)));
      assert.ok(log.includes(avatar(s.player.name,26)));
      assert.ok(log.includes(esc(s.player.name)));
      assert.ok(!log.includes(s.player.name));
      assert.ok(story.includes(esc(active.byline)) && story.includes(avatar(guest.seed,36)));
      assert.ok(story.includes(active.heading) && desk.includes(active.heading));
      assert.doesNotMatch(story+desk,/Question 5\/7|four questions|四个问题/);
    });
    assert.deepEqual(s,original);
  }
});

test('the archived first interview and callback survive a retry to the same school, save/load, and language changes',()=>{
  const ready=readUntil(fresh(14),'again');
  const before=structuredClone(ready);
  const retry=first(ready);
  assert.deepEqual(ready,before);
  assert.equal(retry.applications.length,0);
  assert.equal(pages(retry).length,7);
  assert.ok(pages(retry).every(p=>p.call && validInterviewReference(p)));
  assert.ok(pages(retry).every(p=>JSON.stringify(p.call).length<160));
  const later=reload(pick(pick(retry,'topic'),'send'));
  assert.ok(later.applications.some(a=>a.schoolId==='mitt' && a.interview));
  assert.ok(validRun(later));
  bothLanguages(()=>{
    assert.deepEqual(transcript(retry),transcript(ready));
    assert.deepEqual(transcript(later),transcript(ready));
  });
  assert.equal(interviewEntry(later,later.journey.pages[0]),null);
});

test('a silent callback and the follow-up that mentions the missed answer remain linked',()=>{
  const callback=readUntil(fresh(14),'returnCall');
  const missed=pick(first(callback),'timeout');
  const ready=readUntil(missed,'again');
  const retry=reload(first(ready));
  bothLanguages(lang=>{
    assert.deepEqual(transcript(retry),transcript(ready));
    assert.match(transcript(retry)[5].you,lang==='en'?/timer/:/时间到了/);
    assert.match(transcript(retry)[6].them,lang==='en'?/concrete case/:/具体/);
  });
});

test('classic transcripts preserve generated hints in both languages and old cleared files invent no reaction',()=>{
  const s=fresh(16);
  s.journey.interviewEdition=0;
  setAppLanguage('zh');
  const ready=readUntil(s,'again');
  const retry=reload(first(ready));
  assert.ok(pages(retry).some(p=>p.call?.hint));
  bothLanguages(()=>{
    assert.deepEqual(transcript(retry),transcript(ready));
    assert.ok(transcript(retry).every(x=>x.reply && !x.reply.includes('{hint}')));
    const old=structuredClone(pages(retry)[0]);
    delete old.call;
    const fallback=interviewEntry(retry,old);
    assert.equal(fallback.reply,'');
    assert.equal(fallback.them,transcript(ready)[0].them);
    assert.equal(fallback.you,transcript(ready)[0].you);
  });
});

test('optional journal references reject invalid hosts, forged choices and mismatched follow-ups',()=>{
  const retry=first(readUntil(fresh(14),'again'));
  const all=pages(retry);
  for(const [i,tamper] of [
    [0,r=>r.voice='unknown'],[1,r=>r.cue.choice='fake'],[2,r=>r.cue.id='pack'],
    [3,r=>r.total=2],[4,r=>r.caller='first'],[5,r=>r.poi='other-0'],[6,r=>r.ok=1],
  ]) {
    const modified=structuredClone(all[i]);
    tamper(modified.call);
    assert.equal(validInterviewReference(modified),false);
    assert.equal(interviewEntry(retry,modified).reply,'');
  }
  for(const p of all) {
    const older=structuredClone(p);
    delete older.call;
    assert.ok(validInterviewReference(older));
    assert.ok(interviewEntry(retry,older).you);
    assert.equal(interviewEntry(retry,older).reply,'');
  }
});
