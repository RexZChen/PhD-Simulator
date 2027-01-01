import test from 'node:test';
import assert from 'node:assert/strict';
import { givenName } from '../src/i18n/people.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { drawApplicant, firstName, activeLabmates } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { buddy } from '../src/engine/buddy.js';
import { emptyMeta } from '../src/engine/save.js';
import { services, unlockedPhones } from '../src/data/phone.js';
import { sealedPaper, paperLetters } from '../src/data/story.js';
import { phoneTour, notifications, respond } from '../src/ui/phone.js';
import { journeyScreen } from '../src/ui/journey.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { esc } from '../src/ui/helpers.js';
import { prof } from '../src/ui/reader-text.js';

function* read(seed=1,pace='story') {
  let s=enterJourney(prepareRun(drawApplicant(seed)),pace);
  for(let i=0;i<120 && s.phase!=='ending';i++) {
    const m=journeyMoment(s);
    const k=unlockedPhones(s).find(id=>s.journey.phone.first[id]===s.journey.pages.length);
    yield {s,m,k};
    if(unlockedPhones(s).length===services.length) return;
    const answer=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,answer.id);
  }
}

const firstCard=(s,enabled=true,focus)=>notifications(s,enabled,focus).split('</details>')[0];
const introductions=seed=>Object.fromEntries([...read(seed)].filter(x=>x.k).map(x=>[x.k,x]));

test('one optional notification per unlock, at both paces, without spending a decision or a random draw',()=>{
  for(const pace of ['story','quick']) {
    const seen=new Set();
    for(const {s,m,k} of read(1,pace)) {
      const chip=phoneTour(s,m);
      if(!k) { assert.equal(chip,''); continue; }
      assert.ok(!seen.has(k));
      seen.add(k);
      const before=structuredClone(s);
      const ui={screen:'game'};
      const page=journeyScreen(s,ui,emptyMeta(),[]);
      assert.ok(page.includes(chip));
      assert.equal(page.match(/data-action="journey-(?:feed|inbox)"/g).length,1);
      assert.equal(page.match(/data-action="journey-tour"/g).length,1);
      assert.ok(chip.includes(`data-service="${k}"`));
      assert.match(chip,/aria-haspopup="dialog"/);
      assert.match(chip,/class="avatar"/);
      assert.doesNotMatch(chip,/journey-choose|journey-respond|undefined|NaN/);
      assert.equal(phoneTour(s,m,{phoneRead:m.token}),'');
      assert.equal(phoneTour(s,m,{readerPanel:'menu'}),'');
      const feed=journeyScreen(s,{...ui,readerPanel:'feed',phoneRead:m.token},emptyMeta(),[]);
      assert.doesNotMatch(feed,/journey-tour/);
      const open=feed.match(/<details name="services"[^>]+ open>/g);
      assert.equal(open.length,1);
      assert.ok(open[0].includes(`data-service="${k}"`));
      // Old disclosure keys must not reopen an earlier card in this exclusive group.
      assert.doesNotMatch(feed,/data-disclosure="feed-(slack|outlook|scholar|linkedin|openreview)"/);
      assert.match(firstCard(s),/<blockquote>/);
      assert.deepEqual(s,before);
    }
    assert.deepEqual(seen,new Set(services));
  }
});

test('the guide points to live actions in either language, including a disabled DM setting',async()=>{
  await loadLanguage('zh');
  const all=introductions(1);
  const {s:lab}=all.slack;
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const zh=lang==='zh';
      const peer=givenName(buddy(lab));
      assert.match(firstCard(all.outlook.s),zh?/往下拉/:/pull down/);
      assert.ok(firstCard(lab).includes((zh?'私聊 ':'DM ')+peer));
      assert.doesNotMatch(firstCard(lab,false),/私聊 |DM |data-id="ask"/);
      assert.match(firstCard(all.openreview.s),zh?/二号审稿人/:/Reviewer 2/);
      assert.match(firstCard(all.scholar.s),zh?/同届的主页/:/classmate’s/);
      assert.match(firstCard(all.linkedin.s),zh?/论文链接/:/paper link/);
      for(const [k,id] of Object.entries({slack:'ask',openreview:'pray',scholar:'compare',linkedin:'post'})) {
        const {s,m}=all[k];
        assert.ok(firstCard(s).includes(`data-id="${id}"`));
        if(zh) assert.match(phoneTour(s,m),/\p{Script=Han}/u);
        const after=respond(s,{service:k,id,turn:m.token});
        assert.equal(after.rng,s.rng);
        assert.equal(after.month,s.month);
        assert.deepEqual(after.journey.pages,s.journey.pages);
        assert.equal(journeyMoment(after).token,m.token);
        assert.equal(phoneTour(after,m),'');
        const reply=firstCard(after,true,k);
        assert.doesNotMatch(reply,/<blockquote>/);
        assert.match(reply,/j-feed-(receipt|reply)/);
      }
    }
  } finally { setAppLanguage('en'); }
});

test('the active advisor, lab senior and cohort appear in person, including after a change of lab',()=>{
  const {slack,openreview,linkedin,scholar}=introductions(4);
  assert.ok(phoneTour(slack.s,slack.m).includes(prof(slack.s.advisor)));
  const former=activeLabmates(openreview.s).find(p=>p.role==='senior');
  const senior=activeLabmates(linkedin.s).find(p=>p.role==='senior');
  assert.notEqual(senior.id,former.id);
  assert.ok(phoneTour(openreview.s,openreview.m).includes(firstName(former.name)));
  assert.ok(!phoneTour(linkedin.s,linkedin.m).includes(firstName(former.name)));
  assert.ok(firstCard(linkedin.s).includes(firstName(senior.name)));
  assert.match(firstCard(linkedin.s),/data-id="reply"/);
  assert.ok(phoneTour(scholar.s,scholar.m).includes(firstName(buddy(scholar.s).name)));
  senior.name='<b>test</b> Doe';
  assert.ok(phoneTour(linkedin.s,linkedin.m).includes(esc(firstName(senior.name))));
  assert.doesNotMatch(firstCard(linkedin.s),/<b>test<\/b>/);
  senior.status='former';
  assert.ok(!phoneTour(linkedin.s,linkedin.m).includes(esc(firstName(senior.name))));
});

test('an unopened decision cannot leak through the preview or an imported introduction',()=>{
  const {s,m}=[...read()].find(({s})=>sealedPaper(s));
  const {file}=paperLetters(s)[0];
  // The route may have introduced this service on submission. Recreate a
  // player whose first eligible page is the unopened decision itself.
  s.journey.phone.first.openreview=s.journey.pages.length;
  const html=phoneTour(s,m)+notifications(s);
  assert.match(html,/stays sealed/);
  assert.doesNotMatch(html,/LabChat|Gaggle Scholar|LockedIn|Overlook/);
  assert.ok(!html.includes(file.venue) && !html.includes(file.outcome));
  s.journey.phone.first.openreview=-1;
  assert.equal(phoneTour(s,m),'');
  delete s.journey.phone;
  assert.equal(phoneTour(s,m),'');
});
