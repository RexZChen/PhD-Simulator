import { traditions } from './observances.js';
import { random } from '../engine/probability.js';

export const origins=['us','cn','in','kr','br','mx','ca','de','jp','ng','uk','other'];
export const countryNames={
  us:['USA','美国'],cn:['China','中国'],in:['India','印度'],kr:['South Korea','韩国'],jp:['Japan','日本'],
  br:['Brazil','巴西'],ca:['Canada','加拿大'],mx:['Mexico','墨西哥'],uk:['UK','英国'],de:['Germany','德国'],
  ng:['Nigeria','尼日利亚'],other:['Elsewhere','其他国家或地区'],
};

const from=(s,salt,list)=>list[Math.floor(random({rng:(s.seed^salt)>>>0})*list.length)];

// Never infer an observance from a passport. A chosen background takes
// precedence, and skipping a field on the old form is still respected.
export function tradition(s) {
  const given=s.player?.profile?.tradition;
  if(traditions.includes(given)) return given;
  return s.drawn?from(s,0x53555050,traditions):'solo';
}

export function origin(s) {
  const p=s.player?.profile;
  if(!p) return null;
  if(origins.includes(p.origin)) return p.origin;
  if(!s.drawn) return null;
  return p.international?from(s,0x506f7274,origins.slice(1)):'us';
}
