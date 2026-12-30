import test from 'node:test';
import assert from 'node:assert/strict';
import { start,readUntil,scene,pick } from './reader-helpers.js';
import { corroboration,fileSteps } from '../src/engine/applicant.js';
import { admissionChance } from '../src/engine/apply.js';
import { canDelegate,delegateApplications } from '../src/engine/application-pass.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { enterJourney,leaveJourney,newJourney } from '../src/engine/journey.js';
import { canDive,redraw } from '../src/engine/redraw.js';
import { emptyMeta,loadSave,saveRun,validRun } from '../src/engine/save.js';
import { drawApplicant } from '../src/engine/state.js';
import { shortlist } from '../src/engine/story.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { preparationView,preparationReceipt } from '../src/ui/admission-scenes.js';
import { applicantTrack } from '../src/ui/reader-progress.js';

const fresh=(seed=1)=>newJourney(prepareRun(drawApplicant(seed)));
const delegate=s=>{
  const flow=delegateApplications(s,scene(s).token);
  let step;
  do step=flow.next(); while(!step.done);
  return step.value;
};

test('a redraw preserves the prologue, with four documents before any fees or delegation',()=>{
  const opening=fresh();
  opening.deskNote={id:1,from:'Last student',kept:false};
  assert.equal(scene(opening).kind,'gift');
  const first=pick(opening,'leave');
  assert.ok(canDive(first));
  let s=redraw(first,scene(first).token,null,11);
  const startCash=s.player.stats.money;
  for(const kind of ['motivation','temper','temper','cv','statement','writer','route']) {
    const m=scene(s);
    assert.equal(m.kind,kind);
    assert.equal(canDelegate(s,m),false);
    assert.throws(()=>delegate(s));
    assert.doesNotMatch(applicantTrack(s,m),/journey-auto-apply/);
    s=pick(s,m.options[0].id);
    assert.equal(s.player.stats.money,startCash);
    assert.equal(s.applications.length,0);
    assert.equal(canDive(s),false);
    assert.ok(validRun(s));
  }
  assert.equal(scene(s).kind,'filing');
  assert.ok(canDelegate(s,scene(s)));
  assert.match(applicantTrack(s,scene(s)),/4 \/ 4/);
  const legacy=start(11);
  assert.equal(scene(legacy).kind,'route');
  const next=pick(legacy,'rent');
  assert.ok(canDelegate(next,scene(next)));
});

test('each background has a distinct CV and real references, with bilingual receipts and no hidden scores',()=>{
  const profiles=[[1,'proof'],[4,'switch'],[7,'lab'],[11,'shipped'],[12,'thesis']];
  for(const [seed,lead] of profiles) {
    const s=fresh(seed);
    const original=structuredClone(s);
    const prep=fileSteps(s);
    assert.deepEqual(prep.map(x=>x.kind),['motivation','cv','statement','writer','route','filing']);
    assert.deepEqual(prep[1].options.map(x=>x.id),['record','portfolio',lead]);
    const writers=prep[3].options;
    assert.equal(new Set(writers.map(x=>x.id)).size,3);
    for(const {id,detail} of writers) {
      assert.ok(s.prep.letters.includes(detail));
      assert.ok(!['rec-1','rec-2'].includes(id));
    }
    try {
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        for(const m of prep.slice(0,-1)) {
          const view=preparationView(s,m);
          assert.deepEqual(Object.keys(view.labels).sort(),m.options.map(x=>x.id).sort());
          assert.doesNotMatch(JSON.stringify(view),/undefined|reliability|strength|chance/);
          for(const {id} of m.options) {
            assert.ok(view.labels[id]);
            assert.ok(preparationReceipt(s,{kind:m.kind,choice:id}));
          }
        }
      }
    } finally {setAppLanguage('en');}
    assert.deepEqual(s,original);
  }
});

test('motivation and each document affect committee decisions or the six actual destinations',()=>{
  const s=fresh(4);
  for(const kind of ['motivation','cv','statement','writer','route']) {
    const before=readUntil(s,kind);
    const results=scene(before).options.map(({id})=>{
      const filed=readUntil(pick(before,id),s=>s.applications.length>0);
      assert.equal(filed.prep.letters.filter(l=>l.asked).length,3);
      if(kind==='writer') assert.ok(filed.prep.letters.find(l=>l.id===id).asked);
      if(kind==='statement') assert.ok(filed.prep.sopSteps.includes(id));
      return filed.applications;
    });
    const schools=results.map(files=>files.map(x=>x.schoolId).join());
    assert.equal(new Set(schools).size,kind==='route'?2:1);
    const chances=results.map(files=>files.map(x=>x.chance).join());
    assert.equal(new Set(chances).size,results.length,kind);
  }
});

test('a later letter can corroborate an earlier promise, even after switching to the desktop',()=>{
  const first=readUntil(fresh(5),'writer',{motivation:'teach',cv:'proof'});
  const names=preparationView(first,scene(first)).labels;
  assert.match(names['rec-4'][1],/teach/);
  assert.match(names['rec-3'][1],/lemma/);
  const s=readUntil(pick(first,'rec-4'),'letters');
  const writer=s.prep.letters.find(l=>l.id==='rec-4');
  const school=shortlist(s)[0].school;
  const application=s.applications.find(x=>x.schoolId===school.id);
  assert.equal(writer.status,'on time');
  assert.equal(corroboration(s,writer),'teach');
  for(const mode of ['reader','desktop']) {
    if(mode==='desktop') leaveJourney(s);
    const timely=admissionChance(s,school,application);
    const late=structuredClone(s);
    late.prep.letters.find(l=>l.id===writer.id).status='late';
    assert.ok(timely>admissionChance(late,school,application));
    const revised=structuredClone(s);
    revised.journey.pages.find(p=>p.kind==='cv').choice='portfolio';
    assert.notEqual(admissionChance(revised,school,application),timely);
  }
});

test('filing, waivers and interviews play identically by hand and by cat, including a reload',()=>{
  for(const seed of [1,4,11,13]) {
    const s=readUntil(fresh(seed),'filing',{route:seed===4?'rent':'topic'});
    const route=s.journey.pages.at(-1).choice;
    const target=shortlist(s,route).map(x=>x.school);
    assert.deepEqual(preparationView(s,scene(s)).body.split('\n'),target.map(x=>x.name));
    const result=delegate(s);
    assert.ok(validRun(result));
    assert.equal(scene(result).kind,'letters');
    assert.deepEqual(result.applications.map(x=>x.schoolId),target.map(x=>x.id));
    assert.ok(result.applications.every(x=>!x.opened));
    const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
    assert.equal(saveRun(storage,structuredClone(result),emptyMeta()).error,null);
    assert.deepEqual(loadSave(storage).run.journey.pages,result.journey.pages);
    const pages=result.journey.pages.slice(s.journey.pages.length);
    assert.equal(pages[0].paid,s.player.stats.money-result.player.stats.money);
    assert.ok(pages.every(x=>x.delegated));
    let manual=s;
    for(const p of pages) {
      manual=pick(manual,p.choice);
      delete p.delegated;
    }
    assert.deepEqual(result,manual);
  }
});

test('partial desktop files omit only existing documents and a retry asks only for a new list and submission',()=>{
  const initial=fresh();
  leaveJourney(initial);
  const draft=dispatch(initial,{type:'PREP',id:'sop_draft'});
  const asked=dispatch(draft,{type:'PREP',id:'letter_ask',target:'rec-3'});
  const resumed=enterJourney(asked);
  assert.deepEqual(fileSteps(resumed).map(x=>x.kind),['motivation','cv','route','filing']);
  const retry=pick(readUntil(fresh(16),'again'),'next');
  assert.deepEqual(fileSteps(retry).map(x=>x.key),['route1','filing1']);
  const ready=pick(retry,'rent');
  assert.ok(canDelegate(ready,scene(ready)));
  const next=delegate(ready);
  assert.equal(scene(next).kind,'letters');
  assert.equal(next.journey.pages.filter(p=>p.kind==='cv').length,1);
  assert.deepEqual(next.journey.pages.filter(p=>p.kind==='filing').map(p=>p.again),[false,true]);
  assert.ok(next.applications.every(a=>!a.opened));
});
