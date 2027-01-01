import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene } from './reader-helpers.js';
import { services } from '../src/data/phone.js';
import { phoneStories, storyAt } from '../src/data/phone-stories.js';
import { plans, planAt, lockedAt } from '../src/data/agenda.js';
import { efforts } from '../src/data/portals.js';
import { appIdeas, appSlots, appListings, applyAppTask, sendApplication, handlesScene, activitySource } from '../src/engine/app-work.js';
import { outreach } from '../src/data/outreach.js';
import { exposure } from '../src/data/degree.js';
import { suggestions, quickAction } from '../src/engine/quick-actions.js';
import { applyJob, listingsFor } from '../src/engine/jobsearch.js';
import { setPlan } from '../src/engine/agenda.js';
import { validRun } from '../src/engine/save.js';
import { notifications, phonePage, respond } from '../src/ui/phone.js';
import { rewind, forks } from '../src/ui/rewind.js';

let target;
const student=()=>structuredClone(target??=readUntil(1,'target'));
const tap=(s,service,id)=>respond(s,{service,id,turn:scene(s).token},false);
const posting=s=>appListings(s).find(e=>!e.gate.blocked && !e.sponsorBlocked);
const reopen=s=>assert.ok(validRun(JSON.parse(JSON.stringify(s))));

test('app suggestions spend the same monthly action as the stat popover in either direction',()=>{
  const s=student(), before=structuredClone(s);
  for(const service of services) {
    const choices=appIdeas(s,service);
    assert.ok(choices.length && choices.length<=2,service);
    const {idea,stat,turn}=choices[0];
    const task={kind:'now',service,id:idea.id,turn};
    assert.throws(()=>applyAppTask(s,{...task,turn:'stale'}));
    assert.throws(()=>applyAppTask(s,{...task,service:service==='slack'?'outlook':'slack'}));
    const next=applyAppTask(s,task);
    const fromPopover=quickAction(s,{turn,stat,id:idea.id});
    assert.deepEqual(next,fromPopover);
    assert.equal(suggestions(next,'energy').reason,'used');
    assert.throws(()=>applyAppTask(next,task));
    for(const k of services) assert.deepEqual(appIdeas(fromPopover,k),[]);
    assert.equal(scene(next).token,turn);
    reopen(next);
  }
  assert.deepEqual(s,before);
});

test('app reservations use agenda slots, preserve contacts and never overwrite a stale quote',()=>{
  const s=student();
  const seminar=appSlots(s,'scholar').find(a=>a.id==='seminar');
  const stale=appSlots(s,'slack').find(a=>a.id==='coffee');
  assert.equal(stale.week,seminar.week);
  assert.ok(!lockedAt(s,seminar.week,seminar.day,seminar.slot));
  const book={...seminar,service:'scholar',kind:'book'};
  assert.throws(()=>applyAppTask(s,{...book,day:book.day+1}));
  const booked=applyAppTask(s,book);
  assert.deepEqual(booked,setPlan(s,seminar));
  assert.deepEqual(booked.player,s.player);
  assert.equal(planAt(booked,seminar.week).id,'seminar');
  assert.ok(!appSlots(booked,'scholar').some(a=>a.id==='seminar'));
  assert.throws(()=>applyAppTask(booked,book));
  assert.throws(()=>applyAppTask(booked,{...stale,kind:'book',service:'slack'}));

  const coffee=appSlots(booked,'slack').find(a=>a.id==='coffee' && a.ref===stale.ref);
  assert.ok(coffee.week>seminar.week);
  const next=applyAppTask(booked,{...coffee,kind:'book',service:'slack'});
  assert.equal(planAt(next,coffee.week).ref,coffee.ref);
  assert.equal(plans(next).length,plans(s).length+2);
  assert.deepEqual(planAt(next,seminar.week),planAt(booked,seminar.week));
  assert.ok(!appSlots(next,'slack').some(a=>a.id==='coffee' && a.ref===coffee.ref));
  reopen(next);
  const later=readUntil(next,state=>!!planAt(state,seminar.week)?.result);
  assert.equal(planAt(later,seminar.week).result,'done');
});

test('outreach in the app uses the same visibility receipt and monthly allowance',()=>{
  const s=student();
  s.player.stats.academicCapital=100;
  s.player.stats.energy=100;
  s.citations={};
  const seen=new Set();
  for(const a of outreach) assert.equal(activitySource(a.id),a.service);
  for(const service of services) for(const {turn,idea} of appIdeas(s,service)) {
    if(!idea.reach) continue;
    seen.add(idea.id);
    const app=applyAppTask(s,{turn,service,id:idea.id,kind:'now'});
    assert.equal(exposure(app),exposure(s)+idea.reach);
    assert.equal(suggestions(app,'visibility').reason,'used');
    assert.deepEqual(app,quickAction(s,{turn,stat:'visibility',id:idea.id}));
    reopen(app);
  }
  assert.ok(seen.size>0);
});

test('the mobile job board reads without writing, applies with desktop costs and rejects replays',()=>{
  const s=student(), before=structuredClone(s), turn=scene(s).token;
  assert.ok(handlesScene(s,'linkedin',scene(s)));
  assert.ok(!handlesScene(s,'scholar',scene(s)));
  assert.deepEqual(appListings(s),listingsFor(structuredClone(s),'linkedout'));
  const {id}=posting(s);
  const task={service:'linkedin',kind:'apply',turn,id};
  const next=applyAppTask(s,task);
  const desktop=structuredClone(s);
  applyJob(desktop,id,'standard');
  assert.deepEqual(next.jobs,desktop.jobs);
  assert.equal(next.rng,desktop.rng);
  assert.equal(next.player.stats.energy,s.player.stats.energy-efforts.standard.energy);
  assert.equal(next.player.hidden.stress,s.player.hidden.stress+1);
  assert.deepEqual(next.journey.phone.applications,[{employer:id,page:s.journey.pages.length,month:s.month,note:s.history.length}]);
  assert.ok(!appListings(next).some(e=>e.id===id));
  assert.equal(scene(next).token,turn);
  assert.deepEqual(next.journey.pages,s.journey.pages);
  reopen(next);
  const receipt=structuredClone(next);
  assert.throws(()=>sendApplication(next,{turn,id}));
  assert.deepEqual(next,receipt);
  assert.throws(()=>sendApplication(s,{turn:'stale',id}));
  assert.throws(()=>applyAppTask(s,{...task,service:'outlook'}));
  const tired=structuredClone(s);
  tired.player.stats.energy=efforts.standard.energy-1;
  assert.throws(()=>sendApplication(tired,{turn:scene(tired).token,id}));
  assert.deepEqual(tired.jobs,s.jobs);
  assert.deepEqual(s,before);
  receipt.journey.phone.applications[0].employer='invented';
  assert.equal(validRun(receipt),false);
});

test('payroll reminders wait for both replies, branch on the first answer and retire after the second',()=>{
  const service='outlook';
  const s=student(), arc=phoneStories.payroll;
  assert.equal(storyAt(s,service),undefined);
  const started=tap(s,service,'forms');
  const firstId='story-payroll-0-0';
  const mail=v=>phonePage(v,{phoneFocus:service},false);
  assert.equal(storyAt(started,service,started.month+arc.wait-1),undefined);
  assert.throws(()=>tap(started,service,firstId));
  const due=readUntil(started,v=>v.month>=started.month+arc.wait && mail(v).includes(firstId));
  const first=storyAt(due,service);
  assert.equal(first.key,'payroll');
  assert.equal(first.since,s.month);
  assert.deepEqual(first.body,arc.first.body);
  const inApp=phonePage(due,{phoneFocus:service},false);
  for(const choice of first.choices) assert.ok(inApp.includes('data-id="'+choice.id+'"'));
  assert.throws(()=>respond(due,{service,id:firstId,turn:scene(started).token}));
  assert.throws(()=>tap(due,'slack',firstId));
  for(const [index,answer] of first.choices.entries()) {
    const replied=tap(due,service,answer.id);
    assert.deepEqual(replied.journey.pages,due.journey.pages);
    assert.equal(replied.rng,due.rng);
    assert.deepEqual(replied.history.at(-1).i18n.pair,answer.note);
    assert.equal(storyAt(replied,service,replied.month+arc.wait-1),undefined);
    assert.ok(!mail(replied).includes(firstId));
    assert.ok(!notifications(replied,false).includes(firstId));
    for(const choice of first.choices) assert.throws(()=>tap(replied,service,choice.id));
    reopen(replied);

    const later=readUntil(replied,v=>v.month>=replied.month+arc.wait && mail(v).includes('story-payroll-1-'));
    const follow=storyAt(later,service);
    assert.deepEqual(follow.previous,answer.label);
    assert.deepEqual(follow.body,arc.after[index].body);
    assert.ok(phonePage(later,{phoneFocus:service},false).includes(answer.label[0]));
    assert.throws(()=>tap(later,service,answer.id));
    for(const choice of follow.choices) {
      const completed=tap(later,service,choice.id);
      assert.equal(completed.journey.phone.followups.length,2);
      assert.deepEqual(completed.history.at(-1).i18n.pair,choice.note);
      assert.equal(storyAt(completed,service,completed.month+arc.wait),undefined);
      assert.throws(()=>tap(completed,service,choice.id));
      reopen(completed);
      const invalid=structuredClone(completed);
      invalid.journey.phone.followups[0].pick=1-index;
      assert.equal(validRun(invalid),false);
    }
  }
});

test('rewind replays the native hiring draw and app replies in receipt order before the linked story choice',()=>{
  const s=student(), at=s.journey.pages.length;
  const job=posting(s);
  const applied=sendApplication(s,{id:job.id,turn:scene(s).token});
  const reply=storyAt(applied,'slack').choices[0];
  const before=tap(applied,'slack',reply.id);
  const end=readUntil(before,v=>v.phase==='ending');
  assert.ok(forks(end).includes(at));
  const replay=rewind(end,0,at);
  let result=replay.next();
  while(!result.done) result=replay.next();
  const back=result.value;
  reopen(back);
  assert.equal(scene(back).token,scene(before).token);
  assert.equal(back.rng,before.rng);
  assert.deepEqual(back.jobs.apps,before.jobs.apps);
  assert.deepEqual(back.player.stats,before.player.stats);
  assert.deepEqual(back.journey.phone.applications,before.journey.phone.applications);
  assert.deepEqual(back.journey.phone.followups,before.journey.phone.followups);
  assert.ok(!appListings(back).some(e=>e.id===job.id));
  assert.throws(()=>tap(back,'slack',reply.id));
});

test('a sealed notification hides app tasks and callbacks until the player opens it',()=>{
  const s=readUntil(1,'paper');
  for(const service of services) {
    assert.deepEqual(appIdeas(s,service),[]);
    assert.deepEqual(appSlots(s,service),[]);
    const view=phonePage(s,{phoneFocus:service},false);
    assert.doesNotMatch(view,/journey-app-task|pa-callback/);
    if(service==='openreview') assert.match(view,/journey-app-choose[^>]*data-id="open"/);
    else assert.doesNotMatch(view,/journey-app-choose/);
  }
  assert.deepEqual(appListings(s),[]);
});
test('LabChat and Scholar retain both replies after the conversation ends',()=>{
  const s=student();
  for(const [service,key,tab] of [['slack','outtakes','today'],['scholar','home','alerts']]) {
    const story=phoneStories[key],copy=structuredClone(s);
    const phone=copy.journey.phone;
    const steps=[story.first.options[0],story.after[0].options[1]];
    phone.followups=steps.map((choice,pick)=>{
      const note=copy.history.push({month:copy.month-3+pick,phase:'playing',text:choice.note[0],i18n:{pair:choice.note}})-1;
      return {service,key,pick,note,page:1,month:copy.month-3+pick};
    });
    const html=phonePage(copy,{phoneFocus:service,phoneTab:tab},false);
    for(const choice of steps) assert.ok(html.includes(choice.label[0]),service+' '+choice.label[0]);
  }
});
