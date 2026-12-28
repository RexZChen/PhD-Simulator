import test from 'node:test';
import assert from 'node:assert/strict';
import { venues, venueById, acceptsThisMonth, nextDeadline, timelineFor } from '../src/data/venues.js';
import { calendarOf, daysIn, monthOf } from '../src/data/calendar.js';
import { createRun } from '../src/engine/state.js';
import { canSubmitNow } from '../src/engine/paper.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { deadlineDay } from '../src/data/observances.js';
import { venueMonth } from '../src/data/venue-calendar.js';
import { venueCalendar } from '../src/ui/venue-calendar.js';

const index = (year, month) => (year - 2028) * 12 + month - 9;
const ym = month => { const c = calendarOf(month); return [c.year, c.month]; };

test('KDD July and following February rounds feed one August meeting with distinct review lengths', () => {
  const v = venueById.kddish;
  for (let year = 2029; year <= 2033; year++) {
    const july = index(year, 7), february = index(year + 1, 2);
    assert.equal(nextDeadline(v, index(year, 6), monthOf), july);
    assert.equal(nextDeadline(v, index(year, 8), monthOf), february);
    assert.equal(acceptsThisMonth(v, july, monthOf), true);
    assert.equal(acceptsThisMonth(v, index(year, 8), monthOf), false);
    const first = timelineFor(v, july, monthOf), second = timelineFor(v, february, monthOf);
    assert.deepEqual(ym(first.rebuttal), [year, 10]);
    assert.deepEqual(ym(first.decision), [year, 11]);
    assert.deepEqual(ym(second.rebuttal), [year + 1, 4]);
    assert.deepEqual(ym(second.decision), [year + 1, 5]);
    assert.deepEqual(ym(first.conference), [year + 1, 8]);
    assert.equal(first.conference, second.conference);
  }
});

test('SODA author response leaves time before October decision and next-year conference', () => {
  const tl = timelineFor(venueById.sodastream, index(2029, 7), monthOf);
  assert.deepEqual(ym(tl.rebuttal), [2029, 9]);
  assert.deepEqual(ym(tl.decision), [2029, 10]);
  assert.deepEqual(ym(tl.conference), [2030, 1]);
  assert.ok(tl.rebuttal < tl.decision);
});

test('previous-year STOC and ICRA submissions keep conference-year chronology', () => {
  for (const [id, submitted, decision, conference] of [
    ['stock', 11, 2, 6], ['icramble', 9, 1, 6],
  ]) {
    const tl = timelineFor(venueById[id], index(2028, submitted), monthOf);
    assert.deepEqual(ym(tl.decision), [2029, decision]);
    assert.deepEqual(ym(tl.conference), [2029, conference]);
  }
});

test('every named archetype has an official reference; fictional workshop does not invent one', () => {
  for (const v of venues.filter(v => v.id !== 'workshop')) {
    assert.ok(v.reference?.cycle, v.id);
    assert.match(v.reference.source, /^https:\/\//, v.id);
    assert.ok(v.reference.submitted, v.id);
  }
  assert.equal(venueById.workshop.reference, null);
  assert.equal(venueById.sospicious.reference.response, '2025-07-01 / 2025-07-03');
  assert.equal(venueById.sospicious.rebuttal, null, 'same-month response is documented, not opened and immediately closed');
});

test('projected journal availability stays rolling without fabricating a conference', () => {
  for (let month = 0; month < 24; month++) {
    const v = venueById.tmlrgh;
    assert.equal(nextDeadline(v, month, monthOf), month);
    assert.equal(acceptsThisMonth(v, month, monthOf), true);
    assert.equal(timelineFor(v, month, monthOf).conference, null);
  }
});

const ids=rows=>rows.map(r=>r.id);
const draft=(id,changes={})=>({id,kind:'main',status:'Ready',topic:'nlp',...changes});

test('each funded month agrees with the submission engine, calendar and holiday scene in both cohorts',()=>{
  const s=createRun(3,{topic:'nlp'});
  for(const secondCycle of [false,true]) {
    s.flags.secondCycle=secondCycle;
    for(let i=0;i<72;i++) {
      s.month=i;
      const {month,year,deadlines,rolling}=venueMonth(s,i);
      const all=[...deadlines,...rolling];
      assert.deepEqual({month,year,index:i},calendarOf(i,s));
      assert.deepEqual(ids(all).sort(),venues.filter(v=>canSubmitNow(s,v)).map(v=>v.id).sort());
      assert.ok(rolling.every(r=>venueById[r.id].rolling && r.day===null));
      for(const row of deadlines) {
        const venue=venueById[row.id];
        assert.equal(row.day,deadlineDay(venue,month)??null);
        assert.ok(row.day===null || row.day>=1 && row.day<=daysIn(i,s));
        assert.equal(row.reply,timelineFor(venue,i,monthOf).decision);
      }
    }
  }
});

test('the two KDDish rounds use different days and review lengths across the September year boundary',()=>{
  const s=createRun(3,{topic:'ml'});
  const round=i=>venueMonth(s,i).deadlines.find(r=>r.id==='kddish');
  assert.deepEqual([round(5).day,round(5).reply],[9,8]);
  assert.deepEqual([round(10).day,round(10).reply],[31,14]);
  assert.match(venueCalendar(s,10,31).html,/2029-07-31/);
  s.flags.secondCycle=true;
  const summer=venueCalendar(s,10,31);
  assert.match(summer.html,/2030-07-31/);
  assert.match(summer.html,/Est. decision Nov 2030/);
  assert.match(venueCalendar(s,3,11).html,/Est. decision Mar 2030/);
  assert.match(venueCalendar(s,4,8).html,/2030-01-08/);
});

test('two deadlines can share a day. Active targets keep their manuscript numbers and come first',()=>{
  const s=createRun(17,{topic:'nlp'});
  s.projects=[
    draft('prior',{prior:true}),draft('dissertation',{kind:'thesis'}),
    draft('done',{status:'Accepted',targetMonth:8,targetVenueId:'neuripsy'}),
    draft('current',{topic:'robotics',kind:'side',targetVenueId:'corly',targetMonth:8}),
    draft('other',{targetVenue:'CoRLy',targetMonth:8}),
    draft('waiting',{targetVenueId:'emnlplease',targetMonth:8,status:'Submitted'}),
  ];
  s.activeProjectId='current';
  const before=structuredClone(s);
  const {deadlines}=venueMonth(s,8);
  assert.deepEqual(ids(deadlines),['corly','neuripsy','emnlplease']);
  assert.deepEqual(deadlines.map(r=>r.target),[['02','03'],[],[]]);
  assert.ok(venueMonth(s,20).deadlines.every(r=>!r.target.length));
  const grid=venueCalendar(s,8,28);
  assert.match(grid.labelFor(28),/CoRLy, EMNLPlease/);
  assert.match(grid.classFor(28),/j-venue-fit/);
  assert.equal(grid.classFor(27),'');
  assert.equal(grid.labelFor(27),'');
  assert.equal((grid.html.match(/j-venue-picked/g)||[]).length,2);
  assert.match(grid.html,/Target · Paper 02, 03/);
  assert.match(grid.html,/Dates are simulated/);
  try {
    setAppLanguage('zh');
    const page=venueCalendar(s,8,28);
    assert.match(page.labelFor(28),/模拟截稿 · CoRLy、EMNLPlease/);
    const detail=page.html.split('class="j-venue-day"')[1];
    assert.match(detail,/CoRLy.*目标 · 稿件 02、03.*预计回信 2029年9月/);
    assert.match(detail,/EMNLPlease.*预计回信 2029年8月/);
    assert.match(page.html,/整个截稿月都能投稿/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
});

test('all fields stay visible. Rolling targets and rounds with no day never get invented flags',()=>{
  const s=createRun(32,{topic:'theory'});
  s.projects=[draft('one',{topic:'theory',targetVenueId:'workshop',targetMonth:11})];
  assert.equal(venueCalendar(s,0,12).classFor(12),' j-venue-flag');
  assert.match(venueCalendar(s,0,12).labelFor(12),/CHIll/);
  const monthOnly={...venueById.kddish,id:'unannounced'};
  assert.equal(venueMonth(s,5,[monthOnly]).deadlines[0].day,null);
  const quiet=venueCalendar(s,11,28);
  assert.ok(!venueMonth(s,11).deadlines.length);
  assert.equal(venueMonth(s,11).rolling[0].id,'workshop');
  assert.match(quiet.html,/Rolling only/);
  assert.match(quiet.html,/Workshop on Almost Working.*Target · Paper 01/);
  assert.doesNotMatch(quiet.html,/<time|<table|j-venue-day/);
  Object.assign(s.flags,{extensionFor:'kddish',extensionMonth:11});
  const extra=venueCalendar(s,11,28);
  assert.match(extra.html,/Extended/);
  assert.match(extra.html,/KDDish/);
  assert.doesNotMatch(extra.html,/<time|j-venue-day/);
  for(let d=1;d<=31;d++) assert.equal(extra.labelFor(d),'');
});

test('unopened mail reveals no changed ranking, deadline details or marker text',()=>{
  const s=createRun(9,{topic:'hci'});
  s.projects=[draft('paper',{topic:'hci',targetMonth:0,targetVenueId:'chill',title:'Private result'})];
  s.story={mail:{open:false}};
  const menu=venueCalendar(s,0,12);
  assert.equal(menu.html+menu.classFor(12)+menu.labelFor(12),'');
  assert.equal(venueMonth(s,0).deadlines.length,0);
  s.story.mail.open=true;
  const open=venueCalendar(s,0,12);
  assert.match(open.html,/CHIll/);
  assert.doesNotMatch(open.html,/Private result/);
});
