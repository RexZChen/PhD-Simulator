import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, drawApplicant, finish, mailBody, log } from '../src/engine/state.js';
import { dispatch, prepareRun } from '../src/engine/game.js';
import { nextStep, unopenedDecisions } from '../src/engine/apply.js';
import { lineLength, nightWait, nightLine, nightMessage, validNightLine } from '../src/engine/nightline.js';
import { emptyMeta, saveRun, loadSave, validRun } from '../src/engine/save.js';
import { exportBackup, previewBackup } from '../src/engine/backup.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { pocket, nightEnding, pinnedTranscript } from '../src/ui/pocket.js';
import { lines, personalFile } from '../src/data/nightline.js';
import { avatar } from '../src/ui/avatars.js';

const reply = (s, answer, index = s.nightLine?.length || 0) => dispatch(s, { type: 'NIGHT_REPLY', answer, index });
const prep = (s, id, target) => dispatch(s, { type:'PREP', id, target });
const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) || null, setItem: (k,v) => data.set(k,v) };
};
function enrolled(s) {
  const a = s.advisors[1];
  s.phase = 'admissions';
  s.offers = [a.schoolId];
  s.applications = [{ schoolId:a.schoolId, poiId:a.id, status:'admitted', funding:'RA', opened:true }];
  return dispatch(s, { type:'ENROLL', id:a.id });
}

test('blind draws populate the personal scenes deterministically without filling skipped questionnaire answers', () => {
  const seen = new Set();
  for (let seed=0; seed<60; seed++) {
    const s = drawApplicant(seed), profile = s.player.profile;
    assert.deepEqual(drawApplicant(seed).player,s.player);
    for (const [k,v] of Object.entries(personalFile)) assert.ok(v[profile[k]]);
    if (profile.whyHere === 'visa') assert.equal(profile.international,true);
    assert.doesNotMatch(avatar(s.player.name),/undefined/);
    seen.add(nightLine(s));
  }
  assert.equal(seen.size,lines.length);
  assert.equal(createRun(5,{ whyHere:'skip' }).player.profile.whyHere,null);
});

test('pinned moments reference nonroutine history across saves, with no turn or roll cost', () => {
  let s = prepareRun(drawApplicant(205));
  const start = s.history.length;
  for (const text of ['<i>October</i>', 'First letter', 'December', 'March']) log(s,text);
  log(s,'Rent',true);
  const pin = i => dispatch(s,{ type:'PIN_MOMENT', index:start+i });
  const before = structuredClone(s);
  for (const i of [2,0,1]) s = pin(i);
  assert.deepEqual({ ...s, pinnedMoments:undefined },{ ...before, pinnedMoments:undefined });
  assert.throws(()=>pin(3));
  assert.throws(()=>pin(4));
  assert.throws(()=>pin(-100));
  assert.equal(validRun({ ...s, pinnedMoments:[start,start] }),false);
  assert.equal(validRun({ ...s, pinnedMoments:[start+4] }),false);
  const store = memory();
  assert.equal(saveRun(store,s,emptyMeta()).error,null);
  s = loadSave(store).run;
  assert.match(pinnedTranscript(s),/&lt;i&gt;October&lt;\/i&gt;[\s\S]+First letter[\s\S]+December/);
  finish(s,'no_offer','Done','Done');
  s = pin(0);
  s = pin(3);
  assert.doesNotMatch(pinnedTranscript(s),/&lt;i&gt;October|Rent/);
  assert.match(pinnedTranscript(s),/March/);
});

test('a waitlist keeps separate March and April letters and the April result stays sealed', () => {
  for (const rng of [0,1]) {
    let s = prepareRun(drawApplicant(51));
    const a = s.advisors[1], id = a.schoolId;
    s.phase = 'interviews';
    s.applications = [{schoolId:id,poiId:a.id,status:'under review',chance:-1}];
    s = dispatch(s,{type:'DECISIONS'});
    Object.assign(s.applications[0],{status:'waitlisted',waitlisted:true});
    s = dispatch(s,{type:'OPEN_DECISION',id});
    assert.match(pocket(s,{}),/data-action="wait-april"/);
    s.rng = rng;
    s = dispatch(s,{type:'WAIT_APRIL'});
    assert.equal(unopenedDecisions(s).length,1);
    assert.equal(s.inbox[0].decision,undefined);
    assert.equal(s.inbox[1].decision.letter.kind,'waitlist');
    assert.throws(()=>dispatch(s,{type:'CLOSE_CYCLE'}));
    s = dispatch(s,{type:'OPEN_DECISION',id});
    assert.equal(s.inbox[0].decision.letter.kind, rng ? 'waitlistNo' : 'waitlistYes');
    assert.equal(s.inbox[1].decision.letter.kind,'waitlist');
    assert.equal(validRun(s),true);
  }
});

test('each Night Line branch has two localized choices, a receipt and a different callback', () => {
  for (const seed of [0,1,2]) {
    const s = prepareRun(drawApplicant(seed));
    function visit(index) {
      if (index >= lineLength) return;
      const msg = nightMessage(s,index);
      assert.equal(msg.choices.length,2);
      for (const pair of [msg.body,...msg.choices.flatMap(c=>[c.label,c.receipt])]) {
        assert.match(pair[0],/[a-z]/i);
        assert.match(pair[1],/[\u4e00-\u9fff]/);
      }
      const next = [];
      for (const answer of [0,1]) {
        s.nightLine.push({ answer });
        if (index+1<lineLength) next.push(nightMessage(s,index+1).body);
        visit(index+1);
        s.nightLine.pop();
      }
      if (next.length) assert.notDeepEqual(next[0],next[1]);
    }
    s.nightLine = [];
    visit(0);
  }
});

test('the first message waits for the draft, then enrollment, projects, decisions and exams', () => {
  let s = prepareRun(drawApplicant(4));
  const rng = s.rng;
  s = reply(s,0);
  assert.equal(s.rng,rng);
  assert.throws(()=>reply(s,0));
  s = prep(s,'sop_draft');
  assert.equal(nightWait(s),null);
  assert.throws(()=>reply(s,1,0));
  s = reply(s,1);
  assert.throws(()=>reply(s,0));
  s = enrolled(s);
  s = reply(s,0);
  assert.throws(()=>reply(s,1));
  s.month = 1;
  assert.ok(nightWait(s));
  s = dispatch(s,{ type:'START_PROJECT' });
  assert.equal(nightWait(s),null);
  s = reply(s,1);
  s.month = 3;
  assert.ok(nightWait(s));
  s.counts.rejected = 1;
  s = reply(s,0);
  s.counts.accepted = 1;
  assert.match(nightMessage(s,4).body[0],/rejection/);
  for (const month of [24,36,48]) {
    s.month = month;
    s = reply(s,0);
  }
  assert.equal(s.nightLine.length,lineLength);
  assert.ok(validRun(s));
  assert.throws(()=>reply(s,1));
  finish(s,'master','Done','Done');
  assert.match(nightEnding(s),/package/);
  assert.throws(()=>reply(s,0));
});

test('old saves, backups and bilingual transcripts preserve the branch and actual capped rewards', () => {
  const store = memory();
  const old = prepareRun(drawApplicant(0));
  old.player.stats.confidence = 99;
  assert.ok(validRun(old));
  const s = reply(old,0);
  assert.equal(s.nightLine[0].delta.confidence,1);
  const {meta,error} = saveRun(store,s,emptyMeta());
  assert.equal(error,null);
  assert.deepEqual(meta.nightItems,[0]);
  const loaded = loadSave(store);
  assert.deepEqual(loaded.run.nightLine,s.nightLine);
  assert.deepEqual(saveRun(store,loaded.run,loaded.meta).meta.nightItems,[0]);
  const backup = exportBackup(store,loaded.run,loaded.meta);
  assert.ok(!previewBackup(backup.text).error);
  try {
    setAppLanguage('zh');
    assert.match(pocket(loaded.run,{pocketTab:'night'}),/基金申请版/);
  } finally { setAppLanguage('en'); }
  assert.match(pocket(loaded.run,{pocketTab:'night'}),/grant English/);
  assert.ok(!validNightLine([{ ...s.nightLine[0], answer: 9 }]));
  assert.ok(!validNightLine([{ ...s.nightLine[0], delta:{ money:5 } }]));
  assert.throws(()=>reply({ ...old, stage:'report' },1));
});

test('zero energy can still get a required letter and the fee email matches the charge', () => {
  let s = prepareRun(createRun(45));
  s.player.stats.energy = 0;
  assert.equal(nextStep(s).id,'letters');
  const hope = s.player.stats.hope;
  s = prep(s,'letter_ask','rec-0');
  assert.equal(s.player.stats.hope,hope-4);
  assert.throws(()=>prep(s,'letter_ask','rec-1'));
  s = prep(s,'proceed');
  assert.match(mailBody(s,s.inbox[0]),/\$90/);
  const poi = s.advisors[0];
  const before = { ...s.player.stats };
  s = dispatch(s,{ type:'APPLY', schoolId:poi.schoolId, poiId:poi.id, effort:'generic', contact:true });
  assert.equal(s.applications[0].contact,false);
  assert.equal(s.player.stats.energy,before.energy-4);
  assert.equal(s.player.stats.money,before.money-90);
});

test('sealed denials survive until opened, with no count in history and a permanent letter in Mail', () => {
  let s = prepareRun(createRun(32));
  const a = s.advisors[0];
  s.phase = 'interviews';
  s.applications = [{ schoolId:a.schoolId, poiId:a.id, effort:'generic', chance:-1, status:'under review' }];
  s = dispatch(s,{type:'DECISIONS'});
  assert.equal(unopenedDecisions(s).length,1);
  assert.doesNotMatch(pocket(s,{pocketTab:'record'}),/0 offer|reject/i);
  assert.throws(()=>dispatch(s,{type:'CLOSE_CYCLE'}));
  s = dispatch(s,{type:'OPEN_DECISION', id:a.schoolId});
  assert.equal(nextStep(s).action,'close-cycle');
  s = dispatch(s,{type:'CLOSE_CYCLE'});
  assert.equal(s.phase,'prep');
  assert.equal(s.inbox.find(m=>m.decision).decision.letter.kind,'reject');
});

test('the first caller can actually become a collaborator, with fractional stats safe to save', () => {
  let s = enrolled(reply(prep(reply(prepareRun(drawApplicant(7)),1),'sop_draft'),0));
  s = reply(s,1);
  s.month = 2;
  s = reply(s,0);
  s.month = 12;
  s.player.stats.confidence = 27.93870288527344;
  const anonymous = reply(s,0);
  assert.ok(!anonymous.contacts?.some(c=>c.where === 'nightLine'));
  s = reply(s,1);
  assert.equal(s.nightLine.at(-1).delta.confidence,5);
  assert.ok(validRun(s));
  const person = s.contacts.find(c=>c.where === 'nightLine');
  assert.equal(person.kind,'student');
  assert.ok(pocket(s,{pocketTab:'night'}).includes('net:'+person.id));
  s = dispatch(s,{type:'NET_TALK',id:person.id});
  assert.equal(s.contacts.find(c=>c.id === person.id).talks,1);
  assert.throws(()=>reply(s,1,4));
});

test('declining the last offer leaves a real path out, even with no guidance', () => {
  let s = prepareRun(drawApplicant(3));
  const advisor = s.advisors[1];
  s.phase = 'admissions';
  s.offers = [advisor.schoolId];
  s.applications = [{schoolId:advisor.schoolId, poiId:advisor.id, opened:true, status:'admitted'}];
  assert.throws(()=>dispatch(s,{type:'CLOSE_CYCLE'}));
  s = dispatch(s,{type:'ANSWER_OFFER',id:advisor.schoolId,yes:false});
  assert.equal(nextStep(s).action,'close-cycle');
  s = dispatch(s,{type:'CLOSE_CYCLE'});
  assert.equal(s.phase,'prep');
});

test('a note survives backup and belongs to exactly one new file, even after reload', async () => {
  const { deliverDeskNote, leaveDeskNote, validDeskNote } = await import('../src/engine/nightline.js');
  const meta = emptyMeta(), old = prepareRun(createRun(5,{name:'<Test>'})), store = memory();
  leaveDeskNote(old,meta,2);
  assert.equal(meta.nextNote,undefined);
  finish(old,'master','Done','Done');
  leaveDeskNote(old,meta,2);
  assert.ok(validDeskNote(meta.nextNote));
  assert.ok(!validDeskNote({id:3,from:'Nobody'}));
  const result = saveRun(store,old,meta);
  assert.equal(result.error,null);
  assert.ok(!previewBackup(exportBackup(store,old,result.meta).text).error);
  const restored = loadSave(store);
  let next = prepareRun(drawApplicant(4));
  deliverDeskNote(next,restored.meta);
  assert.equal(restored.meta.nextNote,undefined);
  assert.match(pocket(next,{pocketTab:'record'}),/&lt;Test&gt;/);
  const hope = next.player.stats.hope;
  next = dispatch(next,{type:'KEEP_NOTE'});
  assert.equal(next.player.stats.hope,hope+3);
  assert.throws(()=>dispatch(next,{type:'KEEP_NOTE'}));
  const third = prepareRun(drawApplicant(8));
  deliverDeskNote(third,restored.meta);
  assert.equal(third.deskNote,undefined);
});
