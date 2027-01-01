import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { campusTowns } from '../src/data/campus-towns.js';
import { basketAt,grocers,groceryOrder,groceries,hasMiniTote,neighborhoodStore,serves,storefront,storeIds,storeVisits } from '../src/data/grocers.js';
import { deskObjects } from '../src/data/desk-objects.js';
import { recordOf } from '../src/data/yearbook.js';
import { drawer } from '../src/ui/dossier.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { pocket } from '../src/ui/student-store.js';
import { plans,planAt,planToken,validAgenda } from '../src/data/agenda.js';
import { blockReason,forecast,movePlan,repeatPlan,setPlan } from '../src/engine/agenda.js';
import { fillWeeks,seriesPreview,seriesToken,undoWeeks } from '../src/engine/plan-series.js';
import { changeRoutine,routineToken,startRoutine } from '../src/engine/routines.js';
import { groceryOffers,purchase,validPurchases } from '../src/engine/pocket.js';
import { validRun,loadSave,saveRun,emptyMeta } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { progressCampus } from '../src/engine/campus.js';
import { cutaway,movieShots } from '../src/ui/movie-script.js';
import { actionCut } from '../src/ui/cut-ins.js';
import { caption } from '../src/ui/movie-captions.js';
import { forks,rewind } from '../src/ui/rewind.js';
import { taskName } from '../src/ui/weekly.js';

const s=readUntil(1,'lab1'),campus=id=>({...s,program:{...s.program,id}});
const buy=(s,key)=>purchase(s,{id:'basket-'+key,turn:scene(s).token});
const block=(store,day=1,slot=2)=>({id:'groceries',store,week:Math.floor((day-1)/7),day,slot});
const book=(s,key)=>setPlan(s,{...block(key),turn:planToken(s)});
const repeat=s=>startRoutine(s,{month:0,day:1,slot:2,every:'week',turn:routineToken(s)});
function saved(r) {
  assert.ok(validRun(r));
  const box=trialStorage();
  assert.ifError(saveRun(box,r,emptyMeta()).error);
  const {run,error}=loadSave(box);
  assert.ifError(error);
  assert.deepEqual(plans(run),plans(r));
  return run;
}

test('every campus has a local run and realistic regional chains with no out-of-town checkout',()=>{
  const keys=new Set();
  for(const id of Object.keys(campusTowns)) {
    const near=storeIds(campus(id));
    assert.ok(near.length>=2,id);
    assert.deepEqual(near,[...new Set(near)]);
    assert.equal(neighborhoodStore(campus(id)).id,near[0]);
    for(const key of near) {
      keys.add(key);
      const shop=grocers[key];
      assert.ok(shop?.food.every(Boolean) && shop.price>0 && shop.meals>0);
      assert.ok(storefront(shop).length<=12);
      const order=groceryOrder(campus(id),'basket-'+key);
      assert.equal(order.shop.id,key);
      assert.deepEqual(order.name,[shop.name,shop.name]);
      assert.doesNotMatch(shop.name,/\p{Script=Han}/u);
      assert.match(shop.food[1],/\p{Script=Han}/u);
    }
  }
  assert.equal(keys.size,Object.keys(grocers).length);
  assert.equal(new Set([...keys].map(id=>grocers[id].name)).size,keys.size);
  for(const [id,key] of Object.entries({udub:'safeway',utawesome:'heb',mitt:'market',alohastate:'foodland',
    hilo:'kta',fairbanks:'fred',anchorage:'carrs',ricearoni:'kroger',northquay:'tnt'}))
    assert.ok(serves(campus(id),key));
  for(const id of ['mitt','notreshame','northwestern','umassive','udub','stony','twerk','caltek','brandeis'])
    assert.ok(serves(campus(id),'trader'));
  for(const id of ['hilo','alohastate','anchorage','fairbanks','northquay','pullman'])
    assert.equal(serves(campus(id),'trader'),false);
  assert.equal(serves(campus('anchorage'),'sams'),false);
  assert.equal(serves(campus('hilo'),'costco'),false);
  for(const key of ['heb','constructor','__proto__','']) {
    assert.throws(()=>book(s,key));
    assert.throws(()=>buy(s,key));
  }
  assert.throws(()=>setPlan(s,{...block('trader'),id:'break',turn:planToken(s)}));
});

test('one basket uses one wallet order. A move keeps the receipt. A car helps with a cold or heavy haul',()=>{
  const paid=saved(buy(s,'trader'));
  assert.equal(paid.player.stats.money,s.player.stats.money-19);
  assert.equal(s.rng,paid.rng);
  assert.equal(neighborhoodStore(paid).id,'trader');
  assert.match(paid.history.at(-1).i18n.pair[1],/陈皮鸡/);
  assert.match(basketAt('trader',1).food[1],/南瓜/);
  assert.throws(()=>buy(paid,'aldi'));
  const next=pick(paid,'check'),later=buy(next,'trader');
  assert.match(saved(later).history.at(-1).i18n.pair[0],/Pumpkin/);
  const moved={...paid,program:campus('hilo').program};
  assert.ok(validPurchases(moved));
  assert.equal(neighborhoodStore(moved).id,'kta');
  assert.ok(groceryOffers(moved).every(row=>row.reason==='paid'));
  paid.journey.purchases[0].price--;
  assert.equal(validPurchases(paid),false);
  const car=structuredClone(s);
  car.journey.pages.push({kind:'ride',choice:'rent',month:0,ref:car.program.id});
  const price=(r,m)=>groceryOrder(r,'basket-costco',m).haul;
  assert.ok(price(s,3)>price(s,0));
  assert.ok(price(car,3)<price(s,0));
  assert.equal(price(car,4),price(s,4));
  assert.ok(price(campus('alohastate'),3)<price(s,3));
  assert.ok(price(s,0)>groceryOrder(s,'basket-trader').haul);
});

test('a calendar basket follows an edit, move, term, manual repeat and undo. Only taken trips get paid',()=>{
  let limited=structuredClone(s);
  limited.player.stats.money=55;
  limited.debt=0;
  limited=book(limited,'costco');
  assert.equal(forecast(limited,plans(limited)[0]).money,-36);
  assert.equal(blockReason(limited,block('costco',8)),'money');
  assert.equal(blockReason(limited,block('trader',8)),'');
  const held=repeat(limited);
  assert.equal(held.added.length,0);
  assert.equal(held.run.player.stats.money,55);
  const original=book(s,'trader');
  const b={...block('trader'),turn:planToken(original)};
  const {run,added}=repeatPlan(original,b);
  assert.ok(added.length>0 && added.every(a=>a.store==='trader'));
  assert.deepEqual(plans(repeatPlan(run,{...b,turn:planToken(run)},added).run),plans(original));
  const c=seriesPreview(original,plans(original)[0]);
  const all=fillWeeks(original,{...b,turn:seriesToken(original,c)});
  assert.ok(all.added.length>0 && all.added.every(a=>a.store==='trader'));
  assert.deepEqual(plans(undoWeeks(all.run,seriesToken(all.run,c),c)),plans(original));
  const moved=movePlan(original,{...b,toWeek:0,toDay:2,toSlot:1});
  assert.equal(plans(saved(moved))[0].store,'trader');
  const weekly=repeat(original).run;
  const changed=changeRoutine(weekly,{...block('aldi',8),turn:planToken(weekly)});
  assert.equal(planAt(changed,0,1,2).store,'trader');
  assert.ok(plans(changed).slice(1).every(a=>a.store==='aldi'));
  assert.equal(changed.player.stats.money,s.player.stats.money);
  assert.ok(validAgenda(saved(changed)));
  changed.journey.agenda.at(-1).store='no-such-store';
  assert.equal(validAgenda(changed),false);
});

test('the film shows the actual store, food and cost. Wallet, weekly trips and receipts rewind together',()=>{
  const live=pick(s,'check',{cinema:true,paperWork:true});
  const paid=buy(live,'trader');
  const insert=cutaway(paid,live);
  assert.equal(insert.store,'trader');
  assert.match(caption(paid,insert),/4/);
  assert.equal(insert.changes.find(c=>c.key==='money').n,-19);
  const trip=book(live,'costco'),appointment=plans(trip)[0];
  assert.match(taskName(trip,appointment),/Costly Co/);
  assert.equal(movieShots(trip).find(a=>a.id==='groceries').store,'costco');
  const back=progressCampus(trip,{day:1,minute:1260});
  assert.equal(saved(back).player.stats.money,trip.player.stats.money-36);
  assert.equal(cutaway(back,trip).store,'costco');
  const weekly=repeat(book(buy(s,'trader'),'aldi')).run;
  const end=readUntil(weekly,'end');
  const index=forks(end).find(i=>end.journey.pages[i].month>1);
  assert.ok(index);
  const it=rewind(end,42,index);
  let frame=it.next();
  while(!frame.done) frame=it.next();
  const restored=saved(frame.value);
  assert.equal(restored.journey.purchases[0].id,'basket-trader');
  assert.equal(restored.journey.routines[0].store,'aldi');
  assert.equal(planAt(restored,0,1,2).store,'aldi');
});

test('the calendar forecasts extra effort in the rain at checkout and counts it on the walk home',()=>{
  const seattle=campus('udub');
  const orders=Array.from({length:30},(_,i)=>groceryOrder(seattle,'basket-trader',0,block('trader',i+1,1)));
  const rain=orders.find(o=>o.occasion[0].includes('rain'));
  const dry=orders.find(o=>o.occasion[0].includes('Carry home'));
  assert.ok(rain && dry);
  assert.equal(rain.price,dry.price);
  assert.equal(rain.haul,dry.haul+1);
  const a=block('trader',orders.indexOf(rain)+1,1);
  const car=structuredClone(seattle);
  car.journey.pages.push({kind:'ride',choice:'buy',month:0,ref:'udub'});
  assert.equal(groceryOrder(car,'basket-trader',0,a).haul,1);
  assert.equal(orders[0].notes.slice(1,7).some(l=>l[0].includes('dissertation')),true);
  assert.equal(new Set(orders[0].notes.slice(1,7).map(l=>l[1])).size,6);
});

test('Trader Jokes recognizes a regular across calendar and wallet purchases. The fourth checkout earns one tote',()=>{
  let a=buy(pick(s,'check',{cinema:true,paperWork:true}),'trader');
  for(let day=1;day<=5;day++) a=setPlan(a,{...block('trader',day),turn:planToken(a)});
  assert.equal(storeVisits(a,'trader'),1);
  const receipts=[];
  for(let day=1;day<=5;day++) {
    const next=saved(progressCampus(a,{day,minute:1260}));
    const shot=cutaway(next,a);
    assert.equal(storeVisits(next,'trader'),day+1);
    assert.equal(hasMiniTote(next),day>=3);
    assert.equal(!!shot.tote,day>=3);
    assert.equal(deskObjects(next).tote,day>=3);
    assert.equal(recordOf(next).trader,day+1);
    assert.equal(drawer(next).includes('data-keepsake="tote"'),day>=3);
    assert.equal(pocket(next).includes('Trader Jokes mini tote'),day>=3);
    assert.equal(actionCut(shot,next),day===3?'groceries':undefined);
    receipts.push(caption(next,shot));
    if(day===3) {
      assert.match(receipts.at(-1),/mini tote/);
      assert.match(next.history[shot.note].i18n.pair[1],/迷你帆布袋/);
    }
    a=next;
  }
  assert.equal(new Set(receipts).size,5);
  assert.match(receipts.at(-1),/committee/);
  const end=readUntil(a,'end');
  const life=bookPages(end).find(c=>c.kind==='life');
  assert.ok(life.stats.some(([,n,label])=>n===6 && /Trader Jokes/.test(label)));
  const year=Array.from({length:12},(_,i)=>basketAt('trader',i).food);
  for(const lang of [0,1]) assert.equal(new Set(year.map(pair=>pair[lang])).size,12);
  const trips=Array.from({length:52},(_,n)=>groceries(a,'trader',Math.floor(n/5),n));
  assert.equal(trips.filter(o=>o.line[0].includes('saved you a mini tote')).length,1);
});
