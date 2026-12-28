import test from 'node:test';
import assert from 'node:assert/strict';
import { appearance } from '../src/ui/avatars.js';
import { studentMood,paintStudent } from '../src/ui/student-mood.js';
import { paperLetters,sealedPaper } from '../src/data/story.js';
import { pick,readUntil } from './reader-helpers.js';

const moods=['steady','tired','anxious','sick','happy','low','relaxed','waiting'];

function portrait(s,mood=studentMood(s),frame) {
  const pixels=Array(40*40).fill(null);
  const ctx={
    clearRect(...bounds) {
      assert.deepEqual(bounds,[0,0,40,40]);
      this.cleared=true;
    },
    fillRect(x,y,w,h) {
      assert.ok(this.cleared);
      assert.ok([x,y,w,h].every(Number.isInteger));
      assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=40 && y+h<=40);
      for(let j=y;j<y+h;j++) pixels.fill(this.fillStyle,j*40+x,j*40+x+w);
    }
  };
  paintStudent({getContext:type=>type==='2d'?ctx:null},s,mood,frame);
  return pixels;
}

test('A sealed decision and even its effects remain invisible until the reader opens it',()=>{
  const s=readUntil(1,'paper');
  assert.equal(sealedPaper(s),true);
  assert.equal(studentMood(s),'waiting');
  const alternate=structuredClone(s);
  paperLetters(alternate)[0].file.outcome='Reject';
  Object.assign(alternate.player.stats,{health:20,hope:3,energy:8});
  alternate.player.hidden.stress=100;
  assert.equal(studentMood(alternate),'waiting');
  assert.deepEqual(portrait(s),portrait(alternate));
  assert.equal(studentMood(pick(s,'open')),'happy');
  assert.equal(studentMood(pick(readUntil(3,'paper'),'open')),'low');
});

test('The latest receipt changes the face, including a resubmission and a defense behind closed doors',()=>{
  const s={player:{stats:{hope:72,health:70,energy:60}},journey:{pages:[]}};
  const page=p=>{ s.journey.pages.push(p);return studentMood(s); };
  assert.equal(page({before:{hope:84}}),'low');
  assert.equal(page({before:{hope:63}}),'happy');
  assert.equal(page({before:{health:60}}),'relaxed');
  assert.equal(page({kind:'deadline',choice:'work'}),'tired');
  assert.equal(page({kind:'illness'}),'sick');
  assert.equal(page({kind:'exam',ref:'waiting'}),'waiting');
  assert.equal(page({kind:'corridor',ref:'pass'}),'happy');
  s.projects=[{id:'p',submissionHistory:[{outcome:'Desk Reject'},{outcome:'Spotlight'}]}];
  assert.equal(page({kind:'paper',ref:'p',value:1}),'low');
  assert.equal(page({kind:'paper',ref:'p',value:2}),'happy');
  assert.equal(page({rejected:1}),'low');
  assert.equal(page({accepted:1}),'happy');
  assert.equal(page({kind:'friday'}),'steady');
});

test('Health, exhaustion, hope and stress can each change the everyday expression',()=>{
  const face=(stats,stress=15)=>studentMood({player:{stats,hidden:{stress}}});
  assert.equal(face({}),'steady');
  assert.equal(face({hope:21}),'low');
  assert.equal(face({health:20},80),'sick');
  assert.equal(face({energy:15}),'tired');
  assert.equal(face({energy:90},68),'anxious');
  assert.equal(face({health:95,hope:96,energy:91}),'relaxed');
});

test('The avatar is transparent, loops cleanly and animates each expression without changing a save',()=>{
  for(const name of ['Mirembe Dunmore','Halia Jankowski','Wilhelmina Rasmussen','Halia Hensleigh','Tobiah Jorgenssen','Genoveva Zielinski','Caspian Engelhardt']) {
    const s=Object.freeze({player:Object.freeze({name}),rng:25});
    const {skin,shirt}=appearance(name);
    const stills=new Set();
    for(const mood of moods) {
      const first=portrait(s,mood);
      assert.ok(first.includes(skin) && first.includes(shirt));
      assert.equal(first[0],null);
      assert.equal(first.at(-1),null);
      assert.deepEqual(portrait(s,mood,80),first);
      assert.notDeepEqual(portrait(s,mood,15),first);
      for(let f=0;f<80;f++) portrait(s,mood,f);
      stills.add(first.join(','));
    }
    assert.equal(stills.size,moods.length);
  }
});
