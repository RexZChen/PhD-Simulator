import { cities } from './conference.js';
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

function campus(id,code) {
  if(id==='northquay' || code==='CA') return homes.ca;
  if(id && (!code || code==='US')) return homes.us;
}

export function footprint(s) {
  const places=[];
  function add(where,kind,month,cityId) {
    if(!where) return;
    const [region,lon,lat]=where;
    const continent=cityId==='honolulu'?'oc':regions[region][0];
    places.push({region,continent,lon,lat,kind,month,cityId});
  }
  // An offer or signed transfer isn't a visit. Count the first campus
  // and only completed moves, including a visiting term after returning.
  const moves=(s.relocationHistory||[]).filter(m=>m?.status==='completed' && validMonth(s,m.resolvedMonth));
  if(s.program) {
    const first=moves[0]?.previousProgram;
    const id=first?.id || moves[0]?.fromSchoolId || s.story?.joined?.schoolId || s.program.visiting?.homeId || s.program.id;
    add(campus(id,first?.country || (id===s.program.id?s.program.country:null)),'school',0);
    for(const move of moves) add(campus(move.schoolId),move.visitor?'visit':'transfer',move.resolvedMonth);
    if(id!==s.program.id && !moves.some(m=>m.schoolId===s.program.id)) {
      add(campus(s.program.id,s.program.country),s.program.visiting?'visit':'transfer',s.program.visiting?.since);
    }
  }
  const trips=conferenceVisits(s);
  for(const {month,cityId} of trips) {
    add([cities[cityId].country,...cityPoints[cityId]],'trip',month,cityId);
  }
  // The draw describes background. It only supplies a destination when
  // we know the student went home in person. "Elsewhere" stays unknown.
  const home=homes[origin(s)];
  const homeMonths=new Set();
  for(const p of s.journey?.pages||[]) {
    if(p.kind!=='holiday' || !['visit','short'].includes(p.choice)) continue;
    // In a local branch the student joins a table near campus. The
    // dinner costs at most $36 and there is no trip back to their family.
    if(!s.player?.profile?.international && p.paid!=null && p.paid<=36) continue;
    homeMonths.add(p.month);
  }
  // The classic desktop keeps the event/answer IDs in its journal, and
  // the last completed weekend action in its cooldown ledger.
  for(const h of s.history||[]) {
    const {ev,ch}=h.i18n||{};
    if((ch==='home' && ['thanksgiving','winter_break'].includes(ev)) ||
       (ev==='family' && ch==='travel')) homeMonths.add(h.month);
  }
  const weekend=s.lifeCooldowns?.homeweekend;
  if(Number.isInteger(weekend)) homeMonths.add(monthFor(weekend-lifeActionById.homeweekend.cooldown));
  if(s.familyVisit?.outcome==='celebrated') homeMonths.add(s.month);
  for(const month of homeMonths) if(validMonth(s,month)) add(home,'home',month);
  places.sort((a,b)=>(a.month??0)-(b.month??0));
  const distinct=key=>[...new Set(places.map(p=>p[key]).filter(Boolean))];
  return {places,trips,regions:distinct('region'),continents:distinct('continent'),cities:distinct('cityId')};
}
