import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { enterJourney, leaveJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { previousDraft } from '../src/data/story.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { consequence, historyTitle } from '../src/ui/chapter.js';
import { statementPages, statementText } from '../src/ui/statement.js';
import { rewind } from '../src/ui/rewind.js';
import { bookPages } from '../src/ui/yearbook-copy.js';

const start=(seed,pace='story')=>enterJourney(prepareRun(drawApplicant(seed)),pace);
const next=s=>choosePage(s,journeyMoment(s).options[0].id);
function until(s,kind) {
  for(let i=0;i<150;i++) {
    if(s.phase==='ending' || journeyMoment(s).kind===kind) return s;
    s=next(s);
  }
  assert.fail('No '+kind+' scene');
}
const mail=s=>bookPages(s).find(card=>card.kind==='mail');

test('waiting until April is a decision, even if neither year leads to enrollment',()=>{
  const end=until(start(131),'end');
  const waits=end.journey.pages.filter(p=>p.kind==='offer');
  assert.equal(end.ending.id,'no_offer');
  assert.deepEqual(waits.map(p=>p.choice),['wait','wait']);
  const yes=next(until(start(1),'offer'));
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      for(const p of waits) {
        assert.equal(historyTitle(end,p),lang==='en'?'Waitlist':'候补');
        assert.match(consequence(end,p),lang==='en'?/April/:/四月/);
        assert.doesNotMatch(consequence(end,p),/admitted|rejected|录取|拒信/);
      }
      assert.equal(historyTitle(yes,yes.journey.pages.at(-1)),lang==='en'?'Enrollment':'入学');
    }
  } finally {setAppLanguage('en');}
});

test('the statement counts only opened envelopes, across both cycles and both April updates',()=>{
  const all=until(start(131),'end');
  let s=start(131,'quick');
  let read=0;
  for(let i=0;i<60 && s.phase!=='ending';i++) {
    const scene=journeyMoment(s);
    if(scene.kind==='letters') {
      const sent=s.flags.secondCycle?12:6;
      assert.ok(statementText(s).includes(sent+' applications sent. '+read+' letter'));
      s=choosePage(s,scene.options.length===1?'all':'one');
      read++;
    } else s=next(s);
  }
  assert.equal(read,16);
  for(const end of [all,s]) {
    assert.equal(mail(end).big,12);
    assert.match(statementText(end),/12 applications sent\. 16 letters opened/);
    try {
      setAppLanguage('zh');
      assert.match(statementText(end),/投了 12 份申请，拆了 16 封信/);
    } finally {setAppLanguage('en');}
  }
});

test('switching to the desktop and back keeps a letter opened outside the reader',()=>{
  const one=choosePage(until(start(131),'letters'),'one');
  leaveJourney(one);
  const two=dispatch(one,{type:'OPEN_DECISION',id:one.applications.find(a=>!a.opened).schoolId});
  assert.match(statementText(two),/6 applications sent\. 2 letters opened/);
  assert.match(statementText(enterJourney(two)),/6 applications sent\. 2 letters opened/);
});

test('the yearbook remembers reuse without inventing a question about the school',()=>{
  const single=until(start(13),'end');
  const calls=single.applications.filter(a=>a.interview).map(a=>a.interview.qs);
  assert.deepEqual(calls[0].filter(id=>calls[1].includes(id)),['questions']);
  const several=until(start(16),'end');
  assert.match(mail(single).body,/once/);
  assert.match(mail(several).body,/3 times/);
  assert.doesNotMatch(mail(single).body,/Why us/);
  try {
    setAppLanguage('zh');
    assert.match(mail(single).body,/1 道题/);
    assert.match(mail(several).body,/3 道题/);
    assert.doesNotMatch(mail(single).body,/为什么是我们学校/);
  } finally {setAppLanguage('en');}
});

test('a language switch during replay preserves the previous title, including custom endings',()=>{
  try {
    setAppLanguage('zh');
    const old=until(start(131),'end');
    const job=until(start(64),'end');
    setAppLanguage('en');
    const it=rewind(old);
    let result=it.next();
    while(!result.done) result=it.next();
    const end=until(result.value,'end');
    assert.ok(validRun(end));
    const note=()=>statementPages(end).find(row=>['Another draft','和上次读博相比'].includes(row.label)).body;
    assert.match(note(),/The saved PDF/);
    assert.doesNotMatch(note(),/保存下来的/);
    const paired=end.story.echo;
    const catalog=previousDraft(job);
    end.story.echo=catalog;
    assert.equal(catalog.title,'Postdoctoral Researcher');
    assert.match(note(),/Postdoctoral Researcher/);
    // Previous releases kept only the visible text and a stable career id.
    end.story.echo={...catalog,title:job.ending.title};
    assert.ok(validRun(end));
    assert.match(note(),/Postdoctoral Researcher/);
    setAppLanguage('zh');
    end.story.echo=catalog;
    assert.match(note(),/博士后研究员/);
    end.story.echo=paired;
    assert.match(note(),/保存下来的 PDF/);
  } finally {setAppLanguage('en');}
});

test('old quotations survive without facts, while a second heading must be short, plain Chinese',()=>{
  const end=until(start(131),'end');
  const legacy={route:'rent',choices:[],schoolId:null,accepted:0,title:'A different ending'};
  end.story.echo=legacy;
  assert.ok(validRun(end));
  assert.match(statementText(end),/A different ending/);
  for(const titleZh of ['','not a translation','<b>标题</b>','标题\n下一行','长'.repeat(121),{},['备份']]) {
    end.story.echo={...legacy,titleZh};
    assert.equal(validRun(end),false);
  }
  // An old import may have an unusable translation. Do not copy it into a replay.
  delete end.story.echo;
  end.ending.pairs.title=[end.ending.title,'invalid','extra'];
  assert.equal(previousDraft(end).titleZh,undefined);
  assert.equal(previousDraft(end).title,end.ending.title);
});
