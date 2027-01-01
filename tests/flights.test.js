import test from 'node:test';
import assert from 'node:assert/strict';
import { footprint,newFlights,cityPoints,campusPoints } from '../src/data/footprint.js';
import { campusAirports,conferenceAirports,flightAirports } from '../src/data/airports.js';
import { airportNames } from '../src/data/airport-names.js';
import { schools } from '../src/data/catalog.js';
import { lifeActionById } from '../src/data/life.js';
import { startTrip,upgradeOptions,leavesCountry,visaNeed } from '../src/engine/trip.js';
import { cities } from '../src/data/conference.js';
import { doLifeAction } from '../src/engine/life.js';
import { routeView,project } from '../src/ui/route-path.js';
import { atlasPins } from '../src/ui/atlas-art.js';
import { hasTrips,tripView } from '../src/ui/story-apps.js';
import { routeReplay } from '../src/ui/footprint.js';
import { drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { readUntil,scene,pick } from './reader-helpers.js';

const sample=()=>({
  month:28,program:{id:'brrkeley'},player:{profile:{international:true,origin:'cn'}},
  history:[],citiesVisited:[],journey:{trips:[],pages:[]},
});

test('a ticket is earned on landing, including an auto-resolved trip, exactly once',()=>{
  const ready=sample();
  const visa={...ready,trip:{cityId:'tokyo',phase:'visa'}};
  const arrived={...visa,trip:{cityId:'tokyo',phase:'days',venueName:'TinyConf'},citiesVisited:['tokyo']};
  const done={...arrived,trip:null,journey:{...ready.journey,trips:[{cityId:'tokyo',month:28,venue:'TinyConf'}]}};
  const remote={...visa,trip:null,journey:{...visa.journey,trips:[{cityId:'tokyo',month:28,grade:'remote'}]}};
  assert.equal(newFlights(ready,visa),null);
  assert.equal(newFlights(visa,remote),null);
  assert.equal(newFlights(arrived,done),null);
  assert.equal(newFlights(done,structuredClone(done)),null);
  assert.deepEqual(footprint(arrived).cities,[]);
  const a=newFlights(visa,arrived),b=newFlights(ready,done);
  assert.deepEqual(a.flights,b.flights);
  assert.equal(a.flights[0].to.cityId,'tokyo');
  assert.equal(a.flights[0].venue,'TinyConf');
  assert.equal(a.flights[0].from.schoolId,'brrkeley');
  assert.deepEqual(a.log.cities,['tokyo']);
  assert.deepEqual(newFlights(ready,{...done,citiesVisited:[]}).flights,b.flights);
  const two={...done,month:31,citiesVisited:['tokyo','tokyo'],
    journey:{...done.journey,trips:[...done.journey.trips,{cityId:'tokyo',month:31}]}};
  assert.equal(newFlights(done,two).flights[0].visit,2);
  assert.deepEqual(footprint(two).cities,['tokyo']);
  const list=routeReplay(footprint(two),two);
  assert.match(list,/Jan 2031 · TinyConf/);
  assert.match(list,/Apr 2031 · Conference visit/);
  assert.doesNotMatch(list,/Transfer/);
  assert.equal(newFlights(ready,two).flights.length,2);
});

test('a trip home can unlock the wallet without a paper. Local meals and video calls cannot',()=>{
  const s=sample();
  assert.equal(hasTrips(s),false);
  for(const choice of ['visit','short','stay','video']) {
    const next=structuredClone(s);
    next.journey.pages.push({kind:'holiday',choice,month:27});
    if(['stay','video'].includes(choice)) {
      assert.equal(newFlights(s,next),null);
      assert.equal(hasTrips(next),false);
    } else {
      const {flights,log}=newFlights(s,next);
      assert.deepEqual(log.regions,['USA','China']);
      assert.deepEqual(log.continents,['na','as']);
      assert.equal(log.cities.length,0);
      assert.equal(flights[0].kind,'home');
      assert.equal(hasTrips(next),true);
      assert.match(tripView(next),/journey-flight/);
      assert.doesNotMatch(tripView(next),/xa-ticket|undefined|NaN/);
      const old=structuredClone(next);
      next.player.profile.origin='other';
      const unknown=newFlights(s,next);
      assert.equal(unknown.flights[0].to.unplaced,true);
      assert.equal(unknown.flights[0].arrival,null);
      assert.equal(atlasPins(unknown.log.places).length,1);
      assert.deepEqual(unknown.log.regions,['USA']);
      assert.match(routeReplay(unknown.log),/journey-flight/);
      assert.deepEqual(footprint(old),log);
    }
  }
  s.player.profile={origin:'us',international:false};
  const local=structuredClone(s);
  local.journey.pages.push({month:28,kind:'holiday',choice:'short',paid:36});
  assert.equal(newFlights(s,local),null);
  assert.deepEqual(footprint(local).places.map(p=>p.kind),['school']);
});

test('a visit purchased in the classic desktop keeps its home stamp after later visits',()=>{
  const ready=readUntil(10,'holiday');
  const s=structuredClone(ready);
  const oldMoney=s.player.stats.money;
  assert.equal(s.player.profile.international,true);
  const first=doLifeAction(s,'homeweekend');
  assert.match(first,/miles/);
  assert.equal(s.player.stats.money,oldMoney-lifeActionById.homeweekend.cost.money);
  assert.equal(newFlights(ready,s).flights[0].to.region,'India');
  s.month+=2;
  const before=structuredClone(s);
  doLifeAction(s,'homeweekend');
  const {flights,log}=newFlights(before,s);
  assert.equal(flights.length,1);
  assert.equal(flights[0].visit,2);
  assert.deepEqual(log.routes.map(r=>r.month),[ready.month,s.month]);
  assert.deepEqual(log.regions,['USA','India']);
});

test('an overseas student flies home from the campus they actually study at, not the last conference',()=>{
  const s=sample();
  s.journey.trips.push({month:7,cityId:'rio'},{month:24,cityId:'paris'});
  s.journey.pages.push({kind:'holiday',month:27,choice:'visit'});
  s.relocationHistory=[
    {schoolId:'solarstate',status:'cancelled',resolvedMonth:12},
    {schoolId:'northquay',status:'completed',visitor:true,fromSchoolId:'brrkeley',resolvedMonth:17},
  ];
  s.program={id:'northquay',country:'CA'};
  const {routes}=footprint(s);
  assert.deepEqual(routes.map(r=>[r.from.schoolId,r.to.region,r.kind]),[
    ['brrkeley','Brazil','trip'],['brrkeley','Canada','visit'],
    ['northquay','France','trip'],['northquay','China','home'],
  ]);
  assert.equal(newFlights(s,{...s,month:29}),null);
});

test('diary order breaks ties between flights in a month, even in old saves',()=>{
  const before=sample(),s=structuredClone(before);
  s.citiesVisited=['seattle','vancouver'];
  const flight={month:28,i18n:{s:'Flew to {city} for {venue}. {flight}',v:{venue:'Conf'}}};
  const weekend={month:28,i18n:{s:lifeActionById.homeweekend.line}};
  s.history=[flight,weekend,flight];
  s.lifeCooldowns={homeweekend:28*4+lifeActionById.homeweekend.cooldown};
  const {flights}=newFlights(before,s);
  assert.deepEqual(flights.map(r=>r.to.cityId||r.kind),['seattle','home','vancouver']);
  assert.equal(flights[2].venue,'Conf');
  assert.equal(flights[1].visit,1);
  const next=structuredClone(s);
  next.history.push({month:28,i18n:{ev:'family',ch:'travel'}});
  const again=newFlights(s,next);
  assert.equal(again.flights.length,1);
  assert.equal(again.flights[0].visit,2);
  assert.deepEqual(again.log.regions,['USA','China','Canada']);
  assert.equal(again.log.cities.length,2);
});

test('a real international run records its family visit among the flights without touching the simulation',()=>{
  const begin=newJourney(prepareRun(drawApplicant(10)));
  const s=readUntil(begin,'holiday');
  const snapshot=structuredClone(s);
  assert.equal(scene(s).info.intl,true);
  for(const action of ['stay','short','visit']) {
    const after=pick(s,action);
    const saved=structuredClone(after);
    const match=newFlights(s,after)?.flights.find(f=>f.kind==='home');
    assert.equal(match?.to.region,action==='stay'?undefined:'India');
    assert.deepEqual(after,saved);
  }
  assert.deepEqual(s,snapshot);
  const f=footprint(readUntil(pick(s,'visit'),'end'));
  assert.ok(f.routes[0].kind==='trip');
  assert.equal(f.routes.filter(r=>r.kind==='home').length,1);
  assert.equal(f.routes.length,f.trips.length+1);
  assert.equal(f.cities.includes('India'),false);
  assert.ok(f.continents.includes('as'));
});

test('boarding charts follow the short Pacific arc and can animate every campus / venue pair',()=>{
  const point=([lon,lat])=>({lon,lat});
  assert.ok(schools.every(s=>Object.hasOwn(campusPoints,s.id)));
  for(const origin of Object.values(campusPoints)) for(const destination of Object.values(cityPoints)) {
    const flight={from:point(origin),to:point(destination)};
    for(const close of [false,true]) {
      const map=routeView(flight,close);
      const [x,y]=map.pos(0),[u,v]=map.pos(1);
      const [a,b]=map.at(...project(destination));
      assert.ok(Math.abs((u-a)%334)<1e-6 || Math.abs(Math.abs(u-a)-334)<1e-6);
      assert.ok(Math.abs(b-v)<1e-6);
      assert.ok(Math.hypot(u-x,v-y)<270);
      for(const t of [0,.25,.5,.75,1]) {
        const [px,py,angle]=map.pos(t);
        assert.ok(Number.isFinite(angle) && py>2 && py<177);
        if(close) assert.ok(px>=0 && px<=360);
      }
    }
  }
  const route=routeView({from:point([-122,37]),to:point([140,36])});
  const [mid]=project([-171,37]);
  assert.ok(Math.abs(route.pos(.5)[0]-mid)<2);
});

test('every campus, venue and known home gateway has real airport codes with localized names',()=>{
  assert.deepEqual(Object.keys(campusAirports).sort(),Object.keys(campusPoints).sort());
  assert.deepEqual(Object.keys(conferenceAirports).sort(),Object.keys(cityPoints).sort());
  const possible=new Set();
  for(const pool of [...Object.values(campusAirports),...Object.values(conferenceAirports)]) {
    for(const code of pool.split(' ')) possible.add(code);
  }
  for(const region of ['USA','Canada','Mexico','Brazil','United Kingdom','Germany','India','Nigeria','China','Japan','South Korea']) {
    for(let seed=0;seed<128;seed++) {
      const schoolId=region==='USA'?'northquay':'udub';
      const r=flightAirports(seed,{from:{schoolId},to:{kind:'home',region},kind:'home',visit:1});
      assert.equal(r.shuttle,false);
      possible.add(r.arrival);
    }
  }
  assert.deepEqual([...possible].sort(),Object.keys(airportNames).sort());
  for(const code of possible) {
    assert.match(code,/^[A-Z]{3}$/);
    assert.doesNotMatch(code,/^(NYC|LON|PAR|TYO|CHI)$/);
    assert.match(airportNames[code][0],/Airport|Airfield|Sunport/);
    assert.match(airportNames[code][1],/机场/);
  }
});

test('New York tickets draw from JFK, LaGuardia and Newark once per trip, independent of game rolls',()=>{
  for(const schoolId of ['newyikes','nyuniverse','columbiad']) {
    const s=sample();
    s.program={id:schoolId};
    s.seed=42;s.rng=454;
    s.journey.trips=[{cityId:'tokyo',month:4,venue:'First meeting'}];
    const original=footprint(s).routes[0];
    const before=structuredClone(s);
    s.journey.trips.push({cityId:'seoul',month:9},{cityId:'london',month:12});
    const {log,flights}=newFlights(before,s);
    assert.deepEqual(log.routes[0],original);
    assert.equal(s.rng,454);
    assert.match(original.arrival,/^(NRT|HND)$/);
    assert.match(flights[0].arrival,/^(ICN|GMP)$/);
    assert.deepEqual(footprint({...s,rng:1}).routes,log.routes);
    assert.match(routeReplay(log,s),new RegExp(original.departure+' → '+original.arrival));
    const pool=new Set(['JFK','LGA','EWR']);
    const route=log.routes[0];
    const draws=f=>new Set(Array.from({length:64},(_,i)=>f(i).departure));
    assert.deepEqual(draws(i=>flightAirports(i,route)),pool);
    assert.deepEqual(draws(i=>flightAirports(42,{...route,tripIndex:i})),pool);
  }
});

test('a same-city conference still leaves a postcard, without claiming a flight to the same airport',()=>{
  const ready=sample();
  ready.program={id:'mitt'};
  const s=structuredClone(ready);
  s.journey.trips.push({cityId:'boston',month:27});
  const {flights:[r],log}=newFlights(ready,s);
  assert.equal(r.shuttle,true);
  assert.equal(r.departure,null);
  assert.equal(r.arrival,null);
  assert.deepEqual(log.cities,['boston']);
  assert.match(tripView(s),/City shuttle/);
  assert.doesNotMatch(tripView(s),/BOS → BOS/);
});

test('the city shuttle costs no airfare or hotel. The host still charges registration',()=>{
  const ready=readUntil(newJourney(prepareRun(drawApplicant(10))),'boarding');
  assert.equal(ready.program.id,'udub');
  for(const [id,cityId] of [['udub','seattle'],['mitt','boston'],['princetron','philadelphia'],['northquay','vancouver']]) {
    const s=structuredClone(ready);
    s.program.id=id;
    if(id==='northquay') s.program.country='CA';
    const project=s.projects.find(p=>p.id===s.trip.projectId);
    s.trip=null;
    const before=structuredClone(s);
    assert.equal(visaNeed(s,cities[cityId]),null);
    assert.equal(leavesCountry(cityId,s.program),false);
    const trip=startTrip(s,project,cityId);
    assert.equal(trip.flight,'shuttle');
    assert.equal(trip.hotel,'home');
    assert.equal(trip.airfare+trip.lodging,0);
    assert.equal(trip.yours+trip.covered,trip.registration);
    assert.equal(s.player.stats.money,before.player.stats.money-trip.yours);
    assert.deepEqual(upgradeOptions(s).map(x=>x.id),['tour']);
    const {flights:[r]}=newFlights(before,s);
    assert.equal(r.shuttle,true);
    assert.equal(r.month,s.month);
    assert.equal(r.to.cityId,cityId);
    assert.equal(r.venue,trip.venueName);
    assert.match(s.history.at(-1).i18n.s,/shuttle/);
  }
});

test('Tokyo home visits can change airports without moving the family or awarding extra stamps',()=>{
  const s=sample();
  s.seed=4;
  s.player.profile.origin='jp';
  s.journey.pages=Array.from({length:8},(_,month)=>({kind:'holiday',choice:'visit',month:month+1}));
  const log=footprint(s);
  assert.deepEqual(new Set(log.routes.map(r=>r.arrival)),new Set(['HND','NRT']));
  assert.ok(log.routes.every(r=>Math.abs(r.to.lon-140)<1 && Math.abs(r.to.lat-36)<1));
  assert.equal(atlasPins(log.places).length,2);
  assert.deepEqual(log.regions,['USA','Japan']);
  assert.deepEqual(log.cities,[]);
});
