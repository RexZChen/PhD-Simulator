import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick } from './reader-helpers.js';
import { setPlan } from '../src/engine/agenda.js';
import { progressCampus } from '../src/engine/campus.js';
import { plans,planToken,lockedAt } from '../src/data/agenda.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { agenda,selectDay } from '../src/ui/agenda.js';
import { activeSlot } from '../src/ui/calendar-views.js';

const book=(s,week,day,slot,id)=>setPlan(s,{turn:planToken(s),week,day,slot,id});
const live=pick(book(book(readUntil(1,'lab1'),0,1,0,'shift'),0,1,2,'study'),'check',{cinema:true});
const at=(day,minute)=>progressCampus(live,{day,minute});
const panel=(s,view,month=0,day=1,slot)=>agenda(s,{calendar:{view,month,day,slot}});
const readOnly=html=>assert.doesNotMatch(html,/data-action="journey-(?:schedule|move|revise|repeat|fill)"|j-picker/);

test('the clock closes a shift to edits before its receipt is available',()=>{
  const start=at(1,600),working=at(1,633);
  const [shift]=plans(working);
  assert.equal(lockedAt(working,0,1,0),'past');
  assert.equal(activeSlot(at(1,599),shift),false);
  assert.ok(activeSlot(start,shift));
  assert.ok(activeSlot(at(1,719),shift));
  assert.equal(activeSlot(at(1,720),shift),false);
  for(const view of ['day','week','month']) {
    const html=panel(working,view);
    assert.match(html,/10:33/);
    assert.match(html,/cm-live/);
    assert.match(html,/In progress · Campus shift/);
    assert.match(html,/value="33" max="120"/);
    assert.match(html,/Result at 12:00/);
    assert.doesNotMatch(html,/Locked by the organizer|Return to the story|Conflict|\$44/);
    readOnly(html);
  }
  for(const ui of [{},{calendarList:true}]) {
    const html=agenda(working,ui);
    assert.match(html,/In progress/);
    assert.doesNotMatch(html,/j-conflict/);
  }
  assert.match(panel(working,'day',0,1,1),/Add to calendar · 14:00/);
});

test('settled tasks remain selectable by date, with the original receipt in both languages',()=>{
  const noon=at(1,720);
  const next=at(2,480);
  const before=structuredClone(next);
  assert.equal(selectDay(noon,0,1,0).slot,0);
  assert.equal(selectDay(noon,0,1).slot,2);
  assert.equal(selectDay(next,0,1).day,1);
  assert.equal(selectDay(next,0,1).slot,2);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      for(const view of ['day','week','month']) {
        for(const s of [noon,next]) {
          const receipt=panel(s,view,0,1,0);
          assert.match(receipt,/data-result="done"/);
          assert.match(receipt,/\$44/);
          assert.match(receipt,lang==='en'?/Done · Campus shift/:/已完成 · 校内打工/);
          readOnly(receipt);
        }
        const study=panel(next,view,0,1,2);
        assert.match(study,lang==='en'?/Done · Study/:/已完成 · 复习功课/);
        readOnly(study);
      }
    }
  } finally {setAppLanguage('en');}
  assert.deepEqual(next,before);
});

test('past dates never acquire retroactive classes, standing meetings or editable gaps',()=>{
  const october=pick(live,'go',{cinema:true});
  assert.equal(october.month,1);
  assert.deepEqual(selectDay(october,0,6),{month:0,day:6,slot:-1});
  for(const view of ['day','week','month']) {
    const empty=panel(october,view,0,6);
    assert.match(empty,/No personal plans saved/);
    assert.doesNotMatch(empty,/cm-class|cm-fixed|j-organizer|data-course=|j-venues|Add plan/);
    readOnly(empty);
    const earlier=panel(october,view,0,1,0);
    assert.match(earlier,/\$44/);
    readOnly(earlier);
  }
  const moving=agenda(october,{calendar:{month:0,day:1,slot:0,view:'day',moving:plans(october)[1]}});
  assert.doesNotMatch(moving,/journey-move-here/);
});

test('a canceled appointment shows what happened instead of a completed task checkmark',()=>{
  const fall=readUntil(1,'friday1');
  const meeting=readUntil(book(fall,20,7,2,'break'),'meeting');
  const accepted=pick(meeting,'go',{cinema:true});
  const meetingNow=progressCampus(accepted,{day:7,minute:1160});
  const interrupted=panel(meetingNow,'day',5,7,2);
  assert.match(interrupted,/PI meeting instead · Time off/);
  assert.doesNotMatch(interrupted,/Return to the story|Locked by the organizer/);
  readOnly(interrupted);
  const after=progressCampus(accepted,{day:7,minute:1260});
  for(const view of ['day','week','month']) {
    const html=panel(after,view,5,7,2);
    assert.match(html,/cm-changed/);
    assert.match(html,/data-result="lost"/);
    assert.match(html,/Five minutes/);
    assert.doesNotMatch(html,/cm-done|Return to the story/);
    readOnly(html);
  }
});

test('only the current fixed reservation is visible and a fallback does not promise earned cash',()=>{
  assert.match(panel(at(6,620),'day',0,6),/Lab meeting/);
  assert.doesNotMatch(panel(at(6,720),'day',0,6),/Lab meeting/);
  const tired=structuredClone(live);
  tired.player.stats.energy=0;
  const resting=progressCampus(tired,{day:1,minute:630});
  assert.match(panel(resting,'day'),/Resting instead · Campus shift/);
  assert.doesNotMatch(panel(resting,'day'),/\$44/);
  const quick=agenda(resting,{});
  assert.ok(quick.indexOf('Resting instead')<quick.indexOf('j-quick-head'));
  assert.equal((quick.match(/Resting instead/g)||[]).length,1);
});
