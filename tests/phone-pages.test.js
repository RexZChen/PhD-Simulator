import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene } from './reader-helpers.js';
import { firstPaper } from './proof-path.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { services } from '../src/data/phone.js';
import { paperLetters } from '../src/data/story.js';
import { myProfile } from '../src/engine/scholar.js';
import { notifications, phonePage, respond } from '../src/ui/phone.js';

const open=(s,phoneFocus,phoneSort='cites')=>phonePage(s,{phoneFocus,phoneSort});

test('my final edit and private rebuttal notes follow the submission and stay hidden until the decision opens',()=>{
  const {review,paper}=firstPaper();
  assert.match(open(review.s,'openreview'),/Final edit/);
  assert.doesNotMatch(open(review.s,'openreview'),/After rebuttal/);
  assert.match(open(review.next,'openreview'),/After rebuttal/);
  assert.doesNotMatch(open(paper.s,'openreview'),/Final edit|After rebuttal/);
  for(const k of ['openreview','scholar']) assert.match(open(paper.next,k),/Final edit[\s\S]*After rebuttal/);
});

test('each app reads the same life in two languages, including the complete history of every paper',async()=>{
  await loadLanguage('zh');
  const s=readUntil(1,'target');
  const entries=s.projects.flatMap(p=>p.prior?[]:p.submissionHistory);
  const reviewCount=entries.reduce((n,f)=>n+(f.reviewers?.length||0),0);
  assert.ok(reviewCount>0);
  assert.ok(s.projects.some(p=>p.submissionHistory.length>1));
  s.projects.find(p=>p.status==='Accepted').title='<b>Not HTML</b>';
  const before=structuredClone(s);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      assert.equal(notifications(s).match(/data-action="journey-phone"/g).length,5);
      for(const id of services) {
        const html=open(s,id);
        assert.match(html,/role="dialog"/);
        assert.match(html,/data-action="journey-phone-back"/);
        assert.doesNotMatch(html,/undefined|NaN|<b>Not HTML/);
        if(id==='scholar') {
          assert.match(html,/&lt;b&gt;Not HTML/);
          assert.equal(html.match(/class="pa-article"/g).length,myProfile(s).papers.length);
          assert.match(open(s,id,'year'),/data-id="year"\s+aria-pressed="true"/);
        }
        if(id==='openreview') {
          assert.equal(html.match(/class="pa-attempt"/g).length,entries.length);
          assert.equal(html.match(/\/10<\/strong>/g).length,reviewCount);
        }
      }
      assert.deepEqual(s,before);
    }
  } finally {setAppLanguage('en');}
});

test('a stale saved route cannot reveal a sealed decision through an app or a past DM',()=>{
  const s=readUntil(1,'paper');
  const [{file}]=paperLetters(s);
  const prayed=respond(s,{service:'openreview',id:'pray',turn:scene(s).token});
  for(const state of [s,prayed]) for(const id of services) {
    const html=open(state,id);
    assert.ok(!html.includes(file.venue) && !html.includes(file.outcome));
    assert.doesNotMatch(html,/pa-attempt|pa-paper|j-feed-ask|pa-letter|j-feed-reply/);
    assert.equal(html.includes('data-id="pray"'),state===s && id==='openreview');
  }
});
