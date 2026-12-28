import test from 'node:test';
import assert from 'node:assert/strict';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { validRun } from '../src/engine/save.js';
import { sealedPaper } from '../src/data/story.js';
import { exposure } from '../src/data/degree.js';
import { introducePhone } from '../src/data/phone.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { outlook, linkedin, networkAction } from '../src/ui/phone-network.js';

const start=(seed=1)=>enterJourney(prepareRun(drawApplicant(seed)),'story');
const step=s=>choosePage(s,journeyMoment(s).options[0].id);
function until(s,test) {
  for(let i=0;i<60 && s.phase!=='ending';i++) {
    if(test(s,journeyMoment(s))) return s;
    s=step(s);
  }
  assert.fail('The expected page was never reached');
}
const school=()=>until(start(),(_,m)=>m.key==='friday0');
const sealed=()=>until(start(),s=>sealedPaper(s) && s.counts.accepted>0);

// The phone, not the individual app, records the dispatch and its history line.
function tap(s,service,id) {
  introducePhone(s,true);
  const view=service==='outlook'?outlook:linkedin;
  assert.equal(view(s).action.id,id);
  const before=structuredClone(s);
  const scene=journeyMoment(s);
  const pair=networkAction(s,service,id);
  assert.equal(pair.length,2);
  assert.match(pair[0],/[A-Za-z]/);
  assert.match(pair[1],/[\u3400-\u9fff]/);
  for(const field of ['phase','stage','rng','month','week','dayIndex','history','journey','event','inbox','jobs','projects'])
    assert.deepEqual(s[field],before[field],field);
  assert.equal(journeyMoment(s).token,scene.token);
  assert.deepEqual(journeyMoment(s).options.map(o=>o.id),scene.options.map(o=>o.id));
  assert.ok(validRun(s));
  s.journey.phone.actions.push({service,id,month:s.month,page:s.journey.pages.length,note:s.history.length-1});
  assert.ok(validRun(s));
  const saved=structuredClone(s);
  assert.equal(view(s).action,undefined);
  assert.equal(networkAction(s,service,id),null);
  assert.deepEqual(s,saved);
}

test('Outlook starts at the letter draft. Inbox metadata cannot disclose pending admissions, appeals or a reroll',()=>{
  const first=start();
  assert.equal(outlook(first),null);
  assert.equal(outlook(step(first)),null);
  const writer=step(step(first));
  assert.match(outlook(writer).html,/j-feed-loading/);
  const interview=step(writer);
  const packet=until(start(4),(_,m)=>m.kind==='letters');
  const correction=step(packet);
  assert.equal(journeyMoment(correction).kind,'correction');
  const april=until(start(47),(_,m)=>m.key==='april');
  const again=step(until(start(26),(_,m)=>m.kind==='again'));
  assert.ok(again.flags.secondCycle);
  for(const s of [writer,interview,packet,correction,april,again]) {
    const before=structuredClone(s);
    const x=outlook(s);
    assert.ok(x.preview && x.html);
    assert.match(x.html,/j-feed-line/);
    assert.equal(x.action,undefined);
    assert.equal(linkedin(s),null);
    assert.equal(networkAction(s,'outlook','piano'),null);
    assert.deepEqual(s,before);
    s.inbox=[{sender:'ANNOUNCEMENT',subject:'NEVER_SHOW',body:'SECRET',phase:'admissions'}];
    s.applications.forEach(a=>Object.assign(a,{status:'withdrawn',funding:'SECRET'}));
    s.offers=['NEVER_SHOW'];
    assert.deepEqual(outlook(s),x);
  }
  assert.deepEqual(outlook(packet),outlook(correction));
  assert.deepEqual(outlook(packet),outlook(april));
});

test('reporting the piano earns an IT reply. Only the next cohort gets a payroll reply',()=>{
  const s=school(),stress=s.player.hidden.stress;
  assert.equal(linkedin(s),null);
  assert.equal(networkAction(s,'outlook','forms'),null);
  tap(s,'outlook','piano');
  assert.equal(s.player.hidden.stress,Math.max(0,stress-3));
  assert.match(outlook(s).html,/piano/);
  const next=until(s,s=>outlook(s)?.action?.id==='forms');
  assert.ok(next.month>=12);
  assert.match(outlook(next).html,/47/);
  assert.equal(networkAction(next,'outlook','piano'),null);
  const networking=next.player.skills.networking;
  tap(next,'outlook','forms');
  assert.ok(next.player.skills.networking>networking);
  next.month++;
  assert.equal(outlook(next).action,undefined);
  assert.match(outlook(next).preview,/cello/);
});

test('no notifications or actions behind sealed results. Only a public submission unlocks posting',()=>{
  const hidden=sealed(),before=structuredClone(hidden);
  for(const s of [hidden,{...hidden,milestones:{...hidden.milestones,prelim:'pass'}}]) {
    assert.equal(linkedin(s),null);
    assert.equal(outlook(s),null);
    assert.equal(networkAction(s,'linkedin','post'),null);
    assert.equal(networkAction(s,'outlook','forms'),null);
  }
  assert.deepEqual(hidden,before);
  const ready=until(step(hidden),s=>linkedin(s)?.action?.id==='post');
  const p=ready.projects.find(p=>p.status==='Accepted' && !p.prior);
  const f=p.submissionHistory.at(-1);
  assert.ok(linkedin(ready).html.includes(f.venue));
  for(const bad of [{...p,prior:true},{...p,kind:'prior'},{...p,kind:'thesis'},{...p,status:'Submitted'},
    {...p,submissionHistory:[{...f,outcome:'Reject'}]},{...p,submissionHistory:[{...f,month:ready.month+1}]}]) {
    assert.equal(linkedin({...ready,projects:[bad]}),null);
  }
  const score=exposure(ready),pressure=ready.pressure,career=ready.career;
  tap(ready,'linkedin','post');
  assert.ok(exposure(ready)>score && ready.pressure>pressure && ready.career>career);
  const passed=until(ready,s=>linkedin(s)?.action?.id==='reply');
  assert.equal(passed.milestones.prelim,'pass');
  const preparation=passed.career;
  tap(passed,'linkedin','reply');
  assert.ok(passed.career>preparation);
  passed.month++;
  assert.equal(linkedin(passed).action,undefined);
});

test('a passed prelim alone supports a reply. Neither a private search nor a proposal in progress appears',()=>{
  const s=school();
  s.intern={offers:[{employer:'NEVER_SHOW'}],talk:{offerId:'PRIVATE'}};
  s.inbox.unshift({phase:'playing',subject:'PRIVATE',sender:'NEVER_SHOW'});
  s.milestones.prelim='conditional';
  assert.equal(linkedin(s),null);
  s.milestones.prelim='pass';
  assert.equal(linkedin(s).action.id,'reply');
  assert.doesNotMatch(JSON.stringify([linkedin(s),outlook(s)]),/NEVER_SHOW|PRIVATE|candidate/);
  for(const patch of [{stage:'milestone'},{stage:'event'},{event:'job_market'},{pushback:{}},{leaveWeeks:1},{trip:{}}]) {
    const copy={...s,...patch};
    assert.equal(outlook(copy).action,undefined);
    assert.equal(linkedin(copy).action,undefined);
    assert.equal(networkAction(copy,'linkedin','reply'),null);
  }
  for(const phase of ['epilogue','ending']) {
    assert.equal(outlook({...s,phase}),null);
    assert.equal(linkedin({...s,phase}),null);
  }
});

test('switching languages and expanding either app leaves the save intact and escapes any dynamic detail',()=>{
  const s=until(step(sealed()),s=>linkedin(s)?.action?.id==='post');
  s.program={...s.program,name:'<img onerror=alert(1)>'};
  const p=s.projects.find(p=>p.status==='Accepted' && !p.prior);
  p.title='A & B "<script>"';
  p.submissionHistory.at(-1).venue='<svg onload=x>';
  const before=structuredClone(s);
  try {
    for (const language of ['zh','en']) {
      setAppLanguage(language);
      const a=outlook(s),b=linkedin(s);
      assert.match(a.html,/&lt;img/);
      assert.match(b.html,/&lt;svg/);
      assert.match(b.html,/&amp; B &quot;&lt;script&gt;&quot;/);
      for (const e of [a,b]) {
        assert.doesNotMatch(e.html,/<img|<svg|<script|undefined|NaN/);
        assert.match(e.preview,language==='zh'?/[\u3400-\u9fff]/:/[A-Za-z]/);
        assert.match(e.action.label,language==='zh'?/[\u3400-\u9fff]/:/[A-Za-z]/);
      }
    }
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
});
