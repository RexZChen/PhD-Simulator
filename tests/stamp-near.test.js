import test from 'node:test';
import assert from 'node:assert/strict';
import { stampsFor, stampIds } from '../src/data/album.js';
import { album, stampTarget } from '../src/ui/album.js';
import { decisionReceipt } from '../src/ui/decision-reveal.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const state=()=>({projects:[],journey:{pages:[]},phase:'playing'});
function decide(s,outcome,id=s.projects.length+1,venueId='workshop') {
  const project=s.projects.find(p=>p.id===id)||{id,kind:'main',title:'Paper '+id,submissionHistory:[]};
  if(!s.projects.includes(project)) s.projects.push(project);
  const attempt=project.submissionHistory.push({outcome,venueId,venue:'Venue '+venueId,decided:s.journey.pages.length});
  const lost=outcome.endsWith('Reject');
  project.status=lost?'Rejected':'Accepted';
  s.journey.pages.push({kind:'paper',[lost?'rejected':'accepted']:1,decisions:[{id,attempt}]});
  return project;
}
const meta=(s,owned=[])=>({settings:{},paperStamps:[...new Set([...stampsFor(s),...owned])]});
const hint=(s,owned=[],scene={kind:'friday'})=>stampTarget(scene,meta(s,owned),s);

test('a rejection points to a real resubmission without claiming the stamp or inventing a fraction',async()=>{
  await loadLanguage('zh');
  const s=state(),p=decide(s,'Reject');
  const before=structuredClone(s);
  const revise={kind:'revise',info:p};
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const line=hint(s,[],revise);
      assert.match(line,/data-stamp="comeback"/);
      assert.match(line,lang==='en'?/Revise this one/:/这篇改到录用/);
      assert.doesNotMatch(line,/\d\/\d|journey-choose/);
      assert.match(line,/<button[^>]+data-action="journey-album" data-id="comeback"/);
      assert.equal(hint(s,[],revise),line);
      assert.match(decisionReceipt(s),lang==='en'?/Rejected/:/被拒了/);
      assert.match(album(s,meta(s),[],'comeback'),/j-stamp-route[^<]*01/);
    }
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
  assert.deepEqual(stampsFor(s),['reject']);
  assert.equal(hint(s,['comeback']),'');
  decide(s,'Desk Reject',p.id);
  assert.match(hint(s),/data-stamp="tenacious"[\s\S]*try 3/);
  assert.doesNotMatch(hint(s),/2\/3/);
  p.status='Abandoned';
  assert.equal(hint(s),'');
});

test('the same manuscript can be in review already, or out of play',()=>{
  const s=state(),p=decide(s,'Phase-One Reject');
  p.submissionHistory.push({outcome:'Submitted'});
  p.status='Submitted';
  assert.match(hint(s),/back in review/);
  assert.doesNotMatch(hint(s),/Revise/);
  s.journey.pages.push({kind:'term'});
  assert.equal(hint(s),'');
  assert.match(album(s,meta(s)),/back in review/);
  decide(s,'Accept',p.id);
  assert.doesNotMatch(hint(s),/comeback/);
  assert.ok(stampsFor(s).includes('comeback'));
});

test('four diamonds alone cannot earn a stamp, and a quality reminder expires with the draft',()=>{
  const s=state(),p=decide(s,'Reject');
  p.submissionHistory[0].diamonds=4;
  assert.match(hint(s,['comeback']),/data-stamp="gem"[\s\S]*accepted with five diamonds/);
  assert.doesNotMatch(hint(s,['comeback']),/4\/5/);
  p.status='Abandoned';
  assert.equal(hint(s,['comeback']),'');
});

test('count only earned progress this run, with no route to a broken sweep or a previously owned stamp',()=>{
  const s=state();
  decide(s,'Accept');
  assert.match(hint(s),/data-stamp="tour"[\s\S]*1\/2/);
  decide(s,'Oral',2,'stock');
  assert.match(hint(s),/data-stamp="sweep"[\s\S]*2\/3/);
  assert.match(hint(s,['sweep']),/data-stamp="trio"[\s\S]*2\/3/);
  decide(s,'Reject');
  assert.match(hint(s,['comeback']),/data-stamp="trio"/);
  assert.doesNotMatch(hint(s,['comeback']),/sweep/);
  decide(s,'Spotlight');
  decide(s,'Award nomination');
  assert.match(decisionReceipt(s),/Award nomination · Accepted/);
  assert.match(hint(s),/data-stamp="volume"[\s\S]*4\/5/);
  assert.match(album(s,meta(s)),/j-stamp-route[^<]*4\/5/);
  assert.equal(hint(s,stampIds),'');
  assert.doesNotMatch(album(s,meta(s,stampIds)),/j-nearby|j-stamp-route/);
  s.phase='ending';
  assert.equal(hint(s),'');
});

test('a sealed reply cannot change the prior receipt, album or stamp hint',()=>{
  const s=state(),p=decide(s,'Reject');
  p.submissionHistory.push({venue:'SECRET',venueId:'stock',outcome:'Accept',decided:20});
  p.status='Accepted';
  s.story={mail:{open:false,letters:[{id:p.id,attempt:2}]}};
  const visible=()=>[hint(s),album(s,meta(s)),decisionReceipt(s)];
  const before=visible();
  assert.equal(before[0],'');
  assert.doesNotMatch(before.join(''),/SECRET|j-nearby|j-stamp-route/);
  p.submissionHistory[1].outcome='Desk Reject';
  p.status='Rejected';
  assert.deepEqual(visible(),before);
});
