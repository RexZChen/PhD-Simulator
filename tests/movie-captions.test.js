import test from 'node:test';
import assert from 'node:assert/strict';
import { caption } from '../src/ui/movie-captions.js';
import { shotReceipt } from '../src/ui/movie-script.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { activities,extraActivities,startsAt } from '../src/data/agenda.js';
import { counter,specials,visit } from '../src/data/pocket.js';
import { shortcutsByStat } from '../src/data/quick-actions.js';

const student={seed:885,month:0,rng:4793,player:{profile:{topic:'systems'}},journey:{pages:[]}};
const variants=(shot,s=student)=>new Set(Array.from({length:60},(_,variant)=>
  caption(s,{start:480,day:1,variant,...shot})));
const booked=(kind,id,options={})=>({kind,id,source:'plan',focus:'coursework',...options});

test('each booked action has its own short, bilingual observations even during stressful weeks',()=>{
  const kinds={paper:'lab',study:'study',jobs:'study',practice:'phone',break:'rest',friend:'phone',crunch:'write',
    shift:'shift',teach:'class',seminar:'class',swim:'walk',pantry:'shift',laundry:'rest',mealprep:'meal'};
  const before=structuredClone(student);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const all=new Set();
    for(const id of [...activities,...Object.keys(extraActivities)]) {
      const shot=booked(kinds[id]||'meal',id,{tired:true,stress:true});
      const lines=variants(shot);
      assert.ok(lines.size>=2,id);
      for(const line of lines) {
        assert.match(line,lang==='en'?/[A-Za-z]/:/[\u4e00-\u9fff]/,line);
        assert.ok(line.length<=(lang==='en'?52:25),line);
        assert.ok(!all.has(line),id+' picked another activity’s line: '+line);
        all.add(line);
      }
    }
    const swim=[...variants(booked('walk','swim',{stress:true,tired:true}))].join(' ');
    assert.doesNotMatch(swim,/reread|stairs|book|campus|句子|书|楼梯|读/i);
    assert.match(swim,/water|水/);
  }
  setAppLanguage('en');
  assert.deepEqual(student,before);
});

test('a calendar booking, a course and the student’s main focus are distinct contexts',()=>{
  const lines=shot=>[...variants(shot)].join(' ');
  assert.match(lines(booked('phone','practice')),/PI/);
  assert.match(lines({kind:'study',source:'focus',focus:'practice'}),/committee/);
  assert.match(lines({kind:'class',source:'class',id:'proof',focus:'teach'}),/induction/);
  assert.doesNotMatch(lines({kind:'class',source:'focus',focus:'teach'}),/your hand|notes/);
  assert.match(lines(booked('meeting','proof')),/proof/);
  assert.match(lines(booked('walk','friend')),/block/);
  assert.doesNotMatch(lines(booked('phone','friend')),/block/);
  assert.match(lines(booked('write','paper')),/abstract|citation|title/);
  assert.match(lines(booked('lab','paper')),/Run/);
  assert.match(lines(booked('study','paper')),/footnote/);
  const study={kind:'study',source:'focus',focus:'study'};
  assert.doesNotMatch(lines(study),/midnight|closes|window is a mirror|lunch/i);
  assert.match(lines({...study,start:1140}),/window is a mirror/);
  assert.doesNotMatch(lines({...study,start:1140}),/First one in/);
});

test('callbacks require a kept appointment and ignore lost or superseded slots',()=>{
  const item=(slot,result)=>({week:0,day:1,id:'shift',slot,bySlot:true,result});
  const show=(agenda,slot)=>caption({...student,journey:{agenda}},booked('shift','shift',{
    day:1,start:startsAt[slot],variant:3*startsAt[slot]+145}));
  const schedule=[item(0),item(1),item(2)];
  assert.equal(new Set(schedule.map((a,i)=>show(schedule,i))).size,3);
  assert.doesNotMatch(show(schedule,1),/Same chairs/);
  for(const result of ['done','short']) assert.match(show([item(0,result),item(1)],1),/Same chairs/);
  assert.equal(show([item(0,'lost'),item(1)],1),show([item(1)],1));
  assert.equal(show([item(0,'done'),{...item(0),id:'clear'},item(1)],1),show([item(1)],1));
  assert.equal(show([item(1),item(2,'done')],1),show([item(1)],1));
});

test('year, trust, project and job-search lines respond only to visible context',()=>{
  const texts=(kind,fields,focus)=>[...variants({kind,source:'focus',focus},{...student,...fields})].join(' ');
  assert.match(texts('meeting',{month:72}),/Year seven/);
  assert.doesNotMatch(texts('meeting',{month:1}),/Year seven/);
  assert.match(texts('meeting',{relationship:{trust:24}}),/full name/);
  const study={activeProjectId:'lead',projects:[{id:'lead',kind:'thesis',status:'Drafting'}]};
  assert.match(texts('write',study),/thesis/);
  assert.doesNotMatch(texts('write',{...study,story:{mail:{open:false}}}),/thesis/);
  assert.match(texts('write',{jobs:{track:'tenure_track'}},'career'),/cover letter/);
  assert.doesNotMatch(texts('write',{jobs:{track:'industry_research'}},'career'),/cover letter/);
});

test('each purchase follows the real visit order, keeping the full receipt and game state',()=>{
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const s={...student,history:[],journey:{purchases:[]}};
    for(const item of [...counter,...specials]) {
      const first=s.history.length;
      for(let i=0;i<item.notes.length+(item.regular?.notes.length||0)*2;i++) {
        const {note:pair}=visit(item,i);
        const note=s.history.length;
        s.journey.purchases.push({id:item.id,note});
        s.history.push({text:pair[0],i18n:{pair}});
        const shot={id:item.id,source:'purchase',note};
        const before=shotReceipt(s,shot);
        const short=caption(s,shot);
        assert.ok(short.length>0 && short.length<=(lang==='en'?52:25),item.id+' '+short);
        assert.equal(shotReceipt(s,shot),before);
        if(item.id==='bowl' && i===2) assert.match(short,/yolks|蛋/);
      }
      if(item.id==='bowl') assert.match(caption(s,{id:'bowl',source:'purchase',note:first}),/For here|打包/);
    }
    assert.equal(s.rng,student.rng);
  }
  setAppLanguage('en');
});

test('short results, including note zero and failed actions, come from the journal',()=>{
  const s={...student,history:[{text:'Header\nNo luck this time.'},{text:'The meeting took over. '.repeat(5)}]};
  assert.equal(caption(s,{source:'action',note:0}),'No luck this time.');
  assert.match(caption(s,{source:'result',id:'shift',result:'lost',note:1}),/Two hours later/);
});

test('quick-action inserts use the recorded outcome for every gamble, including losses',()=>{
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    for(const [stat,ideas] of Object.entries(shortcutsByStat)) for(const {id,note,outcomes} of ideas) {
      const results=outcomes?.map(row=>row.slice(1))||[note];
      const lines=results.map(pair=>{
        const history=[{text:pair[0],i18n:{pair}}],journey={boosts:[{id,stat,note:0}]};
        const line=caption({...student,history,journey},{source:'action',note:0});
        assert.doesNotMatch(line,/…$/,id+' '+line);
        assert.ok(line.length<=(lang==='en'?52:25),id+' '+line);
        return line;
      });
      assert.equal(new Set(lines).size,results.length,id);
    }
  }
  setAppLanguage('en');
});

test('the first and second completed activities have different, complete short endings',()=>{
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    for(const [id,activity] of Object.entries(extraActivities)) {
      const history=[activity.line,activity.again].map(pair=>({text:pair[0],i18n:{pair}}));
      const agenda=history.map((_,note)=>({id,note,week:0,day:1,slot:note,bySlot:true,result:note?'short':'done'}));
      const s={...student,history,journey:{agenda}};
      const lines=agenda.map(a=>caption(s,{...a,source:'result'}));
      assert.notEqual(lines[0],lines[1],id);
      for(const line of lines) {
        assert.doesNotMatch(line,/…$/,id);
        assert.ok(line.length<=(lang==='en'?52:25),id+' '+line);
      }
    }
  }
  setAppLanguage('en');
});
