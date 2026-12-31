import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil } from './reader-helpers.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { venueById } from '../src/data/venues.js';
import { paperCutoff, replyMonth, submissionWindow } from '../src/data/submission-window.js';
import { submissionScene, playDeadline, submitWorkshop } from '../src/engine/deadlines.js';
import { activeProject, entryText } from '../src/engine/state.js';
import { applyStoryDraft, openVenues } from '../src/engine/story.js';
import { submissionBody, venueHint } from '../src/ui/lab-scenes.js';
import { deadlineView } from '../src/ui/deadline-scenes.js';

// Keep a real approved manuscript and vary the dates on the committee's
// calendar, so extra scenes elsewhere cannot change the comparison.
const signed=readUntil(4,'submit');
function file(month=36,qual=39) {
  const s=structuredClone(signed);
  s.month=month;
  s.flags.secondCycle=false;
  Object.assign(s.milestones,{prelim:'pass',proposal:null,proposalMonth:qual});
  Object.assign(activeProject(s),{topic:'nlp',targetVenueId:null,wizardStep:0});
  s.counts.accepted=0;
  return s;
}
const menu=(s,auto=false)=>submissionScene(s,activeProject(s),openVenues(s,activeProject(s)),auto);
const venues=s=>openVenues(s,activeProject(s));
const ids=scene=>scene.options.map(o=>o.id);
// The automatic choice can still hit Labor Day, a separate decision.
const fastVenue=s=>{
  const m=menu(s,true);
  return m.kind==='deadline'?m.info.venue.id:m.action?.value;
};

test('a same-month decision counts, an early round does not, and only a meaningful split stops quick play',()=>{
  const s=file(),before=structuredClone(s);
  const order=['workshop','tmlrgh','iclearn'];
  assert.deepEqual(ids(menu(s)),order);
  assert.deepEqual(ids(menu(s,true)),order);
  assert.deepEqual(s,before);
  for(const v of venues(s)) {
    const sent=applyStoryDraft(structuredClone(s),{type:'STORY',id:'submit-now',value:v.id});
    const paper=sent.projects.find(p=>p.id===activeProject(s).id);
    assert.equal(replyMonth(v,s.month),paper.timeline.decision);
  }
  assert.match(venueHint(s,venueById.iclearn),/after qual.*Jan 2032.*Top/);
  assert.match(venueHint(s,venueById.tmlrgh),/In time.*Dec 2031.*Journal/);
  assert.match(venueHint(s,venueById.workshop),/In time.*Oct 2031.*less selective/);
  assert.equal(venueHint(s,venueById.iclearn,36),'Expected in Jan 2032.');
  assert.match(submissionBody(s,'Paper',venues(s)),/Dec 2031.*acceptance/);
  s.counts.accepted=paperCutoff(s).need;
  assert.equal(fastVenue(s),'iclearn');
  assert.equal(submissionBody(s,'Paper',venues(s)),'Paper');
  const far=file(36,44);
  assert.equal(fastVenue(far),'iclearn');
  assert.equal(submissionBody(far,'Paper',venues(far)),'Paper');
  const late=file(36,36);
  assert.equal(fastVenue(late),'iclearn');
  assert.match(submissionBody(late,'Paper',venues(late)),/too late/);
  const legacy=file();legacy.journey.reconstructing=true;
  assert.equal(fastVenue(legacy),'iclearn');
  assert.deepEqual(ids(menu(legacy)),['iclearn','tmlrgh','workshop']);
});

test('a conditional prelim expires before September mail, even in a second application year',()=>{
  const s=file(34,44);
  s.milestones.prelim='conditional';
  s.flags.secondCycle=true;
  assert.equal(paperCutoff(s).date,35);
  assert.equal(ids(menu(s,true))[0],'workshop');
  try {
    setAppLanguage('zh');
    assert.match(venueHint(s,venueById.workshop),/赶得上.*2032年8月/);
    assert.match(venueHint(s,venueById.aaaight),/赶不上预考补交期限.*2032年10月/);
    assert.match(submissionBody(s,'稿件',venues(s)),/2032年8月.*补条件.*1 篇录用/);
    s.milestones.proposalMonth=34;
    assert.equal(paperCutoff(s).kind,'proposal');
    assert.match(submissionBody(s,'稿件',venues(s)),/资格考.*最快的回信也赶不上/);
    s.milestones.proposalMonth=44;
    s.milestones.conditionMonth=38;
    assert.equal(paperCutoff(s).date,38);
    assert.match(venueHint(s,venueById.aaaight),/赶得上.*2032年10月/);
  } finally {setAppLanguage('en');}
  assert.equal(replyMonth(venueById.kddish,29),32);
  assert.equal(replyMonth(venueById.kddish,34),38);
});

test('holiday choices keep an explicit venue but can switch to a rolling venue that still counts',()=>{
  const s=file(28,30),p=activeProject(s);
  delete s.drawn;
  p.targetVenueId='ijcaiguess';
  const held={kind:'submit',choice:'ijcaiguess',month:s.month};
  playDeadline(s,held);
  s.journey.pages.push(held);
  const conflict=menu(s,true);
  assert.equal(conflict.key,'ijcaiguess');
  assert.equal(conflict.info.alt.id,'workshop');
  assert.equal(ids(conflict)[0],'switch');
  const view=deadlineView(s,conflict);
  assert.match(view.body,/after qual.*Apr 2031/);
  assert.match(view.labels.switch[1],/In time.*Feb 2031.*Trust/);
  const choice={kind:'deadline',key:conflict.key,choice:'switch'};
  const issued=playDeadline(structuredClone(s),choice);
  assert.equal(issued.projects.find(q=>q.id===p.id).timeline.decision,29);
  assert.match(entryText(issued,issued.history[choice.note]),/Workshop.*Feb 2031/);
  try {
    setAppLanguage('zh');
    const firstLine=entryText(issued,issued.history[choice.note]).split('。')[0];
    assert.match(firstLine,/改投了 Workshop.*2031年2月回信/);
    assert.ok(firstLine.length<54);
  } finally {setAppLanguage('en');}
  const stay={...choice,choice:'work'};
  const kept=playDeadline(structuredClone(s),stay);
  assert.equal(kept.projects.find(q=>q.id===p.id).timeline.decision,31);
  assert.match(entryText(kept,kept.history[stay.note]),/Apr 2031, after the qualifying exam/);
  s.journey.reconstructing=true;
  assert.equal(menu(s,true).info.alt.id,'tmlrgh');
});

test('the promised workshop is a real submission for one attempt, independent of automatic pace',()=>{
  for(const item of [{kind:'event',key:'meet_deadline',choice:'workshop'},{kind:'audit',choice:'short'}]) {
    const s=file(),p=activeProject(s);
    p.targetVenueId='iclearn';
    const value=p.submissionHistory.length+1;
    const order={...item,ref:p.id,value};
    s.journey.pages.push(order);
    const {action}=menu(s,true);
    assert.deepEqual(action,{type:'WORKSHOP',ref:p.id,value});
    assert.deepEqual(menu(s).action,action);
    const issued=submitWorkshop(structuredClone(s),action);
    const paper=issued.projects.find(q=>q.id===p.id),page=issued.journey.pages.at(-1);
    assert.equal(paper.submissionHistory.length,value);
    assert.equal(paper.venueId,'workshop');
    assert.equal(issued.counts.deadlinesMade,s.counts.deadlinesMade);
    assert.match(entryText(issued,issued.history[page.aside]),/ICLeaRn.*Workshop.*Oct 2031/);
    assert.throws(()=>submitWorkshop(issued,action));
    paper.status='Ready';issued.activeProjectId=paper.id;
    assert.equal(menu(issued).kind,'submit');
    order.ref='some-other-paper';
    assert.equal(menu(s).kind,'submit');
    order.ref=p.id;
    s.journey.pages.push({kind:'event',key:'meet_deadline',choice:'next',ref:p.id,value});
    assert.equal(menu(s).kind,'submit');
    s.journey.pages.pop();
    p.wizardStep=2;p.venueId='iclearn';
    assert.equal(fastVenue(s),'iclearn');
    s.journey.reconstructing=true;p.wizardStep=0;
    assert.equal(fastVenue(s),'iclearn');
  }
});

test('a late workshop receipt keeps both the actual round and the missed cutoff on a phone',()=>{
  const s=file(38,38),p=activeProject(s);
  s.journey.pages.push({kind:'audit',choice:'short',ref:p.id,value:p.submissionHistory.length+1});
  const issued=submitWorkshop(s,menu(s,true).action);
  const note=issued.history[issued.journey.pages.at(-1).aside];
  assert.match(entryText(issued,note),/Workshop.*Dec 2031, after the qualifying exam/);
  try {
    setAppLanguage('zh');
    const line=entryText(issued,note);
    assert.match(line,/Workshop.*2031年12月回信，赶不上资格考/);
    assert.ok(line.length<=54);
  } finally {setAppLanguage('en');}
});

test('funding expiry is not a defense booking, and an aspirational count is not a school cutoff',()=>{
  const s=file(68,39);
  s.milestones.proposal='pass';
  s.milestones.plannedDefense=66;
  const w=submissionWindow(s,[venueById.workshop,venueById.cscwhy]);
  assert.equal(w.gate.kind,'funding');
  assert.equal(w.gate.date,71);
  assert.ok(w.split);
  s.milestones.defenseMonth=70;
  s.advisor.ambition=95;
  const g=paperCutoff(s);
  assert.equal(g.kind,'defense');
  assert.ok(g.need<g.desired);
  s.counts.accepted=g.need;
  assert.equal(paperCutoff(s),undefined);
});
