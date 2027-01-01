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
import { phoneCue, phoneNotice, phonePage, notifications, respond } from '../src/ui/phone.js';

const lead=html=>html.match(/data-action="journey-notice" data-service="(\w+)"/)?.[1];
const app=(s,phoneFocus,enabled=true)=>phonePage(s,{phoneFocus},enabled);
const visible=s=>phoneCue(s,scene(s));
const send=(s,service,id)=>respond(s,{service,id,turn:scene(s).token});

test('the inbox shows only app metadata and opening one banner clears just its own badge',async()=>{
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
          assert.equal(lead(html),cue.service);
          assert.equal(cue.count,(html.match(/data-unread/g)||[]).length);
          assert.ok(cue.line.includes(cue.shortName) && cue.line.includes(cue.type));
          assert.doesNotMatch(html,/journey-respond|j-feed-line|pa-callback|j-feed-receipt|j-feed-reply/);
          const n=phoneNotice(s,cue.service,{},enabled);
          const ui={noticeRead:{[n.service]:n.key}};
          const next=phoneCue(s,scene(s),ui,enabled);
          assert.equal(next.count,cue.count-Number(n.unread));
          assert.equal(phoneNotice(s,n.service,ui,enabled).unread,false);
          assert.equal(phoneCue(s,scene(s),{phoneRead:scene(s).token},enabled).fresh,false);
          assert.equal(app(s,n.service,enabled).includes('data-id="ask"'),enabled && scene(s).kind!=='paper');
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
  const slack=s=>[...app(s,'slack',false).matchAll(/data-action="journey-respond"\s+data-service="slack" data-id="([\w-]+)"/g)].map(m=>m[1]);
  const s=readUntil(readUntil(1,'target'),state=>slack(state).length===3);
  const ids=slack(s);
  assert.equal(ids.filter(id=>id.startsWith('story-outtakes-')).length,2);
  assert.ok(ids.includes('quiet'));
  const count=state=>phoneCue(state,scene(state),{},false).count;
  for(const id of ids) {
    const next=send(s,'slack',id);
    assert.deepEqual(slack(next),[]);
    assert.equal(count(next),count(s)-1);
    assert.doesNotMatch(notifications(next,false),/j-feed-receipt/);
    assert.match(app(next,'slack',false),/j-feed-receipt/);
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
  assert.equal(lead(notifications(after)),'slack');
  const receipt=app(after,'outlook');
  assert.match(receipt,/j-feed-receipt/);
  assert.doesNotMatch(receipt,/data-id="piano"/);
  const letter=readUntil(1,'paper');
  const prayed=send(letter,'openreview','pray');
  for(const [state,count] of [[letter,1],[prayed,0]]) {
    assert.equal(visible(state).service,'openreview');
    assert.equal(visible(state).count,count);
    assert.equal(lead(notifications(state)),'openreview');
    assert.doesNotMatch(visible(state).line,/accept|reject/i);
  }
});

test('a DM can lead to coffee with that same peer, never to a duplicate or a departed classmate',()=>{
  const s=readUntil(1,'friday');
  const draft=send(s,'slack','ask');
  const peer=draft.journey.phone.threads.at(-1).peer;
  const html=app(draft,'slack');
  const link=html.match(/class="j-feed-coffee" data-action="journey-contact"\s+data-id="([^"]+)" data-turn="([^"]+)"/);
  assert.equal(link[1],peer);
  assert.equal(link[2],planToken(draft));
  assert.deepEqual(plans(draft),[]);
  assert.equal(visible(draft).count,visible(s).count-1);
  assert.equal(visible(draft).service,'outlook');
  assert.equal(lead(notifications(draft)),'outlook');
  assert.doesNotMatch(notifications(draft),/piano|j-feed-coffee/i);
  assert.match(app(draft,'outlook'),/data-id="piano"/);
  const appointment=contactDay(draft,peer,link[2]);
  assert.equal(appointment.invite,peer);
  const booked=setPlan(draft,{...appointment,id:'coffee',ref:peer,turn:link[2]});
  assert.equal(plans(booked)[0].ref,peer);
  assert.doesNotMatch(app(booked,'slack'),/j-feed-coffee/);
  assert.ok(validRun(booked));
  assert.equal(booked.rng,s.rng);
  assert.deepEqual(booked.journey.pages,s.journey.pages);
  draft.peers.find(p=>p.id===peer).status='remote';
  assert.doesNotMatch(app(draft,'slack'),/j-feed-coffee/);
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
