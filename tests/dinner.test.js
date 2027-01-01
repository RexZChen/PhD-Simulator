import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant,createRun,recreateApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney,enterJourney } from '../src/engine/journey.js';
import { origins,origin,tradition } from '../src/data/tradition.js';
import { traditions } from '../src/data/observances.js';
import { firstNames,castSurnames } from '../src/data/names.js';
import { applicantName } from '../src/data/applicant-names.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { castText,playerName,personName } from '../src/i18n/people.js';
import { chapterView,consequence } from '../src/ui/chapter.js';
import { applicantTrack } from '../src/ui/reader-progress.js';
import { dinnerSpot } from '../src/ui/dinner.js';
import { pick,scene,readUntil } from './reader-helpers.js';

test('dinner stays at one table, follows both replies and never announces a quiz',()=>{
  const seen=new Set();
  const openings=new Set();
  for(const seed of [1,4,7,8]) for(const sceneSet of [0,1]) {
    const s=newJourney(prepareRun(drawApplicant(seed)),{sceneSet});
    seen.add(dinnerSpot(s));
    assert.equal(applicantTrack(s,scene(s)),'');
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      try {
        const view=t=>chapterView(t,scene(t));
        const first=view(s);
        openings.add(first.body.split('\n').at(-1));
        assert.equal(first.title,playerName(s));
        assert.match(first.body,lang==='zh'?/朋友.*博|博.*朋友/:/friend/i);
        const middle=new Set(),last=new Set();
        for(const a of scene(s).options) {
          const second=pick(s,a.id);
          assert.equal(consequence(second,second.journey.pages.at(-1)),first.labels[a.id]);
          middle.add(view(second).body);
          for(const b of scene(second).options) {
            const third=pick(second,b.id);
            if(b.id==='skip') {assert.equal(scene(third).kind,'cv');continue;}
            last.add(view(third).body);
            assert.ok(view(third).body.includes(consequence(third,third.journey.pages.at(-1))));
            for(const step of [s,second,third]) {
              const d=view(step);
              assert.equal(d.art,'supper');
              assert.equal(d.kicker,first.kicker);
              assert.doesNotMatch(JSON.stringify(d),/quiz|小测|[123]\/3|undefined|NaN/i);
              for(const {id} of scene(step).options) assert.ok(d.labels[id]);
            }
          }
        }
        assert.equal(middle.size,3);
        assert.equal(last.size,3);
      } finally {setAppLanguage('en');}
    }
  }
  assert.equal(seen.size,4);
  assert.equal(openings.size,16);
});

test('each background has multiple complete names, and Chinese aliases keep the local order',()=>{
  const names=new Set();
  for(const country of origins) for(const custom of traditions) {
    const list=new Set();
    for(let i=0;i<80;i++) {
      const n=applicantName(i,country,custom);
      list.add(n);
      names.add(n);
    }
    assert.ok(list.size>=3,country+' / '+custom);
  }
  assert.ok(names.size>200);
  setAppLanguage('zh');
  try {
    for(const n of names) {
      const [a,b]=n.split(' ');
      assert.equal(firstNames.includes(a) || castSurnames.includes(b),false,n);
      const zh=personName(n);
      assert.match(zh,/^[\p{Script=Han}·]+$/u,n);
      const s={player:{name:n},namesUsed:[n]};
      assert.equal(castText(s,n),zh);
      assert.match(castText(s,'Dr. '+b),/^\p{Script=Han}+博士$/u,n);
    }
    assert.equal(personName('Zhiqiu Shen'),'沈知秋');
    assert.equal(personName('Minjun Kang'),'姜敏俊');
    assert.equal(personName('Sota Fujita'),'藤田飒太');
    assert.equal(personName('Amira Mahmoud'),'阿米拉·马哈茂德');
    const chosen={name:'Zhiqiu Shen',diy:'yes',origin:'cn',tradition:'choir'};
    assert.equal(playerName(createRun(10,chosen)),chosen.name);
    const auto=createRun(10,{...chosen,name:'  '});
    assert.equal(auto.player.name,applicantName(10,'cn','choir'));
    assert.equal(playerName(auto),personName(auto.player.name));
  } finally { setAppLanguage('en'); }
});

test('the legacy applicant keeps the same name and random stream even when a contact originally collided',()=>{
  const s=drawApplicant(17);
  assert.equal(s.player.name,applicantName(17,origin(s),tradition(s)));
  const old=recreateApplicant({seed:17,player:{name:s.player.castSlot}});
  assert.equal(old.player.name,'Bastian Lindstrom');
  assert.equal(old.player.castSlot,undefined);
  assert.equal(old.namesUsed[0],old.player.name);
  assert.deepEqual(old.advisors,s.advisors);
  const exam=(_,m)=>m.kind==='exam' && m.key==='proposal';
  const a=readUntil(17,exam);
  const b=readUntil(enterJourney(prepareRun(old)),exam);
  assert.ok(a.contacts.length);
  assert.deepEqual(a.contacts,b.contacts);
  assert.equal(a.rng,b.rng);
});
