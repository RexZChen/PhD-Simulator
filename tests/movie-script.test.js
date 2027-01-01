import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene } from './reader-helpers.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney,choosePage } from '../src/engine/journey.js';
import { progressCampus } from '../src/engine/campus.js';
import { setPlan,walkingWith,paperWorkAt } from '../src/engine/agenda.js';
import { purchase } from '../src/engine/pocket.js';
import { quickAction } from '../src/engine/quick-actions.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { lastDecision,lastSpan } from '../src/data/journey.js';
import { plans,planToken,startsAt,endsAt,weekFor } from '../src/data/agenda.js';
import { classMeetings } from '../src/data/timetable.js';
import { cutaway,movieShots,shotReceipt } from '../src/ui/movie-script.js';
import { respond } from '../src/ui/phone.js';
import { movieLine,movieClip } from '../src/ui/campus-movie.js';
import { clockSpeed } from '../src/ui/campus-time.js';
import { journeyScreen } from '../src/ui/journey.js';
import { emptyMeta } from '../src/engine/save.js';

const settings={cinema:true,paperWork:true};
const lab=readUntil(newJourney(prepareRun(drawApplicant(1))),'lab1');
const september=()=>choosePage(lab,'check',settings);
const book=(s,day,slot,id)=>setPlan(s,{turn:planToken(s),week:weekFor(s.month,day),day,slot,id});

test('a calendar cut is reproducible and never collides with class, a fixed meeting or a second booking',()=>{
  let s=september();
  for(const [d,h,task] of [[1,0,'study'],[1,1,'friend'],[1,2,'shift'],[2,0,'paper'],[30,2,'break']])
    s=book(s,d,h,task);
  const old=structuredClone(s);
  for(const pace of ['quick','story']) {
    s.journey.pace=pace;
    const shots=movieShots(s);
    assert.deepEqual(shots,movieShots(s));
    assert.deepEqual(shots.filter(a=>a.source==='plan').map(a=>[a.id,a.day,a.start,a.end]),
      plans(s).map(a=>[a.id,a.day,startsAt[a.slot],endsAt[a.slot]]));
    const lesson=shots.find(a=>a.source==='class');
    assert.ok(classMeetings(s).some(c=>c.day===lesson.day && c.course===lesson.id));
    assert.equal(shots.find(a=>a.id==='friend').ref,walkingWith(s)?.id);
    assert.ok(shots.every((a,i)=>a.start<a.end && (!i || shots[i-1].day<a.day ||
      shots[i-1].day===a.day && shots[i-1].end<=a.start)));
  }
  s.journey.pace=old.journey.pace;
  assert.deepEqual(s,old);
});

test('the camera follows the actual manuscript, the friend and the fallback to rest',()=>{
  const s=book(book(september(),1,0,'paper'),1,1,'friend');
  const {project}=paperWorkAt(s);
  const frame=id=>movieShots(s).find(a=>a.id===id);
  project.progress=12;
  assert.equal(frame('paper').kind,'lab');
  project.progress=40;
  assert.equal(frame('paper').kind,'write');
  project.status='Under review';
  assert.equal(frame('paper').kind,'study');
  assert.equal(frame('friend').kind,'walk');
  s.peers=[];
  assert.equal(frame('friend').kind,'phone');
  s.player.stats.energy=0;
  assert.equal(movieShots(s).find(a=>a.block===0).kind,'rest');
});

test('later quiet periods shorten in Quick while the player’s bookings stay in the film',()=>{
  let s=september();
  for(let i=0;i<145;i++) {
    const m=scene(s);
    if(m.kind==='campus' && s.journey.pages.slice(-2).every(p=>p.kind==='campus') && s.tempo==='month') break;
    const first=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
    s=choosePage(s,first.id,settings);
  }
  assert.equal(scene(s).kind,'campus');
  s.journey.pace='quick';
  assert.equal(movieShots(s).length,1);
  const own=book(s,1,2,'break');
  assert.deepEqual(movieShots(own).map(x=>x.source),['focus','plan']);
  own.journey.pace='story';
  assert.ok(movieShots(own).length>=4);
  assert.equal(movieShots(own).filter(x=>x.source==='plan').length,1);
});

test('spending money, using a stat and earning wages give separate inserts with exact deltas',()=>{
  const s=september();
  const paid=purchase(s,{id:'bowl',turn:scene(s).token});
  const meal=cutaway(paid,s);
  assert.equal(meal.kind,'meal');
  assert.equal(meal.id,'bowl');
  assert.equal(meal.changes.find(x=>x.key==='money').n,-14);
  assert.equal(cutaway(paid,paid),undefined);
  const swam=quickAction(paid,{stat:'health',id:'pool',turn:scene(paid).token});
  const swim=cutaway(swam,paid);
  assert.equal(swim.id,'swim');
  assert.equal(swim.source,'action');
  const shift=book(swam,1,0,'shift');
  assert.equal(cutaway(shift,swam),undefined);
  const working=progressCampus(shift,{day:1,minute:719});
  assert.equal(cutaway(working,shift),undefined);
  const earned=progressCampus(working,{day:1,minute:720});
  const reward=cutaway(earned,working);
  assert.equal(reward.source,'result');
  assert.equal(reward.kind,'shift');
  assert.equal(reward.changes.find(x=>x.key==='money').n,44);
  const ui={inserts:[meal,swim,reward].map(c=>({...c,page:earned.journey.pages.length,seed:earned.seed}))};
  for(const kind of ['meal',swim.kind,'shift']) {
    assert.equal(movieClip(earned,ui).shot.kind,kind);
    ui.inserts.shift();
  }
  assert.ok(!movieClip(earned,ui).insert);
  assert.ok(!movieShots(earned).some(a=>a.id==='shift'));
  const next=choosePage(earned,'go',settings);
  assert.equal(lastDecision(next).choice,'check');
  assert.equal(lastSpan(next).elapsed,4);
  const output=journeyScreen(next,{screen:'game',readerPanel:'journal'},emptyMeta(),[]);
  assert.doesNotMatch(output,/undefined|NaN/);
});

test('both replies in a Slack story get their own inserts, even next to an order and an aside',()=>{
  function campus(s,month) {
    for(let i=0;i<50;i++) {
      const m=scene(s);
      if(s.month===month && m.kind==='campus') return s;
      const first=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
      s=choosePage(s,first.id,settings);
    }
    assert.fail('Missing campus scene in month '+month);
  }
  const reply=(s,id)=>respond(s,{service:'slack',id,turn:scene(s).token});
  const start=campus(september(),4);
  const sheet=reply(start,'rejections');
  assert.equal(cutaway(sheet,start).action,'rejections');

  const visit=campus(sheet,6);
  const median=reply(visit,'story-sheet-0-0');
  const first=cutaway(median,visit);
  assert.equal(first.kind,'phone');
  assert.equal(first.source,'action');
  assert.equal(first.title,'The rejection spreadsheet');
  assert.equal(first.note,median.journey.phone.followups[0].note);
  assert.deepEqual(first.changes,[{key:'communication',n:2}]);
  const paid=purchase(median,{turn:scene(median).token,id:'bowl'});
  const meal=cutaway(paid,median);
  assert.equal(meal.source,'purchase');
  assert.equal(meal.changes.find(x=>x.key==='money').n,-14);
  assert.ok(!meal.changes.some(x=>x.key==='communication'));
  const chat=reply(paid,'ask');
  assert.equal(cutaway(chat,paid),undefined);
  assert.deepEqual(chat.journey.live,visit.journey.live);
  const ui={inserts:[first,meal].map(c=>({...c,page:chat.journey.pages.length,seed:chat.seed}))};
  for(const shot of [first,meal]) {
    const clip=movieClip(chat,ui);
    assert.equal(clip.shot.note,shot.note);
    assert.equal(shotReceipt(chat,clip.shot),chat.history[shot.note].text.split('\n').at(-1));
    ui.inserts.shift();
  }
  assert.ok(!movieClip(chat,ui).insert);

  const poster=campus(chat,8);
  const deadline=reply(poster,'story-sheet-1-0');
  const second=cutaway(deadline,poster);
  assert.equal(second.title,first.title);
  assert.equal(second.note,deadline.journey.phone.followups[1].note);
  assert.deepEqual(second.changes,[{key:'stress',n:-2},{key:'writing',n:2}]);
  assert.equal(movieLine(deadline,second).text,deadline.history[second.note].text);
  assert.equal(cutaway(deadline,deadline),undefined);
  assert.equal(cutaway(book(deadline,1,2,'break'),deadline),undefined);
});

test('a caption survives pause, rotates on another day and follows the language without altering the save',()=>{
  const s=september();
  const old=structuredClone(s);
  const shot={...movieShots(s)[0],kind:'study'};
  const history=[];
  try {
    setAppLanguage('zh');
    for(let i=0;i<4;i++) {
      const current={...shot,day:i+1};
      const line=movieLine(s,current,history);
      assert.ok(!history.some(h=>h.text===line.text));
      history.push(line);
      assert.deepEqual(movieLine(s,current,history),line);
    }
    setAppLanguage('en');
    assert.notEqual(movieLine(s,shot,history).text,history[0].text);
    assert.deepEqual(s,old);
    assert.equal(clockSpeed({}),2);
    assert.equal(clockSpeed({quiet:true}),2);
    assert.equal(clockSpeed({quiet:true,daySpeed:1}),1);
    assert.equal(clockSpeed({daySpeed:99}),2);
  } finally {setAppLanguage('en');}
});
