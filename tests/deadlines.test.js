import test from 'node:test';
import assert from 'node:assert/strict';
import { venueById } from '../src/data/venues.js';
import { deadlineDay, overlap, traditions } from '../src/data/observances.js';
import { calendarOf, daysIn, monthOf } from '../src/data/calendar.js';
import { createRun, activeProject, entryText } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { playDeadline, submissionScene, tradition } from '../src/engine/deadlines.js';
import { openVenues } from '../src/engine/story.js';
import { validRun, emptyMeta, loadSave, saveRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { chapterView, consequence, historyTitle } from '../src/ui/chapter.js';
import { calendarMemory } from '../src/ui/deadline-scenes.js';
import { drawCalendar } from '../src/ui/deadline-calendar.js';
import { calendarApp } from '../src/ui/apps/calendar.js';

const windowAt=(month,id,habit='solo',state={})=>overlap({month,...state},venueById[id],habit);

// February 2030. The student can send to the winter KDDish round or a
// rolling journal, and has yet to ask a classmate to trade shifts.
function draft() {
  let s=createRun(2,{topic:'ml'});
  const a=s.advisors[0];
  s.phase='admissions';
  s.offers=[a.schoolId];
  s.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  s=dispatch(s,{type:'ENROLL',id:a.id});
  Object.assign(s,{stage:'plan',event:null,eventQueue:[],requests:[],needsBegin:false});
  s=dispatch(s,{type:'START_PROJECT'});
  enterJourney(s);
  s.drawn=true;
  s.month=17;
  s.story.lastFriday=s.month;
  s.story.choices=[1];
  s.player.stats.energy=80;
  s.advisor.management=52;
  Object.assign(activeProject(s),{progress:86,draft:91,evidence:59,reproducibility:52,status:'Ready'});
  return s;
}
function scene(s,auto=true) {
  const p=activeProject(s);
  return submissionScene(s,p,openVenues(s,p),auto);
}
function submit(s,id) {
  const p={kind:'deadline',key:'kddish',choice:id};
  const moved=playDeadline(structuredClone(s),p);
  const paper=activeProject(moved);
  assert.equal(paper.status,'Submitted');
  assert.equal(paper.submissionHistory.length,1);
  assert.equal(paper.submissionHistory[0].month,s.month);
  assert.ok(validRun(moved));
  return {run:moved,paper,text:entryText(moved,moved.history[p.note])};
}

test('only an actual deadline with a remaining overlap stops a submission',()=>{
  assert.equal(windowAt(4,'icmlater').id,'mlk');
  assert.equal(windowAt(4,'aclmao').id,'newyear');
  assert.equal(windowAt(4,'ijcaiguess').id,'winter');
  assert.equal(windowAt(3,'osdisaster').id,'leftovers');
  assert.equal(windowAt(2,'cvpretty'),undefined,'Thanksgiving is after this deadline');
  assert.equal(windowAt(2,'stock'),undefined);
  assert.equal(windowAt(4,'cvpretty'),undefined,'not the submission month');
  assert.equal(windowAt(4,'tmlrgh'),undefined,'rolling journal');
  assert.equal(windowAt(10,'aaaight','solo',{week:1}),undefined);
  assert.equal(windowAt(10,'aaaight','solo',{dayIndex:4}),undefined);
  assert.equal(windowAt(10,'aaaight').id,'fourth');
  assert.equal(windowAt(10,'aaaight','solo',{program:{country:'CA'}}).id,'canada');
  assert.equal(windowAt(1,'naaclose','solo',{program:{country:'CA'}}).id,'thanksgiving');
  assert.equal(windowAt(1,'naaclose'),undefined);
});

test('desktop targets use the same deadlines, including both KDDish rounds, without duplicate reminders',()=>{
  const s=draft();
  for(let m=0;m<12;m++) for(const v of Object.values(venueById)) {
    const month=monthOf(m);
    const day=deadlineDay(v,month);
    if(v.rolling||!v.deadlines.includes(month)) assert.equal(day,undefined);
    else assert.ok(day>=1 && day<=daysIn(m,s),v.id);
  }
  const p=activeProject(s);
  Object.assign(p,{targetVenueId:'kddish',targetMonth:s.month,targetVenue:'KDDish'});
  const en=calendarApp(s,{});
  assert.match(en,/<span>9<\/span><em class="red" title="KDDish deadline"/);
  assert.equal(en.match(/title="KDDish deadline"/g).length,1);
  delete p.targetVenueId;
  assert.equal(calendarApp(s,{}),en);
  p.targetMonth=s.month=22;
  try {
    setAppLanguage('zh');
    const zh=calendarApp(s,{});
    assert.match(zh,/<span>31<\/span><em class="red" title="KDDish 截稿"/);
    assert.equal(zh.match(/title="KDDish 截稿"/g).length,1);
  } finally {setAppLanguage('en');}
});

test('the civil year, personal calendar and saved country select real conflicts independently',()=>{
  assert.equal(windowAt(17,'kddish','lunar').id,'reunion');
  assert.equal(windowAt(17,'kddish','lunar').day,2);
  assert.equal(windowAt(17,'kddish','lunar',{flags:{secondCycle:true}}),undefined);
  assert.equal(windowAt(12,'chill','lunar').id,'labor');
  assert.equal(windowAt(12,'chill','lunar',{flags:{secondCycle:true}}).id,'moon');
  assert.equal(windowAt(4,'icmlater','iftar').id,'iftar');
  assert.equal(windowAt(4,'icmlater','iftar').day,18);
  const state={month:4,flags:{secondCycle:true}};
  assert.equal(overlap(state,venueById.icmlater,'iftar').day,12);
  for(let m=0;m<72;m++) {
    for(const v of Object.values(venueById)) for(const habit of traditions) {
      const o=overlap({month:m},v,habit);
      if(!o) continue;
      assert.ok(!v.rolling && v.deadlines.includes(monthOf(m)));
      assert.ok(o.day>=1 && o.day<=o.by);
      const {month,year}=calendarOf(m);
      const date=new Date(Date.UTC(year,month-1,o.day));
      if(o.id==='shabbat') assert.equal(date.getUTCDay(),5);
      if(o.id==='choir' || o.id==='call') assert.equal(date.getUTCDay(),0);
    }
  }
});

test('only the blind draw assigns a tradition and rendering makes no random draws',()=>{
  const s=draft();
  assert.equal(calendarMemory(s),'');
  assert.equal(tradition(s),'lunar');
  const before=structuredClone(s);
  assert.equal(scene(s).info.occasion.id,'reunion');
  assert.deepEqual(s,before);
  s.player.name='Alex Student';
  s.player.profile.international=!s.player.profile.international;
  assert.equal(tradition(s),'lunar');
  delete s.drawn;
  assert.equal(tradition(s),'solo');
  assert.deepEqual(scene(s).action,{type:'STORY',id:'submit-now',value:'kddish'});
});

test('a later choice on the venue list keeps its own calendar and overrides a different lab target',()=>{
  const s=draft();
  s.month=28;
  const p=activeProject(s);
  p.targetVenueId='icmlater';
  const menu=scene(s,false);
  assert.equal(menu.options[0].id,'icmlater');
  assert.equal(menu.options[1].id,'ijcaiguess');
  assert.equal(scene(s).info.occasion.id,'reunion');
  const held={kind:'submit',choice:'ijcaiguess',month:s.month};
  playDeadline(s,held);
  s.journey.pages.push(held);
  const conflict=scene(s);
  assert.equal(conflict.key,'ijcaiguess');
  assert.equal(conflict.info.occasion.id,'winter');
  playDeadline(s,{kind:'deadline',key:conflict.key,choice:'work'});
  assert.equal(p.submissionHistory[0].venueId,'ijcaiguess');
  assert.equal(s.counts.deadlinesMade,0);
});

test('a direct change from a lab target to a rolling venue is neither a missed nor a met target',()=>{
  let s=draft();
  if(journeyMoment(s).kind==='term') s=choosePage(s,'workshop');
  Object.assign(activeProject(s),{targetVenue:'KDDish',targetVenueId:'kddish',targetMonth:s.month});
  const issued=choosePage(s,'tmlrgh');
  const paper=issued.projects.find(p=>p.id===s.activeProjectId);
  assert.equal(paper.submissionHistory[0].venueId,'tmlrgh');
  assert.equal(paper.targetVenueId,null);
  assert.equal(issued.counts.deadlinesMade,0);
  assert.equal(issued.counts.deadlinesMissed,0);
  assert.ok(validRun(issued));
});

test('the selected venue waits across autosave before filing exactly once, in either language',()=>{
  let s=draft();
  // Automatic setup may need to show this term’s schedule first.
  if(journeyMoment(s).kind==='term') s=choosePage(s,'workshop');
  assert.equal(journeyMoment(s).kind,'submit');
  const prior=structuredClone(activeProject(s));
  const held=choosePage(s,'kddish');
  const token=journeyMoment(held).token;
  assert.equal(journeyMoment(held).kind,'deadline');
  assert.deepEqual(activeProject(held),prior);
  assert.equal(held.rng,s.rng);
  assert.equal(held.month,s.month);
  const values=new Map();
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  assert.ok(!saveRun(storage,held,emptyMeta()).error);
  const saved=loadSave(storage).run;
  assert.equal(journeyMoment(saved).token,token);
  assert.match(consequence(saved,saved.journey.pages.at(-1)),/before you upload/);
  const en=choosePage(saved,'work');
  const p=en.projects.find(x=>x.id===prior.id);
  assert.equal(p.submissionHistory.length,1);
  assert.equal(p.submissionHistory[0].venueId,'kddish');
  assert.match(calendarMemory(en),/New Year’s Eve/);
  try {
    setAppLanguage('zh');
    assert.match(chapterView(saved,journeyMoment(saved)).title,/除夕/);
    const zh=choosePage(saved,'work');
    assert.equal(zh.rng,en.rng);
    assert.deepEqual(zh.player.stats,en.player.stats);
    assert.match(historyTitle(zh,zh.journey.pages.at(-1)),/除夕/);
    assert.match(consequence(zh,zh.journey.pages.at(-1)),/碗筷/);
    assert.match(calendarMemory(zh),/除夕/);
    assert.ok(validRun(zh));
  } finally {setAppLanguage('en');}
});

test('a late night improves the submitted work, a rolling venue changes the actual review, and preparation buys time',()=>{
  const s=draft();
  const freeze=submit(s,'freeze');
  const work=submit(s,'work');
  assert.ok(work.paper.submissionHistory[0].quality>freeze.paper.submissionHistory[0].quality);
  assert.ok(work.run.player.stats.health<freeze.run.player.stats.health);
  assert.ok(work.run.relationship.trust>freeze.run.relationship.trust);
  assert.equal(work.run.counts.holidaysTaken,0);
  assert.equal(freeze.run.counts.holidaysTaken,1);
  assert.notEqual(work.paper.timeline.conference,null);
  activeProject(s).targetVenueId='kddish';
  const moved=submit(s,'switch');
  assert.equal(moved.paper.venueId,'tmlrgh');
  assert.equal(moved.paper.timeline.conference,null);
  assert.equal(moved.run.counts.deadlinesMade,0);
  assert.equal(moved.run.counts.deadlinesMissed,0);
  assert.match(moved.text,/TMLRgh/);
  s.advisor.management=90;
  assert.deepEqual(scene(s).options.map(o=>o.id),['work','switch']);
  activeProject(s).draft=100;
  assert.equal(scene(s).options[0].id,'early');
  assert.equal(submit(s,'early').run.counts.holidaysTaken,1);
});

test('a friend from Friday can cover the shift, but the favor consumes time and cannot follow a remote peer',()=>{
  const s=draft();
  const peer=s.peers[0];
  s.story.tablePeer=peer.id;
  const ids=()=>scene(s).options.map(o=>o.id);
  assert.ok(!ids().includes('cover'));
  s.story.choices[0]=0;
  assert.ok(ids().includes('cover'));
  const paid=submit(s,'cover');
  assert.ok(paid.run.turnBite>=.15);
  assert.ok(paid.text.includes(peer.name.split(' ')[0]));
  peer.status='remote';
  assert.ok(!ids().includes('cover'));
  activeProject(s).wizardStep=2;
  activeProject(s).venueId='kddish';
  assert.ok(!ids().includes('switch'));
  s.leaveWeeks=1;
  assert.equal(scene(s).action.value,'kddish');
});

test('quick reading remembers the first conflict, and a later distinct conflict recalls its outcome',()=>{
  const s=draft();
  s.journey.pages.push({kind:'deadline',month:4,result:'mlk',choice:'work'});
  assert.match(chapterView(s,scene(s)).body,/group photo/);
  s.journey.pace='quick';
  assert.equal(scene(s).action.value,'kddish');
  s.journey.pages.push({kind:'submit',result:'waiting',ref:s.activeProjectId,month:s.month,choice:'kddish'});
  assert.equal(scene(s).kind,'deadline','do not skip a promised conflict');
  s.journey.pace='story';
  s.journey.pages.pop();
  s.journey.pages[0].month=15;
  assert.equal(scene(s).action.value,'kddish','no back-to-back interruptions');
});

test('the desk calendar uses the held venue and actual weekdays without changing the saved draft',()=>{
  let s=draft();
  if(journeyMoment(s).kind==='term') s=choosePage(s,'workshop');
  s=choosePage(s,'kddish');
  const before=structuredClone(s);
  const lines=[],markers=[];
  drawCalendar({
    r(){},box(){},oval(x,y){markers.push([x,y]);},
    type(x,y,text,color){lines.push({x,y,text,color});},
  },s);
  assert.deepEqual(s,before);
  assert.equal(lines[0].text,'2030.02');
  const days=lines.filter(x=>/^\d+$/.test(x.text));
  assert.equal(days.length,28);
  const dinner=days[1],due=days[8];
  assert.equal(dinner.x,due.x,'two Saturdays in the same column');
  assert.ok(due.y>dinner.y);
  assert.ok(markers.some(([x,y])=>x===dinner.x+1 && y===dinner.y+2));
  assert.notEqual(dinner.color,days[0].color);
  assert.equal(dinner.color,due.color);
});
