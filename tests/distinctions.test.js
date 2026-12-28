import test from 'node:test';
import assert from 'node:assert/strict';
import { distinctions, newDistinctions } from '../src/data/distinctions.js';
import { distinctionNotice, distinctionShelf, distinctionToast } from '../src/ui/distinctions.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { validRun } from '../src/engine/save.js';
import { readUntil, pick } from './reader-helpers.js';

const state=(pages=[],agenda=[])=>({seed:3,month:48,journey:{pages,agenda}});
const ids=s=>distinctions(s).map(x=>x.id);
const fresh=(before,after)=>newDistinctions(before,after).map(x=>x.id);
const block=(week,id='paper',result='done')=>({week,id,result,slot:2});
const file=(month,venueId='neuripsy',outcome='Accept')=>({month,venueId,outcome});
const project=(id,...submissionHistory)=>({kind:'main',id,submissionHistory});
const credit={kind:'byline',choice:'yes',result:'published',ref:'n',month:13};
const person={id:'n',name:'A. West',where:'conference',status:'active'};

test('the evidence survives a real story save and its language change without changing the state',()=>{
  const before=readUntil(1,(s,m)=>m.kind==='circle' && m.key==='lastBus',{spare:'key',soup:'invite'});
  const after=pick(before,'listen'),copy=structuredClone(after);
  assert.ok(fresh(before,after).includes('lastBus'));
  assert.match(distinctionShelf(after),/Spare keys/);
  assert.match(distinctionNotice(before,after),/Emergency use/);
  try {
    setAppLanguage('zh');
    assert.match(distinctionShelf(after),/一起错过末班车/);
    assert.match(distinctionNotice(before,after),/紧急情况/);
    assert.deepEqual(ids(after),ids(copy));
  } finally { setAppLanguage('en'); }
  assert.deepEqual(after,copy);
  assert.ok(validRun(after));
  assert.equal(distinctionNotice(copy,after),'');
  assert.equal(distinctionNotice(after,before),'');
  assert.ok(!ids(pick(before,'read')).includes('lastBus'));
});

test('a contact and a suggestion are not a byline until the published receipt',()=>{
  const help={kind:'mixer',choice:'dataset',ref:'n',month:10};
  const life=(p,block=[])=>({...state([help,p],block),contacts:[person]});
  assert.deepEqual(ids(life({...credit,choice:'thanks',result:'acknowledged'})),[]);
  assert.deepEqual(ids(life({...credit,result:'pending'})),[]);
  assert.deepEqual(ids(life(credit)),['etAl']);
  const letter={...block(46,'exchange'),ref:'n'};
  assert.deepEqual(ids(life(credit,[letter])),['etAl','correspondence']);
  for(const delta of [{week:60},{result:'lost'},{ref:'other'}])
    assert.deepEqual(ids(life(credit,[{...letter,...delta}])),['etAl']);
  assert.deepEqual(ids({...state(),counts:{collabPapers:3}}),[]);
  const joint={kind:'joint',choice:'paper',papers:0};
  assert.ok(ids({...state([joint]),counts:{collabPapers:1,accepted:1}}).includes('middle'));
  assert.deepEqual(ids({...state([{...joint,papers:1}]),counts:{collabPapers:1}}),[]);
});

test('meeting a famous scholar is not automatically an introduction',()=>{
  const met=(choice,value,contacts=[])=>({...state([{kind:'sighting',ref:person.name,choice,value}]),contacts});
  assert.deepEqual(ids(met('poster')),[]);
  assert.deepEqual(ids(met('photo')),['photo']);
  assert.deepEqual(ids(met('ask',0,[person])),[]);
  assert.deepEqual(ids(met('ask',1,[person])),['oneLine']);
  assert.deepEqual(ids(met('ask',2)),[]);
  assert.deepEqual(ids(met('ask',2,[{...person,status:'faded'}])),['personal']);
});

test('one contact, three conversations and a photograph are not three people',()=>{
  const pages=['n','n','n',undefined,'gone'].map(ref=>({kind:'mixer',choice:'question',ref}));
  const contacts=[person,{...person,id:'k',kind:'prof',where:'poster'},{...person,id:'s',where:'seminar'}];
  const s={...state(pages),contacts,conferenceConnections:12};
  assert.deepEqual(ids(s),['hallPass']);
  assert.deepEqual(ids({...s,contacts:[...contacts,{...person,id:'x',status:'faded'}]}),['lanyard','hallPass']);
  const office={kind:'course',choice:'office',ref:'k',month:1};
  const committee={kind:'committee',choice:'ally',result:'k',month:24};
  assert.deepEqual(ids({...state([office,committee]),contacts}),['office']);
  assert.deepEqual(ids({...state([office,{...committee,result:'s'}]),contacts}),[]);
});

test('count three annual editions of the same top venue, including the reapplication year offset',()=>{
  // NSDIY April and September can both go into the following May.
  const ns=(id,m)=>project(id,file(m,'nsdiy'));
  const projects=[ns('a',7),ns('b',12),ns('c',19),project('d',file(31,'nsdiy','Reject'))];
  assert.ok(!ids({projects}).includes('resident'));
  for(const other of [{...ns('f',31),kind:'thesis'},{...ns('f',31),prior:true},ns('f',43),
      project('f',file(31,'stock')),project('f',file(31,'nsdiy','Submitted'))])
    assert.ok(!ids({projects:[...projects,other]}).includes('resident'));
  const run={projects:[...projects,ns('f',31)],flags:{secondCycle:true}};
  const proof=distinctions(run).find(x=>x.id==='resident').proof[0];
  assert.equal(proof,'NSDIY · 2031 / 2032 / 2033');
  for(const venueId of ['aaaight','workshop','tmlrgh','old-venue'])
    assert.ok(!ids({projects:[10,22,34].map(m=>project(String(m),file(m,venueId)))}).includes('resident'));
});

test('a sealed batch can contain a winning resubmission without spoiling it or re-awarding old citations',()=>{
  const projects=[project('a',file(8)),project('b',file(20)),
    project('c',file(26,'other','Desk Reject'),file(27,'other','Reject'),file(32,'neuripsy','Oral')),
    project('d',file(32,'other','Reject'))];
  const letters=[{id:'d',attempt:1},{id:'c',attempt:3}];
  const closed={...state(),projects,counts:{accepted:3},citations:{a:42},story:{mail:{letters,open:false}}};
  const opened={...closed,story:{mail:{letters,open:true}}};
  assert.equal(distinctionShelf(closed),'');
  assert.deepEqual(fresh(state(),closed),[]);
  assert.deepEqual(fresh(closed,opened),['resident','thirdTime','trilogy']);
  const toast=distinctionNotice(closed,opened);
  assert.match(toast,/Season ticket/);
  assert.match(toast,/\+2/);
  assert.doesNotMatch(toast,/trilogy|<button/);
  assert.equal(distinctionToast(null),'');
  assert.equal(distinctionNotice(null,opened),'');
});

test('citation and lead paper milestones count thresholds once, not pending promises or joint papers',()=>{
  const at=(cites,n)=>({...state(),citations:{a:cites-2,b:2},pendingCites:[{n:1000}],
    counts:{accepted:n,collabPapers:6}});
  assert.deepEqual(ids(at(9,2)),[]);
  assert.deepEqual(fresh(at(9,2),at(10,3)),['trilogy','double']);
  assert.deepEqual(fresh(at(41,4),at(42,5)),['appendix','answer']);
  assert.deepEqual(fresh(at(99,5),at(101,6)),['hundred']);
  assert.deepEqual(fresh(at(101,6),at(200,7)),[]);
});

test('three full weeks can cross a month. Unresolved, overwritten, daytime and canceled blocks do not bridge them',()=>{
  const run=(...a)=>state([],a);
  const first=block(3,'crunch'),mid=block(4,'paper','short'),last=block(5,'crunch');
  assert.deepEqual(ids(run(first,mid,last)),['nightTrain','twoAM']);
  assert.deepEqual(ids(run(block(3),mid,block(5))),[]);
  assert.deepEqual(ids(run(first,{...mid,week:9},last)),['twoAM']);
  for(const change of [{slot:0},{result:'lost'},{result:'rest'},{result:undefined},{id:'clear'}])
    assert.deepEqual(ids(run(first,mid,last,{...mid,...change})),['twoAM']);
  assert.deepEqual(ids(run({...first,result:'closed'})),[]);
  assert.deepEqual(ids(state([{kind:'term',choice:'sprint',result:'alone'}])),['twoAM']);
  assert.deepEqual(ids(state([{kind:'term',choice:'sprint',result:'printer'},{kind:'key',choice:'open'}])),['facilities']);
});

test('favors, transfers and calls have to reach the same person in the right order',()=>{
  const key={kind:'flatmate',key:'keys',ref:'a',result:'owed'};
  const favor={kind:'flatmate',key:'favor',choice:'laundry',ref:'a'};
  assert.deepEqual(ids(state([key,favor])),['fridge']);
  assert.deepEqual(ids(state([favor,key])),[]);
  assert.deepEqual(ids(state([key,{...favor,ref:'b'}])),[]);
  const paycheck={kind:'payday',month:1,key:'paycheck',choice:'send'};
  const wire={kind:'payday',month:7,key:'wire',choice:'ticket'};
  assert.deepEqual(ids(state([paycheck,wire])),['return']);
  assert.deepEqual(ids(state([{...paycheck,choice:'hold'},wire])),[]);
  const make=(id,n)=>state([],Array.from({length:n},(_,i)=>block(i,id)));
  assert.deepEqual(ids(make('storytime',2)),['bedtime']);
  assert.deepEqual(ids(make('distance',2)),['credits']);
  assert.deepEqual(ids(make('parentcall',2)),[]);
  assert.deepEqual(ids(make('parentcall',3)),['tomato']);
});

test('reading an old desktop save does not invent a reader history or duplicate the upgraded plant',()=>{
  const s={achievements:['thechair','theyogurt','waterit','draftsfolder','rolodex']};
  const ending={...s,achievements:[...s.achievements,'plasticdevotion']};
  assert.deepEqual(ids(s),['plant','chair','drafts','yogurt','rolodex']);
  assert.deepEqual(fresh(s,ending),[]);
  assert.equal(distinctions(ending)[0].proof[0],'Watered the plastic plant 30 times');
  assert.equal(distinctionShelf({}),'');
  assert.equal(distinctionShelf(null),'');
  assert.equal(distinctionShelf({meta:{achievements:s.achievements}}),'');
  assert.deepEqual(Object.keys(s),['achievements']);
  assert.ok(!Object.hasOwn(ending,'journey'));
});

test('loading a different applicant, rebuilding an old path or replacing an earlier choice does not toast',()=>{
  const before=state([{kind:'route',choice:'rent'}]);
  const next=state([...before.journey.pages,credit]);
  assert.deepEqual(fresh(before,next),['etAl']);
  assert.deepEqual(fresh({...before,seed:4},next),[]);
  assert.deepEqual(fresh(state([{kind:'route',choice:'topic'}]),next),[]);
  assert.deepEqual(fresh(before,{...next,month:7}),[]);
  assert.deepEqual(fresh(before,{...next,journey:{...next.journey,reconstructing:true}}),[]);
});

test('the compact strip is capped at three and the shelf escapes even legacy contact names',()=>{
  const s={...state([credit]),contacts:[{...person,name:'A<svg onload="bad">&'}],
    citations:{a:101},counts:{accepted:5}};
  const shelf=distinctionShelf(s),strip=distinctionShelf(s,{yearbook:true});
  assert.match(shelf,/A&lt;svg onload=&quot;bad&quot;&gt;&amp;/);
  assert.doesNotMatch(shelf,/<svg onload=|undefined|NaN|\bnull\b/);
  assert.equal((strip.match(/<li>/g)||[]).length,3);
  assert.equal((shelf.match(/<li>/g)||[]).length,6);
  assert.doesNotMatch(strip,/onload|Gaggle|<button/);
  const cards=distinctions(s);
  for(const d of cards) for(const key of ['title','body','proof'])
    assert.ok(d[key].length===2 && d[key].every(x=>typeof x==='string' && x.length>0));
});
