import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant,entryText,firstName } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney,journeyMoment,choosePage,leaveJourney } from '../src/engine/journey.js';
import { phoneChoice,asideText } from '../src/engine/phone.js';
import { buddy } from '../src/engine/buddy.js';
import { unlockedPhones,services,threadLimit } from '../src/data/phone.js';
import { sealedPaper,paperLetters } from '../src/data/story.js';
import { validRun,saveRun,loadSave,emptyMeta } from '../src/engine/save.js';
import { exportBackup,importBackup } from '../src/engine/backup.js';
import { dateButton,notifications,phonePage,respond } from '../src/ui/phone.js';
import { consequence } from '../src/ui/chapter.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';
import { esc } from '../src/ui/helpers.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const start=(seed=1,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const clock=s=>[s.month,s.week,s.day,s.dayIndex,s.turnBite,s.rng,s.phase,s.stage];
const next=s=>{
  const {options}=journeyMoment(s);
  return choosePage(s,(options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || options[0]).id);
};
function reach(kind,seed=1) {
  let s=start(seed);
  for(let i=0;i<130 && s.phase!=='ending';i++) {
    if(journeyMoment(s).kind===kind) return s;
    s=next(s);
  }
  assert.fail('No '+kind+' on route '+seed);
}

// Read the buttons the player actually gets, including the turn they carry.
const buttons=(s,enabled=true)=>unlockedPhones(s).flatMap(phoneFocus=>
  [...phonePage(s,{phoneFocus},enabled).matchAll(
    /data-action="journey-respond"\s+data-service="(\w+)" data-id="(\w+)" data-turn="([^"]+)"/g
  )].map(([,service,id,turn])=>({service,id,turn})));
const tap=(s,service,id)=>respond(s,{service,id,turn:journeyMoment(s).token});
function storage() {
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}

test('one introduction per decision at either pace, and reading the feed is free',()=>{
  for(const pace of ['story','quick']) {
    let s=start(1,pace);
    assert.deepEqual(unlockedPhones(s),[]);
    assert.match(dateButton(s,journeyMoment(s),{},'Today',''),/journey-journal/);
    for(let i=0;i<90 && s.phase!=='ending';i++) {
      const state=structuredClone(s);
      const m=journeyMoment(s);
      const first=Object.entries(s.journey.phone.first).filter(([,at])=>at===s.journey.pages.length);
      assert.ok(first.length<=1);
      const html=notifications(s);
      assert.equal(notifications(s),html);
      assert.doesNotMatch(html,/undefined|NaN|\{\w+\}/);
      if(first.length) {
        assert.match(dateButton(s,m,{},'Today',''),/has-news/);
        assert.doesNotMatch(dateButton(s,m,{phoneRead:m.token},'Today',''),/has-news/);
        assert.ok(unlockedPhones(s).includes(first[0][0]));
      }
      assert.deepEqual(s,state);
      if(unlockedPhones(s).length===services.length) break;
      s=next(s);
    }
    assert.deepEqual(unlockedPhones(s),services);
  }
});

test('private replies are local, bilingual, optional and limited to one per month across all apps',async()=>{
  await loadLanguage('zh');
  const s=reach('friday'),before=structuredClone(s);
  const who=buddy(s);
  const send=buttons(s).find(b=>b.service==='slack' && b.id==='ask');
  assert.ok(send);
  assert.ok(!buttons(s,false).some(b=>b.id==='ask'));
  assert.throws(()=>respond(s,send,false));
  const replied=respond(s,send),thread=replied.journey.phone.threads[0];
  assert.equal(thread.peer,who.id);
  assert.equal(thread.name,firstName(who.name));
  assert.equal(thread.tokens.length,2);
  assert.deepEqual(respond(s,send),replied);
  assert.equal(replied.history.length,s.history.length);
  assert.deepEqual(replied.chatMessages,s.chatMessages);
  assert.deepEqual(replied.player,s.player);
  assert.deepEqual(clock(replied),clock(s));
  assert.equal(journeyMoment(replied).token,send.turn);
  assert.ok(!buttons(replied).some(b=>b.id==='ask'));
  assert.throws(()=>respond(replied,send));
  assert.throws(()=>tap(replied,'outlook','ask'));
  assert.throws(()=>respond(next(s),send));
  assert.deepEqual(s,before);
  try {
    const en=asideText(thread);
    assert.ok(!notifications(replied).includes(esc(en)));
    assert.ok(phonePage(replied,{phoneFocus:'slack'}).includes(esc(en)));
    setAppLanguage('zh');
    const zh=asideText(thread);
    assert.match(zh,/\p{Script=Han}/u);
    assert.notEqual(en,zh);
    assert.ok(!notifications(replied).includes(esc(zh)));
    assert.ok(phonePage(replied,{phoneFocus:'slack'}).includes(esc(zh)));
    assert.deepEqual(respond(s,send).journey.phone.threads,[thread]);
  } finally {setAppLanguage('en');}
});

test('unopened reviews reveal no other feed, even after the one permitted action',()=>{
  const s=reach('paper'),letter=paperLetters(s)[0].file;
  assert.ok(sealedPaper(s));
  const gesture=buttons(s);
  assert.deepEqual(gesture.map(x=>[x.service,x.id]),[['openreview','pray']]);
  const calmer=respond(s,gesture[0]);
  assert.deepEqual(clock(calmer),clock(s));
  assert.equal(calmer.player.hidden.stress,Math.max(0,s.player.hidden.stress-2));
  assert.deepEqual(paperLetters(calmer),paperLetters(s));
  assert.throws(()=>respond(calmer,gesture[0]));
  for(const state of [s,calmer]) {
    const html=notifications(state);
    assert.doesNotMatch(html,/Overlook|LabChat|Gaggle Scholar|LockedIn|j-feed-ask/);
    assert.ok(!html.includes(letter.venue) && !html.includes(letter.outcome));
    assert.throws(()=>tap(state,'outlook','forms'));
    assert.throws(()=>tap(state,'openreview','ask'));
    const opened=choosePage(state,'open');
    assert.ok(consequence(opened,opened.journey.pages.at(-1)).includes(letter.outcome));
  }
});

test('a late reader save predating the phone keeps all its apps on the first tap or next page',()=>{
  const s=reach('illness');
  delete s.journey.phone;
  assert.ok(validRun(s));
  assert.deepEqual(unlockedPhones(s),services);
  for(const n of [tap(s,'linkedin','ask'),tap(s,'outlook','forms'),next(s)]) {
    assert.deepEqual(unlockedPhones(n),services);
    assert.ok(Object.values(n.journey.phone.first).every(at=>at===-1));
    assert.ok(validRun(n));
  }
});

test('a transcript imported from the desktop does not announce a paper from a future month',()=>{
  const s=reach('illness');
  const article=s.projects.find(p=>p.status==='Accepted' && !p.prior);
  const file=article.submissionHistory.at(-1);
  for(const entry of [{...file,month:s.month+1},{...file,month:-1},{...file,outcome:null}]) {
    const n={...s,projects:[{...article,submissionHistory:[entry]}]};
    assert.deepEqual(unlockedPhones(n),['outlook','slack']);
    assert.doesNotMatch(notifications(n),/OpenRegret|Gaggle Scholar|LockedIn/);
  }
});

test('a move, a departed cohort or an inactive reader cannot receive a stale DM',()=>{
  const s=reach('departure',4);
  for(const busy of [s,next(s)]) {
    assert.ok(['departure','successor'].includes(journeyMoment(busy).kind));
    assert.doesNotMatch(notifications(busy),/LabChat|j-feed-ask/);
    assert.equal(buttons(busy).length,0);
    assert.throws(()=>tap(busy,'slack','ask'));
  }
  const first=reach('friday');
  const button=buttons(first).find(b=>b.id==='ask');
  first.peers.forEach(w=>w.status='remote');
  assert.ok(!buttons(first).some(b=>b.id==='ask'));
  assert.throws(()=>respond(first,button));
  leaveJourney(first);
  assert.deepEqual(unlockedPhones(first),[]);
  assert.throws(()=>phoneChoice(first,button));
});

test('a button cannot move the clock, spend a turn or consume a simulation draw',()=>{
  const s=reach('friday'),before=structuredClone(s);
  const action=buttons(s).find(b=>b.id==='piano');
  for(const field of ['week','day','dayIndex','month','rng','turnBite']) {
    assert.throws(()=>phoneChoice(s,action,draft=>{
      draft[field]=(draft[field]||0)+1;
      return ['Time passed','时间过去了'];
    }));
  }
  assert.deepEqual(s,before);
});

test('a life of taps fits the phone, survives backups and rewinds only the prefix',async()=>{
  await loadLanguage('zh');
  let s=start(),messages=0;
  for(let i=0;i<130 && s.phase!=='ending';i++) {
    const list=buttons(s);
    const firstDM=list.find(b=>b.id==='ask');
    for(const action of list) {
      if(action.id==='ask' && action!==firstDM) continue;
      const before=s;
      s=respond(s,action);
      if(action.id==='ask') messages++;
      assert.deepEqual(clock(s),clock(before));
      assert.equal(journeyMoment(s).token,action.turn);
      assert.deepEqual(journeyMoment(s).options.map(o=>o.id),journeyMoment(before).options.map(o=>o.id));
      assert.ok(validRun(s));
      assert.throws(()=>respond(s,action));
    }
    s=next(s);
  }
  assert.equal(s.phase,'ending');
  const {phone}=s.journey;
  assert.equal(phone.actions.length,10);
  for(const service of services) assert.equal(phone.actions.filter(a=>a.service===service).length,2);
  assert.ok(messages>threadLimit);
  assert.equal(phone.threads.length,threadLimit);
  assert.deepEqual(unlockedPhones(s),[]);
  const original=storage(),target=storage(),meta=emptyMeta();
  assert.ok(!saveRun(original,s,meta).error);
  const backup=exportBackup(original,s,meta);
  assert.ok(!backup.error && !importBackup(target,backup.text).error);
  const restored=loadSave(target).run;
  assert.deepEqual(restored.journey.phone,phone);
  try {
    setAppLanguage('zh');
    for(const a of phone.actions) assert.match(entryText(restored,restored.history[a.note]),/\p{Script=Han}/u);
    for(const msg of phone.threads) assert.match(asideText(msg),/\p{Script=Han}/u);
  } finally {setAppLanguage('en');}
  const at=forkIndex(restored),steps=rewind(restored,3);
  let item;
  do item=steps.next(); while(!item.done);
  const draft=item.value;
  assert.ok(validRun(draft));
  assert.equal(draft.journey.pages.length,at);
  assert.deepEqual(draft.journey.phone.actions,phone.actions.filter(a=>a.page<=at));
  assert.deepEqual(draft.journey.phone.threads,phone.threads.filter(a=>a.page<=at));
  assert.equal(draft.journey.phone.edition,3);
});

test('broken receipts, duplicate service activity or an invalid phrase invalidate the save',()=>{
  const s=tap(tap(reach('friday'),'outlook','piano'),'slack','ask');
  assert.ok(validRun(s));
  for(const change of [
    p=>p.actions[0].note=0,
    p=>p.actions[0].month=1,
    p=>p.actions[0].page=0,
    p=>p.actions.push({...p.actions[0]}),
    p=>p.threads[0].tokens[0]=-1,
    p=>p.threads.push({...p.threads[0]}),
    p=>p.threads[0].peer='',
    p=>p.first.unknown=0,
  ]) {
    const invalid=structuredClone(s);
    change(invalid.journey.phone);
    assert.equal(validRun(invalid),false);
  }
  // A second, distinct action from that service must still wait a month.
  const note=s.history.push(structuredClone(s.history.at(-1)))-1;
  s.journey.phone.actions.push({...s.journey.phone.actions[0],id:'forms',note});
  assert.equal(validRun(s),false);
});
