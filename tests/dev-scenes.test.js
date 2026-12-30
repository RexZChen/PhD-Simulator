import test from 'node:test';
import assert from 'node:assert/strict';
import { stops,trialStorage,loadTrial } from '../src/dev/chapters.js';
import { journeyMoment,choosePage } from '../src/engine/journey.js';
import { loadSave,validRun } from '../src/engine/save.js';
import { defenseRecord,proposalRecord } from '../src/data/objectives.js';
import { sealedPaper } from '../src/data/story.js';

test('development bookmarks restore live, playable choices in separate temporary files',()=>{
  const keys=new Set();
  for(const [id,,key] of stops) {
    assert.ok(!keys.has(id));
    keys.add(id);
    const store=trialStorage();
    assert.ok(loadTrial(id,store,'zh'));
    const {run,meta,error}=loadSave(store);
    assert.equal(error,null);
    assert.ok(validRun(run),id);
    assert.equal(meta.settings.lang,'zh');
    const page=journeyMoment(run);
    assert.ok(page.kind===key || page.key===key,id);
    if(id==='student' || id==='faculty') assert.equal(page.info.app.interview.story.caller,id);
    if(id==='prelim') assert.equal(page.kind,'prelimPrep');
    if(id==='proposal') assert.equal(proposalRecord(run).have,3);
    if(id==='paper') assert.ok(sealedPaper(run));
    if(id==='defense') {
      const d=defenseRecord(run);
      assert.deepEqual([page.kind,d.accepted,d.credited],['exam',1,2]);
    }
    const next=choosePage(run,page.options[0].id);
    assert.ok(validRun(next),id);
    assert.notEqual(journeyMoment(next).token,page.token,id);
    assert.equal(journeyMoment(loadSave(store).run).token,page.token);
    assert.equal(loadSave(trialStorage()).run,null);
  }
  assert.equal(loadTrial('lost-link',trialStorage(),'en'),false);
});
