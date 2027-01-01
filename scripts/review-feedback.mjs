// Reproduce the selected runs in docs/feedback-review.zh.md.
// These are deliberately selected paths. Their outcomes are not population estimates.
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { prelimRecord, proposalRecord, defenseRecord } from '../src/data/objectives.js';
import { askForPitch, pitchHand } from '../src/data/pitch.js';
import { editPitch } from '../src/engine/pitch.js';
import { choiceCue } from '../src/ui/choice-cues.js';
import { chapterView } from '../src/ui/chapter.js';
import { paperBeat } from '../src/ui/paper-beats.js';
import { preparedTalk,suggestedPitch } from '../src/ui/coffee-break.js';
import { caseFor } from '../src/data/thesis-story.js';
import { validFollow } from '../src/data/future-work.js';
import { statMenu } from '../src/ui/quick-actions.js';
import { quickValues } from '../src/engine/quick-actions.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

await loadLanguage('zh');
const totals={};
const add=(k,n=1)=>totals[k]=(totals[k]||0)+n;
const safe=options=>options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || options[0];

// Follow all three markets, prefer the postdoc, alternate exits. The second
// batch also varies funding work, timing, preferred lab and negotiation.
function choose({kind,key,info,options},seed,vary) {
  const preferred=kind==='job'?options.find(o=>o.detail?.kind==='postdoc'):
    kind==='searchPlan'?options.find(o=>o.id==='all'):
    kind==='pdSign'?options.find(o=>o.id===(seed%2?info.school:info.firm)):null;
  if(preferred) return preferred;
  if(vary) {
    const choices={
      job_market:['faculty','postdoc','industry','later'][seed%4],direction:['academic','industry'][seed%2],
      job_market_late:'faculty',fund:'help',labList:['pd-research','pd-frontier','pd-regional'][seed%3],
      pdProject:['team','publish','demo'][seed%3],deal:kind==='defenseTalk'?'cut':null,
    };
    const alt=options.find(o=>o.id===(choices[key]||choices[kind]));
    if(alt) return alt;
  }
  return safe(options);
}

function checkExam(s,key) {
  add(key);
  if(key==='prelim') {
    const record=prelimRecord(s);
    assert.ok(record.submitted && record.gpa>=3.5 && record.eligible);
    add('prelim_'+record.status);
  } else if(key==='proposal') {
    const record=proposalRecord(s);
    assert.ok(record.have>=3 && record.eligible);
  } else {
    const record=defenseRecord(s);
    assert.ok(s.milestones.scope && record.agreed && record.have>=record.need);
    if(record.accepted===1 && record.credited===2) add('onePlusTwo');
  }
}

function checkText(s,scene,seen) {
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const view=chapterView(s,lang==='en'?scene:journeyMoment(s));
    if(!view) continue;
    const labels=scene.options.map(o=>view.labels?.[o.id]).map(x=>Array.isArray(x)?x.join('|'):x);
    assert.ok(labels.every(Boolean),scene.key+' has a missing label');
    assert.equal(new Set(labels).size,labels.length,scene.key+' has duplicate labels');
    assert.doesNotMatch([view.title,view.body,...labels].join(' '),/\bundefined\b|\bNaN\b|\[object Object\]|\{[a-zA-Z_]+\}/);
    if(lang==='zh' && labels.length>1) {
      const printed=JSON.stringify([view.title,...labels.map(x=>x.split('|')[0])]);
      if(seen.has(printed)) add('repeatedPrompts');
      seen.add(printed);
    }
  }
  setAppLanguage('en');
}

function checkRun(seed,mode) {
  const seen=new Set();
  let s=newJourney(prepareRun(drawApplicant(seed)),{readerPace:mode==='story'?'story':'quick'});
  for(let turn=0;turn<240;turn++) {
    assert.ok(validRun(s));
    const scene=journeyMoment(s);
    if(scene.kind==='end') break;
    if(scene.kind==='exam') checkExam(s,scene.key);
    if(scene.kind==='lastYear') add('lastYear_'+scene.key);
    const cue=choiceCue(s,scene);
    if(cue) add('cue_'+cue.reason);
    if(s.phase==='playing' && turn%13===0 && seed<=16) {
      for(const [stat,value] of Object.entries(quickValues(s))) if(value!=null) {
        const menu=statMenu(s,stat,3);
        // A capped meter collects alternatives for several pages. Count
        // only the cards the player sees before tapping More.
        add('stat_'+(menu.reason||Math.min(3,menu.ideas.length)));
        if(menu.related) add('relatedMenus');
      }
    }
    checkText(s,scene,seen);
    s=choosePage(s,choose(scene,seed,mode==='varied').id,{paperWork:true});
  }
  assert.equal(journeyMoment(s).kind,'end');
  add('runs');
  if(!s.ending.id.startsWith('phd_')) return add(s.ending.id);
  add('graduates');
  const offers=s.jobs.market.map(o=>o.kind);
  add('offers_'+offers.length);
  if(s.jobs.postdoc) {
    add('postdocMonths_'+s.jobs.postdoc.months);
    if(!offers.includes('tenure_track') && s.jobs.chosen==='tenure_track') add('postdocToTTWithoutInitialTT');
  }
}

// Take visible cards only, varying which one and how to phrase the title.
// Stay with one manuscript on revisions. Keep all mail open for inspection.
function checkPitches(seed,readerPace) {
  const picks=[];
  let s=newJourney(prepareRun(drawApplicant(seed)),{readerPace,sceneSet:seed});
  for(let i=0;i<488;i++) {
    const scene=journeyMoment(s);
    if(scene.kind==='end') break;
    if(scene.kind==='labLoop') {
      const edit=(mode,id)=>s=editPitch(s,{turn:scene.token,mode,id});
      edit('open');
      for(let j=0;j<3;j++) edit('pick',pitchHand(s,s.topicDesk)[(seed+j+picks.length)%3]);
      edit('style',(seed+picks.length)%3);
      edit('sign');
      assert.ok(validRun(s));
      picks.push(s.topicDesk.signed);
    }
    s=choosePage(s,safe(scene.options).id,{pitchPapers:true,paperWork:true,handMail:true});
    assert.ok(validRun(s));
  }
  assert.equal(journeyMoment(s).kind,'end');
  const papers=s.projects.filter(p=>p.kind==='main' && !p.prior);
  assert.deepEqual(papers.map(p=>p.pitch),picks);
  assert.equal(new Set(papers.map(p=>p.title)).size,papers.length);
  add('runs');
  add('pitches',picks.length);
  add('submissions',papers.reduce((n,p)=>n+p.submissionHistory.length,0));
  add('accepted',papers.filter(p=>p.status==='Accepted').length);
}

// No editor, just the visible defaults. Alternate between ordinary
// decisions and trying a one-off opportunity as soon as it appears.
function checkThreads(seed,readerPace) {
  const special=seed%2===0;
  let s=newJourney(prepareRun(drawApplicant(seed)),{readerPace,sceneSet:seed});
  for(let i=0;i<488;i++) {
    const m=journeyMoment(s);
    if(m.kind==='end') break;
    const visible=preparedTalk(s);
    const view=paperBeat(visible,m,chapterView(visible,m));
    const actions=[...(m.base??m.options),...(m.bonus?[m.bonus]:[])];
    const labels=actions.map(o=>view.labels[o.id]).map(v=>Array.isArray(v)?v[0]:v);
    assert.ok(labels.every(Boolean),'Missing button at '+m.key);
    assert.doesNotMatch([view.title,view.body,...labels].join(' '),/\bundefined\b|\bNaN\b|\[object Object\]|\{[a-zA-Z_]+\}/);
    if(m.locked) {
      assert.ok(m.options.length>=2 && m.options.every(o=>o.id!==m.locked.id));
      add('locked_'+m.locked.stat);
    }
    const selected=special && m.bonus || choose(m,seed,special);
    const options={pitchPapers:askForPitch(s,{}),paperWork:true,handMail:true};
    if(m.kind==='labLoop') Object.assign(options,suggestedPitch(s));
    if(m.kind==='exam') {
      checkExam(s,m.key);
      if(selected.id!=='master' && visible.journey.slide) {
        const slide=options.slide=visible.journey.slide;
        add('slides_'+slide.key);
        const {answer}=caseFor(s,slide);
        if(answer && slide.ids.includes(answer.id)) {
          add('promisesPresented');
          if(slide.pending.includes(answer.id)) add('promisesInReview');
        }
      }
    }
    const next=choosePage(s,selected.id,options);
    const page=next.journey.pages.at(-1);
    if(page.fromPaper) {
      assert.ok(validFollow(s,page.fromPaper,page.pitch));
      add('followups');
    }
    if(page.pitch) add('pitches');
    if(page.special) add('move_'+page.special);
    if(page.nerves) add('nervousMeetings');
    assert.ok(validRun(next),m.key);
    add('choices');
    s=next;
  }
  assert.equal(journeyMoment(s).kind,'end');
  add('runs');
  if(s.ending.id.startsWith('phd_')) {
    add('graduates');
    add('offers_'+s.jobs.market.length);
  }
}

const batch=(from,to,mode,play)=>{
  for(let seed=from;seed<=to;seed++) {
    try { play(seed,mode); }
    catch(error) { console.error({mode,seed}); throw error; }
  }
  console.error('Checked',mode,from,'through',to);
};
if(process.argv.includes('--threads')) {
  for(const pace of ['quick','story']) {
    setAppLanguage(pace==='quick'?'zh':'en');
    batch(1,12,pace,checkThreads);
  }
} else if(process.argv.includes('--pitch')) {
  for(const pace of ['quick','story']) batch(1,12,pace,checkPitches);
} else {
  batch(1,36,'first',checkRun);
  batch(37,72,'varied',checkRun);
  batch(1,14,'story',checkRun);
}
console.log(JSON.stringify(totals,null,2));
