import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene, start } from './reader-helpers.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { planToken, plans } from '../src/data/agenda.js';
import { openingBid, openQuestion } from '../src/data/defense-talk.js';
import { setPlan } from '../src/engine/agenda.js';
import { validRun } from '../src/engine/save.js';
import { contactDay } from '../src/ui/agenda.js';
import { phoneCue, notifications, respond } from '../src/ui/phone.js';

const opened=html=>html.match(/<details name="services" [^>]*data-service="(\w+)"[^>]* open>/)?.[1];
const visible=s=>phoneCue(s,scene(s));
const send=(s,service,id)=>respond(s,{service,id,turn:scene(s).token});

test('the inbox advertises only live actions and counts one shared DM across the apps',async()=>{
  await loadLanguage('zh');
  assert.equal(visible(start(1)),null);
  const samples=['friday','course','paper','illness','target'].map(k=>readUntil(1,k));
  try {
    for(const s of samples) {
      const before=structuredClone(s);
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        for(const enabled of [true,false]) {
          const cue=phoneCue(s,scene(s),{},enabled);
          const html=notifications(s,enabled);
          const actions=[...html.matchAll(/data-action="journey-respond"\s+data-service="\w+" data-id="([\w-]+)"/g)];
          assert.equal(opened(html),cue.service);
          assert.equal(cue.count,new Set(actions.map(x=>x[1])).size);
          assert.ok(cue.line.length>0 && cue.line.length<=(lang==='zh'?7:15));
          assert.equal(phoneCue(s,scene(s),{phoneRead:scene(s).token},enabled).fresh,false);
          assert.equal(actions.some(x=>x[1]==='ask'),enabled && scene(s).kind!=='paper');
          assert.doesNotMatch(html,/undefined|NaN/);
        }
      }
      assert.deepEqual(s,before);
    }
    assert.ok(visible(samples[0]).fresh);
    assert.ok(visible(samples.at(-1)).count>1);
  } finally {setAppLanguage('en');}
});

test('a callback and a regular invitation can share a card, but answering either clears both this month',()=>{
  const slack=s=>[...notifications(s,false).matchAll(/data-service="slack" data-id="([\w-]+)"/g)].map(m=>m[1]);
  const s=readUntil(readUntil(1,'target'),state=>slack(state).length===3);
  const ids=slack(s);
  assert.equal(ids.filter(id=>id.startsWith('story-outtakes-')).length,2);
  assert.ok(ids.includes('quiet'));
  const count=state=>phoneCue(state,scene(state),{},false).count;
  for(const id of ids) {
    const next=send(s,'slack',id);
    assert.deepEqual(slack(next),[]);
    assert.equal(count(next),count(s)-ids.length);
    assert.match(notifications(next,false,'slack'),/j-feed-receipt/);
    for(const stale of ids) assert.throws(()=>send(next,'slack',stale));
    assert.ok(validRun(next));
  }
});

test('a reply remains in view while the next opportunity takes over on reopening',()=>{
  const s=readUntil(1,'course');
  const cue=visible(s);
  assert.equal(cue.service,'outlook');
  const after=send(s,'outlook','piano');
  assert.equal(visible(after).count,cue.count-1);
  assert.equal(visible(after).fresh,false);
  assert.equal(visible(after).service,'slack');
  assert.equal(opened(notifications(after)),'slack');
  const receipt=notifications(after,true,'outlook');
  assert.equal(opened(receipt),'outlook');
  assert.match(receipt,/j-feed-receipt/);
  assert.doesNotMatch(receipt,/data-id="piano"/);
  const letter=readUntil(1,'paper');
  const prayed=send(letter,'openreview','pray');
  for(const [state,count] of [[letter,1],[prayed,0]]) {
    assert.equal(visible(state).service,'openreview');
    assert.equal(visible(state).count,count);
    assert.equal(opened(notifications(state,true,'slack')),'openreview');
    assert.doesNotMatch(visible(state).line,/accept|reject/i);
  }
});

test('a DM can lead to coffee with that same peer, never to a duplicate or a departed classmate',()=>{
  const s=readUntil(1,'friday');
  const draft=send(s,'slack','ask');
  const peer=draft.journey.phone.threads.at(-1).peer;
  const html=notifications(draft,true,'slack');
  const link=html.match(/class="j-feed-coffee" data-action="journey-contact"\s+data-id="([^"]+)" data-turn="([^"]+)"/);
  assert.equal(link[1],peer);
  assert.equal(link[2],planToken(draft));
  assert.deepEqual(plans(draft),[]);
  assert.equal(visible(draft).count,visible(s).count-1);
  assert.equal(visible(draft).service,'outlook');
  assert.equal(opened(notifications(draft)),'outlook');
  assert.match(notifications(draft).split('</details>')[0],/data-id="piano"/);
  const appointment=contactDay(draft,peer,link[2]);
  assert.equal(appointment.invite,peer);
  const booked=setPlan(draft,{...appointment,id:'coffee',ref:peer,turn:link[2]});
  assert.equal(plans(booked)[0].ref,peer);
  assert.doesNotMatch(notifications(booked),/j-feed-coffee/);
  assert.ok(validRun(booked));
  assert.equal(booked.rng,s.rng);
  assert.deepEqual(booked.journey.pages,s.journey.pages);
  draft.peers.find(p=>p.id===peer).status='remote';
  assert.doesNotMatch(notifications(draft),/j-feed-coffee/);
});

test('a different hidden defense bid cannot change a lock-screen teaser or message',()=>{
  const low=readUntil(1,'friday');
  low.journey.highlights=true;
  Object.assign(low.advisor,{ambition:60,caring:75,toxicity:15});
  const high=structuredClone(low);
  high.advisor.ambition=95;
  assert.ok(openQuestion(low) && openQuestion(high));
  assert.notEqual(openingBid(low),openingBid(high));
  assert.deepEqual(visible(low),visible(high));
  assert.equal(notifications(low),notifications(high));
});
