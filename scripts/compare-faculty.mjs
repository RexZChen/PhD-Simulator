// node scripts/compare-faculty.mjs 240 [--sprint]
// Fork at the job posting itself. Every column gets the same student, letters
// requested so far and underlying simulation state. These are game outcomes.
import assert from 'node:assert/strict';
import { readUntil, pick, scene } from '../tests/reader-helpers.js';
import { validRun } from '../src/engine/save.js';
import { levels } from '../src/data/faculty.js';

const count=Number(process.argv[2]||24);
const policy=process.argv.includes('--sprint')?{term:'sprint',fund:'help',course:'office',committee:'ally'}:{};
assert.ok(Number.isInteger(count) && count>0,'Expected a positive number of applicants');

const totals=Object.fromEntries(levels.map(level=>[level,{
  filed:0,interrupted:0,complete:0,video:0,campus:0,offer:0,localAlly:0,
}]));
const winner=Object.fromEntries(levels.map(level=>[level,[]]));
let filed=0;
for(let seed=1;seed<=count;seed++) {
  const student=readUntil(seed,(_,m)=>m.kind==='target' || m.kind==='end',policy);
  if(student.phase==='ending') continue;
  assert.deepEqual(scene(student).options.map(o=>o.id),levels);
  filed++;
  for(const level of levels) {
    const run=readUntil(pick(student,level),(s,m)=>
      ['offered','closed'].includes(s.jobs.faculty.stage) || m.kind==='end',policy);
    const f=run.jobs.faculty;
    assert.ok(validRun(run),'Invalid application for draw '+seed);
    const row=totals[level];
    row.filed++;
    if(f.stage!=='offered' && f.stage!=='closed') {
      // The student can leave the PhD with a search still in progress.
      assert.ok(run.phase==='ending' && !run.milestones.graduated,'Unresolved application for draw '+seed);
      row.interrupted++;
    }
    row.complete+=Number(!!f.packet?.complete);
    row.video+=Number(!!f.pool && f.pool.rank<=f.interviews);
    row.campus+=Number(!!f.talk && f.talk.place<=f.visitors);
    row.localAlly+=Number(!!f.ally);
    if(f.stage==='offered') {
      assert.equal(f.vote,1);
      row.offer++;
      winner[level].push(seed);
    }
  }
}
for(const {complete,video,campus,offer} of Object.values(totals))
  assert.ok(filed>=complete && complete>=video && video>=campus && campus>=offer);
console.log(filed+' of '+count+' starting files reached the same three-way decision.');
console.log('First available safe answer unless overridden by',policy);
console.table(totals);
console.log('Starting draws with offers',winner);
