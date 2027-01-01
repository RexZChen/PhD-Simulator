import test from 'node:test';
import assert from 'node:assert/strict';
import { areas,areaOf,idsIn,metroNames,matchesSchool } from '../src/data/school-map.js';
import { states,pins } from '../src/data/us-map.js';
import { campusTowns } from '../src/data/campus-towns.js';
import { schools } from '../src/data/catalog.js';
import { schoolName } from '../src/i18n/companies.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { loadLanguage,t } from '../src/i18n/index.js';
import { metroArt,metroPin } from '../src/ui/metro-maps.js';
import { schoolMapButton } from '../src/ui/school-atlas.js';
import { drawApplicant } from '../src/engine/state.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { readUntil,scene,pick } from './reader-helpers.js';
import { schoolCandidates,shortlist,editSchoolPlan } from '../src/engine/school-list.js';
import { delegateApplications } from '../src/engine/application-pass.js';
import { saveRun,emptyMeta,validRun,loadSave } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';

const filing=readUntil(newJourney(prepareRun(drawApplicant(11))),'filing');
const search=q=>schools.filter(sc=>matchesSchool(sc,schoolName(sc.name,'zh'),q)).map(s=>s.id);
const edit=(s,mode,school,value)=>editSchoolPlan(s,scene(s),{turn:scene(s).token,mode,school},value);
function submit(s) {
  const gen=delegateApplications(s,scene(s).token);
  let frame=gen.next();
  while(!frame.done) frame=gen.next();
  return frame.value;
}
test('100 real application targets have separate pins in 50 states plus DC. Metro close-ups keep pins apart',()=>{
  assert.equal(schools.length,100);
  assert.equal(states.length,51);
  assert.deepEqual(states.map(a=>a[0]).sort(),Object.keys(areaOf).sort());
  assert.deepEqual(Object.keys(pins).sort(),schools.map(s=>s.id).sort());
  assert.deepEqual(Object.keys(areas).flatMap(a=>idsIn(a)).sort(),Object.keys(pins).sort());
  for(const [code,,d] of states) {
    assert.ok(Object.keys(pins).some(id=>campusTowns[id].state===code),code);
    assert.ok(/^M[\dL .,MZ-]+Z$/.test(d),code);
  }
  for(const [x,y] of Object.values(pins)) assert.ok(x>0 && x<975 && y>0 && y<610);
  for(const m of Object.keys(metroNames)) {
    const ids=idsIn('',m),coords=ids.map(id=>metroPin(m,id));
    assert.ok(ids.length>=2);
    assert.match(metroArt(m),/Sketch map/);
    for(const [i,[x,y]] of coords.entries()) {
      assert.ok(x>40 && x<960 && y>40 && y<560);
      for(const [a,b] of coords.slice(i+1)) assert.ok(Math.hypot(x-a,y-b)>115,m);
    }
  }
  assert.equal((schoolMapButton(filing).match(/data-lit=/g)||[]).length,6);
  assert.deepEqual(search('HI').sort(),['alohastate','hilo']);
  assert.deepEqual(search('阿拉斯加').sort(),['anchorage','fairbanks']);
  assert.equal(search('UC').length,10);
  assert.deepEqual(search('加州大学'),search('UC'));
  assert.equal(search('NYC').length,3);
  assert.equal(search('Boston').length,6);
  assert.equal(search('波士顿').length,6);
  assert.deepEqual(search('UCLA'),['uclost']);
  assert.deepEqual(search('Cambridge').sort(),['harvarsity','mitt']);
  assert.deepEqual(search('San Jose'),['sjsu']);
  assert.deepEqual(search('UAF'),['fairbanks']);
  for(const [id,standard,pun] of [
    ['mitt','麻省理工学院','麻省理工学猿'],
    ['stanfurd','斯坦福大学','斯坦福报大学'],
    ['uclost','加州大学洛杉矶分校','加州洛杉饥分校'],
    ['alohastate','夏威夷大学马诺阿分校','夏威夷码诺阿分校'],
    ['fairbanks','阿拉斯加大学费尔班克斯分校','阿拉斯加费尔班氪'],
  ]) {
    assert.ok(search(standard).includes(id),standard);
    assert.ok(search(pun).includes(id),pun);
  }
});

test('each mapped campus has its own two faculty and actual admissions file, with localized name and local joke',async()=>{
  const roster=schoolCandidates(filing,'topic');
  for(const {school,poi} of roster) {
    const faculty=filing.advisors.filter(a=>a.schoolId===school.id);
    assert.equal(faculty.length,2);
    assert.equal(poi.schoolId,school.id);
    assert.ok(faculty.every(a=>Number.isInteger(a.openings)));
    assert.ok(new Set(faculty.map(a=>a.name)).size===2);
  }
  for(let i=0;i<schools.length;i+=6) {
    const ids=schools.slice(i,i+6).map(s=>s.id);
    let s=filing;
    for(const id of ids) {
      const current=shortlist(s).map(x=>x.school.id);
      if(!current.includes(id)) s=edit(s,'swap',current.find(id=>!ids.includes(id)),id);
    }
    for(const {school} of shortlist(s)) if(!ids.includes(school.id)) s=edit(s,'swap',school.id,'remove');
    s=edit(s,'dream',ids[0]);
    assert.equal(s.rng,filing.rng);
    const filed=submit(s);
    assert.ok(validRun(filed));
    assert.deepEqual(filed.applications.map(a=>a.schoolId).sort(),ids.sort());
    assert.ok(filed.applications.every(a=>filed.advisors.find(x=>x.id===a.poiId)?.schoolId===a.schoolId));
    assert.ok(validRun(pick(filed,'one')));
  }
  await loadLanguage('zh');
  setAppLanguage('zh');
  try {
    for(const sc of schools) {
      assert.match(t(sc.tagline),/[\u4e00-\u9fff]/u,sc.id);
      assert.ok(search(schoolName(sc.name,'zh')).includes(sc.id),sc.id);
    }
  } finally {setAppLanguage('en');}
});

test('a saved pre-map shortlist can add Fairbanks without recasting anyone or redrawing letters',()=>{
  const old=structuredClone(filing);
  old.advisors=old.advisors.slice(0,64);
  const local=trialStorage();
  assert.ifError(saveRun(local,old,emptyMeta()).error);
  const {run:restored,error}=loadSave(local);
  assert.ifError(error);
  assert.equal(restored.rng,old.rng);
  assert.deepEqual(restored.advisors.slice(0,64),old.advisors);
  assert.deepEqual(restored.advisors,filing.advisors);
  const s=edit(restored,'swap',shortlist(restored)[0].school.id,'fairbanks');
  assert.equal(submit(s).applications[0].schoolId,'fairbanks');
});
