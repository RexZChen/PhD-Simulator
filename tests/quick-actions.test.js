import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { shortcutsByStat } from '../src/data/quick-actions.js';
import { quickValues,suggestions,quickAction,boostChanges } from '../src/engine/quick-actions.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant,entryText } from '../src/engine/state.js';
import { emptyMeta,saveRun,loadSave,validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { forks,rewind } from '../src/ui/rewind.js';
import { statMenu } from '../src/ui/quick-actions.js';

const life=(key='friday',seed=1)=>readUntil(newJourney(prepareRun(drawApplicant(seed))),key);
const act=(s,{stat,idea,turn})=>quickAction(s,{turn,stat,id:idea.id});
const drain=it=>{let step;do step=it.next();while(!step.done);return step.value;};
const ids=quotes=>quotes.map(q=>q.idea.id);

test('outreach still raises visibility when academic capital is full, without inventing CV entries',()=>{
  const s=life('course');
  s.player.stats.academicCapital=100;
  const base=quickValues(s).visibility;
  assert.ok(base<90);
  const all=suggestions(s,'visibility',{limit:Infinity}).ideas;
  assert.equal(all.length,6);
  for(const q of all) {
    const next=act(s,q);
    assert.equal(q.after,base+q.idea.reach);
    assert.equal(quickValues(next).visibility,q.after);
    assert.deepEqual(boostChanges(s,next),q.changes);
    assert.deepEqual(next.citations,s.citations);
    assert.deepEqual(next.counts,s.counts);
    assert.equal(next.conferenceConnections,s.conferenceConnections);
    assert.equal(next.rng,s.rng);
    assert.ok(validRun(next));
    assert.equal(quickValues(JSON.parse(JSON.stringify(next))).visibility,q.after);
  }
  s.player.stats.energy=0;
  assert.equal(suggestions(s,'visibility').ideas.length,3);
});

test('a full meter offers related actions with their actual targets and one shared allowance',()=>{
  const s=life('course');
  Object.assign(s.player.stats,{health:100,hope:100,energy:100});
  s.player.hidden.stress=0;
  s.readiness=s.career=100;
  for(const key of ['prep','energy','health','hope','career','stress']) {
    const menu=statMenu(s,key);
    assert.ok(menu.related,key);
    assert.ok(menu.ideas.length>=3,key);
    assert.equal(new Set(ids(menu.ideas.slice(0,3))).size,3);
    const q=menu.ideas[0];
    assert.notEqual(q.stat,key);
    const next=act(s,q);
    assert.deepEqual(boostChanges(s,next),q.changes);
    assert.equal(statMenu(next,key).reason,'used');
    assert.equal(next.journey.boosts.at(-1).stat,q.stat);
  }
});

test('all twelve meters have a rotating pool with exact bounded previews and bilingual receipts',()=>{
  const s=life('course');
  const snapshot=structuredClone(s);
  assert.equal(Object.keys(shortcutsByStat).length,12);
  for(const [stat,pool] of Object.entries(shortcutsByStat)) {
    assert.ok(pool.length>=8);
    assert.equal(new Set(pool.map(x=>x.id)).size,pool.length);
    for(const idea of pool) {
      for(const pair of [idea.name,...(idea.outcomes?[idea.risk,...idea.outcomes.map(row=>row.slice(1))]:[idea.note])]) {
        assert.equal(pair.length,2);
        assert.ok(pair.every(x=>typeof x==='string' && x.length && !/undefined|NaN/.test(x)));
      }
    }
    const {ideas}=suggestions(s,stat);
    assert.equal(ideas.length,3,stat);
    assert.equal(new Set(ids(ideas)).size,3);
    assert.ok(ideas.some(q=>q.risk));
    const quote=ideas.find(q=>!q.risk);
    const next=act(s,quote);
    assert.equal(quickValues(next)[stat],quote.after);
    assert.deepEqual(boostChanges(s,next),quote.changes);
    assert.ok(validRun(next));
    assert.deepEqual([next.rng,next.month,next.week,scene(next).token],[s.rng,s.month,s.week,scene(s).token]);
    assert.deepEqual(s,snapshot);
    assert.equal(suggestions(next,'health').reason,'used');
    assert.throws(()=>act(next,quote));
    assert.throws(()=>act(s,{...quote,turn:'stale'}));
    assert.throws(()=>act(s,{...quote,idea:{id:'not-an-idea'}}));
    const bad=structuredClone(next);
    bad.journey.boosts[0].note=-1;
    assert.equal(validRun(bad),false);
  }
});

test('one question retains its quotes, a later question rotates them, and unopened mail stays unopened',()=>{
  const s=life(),next=pick(s,'0');
  for(const stat of ['health','hope','advisor','visibility','money']) {
    const first=ids(suggestions(s,stat).ideas);
    assert.deepEqual(ids(suggestions(s,stat).ideas),first);
    assert.notDeepEqual(ids(suggestions(next,stat).ideas),first);
  }
  assert.equal(suggestions(s,'research').reason,'draft');
  const sealed=readUntil(s,'paper');
  for(const stat of Object.keys(shortcutsByStat)) assert.equal(suggestions(sealed,stat).reason,'letter');
  const tired=structuredClone(s);
  tired.player.stats.energy=0;tired.player.stats.money=0;
  assert.equal(suggestions(tired,'advisor').reason,'tired');
  assert.ok(suggestions(tired,'health').ideas.length);
  const old=life('proposalTalk');
  assert.equal(suggestions(old,'gpa').reason,'filed');
});

test('flattery has real successes, awkward silences and losses, with no leak in the forecast',()=>{
  const original=life(),outcomes=new Set();
  for(let seed=1;seed<=64 && outcomes.size!==3;seed++) {
    const s=structuredClone(original);
    s.seed=seed;
    const bet=suggestions(s,'advisor').ideas.find(x=>x.risk);
    assert.equal(bet.after,undefined);
    assert.deepEqual(bet.changes,[['energy',bet.idea.effects.energy]]);
    const after=act(s,bet);
    outcomes.add(Math.sign(quickValues(after).advisor-quickValues(s).advisor));
    const history=after.history.at(-1);
    setAppLanguage('zh');
    try {
      assert.equal(entryText(after,history),history.i18n.pair[1]);
      const again=act(s,suggestions(s,'advisor').ideas.find(x=>x.risk));
      assert.deepEqual(quickValues(after),quickValues(again));
      assert.deepEqual(history.i18n.pair,again.history.at(-1).i18n.pair);
    } finally {setAppLanguage('en');}
  }
  assert.deepEqual(outcomes,new Set([-1,0,1]));
});

test('browsing exposes each eligible action once, keeps the first three and does not roll outcomes',()=>{
  const s=life('course'),before=structuredClone(s);
  for(const stat of Object.keys(shortcutsByStat)) {
    const {ideas}=suggestions(s,stat,{limit:Infinity});
    assert.ok(ideas.length>3,stat);
    assert.equal(new Set(ids(ideas)).size,ideas.length);
    assert.deepEqual(ideas.slice(0,3),suggestions(s,stat).ideas);
    const later=ideas[3];
    assert.deepEqual(suggestions(s,stat,{id:later.idea.id}).ideas,[later]);
    const after=act(s,later);
    assert.equal(after.journey.boosts.at(-1).id,later.idea.id);
    assert.throws(()=>act(after,ideas[0]));
    assert.throws(()=>act(s,{...later,stat:stat==='health'?'hope':'health'}));
  }
  assert.deepEqual(s,before);
});

test('a risk and a later deliberate action from the second page persist and rewind in decision order',()=>{
  const s=life();
  const bet=suggestions(s,'advisor',{limit:Infinity}).ideas.slice(3).find(x=>x.risk);
  const next=readUntil(act(s,bet),'course');
  const draft=act(next,suggestions(next,'research',{limit:6}).ideas[3]);
  const storage=new Map(),disk={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  assert.equal(saveRun(disk,draft,emptyMeta()).error,null);
  const saved=loadSave(disk).run;
  assert.deepEqual(saved.journey.boosts,draft.journey.boosts);
  const ending=readUntil(saved,'end');
  const at=Math.max(...forks(ending));
  const replay=drain(rewind(ending,0,at));
  assert.deepEqual(replay.journey.boosts,draft.journey.boosts);
  for(const item of draft.journey.boosts)
    assert.deepEqual(replay.history[item.note].i18n,draft.history[item.note].i18n);
});
