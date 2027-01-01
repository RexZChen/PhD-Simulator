import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { campusTowns } from '../src/data/campus-towns.js';
import { cartOf,nearby,validErrands,previewErrand,settleErrand,consumeErrands,isRide } from '../src/data/errands.js';
import { deliveryStory,timeStory } from '../src/data/errand-stories.js';
import { storeIds,storeVisits,hasMiniTote } from '../src/data/grocers.js';
import { planToken,plans } from '../src/data/agenda.js';
import { setPlan } from '../src/engine/agenda.js';
import { progressCampus } from '../src/engine/campus.js';
import { purchase } from '../src/engine/pocket.js';
import { orderErrand,errandMenu } from '../src/engine/errands.js';
import { validRun,loadSave,saveRun,emptyMeta } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { cutaway } from '../src/ui/movie-script.js';
import { caption } from '../src/ui/movie-captions.js';
import { shelfApps } from '../src/ui/app-shelf.js';
import { hasLife,lifeView } from '../src/ui/life-app.js';
import { monthlyStatement } from '../src/ui/monthly-statement.js';
import { dashView } from '../src/ui/dashbox.js';
import { forks,rewind } from '../src/ui/rewind.js';

const s=readUntil(1,'lab1'),live=pick(s,'check',{cinema:true,paperWork:true});
const request=(s,id)=>errandMenu(s).find(o=>o.id===id);
const buy=s=>purchase(s,{id:'basket-trader',turn:scene(s).token});
const drive=(s,choice='buy')=>({...s,journey:{...s.journey,pages:[
  ...s.journey.pages,{kind:'ride',ref:s.program.id,month:s.month,choice}]}});
const installed=s=>shelfApps(s).some(a=>a.key==='dash');
const booked=(s,day)=>setPlan(s,{id:'groceries',store:'trader',week:0,day,slot:2,turn:planToken(s)});
const checkout=(s,id,enabled=true)=>orderErrand(s,request(s,id),enabled);
function roundTrip(s) {
  const box=trialStorage();
  assert.ok(validRun(s));
  assert.ifError(saveRun(box,s,emptyMeta()).error);
  const loaded=loadSave(box);
  assert.ifError(loaded.error);
  assert.deepEqual(loaded.run.journey.errands,s.journey.errands);
  return loaded.run;
}

test('100 campuses sell only local baskets. Quoting either delivery service leaves every roll and outcome private',()=>{
  const keys=new Set(),modes=new Set();
  for(const id of Object.keys(campusTowns)) {
    const campus={...live,program:{...live.program,id}};
    const list=nearby(campus);
    assert.deepEqual(list.filter(a=>a.via==='zoom').map(a=>a.store),storeIds(campus));
    assert.deepEqual(cartOf(campus,list[0]),cartOf(campus,list[1]));
    keys.add(cartOf(campus,list[0]).food[0]);
    modes.add(previewErrand(campus,list[0]).mode);
    const car=nearby(drive(campus));
    assert.ok(!car.some(isRide));
    assert.ok(car.every(o=>previewErrand(campus,o).mode==='car'));
    for(const o of list) {
      const offer=previewErrand(campus,o),paid=settleErrand(campus,o);
      assert.ok(offer.total>offer.base && paid.total>paid.base && paid.total<=offer.max);
      assert.equal(paid.total,paid.base+paid.extra+paid.tip+paid.service);
      assert.ok(!('result' in offer) && !('minutes' in offer));
    }
  }
  assert.ok(keys.size>20);
  assert.ok(['bus','shuttle','rail'].every(k=>modes.has(k)));
  const rented=drive(s,'rent');
  assert.ok(!nearby(rented).some(isRide));
  assert.ok(nearby({...rented,month:rented.month+4}).some(isRide));
  const snapshot=structuredClone(live);
  assert.deepEqual(errandMenu(live),errandMenu(live));
  assert.deepEqual(live,snapshot);
});

test('failures, tips, slower orders and local travel comparisons all have real consequences and bilingual receipts',()=>{
  const outcomes=new Set();
  for(let seed=1;seed<=400;seed++) {
    const day={...live,seed};
    const orders=nearby(day);
    for(const o of [orders[0],orders[2],orders.find(a=>a.store==='costco'),orders.at(-2)]) {
      const result=settleErrand(day,o);
      const {minutes,direct,base,total,focus,tip}=result;
      assert.deepEqual(result,JSON.parse(JSON.stringify(result)));
      outcomes.add(result.result);
      if(result.result==='detour' && tip>=6) outcomes.add('both');
      if(!isRide(o) && minutes>direct && total-base>=20) outcomes.add('slowAndExpensive');
      if(focus>0) assert.ok(minutes<direct);
      for(const pair of [deliveryStory(result),timeStory(result)]) {
        assert.match(pair[1],/\p{Script=Han}/u);
        assert.doesNotMatch(pair[0],/\p{Script=Han}|undefined/u);
      }
    }
  }
  for(const key of ['lost','damage','slow','wrong','swap','ok','tip','chatty','detour','both','slowAndExpensive']) assert.ok(outcomes.has(key),key);
});

test('a delivery plus a ride fit a full week. The wallet purchase, every appointment and the film clock survive',()=>{
  const start=booked(buy(live),1);
  assert.ok(!installed(start));
  const a=request(start,'zoom.grocery.trader');
  const delivery=orderErrand(start,a),lost=delivery.journey.errands[0];
  assert.equal(lost.result,'lost');
  assert.ok(delivery.player.hidden.stress>start.player.hidden.stress);
  assert.equal(lost.focus<0,true);
  assert.equal(storeVisits(delivery,'trader'),1);
  assert.equal(delivery.journey.phone.pings.at(-1).topic,'lost');
  assert.equal(delivery.journey.phone.pings.at(-1).note,lost.note);
  assert.equal(delivery.journey.phone.pings.at(-1).page,lost.page);
  assert.ok(installed(delivery));
  assert.equal(request(delivery,'bites.meal.').reason,'used');
  const usedDelivery=dashView(delivery,{dashTab:'meal'});
  assert.match(usedDelivery,/Trader Jokes/);
  assert.match(usedDelivery,/Next delivery from Sep 8/);
  assert.match(usedDelivery,/See rides/);
  assert.doesNotMatch(usedDelivery,/journey-order/);
  assert.throws(()=>orderErrand(delivery,a));
  assert.throws(()=>orderErrand(progressCampus(start,{day:1,minute:490}),a));
  const ride=roundTrip(checkout(delivery,'bro.market.trader'));
  const paid=ride.journey.errands.at(-1);
  assert.equal(storeVisits(ride,'trader'),2);
  assert.equal(request(ride,'bro.lab.').reason,'used');
  const usedRide=dashView(ride,{dashTab:'ride'});
  assert.match(usedRide,/Next ride from Sep 8/);
  assert.doesNotMatch(usedRide,/See meals|See groceries|journey-order/);
  assert.equal(ride.player.stats.money,start.player.stats.money-lost.total-paid.total);
  assert.equal(ride.rng,start.rng);
  assert.deepEqual(plans(ride),plans(start));
  assert.deepEqual(ride.journey.live,start.journey.live);
  assert.deepEqual(ride.journey.purchases,start.journey.purchases);
  const shot=cutaway(delivery,start);
  assert.equal(shot.order.note,lost.note);
  assert.equal(shot.kind,'delivery');
  assert.equal(caption(delivery,shot),timeStory(lost)[0]);
  const muted=orderErrand(start,a,false);
  assert.deepEqual(muted.journey.errands,delivery.journey.errands);
  assert.deepEqual(muted.journey.phone.pings,start.journey.phone.pings);
  assert.equal(muted.rng,delivery.rng);
  const used=structuredClone(delivery);
  assert.equal(consumeErrands(used),1+lost.focus/100);
  assert.equal(consumeErrands(used),1);
  const later=progressCampus(ride,{day:8,minute:720});
  assert.equal(storeVisits(later,'trader'),3);
  assert.equal(request(later,'bro.market.trader').reason,'');
  const fourth=roundTrip(checkout(later,'bro.market.trader'));
  assert.ok(hasMiniTote(fourth));
  assert.equal(fourth.journey.phone.pings.at(-1).topic,'tote');
  assert.match(dashView(fourth,{dashIndex:2}),/Trader Jokes mini tote/);
});

test('a bill cannot move to another page, alter a total, overspend or create a tip from debt',()=>{
  const paid=checkout(live,'bro.clinic.');
  assert.equal(paid.journey.errands[0].result,'chatty');
  const cost=paid.journey.errands[0];
  assert.ok(hasLife(paid));
  assert.match(lifeView(paid),/Student clinic · copay<\/span>\s*<b>\$15<\/b>/);
  assert.deepEqual(paid.insurance,live.insurance);
  const statement=monthlyStatement(paid);
  assert.ok(statement.includes('DashBox already charged you $'+cost.total));
  assert.ok(statement.includes('including $'+cost.tip+' in tips'));
  assert.ok(!monthlyStatement({...paid,month:1}).includes('DashBox'));
  assert.equal(paid.journey.errands[0].impact.communication,2);
  assert.match(dashView(paid,{dashIndex:0}),/Communication \+2/);
  const capped=structuredClone(live);
  capped.player.stats.health=99;
  capped.player.skills.communication=100;
  const maxed=checkout(capped,'bro.clinic.');
  assert.equal(maxed.journey.errands[0].impact.health,1);
  assert.equal(maxed.journey.errands[0].impact.communication,0);
  assert.doesNotMatch(dashView(maxed,{dashIndex:0}),/Communication \+/);
  assert.ok(paid.player.skills.communication>live.player.skills.communication);
  for(const edit of [{page:0},{day:0},{used:0},{used:true},{via:['bro']},{place:['clinic']},{impact:{health:100}},{via:'constructor'},{via:'food'},{school:'no'},{tip:-5},{note:0},{total:1},{drive:true},{minutes:900},{result:'ok'}]) {
    const draft=structuredClone(paid);
    Object.assign(draft.journey.errands[0],edit);
    assert.equal(validErrands(draft),false,JSON.stringify(edit));
    assert.equal(validRun(draft),false,JSON.stringify(edit));
  }
  const poor=structuredClone(live);
  const quote=request(live,'bro.lab.');
  poor.debt=poor.player.stats.money-quote.quote.max+1;
  assert.equal(request(poor,'bro.lab.').reason,'funds');
  assert.throws(()=>orderErrand(poor,quote));
  assert.throws(()=>orderErrand(live,{...quote,id:'zoom.grocery.elsewhere'}));
});

test('cinema rewind replays purchases, bookings, delivery mishaps and detours in exact receipt order',()=>{
  let original=checkout(booked(live,1),'dawdle.meal.');
  original=buy(progressCampus(original,{day:2,minute:830}));
  original=checkout(original,'bro.market.trader');
  const next=checkout(progressCampus(original,{day:9,minute:980}),'bites.meal.');
  const end=readUntil(next,'end');
  const at=forks(end).find(i=>end.journey.pages[i].month>1);
  assert.ok(at);
  const it=rewind(end,42,at);
  let frame=it.next();
  while(!frame.done) frame=it.next();
  const back=roundTrip(frame.value);
  assert.deepEqual(back.journey.errands,end.journey.errands);
  assert.ok(back.journey.errands.every(o=>o.used));
  assert.deepEqual(back.journey.phone.pings,next.journey.phone.pings);
  assert.equal(back.journey.purchases[0].id,'basket-trader');
  assert.equal(storeVisits(back,'trader'),3);
});

test('each delivery story goes through all four lines before reusing one, including after reload',()=>{
  const past=[],lines=[];
  for(let month=0;month<24;month++) for(const day of [1,8,15,22]) {
    const draft={...live,month,journey:{...live.journey,errands:structuredClone(past)}};
    const result=settleErrand(draft,nearby(draft,{day,minute:720})[0]);
    past.push(result);
    if(result.result==='ok') lines.push(deliveryStory(result)[0]);
  }
  assert.ok(lines.length>16);
  for(let i=0;i<lines.length;i+=4) {
    const batch=lines.slice(i,i+4);
    assert.equal(new Set(batch).size,batch.length);
    if(i>0) assert.notEqual(lines[i],lines[i-1]);
  }
});
