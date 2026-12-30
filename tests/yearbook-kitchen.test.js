import test from 'node:test';
import assert from 'node:assert/strict';
import { pick,readUntil } from './reader-helpers.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { givenName } from '../src/i18n/people.js';
import { kitchenMemory } from '../src/data/kitchen.js';
import { kitchenCopy } from '../src/ui/kitchen-copy.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { validRun } from '../src/engine/save.js';

const life=s=>bookPages(s).find(card=>card.kind==='life');

test('slide six belongs to the actual driver, and only after the rehearsal',async()=>{
  await loadLanguage('zh');
  const atShop=readUntil(1,'shop');
  const favor=readUntil(pick(atShop,'ask'),'return');
  const who=favor.peers.find(a=>a.id===kitchenMemory(favor).ref);
  assert.ok(who);
  const names=new Set();
  for(const answer of ['listen','dinner','pass']) {
    const s=JSON.parse(JSON.stringify(readUntil(pick(favor,answer),'end')));
    const original=JSON.stringify(s);
    assert.ok(validRun(s));
    assert.equal(kitchenMemory(s).ref,who.id);
    try {
      for(const lang of ['en','zh']) {
        setAppLanguage(lang);
        const {title,body}=life(s);
        assert.ok(body.includes(givenName(who)));
        assert.equal(/slide six|第六页/i.test(title+' '+body),answer==='listen');
        names.add(title);
      }
    } finally {setAppLanguage('en');}
    assert.equal(JSON.stringify(s),original);
  }
  assert.equal(names.size,6);
  for(const answer of ['carry','delivery']) {
    const s=readUntil(pick(atShop,answer),'end');
    assert.equal(kitchenMemory(s).choice,answer);
    assert.doesNotMatch(life(s).body,/slide|passenger/);
  }
});

test('apartment memories respect the actual choice, the pet and the nature of the call',()=>{
  const keys=readUntil(8,'favor',{lease:'share'});
  const clothes=readUntil(pick(keys,'laundry'),'end');
  assert.equal(kitchenMemory(clothes).kind,'flatmate');
  assert.match(life(clothes).body,/socks/);
  const dinner=readUntil(pick(keys,'dinner'),'end');
  assert.match(life(dinner).body,/laptops/);
  const loud=readUntil(23,'end');
  assert.equal(kitchenMemory(loud).result,'awake');
  assert.match(life(loud).body,/both verses/);
  const help=readUntil(59,'end');
  assert.ok(help.journey.pages.some(p=>p.kind==='neighbor' && p.key==='help'));
  assert.equal(kitchenMemory(help),undefined);
  assert.equal(kitchenMemory({journey:{pages:[{kind:'neighbor',key:'noise',result:'threat'}]}}),undefined);
  const withPet=readUntil(10,'end',{roommate:'dog'});
  assert.equal(kitchenMemory(withPet),undefined);
  assert.match(life(withPet).title,/Major/);
});

test('every roommate response has distinct bilingual wording, including a declined favor',()=>{
  const options=['nights','split','plugs','knock','compare','pay','home','office','laundry','dinner'];
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const texts=options.map(choice=>kitchenCopy({},{kind:'flatmate',choice}).body);
      assert.equal(new Set(texts).size,options.length);
      assert.ok(texts.every(t=>/[\u4e00-\u9fff]/.test(t)===(lang==='zh')));
    }
  } finally {setAppLanguage('en');}
});
