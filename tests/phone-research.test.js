import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, activeProject } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney } from '../src/engine/journey.js';
import { submit, decide, reviewView } from '../src/engine/paper.js';
import { myProfile, otherProfiles } from '../src/engine/scholar.js';
import { buildCV } from '../src/engine/epilogue.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { scholar, openreview, researchAction } from '../src/ui/phone-research.js';

function draft(publications='none') {
  let s=createRun(2,{topic:'ml',publications});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=dispatch(s,{type:'ENROLL',id:a.id});
  Object.assign(s,{stage:'plan',event:null,eventQueue:[],requests:[],needsBegin:false});
  s=dispatch(s,{type:'START_PROJECT'});
  enterJourney(s);
  s.month=4;
  Object.assign(activeProject(s),{progress:86,draft:91,status:'Ready',venueId:'icmlater',wizardStep:4});
  return s;
}

function admitted(publications) {
  const s=draft(publications);
  submit(s);
  const p=activeProject(s);
  s.month=p.timeline.decision;
  p.status='Accepted';
  p.submissionHistory[0].outcome='Spotlight';
  s.counts.accepted=1;
  return s;
}

// The enclosing phone writes the ledger after the service returns.
function take(s,service,id) {
  const note=researchAction(s,service,id);
  assert.equal(note.length,2);
  assert.ok(note.every(x=>typeof x==='string' && x.length));
  s.journey.phone ||= {actions:[]};
  s.journey.phone.actions.push({service,id,month:s.month,page:s.journey.pages.length,note:s.history.length-1});
  return note;
}

test('an earlier publication, a preprint, and unopened decisions cannot unlock research notifications',()=>{
  const s=draft('yes'),p=activeProject(s);
  p.preprint=true;
  s.citations[p.id]=10;
  assert.equal(openreview(s),null);
  assert.equal(scholar(s),null);
  submit(s);
  assert.ok(openreview(s));
  assert.equal(scholar(s),null);
  const visible=admitted('yes');
  visible.story.mail={open:false};
  const before=structuredClone(visible);
  for(const [service,id] of [['scholar','share'],['scholar','compare'],['openreview','review'],['openreview','pray']])
    assert.equal(researchAction(visible,service,id),null);
  assert.equal(scholar(visible),null);
  assert.equal(openreview(visible),null);
  assert.deepEqual(visible,before);
  visible.story.mail.open=true;
  assert.match(openreview(visible).preview,/Spotlight/);
  assert.ok(scholar(visible));
});

test('a wish leaves the real submission, random stream, clock, and eventual verdict untouched',()=>{
  const s=draft();
  submit(s);
  const control=structuredClone(s);
  const view=openreview(s);
  assert.equal(view.action.id,'pray');
  assert.match(view.html,/Jan 2029.*May 2029/);
  assert.doesNotMatch(view.html,/Reviewer|scores|Accept|Reject/);
  const before=structuredClone(s);
  assert.equal(researchAction(s,'scholar','pray'),null);
  assert.equal(researchAction(s,'openreview','review'),null);
  assert.deepEqual(s,before);
  const note=take(s,'openreview','pray');
  assert.match(note[1],/洗衣机/);
  assert.equal(researchAction(s,'openreview','pray'),null);
  assert.equal(openreview(s).action,undefined);
  assert.equal(s.player.hidden.stress,control.player.hidden.stress-2);
  assert.equal(s.rng,control.rng);
  assert.equal(s.month,control.month);
  assert.equal(s.week,control.week);
  assert.deepEqual(s.projects,control.projects);
  for(const run of [s,control]) {
    const p=activeProject(run);
    run.month=p.timeline.decision;
    decide(run,p,0);
  }
  assert.equal(s.rng,control.rng);
  assert.deepEqual(s.projects,control.projects);
});

test('a real score accompanies the actual, translatable report, and the next round starts clean',()=>{
  const s=draft(),p=activeProject(s);
  submit(s);
  const original=p.submissionHistory[0];
  const text='The code link is a 404, which is itself a result.';
  original.reviewers=[{score:8,text:'Looks good.'},{score:2,textSource:text,text},{score:4,text:'Concern'}];
  p.status='Rebuttal';
  p.title='Citation <b>& "HTML"';
  const before=structuredClone(s);
  assert.match(openreview(s).html,/Reviewer 2 · 2\/10/);
  assert.match(openreview(s).html,/8 \/ 2 \/ 4/);
  assert.match(openreview(s).html,/&lt;b&gt;&amp; &quot;HTML&quot;/);
  assert.ok(openreview(s).html.includes(text));
  assert.equal(openreview(s).action,undefined);
  try {
    setAppLanguage('zh');
    assert.match(openreview(s).preview,/审稿意见已出/);
    assert.ok(openreview(s).html.includes(reviewView(original.reviewers[1],1).text));
    assert.doesNotMatch(openreview(s).html,/code link/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
  original.outcome='Reject';
  p.status='Submitted';
  p.submissionHistory.push({month:s.month,venue:'Another venue',outcome:'Under review',reviewers:[]});
  assert.match(openreview(s).html,/Submission #2.*Previous round.*404/);
  p.status='Rejected';
  p.submissionHistory[1].outcome='Desk Reject';
  assert.doesNotMatch(openreview(s).html,/404|scores|Reviewer/);
  assert.equal(scholar(s),null);
});

test('the first review invitation needs an acceptance and can credit the existing CV only once',()=>{
  const s=admitted(),p=activeProject(s);
  const before=structuredClone(s);
  assert.equal(openreview(s).action.id,'review');
  assert.match(openreview(s).html,/Reviewer invitation/);
  assert.equal(researchAction(s,'openreview','pray'),null);
  assert.deepEqual(s,before);
  const oldCV=buildCV(s);
  take(s,'openreview','review');
  assert.equal(s.counts.reviewed,1);
  assert.equal(s.player.hidden.stress,before.player.hidden.stress+3);
  assert.equal(openreview(s).action,undefined);
  assert.equal(researchAction(s,'openreview','review'),null);
  assert.ok(buildCV(s).lines.some(l=>/Reviewed for 1/.test(l.text)));
  assert.equal(buildCV(s).score,oldCV.score+3);
  assert.equal(s.month,before.month);
  assert.equal(s.rng,before.rng);
  assert.deepEqual(p,activeProject(before));
  for(const ev of ['ac_duty','mid_reviewer2','review_request']) {
    const old=structuredClone(before);
    old.history.push({i18n:{ev,ch:'careful'}});
    assert.equal(openreview(old).action,undefined);
    assert.equal(researchAction(old,'openreview','review'),null);
  }
});

test('Scholar matches the v1 publication-year chart and only shares citations to accepted doctoral work',()=>{
  const s=admitted('yes'),p=activeProject(s);
  s.citations['prior-0']=11;
  assert.notEqual(scholar(s).action?.id,'share');
  s.citations[p.id]=5;
  p.title='<em>A & B</em>';
  s.projects.push({...p,id:'draft',title:'Private manuscript',status:'Drafting',submissionHistory:[]});
  const before=structuredClone(s),me=myProfile(s);
  const view=scholar(s);
  assert.match(view.preview,/Cited by 16 · h-index 2/);
  for(const [year,n] of Object.entries(me.byYear)) assert.ok(view.html.includes(`${year} (${n})`));
  assert.match(view.html,/&lt;em&gt;A &amp; B&lt;\/em&gt;/);
  assert.doesNotMatch(view.html,/Private manuscript/);
  assert.equal(view.action.id,'share');
  assert.deepEqual(s,before);
  take(s,'scholar','share');
  assert.ok(s.player.stats.hope>before.player.stats.hope);
  assert.equal(researchAction(s,'scholar','share'),null);
  assert.deepEqual(s.citations,before.citations);
  assert.deepEqual(s.projects,before.projects);
});

test('a voluntary comparison uses an active peer without writing profiles or moving the clock',()=>{
  const s=admitted();
  s.peers[0].status='remote';
  const peer=s.peers[1];
  s.scholar={['peer:'+peer.id]:{total:72,born:1,papers:3}};
  const desktop=otherProfiles(structuredClone(s)).find(p=>p.name===peer.name);
  const before=structuredClone(s);
  assert.equal(scholar(s).action.id,'compare');
  assert.doesNotMatch(scholar(s).html,/<svg/);
  const note=take(s,'scholar','compare');
  for(const text of note) assert.ok(text.includes(peer.name) && text.includes(String(desktop.total)));
  assert.equal(researchAction(s,'scholar','compare'),null);
  assert.equal(s.player.skills.research,before.player.skills.research+1);
  assert.equal(s.player.hidden.stress,before.player.hidden.stress+2);
  assert.equal(s.month,before.month);
  assert.equal(s.rng,before.rng);
  assert.deepEqual(s.scholar,before.scholar);
  assert.deepEqual(s.citations,before.citations);
  assert.deepEqual(s.history,before.history);
});

test('reading after graduation or outside planning cannot start a side action',()=>{
  const s=admitted();
  for(const [phase,stage] of [['playing','crisis'],['epilogue','epilogue'],['ending','plan']]) {
    Object.assign(s,{phase,stage});
    const before=structuredClone(s);
    assert.equal(scholar(s).action,undefined);
    assert.equal(openreview(s).action,undefined);
    assert.equal(researchAction(s,'openreview','review'),null);
    assert.equal(researchAction(s,'scholar','compare'),null);
    assert.deepEqual(s,before);
  }
});
