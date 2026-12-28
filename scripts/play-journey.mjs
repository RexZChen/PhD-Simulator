// Play the reader with real decisions only. No injected progress or recovered
// energy. Usage: npm run test:journey -- 12 [story|quick|all] [--bilingual]
// [--varied] [--extras] [--phone] [--start=300]
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { validRun } from '../src/engine/save.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { statementText } from '../src/ui/statement.js';
import { chapterView, chapterDate, historyTitle, consequence } from '../src/ui/chapter.js';
import { journeyScreen } from '../src/ui/journey.js';
import { emptyMeta } from '../src/engine/save.js';
import { notifications,respond } from '../src/ui/phone.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { rewind,forkIndex } from '../src/ui/rewind.js';

const count=Number(process.argv[2]||4);
const mode=process.argv[3]||'all';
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
  if (kind==='route') return (s.seed+Number(!!s.flags.secondCycle))%2?'topic':'rent';
  if (kind==='friday') return String((s.seed>>s.story.choices.length)&1);
  if (kind==='event') {
    const safe=options.filter(c=>!c.detail.ending && !c.detail.endingOnFail && !c.detail.minigame);
    if (safe.length) return safe[s.seed%safe.length].id;
  }
  if (['job','interview','trip','buddy','after'].includes(kind)) return options[s.seed%options.length].id;
  return options[0].id;
}

// A funding panel can update the result on a much earlier application.
// Compare the fork with the actual state before the original decision.
function snapshot(s) {
  const {player,flags,counts,relationship,stage,jobs}=s;
  return structuredClone({player,flags,counts,relationship,stage,jobs,
    pending:s.journey.pages.map(p=>[p.choice,p.key,p.ref,p.result,p.aside,p.mode]),
    projects:s.projects.map(p=>[p.id,p.progress,p.status,p.draft]),phone:s.journey.phone.actions});
}
function audit(s,states) {
  const cards=bookPages(s);
  for(let i=0;i<cards.length;i++) {
    const body=journeyScreen(s,{screen:'game',yearPage:i},emptyMeta(),[]);
    assert.ok(body.includes(`data-sheet="${cards[i].kind}"`));
    assert.doesNotMatch(body,unresolvedText);
  }
  const at=forkIndex(s);
  if(at<0) return;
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
}

function visit(s,scene) {
  if(s.program && s.journey.pages.length%5===0)
    assert.doesNotMatch(journeyScreen(s,{screen:'game',readerPanel:'file'},emptyMeta(),[]),unresolvedText);
  const feed=notifications(s);
  assert.doesNotMatch(feed,unresolvedText);
  if(!phone) return s;
  const actions=[...feed.matchAll(/data-service="(\w+)" data-id="(\w+)" data-turn=/g)];
  if(!actions.length) return s;
  const [,service,id]=actions[(s.journey.pages.length+s.seed)%actions.length];
  const draft=respond(s,{service,id,turn:scene.token});
  assert.ok(validRun(draft));
  assert.equal(journeyMoment(draft).token,scene.token);
  return draft;
}

function play(seed,pace,lang,trace) {
  setAppLanguage(lang);
  let s=enterJourney(prepareRun(drawApplicant(seed)),pace);
  const pages=[],states=[];
  let scene;
  try {
    while (true) {
      assert.ok(validRun(s),'Invalid autosave');
      scene=journeyMoment(s);
      const view=chapterView(s,scene);
      const p=s.journey.pages.at(-1);
      const text=[view.title,view.body,view.kicker,chapterDate(s),consequence(s,p),p && historyTitle(s,p),
        ...scene.options.map(o=>view.labels[o.id])];
      assert.ok(view.title && scene.options.every(o=>view.labels[o.id]),'Missing text');
      assert.doesNotMatch(text.join(' '),/undefined|NaN|\{\w+\}/);
      if (s.phase==='ending') break;
      assert.ok(pages.length<140,'Did not finish');
      assert.ok(scene.kind!=='resume' && scene.options.length,'Empty scene');
      if(extras || phone) s=visit(s,scene);
      if(extras) states.push(snapshot(s));
      const id=decide(s,scene);
      pages.push([s.month,scene.key,id]);
      s=choosePage(s,id);
      if (trace) {
        const snap=[s.rng,s.month,s.week,s.player.stats,s.counts,s.stage,scene.key,id];
        if (lang==='en') trace.push(snap);
        else assert.deepEqual(snap,trace[pages.length-1],'Language changed play');
      }
    }
    assert.doesNotMatch(statementText(s),/undefined|NaN/);
    const journal=journeyScreen(s,{screen:'game',readerPanel:'journal'},emptyMeta(),[]);
    const unresolved=journal.match(/.{0,60}(?:undefined|NaN|\{\w+\}).{0,60}/);
    assert.ok(!unresolved,unresolved?.[0]);
    if(extras) audit(s,states);
    if (process.argv.includes('--trace')) console.log(seed,pace,pages.map(p=>p[1]).join(' '));
    return {seed,pace,stops:pages.length,decisions:s.journey.pages.filter(p=>p.mode&8).length,months:s.month,end:s.ending.id};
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
