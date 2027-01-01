import test from 'node:test';
import assert from 'node:assert/strict';
import { schools } from '../src/data/catalog.js';
import { townWeather,seasons } from '../src/data/campus-weather.js';
import { campusTowns } from '../src/data/campus-towns.js';
import { campusNote } from '../src/data/campus-notes.js';
import { footprint } from '../src/data/footprint.js';
import { paint } from '../src/ui/pixel-campus.js';
import { postcard } from '../src/ui/town-street.js';
import { windowButton } from '../src/ui/town-view.js';

const student=(id,month=0)=>Object.freeze({program:schools.find(sc=>sc.id===id)||{id,climate:'cold'},
  player:{name:'Sam Lee',profile:{international:false}},seed:11,rng:73649,month});
const wx=(id,month,minute,day=21)=>townWeather(student(id,month),{day,minute});

test('each month has a local sky and a short bilingual campus observation independent of story RNG',()=>{
  const texts=new Set();
  for(const id of Object.keys(campusTowns)) {
    const places=new Set();
    for(let i=0;i<12;i++) {
      const s=student(id,i);
      const w=townWeather(s,{day:21,start:850});
      assert.deepEqual(townWeather({...s,rng:121},{day:21,minute:850}),w);
      assert.ok(0<w.rise && w.rise<720 && w.rise<w.set && w.set<1550,id);
      assert.ok(w.temp>-65 && w.temp<60,id);
      assert.ok(!w.snow || !w.rain && w.temp<=2,id);
      const [en,zh]=campusNote(w);
      assert.ok(en.length<=52 && zh.length<=25 && /[a-z]/i.test(en) && /[一-龥]/u.test(zh),id+' · '+en);
      texts.add(en);
      places.add(w.season);
    }
    assert.equal(places.size,seasons.length);
  }
  assert.ok(texts.size>=100);
  assert.doesNotMatch(windowButton(student('georgetown')),/DC · DC/);
  assert.equal(windowButton({}), '');
});

test('the solstice reaches past midnight in Fairbanks. Both Hawaiian islands count as Oceania',()=>{
  const light=w=>w.set-w.rise;
  const winter=wx('fairbanks',3,990),summer=wx('fairbanks',9,0);
  assert.ok(light(winter)>212 && light(winter)<228);
  assert.ok(light(summer)>21*60 && summer.set>1440);
  assert.equal(summer.light,'evening');
  assert.equal(wx('fairbanks',9,summer.set-1440+12).light,'evening');
  assert.ok([1,2,3,4,5,6,7,8,9,10,11,12].some(d=>wx('fairbanks',3,1300,d).aurora));
  assert.ok(winter.temp<0);
  for(const id of ['hilo','alohastate']) {
    assert.ok(wx(id,3,990).temp>18);
    assert.equal(wx(id,9,0).dark,true);
    assert.deepEqual(footprint(student(id)).continents,['oc']);
    for(let i=0;i<12;i++) assert.equal(townWeather(student(id,i),{wet:true}).snow,false);
  }
  assert.deepEqual(footprint(student('anchorage')).continents,['na']);
  // First Sunday in November 2028 is the fifth.
  for(const id of ['solarstate','alohastate','udub']) {
    const later=wx(id,2,500,5),earlier=wx(id,2,500,4);
    if(id==='udub') assert.ok(later.rise-earlier.rise < -55);
    else assert.ok(Math.abs(later.rise-earlier.rise)<4);
  }
});

test('each school can paint its arrival and opposite season in a balanced canvas',()=>{
  let depth=0,pixels=0;
  const finite=(...args)=>{if(!args.every(Number.isFinite)) assert.fail(args.join(','));};
  const gradient=(...args)=>{finite(...args);return {addColorStop(n,color){assert.ok(color);}};};
  const ctx={
    save(){depth++;},restore(){depth--;assert.ok(depth>=0);},
    translate:finite,scale:finite,createLinearGradient:gradient,createRadialGradient:gradient,
    beginPath(){},clip(){},rect:finite,
    fillRect(...args){finite(...args);if(!this.fillStyle)assert.fail('missing color');pixels++;},
  };
  for(const id of Object.keys(campusTowns)) {
    const s=student(id),p=paint({getContext:()=>ctx},s.seed);
    for(const month of [3,9]) {
      pixels=0;
      const w=wx(id,month,month===3?1260:715);
      postcard(p,s,w,3.8,{arrival:month===3,travel:.81});
      assert.equal(depth,0,id);
      assert.ok(pixels>920,id);
    }
    assert.equal(s.rng,73649);
  }
});
