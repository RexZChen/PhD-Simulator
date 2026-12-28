import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { hasPartner,currentHousehold,drawApplicant,entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney,journeyMoment,choosePage,leaveJourney } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { personalScene,playPersonal } from '../src/engine/personal.js';
import { personalName,personalView } from '../src/ui/personal-scenes.js';
import { chapterView,consequence,historyTitle } from '../src/ui/chapter.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function student(household='partner',seed=1) {
  const s=candidate(seed);
  s.player.profile.household=household;
  s.month=21;
  s.story={choices:[]};
  s.journey={active:true,pages:[],rhythm:'people'};
  s.player.hidden.stress=35;
  for(const w of [...s.peers,...s.labmates]) w.bond=35;
  return s;
}

const choices=s=>personalScene(s)?.options.map(o=>o.id);
const push=(s,p)=>s.journey.pages.push({...p,month:s.month});
const incident=(s,key='breakin')=>push(s,{kind:'setback',key});
function answer(s,id) {
  const scene=personalScene(s);
  assert.ok(scene?.options.some(o=>o.id===id),id+' is unavailable at '+scene?.key);
  const {kind,key}=scene;
  const p={kind,key,choice:id,month:s.month};
  const before=s.rng;
  playPersonal(s,p);
  assert.equal(s.rng,before);
  s.journey.pages.push(p);
  assert.ok(entryText(s,s.history[p.note]));
  return p;
}

test('households have different scenes and some lives go by without a relationship decision',()=>{
  for(const [household,key] of Object.entries({alone:'date',partner:'near',partnerFar:'far',kids:'family',parent:'parent'})) {
    const s=student(household);
    assert.equal(personalScene(s).key,key);
    assert.ok(!choices(s).includes('apart'));
    if(key!=='date') assert.equal(answer(s,'time').result,'held');
  }
  const s=student('partner',3);
  for(s.month=1;s.month<=60;s.month++) assert.equal(personalScene(s),undefined);
  assert.equal(personalScene(student('partner',5)).info.hard,false);
  assert.equal(personalScene(student('partnerFar',5)).info.hard,true);
});

test('dating, friendship and staying single are distinct, and one decision never redraws',()=>{
  for(const choice of ['yes','friends','solo']) {
    const s=student('alone');
    answer(s,choice);
    assert.equal(hasPartner(s),choice==='yes');
    assert.equal(!!s.flags.relationshipChanged,choice==='yes');
    s.month+=6;
    assert.equal(personalScene(s),undefined);
  }
  const s=student('alone');
  s.flags.partner=true;
  assert.equal(personalScene(s).key,'near');
});

test('strain can be shared without forcing a separation or undoing an existing family',()=>{
  for(const choice of ['time','work','apart']) {
    const s=student('kids',8);
    const p=answer(s,choice);
    assert.equal(p.result,choice==='apart'?'split':'strain');
    assert.equal(hasPartner(s),choice!=='apart');
    assert.equal(s.player.profile.household,'kids');
    assert.equal(personalScene(s).key,choice==='apart'?'split':'struggle');
    assert.equal(answer(s,'private').result,'private');
    s.month++;
    incident(s);
    assert.equal(personalScene(s),undefined);
  }
  const singleParent=student('kids',8);
  singleParent.flags.partner=false;
  assert.ok(!choices(singleParent).includes('apart'));
  assert.ok(!choices(student('parent',8)).includes('apart'));
});

test('the legacy relationship and a pending check-in retain ownership of their decisions',()=>{
  for(const lock of ['relationshipChanged','strainIgnored','strainHandled']) {
    const s=student('partner',8);
    s.flags[lock]=true;
    assert.equal(personalScene(s),undefined);
  }
  for(const id of ['relationship_start','relationship_checkin','relationship_end']) {
    const s=student('partnerFar',8);
    s.scheduled.push({id,week:104});
    assert.equal(personalScene(s),undefined);
    s.scheduled=[];
    s.eventQueue.push(id);
    assert.equal(personalScene(s),undefined);
  }
});

test('a real friend follows up in person, an acquaintance does not, and a departed friend has no stand-in',()=>{
  const s=student();
  incident(s);
  const peer=s.peers[0];
  s.story={choices:[1],tablePeer:peer.id};
  assert.ok(!choices(s).includes('friend'));
  const colleague=structuredClone(s);
  assert.equal(answer(colleague,'peer').result,'peer');
  assert.equal(personalScene(colleague),undefined);
  s.story.choices[0]=0;
  assert.equal(answer(s,'friend').ref,peer.id);
  assert.equal(personalScene(s).key,'friend');
  for(const id of ['food','walk','later']) {
    const copy=structuredClone(s);
    assert.equal(answer(copy,id).ref,peer.id);
    assert.equal(personalScene(copy),undefined);
  }
  peer.status='remote';
  s.peers[1].bond=90;
  assert.equal(personalScene(s),undefined);
});

test('bond, an actual outing and prior help all count, while a phantom or remote peer never does',()=>{
  const s=student();
  incident(s,'low');
  const peer=s.peers[1];
  peer.bond=70;
  assert.equal(personalScene(s).info.friend.id,peer.id);
  peer.bond=30;
  s.chatMessages.push({senderId:peer.id,buddy:{answer:'yes'}});
  assert.equal(personalScene(s).info.friend.id,peer.id);
  peer.schoolId='other';
  const lab=s.labmates[0];
  push(s,{kind:'petCare',choice:'friend',ref:lab.id});
  assert.equal(personalScene(s).info.friend.id,lab.id);
  lab.role='phantom';
  assert.ok(!choices(s).includes('friend'));
});

test('a PI who helps makes room, a recorded disclosure returns later and only to that PI',()=>{
  const s=student();
  incident(s,'leak');
  s.advisor.caring=95;
  const kind=structuredClone(s);
  const pressure=kind.pressure,stress=kind.player.hidden.stress;
  assert.equal(answer(kind,'advisor').result,'cover');
  assert.ok(kind.player.hidden.stress<stress && kind.pressure<pressure);
  kind.month+=3;
  assert.notEqual(personalScene(kind)?.kind,'reachOut');
  s.advisor.toxicity=85;
  const told=answer(s,'advisor');
  assert.equal(told.result,'noted');
  assert.equal(told.ref,s.advisor.id);
  assert.equal(personalScene(s),undefined);
  s.month+=2;
  assert.equal(personalScene(s).key,'advisor');
  for(const id of ['correct','record','private']) {
    const copy=structuredClone(s);
    assert.equal(answer(copy,id).ref,told.ref);
    assert.equal(personalScene(copy),undefined);
  }
  newAdvisor(s);
  assert.notEqual(personalScene(s)?.kind,'reachOut');
});

test('an earlier disclosure does not close an independent chance to meet someone',()=>{
  const s=student('alone');
  s.month=10;
  incident(s,'car');
  answer(s,'private');
  s.month=21;
  assert.equal(personalScene(s).key,'date');
  answer(s,'yes');
  assert.equal(hasPartner(s),true);
});

test('illness avoids a second disclosure to the PI and a genuine breakup has priority',()=>{
  const s=student();
  push(s,{kind:'illness',choice:'tell'});
  push(s,{kind:'sickDay',choice:'rest'});
  assert.equal(personalScene(s),undefined);
  s.journey.pages[0].choice='quiet';
  assert.equal(personalScene(s).key,'illness');
  assert.ok(!choices(s).includes('advisor'));
  const friend=structuredClone(s);
  friend.peers[0].bond=72;
  answer(friend,'friend');
  const view=personalView(friend,personalScene(friend));
  assert.match(view.body,/fever/);
  assert.match(view.labels.walk,/later/);
  assert.match(entryText(friend,friend.history[answer(friend,'walk').note]),/Whenever you feel up to it/);
  incident(s);
  push(s,{kind:'together',result:'split'});
  s.flags.partner=false;
  assert.equal(personalScene(s).key,'split');
  s.flags.sabbaticalUntil=s.month+1;
  assert.ok(!choices(s).includes('advisor'));
});

test('all five setbacks keep their original costs and offer bilingual choices without touching the clock or RNG',async()=>{
  await loadLanguage('zh');
  try {
    for(const key of ['car','bus','breakin','low','leak']) {
      const s=student();
      s.peers[0].bond=65;
      incident(s,key);
      const snapshot=structuredClone(s);
      const m=personalScene(s);
      assert.equal(m.key,key);
      let before;
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const view=personalView(s,m);
        assert.equal(view.title,personalName(m));
        assert.notEqual(view.body,before);
        for(const o of m.options) assert.ok(view.labels[o.id]);
        before=view.body;
      }
      assert.deepEqual(s,snapshot);
      answer(s,'friend');
      const callback=personalView(s,personalScene(s));
      assert.equal(callback.kicker,s.peers[0].name.split(' ')[0]);
      assert.ok(callback.labels.food && callback.labels.walk && callback.labels.later);
      if(key==='low') assert.match(callback.body,/不说话/);
      if(key==='breakin') assert.match(callback.body,/睡着/);
      answer(s,'food');
      assert.equal(s.month,snapshot.month);
      assert.equal(s.player.stats.money,snapshot.player.stats.money);
    }
  } finally {setAppLanguage('en');}
});

test('the record of a long-distance split and a friend’s reply survives a desktop round trip and a language switch',async()=>{
  let s=enterJourney(prepareRun(drawApplicant(26)),'story');
  for(let turn=0;turn<90;turn++) {
    const m=journeyMoment(s);
    if(m.kind==='together') break;
    const preferred=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,preferred.id);
  }
  assert.equal(journeyMoment(s).key,'far');
  const stay=choosePage(s,'time');
  assert.equal(currentHousehold(stay),'partnerFar');
  const split=choosePage(s,'apart');
  assert.equal(journeyMoment(split).key,'split');
  const told=choosePage(split,'friend');
  const peer=told.journey.pages.at(-1).ref;
  assert.equal(journeyMoment(told).key,'friend');
  leaveJourney(told);
  assert.equal(currentHousehold(told),'alone');
  const resumed=enterJourney(JSON.parse(JSON.stringify(told)),'quick');
  assert.ok(validRun(resumed));
  assert.equal(journeyMoment(resumed).info.who.id,peer);
  const end=choosePage(resumed,'walk');
  assert.ok(validRun(end));
  assert.equal(currentHousehold(end),'alone');
  assert.equal(end.journey.pages.at(-1).ref,peer);
  await loadLanguage('zh');
  try {
    setAppLanguage('zh');
    assert.match(chapterView(resumed,journeyMoment(resumed)).body,/出去走走/);
    for(const p of end.journey.pages.slice(-3)) {
      assert.match(historyTitle(end,p),/\p{Script=Han}/u);
      assert.match(consequence(end,p),/\p{Script=Han}/u);
    }
  } finally {setAppLanguage('en');}
});
