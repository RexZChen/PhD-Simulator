import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { chapterView,consequence } from '../src/ui/chapter.js';
import { progressOf, manuscriptStatus, researchRecord } from '../src/ui/reader-progress.js';
import { marks,spanText } from '../src/ui/passage.js';
import { requirement } from '../src/data/degree.js';
import { manuscripts } from '../src/data/manuscripts.js';
import { recordOf } from '../src/data/yearbook.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const last=s=>s.journey.pages.at(-1);
const goal=s=>progressOf(s,scene(s));
const view=s=>chapterView(s,scene(s));
const loops=s=>s.journey.pages.filter(p=>p.kind==='labLoop');

test('a project meeting names both the first task and the actual lab contract',()=>{
  for(const [seed,target] of [[1,5],[83,6]]) {
    const s=readUntil(seed,'labLoop');
    assert.equal(view(s).art,'labSlide');
    assert.match(view(s).body,new RegExp(target+' accepted lead papers'));
    assert.equal(goal(s).need,requirement(s,'defense').need);
    assert.equal(goal(s).have,0);
    assert.match(goal(s).name,/Prelim/);
    assert.match(goal(s).task,/Paper 01/);
    assert.deepEqual(scene(s).options.map(o=>o.id),['check','rush','pair']);
  }
});

test('the first dot changes the manuscript and remembers the person who stayed late',()=>{
  const s=readUntil(1,'labLoop');
  const normal=pick(s,'check'),rush=pick(s,'rush'),pair=pick(s,'pair');
  const [a,b,c]=[normal,rush,pair].map(x=>manuscripts(x).find(p=>p.id===last(x).ref));
  assert.equal(last(normal).value,1);
  assert.ok(b.progress>a.progress && b.draft>a.draft && b.scope<a.scope);
  assert.ok(rush.player.stats.health<=normal.player.stats.health-7);
  const partner=scene(s).info.partner;
  assert.ok(c.collaborators.includes(partner.name));
  assert.ok(!a.collaborators.includes(partner.name));
  assert.equal(last(pair).result,partner.id);
  assert.ok(consequence(pair,last(pair)).includes(partner.name.split(' ')[0]));
  assert.match(view(readUntil(rush,'labLoop')).body,/Future Work/);
  assert.match(view(readUntil(normal,'labLoop')).body,/vertice|vertices/);
  assert.equal(loops(s).length,0);
});

test('recurring meetings keep stable file numbers, distinct manuscripts and memories, fast reading skips repeats',()=>{
  const s=readUntil(1,'end'),quick=readUntil(start(1,'quick'),'end');
  const work=manuscripts(s);
  assert.ok(loops(s).length>=4);
  for(const p of loops(s)) assert.equal(work[p.value-1].id,p.ref);
  assert.equal(new Set(loops(s).map(p=>consequence(s,p))).size,loops(s).length);
  assert.equal(new Set(work.map(p=>p.title)).size,work.length);
  assert.equal(loops(quick).length,1);
  assert.ok(quick.journey.pages.length<s.journey.pages.length);
  assert.ok(recordOf(quick).accepted>=requirement(quick,'defense').need);
  for(const p of work) {
    assert.ok(researchRecord(s).includes(manuscriptStatus(s,p)));
    assert.ok(p.submissionHistory.every(a=>researchRecord(s).includes(a.venue)));
  }
});

test('only opening a batch reveals its outcomes and stats, including a mixed rejection and award',()=>{
  const s=readUntil(9,(_,m)=>m.kind==='paper' && m.info.length>1);
  const before=goal(s);
  assert.ok(before.hidden);
  assert.equal(before.have,last(s).papers);
  assert.deepEqual(marks(s),last(s).before);
  assert.equal(before.have,s.counts.accepted-1);
  assert.match(view(s).body,/02 · ICLeaRn[\s\S]*03 · TMLRgh/);
  assert.doesNotMatch(view(s).body,/Reject|Award|Accept/);
  const opened=pick(s,'open');
  assert.match(consequence(opened,last(opened)),/02 · ICLeaRn · Reject.*03 · TMLRgh · Award nomination/);
  assert.equal(last(opened).accepted,1);
  assert.equal(last(opened).batch.length,1);
  assert.equal(goal(opened).have,before.have+1);
  assert.ok(!goal(opened).hidden);
  try {
    setAppLanguage('zh');
    assert.match(goal(s).task,/2 封信/);
    assert.doesNotMatch(view(s).body,/拒|录用|获奖/);
    assert.match(consequence(opened,last(opened)),/02 · ICLeaRn.*03 · TMLRgh/);
  } finally {setAppLanguage('en');}
});

test('a venue can miss the qual even when the final defense has months to spare',()=>{
  const s=readUntil(4,(s,m)=>s.month===36 && m.kind==='submit');
  assert.match(goal(s).name,/Qual 1\/2 · 3 mo left/);
  assert.ok(goal(s).urgent);
  assert.equal(goal(s).need,5);
  const labels=view(s).labels;
  assert.match(labels.iclearn[1],/after qual.*Jan 2032/);
  assert.match(labels.tmlrgh[1],/Dec 2031/);
  assert.doesNotMatch(labels.tmlrgh[1],/after qual/);
});

test('a retake, a choice to move up qual, and deferral remember their own calendar dates',()=>{
  const retake=readUntil(13,s=>s.milestones.prelim==='retake');
  assert.equal(last(retake).nextExam,retake.milestones.prelimMonth);
  assert.match(consequence(retake,last(retake)),/Nov 2030/);
  assert.match(goal(retake).name,/5 mo left/);
  const before=readUntil(170,'thesis_decide');
  assert.match(view(before).body,/Jul 2031/);
  const now=pick(before,'question'),later=pick(before,'later');
  assert.equal(later.milestones.proposalMonth,before.milestones.proposalMonth);
  assert.ok(now.milestones.proposalMonth<later.milestones.proposalMonth);
  assert.match(consequence(now,last(now)),/Jul 2031/);
  assert.match(consequence(later,last(later)),/May 2032/);
  assert.match(goal(now).name,/10 mo left/);
});

test('the compact date uses the time actually spent, including partial weeks',()=>{
  const p={kind:'event',phase:'playing',month:10,elapsed:8,drafts:2,meet:1,cancelled:1};
  assert.equal(spanText(p,false,12),'+2 mo · 2 drafts');
  assert.equal(spanText(p,true,12),'+2 mo · 2 drafts · 1 meeting · 1 canceled');
  assert.match(spanText({...p,elapsed:5},false,12),/^\+5 wk/);
  assert.match(spanText(p,false,11),/^\+8 wk/);
  assert.equal(spanText({...p,kind:'corridor'}),'');
  assert.equal(spanText({...p,phase:'prep'}),'');
});
