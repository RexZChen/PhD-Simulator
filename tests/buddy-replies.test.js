import test from 'node:test';
import assert from 'node:assert/strict';
import weights from '../src/data/reply-weights.json' with {type:'json'};
import { replyBank,replyTopics,replyRows,replyPair,validReply } from '../src/data/buddy-replies.js';
import { buddyModel } from '../src/engine/buddy.js';
import { topics,voices } from '../src/engine/buddy-language.js';
import { attachReplies,beginReply } from '../src/engine/reply-model.js';
import { pingBuddy,repliesReady,sampleReply } from '../src/engine/buddy-pings.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { emptyMeta,validRun,loadSave } from '../src/engine/save.js';
import { exportBackup,importBackup } from '../src/engine/backup.js';
import { trialStorage } from '../src/dev/chapters.js';
import { pick,scene,readUntil } from './reader-helpers.js';
import { buddyHistory,labNote,lastGoodbye } from '../src/ui/buddy-post.js';
import { sealedPaper } from '../src/data/story.js';

test('the offline reply head shares the trained recurrent matrix and can mix each pair of phrases without repetition',()=>{
  assert.equal(repliesReady(),true);
  const model=attachReplies(buddyModel,weights);
  assert.equal(model.recurrent,buddyModel.recurrent);
  assert.equal(model.embedding.length+model.output.length,7560);
  assert.equal(attachReplies(buddyModel,{...weights,size:14}),undefined);
  assert.equal(attachReplies(buddyModel,{...weights,bytes:'ABCD'}),undefined);
  const rng={rng:345},lines=new Set();
  for(const topic of replyTopics) {
    assert.ok(topics.includes(replyBank[topic][0]));
    assert.notDeepEqual(beginReply(buddyModel,topic,0),beginReply(buddyModel,topic,1));
    let mixed=false;
    const past=[];
    for(let i=0;i<60;i++) {
      const tokens=sampleReply(topic,i%voices,rng,past);
      assert.ok(validReply({tokens,topic}));
      for(const row of past.slice(-2)) {
        assert.notEqual(row[0],tokens[0]);
        assert.notEqual(row[1],tokens[1]);
      }
      const [en,zh]=replyPair({tokens});
      assert.doesNotMatch(en,/undefined|NaN|\p{Script=Han}/u);
      assert.match(zh,/\p{Script=Han}/u);
      if(!replyRows[topic].some(([a,b])=>a===tokens[0] && b===tokens[1])) mixed=true;
      lines.add(zh);
      past.push(tokens);
    }
    assert.ok(mixed);
  }
  assert.ok(lines.size>200);
  assert.equal(validReply({topic:'draft',tokens:replyRows.lost[0]}),false);
  assert.equal(validReply({topic:'toString',tokens:[]}),false);
});

test('one message per milestone, no gameplay roll or forced response, and bilingual DM history survives a backup',()=>{
  const s=readUntil(1,'lab1'),before=structuredClone(s),line=pingBuddy(s,'draft');
  assert.ok(line);
  assert.equal(pingBuddy(s,'draft'),undefined);
  assert.equal(s.rng,before.rng);
  assert.deepEqual(scene(s),scene(before));
  assert.equal(s.history.length,before.history.length);
  assert.match(labNote(s,line),/LabChat/);
  assert.match(buddyHistory(s),/data-buddy-post="draft"/);
  const storage=trialStorage(),copy=exportBackup(storage,s,emptyMeta());
  assert.ifError(copy.error);
  assert.ifError(importBackup(storage,copy.text).error);
  assert.deepEqual(loadSave(storage).run.journey.phone.pings,[line]);
  assert.ok(validRun(s));
  for(const invalid of [{name:''},{page:9999},{topic:'lost'},{tokens:[1,2,3]},{note:10000000}]) {
    const bad=structuredClone(s);
    Object.assign(bad.journey.phone.pings[0],invalid);
    assert.ok(!validRun(bad));
  }
});

test('a quick career gets private encouragement, including a real goodbye. Sealed outcomes are never tipped off',()=>{
  let s=newJourney(prepareRun(drawApplicant(10)),{readerPace:'quick'});
  let unopened=0;
  for(let i=0;i<240 && scene(s).kind!=='end';i++) {
    const m=scene(s),o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    const next=pick(s,o.id,{paperWork:true,handMail:true});
    const post=next.journey.phone.pings?.at(-1);
    if(sealedPaper(next)) {
      unopened++;
      assert.equal(buddyHistory(next),'');
      assert.ok(!post || post.page<next.journey.pages.length);
    }
    if(post?.page===next.journey.pages.length && ['sent','draft','exam'].includes(post.topic)) {
      const off=pick(s,o.id,{paperWork:true,handMail:true,buddyEnabled:false});
      assert.deepEqual(off.journey.phone.pings,s.journey.phone.pings);
    }
    s=next;
  }
  assert.ok(unopened);
  assert.equal(s.phase,'ending');
  const topics=new Set(s.journey.phone.pings.map(o=>o.topic));
  assert.ok(topics.size>=4);
  assert.ok(topics.has('sent'));
  assert.equal(lastGoodbye(s).topic,s.milestones.graduated?'grad':'leaving');
  assert.ok(validRun(s));
});
