// Smoke-test the story path using the same rules as the browser. Counts are
// engine actions, not a forecast of taps or time for a human player.
// node scripts/play-stories.mjs [number of applicants] [off|work|protect|highlights|all] [--bilingual]
import assert from 'node:assert/strict';
import { fridays, sealedPaper } from '../src/data/story.js';
import { pushbacks } from '../src/data/minigames.js';
import { drawApplicant, activeProject } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { validRun } from '../src/engine/save.js';
import { choiceUnavailable, templateById } from '../src/engine/events.js';
import { currentBeat } from '../src/engine/epilogue.js';
import { cycleComplete, unopenedDecisions } from '../src/engine/apply.js';
import { enterStory, storyDispatch, storyBeat, storyPlans, remainingFiles,
  pendingInterview, openVenues, fridayNote } from '../src/engine/story.js';
import { statementText } from '../src/ui/statement.js';
import { storyApp } from '../src/ui/story.js';
import { sealedDesk } from '../src/ui/paper-mail.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const count=Number(process.argv[2] || 2);
const pace=process.argv[3] || 'all';
const bilingual=process.argv.includes('--bilingual');
const modes=['off','work','protect','highlights'];
assert.ok(Number.isInteger(count) && count>0 && [...modes,'all'].includes(pace));
const story=(id,value)=>({type:'STORY',id,value});

// Choose real controls. Do not repair a game, grant resources, reroll an
// outcome, or skip a surprise to get the player out of a stuck situation.
function next(s) {
  if (sealedPaper(s)) return story('read-paper');
  if (s.stage==='pushback') return {type:'PUSHBACK',id:pushbacks.find(x=>x.id===s.pushback.id).options[0].id};
  if (s.event) {
    const choices=templateById[s.event].choices.filter(c=>!choiceUnavailable(s,c));
    const option=choices.find(c=>!c.ending && !c.minigame) || choices[0];
    return {type:'CHOICE',id:option.id};
  }
  switch(s.phase) {
    case 'prep': return story('prepare',(s.seed+Number(!!s.flags.secondCycle))%2?'topic':'rent');
    case 'application': return remainingFiles(s).length?story('file'):{type:'ADMISSIONS'};
    case 'interviews': return pendingInterview(s)?story('skip-interview'):{type:'DECISIONS'};
    case 'admissions':
      if (unopenedDecisions(s).length) return story('read-rest');
      if (cycleComplete(s)) return {type:'CLOSE_CYCLE'};
      if (!s.offers.length) return {type:'WAIT_APRIL'};
      return {type:'ENROLL',id:s.applications.find(a=>a.schoolId===s.offers[0]).poiId};
  }
  switch(s.stage) {
    case 'report': return {type:'DISMISS_REPORT'};
    case 'milestone': return story('exam','balanced');
    case 'summons': return {type:'SUMMONS',id:'late'};
    case 'crisis': return {type:'CRISIS',id:'treat'};
    case 'trip':
      if (s.trip.phase==='visa') return {type:'TRIP_VISA',id:'normal'};
      if (s.trip.caughtScene) return {type:'TRIP_CAUGHT',id:'honest'};
      return story('conference',s.seed%2?'learn':'meet');
    case 'commencement': return {type:'TAKE_OFFER',id:s.jobs.market[0].kind};
    case 'epilogue': return {type:'EPILOGUE',id:currentBeat(s)?.choices[0].id || 'ok'};
    case 'minigame':
      assert.equal(s.minigame,'lecture');
      return {type:'LECTURE',worked:0,attention:0,caught:0};
    case 'plan': break;
    default: throw new Error('Unsupported stage '+s.stage);
  }
  const b=storyBeat(s);
  if (!b) return story('focus',storyPlans(s)[0].id);
  if (b.project && b.project.id!==s.activeProjectId) return {type:'SELECT_PROJECT',id:b.project.id};
  const page=fridayNote(s);
  if (['rebut','recycle'].includes(b.id) && page && page.cost<=s.player.stats.energy) return story('use-note',b.project.id);
  switch(b.id) {
    case 'references': return story('job-search','ask');
    case 'postings': return story('job-search','standard');
    case 'friday': return story('friday',(s.seed>>s.story.choices.length)&1);
    case 'request': return {type:s.player.stats.energy<10?'REQUEST_DECLINE':'REQUEST_DO',id:b.request.id};
    case 'recycle': return {type:'RECYCLE',id:'revise'};
    case 'rebut': return {type:'REBUT',id:'careful'};
    case 'revise': return {type:'REVISE',id:b.item.id};
    case 'submit-now': return story('submit-now',openVenues(s,b.project)[0].id);
    default: return {type:b.id.replaceAll('-','_').toUpperCase()};
  }
}

function play(seed,mode,lang,reference) {
  setAppLanguage(lang);
  let s=enterStory(prepareRun(drawApplicant(seed)));
  s=storyDispatch(s,story('speed',mode));
  const trace=[];
  let steps=0;
  try {
    while (s.phase!=='ending') {
      assert.ok(++steps<=1100,'Did not finish');
      assert.ok(validRun(s),'Invalid autosave');
      if (!['trip','commencement','epilogue'].includes(s.stage)) {
        const html=sealedPaper(s)?sealedDesk(s,true):storyApp(s,{buddyEnabled:true});
        assert.doesNotMatch(html,/undefined|NaN/);
      }
      const action=next(s);
      trace.push([s.month,s.phase,s.event || s.stage,activeProject(s)?.status,action]);
      if (trace.length>8) trace.shift();
      s=storyDispatch(s,action);
      if (reference) {
        const turn=[action,s.month,s.week,s.event,s.stage,s.rng,s.player.stats,s.counts.accepted,s.counts.rejected];
        if (lang==='en') reference.push(turn);
        else assert.deepEqual(turn,reference[steps-1],`Language changed turn ${steps} of seed ${seed} (${mode})`);
      }
    }
    assert.ok(validRun(s));
    assert.doesNotMatch(statementText(s),/undefined|NaN/);
    return {steps,id:s.ending.id,fullTable:s.story.choices.length===fridays.length};
  } catch(error) {
    console.error({seed,mode,lang,steps,trace});
    throw error;
  }
}
for (const mode of pace==='all'?modes:[pace]) {
  const games=Array.from({length:count},(_,i)=>{
    const seed=i+1;
    if (!bilingual) return play(seed,mode,seed%2?'zh':'en');
    const reference=[];
    const en=play(seed,mode,'en',reference);
    const zh=play(seed,mode,'zh',reference);
    assert.deepEqual(zh,en,`Language changed the ending of seed ${seed} (${mode})`);
    return en;
  });
  const steps=games.reduce((sum,g)=>sum+g.steps,0);
  const endings=new Set(games.map(g=>g.id));
  const table=games.filter(g=>g.fullTable).length;
  console.log(`${mode} · ${count} ${bilingual?'matching EN/ZH pairs':'runs'} · ${endings.size} endings · ${table} complete Friday stories · ${(steps/count).toFixed(1)} actions per run`);
}
