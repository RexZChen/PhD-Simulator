import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick,scene } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { chapterView } from '../src/ui/chapter.js';
import { timelyOffers } from '../src/data/placements.js';
import { talks,agreement,openQuestion } from '../src/data/defense-talk.js';
import { proposalRecord,defenseRecord,validScope,creditedPapers } from '../src/data/objectives.js';
import { manuscripts,waiting } from '../src/data/manuscripts.js';
import { defenseTalkScene } from '../src/engine/defense-talk.js';
import { rewind } from '../src/ui/rewind.js';

const start=newJourney(prepareRun(drawApplicant(6)));
const vote=readUntil(start,'proposal');
const deal=readUntil(pick(vote,'balanced'),'deal');
const hearing=readUntil(pick(deal,'cut'),'defense');

test('proposal consumes its three first authorships once. The oral creates a new scope, not a second credit',()=>{
  assert.equal(scene(vote).kind,'exam');
  assert.deepEqual(proposalRecord(vote),{have:3,need:3,eligible:true,booked:true});
  assert.ok(openQuestion(vote));
  assert.ok(talks(vote).length);
  assert.ok(!agreement(vote));
  for(const [choice,answers,need] of [['balanced','bb',3],['bold','rr',4]]) {
    const next=pick(vote,choice,{answers});
    assert.ok(validRun(next));
    const d=defenseRecord(next);
    assert.equal(d.need,need);
    assert.equal(d.baseline,3);
    assert.equal(d.have,0);
    assert.equal(d.agreed,false);
    assert.equal(next.milestones.scope.month,vote.month);
    assert.equal(next.milestones.scope.qa,need===4?-65:100);
    next.milestones.scope.baseline=0;
    assert.equal(validScope(next),false);
  }
});

test('advisor funding and the oral change the opening terms',()=>{
  const s=structuredClone(deal);
  assert.equal(scene(s).kind,'defenseTalk');
  assert.equal(scene(s).info.round,talks(s).length+1);
  const bid=()=>defenseTalkScene(s).info;
  s.advisor.funding=90;
  s.milestones.scope.qa=-35;
  assert.equal(bid().bid,3);
  assert.equal(bid().reason,'funded');
  s.milestones.scope.qa=65;
  assert.equal(bid().bid,2);
  s.milestones.scope.qa=-35;
  s.advisor.funding=15;
  assert.equal(bid().bid,2);
  assert.equal(bid().reason,'lean');
  const held=pick(deal,'agree');
  assert.ok(validRun(held));
  assert.equal(agreement(held).value,2);
  assert.ok(!defenseTalkScene(held));
});

test('one live offer can reopen the paper count. Getting a date is a separate, informed conversation',()=>{
  const cohort=newJourney(prepareRun(drawApplicant(3)));
  delete cohort.journey.patentEdition;
  const ready=readUntil(cohort,(s,m)=>m.kind==='defenseTalk' && m.key==='offer',
    {ask:'sample',proof:'work',deal:'agree',patentDisclosure:'ignore',searchPlan:'focus'});
  assert.equal(ready.jobs.faculty.stage,'offered');
  assert.equal(timelyOffers(ready).length,1);
  assert.equal(agreement(ready).value,2);
  const old=structuredClone(ready);
  old.jobs.regional.deadlineMonth=old.month-1;
  assert.equal(defenseTalkScene(old),undefined);
  const kept=pick(ready,'keep');
  assert.ok(validRun(kept));
  assert.equal(agreement(kept).value,2);
  assert.equal(kept.jobs.secret.disclosed,ready.jobs.secret.disclosed);
  const amended=pick(ready,'show');
  assert.ok(validRun(amended));
  assert.equal(agreement(amended).value,1);
  assert.ok(amended.jobs.secret.disclosed || amended.jobs.secret.discovered);
  assert.equal(defenseTalkScene(amended),undefined);
  assert.equal(scene(amended).kind,'clock');
  const view=chapterView(amended,scene(amended));
  assert.match(view.body,/Expected Defense Date/);
  assert.doesNotMatch(view.labels.show[0],/Show the offer/);
  const dated=pick(amended,'show');
  assert.ok(validRun(dated));
  assert.equal(agreement(dated).value,1);
});

test('one accepted + two genuine pending decisions can graduate. A rejection or old review removes a credit',()=>{
  assert.equal(scene(hearing).kind,'exam');
  assert.equal(scene(hearing).key,'defense');
  assert.equal(agreement(hearing).choice,'cut');
  assert.equal(agreement(hearing).value,1);
  const record=defenseRecord(hearing);
  assert.deepEqual(record,{baseline:3,have:3,need:3,accepted:1,review:2,credited:2,minAccepted:1,extra:false,agreed:true});
  const altered=structuredClone(hearing);
  const pending=manuscripts(altered).filter(waiting);
  assert.equal(creditedPapers(altered,record,pending).size,2);
  const [a,b]=pending;
  a.status='Rejected';
  assert.equal(defenseRecord(altered).have,2);
  altered.milestones.scope.pending.push({id:b.id,attempt:b.submissionHistory.length});
  assert.equal(defenseRecord(altered).have,1);
  const next=pick(hearing,'balanced',{answers:'bb'});
  assert.equal(next.milestones.defense,'pass');
  assert.deepEqual(next.milestones.defendedWith,{accepted:1,review:2,credited:2});
  assert.ok(validRun(next));
  next.milestones.defendedWith.credited=3;
  assert.equal(validRun(next),false);
});

test('a rewind to the last meeting restores the question and all original terms before the signature',()=>{
  const index=hearing.journey.pages.indexOf(agreement(hearing));
  const replay=rewind(readUntil(hearing,'end'),0,index);
  let result;
  do result=replay.next();while(!result.done);
  const prior=result.value;
  assert.ok(openQuestion(prior));
  assert.equal(scene(prior).key,'deal');
  assert.deepEqual(scene(prior).info,scene(deal).info);
  const written=pick(prior,'witness');
  assert.equal(defenseRecord(written).minAccepted,2);
  assert.ok(validRun(written));
});
