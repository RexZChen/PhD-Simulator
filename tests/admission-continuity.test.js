import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, entryText, mailBody } from '../src/engine/state.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { choiceUnavailable, templateById } from '../src/engine/events.js';
import { focusOptions } from '../src/engine/time.js';
import { emptyMeta, validRun } from '../src/engine/save.js';
import { paperLetters, sealedPaper } from '../src/data/story.js';
import { interviewEntry } from '../src/engine/interview-story.js';
import { interviewQuestions } from '../src/data/threads.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { consequence } from '../src/ui/chapter.js';
import { journeyScreen } from '../src/ui/journey.js';
import { respond } from '../src/ui/phone.js';
import { esc } from '../src/ui/helpers.js';

const start=seed=>enterJourney(prepareRun(drawApplicant(seed)));
const last=s=>s.journey.pages.at(-1);
const next=s=>choosePage(s,journeyMoment(s).options[0].id);
const html=(s,readerPanel)=>journeyScreen(s,{screen:'game',readerPanel},emptyMeta(),[]);
function reach(seed,kind) {
  let s=start(seed);
  for(let i=0;i<60;i++) {
    if(journeyMoment(s).kind===kind) return s;
    s=next(s);
  }
  assert.fail('Missing '+kind);
}
function desktopMonth(s) {
  for(let i=0;i<24;i++) {
    if(s.event) {
      const choice=templateById[s.event].choices.find(c=>!choiceUnavailable(s,c));
      s=dispatch(s,{type:'CHOICE',id:choice.id});
    } else if(s.stage==='report') return dispatch(s,{type:'DISMISS_REPORT'});
    else {
      const focus=focusOptions(s).find(f=>!f.disabled);
      s=dispatch(dispatch(s,{type:'PLAN',id:focus.id}),{type:'CONTINUE'});
    }
  }
  assert.fail('Missing monthly report');
}

test('a first-year RA survives the spring semester boundary on the desktop',()=>{
  const offers=reach(1,'offer');
  const s=choosePage(offers,'notreshame');
  assert.equal(s.ta,false);
  leaveJourney(s);
  let spring=s;
  for(let i=0;i<4;i++) spring=desktopMonth(spring);
  assert.equal(spring.month,4);
  assert.equal(spring.ta,false);
  assert.equal(spring.counts.taSemesters,0);
  assert.ok(validRun(spring));
  // The classic program still requires incoming students to teach.
  leaveJourney(offers);
  const classic=dispatch(offers,{type:'ENROLL',id:s.advisor.id});
  assert.equal(classic.ta,true);
});

test('the welcome email keeps the actual appointment in both languages',()=>{
  const fellow=choosePage(reach(5,'offer'),'uiucorn');
  const ra=choosePage(reach(1,'offer'),'notreshame');
  const welcome=s=>mailBody(s,s.inbox.find(m=>m.subject.includes('47')));
  assert.match(welcome(fellow),/fellowship/);
  assert.match(welcome(ra),/research assistant/);
  try {
    setAppLanguage('zh');
    assert.match(welcome(fellow),/奖学金/);
    assert.doesNotMatch(welcome(fellow),/RA|TA/);
    assert.match(welcome(ra),/RA/);
  } finally {setAppLanguage('en');}
});

test('phone notes and desktop history appear once, including between two reader decisions',()=>{
  const first=choosePage(reach(1,'offer'),'notreshame');
  const phone=respond(first,{service:'outlook',id:'piano',turn:journeyMoment(first).token});
  const note=phone.journey.phone.actions[0].note;
  assert.match(html(phone),/class="j-receipt"/);
  leaveJourney(phone);
  const returned=enterJourney(desktopMonth(phone));
  const desktop=returned.history.length-1;
  assert.ok(desktop>note && !returned.history[desktop].routine);
  assert.doesNotMatch(html(returned),/class="j-receipt"/);
  for(const s of [returned,next(returned)]) {
    const journal=html(s,'journal');
    for (const index of [note,desktop]) {
      const text=esc(entryText(s,s.history[index]));
      assert.equal(journal.split(text).length,2,text);
    }
    assert.ok(validRun(s));
  }
});

test('a sealed desktop import hides the verdict but keeps a phone note before page one',()=>{
  const old=reach(1,'paper');
  delete old.journey;
  assert.ok(validRun(old) && sealedPaper(old));
  const imported=enterJourney(old);
  const s=respond(imported,{service:'openreview',id:'pray',turn:journeyMoment(imported).token});
  const journal=html(s,'journal').split('class="j-sheet-body">')[1];
  assert.equal(s.journey.pages.length,0);
  const file=paperLetters(s)[0].file;
  assert.ok(!journal.includes(file.venue) && !journal.includes(file.outcome));
  assert.equal(journal.split(esc(entryText(s,s.history.at(-1)))).length,2);
  assert.ok(validRun(s));
  const opened=choosePage(s,'open');
  assert.ok(!sealedPaper(opened) && consequence(opened,last(opened)).includes(file.outcome));
});

test('a second cycle remembers the first interview questions and chosen replies',()=>{
  const second=choosePage(reach(16,'again'),'next');
  const pages=second.journey.pages.filter(p=>p.kind==='interview');
  assert.equal(pages.length,4);
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const journal=html(second,'journal').replace(/<[^>]+>/g,'');
      for(const p of pages) {
        const q=interviewQuestions.find(question=>question.id===p.key);
        const {them,you,reply}=interviewEntry(second,p);
        assert.equal(them,q.them);
        assert.equal(you,q.options.find(o=>o.id===p.choice).label);
        assert.ok(reply);
        assert.equal(consequence(second,p),reply);
        for(const text of [them,you,reply]) assert.ok(journal.includes(esc(text)),text);
        assert.equal(/[\u4e00-\u9fff]/.test(reply),lang==='zh');
      }
    }
  } finally {setAppLanguage('en');}
});

test('a desktop recommendation moves fee notice and receipt to the real filing decision',()=>{
  const ask=s=>enterJourney(dispatch(s,{type:'PREP',id:'letter_ask',target:'rec-0'}));
  const route=ask(prepareRun(drawApplicant(4)));
  const writer=next(next(start(4)));
  leaveJourney(writer);
  const resume=ask(writer);
  assert.doesNotMatch(html(route),/Up to \$/);
  assert.equal(journeyMoment(resume).kind,'resume');
  for(const before of [next(route),resume]) {
    assert.match(html(before),/Up to \$615/);
    const sent=next(before);
    assert.equal(before.player.stats.money-sent.player.stats.money,540);
    assert.match(consequence(sent,last(sent)),/6 applications sent\. \$540 in fees/);
    assert.ok(validRun(sent));
    try {
      setAppLanguage('zh');
      assert.match(html(before),/费用最多 \$615/);
      assert.match(html(sent),/寄出 6 份申请。申请费共 \$540/);
    } finally {setAppLanguage('en');}
  }
});
