import { pick } from '../engine/probability.js';

// Passenger airports serving the fictional campuses and meeting cities.
// These are IATA airport identifiers, never metropolitan codes (NYC, TYO)
// or ICAO identifiers. A ticket shows the endpoints, not a nonstop promise.
// Checked against https://ourairports.com/data/ (public domain).
const NYC='JFK LGA EWR', bay='SFO OAK SJC', la='LAX BUR LGB ONT SNA';
const seattle='SEA PAE', vancouver='YVR YXX', sanDiego='SAN CLD';
const tokyo='HND NRT', seoul='ICN GMP', osaka='KIX ITM UKB';
const mexico='MEX NLU TLC', rio='GIG SDU', toronto='YYZ YTZ';
const london='LHR LGW LCY STN LTN SEN', montreal='YUL YHU';

export const campusAirports={
  mitt:'BOS', stanfurd:bay, caltek:la, harvarsity:'BOS', princetron:'EWR PHL',
  brrkeley:bay, melon:'PIT', udub:seattle, yail:'HVN BDL', columbiad:NYC,
  nyuniverse:NYC, cornhell:'ITH SYR', uclost:la, ucsandiego:sanDiego,
  utawesome:'AUS', ricearoni:'IAH HOU', michigoon:'DTW', uscry:la, twerk:'ATL',
  uiucorn:'CMI', wiscornsin:'MSN', notreshame:'SBN', umassive:'BDL',
  losalamosly:'ABQ SAF', purdont:'LAF IND', cornbelt:'DSM', solarstate:'PHX AZA',
  schoolofvibes:'DEN', buffalonely:'BUF', newyikes:NYC, alohastate:'HNL',
  state:'LAN', northquay:vancouver,
};

export const conferenceAirports={
  vancouver, neworleans:'MSY', sandiego:sanDiego, paris:'CDG ORY BVA',
  vienna:'VIE', singapore:'SIN XSP', seoul, rio, seattle,
  nashville:'BNA', denver:'DEN', miami:'MIA FLL', bangkok:'BKK DMK',
  yokohama:tokyo, barcelona:'BCN', atlanta:'ATL', austin:'AUS', boston:'BOS',
  prague:'PRG', philadelphia:'PHL', montreal, honolulu:'HNL', budapest:'BUD',
  baltimore:'BWI', santaclara:bay, pittsburgh:'PIT', munich:'MUC',
  tokyo, kyoto:osaka, london, amsterdam:'AMS', copenhagen:'CPH',
  stockholm:'ARN BMA NYO VST', lisbon:'LIS', zurich:'ZRH', dublin:'DUB',
  hongkong:'HKG', sydney:'SYD', melbourne:'MEL AVV', mexicocity:mexico, capetown:'CPT',
  taipei:'TPE TSA', addis:'ADD', hamburg:'HAM', glasgow:'GLA PIK', toronto,
};

// A background has a country, not a street address. Pick one gateway
// area for the whole run, then draw from its airports on each visit.
// Each entry holds the airport pool and the approximate center of that
// metro's airports. Two visits via HND and NRT should share one home pin.
const gateways={
  USA:[[NYC,-73.9,40.7],[la,-118.1,33.9],[bay,-122.2,37.6],['BOS',-71,42.4],['ORD MDW',-87.8,41.9],[seattle,-122.3,47.7]],
  Canada:[[toronto,-79.5,43.7],[montreal,-73.6,45.5],[vancouver,-122.8,49.1]],
  Mexico:[[mexico,-99.2,19.5]], Brazil:[[rio,-43.2,-22.9],['GRU CGH',-46.6,-23.5]],
  'United Kingdom':[[london,0,51.6],['GLA PIK',-4.5,55.7]],
  Germany:[['FRA',8.6,50],['MUC',11.8,48.4],['BER',13.5,52.4],['HAM',10,53.6]],
  India:[['DEL',77.1,28.6],['BOM',72.9,19.1],['HYD',78.4,17.2],['BLR',77.7,13.2]],
  Nigeria:[['LOS',3.3,6.6],['ABV',7.3,9]],
  China:[['PEK PKX',116.5,39.8],['PVG SHA',121.6,31.2],['CAN',113.3,23.4],['SZX',113.8,22.6],['CTU TFU',104.2,30.4]],
  Japan:[[tokyo,140.1,35.7],[osaka,135.3,34.6]], 'South Korea':[[seoul,126.6,37.5]],
};

export function homeGateway(seed,region) {
  if(!Object.hasOwn(gateways,region)) return;
  const [codes,lon,lat]=pick({rng:seed^0x486F6D65},gateways[region]);
  return {codes,lon,lat};
}

function airports(place,seed) {
  const {kind,schoolId,cityId,region}=place;
  if(kind==='home') return place.unplaced?null:homeGateway(seed,region)?.codes;
  if(cityId) return Object.hasOwn(conferenceAirports,cityId)?conferenceAirports[cityId]:null;
  return Object.hasOwn(campusAirports,schoolId)?campusAirports[schoolId]:null;
}

// If the campus and the venue share a metro, use the same local fare
// rule in the simulation, the replay and the expense report.
function commonAirport(a,b) {
  return !!a && !!b && a.split(' ').some(code=>b.split(' ').includes(code));
}
export function localConference(schoolId,cityId) {
  return Object.hasOwn(campusAirports,schoolId) && Object.hasOwn(conferenceAirports,cityId) &&
    commonAirport(campusAirports[schoolId],conferenceAirports[cityId]);
}

// A private draw per leg gives a round of conferences different tickets.
// Do not use s.rng, calendar month (missing on some old receipts), display
// language, current school, or the index in a filtered replay.
export function flightAirports(seed,{from,to,kind,tripIndex,visit}) {
  const source=airports(from,seed),dest=airports(to,seed);
  if(commonAirport(source,dest)) return {departure:null,arrival:null,shuttle:true};
  const salt=kind==='trip'?0x74726970:kind==='home'?0x686f6d65:0x6d6f7665;
  const bag={rng:(seed^salt^Math.imul((tripIndex??visit)+1,0x9e3779b1))>>>0};
  return {
    departure:source?pick(bag,source.split(' ')):null,
    arrival:dest?pick(bag,dest.split(' ')):null,
    shuttle:false,
  };
}
