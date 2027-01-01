// Play the reader with real decisions only. No injected progress or recovered
// energy. Usage: npm run test:journey -- 12 [story|quick|all] [--bilingual]
// [--varied] [--cinema] [--extras] [--phone] [--agenda] [--oral] [--paper-work] [--pitch|--threads] [--hands-on] [--legacy] [--start=300]
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { validRun } from '../src/engine/save.js';
import { enterJourney, newJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { statementText } from '../src/ui/statement.js';
import { chapterView, chapterDate, historyTitle, consequence } from '../src/ui/chapter.js';
import { journeyScreen } from '../src/ui/journey.js';
import { emptyMeta } from '../src/engine/save.js';
import { notifications,respond } from '../src/ui/phone.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { rewind,forkIndex } from '../src/ui/rewind.js';
import { canPlan, firstDay, lastDay, lastMonth, lockedAt, monthFor, nowTick, periodOf,
  planAt, plans, planToken, slots, tickFor, throughSlot } from '../src/data/agenda.js';
import { setPlan } from '../src/engine/agenda.js';
import { agenda as planner, selectDay } from '../src/ui/agenda.js';
import { purchase, shelf } from '../src/engine/pocket.js';
import { pocket } from '../src/ui/student-store.js';
import { newCohort, requirement } from '../src/data/degree.js';
import { agreement, talks } from '../src/data/defense-talk.js';
import { totalMonths } from '../src/data/horizon.js';
import { oralStyle, questionCount } from '../src/data/oral.js';
import { editPitch } from '../src/engine/pitch.js';
import { pitchHand, pitchCode } from '../src/data/pitch.js';
import { suggestedPitch, preparedTalk } from '../src/ui/coffee-break.js';
import { pitchRoom } from '../src/ui/pitch-room.js';
import { footprint,newFlights } from '../src/data/footprint.js';

const legacy=process.argv.includes('--legacy');
const cinema=!legacy && process.argv.includes('--cinema');
const paperWork=!legacy && process.argv.includes('--paper-work');
const threads=!legacy && process.argv.includes('--threads');
const pitching=threads || !legacy && process.argv.includes('--pitch');
function start(seed,pace) {
  const s=prepareRun(drawApplicant(seed));
  return legacy?enterJourney(s,pace):newJourney(s,{readerPace:pace,sceneSet:paperWork?seed:0});
}
const agenda=process.argv.includes('--agenda');
const oral=process.argv.includes('--oral');
const handsOn=process.argv.includes('--hands-on');
const args=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
const count=Number(args[0]||4);
const mode=args[1]||'all';
const bilingual=process.argv.includes('--bilingual');
const randomize=process.argv.includes('--varied');
const extras=process.argv.includes('--extras');
const phone=process.argv.includes('--phone');
const first=Number(process.argv.find(arg=>arg.startsWith('--start='))?.split('=')[1]||1);
const unresolvedText=/undefined|NaN|\{\w+\}/;
const modes=['story','quick'];
assert.ok(Number.isInteger(count) && count>0 && [...modes,'all'].includes(mode));
function decide(s,scene) {
  const {kind,options}=scene;
  if(randomize) {
    const n=(Math.imul(s.seed+113,s.journey.pages.length+7)^s.rng)>>>0;
    return options[n%options.length].id;
  }
  if (handsOn && kind==='trip' && options.some(x=>x.id==='enter')) return 'enter';
  if (kind==='route') return (s.seed+Number(!!s.flags.secondCycle))%2?'topic':'rent';
  if (kind==='friday') return String((s.seed>>s.story.choices.length)&1);
  if (kind==='event') {
    const safe=options.filter(c=>!c.detail.ending && !c.detail.endingOnFail && !c.detail.minigame);
    if (safe.length) return safe[s.seed%safe.length].id;
  }
  if (['job','interview','trip','buddy','after'].includes(kind)) return options[s.seed%options.length].id;
  return options[0].id;
}

// Exercise only controls the player can actually press. Use a separate,
// deterministic rotation so checking the calendar never rolls a game die.
const rotate=s=>(Math.imul(s.seed+17,0x9e3779b1)^Math.imul(s.journey.pages.length+13,0x85ebca77))>>>0;
function oralAnswers(s,scene,id) {
  if(!oral || scene.kind!=='exam' || id==='master' || s.journey.pace==='quick') return;
  const n=rotate(s),moves=Object.keys(oralStyle);
  const last=moves.filter(c=>oralStyle[c]===id);
  const prefix=Array.from({length:questionCount[scene.key]-1},(_,i)=>moves[(n>>>(i*2))%moves.length]);
  return prefix.join('')+last[(n>>>4)%last.length];
}
const receipts=s=>[...s.journey.phone.actions,...(s.journey.purchases||[])].sort((a,b)=>a.note-b.note);
function checked(s,draft,scene) {
  assert.ok(validRun(draft),'Invalid autosave after an optional action');
  for(const k of ['rng','month','week','day','dayIndex','phase','stage']) assert.equal(draft[k],s[k],k);
  assert.equal(journeyMoment(draft).token,scene.token);
  return draft;
}
function pitch(s,scene) {
  const turn=scene.token;
  const step=(mode,id,left)=>{
    s=checked(s,editPitch(s,{turn,mode,id,left}),scene);
    assert.doesNotMatch(pitchRoom(s,turn,{}),unresolvedText);
  };
  step('open');
  const n=rotate(s);
  if(n%2) step('deal');
  for(let i=0;i<3;i++) {
    if(i===2 && n%5===0) step('pause',undefined,0);
    else step('pick',pitchHand(s,s.topicDesk)[(n+i)%3]);
  }
  step('style',n%3);
  step('sign');
  assert.equal(s.topicDesk.signed,pitchCode(s.topicDesk));
  return s;
}

function schedule(s,scene,stats) {
  if(!canPlan(s)) return s;
  const n=rotate(s),free=[],pending=[];
  for(let week=periodOf(s);week<4*(lastMonth(s)+1);week++) {
    const old=planAt(s,week);
    if(!old) free.push(week);
    else if(!old.result && !lockedAt(s,week,old.day,old.slot)) pending.push(week);
  }
  const edit=pending.length && (!free.length || (s.seed+s.journey.pages.length)%3===0);
  const pool=edit?pending:free;
  if(!pool.length) return s;
  const week=pool[n%pool.length];
  const change=(state,remove=false)=>{
    const old=planAt(state,week);
    if(old && lockedAt(state,week,old.day,old.slot)) return state;
    const choices=[];
    for(let d=firstDay(week);d<=lastDay(state,week);d++) {
      for(let i=0;i<slots.length;i++) {
        if(lockedAt(state,week,d,i) || planAt(state,week,d,i)) continue;
        choices.push({day:d,slot:i});
      }
    }
    if(!remove && !choices.length) return state;
    const target=remove?old:choices[n%choices.length];
    const {day,slot}=target;
    const calendar=selectDay(state,monthFor(week),day,slot);
    assert.deepEqual(calendar,{month:monthFor(week),day,slot});
    const html=planner(state,{calendar});
    assert.doesNotMatch(html,unresolvedText);
    const buttons=[...html.matchAll(/<button [^>]*data-action="journey-schedule"[^>]*>/g)]
      .filter(([tag])=>!tag.includes('disabled') && tag.includes('data-id="clear"')===remove);
    assert.ok(buttons.length,'No enabled calendar control');
    const [tag]=buttons[n%buttons.length];
    const turn=planToken(state),id=tag.match(/data-id="(\w+)"/)[1];
    assert.ok(tag.includes(`data-turn="${turn}" data-week="${week}" data-day="${day}" data-slot="${slot}"`));
    const draft=checked(state,setPlan(state,{turn,week,day,slot,id}),scene);
    assert.equal(draft.history.length,state.history.length);
    assert.equal(planAt(draft,week,day,slot)?.id,remove?undefined:id);
    if(old && !remove) assert.equal(planAt(draft,week,old.day,old.slot)?.id,old.id,'Second booking erased the first');
    stats[remove?'canceled':old?'added':'booked']++;
    return draft;
  };
  const draft=change(s,!!edit && (stats.added+stats.canceled+s.seed)%2===0);
  // A second reservation on the same page must leave the first one alone.
  return !edit && draft!==s && (s.seed+s.journey.pages.length)%5===0?change(draft):draft;
}

function shop(s,scene) {
  const offers=shelf(s)?.items.filter(o=>!o.reason);
  if(!offers?.length) return s;
  const {item}=offers[rotate(s)%offers.length];
  const html=pocket(s);
  assert.doesNotMatch(html,unresolvedText);
  assert.ok(html.includes(`data-action="journey-buy" data-turn="${scene.token}" data-id="${item.id}"`));
  const draft=checked(s,purchase(s,{turn:scene.token,id:item.id}),scene);
  assert.equal(draft.player.stats.money,s.player.stats.money-item.price);
  assert.equal(draft.journey.purchases.at(-1).note,s.history.length);
  assert.match(pocket(draft),/j-pocket-ticket/);
  return draft;
}

function verifyProgress(s) {
  // Check every distinct appointment, including multiple slots on the same
  // day. A live period can be partway through today's first appointment.
  if(s.phase==='playing') for(const a of plans(s)) {
    if(a.result) continue;
    const past=s.journey.live && monthFor(a.week)===s.month && throughSlot(s.journey.live,a);
    assert.ok(!past && tickFor(s,a.week,a.day)>=nowTick(s),`Overdue task ${JSON.stringify(a)}`);
  }
  if(!newCohort(s) || !(s.milestones.defense==='pass' || s.milestones.graduated || s.ending?.id.startsWith('phd_'))) return;
  const g=requirement(s,'defense');
  const led=s.projects.filter(p=>!p.prior && ['main','side'].includes(p.kind) && p.status==='Accepted');
  if(legacy) assert.equal(g.need,s.program.difficulty>=80 || s.advisor.ambition>=90?6:5);
  else {
    const scope=s.milestones.scope;
    assert.ok(talks(s).length>=2 && talks(s).length<=5);
    assert.ok(s.milestones.prelimGrade>=3.5 && scope.baseline>=3);
    assert.ok(scope.need===3 || scope.need===4);
    assert.equal(g.need,scope.need);
    const chapters=g.chapters||0;
    if(chapters) assert.ok(s.journey.pages.some(p=>p.kind==='lastYear' && p.key==='appendix'));
    assert.equal(g.have,g.accepted+g.credited+chapters);
    assert.ok(g.have>=scope.need && g.accepted+chapters>=agreement(s).value);
    assert.ok(g.credited<=g.review && g.credited<=g.need-agreement(s).value);
    assert.ok(led.length>=scope.baseline+g.accepted,'Missing accepted manuscripts on the signed transcript');
    return;
  }
  assert.equal(led.length,g.have,'Lead-paper total differs from accepted manuscripts');
  assert.ok(led.length>=g.need,`Defended with ${led.length}/${g.need} accepted lead papers`);
}

// A funding panel can update the result on a much earlier application.
// Compare the fork with the actual state before the original decision.
function snapshot(s) {
  const {player,flags,counts,relationship,stage,jobs}=s;
  return structuredClone({player,flags,counts,relationship,stage,jobs,
    pending:s.journey.pages.map(p=>[p.choice,p.key,p.ref,p.result,p.aside,p.mode,p.answers,p.hard,p.special,p.nerves,p.fromPaper,p.slide]),
    projects:s.projects.map(p=>[p.id,p.progress,p.status,p.draft,p.pitch,p.fromPaper,p.title]),phone:s.journey.phone.actions,
    ...(agenda?{agenda:s.journey.agenda||[],receipts:receipts(s).map(a=>[a,s.history[a.note].i18n.pair]),
      outcomes:plans(s).filter(a=>a.result).map(a=>s.history[a.note].i18n.pair)}:{})});
}

// The game's rewind checks the prefix. Continue the same branch from that
// bookmark as well, so errands after the turning point are covered too.
function replay(s,draft,at,states) {
  const orders=receipts(s);
  assert.deepEqual(draft.journey.phone.threads,s.journey.phone.threads.filter(a=>a.page<=at));
  for(let i=Math.max(0,at);i<s.journey.pages.length;i++) {
    const p=s.journey.pages[i];
    assert.equal(draft.rng,p.rng);
    if(i>at) {
      const {token:turn}=journeyMoment(draft);
      for(const item of s.journey.agenda||[]) if(item.page===i)
        draft=setPlan(draft,{...item,turn:planToken(draft),replay:true});
      for(const a of orders) if(a.page===i) {
        assert.equal(a.note,draft.history.length,'Receipt order changed during replay');
        draft=a.service?respond(draft,{...a,turn}):purchase(draft,{...a,turn});
      }
      assert.deepEqual(snapshot(draft),states[i],`Replay diverged on page ${i} (${p.kind})`);
    }
    draft=choosePage(draft,p.special??p.choice,{answers:p.answers,handsOn:p.handsOn,paperWork:p.paperWork,cinema:!!p.cinema,
      pitch:p.pitch,fromPaper:p.fromPaper,slide:p.slide,pitchPapers:!!p.pitchPapers});
    assert.ok(validRun(draft),'Invalid replay bookmark');
  }
  assert.deepEqual(snapshot(draft),snapshot(s));
  assert.equal(draft.ending.id,s.ending.id);
}
function audit(s,states) {
  const cards=bookPages(s);
  for(let i=0;i<cards.length;i++) {
    const body=journeyScreen(s,{screen:'game',yearPage:i},emptyMeta(),[]);
    assert.ok(body.includes(`data-sheet="${cards[i].kind}"`));
    assert.doesNotMatch(body,unresolvedText);
  }
  const at=forkIndex(s);
  if(at<0) {
    if(agenda || oral || pitching) replay(s,start(s.seed,s.journey.pace),at,states);
    return;
  }
  const flow=rewind(s);
  let step;
  do step=flow.next(); while(!step.done);
  const draft=step.value;
  assert.ok(validRun(draft));
  assert.deepEqual(snapshot(draft),states[at]);
  assert.equal(draft.rng,s.journey.pages[at].rng);
  assert.equal(draft.history.length,s.journey.pages[at].start);
  const another=journeyMoment(draft).options.find(o=>o.id!==draft.journey.prior.choice);
  assert.ok(another && validRun(choosePage(draft,another.id)));
  if(agenda || oral || pitching) replay(s,draft,at,states);
}

function visit(s,scene) {
  if(s.program && s.journey.pages.length%5===0)
    assert.doesNotMatch(journeyScreen(s,{screen:'game',readerPanel:'file'},emptyMeta(),[]),unresolvedText);
  const feed=notifications(s);
  assert.doesNotMatch(feed,unresolvedText);
  if(!phone) return s;
  const actions=[...feed.matchAll(/data-service="(\w+)" data-id="(\w+)" data-turn=/g)];
  if(!actions.length) return s;
  const [,service,id]=(agenda && actions.find(a=>a[2]!=='ask')) || actions[(s.journey.pages.length+s.seed)%actions.length];
  const draft=respond(s,{service,id,turn:scene.token});
  if(agenda) {
    if(id!=='ask') assert.equal(draft.journey.phone.actions.at(-1).note,s.history.length);
    return checked(s,draft,scene);
  }
  assert.ok(validRun(draft));
  assert.equal(journeyMoment(draft).token,scene.token);
  return draft;
}

// Playback is optional, but every boarding pass should match exactly one
// leg of the final itinerary, even when two trips fall in the same month.
const leg=({kind,month,from,to,visit,departure,arrival,shuttle})=>
  [kind,month,from.schoolId,to.cityId||to.schoolId||to.region,visit,departure,arrival,shuttle];

function play(seed,pace,lang,trace) {
  setAppLanguage(lang);
  let s=start(seed,pace);
  const pages=[],states=[],flights=[];
  const ticks=new Map();
  const stats={booked:0,added:0,canceled:0};
  let scene;
  try {
    let screened=0;
    while (true) {
      assert.ok(validRun(s),'Invalid autosave');
      scene=journeyMoment(s);
      const view=chapterView(s,scene);
      if(scene.kind==='campus') {
        screened++;
        const screen=journeyScreen(s,{screen:'game'},emptyMeta(),[]);
        assert.match(screen,/data-action="journey-skip"/);
        assert.match(screen,/data-action="journey-timeline"/);
        assert.doesNotMatch(screen,unresolvedText);
      }
      const p=s.journey.pages.at(-1);
      const text=[view.title,view.body,view.kicker,chapterDate(s),consequence(s,p),p && historyTitle(s,p),
        ...scene.options.map(o=>view.labels[o.id])];
      assert.ok(view.title && scene.options.every(o=>view.labels[o.id]),'Missing text');
      assert.doesNotMatch(text.join(' '),/undefined|NaN|\{\w+\}/);
      if (s.phase==='ending') break;
      // A second application season, individual talks and hands-on planning
      // can add many pages to a long life. Catch a genuine loop much sooner
      // by bounding stops within each actual month, too.
      const clock=[s.phase,s.month,!!s.flags.secondCycle].join('.');
      const n=(ticks.get(clock)||0)+1;
      ticks.set(clock,n);
      // Same overall stop budget per academic year for both calendars.
      const limit=40*(totalMonths(s)/12);
      assert.ok(n<=32+(cinema?20:0) && pages.length-screened<limit,'Did not finish at '+clock);
      assert.ok(scene.kind!=='resume' && scene.options.length,'Empty scene');
      const buyFirst=(s.seed+s.journey.pages.length)%2;
      if(agenda && buyFirst) s=shop(s,scene);
      if(agenda) s=schedule(s,scene,stats);
      if(extras || phone || agenda) s=visit(s,scene);
      if(agenda && !buyFirst) s=shop(s,scene);
      // An optional stop may cross a threshold and change the answers.
      if(extras || phone || agenda) scene=journeyMoment(s);
      if(extras || agenda || oral || pitching) states.push(snapshot(s));
      if(pitching && !threads && scene.kind==='labLoop') s=pitch(s,scene);
      const id=decide(s,scene);
      const answers=oralAnswers(s,scene,id);
      pages.push([s.month,scene.key,id]);
      const staged=threads && scene.kind==='labLoop'?suggestedPitch(s):{};
      if(threads && scene.kind==='exam' && id!=='master') staged.slide=preparedTalk(s).journey.slide;
      const signed=s.topicDesk?.signed??staged.pitch;
      const before=s;
      s=choosePage(s,id,{answers,handsOn,paperWork,pitchPapers:pitching,cinema:cinema && s.phase==='playing',...staged});
      const arrived=newFlights(before,s);
      if(arrived) flights.push(...arrived.flights.map(leg));
      if(signed) {
        const page=s.journey.pages.at(-1);
        assert.equal(page.pitch,signed);
        assert.equal(s.projects.find(p=>p.id===page.ref)?.pitch,signed);
        assert.equal(s.topicDesk,undefined);
      }
      if(oral) assert.equal(s.journey.pages.at(-1).answers,answers);
      verifyProgress(s);
      if (trace) {
        const snap=[s.rng,s.month,s.week,s.player.stats,s.counts,s.stage,scene.key,id];
        if(agenda) snap.push(s.journey.agenda,receipts(s),s.journey.phone.threads);
        if (lang==='en') trace.push(snap);
        else assert.deepEqual(snap,trace[pages.length-1],'Language changed play');
      }
    }
    assert.deepEqual(flights,footprint(s).routes.map(leg),'Boarding passes differ from the final itinerary');
    assert.doesNotMatch(statementText(s),/undefined|NaN/);
    const journal=journeyScreen(s,{screen:'game',readerPanel:'journal'},emptyMeta(),[]);
    const unresolved=journal.match(/.{0,60}(?:undefined|NaN|\{\w+\}).{0,60}/);
    assert.ok(!unresolved,unresolved?.[0]);
    if(extras || agenda || oral || pitching) audit(s,states);
    if (process.argv.includes('--trace')) console.log(seed,pace,pages.map(p=>p[1]).join(' '));
    return {seed,pace,stops:pages.length-screened,...(cinema?{screened,flights:flights.length}:{}),decisions:s.journey.pages.filter(p=>p.mode&8).length,months:s.month,end:s.ending.id,
      ...(!legacy?{talks:talks(s).length,deal:agreement(s)?.month,need:agreement(s)?.value}:{}),
      ...(oral?{orals:s.journey.pages.filter(p=>p.answers).length}:{}),
      ...(paperWork?{edits:s.journey.pages.filter(p=>p.kind==='proof').length}:{}),
      ...(pitching?{pitches:s.projects.filter(p=>p.pitch).length}:{}),
      ...(threads?{followups:s.projects.filter(p=>p.fromPaper).length,
        slides:s.journey.pages.filter(p=>p.slide).length,specials:s.journey.pages.filter(p=>p.special).length}:{}),
      ...(agenda?{...stats,bought:s.journey.purchases?.length||0,phone:s.journey.phone.actions.length,lead:s.counts.accepted}:{})};
  } catch(e) {
    console.error({seed,pace,lang,stage:s.stage,event:s.event,kind:scene?.kind,pages:pages.slice(-5),last:s.journey.pages.at(-1)});
    throw e;
  }
}

for (const pace of mode==='all'?modes:[mode]) {
  const runs=Array.from({length:count},(_,i)=>{
    const seed=i+first;
    if (!bilingual) return play(seed,pace,seed%2?'zh':'en');
    const trace=[];
    const en=play(seed,pace,'en',trace);
    const zh=play(seed,pace,'zh',trace);
    assert.deepEqual(en,zh,'Language changed outcome');
    return en;
  });
  const steps=runs.map(g=>g.stops);
  const decisions=runs.reduce((n,r)=>n+r.decisions,0)/runs.length;
  const avg=steps.reduce((a,b)=>a+b)/runs.length;
  console.table(runs);
  console.log(`${pace} · ${count} runs · ${avg.toFixed(1)} stops (${Math.min(...steps)}–${Math.max(...steps)}) · ${decisions.toFixed(1)} decisions · ${new Set(runs.map(r=>r.end)).size} endings · ${runs.filter(r=>r.end.startsWith('phd_')).length} PhDs`);
}
