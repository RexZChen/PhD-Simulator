import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { schools } from '../src/data/catalog.js';
import { schoolRoute,dreamSchool,validSchoolPlan } from '../src/data/school-list.js';
import { admissionChance } from '../src/engine/apply.js';
import { delegateApplications } from '../src/engine/application-pass.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { editSchoolPlan,presetSchools,schoolCandidates } from '../src/engine/school-list.js';
import { shortlist } from '../src/engine/story.js';
import { validRun,emptyMeta,loadSave,saveRun } from '../src/engine/save.js';
import { preparationReceipt,letterReceipt } from '../src/ui/admission-scenes.js';
import { filingFee } from '../src/ui/application-pass.js';
import { chapterView } from '../src/ui/chapter.js';
import { rewind } from '../src/ui/rewind.js';

const fresh=(seed=1)=>newJourney(prepareRun(drawApplicant(seed)));
const ready=(seed=1,route='topic')=>readUntil(fresh(seed),'filing',{route});
const ids=s=>shortlist(s).map(x=>x.school.id);
const edit=(s,mode,school,value)=>editSchoolPlan(s,scene(s),{turn:scene(s).token,mode,school},value);
function customize(seed,id,count) {
  let s=ready(seed);
  if(!ids(s).includes(id)) s=edit(s,'swap',ids(s)[0],id);
  s=edit(s,'dream',id);
  while(ids(s).length>count) s=edit(s,'swap',ids(s).findLast(x=>x!==id),'remove');
  return s;
}
function finish(flow) {
  let step;
  do step=flow.next(); while(!step.done);
  return step.value;
}
const delegate=s=>finish(delegateApplications(s,scene(s).token));

test('both presets still have six schools, and every catalog school can be targeted in a single change',()=>{
  const readyLists=['topic','rent'].map(route=>ready(11,route));
  assert.notDeepEqual(ids(readyLists[0]),ids(readyLists[1]));
  for(const s of readyLists) {
    const route=schoolRoute(s);
    const original=structuredClone(s);
    assert.deepEqual(shortlist(s),presetSchools(s,route.choice));
    assert.equal(ids(s).length,6);
    assert.equal(schoolCandidates(s,route.choice).length,schools.length);
    assert.equal(dreamSchool(s),null);
    for(const {id} of schools) {
      const after=ids(s).includes(id)?s:edit(s,'swap',ids(s)[0],id);
      const marked=edit(after,'dream',id);
      assert.equal(dreamSchool(marked),id);
      assert.ok(ids(marked).includes(id));
      assert.ok(validRun(marked));
      assert.equal(marked.rng,s.rng);
      assert.equal(marked.player.stats.money,s.player.stats.money);
      assert.deepEqual(edit(marked,'reset'),s);
    }
    assert.deepEqual(s,original);
  }
  assert.equal(readyLists[0].journey.pages.at(-1).kind,'route');
});

test('one to six unique choices, no stale edits, and replacing a favorite does not transfer the star',()=>{
  const s=ready();
  const options=ids(s);
  const favorite=edit(s,'dream',options[1]);
  assert.deepEqual(edit(favorite,'dream',options[1]),s);
  const swapped=edit(favorite,'swap',options[1],'state');
  assert.equal(dreamSchool(swapped),null);
  const removed=edit(swapped,'swap','state','remove');
  assert.equal(ids(removed).length,5);
  assert.throws(()=>edit(removed,'add',null,options[0]));
  const added=edit(removed,'add',null,'stanfurd');
  assert.equal(ids(added).at(-1),'stanfurd');
  assert.throws(()=>edit(added,'add',null,'state'));
  assert.throws(()=>edit(added,'swap',options[0],'nowhere'));
  assert.throws(()=>edit(added,'dream','state'));
  assert.throws(()=>edit(added,'nope',options[0]));
  assert.throws(()=>editSchoolPlan(added,scene(added),{turn:'stale',mode:'reset'}));
  assert.throws(()=>edit(pick(added,'send'),'dream','stanfurd'));
  assert.throws(()=>edit(start(1),'dream','stanfurd'));
  const one=customize(1,'state',1);
  assert.throws(()=>edit(one,'swap','state','remove'));
  for(const bad of [{ids:[]},{ids:Array(1),dream:null},{ids:['state','state'],dream:null},
    {ids:[...options,'state'],dream:null},{ids:['state'],dream:'stanfurd'},{ids:['imaginary'],dream:null}]) {
    assert.equal(validSchoolPlan(bad),false);
    assert.throws(()=>pick(readUntil(fresh(),'route'),'topic',{schoolPlan:bad}));
    const saved=structuredClone(one);
    schoolRoute(saved).schoolPlan=bad;
    assert.equal(validRun(saved),false);
  }
});

test('the quote, research, paid applications, inbox and interview automation all use the edited list',()=>{
  for(let n=1;n<=6;n++) {
    const s=customize(n,n%2?'state':'stanfurd',n);
    assert.equal(filingFee(s),'Up to $'+(n*90+75));
    const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
    assert.equal(saveRun(storage,s,emptyMeta()).error,null);
    const loaded=loadSave(storage).run;
    assert.deepEqual(ids(loaded),ids(s));
    assert.equal(dreamSchool(loaded),dreamSchool(s));
    const after=delegate(loaded);
    assert.ok(validRun(after));
    assert.deepEqual(after.applications.map(a=>a.schoolId),ids(s));
    assert.deepEqual(Object.keys(after.prep.researched).sort(),ids(s).sort());
    assert.equal(scene(after).kind,'letters');
    assert.ok(after.applications.every(a=>!a.opened));
    const filed=after.journey.pages.find(x=>x.kind==='filing');
    assert.equal(filed.paid,loaded.player.stats.money-after.player.stats.money);
    assert.ok([0,n*90,n*90+75].includes(filed.paid));
    let manual=loaded;
    for(const p of after.journey.pages.slice(loaded.journey.pages.length)) {
      manual=pick(manual,p.choice);
      delete p.delegated;
    }
    assert.deepEqual(after,manual);
  }
});

test('the dream school gets more attention but the others lose a little, and the result waits for its own envelope',()=>{
  const s=ready(11),id=ids(s)[1];
  const plain=readUntil(s,'letters');
  const marked=edit(s,'dream',id);
  const sealed=delegate(marked);
  const odds=(state,index)=>admissionChance(state,shortlist(state)[index].school,state.applications[index]);
  assert.ok(odds(plain,1)<odds(sealed,1));
  assert.ok(odds(plain,0)>odds(sealed,0));
  const other=pick(sealed,'one');
  const first=other.journey.pages.at(-1);
  assert.equal(first.dreamResult,undefined);
  assert.doesNotMatch(letterReceipt(other,first),/★/);
  const opened=pick(other,'one');
  const p=opened.journey.pages.at(-1);
  assert.equal(p.dreamResult,p.result);
  assert.match(letterReceipt(opened,p),/★ Cornbelt/);
  const packet=pick(sealed,'all');
  const all=packet.journey.pages.at(-1);
  assert.equal(all.dreamResult,p.result);
  assert.match(letterReceipt(packet,all),/★ Cornbelt/);
});

test('retry and yearbook preserve the first year’s dream, and an offered dream school gets first place',()=>{
  const readyOne=customize(1,'state',1);
  const first=pick(delegate(readyOne),'all');
  assert.equal(scene(first).kind,'again');
  const opened=first.journey.pages.at(-1);
  const receipt=letterReceipt(first,opened);
  const again=pick(first,'next');
  assert.equal(dreamSchool(again),null);
  assert.equal(dreamSchool(again,false),'state');
  const second=edit(pick(again,'rent'),'dream','yail');
  assert.equal(dreamSchool(second),'yail');
  assert.equal(letterReceipt(second,opened),receipt);
  assert.match(preparationReceipt(second,schoolRoute(second,false)),/Midwestish State/);
  const end=readUntil(delegate(second),'end');
  const at=end.journey.pages.findIndex(p=>p.kind==='letters' && p.again);
  const back=finish(rewind(end,0,at));
  assert.equal(scene(back).kind,'letters');
  assert.equal(dreamSchool(back,false),'state');
  assert.equal(dreamSchool(back),'yail');
  assert.deepEqual(ids(back),ids(second));
  assert.ok(back.journey.pages.at(-1).delegated);
  const offer=pick(delegate(customize(3,'state',3)),'all');
  assert.equal(scene(offer).kind,'offer');
  assert.equal(scene(offer).options[0].id,'state');
  assert.match(chapterView(offer,scene(offer)).labels.state[0],/★ Midwestish State/);
});
