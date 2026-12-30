import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene } from './reader-helpers.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { prelimRecord } from '../src/data/objectives.js';
import { goalTrack, progressOf } from '../src/ui/reader-progress.js';
import { currentObjective, defenseRecord } from '../src/ui/defense.js';
import { portalApp } from '../src/ui/apps/portal.js';
import { dossier } from '../src/ui/dossier.js';
import { labView } from '../src/ui/lab-scenes.js';

function fresh(until='friday') {
  const s=readUntil(1,until);
  s.journey.highlights=true;
  s.journey.objectives=true;
  return s;
}
const paper=(id,status)=>({id,kind:'main',title:'A study',status,submissionHistory:[
  {month:0,venue:'TestConf',outcome:status==='Accepted'?'Accept':status==='Rejected'?'Reject':'Under review'},
]});

test('the first desk goal tracks submission and GPA, including a rejected paper and a pending one',async()=>{
  await loadLanguage('zh');
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const s=fresh('labLoop');
      const m=scene(s);
      const before=structuredClone(s);
      assert.match(goalTrack(s,m),/0\/1/);
      assert.match(labView(s,m.info).body,/3\.5/);
      assert.match(dossier(s),/3\.5/);
      assert.doesNotMatch(goalTrack(s,m)+dossier(s),/\/ \?|3\.00|defend|答辩篇数/);
      assert.deepEqual(s,before);
      s.projects.push(paper('p','Rejected'));
      for(const [status,label] of [['Rejected','rejected'],['Submitted','review'],['Accepted','accepted']]) {
        s.projects[0]=paper('p',status);
        s.counts.accepted=Number(status==='Accepted');
        const g=progressOf(s,m);
        assert.equal(g.status,label);
        assert.equal(g.have,1);
        assert.match(goalTrack(s,m),/1\/1/);
        assert.ok(dossier(s).includes(g.caption));
      }
      assert.equal(currentObjective(s).eligible,false);
      s.coursework=100;
      assert.equal(currentObjective(s).eligible,true);
      assert.ok(goalTrack(s,m).includes(prelimRecord(s).gpa.toFixed(2)+' ≥ 3.5'));
      const other=structuredClone(s);
      Object.assign(other.advisor,{caring:0,toxicity:99,funding:0});
      assert.notEqual(prelimRecord(other).support,prelimRecord(s).support);
      assert.deepEqual(currentObjective(other),currentObjective(s));
    }
  } finally {setAppLanguage('en');}
});

test('the qualifying date is withheld until a booking, even when the third first-author paper arrives',()=>{
  const s=fresh();
  s.milestones.prelim='pass';
  s.counts.accepted=2;
  const g=currentObjective(s);
  assert.equal(g.date,null);
  assert.match(goalTrack(s),/1st author 2\/3/);
  assert.match(dossier(s),/Not yet open/);
  assert.match(portalApp(s,{}),/After the qual/);
  s.counts.accepted=3;
  assert.match(goalTrack(s),/Ask for a date/);
  assert.match(goalTrack(s,{kind:'proposalTalk',key:'plan'}),/Agree on a plan/);
  assert.equal(currentObjective(s).date,null);
  s.journey.pages.push({kind:'proposalTalk',key:'plan',result:'signed'});
  s.milestones.proposalMonth=s.month+1;
  assert.match(goalTrack(s),/Qual · 1 mo left/);
  assert.match(dossier(s),/Booked/);
  assert.doesNotMatch(portalApp(s,{}),/After the qual/);
});

test('a passed proposal starts at zero and the agreement alone grants credit for pending work',()=>{
  for(const need of [3,4]) {
    const s=fresh();
    s.counts.accepted=3;
    s.projects=[paper('old','Submitted')];
    Object.assign(s.milestones,{prelim:'pass',proposal:'pass',scope:{
      baseline:3,month:s.month,need,qa:need===4?-50:80,pending:[{id:'old',attempt:1}],
    }});
    assert.ok(goalTrack(s).includes('New work 0/'+need));
    assert.equal(currentObjective(s).review,0);
    if(need===4) assert.match(dossier(s),/added one/);
    s.counts.accepted=4;
    s.projects.push(paper('new','Submitted'),paper('other','Rebuttal'));
    const open=progressOf(s);
    assert.equal(open.have,1);
    assert.equal(open.minAccepted,null);
    assert.match(goalTrack(s),/1 accepted · 2 pending/);
    assert.doesNotMatch(goalTrack(s),/lead papers/i);
    assert.doesNotMatch(goalTrack(s)+dossier(s),/\/ \?|class="full credit"/i);
    s.journey.pages.push({kind:'defenseTalk',key:'deal',result:'signed',value:1,target:need,note:0,month:s.month});
    const signed=progressOf(s);
    assert.equal(signed.have,3);
    assert.equal(signed.credited,2);
    assert.equal(goalTrack(s).match(/class="full credit"/g)?.length,2);
    assert.ok(goalTrack(s).includes('New work 3/'+need));
    assert.match(dossier(s),/2 · 2 count/);
    assert.match(defenseRecord(s),/2 count/);
    s.projects[1]=paper('new','Rejected');
    assert.equal(progressOf(s).have,2);
  }
});

test('a sealed letter cannot change an objective, its colours, or the portal',()=>{
  const s=fresh('paper');
  const before=goalTrack(s)+dossier(s)+portalApp(s,{});
  const letter=s.story.mail.letters[0];
  const p=s.projects.find(x=>x.id===letter.id);
  p.submissionHistory[letter.attempt-1].outcome='Reject';
  p.status='Rejected';
  s.counts.accepted--;
  assert.equal(before,goalTrack(s)+dossier(s)+portalApp(s,{}));
  assert.equal(defenseRecord(s),'');
  assert.match(goalTrack(s),/Sealed/);
  assert.doesNotMatch(goalTrack(s),/1\/1|GPA|Accepted|Rejected/);
});
