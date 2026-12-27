import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, entryDate, entryText, dateLabel } from '../src/engine/state.js';
import { dispatch, prepareRun } from '../src/engine/game.js';
import { enterStory, storyDispatch, storyBeat, storyPlans, remainingFiles, shortlist, routineAction, careerBeat, collectDecisions, fridayNote } from '../src/engine/story.js';
import { choiceUnavailable, templateById, openNext, eventText } from '../src/engine/events.js';
import { unopenedDecisions } from '../src/engine/apply.js';
import { validRun, emptyMeta, loadSave } from '../src/engine/save.js';
import { startTrip } from '../src/engine/trip.js';
import { venuesForTopic, createProject, decide as decidePaper } from '../src/engine/paper.js';
import { exportBackup, previewBackup } from '../src/engine/backup.js';
import { fridays, previousDraft } from '../src/data/story.js';
import { routines, highlights } from '../src/data/story-routines.js';
import { calendarOf, daysIn, firstWeekday, holidays } from '../src/data/calendar.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { storyApp, tableEnding } from '../src/ui/story.js';
import { decisionDialog, offerDialog } from '../src/ui/scenes.js';
import { buddy, buddyTopic, lastBuddy } from '../src/engine/buddy.js';
import { statementText } from '../src/ui/statement.js';
import { paperReceipt, sealedDesk } from '../src/ui/paper-mail.js';

const start = (seed=7) => enterStory(prepareRun(drawApplicant(seed)));
const doStory = (s,id,value) => storyDispatch(s,{type:'STORY',id,value});
const act = (s,type,id) => storyDispatch(s,{type,id});

function decide(seed) {
  let s = doStory(start(seed),'prepare','topic');
  for (let i=0;i<6 && (remainingFiles(s).length || s.event);i++) {
    if (s.event) {
      const option = templateById[s.event].choices.find(c=>!choiceUnavailable(s,c));
      s = act(s,'CHOICE',option.id);
    } else s = doStory(s,'file');
  }
  s = act(s,'ADMISSIONS');
  while (s.applications.some(a=>a.interview && !a.interview.done)) s = doStory(s,'skip-interview');
  return act(s,'DECISIONS');
}
function enrolled() {
  const s = doStory(decide(7),'read-rest');
  return act(s,'ENROLL',s.applications.find(a=>a.schoolId === s.offers[0]).poiId);
}

test('reading a scene in Chinese preserves the selected variant and all subsequent rolls',()=>{
  // openNext takes one draw for variant arrays and none for plain strings.
  const variants = () => Object.fromEntries(Object.entries(templateById).map(([id,e]) =>
    [id,Array.isArray(e.text) ? e.text.length : null]));
  const openThesis = original => {
    const s = structuredClone(original);
    s.eventQueue = ['thesis_decide'];
    openNext(s);
    return [s.event,s.eventVariant,s.rng];
  };
  setAppLanguage('en');
  try {
    const s = enrolled();
    const catalog = variants();
    const expected = openThesis(s);
    setAppLanguage('zh');
    assert.deepEqual(openThesis(s),expected);
    assert.deepEqual(variants(),catalog);
    s.eventVariant = 1;
    assert.match(eventText(s,templateById.thesis_decide),/白板/);
    setAppLanguage('en');
    assert.match(eventText(s,templateById.thesis_decide),/whiteboard/);
  } finally { setAppLanguage('en'); }
});

test('a paper notice survives reload, keeps the verdict secret, and never repeats the decision roll',()=>{
  const before = enrolled();
  const venue=venuesForTopic(before.player.profile.topic)[0];
  const p=createProject(before);
  Object.assign(p,{status:'Submitted',venueId:venue.id,submissionHistory:[{venue:venue.name,outcome:'Under review'}]});
  for(const bonus of [-1,1]) {
    const after=structuredClone(before);
    decidePaper(after,after.projects.at(-1),bonus);
    collectDecisions(before,after);
    const file=after.projects.at(-1).submissionHistory[0];
    assert.ok(validRun(after));
    const notice=sealedDesk(after,false);
    assert.ok(notice.includes(venue.name));
    assert.ok(!notice.includes(file.outcome));
    assert.equal(paperReceipt(after),'');
    assert.throws(()=>act(after,'START_PROJECT'));
    const restored=loadSave({getItem:()=>JSON.stringify({version:after.version,run:after,meta:emptyMeta()})}).run;
    const opened=doStory(restored,'read-paper');
    assert.equal(opened.rng,after.rng);
    assert.equal(opened.month,after.month);
    assert.deepEqual(opened.counts,after.counts);
    assert.ok(paperReceipt(opened).includes(file.outcome));
    assert.throws(()=>doStory(opened,'read-paper'));
    after.story.fast=true;
    collectDecisions(before,after);
    assert.ok(after.story.mail.open);
    after.story.mail.letters[0].attempt=3;
    assert.equal(validRun(after),false);
  }
});

test('a second life remembers the first turn and the table without copying a save into a save',()=>{
  const first = doStory(enrolled(),'friday',0);
  assert.equal(previousDraft(first),null);
  first.phase='ending';
  first.ending={title:'Home'};
  const second = start(first.seed);
  second.story.echo = previousDraft(first);
  assert.ok(validRun(second));
  assert.match(storyApp(second,{}),/Research came first/);
  const next = enrolled();
  next.story.echo=second.story.echo;
  assert.match(storyApp(next,{}),/Last time[^]*At one/);
  const changed=doStory(next,'friday',1);
  changed.phase='ending';
  changed.ending={title:'Elsewhere'};
  assert.match(statementText(changed),/chose differently at lunch/);
  assert.deepEqual(previousDraft(changed).choices,[1]);
  assert.equal(previousDraft(changed).echo,undefined);
  changed.story.echo.choices.push(2);
  assert.equal(validRun(changed),false);
  assert.deepEqual(first.story.choices,[0]);
});

test('a kept Buddy invitation and the work shared over lunch change a later review or revision',()=>{
  let first=doStory(enrolled(),'friday',0);
  const peer=buddy(first);
  first=storyDispatch(first,{type:'BUDDY',topic:'stayed',id:peer.id});
  for (const answer of ['yes','later']) for (const lunch of [0,1]) for(const status of ['Rejected','Rebuttal']) {
    let s=storyDispatch(first,{type:'BUDDY_REPLY',id:peer.id,answer});
    s.month=4;
    s=doStory(s,'friday',lunch);
    assert.equal(s.chatMessages.at(-1).senderId,peer.id);
    assert.equal(s.chatMessages.at(-1).friday,true);
    const p=createProject(s);
    p.status=status;
    p.submissionHistory.push({venue:'Test',outcome:status==='Rejected'?'Reject':'Under review'});
    const help=fridayNote(s);
    assert.equal(help.met,answer==='yes' && lunch===0);
    assert.equal(help.shared,lunch===0);
    assert.equal(help.line[0].includes('robot'),true);
    const cost=(status==='Rejected'?(lunch===0?6:4):(lunch===0?10:6))-(help.met?2:0);
    const tired=structuredClone(s);
    tired.player.stats.energy=cost-1;
    assert.throws(()=>doStory(tired,'use-note',p.id));
    for (const energy of [cost,70,100]) {
      s.player.stats.energy=energy;
      const after=doStory(s,'use-note',p.id);
      assert.equal(after.player.stats.energy,energy-cost);
      assert.equal(after.projects.at(-1).status,status==='Rejected'?'Drafting':'Submitted');
      if (status==='Rebuttal') assert.equal(after.projects.at(-1).rebuttalBonus,true);
      assert.ok(validRun(after));
      assert.match(statementText(after),/two floor tiles/);
      assert.equal(fridayNote(after),null);
      assert.throws(()=>doStory(after,'use-note',p.id));
    }
  }
});

test('looking at a file preserves the draw, the priority changes schools and every submitted file pays its actual cost',()=>{
  const s = start();
  const initial = structuredClone(s);
  const topic = shortlist(s,'topic'), rent = shortlist(s,'rent');
  assert.notDeepEqual(topic,rent);
  assert.ok(topic.filter(x=>x.fit).length > rent.filter(x=>x.fit).length);
  assert.ok(topic.reduce((a,x)=>a+x.margin,0) < rent.reduce((a,x)=>a+x.margin,0));
  assert.equal(storyApp(s,{}),storyApp(s,{}));
  const dec = doStory(s,'prepare','topic');
  assert.deepEqual(initial,s);
  assert.equal(dec.prep.letters.filter(l=>l.asked).length,3);
  const [file] = remainingFiles(dec);
  const first = doStory(dec,'file');
  assert.equal(first.event,'fee');
  assert.equal(first.applications.length,1);
  assert.equal(dec.player.stats.money-first.player.stats.money,file.cost.money);
  assert.equal(dec.player.stats.energy-first.player.stats.energy,file.cost.energy);
  assert.throws(()=>doStory(first,'file'));
});

test('opening all envelopes has the same consequences as opening them one at a time',()=>{
  const s = decide(7);
  assert.equal(unopenedDecisions(s).length,6);
  const paint = storyApp(s,{});
  assert.doesNotMatch(paint,/offer-open|Congratulations/);
  const all = doStory(s,'read-rest');
  let singles = s;
  for (const a of unopenedDecisions(s)) singles = act(singles,'OPEN_DECISION',a.schoolId);
  assert.deepEqual(all.applications,singles.applications);
  assert.deepEqual(all.player,singles.player);
  assert.deepEqual(all.inbox,singles.inbox);
  assert.deepEqual(all.history,singles.history);
  assert.equal(all.rng,singles.rng);
});

test('each Friday remembers the previous decision, changes the live run and survives backup and translation',()=>{
  const s = enrolled();
  const lunch = doStory(s,'friday',0), office = doStory(s,'friday',1);
  assert.ok(lunch.peers[0].bond > office.peers[0].bond);
  assert.ok(office.relationship.trust > lunch.relationship.trust);
  assert.throws(()=>doStory(lunch,'friday',1));
  assert.equal(validRun({...s,story:{...s.story,choices:[2]}}),false);
  let branch = lunch;
  for (const [index,month] of [4,12,24,42].entries()) {
    branch.month = month;
    const other = structuredClone(branch);
    other.story.choices[index] = Number(!branch.story.choices[index]);
    assert.equal(storyBeat(branch).id,'friday');
    assert.notEqual(storyApp(branch,{}),storyApp(other,{}));
    branch = doStory(branch,'friday',index%2);
  }
  assert.equal(branch.story.choices.length,fridays.length);
  assert.ok(validRun(branch));
  assert.match(tableEnding(branch),/first-year question/);
  const meta = emptyMeta();
  const storage = {getItem:()=>JSON.stringify({version:3,run:branch,meta})};
  const backup = exportBackup(storage);
  assert.equal(previewBackup(backup.text).summary.autosave.seed,branch.seed);
  assert.deepEqual(JSON.parse(backup.text).data.run.story,branch.story);
  try {
    setAppLanguage('zh');
    assert.match(entryText(lunch,lunch.history.at(-1)),/周五午饭/);
    assert.match(tableEnding(branch),/博一/);
  } finally { setAppLanguage('en'); }
});

test('fast play only answers listed actions and preserves consequential stops',()=>{
  for (const [event,ids] of Object.entries(routines)) {
    const e = templateById[event];
    for (const id of ids) {
      const c = e.choices.find(c=>c.id===id);
      assert.ok(c,event+' / '+id);
      assert.ok(!c.ending && !c.relocate && !c.newAdvisor && !c.jobTrack && !c.travel,event);
    }
  }
  const s = doStory(enrolled(),'speed','protect');
  assert.equal(routineAction(s),null);
  for (const event of ['advisor_moves','job_market','relationship_start','meet_crunch_authorship','meet_acceptance']) {
    assert.equal(routineAction({...s,event,stage:'event'}),null);
  }
  const setup = doStory(s,'friday',0);
  const run = act(setup,'START_PROJECT');
  assert.equal(run.event,'orientation');
  assert.ok(run.story.automatic>1);
  assert.ok(validRun(run));
  const normal = act(doStory(setup,'speed','off'),'START_PROJECT');
  const id = storyPlans(normal)[0].id;
  const continued = dispatch(dispatch(normal,{type:'PLAN',id}),{type:'CONTINUE'});
  const next = doStory(normal,'focus',id);
  assert.equal(next.event,'meet_progress');
  assert.equal(next.rng,continued.rng);
  assert.deepEqual(next.history,continued.history);
  const skipped = doStory(next,'skip-event','meet_progress');
  const chosen = act(next,'CHOICE','honest');
  assert.deepEqual(skipped,chosen);
  assert.throws(()=>doStory(next,'skip-event','other'));
  assert.throws(()=>doStory(run,'skip-event','orientation'));
});

test('highlights adds only named, ordinary choices and leaves the first project to the player',()=>{
  const s=doStory(enrolled(),'speed','highlights');
  for(const [id,choice] of Object.entries(highlights)){
    const scene=templateById[id];
    const c=scene.choices.find(c=>c.id===choice);
    assert.ok(c && !scene.forced && !scene.urgent && !c.ending && !c.minigame && !c.relocate && !c.newAdvisor && !c.travel && !c.jobTrack && !c.followUps,id);
    assert.ok((c.effects.money||0)>=0,id);
  }
  assert.equal(routineAction(s),null);
  assert.equal(routineAction(doStory(s,'friday',0)),null);
  assert.equal(routineAction({...s,event:'relationship_start',stage:'event'}),null);
  assert.equal(routineAction({...s,stage:'summons',summons:{id:'labmate_crisis'}}),null);
  assert.equal(routineAction({...s,stage:'summons',summons:{id:'dept_admin'}}).id,'late');
  assert.ok(validRun(s));
});

test('the first Friday survives in a real DM and the private copy of the statement',()=>{
  const before = enrolled();
  for (const [choice,topic] of [[0,'stayed'],[1,'missed']]) {
    let s = doStory(before,'friday',choice);
    const who = buddy(s);
    assert.equal(buddyTopic(s),topic);
    const ping = s.chatMessages.at(-1);
    assert.ok(ping.friday && !ping.read);
    assert.equal(ping.channel,'dm:'+who.id);
    s = storyDispatch(s,{type:'BUDDY',topic,id:who.id});
    assert.equal(lastBuddy(s).buddy.topic,topic);
    s = storyDispatch(s,{type:'BUDDY_REPLY',id:who.id,answer:'yes'});
    assert.equal(s.rng,before.rng);
    assert.ok(validRun(s));
    const text=statementText(s);
    assert.match(text,choice ? /went upstairs/ : /recurring appointment/);
    assert.match(text,/1 more time/);
    assert.ok(text.includes(who.name.split(' ')[0]));
    assert.ok(text.includes(s.program.name));
  }
});

test('a later admission cycle advances the year everywhere and preserves earlier mail',()=>{
  let s = start();
  const first = s.history[0];
  assert.equal(entryDate(first),'October 2027');
  s.phase = 'admissions';
  s.applications = [{schoolId:s.advisors[0].schoolId,status:'rejected',opened:true}];
  s = act(s,'CLOSE_CYCLE');
  assert.equal(dateLabel(s),'October 2028');
  assert.equal(entryDate(s.history[0]),'October 2027');
  assert.equal(entryDate(s.inbox[0]),'October 2028');
  s = doStory(s,'prepare','rent');
  assert.equal(dateLabel(s),'December 2028');
  const {schoolId,poiId} = remainingFiles(s)[0];
  s.phase = 'interviews';
  s.applications = [{schoolId,poiId,chance:1}];
  s = act(s,'DECISIONS');
  assert.equal(dateLabel(s),'March 2029');
  assert.equal(entryDate(s.inbox[0]),'March 2029');
  s = doStory(s,'read-rest');
  assert.match(decisionDialog(s,{decision:schoolId}),/Fall 2029/);
  assert.match(offerDialog(s,{offer:{school:schoolId,advisor:poiId}}),/Fall 2029/);
  const student = act(s,'ENROLL',poiId);
  assert.equal(dateLabel(student),'September 2029');
  assert.equal(entryDate(student.chatMessages[0]),'September 2029');
  assert.equal(calendarOf(0,student).year,2029);
  assert.equal(daysIn(29,student),29);
  assert.equal(firstWeekday(0,student),firstWeekday(12));
  assert.deepEqual(holidays(2,student),holidays(14));
  try {
    setAppLanguage('zh');
    assert.match(decisionDialog(s,{decision:schoolId}),/2029年秋/);
    assert.match(entryDate(student.history[0]),/2027年10月/);
  } finally { setAppLanguage('en'); }
});

test('skipping the room resolves the strategy without inventing performance or awards',()=>{
  const s = enrolled();
  s.stage = 'milestone'; s.milestoneKind = 'prelim'; s.month=23;
  s.coursework = 72;
  const quick = doStory(s,'exam','honest');
  const room = act(s,'MILESTONE','honest');
  assert.equal(room.minigame,'viva');
  const neutral = storyDispatch(room,{type:'VIVA',tally:null});
  assert.deepEqual(quick.milestones,neutral.milestones);
  assert.deepEqual(quick.achievements,neutral.achievements);
  assert.equal(quick.rng,neutral.rng);
  assert.equal(doStory(s,'exam','master').ending.id,'master');
});

test('a short conference has real travel costs, days, a talk and a trip home, and never skips the border',()=>{
  const s = act(doStory(enrolled(),'friday',1),'START_PROJECT');
  const p = s.projects.find(p=>p.id === s.activeProjectId);
  p.venueId = venuesForTopic(p.topic).find(v=>v.tier===1).id;
  p.status = 'Accepted';
  startTrip(s,p);
  const before = structuredClone(s);
  for (const route of ['learn','meet']) {
    const result = doStory(s,'conference',route);
    assert.ok(validRun(result));
    assert.equal(result.trip,null);
    assert.notEqual(result.lastTrip.grade,'none');
    assert.match(result.history.at(-1).text,/Q&A/);
    assert.equal(result.lastTrip.venue,s.trip.venueName);
  }
  assert.deepEqual(before,s);
  s.trip.phase='visa';
  assert.throws(()=>doStory(s,'conference','meet'));
});

test('old same-week requests regain distinct links to their LabChat messages',()=>{
  const s = enrolled();
  s.requests = ['done','open'].map(status => ({id:'req-1-3',status,templateId:'email'}));
  s.chatMessages.push(...['old','new'].map(body=>({body,id:body,channel:'advisor',request:'req-1-3',month:0})));
  const store = {getItem:()=>JSON.stringify({version:s.version,run:s,meta:emptyMeta()})};
  const restored = loadSave(store).run;
  const [closed,pending] = restored.requests;
  assert.notEqual(closed.id,pending.id);
  assert.equal(restored.chatMessages.at(-1).request,pending.id);
  assert.equal(restored.chatMessages.at(-2).request,closed.id);
  assert.equal(act(restored,'REQUEST_DO',pending.id).requests[1].status,'done');
});

test('the chosen job track leads to real applications, with a choice to wait and a letter gate for faculty',()=>{
  const s = enrolled();
  s.month = 48;
  s.jobs.track = 'tenure_track';
  const initial = structuredClone(s);
  const packet = careerBeat(s);
  assert.equal(packet.id,'references');
  assert.equal(packet.writers[0].kind,'advisor');
  assert.deepEqual(initial,s);
  const asked = doStory(s,'job-search','ask');
  assert.equal(asked.letters.asked.length,packet.writers.length);
  assert.ok(asked.letters.asked.some(l=>l.advisorId===s.advisor.id));
  assert.equal(careerBeat(doStory(s,'job-search','later')),null);
  s.jobs.track = 'product_eng';
  const search = careerBeat(s);
  assert.equal(search.id,'postings');
  assert.ok(search.listings.every(e=>e.track===s.jobs.track && !e.sponsorBlocked && !e.gate.blocked));
  const focused = doStory(s,'job-search','tailored');
  assert.equal(focused.jobs.apps.length,1);
  assert.equal(focused.jobs.apps[0].employerId,search.listings[0].id);
  assert.equal(careerBeat(focused),null);
  const spread = doStory(s,'job-search','standard');
  assert.equal(spread.jobs.apps.length,search.listings.length);
  assert.equal(spread.player.stats.energy,s.player.stats.energy-4*search.listings.length);
});
