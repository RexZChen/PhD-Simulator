import test from 'node:test';
import assert from 'node:assert/strict';
import { paintExamFilm } from '../src/ui/exam-film.js';

const kinds=['prelim','proposal','defense','welcome'];
const run={
  seed:8,rng:72864,player:{name:'Pat Chen'},advisor:{name:'Andrea Chen'},
  committee:['Prof. Luna',{name:'Prof. Webb'},'Prof. Bose'],flags:{},
  journey:{pages:[]},milestones:{},month:25,
};

function frame(kind,seconds,s=run,status) {
  const shots=[],faces=[];
  let seed=291;
  const p={
    n(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*m/4294967296);},
    grad:(y,h,colors)=>colors.join(' '),
  };
  for(const key of ['r','box','line','oval','light','type']) {
    p[key]=(...args)=>{
      for(const x of args)if(typeof x==='number'&&!Number.isFinite(x))assert.fail(key+' invalid coordinate');
      if(['r','box','oval'].includes(key) && (args[2]<0 || args[3]<0))assert.fail(key+' invalid size');
      shots.push([key,...args]);
    };
  }
  paintExamFilm(p,s,kind,seconds/4.8,(canvas,who,x,y,k,left)=>{
    assert.equal(canvas,p);
    assert.ok(typeof who==='string' && who);
    assert.ok([x,y,k].every(Number.isFinite));
    faces.push({who,x,y,k,left});
  },status);
  return {shots,faces};
}

test('all four films repaint every frame, can seek out of order and never touch the run',()=>{
  const source=structuredClone(run);
  for(const kind of kinds) {
    const hero=frame(kind,4.8);
    for(let i=0;i<58;i++) {
      const {shots}=frame(kind,i/12);
      assert.deepEqual(shots[0].slice(0,5),['r',0,0,360,270]);
    }
    assert.deepEqual(frame(kind,4.8),hero);
    assert.deepEqual(frame(kind,9),hero);
    assert.notDeepEqual(frame(kind,1.8),hero);
  }
  assert.deepEqual(run,source);
});

test('the three exam cuts share the room and their pictures do not reveal the vote',()=>{
  for(const kind of kinds.slice(0,3)) {
    const early=frame(kind,1.19);
    assert.deepEqual(early.faces.map(o=>o.who),[run.player.name]);
    assert.ok(early.shots.some(([op,,,text])=>op==='type'&&text==='214'));
    const inside=frame(kind,1.2);
    assert.ok(!inside.shots.some(([op,,,text])=>op==='type'&&text==='214'));
    const later={...run,milestones:{[kind]:'pass',graduated:true},rng:97};
    assert.deepEqual(frame(kind,4.8),frame(kind,4.8,later));
  }
});

test('criticism accumulates on the paper and the question precedes the raised hands',()=>{
  const ink=t=>frame('prelim',t).shots.filter(a=>a[0]==='line' && a[5]==='#bb2545').length;
  assert.equal(ink(1.38),0);
  assert.ok(ink(2.6)>0 && ink(3.55)>ink(2.6) && ink(4.8)>ink(3.55));
  const hands=t=>frame('proposal',t).shots.filter(
    ([op,,y,w,h,c])=>op==='r' && y<170 && w===21 && h===6 && c==='#fff2cd').length;
  assert.deepEqual([2.9,3.3,3.75,4.8].map(hands),[0,1,2,3]);
  assert.ok(frame('proposal',2.9).shots.some(([op,,,text])=>op==='type'&&text==='?'));
});

test('inbox interrupts twice and the student’s cake only appears if purchased',()=>{
  const mail=t=>frame('defense',t).shots.some(a=>a[0]==='box' && a[5]==='#ffe8ab');
  assert.deepEqual([1.5,2.4,3.45,4.8].map(mail),[false,true,false,true]);
  const cake=s=>frame('defense',4.8,s).shots.filter(a=>a[0]==='oval' && a[5]==='#ce2e43').length;
  assert.equal(cake(run),0);
  assert.equal(cake({...run,journey:{pages:[{kind:'eve',choice:'snacks'}]}}),3);
});

test('the door opens on the actual chair and two distinct readers only in the welcome',()=>{
  const chair='Prof. Webb',s={...run,flags:{independentChair:chair}};
  const cast=t=>frame('welcome',t,s).faces.map(a=>a.who);
  assert.deepEqual(cast(.95),[run.player.name]);
  assert.deepEqual(cast(4.8),['Prof. Luna','Prof. Bose',chair,run.player.name]);
  assert.ok(frame('welcome',4.8).faces.some(a=>a.who===run.advisor.name));
  assert.deepEqual(frame('welcome',4.8,{...run,flags:undefined,committee:undefined}).faces.length,4);
});

test('journal replays use the submission status recorded at the prelim',()=>{
  const later={...run,journey:{pages:[],objectives:true},counts:{accepted:5}};
  for(const [status,color] of Object.entries({accepted:'#216d62',review:'#bb2545',rejected:'#324887'})) {
    const {shots}=frame('prelim',4.8,later,status);
    assert.ok(shots.some(a=>a[0]==='line' && a[5]===color));
  }
});
