import test from 'node:test';
import assert from 'node:assert/strict';
import {score} from '../src/data/score.js';
import {measure,sampleRate} from '../src/ui/chiptune.js';
import {soundtrack,changeAudio} from '../src/ui/soundtrack.js';
import {readUntil,start,scene,pick} from './reader-helpers.js';

test('the score has complete bars, clean seams and headroom even during transitions',()=>{
  const openings=new Set();
  for(const [id,p] of Object.entries(score)) {
    assert.equal(p.title.length,2);
    for(const [i,bar] of p.bars.entries()) {
      assert.equal(bar.line.length,p.beats*2,id+' / '+i);
      assert.equal(bar.chord.length,5);
      assert.ok(bar.line.every(x=>Number.isInteger(x) || x==='.' || x==='-'));
      const samples=measure(id,i);
      assert.equal(samples.length,Math.round(p.beats*60/p.bpm*sampleRate));
      assert.equal(samples[0],0);
      assert.equal(samples.at(-1),0);
      let energy=0,peak=0;
      for(const x of samples) {energy+=x*x;peak=Math.max(Math.abs(x),peak);}
      assert.ok(peak<.95 && energy/samples.length>.0001,id+' / '+i);
      if(!i) openings.add(energy);
    }
    const same=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
    assert.ok(same(measure(id,0),measure(id,p.bars.length*4)));
    assert.ok([0,1].some(i=>!same(measure(id,i),measure(id,p.bars.length+i))),id);
  }
  assert.equal(openings.size,Object.keys(score).length);
});

test('scenes and health change the music, a closed letter never leaks its verdict',()=>{
  const read=s=>soundtrack(s,scene(s).kind);
  assert.equal(read(start(2)),'cover');
  for(const [key,track] of Object.entries({trip:'field',soup:'friends',submit:'crunch',prelim:'exam',paper:'wait',end:'after'})) {
    const s=readUntil(1,key);
    const original=structuredClone(s);
    assert.equal(read(s),track,key);
    assert.deepEqual(s,original);
  }
  const s=readUntil(1,'paper');
  s.player.stats.health=1;
  s.player.stats.hope=1;
  s.player.hidden.stress=100;
  assert.equal(read(s),'wait');
  assert.equal(soundtrack({...s,story:{},journey:{}},'labLoop'),'night');
  const ballot=readUntil(1,'corridor');
  assert.equal(read(ballot),'wait');
  assert.equal(soundtrack(pick(ballot,scene(ballot).options[0].id),'photoExit'),'after');
});

test('the speaker restores the mix while the two switches work independently',()=>{
  const s={sound:true};
  changeAudio(s,'music',false);
  assert.equal(s.sound,true);
  changeAudio(s,'sound',false);
  changeAudio(s,'sound',true);
  assert.equal(s.music,false);
  changeAudio(s,'effects',false);
  assert.equal(s.sound,false);
  changeAudio(s,'music',true);
  assert.deepEqual(s,{sound:true,music:true,effects:false});
  changeAudio(s,'music',false);
  changeAudio(s,'sound',true);
  assert.deepEqual(s,{sound:true,music:true,effects:true});
});
