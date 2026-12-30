import test from 'node:test';
import assert from 'node:assert/strict';
import { scene,pick,readUntil } from './reader-helpers.js';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { validRun } from '../src/engine/save.js';
import { temperament, temperTypes } from '../src/data/temperament.js';
import { chapterView,consequence } from '../src/ui/chapter.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const fresh=()=>newJourney(prepareRun(drawApplicant(1)));
test('three short situations lead to four play styles. The second page has a direct route to documents',()=>{
  const start=fresh();
  for(const [why,second,third,type] of [
    ['question','rerun','student','question'],['build','explain','user','build'],
    ['teach','explain','correction','teach'],['teach','demo','correction','mix'],['build','skip',null,'build']]) {
    const step=pick(start,why);
    assert.equal(scene(step).key,'midnight');
    const before=pick(step,second);
    const cv=third?pick(before,third):before;
    assert.equal(scene(cv).kind,'cv');
    assert.ok(validRun(cv));
    assert.equal(temperament(cv),temperTypes[type]);
    assert.equal(cv.rng,start.rng);
    assert.equal(cv.player.stats.money,start.player.stats.money);
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      try {
        assert.ok(consequence(cv,cv.journey.pages.at(-1)).includes(temperTypes[type].name[Number(lang==='zh')]));
      } finally {setAppLanguage('en');}
    }
    const corrupt=structuredClone(cv);
    corrupt.journey.pages[1].choice='invented';
    assert.equal(validRun(corrupt),false);
  }
});

test('an optional in-character first experiment has its own effect, and a later proposal can match it',()=>{
  const s=readUntil(fresh(),'labLoop',{midnight:'demo',inbox:'user'});
  const view=chapterView(s,scene(s));
  assert.equal(temperament(s),temperTypes.build);
  assert.ok(scene(s).options.some(o=>o.id==='instinct'));
  assert.ok(view.labels.instinct[0].includes(temperTypes.build.task[0]));
  const normal=pick(s,'check'),styled=pick(s,'instinct');
  assert.ok(validRun(styled));
  const delta=run=>run.projects.find(x=>x.id===run.journey.pages.at(-1).ref).progress;
  assert.ok(delta(styled)>delta(normal));
  assert.match(consequence(styled,styled.journey.pages.at(-1)),/demo crashes/);
  const plan=readUntil(styled,(s,m)=>m.kind==='proposalTalk' && m.key==='plan');
  const opts=chapterView(plan,scene(plan)).labels;
  assert.match(opts.field[1],/Fit bonus/);
  assert.doesNotMatch(opts.test[1],/Fit bonus/);
});
