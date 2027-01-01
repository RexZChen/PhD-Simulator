import { cities } from './conference.js';
import { flightAirports,homeGateway } from './airports.js';
import { origin } from './tradition.js';
import { monthFor } from './agenda.js';
import { lifeActionById } from './life.js';

// Coordinates are approximate markers for the illustrated atlas. The
// continent belongs to the place, not to the issuing passport (e.g. HNL).
export const cityPoints={
  vancouver:[-123,49],neworleans:[-90,30],sandiego:[-117,33],paris:[2,49],
  vienna:[16,48],singapore:[104,1],seoul:[127,38],rio:[-43,-23],seattle:[-122,48],
  nashville:[-87,36],denver:[-105,40],miami:[-80,26],bangkok:[101,14],yokohama:[140,35],
  barcelona:[2,41],atlanta:[-84,34],austin:[-98,30],boston:[-71,42],prague:[14,50],
  philadelphia:[-75,40],montreal:[-74,46],honolulu:[-158,21],budapest:[19,47],
  baltimore:[-77,39],santaclara:[-122,37],pittsburgh:[-80,40],munich:[12,48],
  tokyo:[140,36],kyoto:[136,35],london:[0,51],amsterdam:[5,52],copenhagen:[13,56],
  stockholm:[18,59],lisbon:[-9,39],zurich:[9,47],dublin:[-6,53],hongkong:[114,22],
  sydney:[151,-34],melbourne:[145,-38],mexicocity:[-99,19],capetown:[18,-34],
  taipei:[122,25],addis:[39,9],hamburg:[10,54],glasgow:[-4,56],toronto:[-79,44],
};

export const continents={
  na:['North America','北美洲'],sa:['South America','南美洲'],eu:['Europe','欧洲'],
  af:['Africa','非洲'],as:['Asia','亚洲'],oc:['Oceania','大洋洲'],
};

// Region identifiers match the city catalogue. An institution and a
// trip in the same region earn one stamp, even in different languages.
export const regions={
  USA:['na','美国'],Canada:['na','加拿大'],Mexico:['na','墨西哥'],Brazil:['sa','巴西'],
  France:['eu','法国'],Austria:['eu','奥地利'],Spain:['eu','西班牙'],Czechia:['eu','捷克'],
  Hungary:['eu','匈牙利'],Germany:['eu','德国'],'United Kingdom':['eu','英国'],
  Netherlands:['eu','荷兰'],Denmark:['eu','丹麦'],Sweden:['eu','瑞典'],Portugal:['eu','葡萄牙'],
  Switzerland:['eu','瑞士'],Ireland:['eu','爱尔兰'],Singapore:['as','新加坡'],
  'South Korea':['as','韩国'],Thailand:['as','泰国'],Japan:['as','日本'],'Hong Kong':['as','香港'],
  Taiwan:['as','台湾'],China:['as','中国'],India:['as','印度'],Australia:['oc','澳大利亚'],
  'South Africa':['af','南非'],Ethiopia:['af','埃塞俄比亚'],Nigeria:['af','尼日利亚'],
};
const homes={
  us:['USA',-98,39],ca:['Canada',-105,55],mx:['Mexico',-102,23],br:['Brazil',-53,-10],
  uk:['United Kingdom',-2,54],de:['Germany',10,51],in:['India',79,21],ng:['Nigeria',8,9],
  cn:['China',105,35],jp:['Japan',138,36],kr:['South Korea',128,36],
};
const validCity=id=>Object.hasOwn(cities,id) && Object.hasOwn(cityPoints,id);
const validMonth=(s,m)=>Number.isInteger(m) && m>=0 && m<=s.month;

// Desktop saves kept a list of arrivals. Reader saves also kept detailed
// stubs on return. Match from the end, because the oldest trips may lack
// a receipt. A remote presentation never gets an arrival in either list.
export function conferenceVisits(s) {
  const full=(s.journey?.trips||[]).filter(v=>v && validMonth(s,v.month) && validCity(v.cityId) && v.grade!=='remote');
  const arrivals=(s.citiesVisited||[]).filter(validCity);
  if(!arrivals.length) return full;
  if(s.trip?.phase==='days' && s.trip.cityId===arrivals.at(-1)) arrivals.pop();
  const remaining=new Map();
  for(const v of full) remaining.set(v.cityId,(remaining.get(v.cityId)||0)+1);
  const old=[];
  for(const cityId of arrivals.reverse()) {
    const n=remaining.get(cityId);
    if(n) remaining.set(cityId,n-1);
    else old.unshift({cityId});
  }
  return [...old,...full];
}

// Fictional campuses have approximate map positions, never airport or
// passport data. Their locations are independent of the language in use.
export const campusPoints={
  mitt:[-71.1,42.4],stanfurd:[-122.2,37.4],caltek:[-118.1,34.1],harvarsity:[-71.2,42.4],
  princetron:[-74.7,40.4],brrkeley:[-122.3,37.9],melon:[-80,40.4],udub:[-122.3,47.7],
  yail:[-72.9,41.3],columbiad:[-74,40.8],nyuniverse:[-74,40.7],cornhell:[-76.5,42.4],
  uclost:[-118.4,34.1],ucsandiego:[-117.2,32.9],utawesome:[-97.7,30.3],ricearoni:[-95.4,29.7],
  michigoon:[-83.7,42.3],uscry:[-118.3,34],twerk:[-84.4,33.8],uiucorn:[-88.2,40.1],
  wiscornsin:[-89.4,43.1],notreshame:[-86.2,41.7],umassive:[-72.5,42.4],losalamosly:[-106.3,35.9],
  purdont:[-86.9,40.4],cornbelt:[-93.6,42],solarstate:[-111.9,33.4],schoolofvibes:[-105.3,40],
  buffalonely:[-78.8,43],newyikes:[-73.9,40.8],alohastate:[-157.8,21.3],state:[-84.5,42.7],
  northquay:[-123.2,49.3],
};

function campus(id,code) {
  if(Object.hasOwn(campusPoints,id)) return [id==='northquay'?'Canada':'USA',...campusPoints[id]];
  if(code==='CA') return homes.ca;
  if(id && (!code || code==='US')) return homes.us;
}

const campusKinds=new Set(['school','visit','transfer']);
const flyingNow=s=>s.trip?.phase==='days' && validCity(s.trip.cityId);
// History offsets give us the order of two trips in one month. The old
// weekend cooldown is a fallback for a missing diary entry, not a second trip.
function homeArrivals(s) {
  const visits=[];
  function add(month,note,occasion) {
    if(validMonth(s,month)) visits.push({month,note,occasion});
  }
  for(const p of s.journey?.pages||[]) {
    if(p.kind!=='holiday' || !['visit','short'].includes(p.choice)) continue;
    if(!s.player?.profile?.international && p.paid!=null && p.paid<=36) continue;
    add(p.month,p.note??p.start,p.choice);
  }
  for(const [note,h] of (s.history||[]).entries()) {
    const {ev,ch}=h.i18n||{};
    if((ch==='home' && ['thanksgiving','winter_break'].includes(ev)) ||
       (ev==='family' && ch==='travel') || h.i18n?.life==='homeweekend' ||
       h.i18n?.s===lifeActionById.homeweekend.line) add(h.month,note,ev||'weekend');
  }
  const weekend=s.lifeCooldowns?.homeweekend;
  if(Number.isInteger(weekend)) {
    const month=monthFor(weekend-lifeActionById.homeweekend.cooldown);
    if(!visits.some(v=>v.month===month)) add(month,undefined,'weekend');
  }
  if(s.familyVisit?.outcome==='celebrated') {
    const page=s.journey?.pages?.find(p=>p.key==='family_celebration' && p.choice==='go');
    add(page?.month??s.month,page?.start,'celebration');
  }
  return visits;
}

// Give a conference its own departure campus, even if the player changes
// schools later. Returning home and visiting a conference don't move the
// lab. Only completed transfers and visiting terms change the origin.
export function footprint(s,{inProgress=false}={}) {
  const places=[];
  function add(where,kind,month,details={}) {
    if(!where) return;
    const [region,lon,lat]=where;
    const continent=details.cityId==='honolulu' || details.schoolId==='alohastate'?'oc':regions[region][0];
    places.push({region,continent,lon,lat,kind,month,...details});
  }
  const moves=(s.relocationHistory||[]).filter(m=>m?.status==='completed' && validMonth(s,m.resolvedMonth));
  if(s.program) {
    const first=moves[0]?.previousProgram;
    const id=first?.id || moves[0]?.fromSchoolId || s.story?.joined?.schoolId || s.program.visiting?.homeId || s.program.id;
    add(campus(id,first?.country || (id===s.program.id?s.program.country:null)),'school',0,{schoolId:id});
    for(const move of moves) add(campus(move.schoolId),move.visitor?'visit':'transfer',move.resolvedMonth,{schoolId:move.schoolId});
    if(id!==s.program.id && !moves.some(m=>m.schoolId===s.program.id)) {
      add(campus(s.program.id,s.program.country),s.program.visiting?'visit':'transfer',s.program.visiting?.since,{schoolId:s.program.id});
    }
  }
  const trips=conferenceVisits(s);
  // A city lights at touchdown. A receipt still only exists on return.
  if(inProgress && flyingNow(s)) trips.push({month:s.month,cityId:s.trip.cityId,venue:s.trip.venueName});
  // Old desktop receipts lacked a month. Use their log only when every
  // arrival is accounted for. Don't guess dates from the current term.
  const logs=[];
  (s.history||[]).forEach(({month,i18n},note)=>{
    if(i18n?.s?.startsWith?.('Flew to {city} for {venue}.') ||
       i18n?.s?.startsWith?.('Took the shuttle to {city} for {venue}.')) logs.push({note,month,venue:i18n.v?.venue});
  });
  const dated=logs.length===trips.length+(!inProgress && flyingNow(s)?1:0);
  trips.forEach(({month,cityId},tripIndex)=>{
    const log=dated?logs[tripIndex]:null;
    add([cities[cityId].country,...cityPoints[cityId]],'trip',month??log?.month,
      {cityId,tripIndex,note:log?.note});
  });
  const country=origin(s);
  const home=Object.hasOwn(homes,country)?homes[country]:null;
  for(const {month,note,occasion} of homeArrivals(s)) {
    if(home) add(home,'home',month,{note,occasion});
    // Keep an unspecified location off the globe when the player chose
    // "Elsewhere". It still earns a homecoming in the flight book.
    else if(s.player?.profile?.international) places.push({kind:'home',month,note,occasion,unplaced:true});
  }
  places.sort((a,b)=>(a.month??0)-(b.month??0) || (a.note??-1)-(b.note??-1));
  const distinct=key=>[...new Set(places.map(p=>p[key]).filter(Boolean))];
  const routes=[];
  let base;
  const seen=new Map();
  for(const place of places) {
    const {kind,month,cityId,tripIndex}=place;
    const key=cityId || place.schoolId || 'home';
    const visit=(seen.get(key)||0)+1;
    seen.set(key,visit);
    // The address of a local student's family is unknown. A country
    // centroid on the other coast would invent a domestic flight.
    const local=kind==='home' && !s.player?.profile?.international && base?.region===place.region;
    if(base && !local) {
      if(kind==='home' && !place.unplaced) {
        const gateway=homeGateway(s.seed,place.region);
        if(gateway) {place.lon=gateway.lon;place.lat=gateway.lat;}
      }
      const venue=kind==='trip'?(trips[tripIndex].venue || (dated?logs[tripIndex]?.venue:null)):null;
      const route={from:base,to:place,month,kind,visit,venue,tripIndex};
      routes.push({...route,...flightAirports(s.seed,route)});
    }
    if(campusKinds.has(kind)) base=place;
  }
  return {places,trips,routes,regions:distinct('region'),continents:distinct('continent'),cities:distinct('cityId')};
}

// Only a committed change can start an arrival. Looking at the app, loading
// a save, getting a visa or closing the trip receipt never plays it twice.
export function newFlights(before,s) {
  if(!before?.program || !s?.program) return null;
  const count=state=>conferenceVisits(state).length+Number(flyingNow(state));
  const start=count(before),landed=count(s)>start;
  const changed=before.program.id!==s.program.id;
  const checkHome=before.history?.length!==s.history?.length ||
    before.journey?.pages?.length!==s.journey?.pages?.length ||
    before.lifeCooldowns?.homeweekend!==s.lifeCooldowns?.homeweekend ||
    before.familyVisit?.outcome!==s.familyVisit?.outcome;
  if(!landed && !changed && !checkHome) return null;
  const prior=homeArrivals(before).length;
  if(!landed && !changed && homeArrivals(s).length<=prior) return null;
  const log=footprint(s,{inProgress:true});
  const fresh=log.routes.filter(r=>r.kind==='home'?r.visit>prior:
    r.kind==='trip'?landed && r.tripIndex>=start:changed && r.to.schoolId===s.program.id && r.month>=before.month);
  return fresh.length?{log,flights:fresh}:null;
}
