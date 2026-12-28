import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, entryText } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney, journeyMoment as now, choosePage as pick, pendingTransition } from '../src/engine/journey.js';
import { emptyMeta, validRun } from '../src/engine/save.js';
import { funded, past, took, transcript, examConcerns, examOdds, workRate } from '../src/data/degree.js';
import { evidence } from '../src/engine/promises.js';
import { canRefer, hasReferral, placementGoals, regionsFor } from '../src/data/placements.js';
import { familyMeans } from '../src/engine/elsewhere.js';
import { lifeAfter } from '../src/data/elsewhere.js';
import { trackEndings } from '../src/data/endings.js';
import { deskObjects } from '../src/data/desk-objects.js';
import { endingCopy } from '../src/ui/ending-copy.js';
import { journeyScreen } from '../src/ui/journey.js';
import { chapterView, consequence } from '../src/ui/chapter.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage } from '../src/i18n/index.js';

const start=(seed,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const read=s=>chapterView(s,now(s));
const html=(s,readerPanel)=>journeyScreen(s,{screen:'game',readerPanel},emptyMeta(),[]);
const ids=s=>now(s).options.map(o=>o.id);
const answer=m=>m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];

// All stops here are reached through the same options a player sees. We fork
// immediately before the choice so that all dice and people stay the same.
function reach(run,stop,policy={}) {
  let s=typeof run==='number'?start(run):run;
  for(let turn=0;turn<130;turn++) {
    const m=now(s);
    if(stop===m.kind || stop===m.key) return s;
    const id=policy[m.key] || policy[m.kind] || answer(m)?.id;
    assert.ok(id,`${s.seed} reached ${m.key} while looking for ${stop}`);
    s=pick(s,id);
    assert.ok(validRun(s),`unreadable bookmark after ${m.key} / ${id}`);
  }
  assert.fail('Unreachable '+stop);
}

test('the printer sees overtime, a cancelled movie costs money and leaves no ticket',()=>{
  const plan=reach(1,'term0');
  const sprint=pick(plan,'sprint'),normal=pick(plan,'reading');
  assert.equal(past(sprint,'term').result,'printer');
  assert.ok(workRate(sprint)>workRate(normal));
  assert.ok(sprint.player.stats.health<normal.player.stats.health);
  assert.ok(sprint.relationship.trust>normal.relationship.trust);
  const weekend=pick(plan,'movie');
  assert.equal(plan.player.stats.money-weekend.player.stats.money,16);
  assert.equal(now(weekend).kind,'interrupt');
  const kept=pick(weekend,'protect'),lost=pick(weekend,'cancel');
  assert.equal(deskObjects(kept).film,true);
  assert.equal(deskObjects(lost).film,false);
  assert.equal(past(lost,'interrupt').result,'lost');
  const keys=reach(sprint,'key',{term:'sprint'});
  assert.equal(past(keys,'term').result,'keys');
  assert.ok(pick(keys,'open').relationship.trust>pick(keys,'offline').relationship.trust);
});

test('illness has a second day and a successful paper has a Wednesday',()=>{
  const email=reach(1,'nextPaper');
  assert.ok(email.counts.accepted>0);
  assert.match(read(email).body,/Wednesday/);
  const sick=reach(email,'illness');
  const called=pick(sick,'tell');
  assert.equal(now(called).kind,'sickDay');
  assert.equal(sick.month,called.month);
  assert.equal(past(called,'illness').ref,called.advisor.id);
  assert.match(read(called).body,/progress|update|results/i);
  assert.ok(pick(called,'rest').player.stats.health>pick(called,'join').player.stats.health);
});

test('the fellowship is reviewed after filing and survives a lean grant year',()=>{
  const grant=reach(23,'fund');
  const filed=pick(grant,'apply');
  assert.equal(funded(filed),false);
  const gap=reach(filed,'gap');
  assert.ok(gap.month>=grant.month+4);
  assert.ok(funded(gap));
  assert.ok(deskObjects(gap).grant);
  assert.ok(gap.funding.records.some(r=>r.kind==='fellowship'));
  assert.ok(ids(gap).includes('cover'));
  assert.ok(!ids(gap).includes('exit'));
  assert.equal(pick(gap,'cover').phase,'playing');
  const missed=reach(21,'gap');
  assert.ok(!funded(missed) && !ids(missed).includes('cover'));
});

test('an unfinished TA obligation can be corrected before the prelim. A filed GPA stays filed',()=>{
  const file=reach(7,'fileCheck',{evaluation:'close'});
  assert.ok(transcript(file).teaching && ids(file).includes('mark'));
  const ready=reach(pick(file,'mark'),'prelim');
  const missing=reach(pick(file,'submit'),'prelim');
  assert.ok(!examConcerns(ready).includes('ta'));
  assert.ok(examConcerns(missing).includes('ta'));
  const odds=s=>examOdds(s,'prelim','honest',.8,0);
  assert.ok(odds(ready)>odds(missing));
  const result=pick(ready,'honest');
  assert.equal(past(result,'exam').grade,transcript(ready).gpa);
  result.coursework+=30;
  assert.equal(transcript(result).gpa,transcript(ready).gpa);
  const fileInTrouble=structuredClone(ready);
  Object.assign(fileInTrouble.relationship,{trust:0,satisfaction:0,conflict:80});
  fileInTrouble.coursework=0;
  assert.ok(odds(fileInTrouble)<odds(ready)-.35);
  assert.ok(examOdds(ready,'defense','balanced',.9,0)>.95);
});

test('a job offer can be refused, surrendered or taken to the committee. The minutes cost months',()=>{
  const hr=reach(359,'clock');
  const no=pick(hr,'show');
  assert.equal(now(no).kind,'refusal');
  assert.equal(past(no,'clock').result,'refused');
  assert.match(read(no).title,/not ready/);
  assert.equal(pick(no,'leave').jobs.regional.stage,'withdrawn');
  const record=pick(no,'committee');
  assert.ok(record.flags.committeeBacking && record.grad.settled);
  const signature=reach(record,'signature',{boarding:'fly'});
  assert.equal(past(signature,'boarding').choice,'fly');
  assert.equal(evidence(signature),'record');
  const nowBooked=pick(signature,'record');
  const delayed=pick(signature,'agree');
  assert.equal(nowBooked.milestones.defenseMonth,record.grad.targetMonth);
  assert.equal(delayed.milestones.defenseMonth,record.grad.targetMonth+6);
  // On this applicant's video branch the papers arrive later. The same minutes
  // secure the next available date, not the one already in the past.
  const later=reach(record,'signature',{boarding:'video'});
  assert.equal(past(later,'boarding').choice,'video');
  assert.ok(later.month>record.grad.targetMonth);
  assert.equal(pick(later,'record').milestones.defenseMonth,later.month+2);
});

test('no verdict in the hallway or journal until the door opens, even on a reload or speed change',()=>{
  const eve=reach(1,'eve');
  const defense=pick(eve,'snacks');
  assert.equal(now(defense).key,'defense');
  assert.equal(read(defense).art,'exam');
  const outside=pick(defense,'honest');
  assert.ok(pendingTransition(outside));
  assert.equal(now(outside).kind,'corridor');
  assert.equal(read(outside).art,'hall');
  assert.equal(outside.milestones.defense,defense.milestones.defense);
  assert.equal(outside.rng,defense.rng);
  assert.doesNotMatch(html(outside,'journal'),/Congratulations, Dr\.|You passed\. “Congratulations/);
  const restored=JSON.parse(JSON.stringify(outside));
  assert.ok(validRun(restored));
  const inside=pick(restored,'wait',{pace:'quick'});
  assert.equal(now(inside).kind,'photoExit');
  assert.ok(pendingTransition(inside));
  assert.equal(inside.milestones.defense,'pass');
  assert.match(read(inside).title,/Congratulations, Dr\./);
  assert.equal(now(inside).info.month,defense.month);
  const grad=pick(inside,'list');
  assert.ok(!pendingTransition(grad));
  const sunday=reach(grad,'sunday');
  assert.match(read(sunday).body,/list/);
  const walk=pick(sunday,'walk');
  assert.match(consequence(walk,past(walk,'sunday')),/river/);
  assert.equal(sunday.journey.pages.filter(p=>p.kind==='exam' && p.key==='defense').length,1);
});

test('an English ending, its note and the saved record can all be read in Chinese',async()=>{
  await loadLanguage('zh');
  setAppLanguage('en');
  const s=reach(start(1,'quick'),'end');
  assert.ok(s.epilogue.finished);
  assert.ok(!took(s,'eve','snacks'));
  const original=JSON.stringify(s),en=endingCopy(s);
  try {
    setAppLanguage('zh');
    const cn=endingCopy(JSON.parse(original));
    assert.match(cn.title,/[\u4e00-\u9fff]/);
    assert.match(cn.text,/合上电脑/);
    assert.doesNotMatch(cn.text,/The record ends here/);
    assert.ok(html(s,'journal').includes(cn.title));
    assert.ok(!html(s).includes(en.title));
    assert.equal(JSON.stringify(s),original);
  } finally {setAppLanguage('en');}
  assert.deepEqual(endingCopy(s),en);
  assert.ok(s.history.some(h=>entryText(s,h)===en.title));
});

test('opening a classic archive preserves personal text and never duplicates a second paragraph',()=>{
  const original={id:'phd_product_eng',title:'Developer II',text:'My team.\n\nThe view from the desk.'};
  const read=ending=>endingCopy({history:[],ending});
  assert.deepEqual(read(original),{title:original.title,text:original.text});
  const track=trackEndings.product_eng;
  assert.deepEqual(read({id:original.id}),track);
  const text=track.text+'\n\nA note from the last day.';
  assert.equal(read({...original,text}).text,text);
});

test('a private internship is private until the offer. Accepting it over an objection carries a cost',()=>{
  const strategy={term:'sprint',internSearch:'private',direction:'industry'};
  const ready=reach(1,'internOffer',strategy);
  assert.ok(now(ready).info.secret);
  assert.equal(past(ready,'practice').result,'interview');
  assert.equal(ready.internship,null);
  assert.equal(ready.intern.talk,null);
  const talk=pick(ready,ids(ready)[0]);
  assert.equal(now(talk).kind,'summerTalk');
  assert.ok(now(talk).info.secret);
  assert.ok(!talk.intern.talk.settled);
  const going=pick(talk,'go'),staying=pick(talk,'decline');
  assert.ok(going.internship && !staying.internship);
  assert.ok(going.relationship.trust<staying.relationship.trust);
  const market=reach(going,'region',strategy);
  assert.ok(market.counts.internships>=1);
  assert.ok(placementGoals(market).some(g=>g.id==='alumni' && g.met));
  assert.ok(deskObjects(market).badge);
});

test('a referral is conditional and its favor follows the actual employer into year three',()=>{
  const call=reach(221,'referral');
  assert.ok(canRefer(call));
  const declined=pick(call,'own');
  assert.ok(!hasReferral(declined));
  const accepted=pick(call,'call');
  assert.ok(hasReferral(accepted));
  const market=reach(accepted,'job');
  assert.ok(market.jobs.regional.referred);
  assert.equal(market.jobs.regional.advisorId,call.advisor.id);
  const job=now(market).options.find(o=>o.detail?.referred);
  const employee=pick(market,job.id);
  assert.ok(employee.jobs.taken.referred);
  const favor=reach(employee,'alumni');
  assert.equal(now(favor).key,'favor');
  assert.equal(now(favor).info.when,3);
  assert.ok(ids(favor).includes('no'));
  const helped=pick(favor,'help'),refused=pick(favor,'no');
  assert.ok(helped.relationship.dependency>refused.relationship.dependency);
  const left=pick(market,'elsewhere');
  assert.equal(now(left).kind,'otherLife');
  const outside=reach(pick(left,'pivot'),'end');
  assert.equal(past(outside,'alumni'),undefined);
  assert.ok(!outside.jobs.taken.referred);
  const retired=structuredClone(accepted);
  retired.advisor.id='new-pi';
  assert.ok(!hasReferral(retired));
});

test('geography is a separate choice. Study abroad opens a home market and no invented offer',()=>{
  const domestic=reach(1,'region'),abroad=reach(9,'region');
  assert.deepEqual(ids(domestic),['us','canada','europe','asia','pacific']);
  assert.deepEqual(ids(abroad),regionsFor(abroad));
  assert.ok(ids(abroad).includes('home'));
  const far=reach(pick(abroad,'home'),'job');
  assert.equal(far.jobs.regional.region,'home');
  assert.ok(placementGoals(far).some(g=>g.id==='letters'));
  const altered=structuredClone(far);
  altered.jobs.regional.region='missing';
  assert.ok(!validRun(altered));
});

test('an empty job survey preserves five other paths and both choices on each path',()=>{
  const endings=new Set(),paths=new Set();
  for(const seed of [1,7]) {
    const survey=reach(seed,'otherLife',{direction:'open',job_market:'blank'});
    assert.equal(survey.jobs.noSearch,true);
    assert.ok(!survey.jobs.track && !survey.jobs.apps.length);
    assert.ok(survey.jobs.market.every(o=>o.kind==='unplaced'));
    assert.equal(ids(survey).includes('inherit'),familyMeans(survey)==='business');
    const changed=structuredClone(survey);
    changed.player.stats.money=1000000;
    assert.equal(familyMeans(changed),familyMeans(survey));
    for(const id of ids(survey)) {
      if(paths.has(id)) continue;
      paths.add(id);
      const later=reach(pick(survey,id),'nextLife');
      assert.equal(now(later).key,id);
      assert.equal(now(later).info.when,2);
      assert.ok(!later.jobs.taken.salary);
      for(const choice of ids(later)) {
        const finish=reach(pick(later,choice),'end');
        assert.equal(finish.ending.id,'phd_'+id+'_'+choice);
        assert.equal(read(finish).title,lifeAfter[id].choices[choice][1][0]);
        assert.equal(finish.milestones.graduated,true);
        endings.add(finish.ending.id);
      }
    }
    const invalid=structuredClone(survey);
    invalid.jobs.outside='unknown';
    assert.equal(validRun(invalid),false);
  }
  assert.equal(endings.size,10);
  assert.deepEqual(paths,new Set(Object.keys(lifeAfter)));
});

test('a visa is not a ticket. Remote presentations leave no conference mug or border crossing',()=>{
  const gate=reach(24,'boarding');
  assert.ok(gate.trip.cleared);
  assert.deepEqual(ids(gate),['fly','video']);
  const remote=pick(gate,'video');
  assert.ok(!remote.journey.returning && !remote.trip);
  assert.equal(deskObjects(remote).mug,false);
  const flight=pick(gate,'fly');
  assert.equal(now(flight).kind,'trip');
  const home=pick(flight,'meet');
  assert.equal(deskObjects(home).mug,true);
  assert.equal(home.journey.trips[0].cityId,gate.trip.cityId);
  assert.ok(!gate.journey.trips);
});

test('a refusal at the border can close the file or cost a remote term with a real return',()=>{
  const gate=reach(33,'returning');
  assert.equal(now(gate).key,'turned');
  assert.ok(pendingTransition(gate));
  const stop=pick(gate,'exit');
  assert.equal(stop.ending.id,'turned_back');
  assert.ok(!stop.milestones.graduated);
  const online=pick(gate,'remote');
  const end=reach(online,'end');
  assert.ok(!end.flags.remoteTerm && !end.journey.returning);
  const records=end.history.filter(h=>h.i18n?.pair?.[0]?.includes('watered your plant'));
  assert.equal(records.length,1);
  assert.ok(records[0].month>gate.month);
  const delayed=reach(9,'returning');
  assert.equal(now(delayed).key,'stamp');
  assert.deepEqual(ids(delayed),['remote','leave']);
});
