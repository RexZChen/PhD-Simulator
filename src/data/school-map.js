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
  mitt:'MIT Massachusetts Institute of Technology 麻省理工学院',
  stanfurd:'Stanford 斯坦福大学',
  caltek:'Caltech California Institute of Technology 加州理工学院',
  harvarsity:'Harvard 哈佛大学',
  princetron:'Princeton 普林斯顿大学',
  brrkeley:'UC Berkeley UCB 加州大学伯克利分校',
  melon:'Carnegie Mellon CMU 卡内基梅隆大学',
  udub:'UW Washington 华盛顿大学',
  yail:'Yale 耶鲁大学',
  columbiad:'Columbia 哥伦比亚大学',
  nyuniverse:'NYU New York University 纽约大学',
  cornhell:'Cornell 康奈尔大学',
  uclost:'UC Los Angeles UCLA 加州大学洛杉矶分校',
  ucsandiego:'UC San Diego UCSD 加州大学圣迭戈分校',
  utawesome:'UT Austin 德州大学奥斯汀分校 得克萨斯大学奥斯汀分校',
  ricearoni:'Rice 莱斯大学',
  michigoon:'UMich Michigan 密大 密歇根大学安娜堡分校',
  uscry:'USC Southern California 南加大 南加州大学',
  twerk:'Georgia Tech Gatech 佐治亚理工学院',
  uiucorn:'UIUC 伊利诺伊香槟 伊利诺伊大学厄巴纳香槟分校',
  wiscornsin:'UW Madison 威斯康辛 威斯康星大学麦迪逊分校',
  notreshame:'Notre Dame 圣母大学',
  umassive:'UMass Amherst 马萨诸塞大学阿默斯特分校 麻省大学阿默斯特分校',
  losalamosly:'Los Alamos 洛斯阿拉莫斯理工',
  purdont:'Purdue 普渡大学',
  cornbelt:'Iowa State ISU 爱荷华州立大学',
  solarstate:'Arizona State ASU 亚利桑那州立大学',
  schoolofvibes:'Colorado School of Mines 科罗拉多矿业学院',
  buffalonely:'SUNY Buffalo UB 水牛城大学 纽约州立大学布法罗分校',
  newyikes:'CUNY City University of New York 纽约市立大学',
  alohastate:'UH Manoa 夏威夷大学马诺亚分校 夏威夷大学马诺阿分校',
  state:'MSU Michigan State 密歇根州立大学',
  hilo:'UH Hilo 夏威夷大学希罗分校 夏威夷大学希洛分校',
  fairbanks:'UAF Fairbanks 阿拉斯加大学费尔班克斯分校',
  anchorage:'UAA Anchorage 阿拉斯加大学安克雷奇分校',
  pullman:'Washington State WSU 华盛顿州立大学',
  oregonstate:'Oregon State OSU 俄勒冈州立大学',
  eugene:'University of Oregon UO 俄勒冈大学',
  boise:'Boise State BSU 博伊西州立大学',
  bozeman:'Montana State MSU 蒙大拿州立大学',
  laramie:'Wyoming UW 怀俄明大学',
  reno:'Nevada Reno UNR 内华达大学雷诺分校',
  vegas:'Nevada Las Vegas UNLV 内华达大学拉斯维加斯分校',
  utah:'Utah 犹他大学',
  boulder:'CU Boulder 科罗拉多大学博尔德分校',
  tucson:'University of Arizona 亚利桑那大学',
  ucsf:'UC San Francisco UCSF 加州大学旧金山分校',
  sjsu:'San Jose State SJSU 圣何塞州立大学',
  davis:'UC Davis UCD 加州大学戴维斯分校 加州大学戴维斯分校',
  merced:'UC Merced UCM 加州大学默塞德分校',
  santacruz:'UC Santa Cruz UCSC 加州大学圣克鲁兹分校',
  santabarbara:'UC Santa Barbara UCSB 加州大学圣芭芭拉分校',
  irvine:'UC Irvine UCI 加州大学欧文分校 加州大学尔湾分校',
  riverside:'UC Riverside UCR 加州大学河滨分校',
  und:'North Dakota UND 北达科他大学',
  sdsu:'South Dakota State SDSU 南达科他州立大学',
  nebraska:'Nebraska Lincoln UNL 内布拉斯加大学林肯分校',
  kansas:'Kansas KU 堪萨斯大学',
  oklahoma:'Oklahoma OU 俄克拉荷马大学',
  washu:'WashU WUSTL 圣路易斯华盛顿大学',
  arkansas:'Arkansas 阿肯色大学',
  utd:'UT Dallas UTD 德州大学达拉斯分校 得克萨斯大学达拉斯分校',
  tamu:'Texas A&M TAMU 德州农工大学 得克萨斯农工大学',
  minnesota:'University of Minnesota UMN 明尼苏达大学双城分校',
  northwestern:'Northwestern 西北大学',
  uchicago:'UChicago Chicago 芝大 芝加哥大学',
  ohio:'Ohio State OSU 俄亥俄州立大学',
  lsu:'Louisiana State LSU 路易斯安那州立大学',
  mississippi:'Mississippi State MSU 密西西比州立大学',
  auburn:'Auburn 奥本大学',
  florida:'Florida UF 佛罗里达大学',
  ucf:'University of Central Florida UCF 中佛罗里达大学',
  miami:'Miami 迈阿密大学',
  uga:'University of Georgia UGA 佐治亚大学',
  vandy:'Vanderbilt 范德堡大学',
  kentucky:'Kentucky UK 肯塔基大学',
  clemson:'Clemson 克莱姆森大学',
  unc:'UNC Chapel Hill 北卡教堂山 北卡罗来纳大学教堂山分校',
  duke:'Duke 杜克大学',
  ncsu:'NC State NCSU 北卡州立 北卡罗来纳州立大学',
  uva:'Virginia UVA 弗吉尼亚大学',
  vt:'Virginia Tech VT 弗吉尼亚理工大学',
  wvu:'West Virginia WVU 西弗吉尼亚大学',
  maryland:'University of Maryland UMD 马里兰大学帕克分校',
  georgetown:'Georgetown 乔治城大学',
  hopkins:'Johns Hopkins JHU 霍普金斯 约翰斯霍普金斯大学',
  delaware:'Delaware 特拉华大学',
  pennstate:'Penn State PSU 宾州州立 宾夕法尼亚州立大学',
  penn:'UPenn 宾大 宾夕法尼亚大学',
  rutgers:'Rutgers 罗格斯大学',
  rochester:'Rochester Institute RIT 罗彻斯特理工 罗切斯特理工学院',
  stony:'SUNY Stony Brook SBU 石溪 纽约州立大学石溪分校',
  brown:'Brown 布朗大学',
  bu:'Boston University BU 波士顿大学',
  northeastern:'Northeastern NEU 东北大学',
  tufts:'Tufts 塔夫茨大学',
  brandeis:'Brandeis 布兰戴斯 布兰迪斯大学',
  dartmouth:'Dartmouth 达特茅斯学院',
  maine:'Maine 缅因大学',
  vermont:'Vermont UVM 佛蒙特大学',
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
  return terms.some(v=>v && clean(v).includes(query)) ||
    aliases[id]?.split(' ').some(v=>clean(v.replace('大学','')).includes(query));
}
