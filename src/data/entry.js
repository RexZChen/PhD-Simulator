// A snapshot for short, unpaid conference visits by air. See docs/travel.md.
// Costs, timing and success chances are gameplay values, not consular quotes.
// A visa to study in the US is never a worldwide visa or proof of citizenship.
import { origin,origins } from './tradition.js';

export const schengen=new Set(['France','Austria','Spain','Czechia','Hungary','Germany','Netherlands',
  'Denmark','Sweden','Portugal','Switzerland']);
const home={us:'USA',cn:'China',in:'India',kr:'South Korea',br:'Brazil',mx:'Mexico',ca:'Canada',
  de:'Germany',jp:'Japan',ng:'Nigeria',uk:'United Kingdom'};
export function passportOf(s) {
  if(!s.player.profile.international) return 'us';
  const code=origin(s);
  return origins.includes(code) && code!=='us'?code:'other';
}
export const campusCountry=s=>s.program?.country==='CA'?'Canada':'USA';
// The existing renewal story starts at month 30. A valid student status,
// an I-20 or an expired stamp alone cannot be used for a third-country waiver.
export function currentUSVisa(s) {
  return campusCountry(s)==='USA' && s.player.profile.international &&
    !['us','ca','other'].includes(passportOf(s)) && !s.flags?.stampHeld &&
    (s.month<30 || !!s.flags?.stampRenewed);
}
const filing={
  schengen:[105,.10,6], canada:[185,.12,8], uk:[140,.11,6], easy:[60,.05,3], hard:[195,.18,10],
  evisa:[45,.04,2], brazil:[81,.04,2], taiwan:[40,.06,3], hongkong:[30,.06,3],
  conference:[65,.06,3], visitor:[100,.09,4], aueta:[14,.02,1], evisitor:[0,.02,1],
};
export const fees=Object.fromEntries(Object.entries(filing).map(([k,[value]])=>[k,value]));
// Repeated permits reuse the same saved approval. A free pre-arrival
// registration still has its own instructions, without a refusal lottery.
export const permits={
  caETA:['eTA',5,60], esta:['ESTA',40,24], ukETA:['ETA',23,24], kETA:['K-ETA',8,36], par:['PAR',0,6], tac:['TAC',0,3],
};
const waived=new Set(['us','kr','br','mx','ca','de','jp','uk']);

export function entryRule(s,city) {
  const passport=passportOf(s),country=city.country;
  const base={passport,country};
  const pass=(reason='free')=>({...base,reason});
  const apply=(kind,reason='visa')=>{
    const [,risk,weeks]=filing[kind];
    return {...base,reason,need:{kind,risk,weeks}};
  };
  // Rebuild the recorded *prefix* of a pre-passport yearbook only.
  // An old, unpaid screen opened by a player always uses today's rules.
  if(s.journey?.historicTravel) {
    if(country==='USA' || country===campusCountry(s)) return pass('domestic');
    if(!s.player.profile.international) return country==='Ethiopia'?apply('evisa'):pass();
    if(schengen.has(country)) return apply('schengen');
    if(country==='Canada') return apply('canada');
    if(['United Kingdom','Ireland'].includes(country)) return apply('uk');
    return apply(['Japan','South Korea','Singapore','Thailand','Mexico','Hong Kong','Taiwan'].includes(country)?'easy':'hard');
  }
  const valid=code=>{
    const expiry=s.travelPermits?.[code];
    return Number.isInteger(expiry) && expiry>s.month && expiry<=s.month+permits[code][2];
  };
  const permit=(code,reason='online')=>{
    const [label,cost]=permits[code];
    const reuse=valid(code);
    return {...base,reason,code,label,cost:reuse?0:cost,reuse};
  };
  const usVisa=currentUSVisa(s);
  if(country===campusCountry(s)) return pass('domestic');
  if(country===home[passport]) return pass('home');
  if(passport==='other') return pass('check');
  if(country==='USA') {
    if(passport==='ca') return pass();
    if(s.program?.visiting) return pass('return');
    return ['de','jp','uk','kr'].includes(passport)?permit('esta'):apply('visitor');
  }
  if(schengen.has(country)) return waived.has(passport)?pass(passport==='de'?'eu':'free'):apply('schengen');
  switch(country) {
    case 'Canada':
      if(passport==='us') return pass();
      if(['kr','de','jp','uk'].includes(passport)) return permit('caETA');
      if(['mx','br'].includes(passport) && (usVisa || valid('caETA'))) return permit('caETA','usVisa');
      return apply('canada');
    case 'United Kingdom':return waived.has(passport)?permit('ukETA'):apply('uk');
    case 'Ireland':return waived.has(passport)?pass(passport==='de'?'eu':'free'):apply('easy');
    case 'Japan':return waived.has(passport)?pass():apply('easy');
    case 'South Korea':
      if(!waived.has(passport)) return apply('easy');
      return ['br','mx'].includes(passport)?permit('kETA'):pass();
    case 'Singapore':return ['in','ng'].includes(passport)?apply('evisa'):pass();
    case 'Hong Kong':
      if(passport==='in') return permit('par');
      if(passport==='cn') return apply('hongkong','permit');
      return passport==='ng'?apply('hard'):pass();
    case 'Taiwan':
      if(passport==='cn') return apply('taiwan','permit');
      if(passport==='in' && (usVisa || valid('tac'))) return permit('tac','usVisa');
      return ['us','ca','jp','kr','de','uk'].includes(passport)?pass():apply('easy');
    case 'Mexico':
      if(['ca','us','de','jp','kr','uk'].includes(passport)) return pass();
      return usVisa?pass('usVisa'):apply(passport==='br'?'evisa':'easy');
    case 'Brazil':
      if(['us','ca'].includes(passport)) return apply('brazil');
      if(passport==='cn') return pass('check');
      return ['in','ng'].includes(passport)?apply('hard'):pass();
    case 'South Africa':return waived.has(passport) && passport!=='mx'?pass():apply('easy');
    case 'Australia':
      if(['uk','de'].includes(passport)) return apply('evisitor');
      if(['us','ca','jp','kr'].includes(passport)) return apply('aueta');
      return apply('visitor');
    // Tourism-only entry and transit concessions don't automatically
    // cover presenting a paper. Check the invitation when terms vary.
    case 'Thailand':return ['uk','ng'].includes(passport)?apply('conference'):pass('conferenceCheck');
    case 'Ethiopia':return apply('conference');
    default:return pass('check');
  }
}
export const canExpedite=need=>['schengen','easy','hard','uk','canada','visitor'].includes(need?.kind);
export const visaNeed=(s,city)=>entryRule(s,city).need||null;
export const visaFee=need=>fees[need?.kind]??0;
