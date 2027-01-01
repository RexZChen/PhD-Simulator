import { daysIn } from './calendar.js';
import { today,weekFor } from './agenda.js';
import { townOf } from './campus-towns.js';
import { townWeather } from './campus-weather.js';
import { basketAt,canDrive,neighborhoodStore,serves,storeById,storeIds } from './grocers.js';
import { totalMonths } from './horizon.js';
import { busLoad } from './transport.js';

// A campus delivery is a side errand. Its clock and receipt are independent
// of research rolls and of the monthly bookshop purchase.
export const couriers={
  bites:['UBites','UBites · 优饱'],
  dawdle:['DoorDawdle','DoorDawdle · 多等下'],
  zoom:['AmaZoom Fresh','AmaZoom · 阿码急送'],
  bro:['UBro','UBro · 优博'],
};
export const transit={
  car:['Drive','开车'],rail:['Train','坐地铁'],bus:['Bus','坐公交'],
  shuttle:['Shuttle','坐校车'],walk:['Walk','步行'],
};
export const destinations={
  lab:['To the lab','赶去实验室'],clinic:['To the student clinic','去校医院看病'],
  market:['Stock the fridge','往返超市买菜'],
};
const specials={
  island:[['Garlic shrimp plate','蒜香虾饭'],['Loco moco','肉饼蛋盖饭']],
  aurora:[['Salmon chowder','三文鱼浓汤'],['Halibut & chips','炸鱼薯条']],
  sound:[['Chicken teriyaki','照烧鸡饭'],['Salmon rice bowl','三文鱼饭']],
  prairie:[['Smoked brisket roll','熏牛胸肉卷'],['Hot beef sandwich','热牛肉三明治']],
  rockies:[['Green chile burrito','青椒炖肉卷'],['Bison burger','野牛肉汉堡']],
  desert:[['Sonoran hot dog','培根热狗'],['Green chile enchiladas','青辣椒焗玉米卷']],
  bay:[['Mission burrito','巨无霸墨西哥卷'],['Bánh mì','越南法棍']],
  valley:[['Tri-tip sandwich','烤牛肉三明治'],['Asada fries','烤肉薯条']],
  surf:[['Baja fish tacos','炸鱼塔可'],['Korean BBQ bowl','韩式烤肉饭']],
  river:[['Hot chicken sandwich','辣炸鸡堡'],['Loaded fries','芝士肉酱薯条']],
  hills:[['Pulled pork roll','手撕猪肉堡'],['Buffalo wings','辣鸡翅']],
  texas:[['Brisket tacos','牛胸肉塔可'],['Breakfast burrito','早餐卷饼']],
  gulf:[['Shrimp po’boy','炸虾法棍'],['Cuban sandwich','古巴三明治']],
  lakes:[['Italian beef sandwich','牛肉蘸汁三明治'],['Brat & fries','烤肠薯条']],
  delta:[['Fried chicken & biscuits','炸鸡配美式松饼'],['BBQ plate','烤肉拼盘']],
  pines:[['Carolina pulled pork','卡罗来纳烤猪肉'],['Chicken biscuits','炸鸡松饼']],
  capital:[['Half-smoke & chili','辣肉酱烟熏肠'],['Chicken with mumbo sauce','酸甜酱炸鸡']],
  brick:[['Cheesesteak','芝士牛肉长堡'],['Tomato pie','番茄披萨']],
  subway:[['Bodega egg sandwich','街角店鸡蛋三明治'],['Chicken over rice','路边摊鸡肉饭']],
  maple:[['Maple bacon bagel','枫糖培根贝果'],['Turkey melt','火鸡芝士热三明治']],
  boston:[['Clam chowder','蛤蜊浓汤'],['Steak tip sub','牛排长堡']],
};
const classics=[['Dumplings','煎饺'],['Veggie ramen','蔬菜拉面'],['Falafel wrap','炸豆丸卷饼'],['Tikka masala','奶油鸡肉咖喱']];
const trains=new Set(['Boston','Cambridge','Somerville','Medford','Seattle','Berkeley','San Francisco','Chicago',
  'Evanston','Washington, DC','Philadelphia','New York','Atlanta','College Park']);
const localBus=new Set(['Madison','Minneapolis','Pittsburgh','Champaign','Ithaca','Ann Arbor','Boulder',
  'Honolulu','Portland','Eugene','Baltimore','Chapel Hill','Davis','New Haven','Providence','Los Angeles','Austin']);
const roll=(seed,key)=>{
  let h=seed>>>0;
  for(let i=0;i<key.length;i++) h=Math.imul(h^key.charCodeAt(i),16777619);
  h=Math.imul(h^h>>>16,0x7feb352d);
  h=Math.imul(h^h>>>15,0x846ca68b);
  return (h^h>>>16)>>>0;
};
export function mealAt(s,o) {
  const local=specials[townOf({program:{id:o.school}})?.zone];
  const options=local?[local[0],local[1],...classics]:classics;
  const n=roll(s.seed,o.school+'/'+o.month+'/'+o.day);
  return {food:options[(n%10)<6?n%2:2+n%4],price:10+(n>>>8)%7};
}
export function cartOf(s,o) {
  if(o.place==='meal') return mealAt(s,o);
  if(o.store) return basketAt(o.store,o.month);
  return {price:o.place==='clinic'?15:0,food:destinations[o.place]};
}

export const hasErrands=s=>!!s.journey?.errands?.length;
export const isRide=o=>o.via==='bro';
export const errandTab=o=>isRide(o)?'ride':o.place;
export const errandKey=o=>[o.via,o.place,o.store].join('.');
// Reports read the same receipts as the app. A clinic copay and the
// groceries themselves are separate from what the trip cost.
export function errandStats(s,month) {
  const sums={count:0,paid:0,extra:0,tips:0,slower:0};
  for(const o of s.journey?.errands||[]) if(month==null || o.month===month) {
    sums.count++;
    sums.paid+=o.total;
    sums.extra+=o.total-o.base;
    sums.tips+=o.tip;
    if(o.minutes>o.direct) sums.slower++;
  }
  return sums;
}

export const deliveryLimit=(s,o)=>(s.journey?.errands||[]).some(a=>weekFor(a.month,a.day)===weekFor(o.month,o.day) && isRide(a)===isRide(o));
export function nearby(s,when) {
  const {day,minute}=when??{day:today(s),minute:s.journey?.live?.minute??720};
  const school=s.program?.id,month=s.month,drive=canDrive(s);
  if(!townOf(s)) return [];
  const base={school,month,day,minute,drive};
  const order=(via,place,store='')=>({...base,via,place,store});
  const local=storeIds(s);
  return [
    order('bites','meal'),order('dawdle','meal'),
    ...local.map(id=>order('zoom','grocery',id)),
    ...(drive?[]:[order('bro','lab'),order('bro','clinic'),
      ...(local.length?[order('bro','market',neighborhoodStore(s)?.id||local[0])]:[])]),
  ];
}

// The comparison includes waiting and checkout. Rides to the clinic and
// lab are one-way. A grocery run covers both legs, even for a rideshare.
function commute(s,o) {
  const {town:{city},snow,rain,minute,weekday}=townWeather({...s,program:{id:o.school}},o);
  const ride=isRide(o),legs=ride && !o.store?1:2;
  const club=storeById(o.store)?.club;
  const stop=o.store?(club?21:13):ride?0:6;
  const rush=weekday>0 && weekday<6 && (minute<565 || minute>=960 && minute<1120);
  const offHours=weekday===0 || weekday===6 || minute>1199;
  const rail=trains.has(city),bus=localBus.has(city);
  const mode=o.drive?'car':rail?'rail':bus?'bus':offHours && !club?'walk':'shuttle';
  const weather=snow?6:rain?3:0;
  const distance=roll(s.seed,o.school+o.place+o.store)%6+(club?10:o.store?4:0);
  const road=distance+6+weather+(rush?5:0);
  const leg={car:road+(rail?5:2),rail:distance+10+(offHours?4:0),
    bus:distance+13+(offHours?6:0)+weather,walk:17+distance*2+weather,
    shuttle:distance+16+4*busLoad(o.school)+(offHours?11:0)+weather}[mode];
  const direct=leg*legs+stop;
  return {direct,mode,road,legs,stop,rush,weather};
}

export function previewErrand(s,o) {
  const {mode,direct,road,legs,stop,rush,weather}=commute(s,o);
  const base=cartOf(s,o).price;
  const ride=isRide(o),fast=o.via==='bites';
  const peak=roll(s.seed,'demand/'+o.school+'/'+o.month+'/'+o.day)%10<2;
  const service=ride?Math.round((6+road*.72)*legs):
    (fast?9:!o.store?6:8+(base>=34?3:0))+(rush?2:0)+(peak?6:0)+weather;
  const extra=ride?0:Math.round(base*(fast?.19:.14));
  const tip=ride?0:o.store?6:fast?4:3;
  const eta=ride?road*legs+stop+5:road+stop+(fast?8:o.store?18:16)+(rush?4:0)+weather;
  const price=base+service+extra+tip;
  return {...o,mode,direct,base,service,extra,tip,eta,total:price,max:price+(ride?16:0)};
}

// Shuffle each kind of story independently. Deliveries and rides have
// their own good days, but share the same missing-order anecdotes.
// The line never changes an outcome, price, elapsed time or research roll.
const storyKey=(o,result)=>result==='lost'?result:(isRide(o)?'ride':o.place)+'-'+result;
function remember(deck,o) {
  const key=storyKey(o,o.result),last=deck.get(key)??[];
  if(last.length===4) last.length=0;
  last.push(o.variant);
  deck.set(key,last);
  return deck;
}
function storyIndex(deck,o,result,roll) {
  const last=deck.get(storyKey(o,result))??[];
  const unused=[0,1,2,3].filter(id=>last.length===4?id!==last.at(-1):!last.includes(id));
  return unused[roll%unused.length];
}
export function settleErrand(s,o,deck=(s.journey?.errands||[]).reduce(remember,new Map())) {
  const quote=previewErrand(s,o);
  const {eta,direct}=quote;
  const dice=roll(s.seed,[o.school,o.month,o.day,errandKey(o)].join('/'));
  const r=dice%100,side=(dice>>>8)%100;
  let result,minutes=eta+(dice>>>11)%13-4;
  if(isRide(o)) {
    const detour=r<21;
    const surprise=side<29;
    result=detour?'detour':r<56?'chatty':surprise?'tip':'ok';
    // The quote shows a hard ceiling, but the driver and the tip screen
    // are surprises. A detour can also trigger a generous default tip.
    if(detour) {
      minutes+=12+(dice>>>8)%21;
      quote.extra=4+(dice>>>19)%4;
    }
    quote.tip=surprise?6+(dice>>>24)%4:2+(dice>>>24)%3;
    quote.total+=quote.tip+quote.extra;
  } else {
    result=r<7?'lost':r<16?'wrong':r<24?'damage':r<33?'swap':r<55?'slow':'ok';
    if(result==='slow') minutes+=19+side%34;
    if(result==='lost') minutes+=25+side%15;
    if(result==='wrong' || result==='damage') minutes+=9+side%9;
  }
  // A delay of 1–3 minutes rounds to -0. Keep live and saved receipts identical.
  const time=Math.max(-6,Math.min(6,Math.round((direct-minutes)/7))) || 0;
  const focus=result==='lost'?Math.min(-3,time):result==='detour'?Math.min(-1,time):time;
  return {...quote,result,variant:storyIndex(deck,o,result,dice>>>17),minutes,focus};
}

export function errandGain(o) {
  const late=o.minutes>o.direct;
  if(isRide(o)) {
    const gain=o.place==='market'?{health:4,energy:1}:o.place==='clinic'?{health:7}:{energy:5};
    return {...gain,stress:(o.result==='chatty'?1:o.result==='detour'?4:-2)+(o.tip>=6?2:0),
      ...(o.result==='chatty'?{communication:2}:{})};
  }
  if(o.result==='lost') return {energy:-3,stress:5};
  if(o.result==='damage') return {stress:3};
  if(o.result==='wrong') return {stress:2};
  const mix=o.result==='swap';
  return {energy:mix?3:o.store?4:7,stress:(mix?1:-3)+(late?3:0),
    ...(o.store?{health:mix?1:storeById(o.store).meals>=5?5:3}:{})};
}

// Effects on concentration belong to the next work block only. Do not
// jump the calendar over a booked meeting, lecture or application.
export function consumeErrands(s) {
  let total=0;
  for(const order of s.journey?.errands||[]) if(!order.used) {
    total+=order.focus;
    order.used=true;
  }
  return 1+Math.min(12,Math.max(-12,total))/100;
}

const within=(n,max)=>Number.isSafeInteger(n) && n>=0 && n<=max;
export function validErrands(s) {
  const j=s?.journey,items=j?.errands;
  if(items===undefined) return true;
  if(!Array.isArray(items) || items.length>8*totalMonths(s) || !Array.isArray(s.history)) return false;
  const seen=new Set(),deck=new Map();
  for(let index=0;index<items.length;index++) {
    const o=items[index],prev=items[index-1];
    if(!o || !within(o.page,j.pages?.length) || !within(o.note,s.history.length-1) ||
      !within(o.month,s.month) || typeof o.drive!=='boolean' || typeof o.used!=='boolean' ||
      typeof o.school!=='string' || !townOf({program:{id:o.school}})?.zone ||
      !within(o.day-1,daysIn(o.month,s)-1) || !Number.isInteger(o.day) ||
      !within(o.minute-480,840) || !Number.isInteger(o.minute) ||
      typeof o.via!=='string' || typeof o.store!=='string' || typeof o.place!=='string' ||
      !Object.hasOwn(couriers,o.via) || (o.page===j.pages.length && o.used)) return false;
    const campus={program:{id:o.school}};
    if(isRide(o)?(o.drive || !Object.hasOwn(destinations,o.place) ||
       (o.place==='market'?!serves(campus,o.store):o.store!=='')):
       o.via==='zoom'?o.place!=='grocery' || !serves(campus,o.store):o.place!=='meal' || o.store!=='') return false;
    const key=weekFor(o.month,o.day)*2+Number(isRide(o));
    if(seen.has(key) || prev && (prev.page>o.page || prev.note>=o.note || prev.month>o.month ||
       prev.month===o.month && prev.day>o.day || !prev.used && o.used)) return false;
    seen.add(key);
    const entry=s.history[o.note],pair=entry?.i18n?.pair;
    if(o.note<(j.pages[o.page-1]?.end??0) || o.note>=(j.pages[o.page]?.start??s.history.length) ||
       entry?.phase!=='playing' || entry.month!==o.month || !Array.isArray(pair) || pair.length!==2 ||
       !pair.includes(entry.text) || !pair.every((line,i)=>typeof line==='string' && line.length<=420 &&
         line.startsWith(couriers[o.via][i]+' · −$'+o.total+' · '))) return false;
    const {school,month,day,minute,drive,via,place,store}=o;
    const expected=settleErrand(s,{school,month,day,minute,drive,via,place,store},deck);
    if(Object.keys(o).length!==Object.keys(expected).length+4 ||
      Object.entries(expected).some(([k,v])=>o[k]!==v)) return false;
    const gain=errandGain(o);
    if(!o.impact || typeof o.impact!=='object' || Array.isArray(o.impact) ||
      Object.keys(o.impact).length!==Object.keys(gain).length ||
      Object.entries(gain).some(([id,value])=>!Number.isInteger(o.impact[id]) ||
        o.impact[id]<Math.min(0,value) || o.impact[id]>Math.max(0,value))) return false;
    remember(deck,o);
  }
  return true;
}
