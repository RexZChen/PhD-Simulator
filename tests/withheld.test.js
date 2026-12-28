import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil } from './reader-helpers.js';
import { candidate } from './timeline-fixtures.js';
import { askLetter, letterCount, lettersReady, packetStrength, packetVerdictText } from '../src/engine/letters.js';
import { buildCV } from '../src/engine/epilogue.js';
import { lastName, say } from '../src/engine/state.js';
import { applicationReview, referenceReview } from '../src/ui/references.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const notices = s => s.inbox.filter(m=>m.sender==='Faculty Search Support');
const complete = s => notices(s).filter(m=>m.subject==='Your reference list is complete');
const piOnCV = s => (s.cv || buildCV(s)).lines.some(l=>l.section==='people' &&
  l.text.includes('Prof. '+lastName(s.advisor.name)));

test('four outside signatures cannot replace the withheld supervisor letter in the inbox, CV or yearbook',async()=>{
  const before=readUntil(170,'retention');
  assert.equal(letterCount(before),0);
  const handover=readUntil(before,'end',{retention:'handover'});
  assert.equal(letterCount(handover),4);
  assert.ok(lettersReady(handover));
  assert.equal(complete(handover).length,1);
  const s=readUntil(before,'end',{retention:'chair'});
  assert.equal(s.flags.withheldBy,s.advisor.id);
  assert.equal(letterCount(s),4);
  assert.equal(lettersReady(s),false);
  assert.equal(s.jobs.faculty.round,'letters');
  assert.equal(packetStrength(s).verdict,'short');
  assert.match(packetVerdictText(s),/No letter from your advisor/);
  assert.equal(complete(s).length,0);
  const mail=notices(s)[0];
  assert.match(mail.body,/No letter from your advisor/);
  assert.equal(piOnCV(s),false);
  const card=applicationReview(s);
  assert.equal(card.kind,'market');
  assert.equal(card.big,4);
  assert.match(card.title,/no supervisor/);
  assert.match(referenceReview(s),/Supervisor’s letter missing/);
  const saved=JSON.stringify(s);
  await loadLanguage('zh');
  try {
    setAppLanguage('zh');
    assert.match(say(s,mail.body,mail.i18nBody),/没有你导师的推荐信/);
    assert.match(applicationReview(s).title,/缺导师/);
    assert.match(referenceReview(s),/缺导师推荐信/);
    assert.equal(JSON.stringify(s),saved);
  } finally { setAppLanguage('en'); }
});

test('a later dispute over the defense chair does not revoke a signed letter',()=>{
  const before=readUntil(124,'retention');
  assert.ok(lettersReady(before));
  assert.ok(before.letters.closed);
  const s=readUntil(before,'end',{retention:'chair'});
  assert.equal(s.flags.withheldBy,s.advisor.id);
  assert.deepEqual(s.letters,before.letters);
  assert.equal(complete(s).length,1);
  assert.ok(piOnCV(s));
  assert.ok(referenceReview(s).includes(s.advisor.name));
  assert.doesNotMatch(referenceReview(s),/Supervisor’s letter missing/);
  const f=s.jobs.faculty,card=applicationReview(s);
  assert.equal(f.pool.rank,1);
  assert.ok(f.vote>1);
  assert.match(card.label,/File review/);
  assert.equal(card.stats[2][1],f.vote+'/'+f.visitors);
  assert.match(card.body,/hired someone else/);
});

test('when the supervisor is the fifth signature, only that signature triggers the completion notice',()=>{
  const s=candidate(18);
  s.flags.collabOffer=true;
  s.collabFrom='Outside collaborator';
  const sign=id=>{
    s.rng=42;
    assert.equal(askLetter(s,id).status,'yes');
  };
  for(const id of ['w-comm-0','w-comm-1','w-comm-2','w-collab']) sign(id);
  assert.equal(complete(s).length,0);
  const refused=structuredClone(s);
  refused.rng=1;
  assert.equal(askLetter(refused,'w-advisor').status,'no');
  assert.equal(piOnCV(refused),false);
  assert.equal(complete(refused).length,0);
  sign('w-advisor');
  assert.ok(lettersReady(s));
  assert.match(complete(s)[0].body,/5 confirmed/);
  sign('w-chair');
  assert.equal(complete(s).length,1);
});
