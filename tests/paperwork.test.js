import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, drawApplicant, entryText } from '../src/engine/state.js';
import { dispatch, prepareRun } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { paperworkScene, playPaperwork } from '../src/engine/paperwork.js';
import { paperworkName, paperworkView } from '../src/ui/paperwork-scenes.js';
import { chapterView, consequence, historyTitle } from '../src/ui/chapter.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const seeds={digits:10,badge:3,supplier:14};
function campus(seed=seeds.badge) {
  let s=createRun(seed,{international:true});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=dispatch(s,{type:'ENROLL',id:a.id});
  Object.assign(s,{month:35,stage:'plan',event:null,eventQueue:[],requests:[],needsBegin:false});
  return enterJourney(s);
}

test('one campus form per life at most, with fewer interruptions at quick pace',()=>{
  const s=campus(),rng=s.rng,seen=new Set();
  let normal=0,quick=0;
  for(let i=1;i<=8192;i++) {
    s.seed=i;
    s.journey.pace='story';
    const scene=paperworkScene(s);
    if(scene) {normal++;seen.add(scene.key);}
    s.journey.pace='quick';
    const fast=paperworkScene(s);
    if(fast){quick++;assert.deepEqual(fast,scene);}
  }
  assert.ok(normal/8192>.33 && normal/8192<.37);
  assert.ok(quick/8192>.10 && quick/8192<.16);
  assert.deepEqual(seen,new Set(Object.keys(seeds)));
  assert.equal(s.rng,rng);
});

test('the errand waits for a quiet week on a US campus and expires after month 43',()=>{
  const s=campus();
  const drawn=paperworkScene(s);
  assert.ok(drawn);
  const recent=(kind,age=0)=>({journey:{...s.journey,pages:[{kind,month:s.month-age}]}});
  const before=structuredClone(s);
  for(const other of [
    {phase:'application'},{stage:'report'},{month:15},{month:44},{month:24},{month:19},
    {player:{...s.player,profile:{international:false}}},{program:null},
    {program:{...s.program,country:'CA'}},{program:{id:'northquay'}},{program:{...s.program,visiting:{homeId:'mitt'}}},
    {leaveWeeks:1},{pendingRelocation:{}},{turnBite:.15},{crunch:{type:'deadline'}},
    {event:'cpt'},{eventQueue:['sevis_glitch']},{flags:{remoteAdvisor:true}},{flags:{remoteTerm:true}},
    {flags:{sabbaticalUntil:42}},{flags:{detained:true}},{flags:{visaTrouble:true}},{visaCase:{outcome:'delayed'}},
    {trip:{phase:'visa'}},{pendingTrip:'paper'},{journey:{...s.journey,returning:{weeks:0}}},
    {internship:{start:34,end:36}},{crisis:{resolved:false}},{lastCrisisMonth:34},
    {story:{...s.story,mail:{open:false}}},{milestones:{...s.milestones,defenseMonth:42}},
    recent('returning',1),recent('visa',1),recent('setback'),recent('paperwork',14),
  ]) assert.equal(paperworkScene({...s,...other}),undefined,JSON.stringify(other));
  assert.deepEqual(paperworkScene({...s,month:36}),drawn);
  assert.deepEqual(s,before);
});

test('a local friend can say yes, a distant or unintroduced peer is never volunteered',()=>{
  const s=campus(seeds.digits),peer=s.peers[0];
  const options=()=>paperworkScene(s).options.map(o=>o.id);
  assert.deepEqual(options(),['desk','hold']);
  s.story.tablePeer=peer.id;
  s.story.choices=[0];
  assert.ok(options().includes('friend'));
  peer.status='remote';
  assert.ok(!options().includes('friend'));
  const p={kind:'paperwork',key:'digits',choice:'friend'};
  const before=structuredClone(s);
  assert.throws(()=>playPaperwork(s,p));
  assert.deepEqual(s,before);
  peer.status='active';
  const bond=peer.bond;
  playPaperwork(s,p);
  assert.equal(p.ref,peer.id);
  assert.equal(peer.bond,bond+5);
  assert.ok(entryText(s,s.history[p.note]).includes(peer.name.split(' ')[0]));
  assert.throws(()=>playPaperwork(s,p));
});

test('every answer keeps both translations, pays its actual cost once, and leaves the clock alone',()=>{
  try {
    for(const [key,seed] of Object.entries(seeds)) {
      const s=campus(seed);
      s.player.stats.money=2;s.peers[1].bond=63;
      const before=structuredClone(s),scene=paperworkScene(s);
      assert.equal(scene.kind,'paperwork');
      assert.equal(scene.key,key);
      for(const {id} of scene.options) {
        const d=structuredClone(s),p={kind:'paperwork',key,choice:id,month:s.month};
        assert.equal(playPaperwork(d,p),d);
        assert.ok(validRun(d));
        const cost=({claim:-50,rush:18,friend:5})[id]||0;
        assert.equal(d.player.stats.money-d.debt,2-s.debt-cost);
        assert.equal(d.month,s.month);
        assert.equal(d.rng,s.rng);
        assert.deepEqual(d.relationship,s.relationship);
        assert.deepEqual(d.scheduled,s.scheduled);
        if(['queue','claim','desk'].includes(id)) assert.ok(d.turnBite>=.07 && d.turnBite<=.1);
        d.journey.pages.push(p);
        d.month++;
        assert.equal(paperworkScene(d),undefined);
        for(const lang of ['en','zh']) {
          setAppLanguage(lang);
          const view=paperworkView(s,scene);
          assert.equal(view.title,paperworkName(p));
          assert.ok(view.labels[id]);
          const label=JSON.stringify(view.labels[id]);
          if(cost>0) assert.match(label,/card|信用卡/);
          for(const text of [view.title,view.body,label,entryText(d,d.history[p.note])]) {
            assert.doesNotMatch(text,/undefined|NaN|\[object/);
            assert.equal(/[\u4e00-\u9fff]/.test(text),lang==='zh',text);
          }
        }
      }
      assert.deepEqual(s,before);
    }
  } finally {setAppLanguage('en');}
});

test('the real reader can bookmark a form and switch pace while submitting it',()=>{
  let s=enterJourney(prepareRun(drawApplicant(10)),'story');
  for(let i=0;i<80 && journeyMoment(s).kind!=='paperwork' && s.phase!=='ending';i++)
    s=choosePage(s,journeyMoment(s).options[0].id);
  const saved=JSON.parse(JSON.stringify(s)),scene=journeyMoment(saved);
  assert.equal(scene.kind,'paperwork');
  const next=choosePage(saved,scene.options[0].id,{pace:'quick'});
  assert.ok(validRun(next));
  assert.equal(next.journey.pace,'quick');
  const page=next.journey.pages.at(-1);
  assert.equal(page.kind,'paperwork');
  assert.equal(historyTitle(next,page),chapterView(saved,scene).title);
  assert.equal(consequence(next,page),entryText(next,next.history[page.note]));
  assert.equal(next.journey.pages.filter(p=>p.kind==='paperwork').length,1);
});
