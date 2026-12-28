import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { redraw } from '../src/engine/redraw.js';
import { bylineScene,fieldwork,followUp,starIntroduction } from '../src/engine/hallway.js';
import { loadSave,SAVE_KEY,validRun } from '../src/engine/save.js';
import { accrueCitations } from '../src/engine/scholar.js';
import { NETWORK_MAX } from '../src/data/network.js';
import { venueById } from '../src/data/venues.js';
import { distinctions } from '../src/data/distinctions.js';
import { fieldView,souvenirs } from '../src/ui/field-scenes.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const ticket=readUntil(1,'trip');
const inside=pick(ticket,'enter');
const coffee=pick(inside,'photo');
const lectern=pick(coffee,'dataset');
const floor=pick(lectern,'limits');
const home=pick(floor,scene(floor).info.best);
const proofs=readUntil(home,'byline');
const last=s=>s.journey.pages.at(-1);
const has=(s,id)=>distinctions(s).some(d=>d.id===id);
const contact=(s,id)=>s.contacts.find(c=>c.id===id);

function restore(s) {
  const raw=JSON.stringify({run:s});
  const {run,error}=loadSave({getItem:key=>key===SAVE_KEY?raw:null});
  assert.equal(error,null);
  assert.ok(validRun(run));
  assert.equal(run.rng,s.rng);
  assert.equal(scene(run).token,scene(s).token);
  return run;
}

function back(ending) {
  const flow=rewind(ending);
  let step;
  do step=flow.next(); while(!step.done);
  assert.ok(validRun(step.value));
  assert.equal(step.value.rng,ending.journey.pages[forkIndex(ending)].rng);
  return step.value;
}

test('Taipei, year two: the photo, poster map, talk and first audience question survive a reload',()=>{
  const itinerary=[ticket,inside,coffee,lectern,floor];
  assert.deepEqual(itinerary.map(s=>scene(restore(s)).kind),['trip','sighting','mixer','podium','floor']);
  const {cityId,projectId,yours,venueId}=ticket.trip;
  assert.equal(cityId,'taipei');
  assert.equal(last(inside).ref,projectId);
  assert.equal(last(inside).result,venueId);
  assert.equal(last(inside).value,yours);
  const name=scene(inside).info.name;
  assert.equal(last(coffee).ref,name);
  assert.equal(last(coffee).result,cityId);
  assert.deepEqual(coffee.contacts,inside.contacts);
  assert.ok(has(coffee,'photo') && !has(coffee,'personal'));
  assert.ok(souvenirs(coffee).includes(name));
  const asked=pick(inside,'ask');
  assert.ok([0,1].includes(last(asked).value));
  assert.deepEqual(asked.contacts,inside.contacts);
  assert.equal(has(asked,'oneLine'),last(asked).value===1);
  const neighbor=pick(inside,'poster');
  assert.equal(neighbor.trip.connections,inside.trip.connections+2);
  assert.ok(!has(neighbor,'photo') && !has(neighbor,'personal'));
  const friend=contact(lectern,last(lectern).ref);
  assert.equal(friend.kind,'postdoc');
  assert.equal(friend.where,'poster');
  assert.equal(friend.met,ticket.month);
  assert.equal(friend.venue,ticket.trip.venueName);
  assert.equal(last(floor).value,floor.trip.talk.poise);
  assert.equal(last(floor).result,floor.trip.talk.grade);
  assert.equal(last(home).ref,floor.trip.qa[0]);
  assert.equal(last(home).result,'landed');
  const missed=pick(restore(floor),scene(floor).options.find(o=>o.id!==last(home).choice).id);
  assert.equal(last(missed).result,'missed');
  assert.equal(last(missed).value+1,last(home).value,'one answer changes, the remaining Q&A is unchanged');
  assert.equal(home.trip,null);
  assert.equal(home.journey.trips.length,1);
  const visit=home.journey.trips[0];
  assert.equal(visit.conn,missed.journey.trips[0].conn+1);
  assert.equal(visit.conn,home.conferenceConnections);
  assert.equal(visit.paid,yours);
  assert.equal(visit.grade,last(floor).result);
  assert.ok(visit.cites>missed.journey.trips[0].cites);
  assert.equal(home.citations[projectId],(ticket.citations[projectId]||0)+visit.cites);
});

test('a line of code becomes a real middle-author credit two months later, with citations to the original paper',()=>{
  const who=last(lectern).ref;
  assert.equal(proofs.month,ticket.month+2);
  assert.equal(scene(proofs).info.person.id,who);
  assert.equal(scene(proofs).info.city,ticket.trip.cityId);
  const no=pick(restore(proofs),'thanks');
  const yes=pick(restore(proofs),'yes');
  assert.equal(last(no).result,'acknowledged');
  assert.equal(last(yes).result,'published');
  assert.equal(last(yes).ref,who);
  assert.ok(has(yes,'etAl') && !has(no,'etAl'));
  assert.equal(contact(yes,who).done,contact(no,who).done+1);
  assert.equal(yes.counts.collabPapers,(no.counts.collabPapers||0)+1);
  assert.equal(yes.counts.accepted,proofs.counts.accepted);
  assert.deepEqual(yes.projects,proofs.projects);
  assert.deepEqual(yes.citations,no.citations);
  assert.equal(bylineScene(yes),undefined);
  assert.equal(bylineScene(no),undefined);
  const projectId=ticket.trip.projectId;
  const promise={projectId,n:3,from:'collaboration',due:proofs.month+3};
  assert.deepEqual(yes.pendingCites,[...(no.pendingCites||[]),promise]);
  // Control for normal monthly citations with the same RNG and manuscript
  // history. Only one of these copies has the promise from the conference.
  for(const month of [promise.due-1,promise.due]) {
    const paid=restore(yes),control=restore(yes);
    control.pendingCites.pop();
    paid.month=control.month=month;
    accrueCitations(paid);
    accrueCitations(control);
    assert.equal(paid.citations[projectId]-control.citations[projectId],month===promise.due?3:0);
    assert.equal(paid.pendingCites.length-control.pendingCites.length,Number(month<promise.due));
  }
  const later=readUntil(yes,s=>s.month>=promise.due);
  assert.ok(later.citations[projectId]>=yes.citations[projectId]+3);
  assert.ok(!later.pendingCites.some(c=>c.projectId===projectId && c.from==='collaboration'));
});

test('a byline is tied to the one postdoc who actually took the map home',()=>{
  for(const month of [1,2,10,11]) {
    const s={...proofs,month:ticket.month+month};
    assert.equal(!!bylineScene(s),month>=2 && month<=10);
  }
  const faded=structuredClone(proofs);
  contact(faded,last(lectern).ref).status='faded';
  assert.equal(bylineScene(faded),undefined);
  for(const change of [{choice:'question'},{choice:'tour'},{choice:'skip'},{ref:undefined}]) {
    const draft=structuredClone(proofs);
    Object.assign(draft.journey.pages.find(p=>p.kind==='mixer'),change);
    assert.equal(bylineScene(draft),undefined);
  }
  for(const s of [ticket,inside,coffee,lectern,floor,proofs]) {
    try {
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const view=fieldView(s,scene(s));
        assert.ok(view.title && view.body);
        for(const o of scene(s).options) assert.ok(view.labels[o.id]);
        assert.doesNotMatch(JSON.stringify(view),/undefined|\bNaN\b/);
      }
    } finally {setAppLanguage('en');}
  }
});

// Keep the real first trip and its encounter. Seed 1 already passes both
// independent draws, so changing only the academic record isolates each gate.
const presenting=s=>s.projects.find(p=>p.id===s.trip.projectId);
const report=s=>presenting(s).submissionHistory.at(-1);
function justQualified() {
  const s=structuredClone(inside);
  // Legacy runs without an original lab use the current professor.
  delete s.story.joined;
  s.program.prestige=90;
  s.advisor.prestige=85;
  s.advisor.connections=85;
  const p=presenting(s);
  s.trip.venueId=p.venueId='stock';
  s.trip.venueName=venueById.stock.name;
  Object.assign(report(s),{venueId:'stock',venue:venueById.stock.name,reviewers:[6,7,8].map(score=>({score}))});
  const second={...structuredClone(p),kind:'side',id:'second'};
  const third={...structuredClone(presenting(inside)),kind:'side',id:'third'};
  s.projects.push(second,third);
  s.counts.accepted=3;
  return s;
}

test('the rare introduction requires the right presentation, original group and every academic threshold',()=>{
  const s=justQualified(),copy=structuredClone(s);
  assert.equal(scene(s).kind,'sighting');
  assert.equal(starIntroduction(s),true);
  assert.equal(starIntroduction(restore(s)),true);
  assert.deepEqual(s,copy);
  const cap=Array.from({length:NETWORK_MAX},(_,i)=>({id:'c'+i,name:'Visitor '+i,status:'active'}));
  const misses={
    school:x=>x.program.prestige--,
    prestige:x=>x.advisor.prestige--,
    connections:x=>x.advisor.connections--,
    missing:x=>x.trip.projectId='missing',
    workshop:x=>{x.projects.at(-1).venueId='stock';presenting(x).venueId='workshop';},
    unresolved:x=>{x.projects.at(-1).venueId='stock';presenting(x).status='Submitted';},
    average:x=>{presenting(x).reviewers=[{score:10}];report(x).reviewers[0].score--;},
    unrated:x=>{delete report(x).reviewers;delete presenting(x).reviewers;},
    papers:x=>{x.projects.pop();x.counts.accepted--;},
    onlyOneTop:x=>x.projects.at(-2).venueId='aaaight',
    beforePhD:x=>x.projects.at(-2).prior=true,
    dissertation:x=>x.projects.at(-2).kind='thesis',
    joinedElsewhere:x=>{x.story.joined={schoolId:x.program.id,advisorId:'elsewhere'};
      x.advisors.push({...x.advisor,id:'elsewhere',prestige:47});},
  };
  for(const [reason,change] of Object.entries(misses)) {
    const alt=structuredClone(s);
    change(alt);
    assert.equal(starIntroduction(alt),false,reason);
  }
  const old=structuredClone(s);
  old.contacts=structuredClone(cap);
  const extra=pick(old,'ask');
  assert.equal(last(extra).value,2);
  assert.equal(extra.contacts.length,NETWORK_MAX+1);
  assert.deepEqual(extra.contacts.slice(0,NETWORK_MAX),cap);
  old.contacts.at(-1).status='faded';
  presenting(old).reviewers=report(old).reviewers;
  delete report(old).reviewers;
  assert.equal(starIntroduction(old),true,'old review format and one available slot');
  // Even a qualifying file does not guarantee the introduction roll.
  const unlucky=structuredClone(s);
  for(unlucky.seed=2;unlucky.seed<1000;unlucky.seed++) {
    if(scene(unlucky).kind==='sighting' && !starIntroduction(unlucky)) break;
  }
  assert.ok(unlucky.seed<1000);
  assert.notEqual(last(pick(unlucky,'ask')).value,2);
});

test('only a real exchange can bring the same professor back for the missing point in Figure 3',()=>{
  const qualified=justQualified();
  const photo=pick(qualified,'photo');
  assert.deepEqual(photo.contacts,qualified.contacts);
  assert.ok(!has(photo,'personal'));
  const exchanged=pick(qualified,'ask');
  assert.ok(has(exchanged,'personal') && !has(exchanged,'oneLine'));
  const p=last(exchanged);
  assert.equal(p.value,2);
  const prof=exchanged.contacts.find(c=>c.name===p.ref);
  assert.equal(prof.kind,'prof');
  assert.equal(prof.met,p.month);
  assert.equal(prof.talks,1);
  assert.equal(prof.clout,98);
  const response=readUntil(restore(exchanged),'figure',{mixer:'dataset',podium:'limits'});
  assert.ok(response.month>prof.met);
  assert.equal(scene(response).key,prof.id);
  assert.equal(scene(response).info.city,p.key);
  const prior=contact(response,prof.id);
  const tired=structuredClone(response);
  tired.player.stats.energy=8;
  assert.deepEqual(followUp(tired).options.map(o=>o.id),['pdf','later']);
  const faded=structuredClone(response);
  contact(faded,prof.id).status='faded';
  assert.notEqual(followUp(faded)?.kind,'figure');
  const plot=pick(restore(response),'plot'),pdf=pick(response,'pdf'),later=pick(response,'later');
  for(const x of [plot,pdf,later]) {
    assert.equal(last(x).ref,prof.id);
    assert.ok(validRun(x));
    assert.notEqual(followUp(x)?.kind,'figure');
  }
  assert.equal(contact(plot,prof.id).done,prior.done+1);
  assert.equal(contact(pdf,prof.id).done,prior.done);
  assert.equal(contact(later,prof.id).talks,prior.talks);
  assert.ok(contact(plot,prof.id).regard>contact(pdf,prof.id).regard);
  assert.ok(contact(later,prof.id).regard<prior.regard);
  assert.equal(pdf.player.stats.energy-plot.player.stats.energy,9);
});

test('automatic itineraries repeat at the same venue, with a choice for a new venue or a hands-on visit',()=>{
  for(const route of ['learn','meet']) {
    const finished=pick(restore(ticket),route);
    assert.equal(finished.trip,null);
    assert.equal(finished.journey.conference,route);
    assert.equal(last(finished).result,ticket.trip.venueId);
    assert.equal(finished.journey.trips.length,1);
    assert.equal(finished.journey.pages.length,ticket.journey.pages.length+1);
    const again=readUntil(finished,s=>s.journey.trips?.length>=2);
    assert.equal(again.journey.trips[1].venue,ticket.trip.venueName);
    assert.equal(again.journey.pages.filter(p=>p.kind==='trip').length,1);
    assert.ok(!again.journey.pages.some(p=>['sighting','mixer','floor','podium'].includes(p.kind)));
    const visit=structuredClone(finished);
    visit.trip=structuredClone(ticket.trip);
    visit.month=again.journey.trips[1].month;
    visit.stage='trip';
    assert.equal(fieldwork(visit).action.value,route);
    last(visit).handsOn=true;
    assert.equal(fieldwork(visit).kind,'trip');
    delete last(visit).handsOn;
    visit.trip.venueName=venueById.stock.name;
    visit.trip.venueId='stock';
    assert.equal(fieldwork(visit).kind,'trip');
  }
});

test('a later fork reconstructs the visit, collaborator and publication without duplicating them',()=>{
  const ending=restore(readUntil(pick(proofs,'yes'),'end'));
  const at=forkIndex(ending);
  assert.ok(at>proofs.journey.pages.length);
  const fork=back(ending);
  assert.deepEqual(fork.journey.trips[0],home.journey.trips[0]);
  const earned=fork.journey.pages.filter(p=>p.kind==='byline');
  assert.equal(earned.length,1);
  assert.equal(earned[0].ref,last(lectern).ref);
  assert.equal(contact(fork,earned[0].ref).name,scene(proofs).info.person.name);
  assert.ok(has(fork,'photo') && has(fork,'etAl'));
});

test('a real custom applicant can earn the New Orleans introduction and recover it from an earlier fork',()=>{
  let draft=start(10399);
  for(const seed of [10400,10401,10402]) draft=redraw(draft,scene(draft).token,null,seed);
  const form={
    name:'Alex',background:'masters',topic:'ml',strength:'research',origin:'us',means:'business',
    household:'alone',tradition:'solo',publications:'none',firstGen:'no',ambition:'academic',
  };
  const applicant=redraw(restore(draft),scene(draft).token,form,10403);
  // Follow the first choice on every page, except to walk into a conference
  // and ask the keynote speaker a question. No edits to the run or rolls.
  function until(s,kind) {
    for(let i=0;i<180;i++) {
      const m=scene(s);
      if(m.kind===kind) return s;
      assert.ok(m.options.length,'Reached '+m.kind+' before '+kind);
      s=pick(s,m.kind==='trip'?'enter':m.kind==='sighting'?'ask':m.options[0].id);
      assert.ok(validRun(s));
    }
    assert.fail('Did not reach '+kind);
  }
  const meeting=until(applicant,'sighting');
  assert.deepEqual([meeting.seed,meeting.month,meeting.trip.cityId,meeting.trip.venueId],
    [10403,51,'neworleans','neuripsy']);
  assert.equal(meeting.advisor.id,'stanfurd-0');
  assert.equal(meeting.counts.accepted,5);
  assert.equal(meeting.contacts.filter(c=>c.status==='active').length,NETWORK_MAX-1);
  assert.equal(scene(meeting).info.name,'Nolan Venn');
  assert.ok(starIntroduction(meeting) && !has(meeting,'personal'));
  const question=pick(restore(meeting),'ask');
  assert.equal(last(question).value,2);
  assert.ok(has(question,'personal'));
  const reply=until(question,'figure');
  assert.equal(reply.month,52);
  assert.equal(scene(reply).info.person.name,'Nolan Venn');
  assert.equal(scene(reply).key,'net-10-51');
  const sent=pick(restore(reply),'plot');
  assert.equal(contact(sent,last(sent).ref).done,1);
  const ending=until(sent,'end');
  const fork=back(restore(ending));
  assert.ok(fork.journey.pages.length<meeting.journey.pages.length);
  assert.ok(!has(fork,'personal'));
  const replay=until(fork,'end');
  assert.equal(replay.rng,ending.rng);
  assert.deepEqual(contact(replay,last(sent).ref),contact(ending,last(sent).ref));
  assert.equal(replay.journey.pages.filter(p=>p.kind==='sighting').length,1);
  assert.equal(replay.journey.pages.filter(p=>p.kind==='figure').length,1);
  assert.deepEqual(distinctions(replay),distinctions(ending));
});
