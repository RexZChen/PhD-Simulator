import test from 'node:test';
import assert from 'node:assert/strict';
import weights from '../src/data/buddy-model.json' with {type:'json'};
import { chatBody, entryText, drawApplicant } from '../src/engine/state.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { buddy, buddyTopic, generate, outingFor, lastBuddy } from '../src/engine/buddy.js';
import { examples, topics, tokens, inviteFor, unpack } from '../src/engine/buddy-language.js';
import { validRun, emptyMeta } from '../src/engine/save.js';
import { exportBackup, previewBackup } from '../src/engine/backup.js';

function student(seed=55) {
  const s = prepareRun(drawApplicant(seed)), a = s.advisors[1];
  s.phase = 'admissions';
  s.offers = [a.schoolId];
  s.applications = [{schoolId:a.schoolId,poiId:a.id,status:'admitted',opened:true,funding:'RA'}];
  return dispatch(s, {type:'ENROLL',id:a.id});
}
test('the offline int8 model generates grounded, bilingual, novel replies',()=>{
  assert.ok(unpack(weights));
  assert.ok(JSON.stringify(weights).length < 16000);
  assert.equal(unpack({...weights,version:-1}),null);
  const rng = {rng:147};
  for (const topic of topics) {
    const seen = new Set(), rows = examples[topic];
    for (let i=0; i<180; i++) {
      const seq = generate(topic,i%4,rng);
      assert.equal(seq.length,3);
      seq.forEach((v,j)=>{
        assert.ok(rows.some(row=>row[j]===v));
        assert.ok(tokens[v][0].length>5 && /[\u3400-\u9fff]/.test(tokens[v][1]));
      });
      if (topic==='campus') assert.ok(rows.some(row=>row[0]===seq[0] && row[1]===seq[1]));
      assert.ok(inviteFor[seq[2]]);
      seen.add(seq.join(','));
    }
    assert.ok(seen.size>rows.length*2,topic);
  }
});

test('buddy invitations use a real local peer, persist exact texts, and keep every simulation roll',()=>{
  let s = student(), id = buddy(s).id;
  const rng = s.rng;
  const send = {type:'BUDDY',id,topic:'arrive'};
  assert.equal(buddyTopic(s),'arrive');
  assert.throws(()=>dispatch(s,{...send,topic:'rejected'}));
  const before = s;
  s = dispatch(s,send);
  const dm = lastBuddy(s);
  assert.equal(s.rng,rng);
  assert.equal(dm.channel,'dm:'+id);
  assert.equal(dm.body,lastBuddy(dispatch(before,send)).body);
  assert.throws(()=>dispatch(s,send));
  const answer = {type:'BUDDY_REPLY',id,answer:'yes'};
  const activity = outingFor(dm);
  const away = structuredClone(s);
  away.peers[0].status = 'remote';
  assert.throws(()=>dispatch(away,answer));
  assert.throws(()=>dispatch({...s,month:1},answer));
  const bond = buddy(s).bond;
  s = dispatch(s,answer);
  assert.equal(buddy(s).bond,bond+2);
  assert.equal(s.rng,rng);
  assert.throws(()=>dispatch(s,answer));
  assert.equal(validRun(s),true);
  const copy = JSON.parse(JSON.stringify(s));
  assert.equal(chatBody(copy,lastBuddy(copy)),dm.body);
  try {
    setAppLanguage('zh');
    assert.match(chatBody(copy,lastBuddy(copy)),/[\u3400-\u9fff]/);
    assert.ok(entryText(copy,copy.history.at(-1)).includes(activity.stayed[1]));
  } finally {setAppLanguage('en');}
  const store = {getItem:()=>null,setItem:()=>{}};
  const backup = exportBackup(store,copy,emptyMeta());
  assert.ok(!previewBackup(backup.text).error);
  copy.chatMessages.find(m=>m.buddy).buddy.offer = 'unknown';
  assert.equal(validRun(copy),false);
});

test('the buddy remembers invitations, with no repeat within a month or extra reward for a rain check',()=>{
  let s = student(792), id = buddy(s).id;
  const seen = [];
  for (let month=0; month<24; month++) {
    s.month = month;
    s = dispatch(s,{type:'BUDDY',id,topic:'campus'});
    const seq = lastBuddy(s).buddy.tokens;
    assert.ok(!seen.slice(-2).some(row=>row[0]===seq[0] || row[2]===seq[2]));
    seen.push(seq);
    const stats = s.player.stats, bond = buddy(s).bond;
    s = dispatch(s,{type:'BUDDY_REPLY',id,answer:'later'});
    assert.deepEqual(s.player.stats,stats);
    assert.equal(buddy(s).bond,bond);
  }
});
