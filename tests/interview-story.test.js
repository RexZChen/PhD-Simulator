import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick,start } from './reader-helpers.js';
import { newJourney,leaveJourney,enterJourney } from '../src/engine/journey.js';
import { dispatch,prepareRun } from '../src/engine/game.js';
import { drawApplicant,say } from '../src/engine/state.js';
import { interviewStep } from '../src/engine/apply.js';
import { newInterview } from '../src/engine/interview-story.js';
import { canDelegate,delegateApplications } from '../src/engine/application-pass.js';
import { validRun,emptyMeta,saveRun,loadSave } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { rewind } from '../src/ui/rewind.js';
import { schools,skillNames } from '../src/data/catalog.js';
import { cards,cases,callbacks,closers,invites,validInterviewStory } from '../src/data/interview-story.js';

const fresh=seed=>newJourney(prepareRun(drawApplicant(seed)));
const invited=seed=>pick(readUntil(fresh(seed),'filing'),'send');
const first=s=>pick(s,scene(s).options[0].id);
const app=(s,id)=>s.applications.find(x=>x.schoolId===id);
const current=s=>scene(s).info.q;
const run=flow=>{
  let step;
  do step=flow.next(); while(!step.done);
  return step.value;
};
const reload=s=>{
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  const loaded=loadSave(storage);
  assert.equal(loaded.error,null);
  return loaded.run;
};

test('preparation follows the invitation and survives a bilingual transcript and reload',()=>{
  const first=invited(4);
  const second=readUntil(invited(6),'returnCall');
  for(const [run,key,variants] of [[first,'voice',invites],[second,'caller',callbacks]]) {
    const seen=new Set();
    for(const role of Object.keys(variants)) {
      const copy=structuredClone(run);
      const currentApp=scene(copy).info.app;
      const {interview}=currentApp;
      interview.story[key]=role;
      if(key==='caller') interview.qs.splice(-2,2,...variants[role]);
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        try {
          const options=current(copy).options;
          seen.add(options.map(o=>o.label).join('|'));
          for(const o of options) {
            const next=reload(pick(copy,o.id));
            const row=app(next,currentApp.schoolId).interview.questions.at(-1);
            assert.equal(say(next,row.you,row.i18nYou),o.label);
            assert.ok(current(next).options.some(q=>q.prepared));
          }
        }finally{setAppLanguage('en');}
      }
    }
    assert.equal(seen.size,2*Object.keys(variants).length);
  }
});

test('preparation and the first answer change the follow-up, and the same evidence can change a real check',()=>{
  const s=invited(4);
  const m=scene(s);
  assert.equal(m.kind,'interviewPrep');
  assert.deepEqual(m.options.map(x=>x.id),['slides','chalk','read']);
  assert.ok(current(s).options.every(o=>o.hint));
  assert.equal(current(s).total,2);
  assert.deepEqual(interviewStep(m.info.app),current(s));
  assert.throws(()=>pick(s,'timeout'));
  const [slides,chalk,read]=m.options.map(o=>pick(s,o.id));
  assert.equal(slides.rng,chalk.rng);
  assert.equal(new Set([slides,chalk,read].map(x=>current(x).them)).size,3);
  assert.equal(new Set([slides,chalk,read].map(x=>current(x).options.find(o=>o.prepared).id)).size,3);
  const branches=current(slides).options.map(o=>pick(slides,o.id));
  assert.equal(new Set(branches.map(x=>current(x).them)).size,3);
  const good=first(slides),bad=first(chalk);
  assert.equal(good.rng,bad.rng);
  assert.equal(app(good,'udub').interview.questions[1].ok,true);
  assert.equal(app(bad,'udub').interview.questions[1].ok,false);
  const better=first(good),worse=first(bad);
  assert.ok(app(better,'udub').chance>app(worse,'udub').chance);
  assert.equal(app(better,'udub').status,'under review');
  assert.equal(interviewStep(app(better,'udub')),null);
  assert.equal(current(better).prep,true);
  assert.notEqual(scene(better).info.app.schoolId,'udub');
  assert.ok(better.applications.every(a=>a.accepted===undefined && !a.opened));
});

test('the callback arrives only after the last answer, cites that first conversation, and leads to two new checks',()=>{
  for(const [seed,voice,echo] of [[6,'student','equal-credit'],[18,'faculty','recitation']]) {
    const s=invited(seed),school=scene(s).info.app.schoolId;
    assert.equal(current(s).total,3);
    const before=first(first(first(s)));
    const file=app(before,school);
    assert.deepEqual([current(before).round,current(before).number],[1,3]);
    assert.ok(!file.interview.qs.includes('returnCall'));
    assert.equal(file.chance,app(s,school).chance);
    const returned=first(before);
    const q=current(returned);
    assert.deepEqual([q.id,q.round,q.number,q.total,q.speaker],['returnCall',2,0,2,voice]);
    assert.ok(q.them.includes(echo));
    assert.deepEqual(q.options.map(o=>o.id),['annotate','rehearse','ask']);
    assert.ok(q.options.every(o=>o.hint));
    assert.throws(()=>pick(returned,'timeout'));
    const next=pick(reload(returned),'rehearse');
    assert.equal(current(next).speaker,voice);
    assert.equal(current(next).number,1);
    const last=first(next);
    assert.equal(current(last).number,2);
    assert.equal(app(last,school).status,'interview');
    const end=first(last);
    assert.ok(validRun(end));
    assert.equal(scene(end).kind,'letters');
    assert.ok(end.applications.every(a=>!a.opened));
    assert.equal(app(end,school).interview.questions.length,7);
    assert.equal(interviewStep(app(end,school)),null);
  }
  const noReturn=readUntil(invited(11),'letters');
  assert.equal(app(noReturn,'mitt').interview.questions.length,4);
});

test('a timed-out reply stays silent after reload, spends one draw, and cannot count toward an invitation',()=>{
  const start=first(invited(6));
  const timeout=pick(start,'timeout'),answered=first(start);
  assert.equal(timeout.rng,answered.rng);
  const s=reload(timeout);
  const row=app(s,'caltek').interview.questions[1];
  assert.equal(row.choice,'timeout');
  assert.equal(row.ok,false);
  assert.ok(row.you.includes('timer'));
  assert.ok(!current(s).options.some(o=>o.id==='timeout'));
  assert.notEqual(current(s).them,current(answered).them);
  assert.equal(s.journey.pages.at(-1).choice,'timeout');
  const end=first(first(s));
  assert.equal(scene(end).kind,'letters');
  assert.equal(app(end,'caltek').interview.questions.length,4);
  assert.ok(app(end,'caltek').interview.delta<0);
  assert.ok(validRun(end));
});

test('the yearbook can replay a timed-out callback up to the next unanswered question',()=>{
  const ready=readUntil(fresh(6),'returnCall');
  const before=pick(pick(ready,'annotate'),'timeout');
  const end=readUntil(before,'end');
  const draft=run(rewind(end,0,before.journey.pages.length));
  assert.equal(scene(draft).kind,'interview');
  assert.equal(current(draft).round,2);
  assert.equal(current(draft).number,2);
  assert.equal(draft.rng,before.rng);
  assert.deepEqual(draft.applications,before.applications);
  assert.ok(validRun(draft));
});

test('language changes translate current questions and every recorded turn, including preparation and silence',()=>{
  const a=invited(18);
  const q=current(a);
  const b=first(a),c=pick(b,'timeout');
  try {
    setAppLanguage('zh');
    assert.notEqual(current(a).them,q.them);
    assert.ok(current(a).options.every(o=>/[一-龥]/u.test(o.hint)));
    const inChinese=current(c);
    assert.match(inChinese.them,/[一-龥]/u);
    for(const row of app(c,'mitt').interview.questions) {
      for(const field of ['them','you','reply']) {
        const name='i18n'+field[0].toUpperCase()+field.slice(1);
        assert.equal(say(c,row[field],row[name]),row[name].pair[1]);
        assert.notEqual(row[field],row[name].pair[1]);
      }
    }
    const after=first(c);
    const row=app(after,'mitt').interview.questions[2];
    setAppLanguage('en');
    assert.equal(say(after,row.them,row.i18nThem),current(c).them);
    assert.notEqual(row.them,current(c).them);
  } finally {setAppLanguage('en');}
});

test('the desktop resumes the same prepared call, while pre-update readers keep their four seeded questions',()=>{
  const s=invited(11),expected=first(s);
  leaveJourney(s);
  assert.equal(interviewStep(app(s,'mitt')).id,'pack');
  const action={type:'INTERVIEW',schoolId:'mitt'};
  assert.throws(()=>dispatch(s,{...action,id:'timeout'}));
  const prepared=dispatch(s,{...action,id:'slides'});
  assert.deepEqual(interviewStep(app(prepared,'mitt')),current(expected));
  assert.deepEqual(app(prepared,'mitt'),app(expected,'mitt'));
  assert.throws(()=>dispatch(prepared,{...action,id:'slides'}));
  const back=enterJourney(dispatch(prepared,{...action,id:'timeout'}));
  assert.equal(current(back).number,2);
  assert.ok(validRun(back));

  const old=fresh(11);
  old.journey.interviewEdition=0;
  const legacy=pick(readUntil(old,'filing'),'send');
  const previous=app(legacy,'mitt').interview;
  assert.equal(previous.story,undefined);
  assert.deepEqual(previous.qs,['money_talk','why_me','independence','questions']);
  assert.equal(scene(legacy).kind,'interview');
  assert.throws(()=>pick(legacy,'timeout'));
  delete legacy.journey.interviewEdition;
  const loaded=reload(legacy);
  assert.equal(interviewStep(app(loaded,'mitt')).id,'money_talk');
  assert.ok(readUntil(start(11),'letters').applications.every(a=>!a.interview?.story));

  const prior=fresh(16);
  prior.journey.interviewEdition=0;
  const retry=pick(readUntil(prior,'again'),'next');
  delete retry.journey.interviewEdition;
  const second=pick(pick(retry,'topic'),'send');
  assert.equal(second.journey.interviewEdition,0);
  assert.equal(scene(second).kind,'reuse');
  assert.ok(second.applications.every(a=>!a.interview?.story));
});

test('the cat completes every branch through ordinary actions and stops at the sealed letters',()=>{
  const s=readUntil(fresh(23),'filing');
  const end=run(delegateApplications(s,scene(s).token));
  assert.ok(validRun(end));
  assert.equal(scene(end).kind,'letters');
  assert.ok(!canDelegate(end,scene(end)));
  assert.ok(end.applications.every(a=>!a.opened));
  assert.equal(end.applications.filter(a=>a.interview?.done).length,2);
  const pages=end.journey.pages.slice(s.journey.pages.length);
  assert.ok(pages.some(x=>x.kind==='interviewPrep' && x.round===2));
  assert.ok(pages.every(x=>x.delegated && x.choice!=='timeout'));
  let current=s;
  for(const p of pages) {
    current=pick(current,p.choice);
    delete p.delegated;
  }
  assert.deepEqual(current,end);
});

test('matching a dream lab can win a short call at a school that normally uses the file alone',()=>{
  const s=readUntil(fresh(3),'route');
  const submit=dream=>pick(pick(s,'topic',{schoolPlan:{ids:['state','solarstate','twerk'],dream}}),'send');
  assert.equal(app(submit(null),'state').interview,null);
  const target=submit('state');
  assert.equal(scene(target).kind,'interviewPrep');
  assert.equal(current(target).total,2);
  assert.equal(app(target,'state').interview.story.fit,true);
  const noInvites=invited(8);
  assert.equal(scene(noInvites).kind,'letters');
  assert.ok(noInvites.applications.every(a=>!a.interview));
});

test('malformed saves cannot jump into a second round, forge a timeout, or lose an answer',()=>{
  const ready=readUntil(invited(6),'returnCall');
  const original=app(ready,'caltek');
  assert.ok(validInterviewStory(original));
  for(const mutate of [
    v=>delete v.story,v=>v.story.voice='error',v=>v.story.caller='bogus',v=>v.qs.pop(),
    v=>v.step++,v=>v.questions.pop(),v=>v.questions[0].choice='timeout',v=>v.done=true,
    v=>v.questions[1].choice='timeout',v=>v.questions[2].i18nYou.pair.pop(),v=>v.delta=.25,
  ]) {
    const modified=structuredClone(ready);
    mutate(app(modified,'caltek').interview);
    assert.equal(validRun(modified),false);
  }
});

test('six same-cycle interviews exhaust the cases before repeating, with complete bilingual answer sets',()=>{
  const s=fresh(18),pool=schools.filter(x=>x.prestige>=90).slice(0,6);
  const printed=pool.map(school=>newInterview(s,{schoolId:school.id},school));
  assert.equal(new Set(printed.map(v=>v.story.lead)).size,6);
  assert.equal(new Set(printed.map(v=>v.story.closer)).size,6);
  const later=Object.values(callbacks).flat();
  const ids=['pack','returnCall',...Object.keys(cases),...Object.values(cases),...closers,...later];
  for(const id of ids) {
    const card=cards[id];
    assert.equal(new Set(card.options.map(o=>o.id)).size,3);
    if(!card.prep) {
      const prep=cards[later.includes(id)?'returnCall':'pack'];
      assert.deepEqual(new Set(card.options.map(o=>o.tool)),new Set(prep.options.map(o=>o.id)));
    }
    for(const o of card.options) {
      assert.ok(skillNames.includes(o.skill));
      for(const [en,zh] of [o.label,o.good,o.bad,card.prep?o.hint:card.them]) {
        assert.match(en,/[a-z]/i);
        assert.match(zh,/[一-龥]/u);
      }
    }
  }
});
