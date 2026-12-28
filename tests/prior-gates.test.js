import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun } from '../src/engine/state.js';
import { prepareRun,prelimChance,proposalChance } from '../src/engine/game.js';
import { enterJourney } from '../src/engine/journey.js';
import { gradRecord } from '../src/engine/timeline.js';
import { paperQuality,diamonds } from '../src/engine/paper.js';
import { buildCV } from '../src/engine/epilogue.js';
import { examOdds } from '../src/data/degree.js';
import { readUntil } from './reader-helpers.js';

test('a paper from before admission stays on the CV without changing the committee’s work sample',()=>{
  const answers={name:'Alex',background:'masters',topic:'ml',strength:'research',origin:'us',
    means:'business',buffer:'comfortable',international:false,household:'alone',tradition:'solo',
    publications:'yes',firstGen:'no',ambition:'academic',diy:'yes'};
  const s=readUntil(enterJourney(prepareRun(createRun(17,answers))),'exam');
  const prior=s.projects.find(p=>p.prior);
  assert.equal(prior.id,'prior-0');
  assert.equal(paperQuality(prior),prior.submissionHistory[0].quality);
  assert.equal(diamonds(prior),prior.submissionHistory[0].diamonds);
  const current={...s,projects:s.projects.filter(p=>!p.prior)};
  for(const score of [prelimChance,proposalChance,gradRecord]) {
    assert.ok(Number.isFinite(score(s)),score.name);
    assert.equal(score(s),score(current));
    assert.ok(Number.isFinite(score({...s,projects:[prior]})));
  }
  for(const strategy of ['honest','balanced','bold']) {
    assert.ok(Number.isFinite(examOdds(s,'prelim',strategy,prelimChance(s,strategy),0)));
  }
  const done=readUntil(s,'end');
  assert.ok(done.milestones.graduated);
  assert.ok(JSON.stringify(buildCV(done)).includes(prior.priorVenue));
});
