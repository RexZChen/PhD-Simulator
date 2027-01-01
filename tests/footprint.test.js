import test from 'node:test';
import assert from 'node:assert/strict';
import { cities } from '../src/data/conference.js';
import { continents,regions,cityPoints,conferenceVisits,footprint } from '../src/data/footprint.js';
import { recordOf } from '../src/data/yearbook.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { appNotice,newApps } from '../src/ui/app-shelf.js';
import { travelCard,travelSummary } from '../src/ui/footprint.js';
import { atlasPins } from '../src/ui/atlas-art.js';
import { tripView,hasTrips } from '../src/ui/story-apps.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { endingApp } from '../src/ui/screens.js';
import { emptyMeta } from '../src/engine/save.js';
import { readUntil } from './reader-helpers.js';
import { sixApps } from './app-shelf-helpers.js';

const sample=()=>({
  month:45,program:{id:'solarstate'},story:{joined:{schoolId:'solarstate'}},
  player:{profile:{international:true,origin:'in'}},journey:{pages:[],trips:[]},
});

test('each of the conference cities has a map point, bilingual region and geographic continent',()=>{
  assert.deepEqual(Object.keys(cityPoints).sort(),Object.keys(cities).sort());
  for(const [id,city] of Object.entries(cities)) {
    const [lon,lat]=cityPoints[id];
    assert.ok(lon>=-180 && lon<=180 && lat>=-90 && lat<=90);
    const [continent,zh]=regions[city.country];
    assert.ok(continents[continent]);
    assert.match(zh,/\p{Script=Han}/u);
  }
  const s=sample();
  s.citiesVisited=Object.keys(cities);
  const f=footprint(s);
  assert.equal(f.cities.length,46);
  assert.equal(f.regions.length,26);
  assert.equal(f.continents.length,6);
  assert.ok(f.regions.includes('Hong Kong') && f.regions.includes('Taiwan'));
  s.citiesVisited=['honolulu'];
  assert.deepEqual(footprint(s).regions,['USA']);
  assert.deepEqual(footprint(s).continents,['na','oc']);
});

test('only actual arrivals count, with independent city, country or region, and continent totals',()=>{
  const s=sample();
  s.journey.trips=['vancouver','seattle','vancouver','rio','kyoto','tokyo'].map((cityId,i)=>({cityId,month:i+1}));
  s.citiesVisited=s.journey.trips.map(x=>x.cityId);
  s.journey.trips.push({cityId:'london',month:70},{cityId:'moon',month:1},{cityId:'paris',month:6,grade:'remote'});
  s.pendingTrip='project-14';
  s.trip={phase:'visa',cityId:'addis'};
  s.lastTrip={city:'Paris',grade:'remote'};
  s.pendingRelocation={schoolId:'northquay'};
  s.familyVisit={plan:'home',travelPaid:true,completed:false};
  s.journey.pages.push({kind:'holiday',choice:'video',month:29});
  const old=structuredClone(s);
  const f=footprint(s);
  assert.equal(f.trips.length,6);
  assert.deepEqual(f.cities,['vancouver','seattle','rio','kyoto','tokyo']);
  assert.deepEqual(f.regions,['USA','Canada','Brazil','Japan']);
  assert.deepEqual(f.continents,['na','sa','as']);
  assert.deepEqual(travelCard(f).stats.map(x=>x[1]),[4,3,5]);
  assert.deepEqual(s,old);
});

test('an accepted transfer or a family invitation is counted only after the actual move or visit',()=>{
  const s=sample();
  s.relocationHistory=[{status:'cancelled',resolvedMonth:11,schoolId:'northquay'}];
  assert.deepEqual(footprint(s).regions,['USA']);
  s.relocationHistory.push({status:'completed',visitor:true,schoolId:'northquay',resolvedMonth:24,fromSchoolId:'solarstate'});
  assert.deepEqual(footprint(s).regions,['USA','Canada']);
  s.journey.pages.push({kind:'holiday',choice:'stay',month:28});
  s.familyVisit={outcome:'deferred'};
  assert.deepEqual(footprint(s).regions,['USA','Canada']);
  s.journey.pages[0].choice='short';
  assert.deepEqual(footprint(s).regions,['USA','Canada','India']);
  s.journey.pages=[];
  s.familyVisit.outcome='celebrated';
  assert.deepEqual(footprint(s).regions,['USA','Canada','India']);
  s.player.profile.origin='other';
  assert.deepEqual(footprint(s).regions,['USA','Canada']);
  delete s.program;
  assert.deepEqual(footprint(s).regions,[]);
});

test('nearby conference sites have separate pins anchored to the coast, repeat visits share a pin',()=>{
  const s=sample();
  s.citiesVisited=['vancouver','seattle','vancouver','denver','sandiego','santaclara'];
  const f=footprint(s);
  const old=structuredClone(f.places);
  const pins=atlasPins(f.places);
  assert.equal(pins.length,6);
  assert.equal(pins[1].last,3);
  assert.ok(Math.hypot(pins[1].x-pins[2].x,pins[1].y-pins[2].y)<3);
  for(const a of pins) for(const b of pins) {
    if(a===b) continue;
    assert.ok(Math.abs(a.u-b.u)>=10 || Math.abs(a.v-b.v)>=10);
  }
  assert.deepEqual(f.places,old);
  const world=Object.values(cityPoints).map(([lon,lat])=>({lon,lat,kind:'trip'}));
  for(let i=0;i<world.length;i++) {
    const all=atlasPins(world);
    for(const a of all) for(const b of all.slice(a.first+1)) {
      assert.ok(Math.max(Math.abs(a.u-b.u),Math.abs(a.v-b.v))>=10);
    }
    world.push(world.shift());
  }
});

test('a return to an earlier city closes the trip story, without adding a city',()=>{
  const s=sample();
  s.citiesVisited=['vancouver','paris','vancouver'];
  const f=footprint(s);
  assert.equal(f.cities.length,2);
  assert.equal(f.trips.length,3);
  setAppLanguage('en');
  assert.match(travelCard(f).body,/started and ended in Vancouver/);
  setAppLanguage('zh');
  assert.match(travelCard(f).body,/第一场和最后一场会都在温哥华/);
  setAppLanguage('en');
});

test('classic trips home use the recorded answer, never a skipped visit or local dinner',()=>{
  const s=sample();
  s.history=[{month:14,i18n:{ev:'family',ch:'remote'}},{month:15,i18n:{ev:'winter_break',ch:'stay_rest'}}];
  assert.deepEqual(footprint(s).regions,['USA']);
  for(const [ev,ch] of [['family','travel'],['winter_break','home'],['thanksgiving','home']]) {
    const visited={...s,history:[...s.history,{month:15,i18n:{ev,ch}}]};
    assert.deepEqual(footprint(visited).regions,['USA','India']);
  }
  s.lifeCooldowns={homeweekend:66};
  assert.equal(footprint(s).places.at(-1).month,15);
  delete s.lifeCooldowns;
  s.program={id:'northquay',country:'CA'};
  delete s.story;
  s.player.profile={origin:'us',international:false};
  s.journey.pages.push({kind:'holiday',choice:'visit',month:29,paid:22});
  assert.deepEqual(footprint(s).regions,['Canada']);
  s.journey.pages[0].paid=220;
  assert.deepEqual(footprint(s).regions,['Canada','USA']);
});

test('a desktop-to-reader save merges arrival history with receipts, never duplicating the latest trip',()=>{
  const s=sample();
  s.citiesVisited=['paris','seattle','paris','rio'];
  s.journey.trips=[{cityId:'paris',venue:'ML',month:44}];
  s.trip={cityId:'rio',phase:'days'};
  assert.deepEqual(conferenceVisits(s),[{cityId:'paris'},{cityId:'seattle'},s.journey.trips[0]]);
  assert.ok(hasTrips(s));
  assert.doesNotMatch(tripView(s),/undefined|NaN|Citations|Out of pocket/);
  s.citiesVisited=['rio'];
  s.journey.trips=[];
  assert.equal(hasTrips(s),false);
  delete s.trip;
  assert.equal(hasTrips(s),true);
});

test('the travel wallet, yearbook, and classic transcript count the same life in both languages',()=>{
  const during=sixApps(),before=structuredClone(during);
  assert.deepEqual(footprint(during).regions,['USA','Canada']);
  const end=readUntil(during,'end');
  const snapshot=structuredClone(end);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const travel=recordOf(end).travel;
    const card=bookPages(end).find(c=>c.kind==='atlas');
    const expected=[travel.regions.length,travel.continents.length,travel.cities.length];
    assert.deepEqual(card.stats.map(row=>row[1]),expected);
    const classic=endingApp(end,emptyMeta());
    const html=travelSummary(travel);
    for(const [,n,label] of card.stats) {
      assert.ok(html.includes('>'+n+'</b>'+label));
      assert.ok(classic.includes(label+'</td><td class="num">'+n));
    }
    assert.ok(html.includes(lang==='en'?'North America':'北美洲'));
    assert.ok(tripView(during).includes(lang==='en'?'Seattle':'西雅图'));
  }
  setAppLanguage('en');
  assert.deepEqual(during,before);
  assert.deepEqual(end,snapshot);
});

test('install hints are ephemeral and carry over automatic scenes only for apps the player still has',()=>{
  const after=sixApps(),before=structuredClone(after);
  delete before.flags.cat;
  assert.deepEqual(newApps(before,after),['pet']);
  assert.equal(appNotice(['pet']),'New · Pet');
  assert.deepEqual(newApps(after,after),[]);
  assert.deepEqual(newApps(after,after,['pet','missing']),['pet']);
  assert.deepEqual(newApps(after,before,['pet']),[]);
  assert.equal(appNotice([]),'');
});
