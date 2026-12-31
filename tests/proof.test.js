import test from 'node:test';
import assert from 'node:assert/strict';
import { firstPaper } from './proof-path.js';
import { journeyMoment,choosePage } from '../src/engine/journey.js';
import { validRun,loadSave,saveRun,emptyMeta } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { editProof } from '../src/engine/proofs.js';
import { readUntil } from './reader-helpers.js';
import { editFor } from '../src/data/proofs.js';
import { rewind } from '../src/ui/rewind.js';
import { clipFor } from '../src/ui/proof-film.js';
import { reportPanel,proofView } from '../src/ui/proof-copy.js';
import { chapterView } from '../src/ui/chapter.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const path=firstPaper();
const {proof,submit,review,paper}=path;
test('a late edit affects its own paper once and costs only what the choice promises',()=>{
  const {s,scene}=proof;
  const before=structuredClone(s);
  for(const [id,prop,n] of [['trim','writingQuality',6],['range','evidence',7],['lead','novelty',5]]) {
    const d=choosePage(s,id,{paperWork:true});
    const p=d.projects.find(x=>x.id===scene.info.id);
    assert.ok(validRun(d));
    // A real tap can jump several weeks of advising, so measure the
    // direct cost before advancing through the rest of the semester.
    const snapshot=structuredClone(s);
    editProof(snapshot,{choice:id,key:scene.key});
    const updated=snapshot.projects.find(x=>x.id===p.id);
    assert.equal(updated[prop],Math.min(100,scene.info[prop]+n));
    assert.equal(snapshot.player.stats.energy,Math.max(0,s.player.stats.energy-(id==='range'?6:0)));
    assert.equal(editFor(d,p.id,1).choice,id);
    assert.equal(journeyMoment(d).kind,'submit');
    assert.equal(editFor(d,p.id,2),undefined);
    assert.equal(clipFor(d,'proof',d.journey.pages.at(-1)).p,p);
    const bad=structuredClone(d);
    bad.journey.pages.at(-1).choice='recipe';
    assert.equal(validRun(bad),false);
  }
  assert.deepEqual(s,before);
});

test('scores, archived replies and results belong to the same visible submission, in both languages',async()=>{
  await loadLanguage('zh');
  const before=structuredClone(review.s);
  const p=review.scene.info;
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const reports=reportPanel(review.s,p);
    for(const r of p.reviewers) assert.ok(reports.includes(r.score+'/10'));
    assert.equal(clipFor(review.s,'reviews',null,{project:p}).scores.length,p.reviewers.length);
    assert.equal(clipFor(paper.s,'result',{kind:'paper',ref:p.id,value:1}),undefined);
    const a=chapterView(paper.s,paper.scene);
    const copy=structuredClone(paper.s);
    copy.projects.find(x=>x.id===p.id).submissionHistory[0].outcome='Desk Reject';
    assert.deepEqual(chapterView(copy,journeyMoment(copy)),a);
    assert.ok(!JSON.stringify(proofView(proof.s,proof.scene)).includes('undefined'));
    const result=clipFor(paper.next,'result',paper.next.journey.pages.at(-1));
    assert.equal(result.p.id,p.id);
    assert.equal(result.yes,!!paper.next.journey.pages.at(-1).accepted);
    const reply=clipFor(review.next,'reply',review.next.journey.pages.at(-1));
    assert.notEqual(reply.first,reply.second);
    assert.match(reply.second,lang==='zh'?/感谢/:/Thank/);
  }
  setAppLanguage('en');
  assert.deepEqual(review.s,before);
});

test('save, reload and rewind preserve the edit before it reached the advisor',()=>{
  const storage=trialStorage();
  saveRun(storage,paper.next,emptyMeta());
  const {run}=loadSave(storage);
  assert.ok(validRun(run));
  assert.equal(editFor(run,proof.scene.info.id,1).choice,'trim');
  const end=readUntil(run,'end');
  const at=end.journey.pages.findIndex(p=>p.kind==='review');
  const replay=rewind(end,0,at);
  let result;
  do result=replay.next();while(!result.done);
  assert.equal(journeyMoment(result.value).token,review.scene.token);
  assert.deepEqual(journeyMoment(result.value).info.reviewers,review.scene.info.reviewers);
  assert.deepEqual(journeyMoment(submit.next).info.reviewers,review.scene.info.reviewers);
  assert.equal(firstPaper(4,{paperWork:false}).proof,undefined);
});
