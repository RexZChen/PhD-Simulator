import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene, start } from './reader-helpers.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { services } from '../src/data/phone.js';
import { notifications, phoneLaunchers, phonePage } from '../src/ui/phone.js';

const prep=start(1);
const enrolled=readUntil(prep,'friday');
const fan=(s,phoneFocus)=>phonePage(s,{phoneFocus,phoneFromFan:true,phoneTab:'jobs',
  phoneRecord:'secret',phoneResult:{employer:'private-job'}},true,'secret-warning');
const entry=(s,key)=>phoneLaunchers(s).find(app=>app.key===key);

test('the five app icons mirror the real notification cards without unlocking an app',()=>{
  for(const s of [prep,enrolled]) {
    const before=structuredClone(s);
    const apps=phoneLaunchers(s);
    assert.deepEqual(apps.map(x=>x.key),services);
    assert.deepEqual(apps.map(x=>x.name),['Overlook','LabChat','OpenRegret','Gaggle Scholar','LockedIn']);
    const dock=notifications(s).split('</nav>')[0];
    for(const a of apps) {
      assert.deepEqual(Object.keys(a),['key','name','available','actionable']);
      assert.equal(a.available,dock.includes('data-service="'+a.key+'"'));
      if(a.available) {
        const viaFan=phonePage(s,{phoneFocus:a.key,phoneFromFan:true});
        const viaFeed=phonePage(s,{phoneFocus:a.key});
        assert.equal(viaFan.replaceAll('Back to apps','Back to notifications'),viaFeed);
        assert.match(viaFan,/Back to apps/);
      } else {
        const page=fan(s,a.key);
        assert.match(page,/class="pa-preview" data-state="early"/);
        assert.match(page,/journey-phone-back" aria-label="Back to apps"/);
        assert.match(page,/journey-close/);
        assert.ok(page.includes('data-service="'+a.key+'"'));
        assert.doesNotMatch(page,/secret|private-job|undefined|NaN|journey-(respond|app-task|app-choose)/);
        assert.doesNotMatch(phonePage(s,{phoneFocus:a.key}),/pa-preview/);
      }
    }
    assert.deepEqual(s,before);
  }
  assert.deepEqual(phoneLaunchers(enrolled).filter(a=>a.available).map(a=>a.key),['outlook','slack']);
  assert.match(fan(enrolled,'openreview'),/Submit your first PhD paper/);
  assert.match(fan(enrolled,'linkedin'),/Pass your prelim/);
  try {
    setAppLanguage('zh');
    assert.match(fan(enrolled,'scholar'),/第一篇论文被录用/);
    assert.match(fan(enrolled,'openreview'),/返回应用菜单/);
  } finally {setAppLanguage('en');}
});

test('unopened mail has one real route and four identical previews for either verdict',()=>{
  const s=structuredClone(enrolled);
  s.story.mail={letters:[{id:'p',attempt:1}],open:false};
  s.journey.phone.first=Object.fromEntries(services.map(k=>[k,-1]));
  s.projects=[{kind:'main',id:'p',title:'Private article',status:'Accepted',
    submissionHistory:[{month:0,venue:'Private journal',outcome:'Accept'}]}];
  const no=structuredClone(s);
  no.projects[0].status='Rejected';
  no.projects[0].submissionHistory[0].outcome='Reject';
  no.jobs.market=[{name:'Private job'}];
  assert.deepEqual(phoneLaunchers(s),phoneLaunchers(no));
  assert.deepEqual(phoneLaunchers(s).filter(a=>a.available).map(a=>a.key),['openreview']);
  assert.match(phonePage(s,{phoneFocus:'openreview',phoneFromFan:true}),/pa-sealed/);
  for(const k of services.filter(id=>id!=='openreview')) {
    const page=fan(s,k);
    assert.equal(page,fan(no,k));
    assert.match(page,/data-state="sealed"/);
    assert.doesNotMatch(page,/Private|secret|Accept|Reject|pa-live|journey-app-task|pa-profile/);
  }
});

test('lab changes and staggered introductions do not expose stale DMs or ask twice for a milestone',()=>{
  const s=structuredClone(enrolled);
  s.journey.pages.push({kind:'departure',key:'move',ref:s.advisor.id,result:'search',month:0});
  assert.equal(scene(s).kind,'successor');
  assert.equal(entry(s,'slack').available,false);
  assert.match(fan(s,'slack'),/data-state="moving"/);
  assert.doesNotMatch(fan(s,'slack'),/pa-chat|pa-rail|j-feed-ask|journey-respond/);
  const late=structuredClone(enrolled);
  late.milestones.prelim='pass';
  assert.match(fan(late,'linkedin'),/data-state="pending"/);
  assert.doesNotMatch(fan(late,'linkedin'),/Pass your prelim/);
  late.journey.phone.first.linkedin=-1;
  assert.equal(entry(late,'linkedin').available,true);
});

test('an actionable follow-up gets a dot even without a regular invitation or a DM',()=>{
  const s=structuredClone(enrolled);
  s.month=5;
  s.journey.pages.push({kind:'revise',choice:'reframe',month:0});
  const app=phoneLaunchers(s,false).find(a=>a.key==='slack');
  assert.equal(app.actionable,true);
  const page=phonePage(s,{phoneFocus:'slack',phoneFromFan:true},false);
  assert.match(page,/data-id="story-outtakes-/);
  assert.doesNotMatch(page,/data-id="ask"|data-id="quiet"|data-id="rejections"/);
});
