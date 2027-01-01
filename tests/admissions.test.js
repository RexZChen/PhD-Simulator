import test from 'node:test';
import assert from 'node:assert/strict';
import { schoolName } from '../src/i18n/companies.js';
import { familyName } from '../src/i18n/people.js';
import { createRun, drawApplicant, mailBody } from '../src/engine/state.js';
import { schools } from '../src/data/catalog.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { cycleComplete } from '../src/engine/apply.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { chapterView, chapterDate, consequence } from '../src/ui/chapter.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const start=(seed,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const last=s=>s.journey.pages.at(-1);
const view=s=>chapterView(s,journeyMoment(s));
const through=(s,kind,choices={})=>{
  for(let i=0;i<42;i++) {
    const m=journeyMoment(s);
    assert.ok(validRun(s),m.kind);
    if(m.kind===kind) return s;
    assert.ok(m.kind!=='offer' || m.options[0].id==='wait',`Unexpected enrolment before ${kind}`);
    assert.ok(m.options.length,`Unexpected ${m.kind} before ${kind}`);
    s=choosePage(s,choices[m.kind]??m.options[0].id);
  }
  assert.fail('Applications never resolved');
};

test('the first reader notices the real background, without revealing private traits or future outcomes',()=>{
  try {
    for (const language of ['zh','en']) {
      setAppLanguage(language);
      const comments=new Set();
      for (const seed of [1,4,6,7,12]) {
        const opening=start(seed);
        const initial=view(opening);
        assert.match(initial.body,language==='zh'?/手头 \$/:/on hand/);
        const draft=choosePage(opening,'topic');
        const writer=choosePage(draft,'friend');
        comments.add(view(draft).body);
        for(const page of [opening,draft,writer]) {
          const before=structuredClone(page),copy=view(page);
          assert.doesNotMatch(copy.body,/last evening|deadline|截止|undefined/);
          assert.deepEqual(page,before);
          Object.assign(before.player.profile,{firstGen:'no',fear:'letdown',household:'kids',dealbreaker:'money'});
          for(const faculty of before.advisors) faculty.openings=0;
          for(const ref of before.prep.letters) Object.assign(ref,{strength:1,reliability:0,status:'late'});
          assert.deepEqual(view(before),copy);
          if (last(page)) assert.equal(consequence(page,last(page)),consequence(before,last(before)));
        }
        for(const option of journeyMoment(writer).options) {
          assert.ok(view(writer).labels[option.id][0].includes(familyName(option.detail.name)));
        }
      }
      assert.equal(comments.size,5);
      const old=enterJourney(prepareRun(createRun(5,{background:'changer'})));
      assert.match(view(old).body,language==='zh'?/以前的同事/:/old field/);
    }
  } finally {setAppLanguage('en');}
});

test('the shortlist and the chosen reference carry through to real submissions in both languages',()=>{
  const first=start(1);
  const rent=choosePage(first,'rent');
  const topic=choosePage(first,'topic');
  const filed=choosePage(choosePage(rent,'specific'),'rec-0');
  const margin=x=>x.stipend-x.rent;
  const best=filed.applications.map(a=>schools.find(x=>x.id===a.schoolId)).sort((a,b)=>margin(b)-margin(a))[0];
  const writer=choosePage(topic,'reread');
  const cases=['rec-0','rec-3'].map(id=>choosePage(writer,id));
  const contact=s=>s.prep.letters.find(l=>l.id===last(s).choice);
  assert.deepEqual(cases.map(s=>contact(s).status),['late','on time']);
  try {
    for(const language of ['en','zh']) {
      setAppLanguage(language);
      const home=consequence(rent,last(rent));
      assert.ok(home.includes(schoolName(best.name)));
      assert.ok(home.includes(margin(best).toLocaleString('en-US')));
      const labs=consequence(topic,last(topic));
      assert.ok(cases[0].applications.some(a=>{
        const faculty=first.advisors.find(w=>w.id===a.poiId);
        return faculty.topic===first.player.profile.topic && labs.includes(familyName(faculty.name));
      }));
      for (const [i,s] of cases.entries()) {
        const note=consequence(s,last(s));
        assert.ok(note.includes(familyName(contact(s).name)));
        assert.match(note,i===0?/late|迟到/:/reminder|催信/);
        assert.match(note,/6 applications|寄出 6 份申请/);
        assert.ok(note.length<=(language==='en'?132:54));
        assert.ok(validRun(s));
      }
    }
  } finally {setAppLanguage('en');}
});

test('a later cycle keeps the original letter receipt and never pretends to collect another one',()=>{
  const first=through(start(26),'again');
  const writer=first.journey.pages.find(p=>p.kind==='writer');
  const second=choosePage(first,'next');
  const filed=choosePage(second,'rent');
  assert.equal(last(filed).key,'route1');
  assert.equal(last(filed).value,6);
  try {
    for(const language of ['zh','en']) {
      setAppLanguage(language);
      const name=familyName(first.prep.letters.find(l=>l.id===writer.choice).name);
      assert.match(view(second).body,/password|密码/);
      assert.ok(consequence(first,writer).includes(name));
      assert.equal(consequence(first,writer),consequence(filed,writer));
      assert.ok(!consequence(filed,last(filed)).includes(name));
      assert.match(consequence(filed,last(filed)),/6 applications|寄出 6 份申请/);
    }
  } finally {setAppLanguage('en');}
});

test('route, statement, letter and answers each reach the actual admissions file',()=>{
  const base=through(start(1),'interview');
  const schools=s=>s.applications.map(a=>a.schoolId);
  const odds=s=>s.applications.map(a=>a.chance);
  const cheaper=through(start(1),'letters',{route:'rent'});
  assert.notDeepEqual(schools(base),schools(cheaper));
  for(const choices of [{statement:'friend'},{statement:'reread'},{writer:'rec-5'}]) {
    const alt=through(start(1),'letters',choices);
    assert.deepEqual(schools(alt),schools(base));
    assert.notDeepEqual(odds(alt).slice(0,4),odds(base).slice(0,4));
    if(choices.writer) assert.ok(alt.prep.letters.find(l=>l.id===choices.writer).asked);
    else assert.ok(alt.prep.sopSteps.includes(choices.statement));
  }
  let close=base;
  for(let i=0;i<3;i++) close=choosePage(close,journeyMoment(close).options[0].id);
  const {app}=journeyMoment(close).info;
  const chance=choice=>choosePage(close,choice).applications.find(a=>a.schoolId===app.schoolId).chance;
  assert.ok(chance('style')>chance('none'));
});

test('the first interview stays manual even at speed, subsequent calls reuse only matching questions',()=>{
  const first=through(start(4,'quick'),'reuse');
  const {app,repeated}=journeyMoment(first).info;
  const original=first.journey.pages.filter(p=>p.kind==='interview');
  assert.equal(original.length,4);
  assert.ok(repeated.length>0 && repeated.length<app.interview.qs.length);
  const auto=through(choosePage(first,'same'),'letters');
  const manual=through(choosePage(first,'manual'),'letters');
  const asked=s=>s.journey.pages.filter(p=>p.kind==='interview' && p.ref===app.schoolId);
  assert.deepEqual(asked(manual).map(p=>p.key),app.interview.qs);
  assert.deepEqual(asked(auto).map(p=>p.key),app.interview.qs.filter(id=>!original.some(p=>p.key===id)));
  assert.deepEqual(auto.applications,manual.applications);
  assert.equal(auto.rng,manual.rng);
});

test('a rescinded seat never erases the original letter, leaks early, or remains signable at the desk',()=>{
  const packet=through(start(4),'letters');
  const all=choosePage(packet,'all');
  const m=journeyMoment(all);
  assert.equal(m.kind,'correction');
  assert.equal(m.key,'seat');
  const {schoolId,poiId}=m.info.app;
  assert.equal(m.info.app.status,'withdrawn');
  assert.ok(!all.offers.includes(schoolId));
  assert.equal(m.info.app.letter.kind,'accept');
  assert.equal(all.offers.length,2);
  assert.match(consequence(all,last(all)),/^3 admitted/);
  let oneByOne=packet;
  for(let n=packet.applications.length;n>0;n--) {
    oneByOne=choosePage(oneByOne,n===1?'all':'one');
  }
  assert.equal(journeyMoment(oneByOne).kind,'correction');
  assert.deepEqual(oneByOne.applications,all.applications);
  assert.deepEqual(oneByOne.offers,all.offers);
  assert.equal(oneByOne.rng,all.rng);
  const opened=oneByOne.journey.pages.find(p=>p.kind==='letters' && p.ref===schoolId);
  assert.equal(opened.result,'admitted');
  assert.match(consequence(oneByOne,opened),/admitted/);
  const firstOnly=choosePage(packet,'one');
  assert.ok(firstOnly.offers.includes(schoolId));
  assert.equal(journeyMoment(firstOnly).kind,'letters');
  const left=choosePage(all,'release');
  assert.equal(journeyMoment(left).kind,'offer');
  assert.deepEqual(left.offers,all.offers);
  leaveJourney(left);
  assert.throws(()=>dispatch(left,{type:'ENROLL',id:poiId}));
});

test('April funding can disappear, and a different appeal can restore a different source of support',()=>{
  const s=through(start(47),'correction');
  const scene=journeyMoment(s);
  assert.equal(scene.key,'april');
  const {app}=scene.info;
  const [march,april]=s.journey.pages.filter(p=>p.kind==='letters');
  assert.match(chapterDate(s,march),/Mar/);
  assert.match(chapterDate(s,april),/Apr/);
  assert.match(consequence(s,march),/2 waitlisted/);
  assert.match(consequence(s,april),/1 admitted · 0 waitlisted · 1 rejected/);
  assert.equal(app.letter.kind,'waitlistYes');
  assert.equal(app.letter.fundingId,'TA');
  const denied=choosePage(s,'chair');
  assert.ok(cycleComplete(denied));
  assert.equal(journeyMoment(denied).kind,'again');
  assert.match(consequence(denied,last(denied)),/clicking sooner/);
  const second=choosePage(denied,'next');
  assert.equal(second.flags.secondCycle,true);
  assert.equal(second.applications.length,0);
  assert.match(consequence(second,march),/2 waitlisted/);
  assert.match(consequence(second,april),/1 admitted/);
  const restored=choosePage(s,'lab');
  assert.equal(last(restored).result,'RA');
  const real=restored.applications.find(a=>a.schoolId===app.schoolId);
  assert.equal(real.funding,'RA');
  assert.equal(real.letter.fundingId,'TA');
  assert.equal(restored.offers.filter(id=>id===app.schoolId).length,1);
  const enrolled=choosePage(restored,app.schoolId);
  assert.equal(enrolled.program.id,app.schoolId);
  assert.equal(enrolled.ta,false);
  assert.ok(validRun(enrolled));
  const before=structuredClone(s);
  try {
    setAppLanguage('zh');
    assert.match(view(s).body,/十四分钟/);
    assert.match(consequence(denied,last(denied)),/早点按下/);
    assert.match(mailBody(restored,restored.inbox[0]),/助研岗/);
    assert.match(consequence(second,march),/候补 2 所/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
});

test('a replacement teaching appointment becomes a real teaching load, even in fast mode',()=>{
  const s=through(start(72,'quick'),'correction');
  const approved=choosePage(s,'chair');
  assert.equal(last(approved).result,'TA');
  const enrolled=choosePage(approved,approved.offers[0]);
  assert.ok(enrolled.ta);
  assert.ok(enrolled.flags.extraTA);
  assert.ok(validRun(enrolled));
});

test('an all-rejection cycle can recover, while two empty rounds end with no phantom advisor',()=>{
  const first=through(start(26),'again');
  assert.ok(first.applications.every(a=>a.status==='rejected' && a.opened));
  const next=through(choosePage(first,'next'),'offer');
  assert.equal(next.flags.secondCycle,true);
  assert.ok(next.offers.length);
  assert.equal(next.journey.pages.filter(p=>p.kind==='writer').length,1);
  assert.deepEqual(next.prep.letters,first.prep.letters);
  const lost=through(start(89),'end');
  assert.equal(lost.ending.id,'no_offer');
  assert.equal(lost.advisor,null);
  assert.equal(lost.journey.pages.filter(p=>p.kind==='again').length,2);
  assert.ok(validRun(lost));
  assert.match(view(lost).body,/Two cycles/);
  try {
    setAppLanguage('zh');
    assert.match(view(lost).body,/两轮/);
  } finally {setAppLanguage('en');}
});

test('a later rejection recalls the April offer without rewriting the fourteen minutes it lasted',()=>{
  const lost=through(start(131),'end');
  const correction=lost.journey.pages.find(p=>p.kind==='correction');
  assert.equal(correction.key,'april');
  assert.equal(correction.again,false);
  assert.ok(lost.flags.secondCycle);
  assert.equal(lost.ending.id,'no_offer');
  assert.match(view(lost).body,/fourteen minutes/);
  const mail=lost.inbox.find(m=>m.decision?.schoolId===correction.ref && m.decision.letter.kind==='waitlistYes');
  assert.equal(mail.decision.letter.fundingId,'TA');
  try {
    setAppLanguage('zh');
    assert.match(view(lost).body,/十四分钟/);
  } finally {setAppLanguage('en');}
});
