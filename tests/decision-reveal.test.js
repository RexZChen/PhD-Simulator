import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick, scene } from './reader-helpers.js';
import { paperLetters } from '../src/data/story.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { decisionReceipt } from '../src/ui/decision-reveal.js';

test('a sealed letter earns no stamp until the actual decision, in either language',async()=>{
  await loadLanguage('zh');
  const held=readUntil(1,'paper');
  const letter=paperLetters(held)[0];
  const opened=pick(held,'open');
  const before=structuredClone(opened);
  assert.equal(decisionReceipt(held),'');
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const html=decisionReceipt(opened);
      assert.match(html,/data-action="journey-album"/);
      assert.match(html,/aria-haspopup="dialog"/);
      assert.ok(html.includes(letter.file.venue));
      assert.ok(html.includes(lang==='en'?'Try '+letter.attempt:'第 '+letter.attempt+' 投'));
      assert.match(html,lang==='en'?/Accepted!/:/录用了/);
      assert.match(html,lang==='en'?/Paper album/:/论文集邮册/);
      assert.match(decisionReceipt(opened,3),lang==='en'?/Album \+3/:/集邮册 \+3/);
      assert.equal(decisionReceipt(held,3),'');
      assert.equal(decisionReceipt(opened),html);
      assert.equal(decisionReceipt(held),'');
    }
    assert.deepEqual(opened,before);
  } finally {setAppLanguage('en');}
});

test('the first open outcome stays visible without leaking the next sealed resubmission',()=>{
  const project={kind:'main',id:'p',submissionHistory:[
    {outcome:'Reject',venue:'A < B & C',month:1,decided:2},
    {outcome:'Accept',venue:'SECRET VENUE',month:3,decided:4},
  ]};
  const page={kind:'paper',rejected:1,decisions:[{id:'p',attempt:1}]};
  const s={projects:[project],story:{mail:{open:false,letters:[{id:'p',attempt:2}]}},journey:{pages:[page]}};
  const html=decisionReceipt(s);
  assert.match(html,/A &lt; B &amp; C · Try 1/);
  assert.match(html,/data-tone="returned"/);
  assert.doesNotMatch(html,/SECRET|Accept|Try 2/);
  project.submissionHistory[1].outcome='Award nomination';
  assert.equal(decisionReceipt(s),html);
  s.story.mail.open=true;
  s.journey.pages.push({kind:'paper',accepted:1,decisions:[{id:'p',attempt:2}]});
  const revealed=decisionReceipt(s);
  assert.match(revealed,/data-tone="gold"/);
  assert.match(revealed,/Award nomination/);
  assert.match(revealed,/SECRET VENUE · Try 2/);
  s.journey.pages.push({kind:'term'});
  assert.equal(decisionReceipt(s),'');
});

test('a mixed packet shows every venue and its own verdict in one tappable receipt',()=>{
  const held=readUntil(9,(_,m)=>m.kind==='paper' && m.info.length>1);
  assert.equal(decisionReceipt(held),'');
  const opened=pick(held,'open');
  const html=decisionReceipt(opened);
  assert.match(html,/data-tone="mixed"/);
  assert.match(html,/1 accepted · 1 rejected/);
  assert.equal(html.match(/<button/g).length,1);
  for(const {file,attempt} of scene(held).info) {
    assert.ok(html.includes(file.venue+' · Try '+attempt+' · '+file.outcome));
  }
});
