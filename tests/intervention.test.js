import test from 'node:test';
import assert from 'node:assert/strict';
import { start,scene,pick,readUntil } from './reader-helpers.js';
import { lastPage } from '../src/data/journey.js';
import { heldReview } from '../src/engine/intervention.js';
import { pendingTransition,playPage } from '../src/engine/journey.js';
import { emptyMeta,loadSave,readSlot,saveRun,validRun,writeSlot } from '../src/engine/save.js';
import { forkIndex,forks,rewind } from '../src/ui/rewind.js';

const ids=s=>scene(s).options.map(o=>o.id);
const pages=(s,kind)=>s.journey.pages.filter(p=>p.kind===kind);
const project=(s,id)=>s.projects.find(p=>p.id===id);
const at=(kind,key)=>(s,m)=>m.kind===kind && m.key===key;
const answer=m=>m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
function reload(s,slot=false) {
  const data=new Map();
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  assert.ok(validRun(s));
  if(slot) {
    assert.equal(writeSlot(store,1,s),null);
    return readSlot(store,1);
  }
  assert.equal(saveRun(store,s,emptyMeta()).error,null);
  return loadSave(store).run;
}

// Generate an old bookmark using the actual pre-intervention reader. No
// papers, meeting decisions, votes or calendar dates are inserted by hand.
function legacy(seed,pace='story',stop=m=>m.kind==='petition' && m.options.length===1) {
  let s=start(seed,pace);
  s.journey.reconstructing=true;
  for(let turn=0;turn<195 && !s.ending;turn++) {
    const m=scene(s);
    if(stop(m)) {
      if(m.kind==='petition') assert.deepEqual(ids(s),['master']);
      assert.equal(s.journey.interactiveFrom,undefined);
      assert.equal(validRun(s),false,'a temporary replay flag cannot be saved');
      delete s.journey.reconstructing;
      return reload(s,true);
    }
    s=pick(s,answer(m).id);
  }
  assert.fail('Missing old bookmark for seed '+seed);
}

function reopen(end,i=forkIndex(end)) {
  const p=end.journey.pages[i];
  const flow=rewind(end,42,i);
  let step;
  do step=flow.next(); while(!step.done);
  const s=step.value;
  assert.ok(validRun(s));
  assert.equal(s.rng,p.rng);
  assert.equal(s.history.length,p.start);
  assert.equal(s.journey.pages.length,i);
  assert.equal(s.journey.phone.edition,42);
  assert.deepEqual(s.journey.prior,{at:i,choice:p.choice});
  assert.deepEqual([scene(s).kind,scene(s).key],[p.kind,p.key]);
  return s;
}

test('a joint short paper needs a real friend, keeps the lead and opens the right decision once',()=>{
  const s=readUntil(4,at('audit','proposal@first'));
  const {draft,partner,g}=scene(s).info;
  const attempt=draft.submissionHistory.length+1;
  assert.equal(s.month,28);
  assert.deepEqual(ids(s),['plan','short','together','back']);
  const before=structuredClone(s);
  const together=pick(s,'together');
  const page=lastPage(together),work=project(together,draft.id);
  assert.deepEqual(s,before);
  assert.deepEqual([page.ref,page.value,page.result,page.nextExam],[draft.id,attempt,partner.id,g.date]);
  assert.equal(work.collaborators.filter(name=>name===partner.name).length,1);
  assert.equal(together.peers.find(p=>p.id===partner.id).bond,Math.min(100,partner.bond+6));
  assert.equal(work.submissionHistory.length,attempt);
  assert.equal(work.submissionHistory.at(-1).venueId,'workshop');
  assert.equal(work.status,'Submitted');
  assert.equal(together.counts.accepted,s.counts.accepted);
  assert.ok(page.impact.health<0 && page.impact.energy<0);
  assert.ok(heldReview(together,draft.id,attempt));
  assert.ok(!heldReview(together,draft.id,attempt-1));
  assert.throws(()=>playPage(together,scene(s).token,'together').next());

  const letter=readUntil(reload(together),'paper');
  assert.equal(letter.month,work.timeline.decision);
  assert.deepEqual(scene(letter).info.map(x=>[x.project.id,x.attempt]),[[draft.id,attempt]]);
  const opened=pick(letter,'open');
  assert.equal(lastPage(opened).accepted,1);
  assert.equal(opened.counts.accepted,s.counts.accepted+1);
  assert.equal(project(opened,draft.id).submissionHistory.length,attempt);
  const hearing=readUntil(opened,at('hearing','proposal'));
  assert.equal(scene(hearing).info.filed,false);
  const renewal=readUntil(pick(hearing,'cosign'),'audit');
  assert.equal(scene(renewal).key,'proposal@38');
  assert.ok(!ids(renewal).includes('together'));
  assert.ok(!ids(renewal).includes('back'));

  const solo=pick(s,'short');
  assert.equal(project(solo,draft.id).submissionHistory.length,attempt-1);
  assert.ok(!heldReview(solo,draft.id,attempt));
  const exam=readUntil(solo,at('exam','proposal'));
  assert.equal(project(exam,draft.id).submissionHistory[attempt-1].venueId,'workshop');
  assert.equal(exam.month,g.date);
});

test('getting a signature during the audit saves the cost of a rushed appeal',()=>{
  const s=readUntil(4,at('audit','proposal@first'));
  const early=pick(s,'back');
  const signature=lastPage(early);
  assert.equal(signature.result,scene(s).info.signer.id);
  assert.equal(signature.ref,scene(s).info.signer.name);
  const hearing=readUntil(reload(early),at('hearing','proposal'));
  const {signer,filed,extra}=scene(hearing).info;
  assert.ok(filed);
  assert.deepEqual([signer.id,signer.name],[signature.result,signature.ref]);
  const appeal=pick(hearing,'cosign');
  assert.equal(lastPage(appeal).ref,signer.id);
  assert.equal(lastPage(appeal).nextExam,extra);
  assert.equal(appeal.milestones.proposalMonth,extra);
  assert.equal(lastPage(appeal).impact.energy,undefined);
  assert.ok(lastPage(appeal).impact.hope>0);
});

test('a denied proposal vote persists until answered and schedules one final attempt on appeal',()=>{
  const s=reload(readUntil(35,at('hearing','proposal')));
  const {extra,reason}=scene(s).info;
  assert.equal(reason,'vote');
  assert.equal(s.journey.vote,'proposal');
  assert.equal(lastPage(s).ref,'denied');
  assert.equal(s.milestones.proposalAttempts,2);
  assert.ok(pendingTransition(s));
  assert.deepEqual(ids(s),['cosign','master']);
  const invalid=structuredClone(s);
  invalid.journey.vote='prelim';
  assert.equal(validRun(invalid),false);
  const again=pick(s,'cosign');
  assert.equal(again.journey.vote,undefined);
  assert.equal(again.milestones.proposal,'retake');
  assert.equal(lastPage(again).result,'vote');
  assert.equal(lastPage(again).nextExam,extra);
  const retake=readUntil(reload(again,true),at('exam','proposal'));
  assert.equal(retake.month,extra);
  assert.equal(retake.milestones.proposalAttempts,2);
  const result=pick(retake,'balanced');
  assert.equal(result.milestones.proposalAttempts,3);
  assert.equal(result.milestones.proposal,'pass');
  const declined=pick(s,'master');
  assert.equal(lastPage(declined).result,'signed');
  assert.equal(declined.journey.vote,undefined);
  const back=reopen(declined);
  assert.equal(back.journey.vote,'proposal');
  assert.deepEqual(ids(back),ids(s));
  assert.deepEqual(lastPage(pick(back,'cosign')),lastPage(again));
});

test('a pre-upgrade compulsory exit now offers a wait or a cosigner, and replays across the upgrade boundary',()=>{
  const s=legacy(4),index=s.journey.pages.length;
  assert.deepEqual([s.month,scene(s).kind,scene(s).key],[39,'hearing','proposal']);
  assert.deepEqual(ids(s),['wait','cosign','master']);
  assert.equal(s.journey.interactiveFrom,undefined);
  assert.deepEqual(pages(s,'audit'),[]);
  assert.ok(pendingTransition(s));
  const {review,extra,signer,pending}=scene(s).info;
  assert.deepEqual(pending.map(x=>x.timeline.decision),[40,42]);
  const wait=pick(s,'wait');
  const p=lastPage(wait);
  assert.equal(wait.journey.interactiveFrom,index);
  assert.equal(wait.milestones.proposalMonth,review.timeline.decision);
  assert.deepEqual([p.ref,p.value,p.nextExam],[review.id,review.submissionHistory.length,40]);
  assert.ok(heldReview(wait,review.id,p.value));
  assert.equal(scene(wait).kind,'paper');
  assert.equal(scene(wait).info[0].project.id,review.id);
  const exam=readUntil(reload(wait),at('exam','proposal'));
  assert.equal(exam.month,40);
  const passed=pick(exam,'balanced');
  assert.equal(passed.milestones.proposal,'pass');
  const end=reload(readUntil(passed,'end'));
  assert.ok(end.milestones.graduated);
  const older=reopen(end,index);
  assert.deepEqual(ids(older),ids(s));
  assert.equal(older.journey.interactiveFrom,undefined);
  const cosign=pick(older,'cosign');
  assert.equal(cosign.journey.interactiveFrom,index);
  assert.equal(cosign.milestones.proposalMonth,extra);
  assert.equal(lastPage(cosign).ref,signer.id);
  assert.ok(extra>review.timeline.decision && lastPage(cosign).impact.energy<0);
  const replay=reopen(end,exam.journey.pages.length);
  assert.equal(replay.journey.interactiveFrom,index);
  assert.deepEqual(pages(replay,'hearing'),[p]);
  assert.equal(pick(replay,'balanced').milestones.proposal,'pass');
});

test('a final-month held decision can complete an old defense file and still requires the corridor vote',()=>{
  const s=legacy(120);
  assert.deepEqual(ids(s),['wait','master']);
  assert.equal(s.month,70);
  const v=pick(s,'wait');
  assert.equal(v.month,71);
  assert.equal(v.milestones.defenseMonth,71);
  assert.equal(v.milestones.defensePetitionUsed,true);
  assert.equal(scene(v).kind,'paper');
  assert.equal(lastPage(v).accepted,undefined);
  const opened=pick(reload(v),'open');
  assert.equal(lastPage(opened).accepted,1);
  const exam=readUntil(opened,at('exam','defense'));
  const corridor=pick(exam,'balanced');
  assert.equal(scene(corridor).kind,'corridor');
  assert.ok(pendingTransition(corridor));
  assert.equal(lastPage(corridor).ref,'waiting');
  const end=readUntil(pick(reload(corridor),'wait'),'end');
  assert.equal(end.milestones.defense,'pass');
  assert.ok(end.milestones.graduated);
  assert.equal(pages(end,'hearing').length,1);
});

test('a late review cannot buy time beyond funding, but both exit choices remain real in an old quick save',()=>{
  const s=legacy(2,'quick');
  const index=s.journey.pages.length;
  assert.equal(s.month,70);
  assert.ok(scene(s).info.pending[0].timeline.decision>71);
  assert.equal(scene(s).info.canContinue,false);
  assert.deepEqual(ids(s),['credit','job']);
  for(const id of ['wait','cosign','file','master']) assert.throws(()=>pick(s,id));
  const credit=reload(pick(s,'credit')),job=reload(pick(s,'job'));
  for(const end of [credit,job]) {
    assert.equal(end.ending.id,'master');
    assert.equal(end.journey.interactiveFrom,index);
    assert.equal(lastPage(end).result,'closed');
    assert.equal(end.milestones.graduated,false);
    assert.equal(end.counts.accepted,s.counts.accepted);
    assert.equal(end.jobs.offers.length,s.jobs.offers.length);
    assert.ok(!pendingTransition(end));
    assert.ok(forkIndex(end)>0 && forkIndex(end)<index);
    assert.ok(!forks(end).includes(index));
    assert.throws(()=>rewind(end,0,index).next());
  }
  assert.ok(job.career>credit.career);
  assert.equal(lastPage(job).ref,scene(s).info.friend.id);
  assert.notDeepEqual(credit.ending.pairs,job.ending.pairs);
  const earlier=reopen(credit);
  assert.equal(earlier.journey.interactiveFrom,undefined);
  const resumed=pick(earlier,ids(earlier)[0]);
  assert.equal(resumed.journey.interactiveFrom,earlier.journey.pages.length);
  assert.ok(validRun(resumed));
});

test('a previously conditional prelim can wait for one attempt when two decisions arrive together',()=>{
  const s=legacy(103,'quick',m=>m.kind==='event' && m.key==='cs_preprint');
  assert.equal(s.milestones.prelim,'conditional');
  assert.equal(s.counts.accepted,0);
  const warning=pick(s,'post');
  assert.equal(scene(warning).key,'condition@first');
  assert.equal(warning.journey.interactiveFrom,s.journey.pages.length);
  const submit=readUntil(warning,'submit');
  assert.deepEqual(ids(submit),['workshop','tmlrgh']);
  const hearing=readUntil(pick(submit,'tmlrgh'),at('hearing','condition'));
  const {pending,review,extra}=scene(hearing).info;
  assert.equal(hearing.month,35);
  assert.deepEqual(pending.map(x=>x.timeline.decision),[36,36]);
  assert.deepEqual(ids(hearing),['wait','cosign','master']);
  const later=pick(hearing,'cosign');
  assert.equal(later.milestones.conditionMonth,extra);
  assert.ok(later.milestones.proposalMonth>extra);
  const wait=reload(pick(hearing,'wait'));
  assert.equal(wait.milestones.conditionMonth,36);
  assert.equal(scene(wait).kind,'paper');
  const letters=scene(wait).info;
  assert.deepEqual(letters.map(x=>x.file.outcome),['Accept','Reject']);
  assert.equal(lastPage(wait).ref,review.id);
  for(const {project,attempt} of letters)
    assert.equal(heldReview(wait,project.id,attempt),project.id===review.id);
  const opened=pick(wait,'open');
  const receipt=lastPage(opened);
  assert.deepEqual([receipt.accepted,receipt.rejected],[1,1]);
  assert.deepEqual(receipt.batch,[{id:letters[1].project.id,attempt:letters[1].attempt}]);
  const advanced=readUntil(reload(opened),s=>s.month>36);
  assert.equal(advanced.milestones.prelim,'pass');
  assert.equal(advanced.counts.accepted,1);
  assert.equal(pages(advanced,'hearing').length,1);
});

test('without a sponsor a real teaching assignment buys one short extension',()=>{
  const s=readUntil(start(4,'quick'),at('hearing','proposal'),{
    fund:'paper',committee:'star',term2:'train',review:'weakest',revise:'abandon',
  });
  assert.deepEqual(ids(s),['teach','master']);
  assert.ok(!scene(s).info.signer);
  assert.throws(()=>pick(s,'cosign'));
  const extended=reload(pick(s,'teach'));
  assert.equal(extended.ta,true);
  assert.equal(extended.flags.extraTA,true);
  assert.ok(extended.player.skills.teaching>s.player.skills.teaching);
  assert.ok(lastPage(extended).impact.energy<0);
  assert.equal(lastPage(extended).nextExam,s.month+3);
  assert.equal(extended.milestones.proposalMonth,s.month+3);
  assert.equal(scene(extended).kind,'audit');
  const last=readUntil(extended,at('hearing','proposal'));
  assert.equal(last.month,s.month+3);
  assert.deepEqual(ids(last),['credit','job']);
  assert.throws(()=>pick(last,'teach'));
});

test('a hearing can file one genuine revision, never guarantee acceptance or file it again',()=>{
  // The earlier MX–Japan route now saves the student a visa fee, which
  // changes the funding story. This applicant reaches the same hearing.
  const s=readUntil(start(195,'quick'),at('hearing','defense'));
  const {draft,shortfall}=scene(s).info;
  assert.equal(shortfall,1);
  assert.equal(draft.status,'Advisor Review');
  assert.deepEqual(ids(s),['file','master']);
  const filed=pick(s,'file');
  const p=lastPage(filed),work=project(filed,draft.id);
  assert.deepEqual([p.ref,p.value,p.nextExam],[draft.id,draft.submissionHistory.length+1,71]);
  assert.ok(heldReview(filed,draft.id,p.value));
  assert.equal(work.submissionHistory.length,p.value);
  assert.equal(work.submissionHistory.at(-1).venueId,'workshop');
  assert.equal(filed.milestones.defensePetitionUsed,true);
  assert.equal(scene(filed).kind,'paper');
  assert.ok(scene(filed).info[0].file.outcome.endsWith('Reject'));
  const final=pick(reload(filed),'open');
  assert.equal(scene(final).kind,'hearing');
  assert.equal(scene(final).key,'defense');
  assert.equal(lastPage(final).kind,'paper');
  assert.equal(final.month,71);
  assert.equal(final.counts.accepted,s.counts.accepted);
  assert.equal(project(final,draft.id).submissionHistory.length,p.value);
  assert.deepEqual(ids(final),['credit','job']);
  assert.throws(()=>pick(final,'file'));
});

test('the yearbook can reopen an earlier semester without replaying the compulsory exit or editing the ending',()=>{
  const end=reload(readUntil(8,'end'));
  assert.equal(lastPage(end).kind,'hearing');
  assert.equal(lastPage(end).result,'closed');
  assert.equal(end.ending.id,'master');
  const original=structuredClone(end);
  const list=forks(end),journal=end.journey.pages;
  const semester=journal.findIndex(p=>p.kind==='term' && p.key==='term4');
  const warning=journal.findIndex(p=>p.kind==='audit' && p.key==='defense@first');
  assert.equal(list[0],forkIndex(end));
  assert.equal(new Set(list).size,list.length);
  assert.ok(list.includes(semester) && list.includes(warning));
  assert.ok(list.every(i=>i>0 && (journal[i].mode&8)));
  const one=journal.findIndex((p,i)=>i>0 && !(p.mode&8));
  assert.ok(one>0);
  for(const index of [0,-1,one,semester+.5,String(semester),journal.length-1,journal.length])
    assert.throws(()=>rewind(end,0,index).next());
  const chosen=reload(reopen(end,semester),true);
  assert.equal(chosen.journey.prior.choice,'rehearsal');
  assert.equal(chosen.month,48);
  assert.equal(chosen.journey.pages.some(p=>p.kind==='audit' && p.key.startsWith('defense@')),false);
  assert.deepEqual(forks(chosen),[]);
  const revised=pick(chosen,'sprint');
  assert.equal(revised.journey.prior,undefined);
  const alternative=readUntil(revised,'end');
  assert.ok(alternative.milestones.graduated);
  assert.ok(alternative.counts.accepted>=lastPage(end).target);
  const restored=reopen(end,warning);
  assert.throws(()=>pick(restored,'together'));
  const same=pick(restored,journal[warning].choice);
  assert.deepEqual(lastPage(same),journal[warning]);
  assert.deepEqual(end,original);
});
