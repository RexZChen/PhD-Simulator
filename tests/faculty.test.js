import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { past } from '../src/data/degree.js';
import { facultyTargets,merit,rankFile,rankTalk,rankVisit } from '../src/data/faculty.js';
import { validRun } from '../src/engine/save.js';
import { careerBeat } from '../src/engine/story.js';
import { pendingTransition } from '../src/engine/journey.js';
import { applicationReview,referenceReview } from '../src/ui/references.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { chapterView } from '../src/ui/chapter.js';

test('office hours can put a specific ally on the committee and in the sealed packet',()=>{
  const roster=readUntil(1,'committee',{course:'office'});
  const member=scene(roster).info.ally;
  assert.equal(member.id,past(roster,'course').ref);
  const old=structuredClone(roster.committee);
  const quality={};
  for(const id of ['star','reader','ally']) {
    const choice=pick(roster,id);
    assert.equal(choice.committee[0],scene(roster).info.names[id]);
    if(id==='ally') assert.equal(past(choice,'committee').result,member.id);
    const open=readUntil(choice,'target');
    assert.equal(open.letters?.asked?.length??0,0);
    const results=readUntil(open,(s,m)=>['shortlist','zoom'].includes(m.kind));
    const writers=results.letters.asked.filter(l=>l.status==='yes');
    const chosen=writers.filter(w=>w.person===choice.committee[0]);
    assert.equal(chosen.length,1);
    quality[id]=chosen[0].quality;
    assert.ok(writers.every(l=>['advisor','committee','collaborator'].includes(l.kind)));
    assert.equal(referenceReview(results),'');
    assert.equal(applicationReview(results),undefined);
    assert.equal(careerBeat(results),null);
  }
  assert.ok(quality.ally>quality.reader && quality.reader>quality.star);
  assert.deepEqual(roster.committee,old);
});

test('one application competes with the same fictional pool when reloaded, without consuming the calendar RNG',()=>{
  const s=readUntil(23,'target');
  const before=structuredClone(s);
  const [university,top,local]=facultyTargets(s);
  assert.ok(top.size>university.size && university.size>local.size);
  assert.ok(university.ally);
  const collaborator=s.contacts.find(c=>c.id===university.ally);
  assert.equal(university.org,collaborator.org);
  const committee={score:64},pi={quality:69};
  const base=merit(s,university,committee,pi);
  assert.ok(merit(s,{...university,ally:null},committee,pi)<base);
  assert.ok(merit(s,university,{score:45},pi)<base);
  assert.ok(merit(s,university,committee,{quality:43})<base);
  const lower=structuredClone(s);
  lower.program.prestige-=20;
  assert.ok(merit(lower,university,committee,pi)<base);
  const fewer=structuredClone(s);
  fewer.counts.accepted--;
  assert.ok(merit(fewer,university,committee,pi)<base);
  const grant=structuredClone(s);
  const award=past(grant,'fund');
  Object.assign(award,{choice:'help',result:'won'});
  const assisted=merit(grant,university,committee,pi);
  award.choice='paper';
  assert.ok(assisted>merit(grant,university,committee,pi));
  const pool=rankFile(s,university,{merit:base,letters:64});
  assert.deepEqual(pool,rankFile(JSON.parse(JSON.stringify(s)),university,{merit:base,letters:64}));
  assert.equal(pool.rivals.length,university.interviews-1);
  assert.equal(pool.letterPercentile<=100 && pool.letterPercentile>=0,true);
  const best=rankFile(s,university,{merit:200,letters:100});
  assert.equal(best.rank,1);
  assert.equal(best.letterPercentile,100);
  assert.ok(pool.letterPercentile>rankFile(s,university,{merit:base,letters:25}).letterPercentile);
  assert.deepEqual(before,s);
});

test('no file, no call, no visit and a lost vote lead to four distinct exits without a graduation reroll',async()=>{
  await loadLanguage('zh');
  for(const [seed,stage,n] of [[117,'letters',0],[1,'file',0],[14,'video',1],[9,'campus',2]]) {
    const no=readUntil(seed,'shortlist');
    const f=no.jobs.faculty;
    assert.equal(f.round,stage);
    assert.equal(scene(no).key,stage);
    assert.ok(pendingTransition(no));
    assert.equal([past(no,'zoom'),past(no,'visit')].filter(Boolean).length,n);
    assert.equal(!!f.pool,stage!=='letters');
    assert.equal(careerBeat(no),null);
    const end=readUntil(pick(no,'leave'),'end');
    assert.ok(end.milestones.graduated);
    assert.notEqual(end.jobs.chosen,'tenure_track');
    assert.ok(!end.jobs.offers.includes('tenure_track'));
    const card=applicationReview(end);
    assert.equal(card.kind,'market');
    assert.equal(card.big,f.pool?'#'+f.pool.rank:f.packet.ids.length+'/4');
    if(f.pool) {
      assert.match(card.label,/File review/);
      assert.equal(card.stats[1][1],f.talk?f.talk.place+'/'+f.interviews:f.interviews);
      assert.equal(card.stats[2][1],f.vote?f.vote+'/'+f.visitors:f.visitors);
    }
    const review=referenceReview(end);
    for(const l of end.letters.asked.filter(l=>l.status==='yes')) {
      assert.ok(review.includes(l.person));
      assert.ok(review.includes(Math.round(l.quality)+'/100'));
    }
    const before=JSON.stringify(end);
    try {
      setAppLanguage('zh');
      if(f.pool) assert.match(applicationReview(end).label,/初筛排名/);
      assert.match(referenceReview(end),f.pool?/本局模拟/:/未集齐/);
      if(f.pool) assert.ok(referenceReview(end).includes(f.pool.letterPercentile+'%'));
      assert.equal(JSON.stringify(end),before);
    } finally {setAppLanguage('en');}
  }
});

test('the first screening, video and visit share the same shortlist and require a vote to get the named offer',()=>{
  const interview=readUntil(221,'zoom');
  const f=interview.jobs.faculty;
  assert.ok(f.pool.rank<=f.interviews);
  assert.equal(interview.jobs.regional,undefined);
  assert.equal(f.packet.ids.length,4);
  assert.equal(f.packet.complete,true);
  assert.ok(interview.letters.closed && pendingTransition(interview));
  const travel=readUntil(JSON.parse(JSON.stringify(interview)),'visit');
  const visit=travel.jobs.faculty;
  assert.ok(visit.talk.place<=f.visitors);
  assert.deepEqual(visit.talk,rankTalk(f,visit.videoBonus));
  assert.equal(visit.talk.rivals.length,f.visitors-1);
  assert.equal(travel.jobs.regional,undefined);
  const hired=readUntil(travel,'job');
  assert.equal(rankVisit(visit,hired.jobs.faculty.visitBonus),1);
  assert.equal(hired.jobs.faculty.vote,1);
  assert.equal(hired.jobs.regional.kind,'tenure_track');
  assert.equal(hired.jobs.regional.orgName,f.org);
  assert.equal(hired.jobs.regional.prestige,f.prestige);
  assert.ok(pendingTransition(travel));
  assert.ok(!pendingTransition(hired));
  for(const damage of [
    f=>{f.packet.ids.length=0;}, f=>{f.pool.rivals.pop();}, f=>{f.pool.rank=0;},
    f=>{f.vote=2;}, f=>{delete f.talk;}, f=>{f.videoBonus=null;}, f=>{f.visitBonus='x';},
  ]) {
    const broken=structuredClone(hired);
    damage(broken.jobs.faculty);
    assert.equal(validRun(broken),false);
  }
});

test('a condition on a defense date names the right evidence. A real handover can satisfy it.',()=>{
  const refusal=pick(readUntil(34,'clock'),'show');
  assert.equal(refusal.grad.condition,'handover');
  assert.match(chapterView(refusal,scene(refusal)).body,/run your code/);
  const notes=pick(refusal,'notes');
  assert.ok(notes.grad.settled);
  assert.equal(notes.grad.conditionHandover.recipientId,past(notes,'refusal').ref);
  assert.ok(!notes.flags.committeeBacking);
  assert.equal(notes.grad.targetMonth,notes.milestones.plannedDefense);
  assert.ok(validRun(notes));
});
