import test from 'node:test';
import assert from 'node:assert/strict';
import { newJourney,journeyMoment as scene,choosePage as pick } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { eligible,templateById } from '../src/engine/events.js';
import { validRun } from '../src/engine/save.js';
import { lastMonth } from '../src/data/horizon.js';
import { chapterView,consequence } from '../src/ui/chapter.js';
import { phonePage } from '../src/ui/phone.js';
import { choiceCue } from '../src/ui/choice-cues.js';
import { rewind } from '../src/ui/rewind.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { editProof } from '../src/engine/proofs.js';
import { lateEdits } from '../src/data/late-edits.js';
import { proofView,memory } from '../src/ui/proof-copy.js';
import { redraw } from '../src/engine/redraw.js';
import { firstPaper } from './proof-path.js';

await loadLanguage('zh');
const run=(seed,sceneSet=0,readerPace='quick')=>newJourney(prepareRun(drawApplicant(seed)),{sceneSet,readerPace});
const play=(s,id)=>pick(s,id,{paperWork:true});
function until(s,stop) {
  for(let turn=0;turn<240;turn++){
    const m=scene(s);
    if(stop===m.kind || m.kind==='event' && m.key===stop) return s;
    const o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    assert.ok(o?.id,'could not reach '+stop+' from seed '+s.seed);
    s=play(s,o.id);
  }
  throw Error('unreachable '+stop);
}
const choices=s=>scene(s).options.map(o=>o.id);
const replay=(end,at)=>{
  const frames=rewind(end,99,at);
  let frame;
  do frame=frames.next();while(!frame.done);
  return frame.value;
};

test('the second advising dispute opens a written plan, and the same PI must honor it for a year',()=>{
  const first=until(run(22),'conflict');
  assert.deepEqual(choices(first),['mediate','exit']);
  const again=until(play(first,'mediate'),'conflict');
  assert.deepEqual(choices(again),['pact','mediate','exit']);
  assert.equal(choiceCue(again,scene(again)).id,'pact');
  const settled=play(again,'pact');
  assert.equal(settled.flags.pactAdvisor,again.advisor.id);
  assert.ok(validRun(settled));
  const page=settled.journey.pages.at(-1);
  for(const lang of ['en','zh']){
    setAppLanguage(lang);
    try {
      assert.match(consequence(settled,page),lang==='en'?/one-year plan/:/一年/);
      assert.match(chapterView(again,scene(again)).labels.pact[0],lang==='en'?/deadlines/:/日期/);
    }finally{setAppLanguage('en');}
  }
  const check=structuredClone(settled);
  check.relationship.conflict=95;
  check.month=again.month+11;
  assert.equal(eligible(check,templateById.conflict),false);
  check.month++;
  assert.equal(eligible(check,templateById.conflict),true);
  const end=until(settled,'end');
  assert.ok(validRun(end));
  const back=replay(end,again.journey.pages.length);
  assert.deepEqual(choices(back),choices(again));
  assert.equal(back.flags.pactAdvisor,undefined);
});

test('one extension can cover two named offers without overwriting an explicit keep or withdrawal',()=>{
  const first=until(run(1),'startDate');
  const m=scene(first);
  assert.equal(m.info.others.length,1);
  assert.deepEqual(choices(first),['extendAll','extend','keep','withdraw']);
  const html=phonePage(first,{phoneFocus:'linkedin',phoneTab:'jobs'});
  assert.ok(html.includes('extendAll'));
  assert.ok(html.includes(m.info.others[0].orgName));
  const row=(s,key)=>[s.jobs.regional,...s.jobs.searches].find(a=>a?.employerId===key);
  const together=play(first,'extendAll');
  assert.equal(row(together,m.key).startBy,lastMonth(first));
  assert.equal(row(together,m.info.others[0].employerId).startBy,lastMonth(first));
  const end=until(together,'end');
  assert.ok(validRun(end));
  assert.equal(end.journey.pages.filter(p=>p.kind==='startDate').length,1);
  assert.deepEqual(choices(replay(end,first.journey.pages.length)),choices(first));
  for (const id of ['keep','withdraw','extend']) {
    const next=until(play(first,id),'startDate');
    // A withdrawn application can already have a replacement in hand.
    // That new position can be extended, but never the old one.
    assert.ok(!scene(next).info.others.some(a=>a.employerId===m.key));
    if(id!=='withdraw') assert.ok(!choices(next).includes('extendAll'));
    const a=row(next,m.key);
    assert.equal(a.startBy,id==='extend'?lastMonth(first):m.info.startBy);
    if(id==='withdraw') assert.equal(a.stage,'withdrawn');
    if(choices(next).includes('extendAll'))
      assert.deepEqual(row(play(next,'extendAll'),m.key),a);
    assert.notEqual(scene(next).key,m.key);
  }
});

test('fresh drafts and resubmissions each rotate without losing a saved or rewound question',()=>{
  const r=run(4,4,'story');
  assert.equal(redraw(r,scene(r).token,null,5).journey.sceneSet,4);
  const first=until(r,'proof');
  assert.equal(scene(first).key,'figure');
  const end=until(first,'end');
  assert.ok(validRun(end));
  const edits=end.journey.pages.filter(p=>p.kind==='proof');
  const fresh=edits.filter(p=>p.value===1);
  const retry=edits.filter(p=>p.value>1);
  assert.ok(fresh.length>=3);
  assert.equal(new Set(fresh.slice(0,7).map(p=>p.key)).size,Math.min(fresh.length,7));
  assert.equal(new Set(retry.slice(0,3).map(p=>p.key)).size,Math.min(retry.length,3));
  assert.ok(edits.some(p=>lateEdits[p.key]));
  const back=replay(end,first.journey.pages.length);
  assert.equal(back.journey.sceneSet,4);
  assert.deepEqual(scene(back).options,scene(first).options);
  const old=run(4,3);
  delete old.journey.sceneSet;
  assert.equal(scene(until(old,'proof')).key,'abstract');
});

test('every new edit has a costed choice, its own receipt and a matching pre-decision thought',()=>{
  const {proof}=firstPaper();
  for(const [key,entry] of Object.entries(lateEdits)) {
    const options=Object.keys(entry.options).map(id=>({id}));
    assert.equal(options.length,3);
    for(const {id} of options) {
      const s=structuredClone(proof.s);
      const page={kind:'proof',key,choice:id};
      const before=s.player.stats.energy;
      editProof(s,page);
      s.journey.pages.push(page);
      const edit=entry.options[id];
      assert.equal(s.player.stats.energy,Math.max(0,before+(edit.effects.energy||0)));
      const file=s.projects.find(p=>p.id===page.ref);
      for(const lang of ['en','zh']){
        setAppLanguage(lang);
        try {
          const index=Number(lang==='zh');
          const body=proofView(s,{key,options,info:file});
          assert.equal(body.labels[id][0],edit.label[index]);
          assert.equal(memory(s,file,page.value),edit.doubt[index]);
          assert.ok(s.history[page.note].i18n.pair[index]);
        }finally{setAppLanguage('en');}
      }
    }
  }
});
