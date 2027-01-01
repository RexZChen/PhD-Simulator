import test from 'node:test';
import assert from 'node:assert/strict';
import { appearance } from '../src/ui/avatars.js';
import { paint } from '../src/ui/pixel-campus.js';
import { academicFrame } from '../src/ui/movie-academic.js';
import { classMeetings } from '../src/data/timetable.js';

const student={seed:1234,player:{name:'Mina Sparks',profile:{topic:'theory'}},advisor:{name:'Priya Green'}};
const scenes=['class','lab','write','meeting','study'];

// Capture real paint operations, including the character transforms.
// A repaint should work with no copy of the preceding frame.
function frame(s,kind,changes={}) {
  const ops=[],gradient=()=>({addColorStop:(i,c)=>ops.push(['color',i,c])});
  let depth=0,base;
  const ctx={
    createLinearGradient:gradient,createRadialGradient:gradient,
    save(){depth++;},restore(){assert.ok(depth>0);depth--;},
    beginPath(){},clip(){},rect(){},
    translate:(x,y)=>ops.push(['move',x,y]),scale:(x,y)=>ops.push(['scale',x,y]),
    fillRect(x,y,w,h) {
      base??=[x,y,w,h];
      if(![x,y,w,h].every(Number.isInteger) || w<0 || h<0) assert.fail('Invalid pixel bounds');
      ops.push([typeof this.fillStyle==='string'?this.fillStyle:'gradient',x,y,w,h]);
    },
  };
  academicFrame(paint({getContext:()=>ctx},s.seed),s,{kind,t:.6,variant:1,progress:.25,...changes});
  assert.deepEqual(base,[0,0,360,240]);
  assert.equal(depth,0);
  return ops;
}

test('a pause or seek redraws the same shot without touching the run or its RNG',()=>{
  const before=structuredClone(student);
  const {skin,shirt}=appearance(student.player.name);
  for(const kind of scenes) {
    const first=frame(student,kind);
    const actor=ops=>ops.filter(([c])=>c===shirt||c===skin);
    assert.ok(actor(first).length);
    assert.notDeepEqual(actor(frame(student,kind,{t:2.9})),actor(first),kind);
    assert.notDeepEqual(frame(student,kind,{progress:1}),first,kind);
    assert.notDeepEqual(frame(student,kind,{stress:true,tired:true,night:true,season:'winter'}),first,kind);
    assert.deepEqual(frame(student,kind),first);
  }
  assert.deepEqual(student,before);
});

test('the board follows the timetable and the lab display follows the active paper',()=>{
  const run={...student,program:{structure:'exam'},phase:'playing',milestones:{},month:0,week:0};
  const chalk=id=>frame(run,'class',{id});
  const first=classMeetings(run)[0].course;
  const next=classMeetings(run,4)[0].course;
  assert.notEqual(first,next);
  assert.notDeepEqual(chalk(first),chalk(next));
  const active=topic=>({...run,activeProjectId:'lead',projects:[{id:'lead',topic}]});
  const graph=frame(run,'lab');
  assert.deepEqual(frame(active('theory'),'lab'),graph);
  for(const topic of ['ml','systems','robotics','nlp','hci']) assert.notDeepEqual(frame(active(topic),'lab'),graph);
});
