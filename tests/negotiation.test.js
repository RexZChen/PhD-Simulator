import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { dispatch } from '../src/engine/game.js';
import { playPage } from '../src/engine/journey.js';
import { negotiationScene } from '../src/engine/negotiation.js';
import { validRun,emptyMeta,saveRun,loadSave } from '../src/engine/save.js';
import { connection } from '../src/data/degree.js';
import { requestById } from '../src/data/requests.js';
import { lastPage } from '../src/data/journey.js';
import { chatBody,requestText } from '../src/engine/state.js';
import { chapterView,consequence,historyTitle } from '../src/ui/chapter.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const ids=m=>m.options.map(o=>o.id);
const first=()=>readUntil(1,'negotiate');
const second=()=>readUntil(pick(first(),'do'),'negotiate');
function reload(s) {
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  assert.ok(!saveRun(storage,s,emptyMeta()).error);
  return loadSave(storage).run;
}

test('a live request uses the actual task, cost and decision in either language',async()=>{
  await loadLanguage('zh');
  const s=first(),snapshot=structuredClone(s),m=scene(s);
  assert.equal(m.key,'slides');
  assert.deepEqual(ids(m),['do','push','no']);
  const spent=requestById[m.key].cost.energy;
  for(const [i,outcome] of ['done','deferred','declined'].entries()) {
    const {id,action}=m.options[i];
    assert.equal(action.id,m.info.id);
    const direct=dispatch(s,action),after=pick(s,id),p=lastPage(after);
    assert.ok(validRun(after));
    assert.equal(p.result,outcome);
    assert.equal(p.ref,m.info.id);
    assert.equal(direct.requests.find(r=>r.id===p.ref).status,p.result);
    assert.equal(p.value,connection(direct)-connection(s));
    assert.equal(direct.player.stats.energy,s.player.stats.energy-(i===0?spent:0));
    assert.notEqual(scene(after).info?.id,p.ref);
    assert.throws(()=>playPage(after,m.token,id).next());
    try {
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const view=chapterView(s,scene(s)),out=consequence(after,p);
        assert.ok(view.body.startsWith(requestText(s,m.info)));
        assert.ok(view.labels.do[1].includes(String(spent)));
        assert.ok(historyTitle(after,p));
        assert.doesNotMatch(view.body+out,/undefined|NaN|\{\w+\}/);
        if(i===0) assert.ok(out.includes('−'+spent));
        if(i===1) assert.match(out,/agree to wait|导师同意延期/);
        assert.match(out,lang==='zh'?/导师关系/:/Advisor/);
      }
    } finally {setAppLanguage('en');}
  }
  assert.deepEqual(s,snapshot);
});

test('a failed counteroffer returns to the same person in the same week, including after reload and speed change',()=>{
  const s=second(),m=scene(s);
  const after=pick(s,'push',{pace:'quick'}),p=lastPage(after);
  assert.equal(p.result,'open');
  assert.equal(p.auto,0);
  assert.deepEqual([after.month,after.week],[s.month,s.week]);
  assert.equal(after.player.stats.energy,s.player.stats.energy);
  assert.ok(after.relationship.conflict>s.relationship.conflict);
  const saved=reload(after),reply=scene(saved);
  assert.equal(saved.rng,after.rng);
  assert.equal(reply.kind,'negotiate');
  assert.equal(reply.info.id,m.info.id);
  assert.equal(reply.info.advisorId,s.advisor.id);
  assert.deepEqual(ids(reply),['do','no']);
  assert.ok(chapterView(saved,reply).body.startsWith(chatBody(saved,saved.chatMessages.at(-1))));
  assert.match(consequence(saved,p),/The deadline stands/);
  assert.throws(()=>pick(saved,'push'));
  assert.throws(()=>playPage(saved,m.token,'do').next());
  for(const id of ['do','no']) {
    const result=pick(saved,id),answer=lastPage(result);
    assert.ok(validRun(result));
    assert.equal(answer.ref,p.ref);
    assert.equal(answer.result,id==='do'?'done':'declined');
    assert.equal(result.journey.pages.at(-2).result,'open');
    assert.notEqual(scene(result).kind,'negotiate');
  }
  saved.chatMessages.at(-1).senderId='old-advisor';
  assert.ok(chapterView(saved,reply).body.startsWith(requestText(saved,reply.info)));
  reply.info.advisorId='old-advisor';
  assert.equal(negotiationScene(saved),undefined);
});

test('a shortfall moves negotiation first and rules out spending unavailable energy',()=>{
  const s=second(),{info:r}=scene(s);
  const cost=requestById[r.templateId].cost.energy;
  s.journey.rhythm='people';
  s.player.stats.energy=cost+29;
  assert.deepEqual(ids(negotiationScene(s,r)),['push','do','no']);
  s.player.stats.energy=cost-1;
  assert.deepEqual(ids(scene(s)),['push','no']);
  assert.throws(()=>pick(s,'do'));
  const reply=pick(s,'push');
  assert.deepEqual(ids(scene(reply)),['no']);
  assert.match(chapterView(reply,scene(reply)).body,/energy/);
  assert.equal(lastPage(pick(reply,'no')).result,'declined');
  for(const status of ['done','withdrawn','deferred','declined']) {
    r.status=status;
    assert.equal(negotiationScene(s,r),undefined);
  }
});

test('a real follow-up is answered by the player and settled by the meeting engine once',()=>{
  const s=readUntil(1,'pushback'),m=scene(s);
  assert.equal(s.stage,'pushback');
  assert.deepEqual(ids(m),['date','soon','their']);
  assert.equal(m.key,s.pushback.id);
  const responses=new Set();
  for(const {id,action} of m.options) {
    assert.deepEqual(action,{type:'PUSHBACK',id});
    const direct=dispatch(s,action),after=pick(s,id),p=lastPage(after);
    assert.equal(p.ref,s.advisor.id);
    assert.equal(p.value,connection(direct)-connection(s));
    assert.ok(validRun(after));
    assert.ok(consequence(after,p).startsWith(direct.pushbackResult));
    responses.add(consequence(after,p));
    assert.throws(()=>playPage(after,m.token,id).next());
  }
  assert.equal(responses.size,3);
  s.journey.pages.push({kind:'pushback',key:'evidence'});
  assert.equal(negotiationScene(s),undefined);
  s.journey.pages.push({kind:'event',key:s.pushback.from,direct:s.history.length});
  assert.deepEqual(ids(negotiationScene(s)),ids(m));
  s.journey.pace='quick';
  assert.equal(negotiationScene(s),undefined);
});

test('the regular reader surfaces a few different requests, respecting absences, legacy replay and fast-forward',()=>{
  const s=first(),{info:r}=scene(s);
  s.flags.sabbaticalUntil=s.month+1;
  assert.equal(negotiationScene(s,r),undefined);
  delete s.flags.sabbaticalUntil;
  s.journey.reconstructing=true;
  assert.equal(negotiationScene(s,r),undefined);
  delete s.journey.reconstructing;
  s.journey.active=false;
  assert.equal(negotiationScene(s,r),undefined);
  const story=readUntil(2,'end');
  const asks=story.journey.pages.filter(p=>p.kind==='negotiate');
  const initial=asks.filter((p,i)=>asks.findIndex(other=>other.ref===p.ref)===i);
  for(const [i,p] of asks.entries()) {
    if(p.result!=='open') continue;
    assert.equal(asks[i+1]?.ref,p.ref);
    assert.notEqual(asks[i+1]?.choice,'push');
  }
  assert.ok(initial.length>=1 && initial.length<=3);
  assert.equal(new Set(initial.map(p=>p.key)).size,initial.length);
  assert.ok(initial.every((p,i)=>!i || p.month-initial[i-1].month>=14));
  const fast=readUntil(start(2,'quick'),'end');
  assert.equal(fast.journey.pages.some(p=>['negotiate','pushback'].includes(p.kind)),false);
});
