import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { agreement,openQuestion,talks,writtenDeal } from '../src/data/defense-talk.js';
import { requirement } from '../src/data/degree.js';
import { enterJourney,newJourney,leaveJourney } from '../src/engine/journey.js';
import { defensePaperGap } from '../src/engine/thesis.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun,emptyMeta } from '../src/engine/save.js';
import { redraw } from '../src/engine/redraw.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { journeyScreen } from '../src/ui/journey.js';
import { progressOf } from '../src/ui/reader-progress.js';
import { timelinePanel } from '../src/ui/apps/manager.js';
import { forks,rewind } from '../src/ui/rewind.js';

const current=(seed=1,settings)=>newJourney(prepareRun(drawApplicant(seed)),settings);
// Existing highlights saves predate the per-exam ledger and must still
// replay and enforce the single whole-degree agreement in their journal.
function fresh(seed,settings) {
  const s=current(seed,settings);
  delete s.journey.extraYear;
  delete s.journey.objectives;
  delete s.journey.interviewEdition;
  delete s.journey.patentEdition;
  delete s.journey.sceneSet;
  delete s.journey.searchFrom;
  s.milestones.proposalMonth=44;
  return s;
}
const view=(s,readerPanel)=>journeyScreen(s,{screen:'game',readerPanel},emptyMeta(),[]);
const drain=it=>{let step;do step=it.next();while(!step.done);return step.value;};

test('a fresh applicant starts in Quick and keeps their edition on redraw, an older file keeps its original contract',()=>{
  const s=current();
  assert.equal(s.journey.objectives,true);
  assert.equal(s.journey.pace,'quick');
  assert.equal(fresh(1,{handsOn:true}).journey.pace,'story');
  assert.equal(fresh(1,{readerPace:'story'}).journey.pace,'story');
  const other=redraw(s,scene(s).token,null,5);
  assert.equal(other.journey.highlights,true);
  assert.equal(other.journey.objectives,true);
  assert.equal(other.journey.extraYear,true);
  assert.equal(other.journey.pace,'quick');
  const old=readUntil(start(1,'quick'),'labLoop');
  enterJourney(old);
  assert.equal(openQuestion(old),false);
  assert.equal(progressOf(old,scene(old)).need,requirement(old,'defense').need);
  assert.equal(talks(old).length,0);
  assert.equal(talks(readUntil(old,'end')).length,0);
});

test('the first meeting, application, paper preview and dossier never publish a defense target',()=>{
  let s=fresh();
  for(const key of ['labLoop','ask','paper','proof']) {
    s=readUntil(s,key);
    assert.ok(openQuestion(s));
    assert.equal(progressOf(s,scene(s)).need,null);
    assert.ok(s.journey.pages.every(p=>p.target==null));
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const html=view(s);
      assert.match(html,/0 \/ \?|1 \/ \?/);
      assert.doesNotMatch(html+view(s,'file'),/School minimum|lab minimum|要[求有] [3-6] 篇|主导 [01]\/[3-6] 篇|need [3-6] accepted lead/i);
    }
  }
});

test('same advisor, different strategies. The signed target controls the real eligibility check',()=>{
  const ask=readUntil(fresh(),'ask');
  const early=readUntil(pick(ask,'date'),'deal',{proof:'outline'});
  const late=readUntil(pick(ask,'sample'),'deal',{proof:'work',delay:'wait'});
  assert.equal(early.advisor.id,late.advisor.id);
  assert.ok(early.month<late.month);
  assert.equal(scene(early).info.round,3);
  assert.equal(scene(late).info.round,4);
  const a=pick(early,'agree'),b=pick(early,'cut'),c=pick(early,'witness');
  assert.equal(agreement(a).value,scene(early).info.bid);
  assert.equal(agreement(b).value,agreement(a).value-1);
  assert.equal(agreement(a).value,agreement(c).value);
  assert.equal(writtenDeal(a),false);
  assert.equal(writtenDeal(b),true);
  assert.equal(writtenDeal(c),true);
  assert.ok(b.player.stats.hope>=early.player.stats.hope);
  assert.equal(openQuestion(b),false);
  assert.match(view(b,'file'),/j-minutes/);
  assert.match(view(b),/j-deal/);
  for(const state of [a,b,c]) {
    const n=agreement(state).value;
    assert.ok(validRun(JSON.parse(JSON.stringify(state))));
    assert.equal(requirement(state,'defense').need,n);
    state.counts.accepted=agreement(b).value;
    state.program.difficulty=100;
    state.advisor.ambition=100;
    assert.equal(defensePaperGap(state),state===b?0:1);
  }
  assert.ok(openQuestion(early));
});

test('advisors can settle after two meetings or keep circling. Rewind restores the unresolved offer',()=>{
  const fast=readUntil(fresh(5),'deal');
  assert.equal(scene(fast).info.round,2);
  assert.ok(fast.month>=18);
  const end=readUntil(fresh(4),'end');
  assert.equal(talks(end).length,4);
  const at=end.journey.pages.indexOf(agreement(end));
  assert.ok(forks(end).includes(at));
  const draft=drain(rewind(end,0,at));
  assert.equal(scene(draft).key,'deal');
  assert.equal(openQuestion(draft),true);
  assert.equal(draft.rng,end.journey.pages[at].rng);
  const next=pick(draft,'cut');
  assert.equal(agreement(next).value,agreement(end).value-1);
  assert.ok(validRun(next));
  for(const value of [0,2,7,3.8,'4',NaN]) {
    const broken=structuredClone(next);
    agreement(broken).value=value;
    assert.equal(validRun(broken),false);
  }
  for(const field of [{choice:'date'},{value:6},{note:null},{ref:undefined},{key:'__proto__'}]) {
    const broken=structuredClone(next);
    Object.assign(agreement(broken),field);
    assert.equal(validRun(broken),false);
  }
  const twice=structuredClone(next);
  twice.journey.pages.push(agreement(twice));
  assert.equal(validRun(twice),false);
});

test('switching to the detailed desktop offers the same choices and prevents a stale second response',()=>{
  const s=readUntil(fresh(),'deal');
  const bid=scene(s).info.bid;
  const action={type:'DEFENSE_TALK',key:'deal',id:'cut'};
  assert.throws(()=>dispatch(s,action));
  leaveJourney(s);
  assert.match(timelinePanel(s),/data-action="defense-talk" data-id="cut"/);
  assert.throws(()=>dispatch(s,{...action,key:'ask'}));
  const next=dispatch(s,action);
  assert.ok(validRun(next));
  assert.equal(defensePaperGap(next),Math.max(0,bid-1-s.counts.accepted));
  assert.throws(()=>dispatch(next,action));
  assert.equal(agreement(enterJourney(next)).value,bid-1);
  assert.equal(openQuestion(next),false);
});
