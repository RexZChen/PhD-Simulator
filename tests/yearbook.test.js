import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, readUntil, scene } from './reader-helpers.js';
import { recordOf, turningPoint } from '../src/data/yearbook.js';
import { shortLabel } from '../src/data/calendar.js';
import { applicantReply } from '../src/data/ordinary.js';
import { validRun } from '../src/engine/save.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { forkIndex, rewind } from '../src/ui/rewind.js';
import { applicationReview,referenceReview } from '../src/ui/references.js';
import { excerpt } from '../src/ui/reference-excerpts.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

function resume(s) {
  const turn=rewind(s,64);
  let frame=turn.next();
  while(!frame.done) frame=turn.next();
  return frame.value;
}

test('the yearbook counts choices and attempts using the actual submission and decision dates',()=>{
  const s=readUntil(1,'end'),snapshot=structuredClone(s);
  const rec=recordOf(s),book=bookPages(s);
  assert.deepEqual(book.map(c=>c.kind),['cover','mail','work','time','market','life','atlas','timeline','reply','final']);
  assert.ok(rec.choices<s.journey.pages.length,'single actions such as opening a decision are not choices');
  assert.equal(book[0].choices,s.journey.pages.filter(p=>p.mode&8).length);
  assert.equal(rec.accepted,s.counts.accepted);
  assert.equal(rec.rejected,s.counts.rejected);
  assert.ok(rec.files.some(f=>f.attempt>1));
  assert.ok(rec.files.every(f=>f.decided==null || f.decided>=f.month));
  const first=rec.files.find(f=>f.outcome==='Accept');
  assert.ok(first.decided>first.month);
  const row=book.find(p=>p.kind==='timeline').rows.find(r=>r.icon==='paper');
  assert.equal(row.date,shortLabel(first.decided,s));
  assert.equal(book.find(c=>c.kind==='market').big,'#'+s.jobs.faculty.pool.rank);
  assert.deepEqual(s,snapshot);
});

test('mastering out while a faculty file is pending keeps the signatures without inventing a ranking',async()=>{
  await loadLanguage('zh');
  const filed=pick(readUntil(262,'target'),'research');
  const resit=readUntil(filed,'proposal');
  assert.equal(resit.jobs.faculty.stage,'sent');
  const s=pick(resit,'master');
  assert.equal(s.ending.id,'master');
  assert.equal(s.jobs.faculty.stage,'sent');
  assert.ok(s.month<s.jobs.faculty.due);
  const original=JSON.stringify(s);
  const report=applicationReview(s);
  assert.equal(report.big,s.letters.asked.filter(w=>w.status==='yes').length);
  assert.match(report.body,/Under consideration/);
  assert.doesNotMatch(referenceReview(s),/b-ranks/);
  try {
    setAppLanguage('zh');
    assert.match(bookPages(s).find(page=>page.kind==='market').body,/正在审阅/);
    assert.doesNotMatch(referenceReview(s),/b-ranks/);
  } finally {setAppLanguage('en');}
  assert.equal(JSON.stringify(s),original);
});

test('each five-year answer survives the final page and a language switch',async()=>{
  await loadLanguage('zh');
  const before=readUntil(221,'student_email');
  assert.equal(applicationReview(before),undefined,'no peeking at the letters early');
  const options=scene(before).options;
  assert.ok(options.length>=3);
  const answers=new Set();
  try {
    for(const {id} of options) {
      const after=readUntil(pick(before,id),'end');
      assert.equal(after.jobs.chosen,'tenure_track');
      assert.match(bookPages(after)[0].label,/, Ph\.D\.$/);
      const expected=applicantReply(after,id);
      for(const [index,lang] of ['en','zh'].entries()) {
        setAppLanguage(lang);
        const card=bookPages(after).find(c=>c.kind==='reply');
        assert.equal(card.body,expected[index]);
        answers.add(card.body);
      }
    }
    assert.equal(answers.size,options.length*2);
  } finally { setAppLanguage('en'); }
});

test('no offers leaves an application story, with no fabricated degree or academic statistics',()=>{
  const s=readUntil(89,'end');
  assert.equal(s.ending.id,'no_offer');
  const book=bookPages(s);
  assert.deepEqual(book.map(c=>c.kind),['cover','mail','timeline','final']);
  assert.equal(book[0].label,s.player.name);
  assert.equal(recordOf(s).months,0);
  assert.ok(recordOf(s).reused>0);
  const prior=resume(s);
  assert.equal(scene(prior).kind,'reuse');
  assert.ok(prior.journey.pages.length<s.journey.pages.length);
  assert.equal(s.phase,'ending');
});

for (const [seed,round,fork] of [[1,'file','target'],[14,'video','zoom'],[9,'campus','visit'],[117,'letters','committee']]) {
  test(`missing the ${round} round lets the player revisit ${fork} with the same applicant`,()=>{
    const s=readUntil(seed,'end');
    assert.equal(s.jobs.faculty.round,round);
    const at=forkIndex(s);
    assert.equal(at,turningPoint(s).index);
    const page=s.journey.pages[at];
    assert.equal(page.kind,fork);
    const old=structuredClone(s);
    const draft=resume(s),m=scene(draft);
    assert.deepEqual(s,old,'original ending is intact until a fresh save succeeds');
    assert.equal(m.kind,fork);
    assert.equal(draft.rng,page.rng);
    assert.equal(draft.player.name,s.player.name);
    assert.deepEqual(draft.journey.prior,{at,choice:page.choice});
    assert.deepEqual(draft.journey.pages.map(p=>p.choice),s.journey.pages.slice(0,at).map(p=>p.choice));
    assert.equal(applicationReview(draft),undefined);
    assert.ok(validRun(draft));
    const other=m.options.find(o=>o.id!==page.choice);
    const revised=readUntil(pick(draft,other.id),'end');
    assert.equal(revised.journey.pages[at].choice,other.id);
    assert.equal(revised.phase,'ending');
  });
}

test('a tampered or mixed-mode history cannot silently overwrite the ending',()=>{
  const s=readUntil(2,'end');
  const ending=structuredClone(s.ending);
  s.journey.pages[2].rng++;
  assert.throws(()=>resume(s),/ending is safe/);
  assert.deepEqual(s.ending,ending);
  s.journey.replayable=false;
  assert.equal(forkIndex(s),-1);
  assert.throws(()=>resume(s));
  assert.deepEqual(s.ending,ending);
});

test('opening the envelopes recalls only work this writer witnessed before signing',()=>{
  const warm=readUntil(14,'end',{fund:'help'}),cool=readUntil(1,'end',{fund:'help'});
  const letter=warm.letters.asked.find(w=>w.kind==='advisor');
  const sent=warm.journey.pages.findIndex(p=>p.kind==='fund');
  assert.ok(sent>=0 && sent<letter.pageCount);
  const response=referenceReview(warm);
  const pool=warm.jobs.faculty.pool;
  assert.match(response,/I changed one comma/);
  assert.match(response,/minus sign on page twelve/);
  assert.ok(response.includes(pool.percentile+'%') && response.includes(pool.letterPercentile+'%'));
  assert.match(referenceReview(cool),/assisted with the preparation/);
  assert.equal(excerpt({...warm,phase:'playing'},letter),'');
  assert.equal(excerpt(warm,{...letter,status:'no'}),'');
  assert.doesNotMatch(excerpt(warm,{...letter,pageCount:sent}),/one comma/);
  assert.doesNotMatch(excerpt(warm,{...letter,advisorId:'another-professor'}),/one comma/);
  try {
    setAppLanguage('zh');
    assert.match(referenceReview(warm),/改了个逗号/);
    assert.match(referenceReview(warm),/第十二页的负号/);
    assert.match(referenceReview(cool),/辅助工作/);
  } finally { setAppLanguage('en'); }
});

test('a pair of empty mailboxes can still lead back to a writer or the second application',()=>{
  const s=readUntil(2,'end',{route:'rent',statement:'reread',writer:'rec-5'});
  assert.equal(s.ending.id,'no_offer');
  const draft=resume(s);
  assert.equal(scene(draft).key,'route1');
  assert.equal(draft.journey.prior.choice,'rent');
  const changed=pick(draft,'topic');
  assert.equal(changed.journey.pages.at(-1).choice,'topic');
  assert.equal(s.journey.pages.at(-1).kind,'again');
});
