import { seasons } from './campus-notes.js';
import { calendarOf,daysIn,firstWeekday } from './calendar.js';
import { townOf } from './campus-towns.js';

// Approximate local game weather. These are illustrated climate profiles
// (January/July daytime highs in °C, daily range, wet days out of 100).
// No forecast service, wall clock, geolocation or story RNG is involved.
const climates={
  island:[27,30,7,32],aurora:[-10,20,10,26],sound:[8,25,9,38],prairie:[1,30,13,22],
  rockies:[5,30,15,20],desert:[17,40,14,9],bay:[15,24,10,16],valley:[14,36,16,15],
  surf:[19,27,9,12],river:[6,31,11,30],hills:[5,29,12,30],texas:[16,36,12,20],
  gulf:[21,33,10,32],lakes:[-1,28,10,28],delta:[12,32,12,30],pines:[11,32,12,30],
  capital:[7,31,11,28],brick:[5,29,11,27],subway:[5,30,9,26],boston:[3,28,10,27],maple:[-1,26,12,30],
};
const local={
  fairbanks:[-17,23,13,20],anchorage:[-5,19,9,28],hilo:[26,28,8,66],losalamosly:[5,27,14,17],
  ucsf:[14,19,7,17],sjsu:[16,28,13,14],santacruz:[16,23,11,18],brrkeley:[15,22,10,18],
  miami:[24,32,7,32],vegas:[15,41,12,6],laramie:[0,26,15,19],bozeman:[0,28,15,23],
  und:[-9,28,12,20],sdsu:[-5,28,12,22],minnesota:[-5,29,11,24],oklahoma:[10,35,13,23],
  vandy:[9,33,12,31],ucf:[22,33,11,32],florida:[20,33,12,35],ricearoni:[17,34,11,28],
  caltek:[20,32,14,13],cornhell:[0,27,12,33],pennstate:[2,28,12,32],vt:[5,27,12,29],
  maine:[-2,26,12,31],vermont:[-2,27,11,32],kansas:[5,32,13,25],pullman:[3,29,13,23],
  eugene:[9,28,13,36],oregonstate:[9,28,13,37],tucson:[19,38,15,12],reno:[8,34,17,13],
};
const pacific=new Set(['BC','WA','OR','CA','NV']);
const mountain=new Set(['AZ','NM','UT','CO','WY','MT','ID']);
const central=new Set(['AL','AR','IA','IL','KS','LA','MN','MO','MS','ND','NE','OK','SD','TN','TX','WI']);
const offset=state=>state==='HI'?-10:state==='AK'?-9:pacific.has(state)?-8:mountain.has(state)?-7:central.has(state)?-6:-5;
const {sin,cos,acos,round,PI}=Math;
const degree=PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function daylightSaving(month,day,year,state) {
  if(state==='HI' || state==='AZ') return 0;
  if(state==='BC' && year>=2027) return 1;
  if(month!==3 && month!==11) return Number(month>3 && month<11);
  const first=new Date(Date.UTC(year,month-1,1)).getUTCDay();
  const sunday=1+(7-first)%7;
  return Number(month===3?day>=sunday+7:day<sunday);
}

// Approximate local sunrise and sunset from latitude, longitude and
// solar declination. A sunset after midnight is allowed in Fairbanks.
export function sunlight(town,{month,year},day) {
  const {lon,lat,state}=town;
  const n=(Date.UTC(year,month-1,day)-Date.UTC(year,0,1))/86400000;
  const a=2*PI*n/365.25;
  const correction=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a));
  const decl=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a);
  const ha=acos(clamp((cos(90.833*degree)-sin(lat*degree)*sin(decl))/(cos(lat*degree)*cos(decl)),-1,1));
  const noon=720+60*(offset(state)+daylightSaving(month,day,year,state))-lon*4-correction;
  return {rise:round(noon-ha/degree*4),set:round(noon+ha/degree*4)};
}

const west=new Set(['bay','surf','valley','sound']);
export { seasons };
export const seasonOf=m=>seasons[Math.floor((m%12)/3)];
export const coastPalms=t=>['island','surf'].includes(t?.zone) || t?.state==='FL' || t?.city==='Riverside';
export const warmDesert=t=>t?.state==='AZ' || t?.city==='Las Vegas';
export function coveredInSnow(s,m,time) {
  const town=townOf(s);
  if(!town) return s.program?.climate==='cold' && [12,1,2].includes(m);
  if(town.zone==='aurora') return [11,12,1,2,3].includes(m) || (time==='rain' && [4,10].includes(m));
  if(town.state==='BC') return [12,1,2].includes(m) || (m===3 && time==='rain');
  if(['laramie','bozeman','und','maine','minnesota','sdsu','vermont'].includes(s.program.id) &&
    (m===3 || m===11)) return time==='rain';
  return [12,1,2].includes(m) && !west.has(town.zone) && !coastPalms(town) && !warmDesert(town) &&
    (s.program.climate==='cold' || ['rockies','boston','maple','lakes'].includes(town.zone) ||
      s.program.id==='losalamosly' || time==='rain' && town.lat>39.5);
}
function noise(x) {
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return (x^(x>>>16))>>>0;
}
const minuteOf=p=>p?.minute??p?.start;
export function townWeather(s,options={}) {
  const town=townOf(s);
  if(!town) return;
  const index=options.month??s.month??0;
  const cal=calendarOf(index,s);
  const {month}=cal,{zone,state}=town,id=s.program.id;
  const day=clamp(options.day??s.journey?.live?.day??(s.week||0)*7+1,1,daysIn(index,s));
  const minute=minuteOf(options)??minuteOf(s.journey?.live)??880;
  const {rise,set}=sunlight(town,cal,day);
  const hour=minute<=set+30-1440?minute+1440:minute;
  const light=options.light || (hour<rise-35 || hour>set+30?'night':
    hour<rise+48?'dawn':hour>set-65?'evening':'day');
  const season=seasonOf(month);
  const phase=2*PI*(month-1+(day-18)/30.5)/12;
  const [jan,jul,range,wet]=local[id]||climates[zone];
  const pattern=noise((s.seed||0)+Math.round(town.lon*260)+day*283+index*7919);
  const rainSeason=west.has(zone)?cos(phase)*(zone==='sound'?21:15):
    zone==='island'?9*cos(phase):state==='FL'?-19*cos(phase):['aurora','prairie','lakes'].includes(zone)?-9*cos(phase):0;
  const storm=options.wet??(pattern%100<Math.max(1,wet+rainSeason));
  const cloud=(pattern>>>9)%100;
  const high=round(jan+(jul-jan)*(.5-.5*cos(phase)) + ((pattern>>>4)%11-5)*(zone==='island'?.33:1)-(storm?2:0));
  const temp=round(high-range*(.5-.5*cos((minute-910)*PI/720)));
  const snow=storm && temp<=2 && !warmDesert(town) && !coastPalms(town);
  const rain=storm && !snow;
  const fog=!storm && (zone==='bay' || zone==='sound') && cloud<(id==='ucsf'?55:20);
  const dark=light==='night';
  const aurora=dark && !storm && zone==='aurora' && (month<5 || month>=9) && cloud<46;
  const windy=!storm && (zone==='lakes'||zone==='prairie'||zone==='island'||zone==='rockies') && cloud>=67;
  const cover=snow || high<6 && coveredInSnow(s,month,light);
  const leaf=cover?'winter':coastPalms(town)||warmDesert(town)||zone==='sound'?'summer':
    season==='winter' && high>8?'summer':zone==='aurora' && month===9?'fall':season;
  const weather=aurora?'aurora':snow?'snow':rain?'rain':fog?'fog':windy?'wind':
    temp>=34?'heat':dark?'stars':light==='evening'?'sunset':light==='dawn'?'sunrise':'sun';
  return {id,town,index,month,day,minute,rise,set,season,leaf,light,dark,high,temp,cover,snow,rain,fog,windy,aurora,weather,
    weekday:(firstWeekday(index,s)+day-1)%7};
}
