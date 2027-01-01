import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newJourney,journeyMoment,choosePage } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { lastSpan,lastDecision } from '../src/data/journey-pages.js';
import { lastDecisions } from '../src/data/album.js';
import { clipFor } from '../src/ui/proof-film.js';
import { decisionReceipt } from '../src/ui/decision-reveal.js';
import { dealReceipt } from '../src/ui/defense-talk.js';
import { phoneTour } from '../src/ui/phone.js';
import { recordOf } from '../src/data/yearbook.js';
import { degreeEvents } from '../src/ui/degree-line.js';
import { readUntil } from './reader-helpers.js';

const start=()=>newJourney(prepareRun(drawApplicant(1)));
const choices={cinema:true,paperWork:true,handMail:true};
const skip=s=>{
  while(s.journey.live) s=choosePage(s,'go',choices);
  return s;
};

test('a deal still has a receipt after the next few days of campus life',()=>{
  const deal=readUntil(start(),'deal');
  const movie=choosePage(deal,'cut',choices);
  assert.ok(movie.journey.live);
  const next=skip(movie);
  assert.match(dealReceipt(next),/class="j-deal"/);
  assert.equal(lastDecision(next).result,'signed');
  assert.equal(lastSpan(next).kind,'defenseTalk');
  assert.ok(lastSpan(next).elapsed>=4);
});

test('one life retains unlocks, results, awarded offers, exam history and sealed mail between stops',()=>{
  let s=start();
  let screenings=0,verbs=0,grants=0,mail=0,defenses=0,firsts=0;
  for(let turn=0;turn<240;turn++){
    const m=journeyMoment(s);
    const option=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    if(!option) break;
    const after=choosePage(s,option.id,choices);
    verbs++;
    if(after.journey.live) screenings++;
    const next=skip(after);
    const tail=next.journey.pages.slice(s.journey.pages.length);
    assert.equal(lastDecision(next),tail[0]);
    assert.ok(tail.slice(1).every(p=>p.kind==='campus'));
    const aside=tail.findLast(p=>p.aside!=null)?.aside;
    if(aside!=null && tail.at(-1).kind==='campus') {
      assert.equal(lastSpan(next).aside,aside);
      assert.ok(next.history[aside]);
      grants++;
    }
    const unlock=Object.entries(after.journey.phone?.first||{}).find(([app,i])=>
      i===after.journey.pages.length && app==='openreview');
    if(unlock && after.journey.live) {
      assert.match(phoneTour(next,journeyMoment(next)),/OpenRegret/);
      firsts++;
    }
    if(m.kind==='paper') {
      const file=m.info[0];
      assert.ok(!degreeEvents(s).some(e=>e.attempt===file.attempt && e.title===file.project.title &&
        ['win','reject'].includes(e.kind)));
      if(tail.length>1){
        mail++;
        assert.ok(lastDecisions(next).some(d=>d.project.id===file.project.id && d.attempt===file.attempt));
        assert.match(decisionReceipt(next),/class="j-decision"/);
        assert.equal(clipFor(next,'result',tail[0],true).p.id,file.project.id);
      }
    }
    if(m.kind==='exam' && m.key==='defense') defenses++;
    s=next;
  }
  assert.equal(s.phase,'ending');
  assert.ok(screenings>=8 && grants>0 && mail>0 && defenses>0 && firsts>0,
    JSON.stringify({screenings,grants,mail,defenses,firsts}));
  for(const p of s.journey.pages) delete p.mode;
  assert.equal(recordOf(s).choices,verbs);
});
