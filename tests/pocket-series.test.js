import test from 'node:test';
import { givenName } from '../src/i18n/people.js';
import assert from 'node:assert/strict';
import { readUntil,scene } from './reader-helpers.js';
import { shelf,purchase,canShop,validPurchases } from '../src/engine/pocket.js';
import { friendPage,homePage } from '../src/data/household.js';
import { validRun } from '../src/engine/save.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { pocket } from '../src/ui/student-store.js';
import { forkIndex,rewind } from '../src/ui/rewind.js';
import { purchaseMemory } from '../src/data/purchase-memory.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { yearbookArt } from '../src/ui/yearbook-art.js';
import { loadLanguage } from '../src/i18n/index.js';

const buy=(s,id)=>purchase(s,{turn:scene(s).token,id});
const special=s=>shelf(s)?.items.find(o=>o.occasion);
const find=(s,id,policy)=>readUntil(s,s=>{
  const offer=special(s);
  return offer?.item.id===id && !offer.reason;
},policy);
const peer=(s,id)=>s.peers.find(p=>p.id===id);
const family={paycheck:'advance',repayment:'honest'};

test('one slot after the usual meal, unlocked by real choices, with exact prices and one receipt',()=>{
  const early=readUntil(1,'friday');
  assert.equal(special(early),undefined);
  for(const [id,price,seed,policy] of [
    ['parcel',54,2,{}],['sofa',920,1,family],['till',328,7,{paycheck:'company'}],
    ['dinner',32,1,{}],['chair',640,1,{}],
  ]) {
    assert.throws(()=>buy(early,id));
    const s=find(seed,id,policy);
    const before=structuredClone(s),store=shelf(s);
    assert.deepEqual(store.items.slice(0,2).map(o=>o.item.id),['bowl',id]);
    assert.equal(store.items.filter(o=>o.occasion).length,1);
    const html=pocket(s);
    assert.equal(html.match(/j-pocket-special/g)?.length,1);
    assert.ok(html.includes('data-id="'+id+'"'));
    assert.doesNotMatch(html,/undefined|NaN|\{name\}/);
    assert.ok(canShop(s));
    const paid=buy(s,id);
    assert.deepEqual(s,before);
    assert.deepEqual(paid.journey.purchases,[{page:s.journey.pages.length,month:s.month,note:s.history.length,id,price}]);
    assert.equal(paid.history.length,s.history.length+1);
    assert.equal(paid.player.stats.money,s.player.stats.money-price);
    for(const key of ['rng','month','week','dayIndex','turnBite','debt']) assert.equal(paid[key],s[key]);
    assert.equal(scene(paid).token,store.turn);
    assert.deepEqual(scene(paid).options.map(o=>o.id),scene(s).options.map(o=>o.id));
    assert.deepEqual(paid.history.at(-1).i18n.pair.map(line=>line.split('\n')[0]),
      store.items[1].hint.map((value,i)=>store.items[1].item.name[i]+' · −$'+price+' · '+value));
    assert.ok(validRun(JSON.parse(JSON.stringify(paid))));
    assert.throws(()=>buy(paid,'bowl'));
    assert.equal(canShop(paid),false);
    assert.match(pocket(paid),/j-pocket-ticket/);
    const forged=structuredClone(paid);
    forged.journey.purchases[0].price--;
    assert.equal(validPurchases(forged),false);
  }
});

test('the sofa waits for the last $95 installment and cannot put a purchase on the card',()=>{
  const waiting=readUntil(1,'friday2',{paycheck:'advance',repayment:'installments'});
  const due=homePage(waiting,'repayment');
  assert.equal(due.choice,'installments');
  const before={...waiting,month:due.month+7};
  assert.throws(()=>buy(before,'sofa'));
  const paidOff={...waiting,month:due.month+8};
  assert.equal(special(paidOff).item.id,'sofa');
  paidOff.player.stats.money=1000;
  paidOff.debt=81;
  assert.equal(special(paidOff).reason,'funds');
  assert.match(pocket(paidOff),/Short by \$1/);
  assert.throws(()=>buy(paidOff,'sofa'));
  paidOff.debt=80;
  const sofa=buy(paidOff,'sofa');
  assert.equal(sofa.player.stats.money,sofa.debt);
  assert.throws(()=>buy({...sofa,month:sofa.month+1},'sofa'));
  const ordinary=readUntil(1,'friday2',{paycheck:'hold'});
  ordinary.player.stats.money=100000;
  for(const id of ['sofa','till','parcel']) assert.throws(()=>buy(ordinary,id));
});

test('a parcel can be sent again after six months, with a different story and a smaller benefit',()=>{
  const a=find(2,'parcel');
  assert.equal(homePage(a,'paycheck').result,'tight');
  const first=buy(a,'parcel');
  const soon=readUntil(first,s=>s.month>first.month && !!shelf(s));
  assert.equal(special(soon).reason,'later');
  assert.equal(special(soon).restock,a.month+6);
  assert.throws(()=>buy(soon,'parcel'));
  const next=find(soon,'parcel');
  assert.ok(next.month>=a.month+6);
  const second=buy(next,'parcel');
  assert.match(second.history.at(-1).i18n.pair[1],/洋葱/);
  assert.equal(second.player.hidden.loneliness,Math.max(0,next.player.hidden.loneliness-3));
  assert.ok(validPurchases(second));
});

test('dinner belongs to the student who brought soup, even when the roster has been reordered',()=>{
  const s=find(1,'dinner');
  const id=friendPage(s,'soup').ref;
  s.peers.reverse();
  const who=peer(s,id);
  const name=who.name.split(' ')[0];
  assert.notEqual(s.peers[0].id,id);
  who.bond=98;
  const before=structuredClone(s);
  try {
    setAppLanguage('zh');
    assert.ok(pocket(s).includes('这回请 '+name));
    assert.match(pocket(s),/交情 \+2/);
    const paid=buy(s,'dinner');
    assert.equal(peer(paid,id).bond,100);
    assert.deepEqual(paid.peers.filter(w=>w.id!==id),s.peers.filter(w=>w.id!==id));
    assert.ok(paid.history.at(-1).i18n.pair.every(line=>line.includes(name)));
    assert.ok(validRun(paid));
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,before);
  who.status='graduated';
  assert.throws(()=>buy(s,'dinner'));
  assert.doesNotMatch(pocket(s),/Dinner for two/);
});

test('the shelf rotates and rejects buying another eligible item by its hidden id',()=>{
  const s=readUntil(1,'lastBus');
  assert.equal(friendPage(s,'soup').choice,'invite');
  assert.equal(special(s).item.id,'chair');
  assert.throws(()=>buy(s,'dinner'));
  const next={...s,month:s.month+1};
  assert.equal(special(next).item.id,'dinner');
  assert.throws(()=>buy(next,'chair'));
  s.player.stats.money=40;
  assert.equal(special(s).item.id,'dinner');
  assert.ok(validRun(buy(s,'dinner')));
});

test('rewind replays ordinary receipts and new purchases together without duplicating an invitation',()=>{
  let s=buy(readUntil(1,'friday'),'bowl');
  for(const id of ['sofa','dinner','chair']) s=buy(find(s,id,family),id);
  const ending=readUntil(s,s=>s.phase==='ending',family);
  assert.ok(forkIndex(ending)>s.journey.purchases.at(-1).page);
  const it=rewind(ending);
  let frame;
  do {frame=it.next();} while(!frame.done);
  const draft=frame.value;
  assert.ok(validRun(draft));
  assert.deepEqual(draft.journey.purchases,s.journey.purchases);
  for(const {note} of s.journey.purchases) assert.deepEqual(draft.history[note],s.history[note]);
  assert.deepEqual(purchaseMemory(draft),{id:'sofa'});
});

function lifeArt(s,frame) {
  const marks=[];
  const capture=op=>(...args)=>marks.push([op,...args]);
  const methods=['r','oval','slope','box','line','light','type','save','restore','translate','scale'];
  const p=Object.fromEntries(methods.map(op=>[op,capture(op)]));
  yearbookArt({...p,ctx:p},s,'life',frame);
  return marks;
}

test('one life spread remembers a real receipt in both languages and keeps the original dinner guest',async()=>{
  await loadLanguage('zh');
  for(const [id,seed,policy,en,zh] of [
    ['sofa',1,family,/subtitles/,/字幕/],
    ['till',7,{paycheck:'company'},/0\.00/,/吃饭了吗/],
    ['parcel',2,{},/handwriting/,/爸收/],
    ['dinner',1,{},/boat/,/纸船/],
  ]) {
    let s=buy(find(seed,id,policy),id);
    if(id==='sofa'||id==='till') s=buy(find(s,'dinner',policy),'dinner');
    s=JSON.parse(JSON.stringify(readUntil(s,'end',policy)));
    assert.ok(validRun(s));
    assert.equal(purchaseMemory(s).id,id);
    const print=lifeArt(s,0);
    if(id==='dinner') {
      const guest=peer(s,friendPage(s,'soup').ref);
      guest.status='graduated';
      s.peers.reverse();
      assert.equal(purchaseMemory(s).name,guest.name);
      assert.deepEqual(lifeArt(s,0),print);
    }
    const before=structuredClone(s);
    assert.notDeepEqual(lifeArt(s,20),print);
    assert.deepEqual(lifeArt(s,80),print);
    try {
      for(const [lang,pattern] of [['en',en],['zh',zh]]) {
        setAppLanguage(lang);
        const cards=bookPages(s).filter(c=>c.kind==='life');
        assert.equal(cards.length,1);
        assert.match(cards[0].body,pattern);
        if(id==='dinner') assert.ok(cards[0].body.includes(givenName(purchaseMemory(s).name)));
      }
    } finally {setAppLanguage('en');}
    assert.deepEqual(s,before);
  }
});

test('other orders leave kitchen and pet stories intact',()=>{
  const kitchen=readUntil(buy(find(1,'chair'),'chair'),'end');
  assert.equal(purchaseMemory(kitchen),undefined);
  assert.match(bookPages(kitchen).find(c=>c.kind==='life').title,/slide six/i);
  const pet=readUntil(10,'end',{roommate:'dog'});
  assert.equal(purchaseMemory(pet),undefined);
  assert.match(bookPages(pet).find(c=>c.kind==='life').title,/Major/);
});
