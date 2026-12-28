import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,pick } from './reader-helpers.js';
import { activities,activityGroups,extraActivities,firstDay,monthFor,periodOf,
  planAt,plans,planToken,validAgenda,weeklyCopies } from '../src/data/agenda.js';
import { seasonalActivities } from '../src/data/agenda-activities.js';
import { activityWho,blockReason,forecast,repeatPlan,setPlan,useTime,visibleActivities } from '../src/engine/agenda.js';
import { fillWeeks,seriesPreview,seriesToken,undoWeeks } from '../src/engine/plan-series.js';
import { activeProject,entryText } from '../src/engine/state.js';
import { emptyMeta,saveRun,loadSave,validRun } from '../src/engine/save.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';

const start=()=>readUntil(1,'course');
const block=(s,id,week=periodOf(s))=>({week,day:firstDay(week),slot:2,id});
const book=(s,id,week)=>setPlan(s,{...block(s,id,week),turn:planToken(s)});
const at=s=>planAt(s,periodOf(s));
const has=(s,id,week)=>visibleActivities(s,week).includes(id);
function reload(s) {
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  assert.equal(saveRun(storage,s,emptyMeta()).error,null);
  return loadSave(storage).run;
}

function eligible(base,id) {
  const s=structuredClone(base);
  Object.assign(s.player.profile,{
    international:true,origin:id==='archive'?'us':'jp',firstGen:'yes',
    household:({parentcall:'parent',storytime:'kids',distance:'partnerFar'})[id]||'partner',
    tradition:['reunion','moon'].includes(id)?'lunar':seasonalActivities.includes(id)?id:'potluck',
  });
  s.ta=true;
  s.flags.dog=true;
  if(id==='carcare') s.journey.pages.push({...s.journey.pages.at(-1),kind:'ride',key:'loop',choice:'buy',month:s.month});
  if(id==='exchange') s.contacts=[{id:'net-1',kind:'prof',name:'Morgan Rivera',regard:38,status:'active',talks:0}];
  if(seasonalActivities.includes(id)) {
    let w=periodOf(s);
    while(!has(s,id,w) && w<64) w++;
    s.month=monthFor(w);
    s.week=w%4;
  }
  return s;
}

test('every activity has two localized receipts and a pure forecast matching the true costs, skills and relationships',async()=>{
  await loadLanguage('zh');
  const base=start();
  assert.deepEqual(activities,['paper','study','jobs','friend','break','practice','shift','crunch']);
  assert.ok(Object.keys(extraActivities).length>=14);
  for(const [id,task] of Object.entries(extraActivities)) {
    const s=eligible(base,id),b=block(s,id);
    assert.ok(Object.hasOwn(activityGroups,task.group));
    for(const text of [task.name,task.hint,task.line,task.again]) {
      assert.equal(text.length,2);
      assert.match(text[1],/\p{Script=Han}/u);
    }
    assert.ok(has(s,id,b.week),id);
    assert.equal(blockReason(s,b),'',id);
    const before=structuredClone(s);
    const preview=forecast(s,b);
    const run=book(s,id);
    assert.deepEqual(s,before);
    assert.equal(run.rng,s.rng);
    assert.deepEqual(run.player,s.player);
    useTime(run,1,0);
    assert.equal(at(run).result,'done',id);
    assert.equal(run.player.stats.money,s.player.stats.money-task.price);
    assert.equal(run.rng,s.rng);
    assert.ok(validRun(run),id);
    const tally={};
    for(const [a,z] of [[s.player.stats,run.player.stats],[s.player.hidden,run.player.hidden],
      [s.player.skills,run.player.skills],[activeProject(s),activeProject(run)],
      [activityWho(s,b),activityWho(run,at(run))]]) {
      if(!a) continue;
      for(const k in a) if(typeof a[k]==='number' && a[k]!==z[k] && !['talks','lastContact','lastTalk'].includes(k))
        tally[k]=z[k]-a[k];
    }
    for(const k of ['career','readiness']) if(s[k]!==run[k]) tally[k]=run[k]-s[k];
    assert.ok(Object.keys(preview).length>0,id);
    assert.deepEqual(preview,tally,id);
    const note=run.history[at(run).note];
    try {
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const line=entryText(run,note);
        assert.doesNotMatch(line,/undefined|NaN|\{\w+\}/);
        if(task.price) assert.ok(line.includes('−$'+task.price),id);
        assert.match(line,lang==='zh'?/\p{Script=Han}/u:/[a-z]/i);
      }
    } finally {setAppLanguage('en');}
    const saved=reload(run);
    useTime(saved,1,0);
    assert.deepEqual(saved.player,run.player);
    assert.equal(saved.history.length,run.history.length);
  }
});

test('seasonal plans follow both six-year calendars and only the stated observance',()=>{
  const s=start();
  s.drawn=false;
  delete s.player.profile.tradition;
  delete s.player.profile.origin;
  assert.ok(!['archive','hometown','potluck',...seasonalActivities].some(id=>has(s,id)));
  s.player.profile.origin='cn';
  assert.equal(has(s,'moon'),false);
  for(const secondCycle of [false,true]) {
    s.flags.secondCycle=secondCycle;
    for(const [tradition,counts] of Object.entries({
      lunar:{moon:6,reunion:6},iftar:{iftar:10},shabbat:{shabbat:288},choir:{choir:288},call:{call:72},
    })) {
      s.player.profile.tradition=tradition;
      const seen={};
      for(let week=0;week<288;week++) {
        const found=visibleActivities(s,week).filter(id=>seasonalActivities.includes(id));
        assert.ok(found.length<=1);
        for(const id of found) {
          if(id==='moon' && !seen.moon) assert.equal(week,secondCycle?3:4);
          if(id==='call') assert.equal(week%4,0);
          seen[id]=(seen[id]||0)+1;
        }
      }
      assert.deepEqual(seen,counts);
    }
  }
  s.flags.secondCycle=false;
  s.player.profile.tradition='lunar';
  const booked=book(s,'moon');
  assert.equal(weeklyCopies(booked,at(booked)).length,3);
  assert.equal(seriesPreview(booked,at(booked)).length,0);
  assert.throws(()=>repeatPlan(booked,{...at(booked),turn:planToken(booked)}));
  assert.throws(()=>book(booked,'moon',periodOf(booked)+1));
  for(const id of ['iftar','call','potluck','__proto__','constructor']) assert.throws(()=>book(s,id));
});

test('household, assistantship, transport, immigration and campus changes invalidate stale plans without charging',()=>{
  const base=start();
  for(const [id,change] of Object.entries({
    international:s=>s.flags.permanentResident=true,
    teach:s=>s.ta=false,
    firstgen:s=>s.player.profile.firstGen='no',
    date:s=>s.flags.partner=false,
    distance:s=>s.flags.partner=false,
    parentcall:s=>s.player.profile.household='alone',
    pet:s=>s.flags.dog=false,
    carcare:s=>s.journey.pages.at(-1).choice='bus',
    potluck:s=>s.player.profile.tradition='solo',
    archive:s=>s.program.country='CA',
  })) {
    const s=book(eligible(base,id),id),money=s.player.stats.money;
    change(s);
    assert.ok(!has(s,id),id);
    assert.equal(blockReason(s,at(s)),'context',id);
    assert.deepEqual(forecast(s,at(s)),{});
    assert.throws(()=>book(s,id),id);
    useTime(s,1,0);
    assert.equal(at(s).result,'rest',id);
    assert.equal(at(s).reason,'context',id);
    assert.equal(s.player.stats.money,money);
    assert.equal(validAgenda(s),true,id);
  }
  const s=eligible(base,'storytime');
  s.flags.partner=false;
  assert.ok(has(s,'storytime') && !has(s,'date'));
  s.player.profile.origin='ca';
  assert.ok(has(s,'international') && has(s,'hometown') && !has(s,'archive'));
  s.program.country='CA';
  assert.ok(!has(s,'international') && !has(s,'hometown') && has(s,'archive'));
  s.player.profile.origin='us';
  s.player.profile.international=false;
  assert.ok(has(s,'international') && has(s,'hometown') && !has(s,'archive'));
  const legacy=start();
  legacy.history.push({i18n:{ev:'firstyear_life_bus_schedule',ch:'read'}});
  assert.equal(has(legacy,'carcare'),false);
  legacy.history.at(-1).i18n.ch='car';
  assert.ok(has(legacy,'carcare'));
});

test('a later energy crash interrupts a strenuous extra without draining cash, while low-effort plans still work',()=>{
  const s=start();
  const booked=book(s,'groceries');
  booked.player.stats.energy=0;
  assert.equal(blockReason(booked,at(booked)),'energy');
  assert.throws(()=>book(booked,'groceries'));
  assert.throws(()=>repeatPlan(booked,{...at(booked),turn:planToken(booked)}));
  assert.equal(seriesPreview(booked,at(booked)).length,0);
  useTime(booked,1,0);
  assert.equal(at(booked).reason,'energy');
  assert.equal(booked.player.stats.money,s.player.stats.money);
  s.player.stats.health=19;
  assert.throws(()=>book(s,'proof'));
  assert.ok(book(s,'nap'));
  assert.ok(book(s,'support'));
});

test('repeating paid plans holds only free cash, and a shortfall at settlement favors the earliest booking',()=>{
  const s=start(),w=periodOf(s);
  s.player.stats.money=126;
  s.debt=90;
  const first=book(s,'groceries');
  const {run,added}=repeatPlan(first,{...at(first),turn:planToken(first)});
  assert.deepEqual(added.map(a=>a.week),[w+1]);
  assert.equal(run.player.stats.money,126);
  assert.equal(blockReason(run,block(run,'laundry',w+2)),'money');
  assert.throws(()=>book(run,'groceries',w+2));
  const cancelled=book(run,'clear',w+1);
  assert.ok(book(cancelled,'groceries',w+2));
  assert.ok(book(book(run,'laundry',w+1),'laundry',w+2));
  run.player.stats.money=110;
  useTime(run,2,0);
  assert.equal(at(run).result,'done');
  assert.equal(planAt(run,w+1).reason,'money');
  assert.equal(run.player.stats.money,92);
  assert.equal(run.debt,90);
  const restored=reload(run);
  useTime(restored,2,0);
  assert.deepEqual(plans(restored),plans(run));
  assert.equal(restored.player.stats.money,92);
});

test('a contact can only be credited once each month, across repeated appointments and desktop conversations',()=>{
  const s=eligible(start(),'exchange'),w=periodOf(s),who=s.contacts[0];
  const item=book(s,'exchange');
  const {run:repeat}=repeatPlan(item,{...at(item),turn:planToken(item)});
  assert.ok(plans(repeat).every(a=>a.ref===who.id));
  const first=forecast(repeat,at(repeat));
  useTime(repeat,1,0);
  const current=activityWho(repeat,at(repeat));
  assert.equal(current.talks,1);
  assert.equal(current.regard,who.regard+first.regard);
  assert.equal(current.lastTalk,s.month);
  assert.equal(current.lastContact,s.month);
  const writing=repeat.player.skills.writing;
  assert.equal(forecast(repeat,planAt(repeat,w+1)).regard,undefined);
  useTime(repeat,4,0);
  assert.equal(current.talks,1);
  assert.equal(current.regard,who.regard+first.regard);
  assert.equal(repeat.player.skills.writing,writing);
  const next=book(repeat,'exchange',w+4);
  next.month++;
  useTime(next,1,0);
  assert.equal(activityWho(next,at(next)).talks,2);
  const already=structuredClone(item);
  already.contacts[0].lastTalk=already.month;
  useTime(already,1,0);
  assert.equal(already.contacts[0].talks,0);
  assert.equal(already.contacts[0].regard,who.regard);
});

test('repeating correspondence and replication cannot switch recipients, include advisors or redirect work',()=>{
  const draft=eligible(start(),'exchange');
  const [person]=draft.contacts;
  draft.contacts.push({...person,id:'net-2',name:draft.advisor.name,regard:100});
  draft.contacts.push({...person,id:'net-3',labId:'old',name:'Prof. Old',regard:99});
  draft.formerAdvisors=[{id:'old',name:'Someone Else'}];
  const s=book(draft,'exchange');
  assert.equal(at(s).ref,person.id);
  const copies=seriesPreview(s,at(s));
  assert.ok(copies.length && copies.every(a=>a.ref===person.id));
  const {run,added}=fillWeeks(s,{...at(s),turn:seriesToken(s,copies)});
  assert.deepEqual(plans(undoWeeks(run,seriesToken(run,added),added)),plans(s));
  run.contacts[0].status='faded';
  assert.equal(has(run,'exchange'),false);
  run.contacts.push({...person,id:'net-4',name:'J. Jo'});
  assert.equal(has(run,'exchange'),true);
  useTime(run,1,0);
  assert.equal(at(run).reason,'context');
  assert.equal(run.contacts.at(-1).talks,0);
  assert.equal(validAgenda(run),true);
  at(run).ref='invented';
  assert.equal(validAgenda(run),false);
  const job=book(start(),'reproduce'),p=activeProject(job);
  assert.equal(at(job).project,p.id);
  const alternate={...p,id:'other'};
  job.projects.push(alternate);
  job.activeProjectId=alternate.id;
  p.status='Submitted';
  const before=structuredClone(alternate);
  assert.equal(blockReason(job,at(job)),'paper');
  assert.equal(seriesPreview(job,at(job)).length,0);
  useTime(job,1,0);
  assert.equal(at(job).reason,'paper');
  assert.deepEqual(alternate,before);
});

test('a real cross-border transfer leaves coffee with the old peer uncharged, without assigning a new friend',()=>{
  const s=readUntil(30,(_,m)=>m.kind==='departure' && m.options.some(o=>o.id==='follow'));
  const w=(s.month+1)*4;
  const booked=book(s,'coffee',w);
  const old=planAt(booked,w).ref;
  const moved=readUntil(pick(reload(booked),'follow'),x=>!!planAt(x,w)?.result);
  assert.equal(moved.program.country,'CA');
  assert.equal(planAt(moved,w).ref,old);
  assert.equal(planAt(moved,w).reason,'context');
  assert.notEqual(activityWho(moved,{id:'coffee'}).id,old);
  assert.ok(validRun(reload(moved)));
});

test('a real contact, completed receipt and future calendar replay identically at a late decision',()=>{
  const s=readUntil(1,'direction');
  const recipient=activityWho(s,{id:'exchange'});
  const w=periodOf(s);
  const end=readUntil(reload(book(s,'exchange')),'end');
  const item=planAt(end,w);
  assert.ok(item.page<forkIndex(end));
  assert.equal(item.ref,recipient.id);
  assert.equal(item.result,'done');
  const replay=rewind(end);
  let step;
  do step=replay.next(); while(!step.done);
  const back=step.value;
  assert.ok(validRun(back));
  assert.deepEqual(planAt(back,w),item);
  assert.deepEqual(back.history[item.note],end.history[item.note]);
});
