import {campusTowns} from './campus-towns.js';
import {states,pins} from './us-map.js';

// These are browsing areas. A metro can cross state lines, but every
// school belongs to one area and retains its own city, campus and airport.
export const areas={
  california:['California','加州','CA','#3f867c'],
  northwest:['Northwest','西北','WA OR ID MT WY','#567c90'],
  mountain:['Southwest','西南','NV UT AZ CO NM','#a46456'],
  plains:['Great Plains','大平原','ND SD NE IA KS MO OK AR','#687b60'],
  texas:['Texas & Gulf','得州及墨西哥湾','TX LA MS AL FL','#986358'],
  lakes:['Great Lakes','五大湖','MN WI MI IL IN OH','#466f94'],
  south:['Southeast','东南','GA NC SC TN KY VA WV','#5b846f'],
  atlantic:['Mid-Atlantic','中大西洋','DC MD DE PA NJ NY','#725f93'],
  northeast:['New England','新英格兰','ME NH VT MA RI CT','#a16974'],
  alaska:['Alaska','阿拉斯加','AK','#5e718f'],
  hawaii:['Hawaiʻi','夏威夷','HI','#438b84'],
};
export const metroNames={
  boston:['Greater Boston','大波士顿'],sfbay:['Bay Area','湾区'],socal:['Greater LA','大洛杉矶'],
  dmv:['DC & Baltimore','华盛顿及巴尔的摩'],nyc:['New York City','纽约市'],
  triangle:['Research Triangle','研究三角区'],chicago:['Chicago','芝加哥'],
};
export const areaOf=Object.fromEntries(Object.entries(areas).flatMap(([k,r])=>r[2].split(' ').map(state=>[state,k])));
export const regionFor=id=>areaOf[campusTowns[id]?.state];
export const idsIn=(area,metro)=>Object.keys(pins).filter(id=>(!area || regionFor(id)===area) &&
  (!metro || campusTowns[id].metro===metro));
const stateNames=Object.fromEntries(states.map(([code,name])=>[code,name]));
// Common campus abbreviations are search hints. The game still uses the
// fictional name, fictional stipend and its own advisors in every letter.
const aliases={
  mitt:'MIT 麻省理工',stanfurd:'Stanford 斯坦福',harvarsity:'Harvard 哈佛',princetron:'Princeton 普林斯顿',
  caltek:'Caltech 加州理工',brrkeley:'UC Berkeley UCB 加州大学伯克利',melon:'Carnegie Mellon CMU 卡内基梅隆',
  udub:'UW 华盛顿大学',yail:'Yale 耶鲁',columbiad:'Columbia 哥伦比亚',nyuniverse:'NYU 纽约大学',
  uclost:'UCLA 加州大学洛杉矶',cornhell:'Cornell 康奈尔',utawesome:'UT Austin 奥斯汀',
  ucsandiego:'UC San Diego UCSD 加州大学圣迭戈',uscry:'USC 南加大',ucsf:'UC San Francisco 加州大学旧金山',
  davis:'UC Davis UCD 加州大学戴维斯',riverside:'UC Riverside UCR 加州大学河滨',
  santabarbara:'UC Santa Barbara UCSB 加州大学圣芭芭拉',irvine:'UC Irvine UCI 加州大学尔湾',
  santacruz:'UC Santa Cruz UCSC 加州大学圣克鲁兹',merced:'UC Merced UCM 加州大学默塞德',
  michigoon:'UMich 密歇根',twerk:'Georgia Tech Gatech 佐治亚理工',uiucorn:'UIUC 伊利诺伊香槟',
  wiscornsin:'UW Madison',notreshame:'Notre Dame',umassive:'UMass Amherst',purdont:'Purdue 普渡',
  state:'MSU Michigan State',alohastate:'UH Manoa 夏威夷大学',hilo:'UH Hilo',fairbanks:'UAF',anchorage:'UAA',
  utd:'UT Dallas',tamu:'Texas A&M 德州农工',maryland:'UMD',hopkins:'Johns Hopkins JHU 霍普金斯',
  bu:'Boston University 波士顿大学',northeastern:'NEU 东北大学',uchicago:'UChicago 芝大',
  solarstate:'ASU',pullman:'WSU',buffalonely:'SUNY Buffalo',stony:'SUNY Stony Brook SBU 石溪',
  penn:'UPenn 宾大',pennstate:'PSU 宾州州立',vandy:'Vanderbilt',florida:'UF',
};
const clean=value=>value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/gu,'');
export function matchesSchool(school,zh,text) {
  const {id,name}=school,town=campusTowns[id],{city,state,metro}=town;
  const query=clean(text);
  if(!query) return true;
  if(query==='uc' || query==='加州大学') return state==='CA' && !!aliases[id]?.startsWith('UC');
  if(query==='nyc') return metro==='nyc';
  if(query==='la') return metro==='socal';
  if(query==='sf') return metro==='sfbay';
  if(query.length===2 && states.some(([code])=>code.toLowerCase()===query))
    return state.toLowerCase()===query;
  const terms=[name,id,zh,city,town.zh,stateNames[state],aliases[id],...areas[regionFor(id)].slice(0,2),
    ...(metroNames[metro]||[]),town.airports];
  return terms.some(v=>v && clean(v).includes(query));
}
