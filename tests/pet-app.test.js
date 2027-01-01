import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPet, petTap, petView } from '../src/ui/pet-app.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';

const sample=kind=>({
  phase:'playing', program:{}, milestones:{}, flags:{[kind]:true},
  month:19,week:0,journey:{active:true,pages:[]},
});

test('Pet.app follows the actual adoption and does not change the save',()=>{
  let s=enterJourney(prepareRun(drawApplicant(3)),'story');
  for(let turn=0;turn<115;turn++) {
    const m=journeyMoment(s);
    if(m.kind==='roommate') break;
    const answer=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
    s=choosePage(s,answer.id);
  }
  assert.equal(journeyMoment(s).kind,'roommate');
  for(const old of [null,{},s,choosePage(s,'post')]) {
    assert.equal(hasPet(old),false);
    assert.equal(petView(old),'');
  }
  for(const id of ['cat','dog']) {
    const adopted=choosePage(s,id), frozen=structuredClone(adopted);
    assert.equal(hasPet(adopted),true);
    const html=petView(adopted);
    assert.match(html,id==='cat'?/Chair/:/Major/);
    assert.match(html,id==='cat'?/\$180/:/\$230/);
    assert.match(html,id==='cat'?/\$45\/mo/:/\$75\/mo/);
    assert.match(html,id==='cat'?/cardboard box/:/six o’clock walk/);
    assert.match(html,/data-action="journey-extra-link" data-id="pet"/);
    assert.doesNotMatch(html,/Vet visit|New monitor|undefined|NaN/);
    assert.equal(petView(adopted),html);
    assert.deepEqual(adopted,frozen);
  }
});

test('desktop adoption, receipt amounts, translated dates and visits come from existing records',()=>{
  const s=sample('cat');
  s.flags.secondCycle=true;
  s.history=[{month:0,i18n:{ev:'pet',ch:'adopt'}},{i18n:{pair:['<b>spare</b>','<b>备用</b>']}}];
  s.journey.pages=[{kind:'petCare',key:'monitor',choice:'wait',month:8,note:1}];
  s.journey.agenda=[
    {id:'pet',week:62,day:19,slot:0,result:'done'},
    {id:'pet',week:63,day:22,slot:1,result:'short'},
    {id:'pet',week:72,day:2,slot:0,result:'lost'},
    {id:'pet',week:74,day:15,slot:0,result:'rest'},
    {id:'pet',week:76,day:3,slot:2,bySlot:true},
    {id:'clear',week:76,day:3,slot:2,bySlot:true},
    {id:'pet',week:76,day:4,slot:1,bySlot:true},
  ];
  try {
    setAppLanguage('zh');
    const zh=petView(s);
    assert.match(zh,/一起住了 19 个月/);
    assert.match(zh,/2029年9月/);
    assert.match(zh,/借显示器/);
    assert.doesNotMatch(zh,/\$155|19:00|<b>备用/);
    assert.match(zh,/&lt;b&gt;备用/);
    assert.match(zh,/已陪玩 2 次 · 下次陪玩 · 4 月 4 日 · 14:00/);
  } finally { setAppLanguage('en'); }
  s.journey.pages[0].choice='buy';
  assert.match(petView(s),/\$155/);
  delete s.history;
  assert.doesNotMatch(petView(s),/together<\/strong>|Adoption|\$180|NaN|undefined/);
});

test('only incurred pet costs show up, and no new booking is offered after graduation',()=>{
  const s=sample('dog');
  s.milestones.graduated=true;
  s.journey.pages=[{kind:'petCare',key:'walk',choice:'friend',month:8}];
  assert.doesNotMatch(petView(s),/\$25|Vet visit|journey-extra-link/);
  s.journey.pages[0].choice='pay';
  s.journey.pages.push({kind:'petCare',key:'vet',month:17,choice:'split'});
  const html=petView(s);
  assert.match(html,/\$25/);
  assert.match(html,/\$204/);
  assert.doesNotMatch(html,/\$185|\$290/);
});

test('taps and reaction sequences stay local to the individual pet window',()=>{
  const make=animal=>{
    const status={};
    const app={dataset:{animal},querySelector:()=>status};
    return touch=>{
      petTap({dataset:{touch},closest:()=>app});
      assert.equal(app.dataset.play,touch);
      return status.textContent;
    };
  };
  for(const animal of ['cat','dog']) {
    const first=make(animal),second=make(animal);
    for(const action of ['rub','draft','ball']) {
      const initial=first(action);
      assert.equal(second(action),initial);
      assert.equal(new Set([initial,first(action),first(action)]).size,3);
    }
  }
});
