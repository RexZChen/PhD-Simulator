import test from 'node:test';
import assert from 'node:assert/strict';
import { currentState, samePrompt, withState } from '../src/engine/state-choices.js';
import { suggestions, quickAction } from '../src/engine/quick-actions.js';
import { chapterView, consequence } from '../src/ui/chapter.js';
import { stateScene, stateChange, conditionClass } from '../src/ui/state-signals.js';
import { validRun } from '../src/engine/save.js';
import { stampsFor } from '../src/data/album.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { scene, pick } from './reader-helpers.js';
import { researchPath } from './research-path.js';

const {chapters}=researchPath();
const at=(kind,key)=>structuredClone(chapters.find(c=>c.m.kind===kind && (!key || c.m.key===key)).s);
const last=s=>s.journey.pages.at(-1);
const ids=s=>scene(s).options.map(o=>o.id);
const ties=(s,n)=>Object.assign(s.relationship,{trust:n,satisfaction:n});

test('stress blocks one demanding response, unlocks a friend and can be treated on this page',()=>{
  const s=at('review');
  s.player.stats.energy=61;
  s.player.hidden.stress=69.49;
  assert.ok(ids(s).includes('experiments'));
  assert.ok(!ids(s).includes('buddyRead'));
  s.player.hidden.stress=72;
  const m=scene(s);
  assert.deepEqual(m.locked,{id:'experiments',stat:'stress'});
  assert.equal(m.bonus.id,'buddyRead');
  assert.ok(!ids(s).includes(m.locked.id) && ids(s).length>=2);
  assert.throws(()=>pick(s,'experiments'));
  const helped=pick(s,'buddyRead',{replyEdits:2});
  assert.equal(last(helped).choice,'weakest');
  assert.equal(last(helped).special,'buddyRead');
  assert.equal(last(helped).replyEdits,2);
  assert.ok(validRun(helped));
  for(const lang of ['en','zh']){
    setAppLanguage(lang);
    const copy=chapterView(s,m);
    assert.ok(copy.labels.buddyRead && copy.labels.experiments);
    assert.match(consequence(helped,last(helped)),/Figure 3|图三/);
  }
  const stat='stress';
  const move=suggestions(s,stat).ideas.find(a=>a.after<70);
  const relieved=quickAction(s,{turn:move.turn,id:move.idea.id,stat});
  for(const k of ['rng','month','week','stage']) assert.equal(relieved[k],s[k]);
  assert.ok(samePrompt(m,scene(relieved)));
  assert.equal(scene(relieved).locked,undefined);
  assert.ok(ids(relieved).includes('experiments') && !ids(relieved).includes('buddyRead'));
  assert.ok(stateChange(stateScene(s,m),stateScene(relieved,scene(relieved))));
  assert.equal(suggestions(relieved,stat).reason,'used');
  assert.ok(validRun(pick(relieved,'experiments',{replyEdits:2})));
  assert.equal(s.player.hidden.stress,72);
});

test('nerves apply once per actual solo conversation. Sticky notes and a sympathetic PI change the choices',()=>{
  const s=at('defenseTalk','ask');
  ties(s,39);
  s.player.hidden.stress=33;
  const m=scene(s),actual=currentState(s,m);
  assert.equal(actual.tense,true);
  assert.equal(m.locked.id,'date');
  assert.ok(ids(s).includes('indexCard') && !ids(s).includes('calendar'));
  assert.equal(currentState(s,{kind:'meeting',info:{from:'advisor'}}).tense,true);
  assert.equal(currentState(s,{kind:'meeting',info:{from:'labmate'}}).tense,false);
  assert.equal(currentState(s,{kind:'event',key:'meet_criticism',info:{category:'meeting',conditions:{cancelled:true}}}).tense,false);
  assert.equal(currentState(s,{kind:'event',key:'meet_criticism',info:{category:'meeting'}}).tense,true);
  assert.equal(currentState(s,{kind:'proposalTalk',key:'clinic'}).tense,false);
  assert.equal(currentState(s,{kind:'exam'}).tense,false);
  assert.equal(s.player.hidden.stress,33);
  const alone=pick(s,'listen'),script=pick(s,'indexCard');
  assert.equal(last(alone).nerves,true);
  assert.equal(last(script).nerves,undefined);
  assert.equal(last(script).choice,'listen');
  assert.equal(last(script).special,'indexCard');
  assert.ok(validRun(alone) && validRun(script));
  assert.ok(script.player.hidden.stress<alone.player.hidden.stress);
  assert.throws(()=>pick(s,'date'));
  ties(s,40);
  assert.equal(currentState(s,m).tense,false);
  assert.ok(ids(s).includes('date') && !ids(s).includes('indexCard'));
  ties(s,62);
  assert.ok(ids(s).includes('calendar'));
  assert.equal(last(pick(s,'calendar')).nerves,undefined);
});

test('low health and energy remove at most one shortcut, without hiding the safest answer',()=>{
  const sick=at('illness');
  sick.player.stats.health=38;
  sick.player.stats.energy=11;
  sick.player.hidden.stress=85;
  const m=scene(sick);
  assert.equal(m.locked.stat,'health');
  assert.deepEqual(ids(sick),['tell','quiet']);
  assert.throws(()=>pick(sick,'work'));
  const signal=conditionClass(stateScene(sick,m));
  for(const k of ['ill','tired','fog']) assert.ok(signal.includes(k));
  const healthy=at('labLoop','lab2');
  healthy.player.stats.energy=21;
  healthy.player.stats.health=40;
  assert.deepEqual(scene(healthy).locked,{id:'rush',stat:'energy'});
  healthy.player.stats.energy=22;
  assert.ok(ids(healthy).includes('rush'));
  const proof=at('proof');
  proof.player.hidden.stress=92;
  const blocked=scene(proof);
  assert.equal(blocked.locked.stat,'stress');
  assert.equal(blocked.options.length,2);
  for(const o of blocked.options) assert.ok(validRun(pick(proof,o.id)));
});

test('prior contacts, visibility and calm unlock real one-off opportunities and keep their original receipt',()=>{
  const lab=at('labLoop','lab2');
  ties(lab,70);
  assert.equal(scene(lab).bonus.id,'piScript');
  const next=pick(lab,'piScript'),page=last(next);
  assert.equal(page.choice,'check');
  assert.equal(page.special,'piScript');
  assert.ok(validRun(next));
  assert.match(consequence(next,page),/Dan|博后/);
  lab.conferenceConnections=90;
  assert.equal(scene(lab).bonus.id,'borrowedLab');
  const test={kind:'labLoop',key:'lab3',options:['check','pair','rush'].map(id=>({id}))};
  const used=pick(lab,'borrowedLab');
  assert.ok(!withState(used,test).options.some(o=>o.id==='borrowedLab'));
  const mock=at('proposalTalk','ask');
  mock.conferenceConnections=90;
  assert.ok(validRun(pick(mock,'mockPanel')));
  const calm=at('defenseTalk','proof');
  calm.player.hidden.stress=18;
  assert.ok(validRun(pick(calm,'footnotes')));
  calm.player.hidden.stress=26;
  assert.ok(!ids(calm).includes('footnotes'));
});

test('a sealed letter cannot leak the verdict through a status effect, special reply or stamp',()=>{
  const sealed=chapters.find(c=>c.m.kind==='paper' && c.m.info && c.s.story.mail?.letters?.some(l=>
    c.s.projects.find(p=>p.id===l.id)?.fromPaper));
  assert.ok(sealed);
  const s=structuredClone(sealed.s);
  s.player.hidden.stress=100;
  s.player.stats.health=13;
  assert.equal(currentState(s,scene(s)),undefined);
  assert.equal(conditionClass(stateScene(s,scene(s))),'');
  assert.equal(scene(s).bonus,undefined);
  assert.equal(suggestions(s,'stress').reason,'letter');
  assert.ok(!stampsFor(s).includes('future'));
  assert.ok(stampsFor(sealed.next).includes('future'));
});

test('old saves keep the displayed choice until the next turn. Specials cannot be invented on it',()=>{
  const s=at('review');
  delete s.journey.vitalsFrom;
  s.player.hidden.stress=78;
  assert.ok(validRun(s));
  assert.ok(ids(s).includes('experiments') && !ids(s).includes('buddyRead'));
  const resumed=pick(s,'experiments');
  assert.equal(resumed.journey.vitalsFrom,resumed.journey.pages.length);
  assert.ok(validRun(resumed));
  const forged=structuredClone(resumed);
  last(forged).special='buddyRead';
  assert.equal(validRun(forged),false);
  last(resumed).nerves=true;
  assert.equal(validRun(resumed),false);
});
