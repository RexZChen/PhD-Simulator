import test from 'node:test';
import assert from 'node:assert/strict';
import { callbacks } from '../src/ui/movie-callbacks.js';
import { caption } from '../src/ui/movie-captions.js';
import { local } from '../src/ui/reader-text.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { cities } from '../src/data/conference.js';

const student=()=>({seed:82,rng:440,month:12,journey:{pages:[]},flags:{},milestones:{},projects:[]});
const advisor={source:'fixed',kind:'meeting',id:'advisor'};
const group={source:'fixed',kind:'meeting',id:'lab'};
const rest={source:'break',kind:'rest'};
const options=(s,shot,recent=[])=>callbacks(s,shot,recent).options.map(local);
const text=(s,shot)=>options(s,shot).join(' ');

test('the joke needs its setup, a later shot and the same language, and cannot displace a booking or receipt',()=>{
  const s=student(),old=structuredClone(s);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const setup=options(s,group).find(line=>/One slide next|下次就一页/.test(line));
    assert.ok(setup);
    assert.equal(callbacks(s,group,[]).reply,undefined);
    assert.equal(callbacks(s,group,[setup]).reply,undefined);
    assert.equal(callbacks(s,group,[setup,...Array(32).fill('…')]).reply,undefined);
    const past=[setup,'…'];
    const second=caption(s,group,past);
    assert.match(second,/Forty-three|四十三/);
    const beforeThird=[...past,second,'…'];
    const third=caption(s,group,beforeThird);
    assert.match(third,/PDF/);
    assert.equal(caption(s,group,beforeThird),third);
    assert.equal(callbacks(s,group,[...beforeThird,third,'…']).reply,undefined);
    assert.doesNotMatch(caption(s,{...group,id:'rehearse',source:'plan'},beforeThird),/PDF/);
    assert.doesNotMatch(caption({...s,history:[{text:'Recorded.'}]},{...group,source:'result',note:0},beforeThird),/PDF/);
    setAppLanguage(lang==='en'?'zh':'en');
    assert.equal(callbacks(s,group,beforeThird).reply,undefined);
  }
  setAppLanguage('en');
  assert.deepEqual(s,old);
});

test('PI, group, paper, pet, vehicle and conference references require the right live context',()=>{
  const s=student(),phone={source:'break',kind:'phone'},walk={source:'break',kind:'walk'};
  assert.doesNotMatch(text(s,advisor),/dongle|paper four|red pen|Next slide/);
  assert.match(text(s,group),/dongle/);
  assert.doesNotMatch(text(s,rest),/Chair|Major|Vancouver/);
  assert.doesNotMatch(text(s,walk),/your car/);
  s.milestones.scope={need:4};
  s.flags.cat=true;
  s.journey.pages.push({kind:'ride',choice:'buy',month:10});
  s.journey.trips=[{month:10,cityId:'tokyo',grade:'remote'},{month:18,cityId:'vancouver'}];
  assert.match(text(s,advisor),/paper four/);
  assert.match(text(s,rest),/Chair/);
  assert.doesNotMatch(text(s,phone),/Vancouver|Tokyo/);
  assert.match(text(s,walk),/your car/);
  s.month=18;
  assert.match(text(s,phone),/Vancouver/);
  s.projects=[{kind:'main',id:'first',submissionHistory:[{month:16,outcome:'Reject'}]}];
  s.story={mail:{open:false,letters:[{id:'first',attempt:1}]}};
  assert.doesNotMatch(text(s,advisor),/red pen/);
  s.story.mail.open=true;
  assert.match(text(s,advisor),/red pen/);
  s.projects[0].submissionHistory.push({month:18,outcome:'Oral'});
  assert.doesNotMatch(text(s,advisor),/red pen/);
  assert.match(text(s,advisor),/Next slide/);
  assert.match(text(s,rest),/Same paper/);
  s.month+=10;
  assert.doesNotMatch(text(s,advisor),/Next slide/);
});

test('a late campus reel uses short, independent bilingual lines and leaves the random seed alone',()=>{
  const s=student();
  s.month=72;
  s.flags.dog=true;
  const before=structuredClone(s);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const check=line=>{
      assert.match(line,lang==='zh'?/\p{Script=Han}/u:/[a-z]/i,line);
      assert.ok(line.length<=(lang==='en'?52:25),line);
    };
    for(const id of Object.keys(cities)) {
      const travel={...s,journey:{...s.journey,trips:[{month:35,cityId:id}]}};
      for(const kind of ['rest','phone','meal']) options(travel,{kind,source:'break'}).forEach(check);
    }
    const seen=[];
    for(let i=0;i<60;i++) for(const shot of [advisor,rest,group,{kind:'phone',source:'break'},{kind:'walk',source:'break'}]) {
      const line=caption(s,{...shot,day:i%28+1,start:600,variant:i*157},seen.slice(-256));
      check(line);
      assert.ok(!seen.slice(-12).includes(line),line);
      seen.push(line);
    }
    assert.ok(new Set(seen).size>130);
  }
  setAppLanguage('en');
  assert.deepEqual(s,before);
});
