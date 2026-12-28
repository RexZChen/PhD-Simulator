import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, start, scene, pick } from './reader-helpers.js';
import { canDive, redraw, diyFields } from '../src/engine/redraw.js';
import { enterJourney, leaveJourney } from '../src/engine/journey.js';
import { createRun } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { familyMeans } from '../src/engine/elsewhere.js';
import { origin, tradition } from '../src/data/tradition.js';
import { emptyMeta, loadSave, saveRun, validRun } from '../src/engine/save.js';
import { diveLink, customForm } from '../src/ui/redraw.js';
import { forkIndex, rewind } from '../src/ui/rewind.js';

const applicant={
  name:'N. Arc',origin:'ca',background:'masters',topic:'nlp',strength:'coding',means:'business',
  household:'kids',tradition:'shabbat',publications:'yes',firstGen:'no',ambition:'industry',
};
const replace=(s,seed,input=null)=>redraw(s,scene(s).token,input,seed);
const unlock=(s=start(1,'quick'))=>[2,3,4].reduce((a,n)=>replace(a,n),s);
const links=s=>diveLink(s,scene(s));
const withNote=()=>{
  const s=start(1,'quick');
  s.deskNote={id:1,from:'Last student',kept:false};
  return s;
};

function reload(s) {
  const values=new Map();
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  const loaded=loadSave(storage);
  assert.equal(loaded.error,null);
  assert.ok(validRun(loaded.run));
  return loaded.run;
}

test('the third withdrawal unlocks editing across reloads without playing a turn or reusing an old button',()=>{
  let s=start(1,'quick');
  s.seenBefore={orientation:2};
  s.journey.phone.edition=8;
  for(let i=0;i<3;i++) {
    assert.ok(canDive(s));
    assert.match(links(s),/journey-dive/);
    assert.ok(links(s).includes((3-i)+' more draw'));
    assert.doesNotMatch(links(s),/journey-custom/);
    const previous=structuredClone(s);
    const stale=scene(s).token;
    assert.throws(()=>replace(s,12,applicant));
    const drawn=replace(s,i+2);
    assert.deepEqual(s,previous);
    s=reload(drawn);
    assert.throws(()=>redraw(s,stale));
    assert.equal(s.journey.dives,i+1);
    assert.equal(scene(s).key,'route0');
    assert.equal(s.journey.pace,'quick');
    assert.equal(s.journey.pages.length,0);
    assert.equal(s.journey.phone.edition,8);
    assert.deepEqual(s.seenBefore,{orientation:2});
    assert.deepEqual(s.player,start(i+2,'quick').player);
  }
  assert.match(links(s),/journey-custom/);
  const more=replace(s,s.seed);
  assert.notEqual(more.seed,s.seed);
  assert.equal(more.journey.dives,3);
  assert.match(links(more),/journey-custom/);
  const committed=reload(pick(more,'topic'));
  assert.equal(committed.journey.dives,undefined);
  assert.equal(canDive(committed),false);
  assert.equal(links(committed),'');
  assert.throws(()=>replace(committed,22));
});

test('the editable file uses the chosen family, household, tradition and strengths in the simulation',()=>{
  const u=unlock();
  const s=reload(replace(u,5,{...applicant,name:'  N. Arc  ',international:false,buffer:'tight',hope:100,drawn:true}));
  assert.deepEqual(s.originalForm,{...applicant,international:true,buffer:'comfortable',diy:'yes'});
  assert.equal(s.drawn,undefined);
  assert.equal(s.player.name,applicant.name);
  assert.equal(origin(s),'ca');
  assert.equal(familyMeans(s),'business');
  assert.equal(tradition(s),'shabbat');
  for(const field of ['background','topic','household','firstGen','ambition','publications'])
    assert.equal(s.player.profile[field],applicant[field]);
  assert.equal(s.projects.filter(p=>p.prior).length,1);
  assert.equal(s.counts.accepted,0);
  assert.equal(s.journey.dives,3);
  const alt=replace(u,5,{...applicant,means:'tight',strength:'teaching',origin:'us'});
  assert.equal(alt.player.profile.international,false);
  assert.equal(tradition(alt),'shabbat');
  assert.equal(s.player.stats.money-alt.player.stats.money,3000);
  assert.equal(s.player.skills.coding-alt.player.skills.coding,12);
  assert.equal(alt.player.skills.teaching-s.player.skills.teaching,12);
  const pay=readUntil(s,'paycheck');
  assert.equal(scene(pay).info.family,'business');
  assert.ok(scene(pay).options.some(o=>o.id==='company'));
  const randomAgain=replace(s,6);
  assert.equal(randomAgain.drawn,true);
  assert.equal(randomAgain.originalForm,undefined);
  assert.equal(randomAgain.journey.dives,3);
});

test('customization validates every selector, escapes the name and keeps edited defaults on reopening',()=>{
  const s=unlock();
  const snapshot=structuredClone(s);
  for(const id of Object.keys(diyFields)) {
    assert.throws(()=>replace(s,5,{...applicant,[id]:'unknown'}));
    assert.throws(()=>replace(s,5,{...applicant,[id]:undefined}));
  }
  assert.deepEqual(s,snapshot);
  const custom=reload(replace(s,12,{...applicant,name:'  <i>"&</i>'+'x'.repeat(60)}));
  assert.equal(custom.player.name.length,40);
  assert.equal(custom.player.name,custom.originalForm.name);
  const html=customForm(custom,scene(custom));
  assert.doesNotMatch(html,/<i>/);
  assert.match(html,/&lt;i&gt;/);
  for(const id of Object.keys(diyFields)) {
    const row=html.split('<select name="'+id+'">')[1].split('</select>')[0];
    assert.ok(row.includes('value="'+applicant[id]+'" selected'),id);
  }
});

test('a predecessor’s gift must be answered first and is applied once to each replacement, including a custom file',()=>{
  const gift=withNote();
  assert.equal(scene(gift).kind,'gift');
  assert.equal(canDive(gift),false);
  assert.equal(links(gift),'');
  assert.throws(()=>replace(gift,2));
  for(const choice of ['keep','leave']) {
    const unlocked=unlock(pick(gift,choice));
    const custom=reload(replace(unlocked,5,applicant));
    for(const run of [unlocked,custom]) {
      assert.ok(validRun(run));
      assert.ok(canDive(run));
      assert.equal(scene(run).key,'route0');
      assert.deepEqual(run.deskNote,{...gift.deskNote,kept:choice==='keep'});
      assert.deepEqual(run.journey.pages.map(p=>[p.kind,p.choice]),[['gift',choice]]);
      const fresh=run.originalForm?replace(unlock(),run.seed,applicant):start(run.seed,'quick');
      fresh.deskNote={...gift.deskNote};
      assert.deepEqual(run.player,pick(fresh,choice).player);
    }
  }
  assert.equal(gift.deskNote.kept,false);
});

test('classic files, second attempts, echoes, and non-replayable old files cannot replace an applicant',()=>{
  const old=start(4);
  delete old.journey.replayable;
  const classic=enterJourney(prepareRun(createRun(5,applicant)));
  classic.originalForm={...applicant,international:true};
  const steppedOut=unlock();
  leaveJourney(steppedOut);
  assert.equal(steppedOut.journey.dives,undefined);
  const echo=start(6);
  echo.story.echo={choice:'rent'};
  const second=start(7);
  second.flags.secondCycle=true;
  for(const s of [reload(old),reload(classic),enterJourney(steppedOut),echo,second]) {
    assert.equal(canDive(s),false);
    assert.equal(links(s),'');
    assert.throws(()=>replace(s,99));
  }
  for(const n of [-1,1.5,4,'3']) {
    const invalid=start(4);
    invalid.journey.dives=n;
    assert.equal(validRun(invalid),false);
  }
  const after=pick(unlock(),'rent');
  after.journey.dives=3;
  assert.equal(validRun(after),false);
});

test('rewinding a custom ending restores the gift and real household choices without reopening the draw',()=>{
  const u=unlock(pick(withNote(),'keep'));
  const s=reload(replace(u,5,applicant));
  const ending=reload(readUntil(s,r=>r.phase==='ending',{paycheck:'company',spare:'key',soup:'invite'}));
  const index=forkIndex(ending);
  assert.ok(index>0);
  const prefix=ending.journey.pages.slice(0,index);
  assert.ok(prefix.some(p=>p.key==='invoice'));
  assert.ok(prefix.some(p=>p.key==='soup'));
  const history=structuredClone(ending.journey.pages);
  const it=rewind(ending,17);
  let frame;
  do {frame=it.next();} while(!frame.done);
  const back=reload(frame.value);
  assert.equal(back.player.name,s.player.name);
  assert.deepEqual(back.originalForm,s.originalForm);
  assert.deepEqual(back.deskNote,s.deskNote);
  assert.equal(back.journey.phone.edition,17);
  assert.deepEqual(back.journey.pages,prefix);
  assert.deepEqual(back.journey.prior,{at:index,choice:history[index].choice});
  assert.equal(scene(back).key,history[index].key);
  assert.equal(canDive(back),false);
  assert.throws(()=>replace(back,1));
  assert.deepEqual(ending.journey.pages,history);
});
