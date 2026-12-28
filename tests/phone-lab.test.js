import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, firstName, lastName, log } from '../src/engine/state.js';
import { dispatch } from '../src/engine/game.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { pushEvent, openNext, resolveChoice } from '../src/engine/events.js';
import { enterJourney, journeyMoment } from '../src/engine/journey.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { labAction, slack } from '../src/ui/phone-lab.js';

function student(month=4) {
  const b=createRun(29);
  const a=b.advisors[0];
  b.phase='admissions';
  b.offers=[a.schoolId];
  b.applications=[{schoolId:a.schoolId,poiId:a.id,status:'admitted',funding:'RA'}];
  const s=enterJourney(dispatch(b,{type:'ENROLL',id:a.id}));
  Object.assign(s,{month,eventQueue:[],event:null,scheduled:[],stage:'plan',requests:[]});
  s.labmates[0].trait='helpful';
  s.advisorMode={id:'normal'};
  return s;
}

function play(s,id) {
  const before=journeyMoment(s);
  const {rng,month,week,day,dayIndex}=s;
  assert.equal(slack(s).action.id,id);
  const note=s.history.length;
  const pair=labAction(s,'slack',id);
  assert.equal(pair.length,2);
  assert.match(pair[1],/\p{Script=Han}/u);
  assert.equal(s.history.length,note,'the shared phone writes the receipt');
  log(s,pair[0],false,{pair});
  (s.journey.phone??={actions:[]}).actions.push({service:'slack',id,month,page:s.journey.pages.length,note});
  assert.deepEqual([s.rng,s.month,s.week,s.day,s.dayIndex],[rng,month,week,day,dayIndex]);
  assert.deepEqual(journeyMoment(s),before);
  const after=structuredClone(s);
  assert.equal(labAction(s,'slack',id),null);
  assert.ok(!slack(s).action);
  assert.deepEqual(s,after);
  return pair;
}

test('opening the lab feed is pure, bilingual and bound to the current lab',()=>{
  const s=student(0);
  const first=s.labmates[0];
  first.name='<Alex&> Chen';
  const before=structuredClone(s);
  try {
    for(const language of ['en','zh']) {
      setAppLanguage(language);
      const feed=slack(s);
      assert.match(feed.html,/&lt;Alex&amp;&gt;/);
      assert.doesNotMatch(feed.html,/<Alex|undefined|NaN/);
      assert.match(feed.html,/#general2/);
      assert.match(feed.preview,language==='zh'?/拉进/:/added/);
      assert.deepEqual(slack(s),feed);
    }
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
});

test('both optional gestures affect a real labmate once and leave the pending story untouched',()=>{
  const s=student();
  const friend=s.labmates[0], bond=friend.bond, hidden={...s.player.hidden};
  const others=structuredClone(s.labmates.slice(1));
  assert.match(slack(s).action.label,/column/);
  play(s,'rejections');
  assert.equal(friend.bond,bond+4);
  assert.equal(s.player.hidden.stress,hidden.stress-4);
  s.month=14;
  const reply=play(s,'quiet');
  assert.ok(reply.every(language=>language.includes(firstName(friend.name))));
  assert.equal(friend.bond,bond+9);
  assert.deepEqual(s.labmates.slice(1),others);
  assert.equal(s.player.hidden.loneliness,hidden.loneliness-7);
  assert.match(slack(s).html,/2 participants/);
  s.month=24;
  s.flags.recentReject=true;
  assert.ok(!slack(s).action);
});

test('a late rejection after the quiet huddle does not replay the older response',()=>{
  const s=student(14);
  play(s,'quiet');
  s.month=24;
  s.counts.rejected=3;
  assert.match(slack(s).action.label,/3 rejections/);
  play(s,'rejections');
  assert.doesNotMatch(slack(s).html,/participants/);
});

test('an unopened verdict cannot leak through congratulations, rejections or the button',()=>{
  const s=student();
  s.story.mail={open:false,letters:[]};
  const sealed=slack(s);
  s.flags.recentReject=true;
  s.counts.rejected=1;
  assert.deepEqual(slack(s),sealed);
  s.lastAcceptMonth=s.month;
  s.lastAcceptVenue='Secret venue';
  assert.deepEqual(slack(s),sealed);
  assert.equal(labAction(s,'slack','rejections'),null);
  s.story.mail.open=true;
  s.flags.recentReject=false;
  s.month=s.lastAcceptMonth=9;
  assert.match(slack(s).html,/Secret venue/);
});

test('active and completed PI instructions are read in the current language, never as the successor',()=>{
  const s=student(8);
  const r={id:'req-test',kind:'figure',text:'Send <plot>.',advisorId:s.advisor.id,
    status:'open',createdWeek:32,dueWeek:33,i18n:{pair:['Send <plot>.','发一下<图>。']}};
  s.requests.push(r);
  try {
    assert.match(slack(s).html,/Send &lt;plot&gt;/);
    assert.match(slack(s).preview,/1 wk/);
    setAppLanguage('zh');
    assert.match(slack(s).html,/发一下&lt;图&gt;/);
    r.status='done';
    assert.match(slack(s).html,/已完成/);
  } finally {setAppLanguage('en');}
  s.flags.sabbaticalUntil=11;
  assert.doesNotMatch(slack(s).html,/Send|Prof\./);
  const old=lastName(s.advisor.name), oldMate=firstName(s.labmates[0].name);
  newAdvisor(s,'deceased',{changeGroup:true});
  r.status='open'; // A stale task in an old save
  const updated=slack(s);
  assert.ok(updated.html.includes(lastName(s.advisor.name)));
  assert.ok(!updated.html.includes(old) && !updated.html.includes(oldMate));
  assert.doesNotMatch(updated.html,/Send/);
});

test('a real departure is a system note, never a message from an absent person',()=>{
  const s=student(20);
  const peer=s.peers.find(p=>p.fate==='leave');
  const name=firstName(peer.name);
  pushEvent(s,'peer_leave');
  openNext(s);
  assert.doesNotMatch(slack(s).preview,/left the channel/);
  resolveChoice(s,'party');
  assert.ok(slack(s).preview.includes(name+' left'));
  assert.ok(!slack(s).html.includes('<strong>'+name+'</strong>'));
  peer.schoolId='old-school';
  assert.doesNotMatch(slack(s).preview,/left the channel/);
  s.flags.friendLeft=false;
  peer.status='remote';
  assert.doesNotMatch(slack(s).preview,/left the channel/);
});

test('an actual dismissal stays with the group that saw it',()=>{
  const s=student(20);
  const mate=s.labmates[0];
  pushEvent(s,'fired_tell',{type:'labmate',id:mate.id});
  openNext(s);
  resolveChoice(s,'ask');
  assert.doesNotMatch(slack(s).html,/deactivated/);
  pushEvent(s,'fired_told',{type:'labmate',id:mate.id});
  openNext(s);
  resolveChoice(s,'desk');
  assert.ok(slack(s).preview.includes(firstName(mate.name)+' left'));
  assert.match(slack(s).html,/deactivated/);
  newAdvisor(s,'reassigned',{changeGroup:true});
  assert.doesNotMatch(slack(s).html,/deactivated/);
});

test('expired or ineligible taps have no effect',()=>{
  for(const block of [
    s=>{s.event='peer_leave';}, s=>{s.stage='report';}, s=>{s.phase='ending';},
    s=>{s.journey.active=false;}, s=>{s.leaveWeeks=1;}, s=>{s.pendingRelocation={};},
    s=>{s.milestones.graduated=true;}, s=>{s.labmates.forEach(p=>p.status='former');},
    s=>{s.journey.pages.push({kind:'departure',ref:s.advisor.id,result:'search'});},
  ]) {
    const s=student();
    assert.equal(labAction(s,'mail','rejections'),null);
    assert.equal(labAction(s,'slack','quiet'),null);
    block(s);
    const before=structuredClone(s);
    assert.equal(labAction(s,'slack','rejections'),null);
    assert.ok(!slack(s).action);
    assert.deepEqual(s,before);
  }
});
