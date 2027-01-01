import { networkSchools } from './catalog.js';
import { past,took,exposure,totalCites } from './degree.js';
import { hasReferral,regionsFor } from './placements.js';
import { LETTERS_REQUIRED } from './letters.js';
import { random,clamp } from '../engine/probability.js';

// Invented applicant pools for *one* search. They are intentionally not an
// estimate of the odds at any real institution. The same teaching record can
// read differently at a department hiring its first or its fifth specialist.
export const levels=['research','frontier','regional'];
const criteria={
  frontier:{size:358,spread:167,mean:66,interviews:14,visitors:4,prestige:94,pay:138000},
  research:{size:196,spread:149,mean:56,interviews:12,visitors:4,prestige:79,pay:106000},
  regional:{size:85,spread:118,mean:50,interviews:10,visitors:3,prestige:62,pay:89000},
};
const abroad={
  asia:['Harbour East University','Jade Spire Institute','South Quay College'],
  canada:['Lake Pine University','Laurentian Ice Institute','Harbour Spruce College'],
  europe:['Nordhavn University','St. Perpetua Institute','Westhaven College'],
  home:['Juniper Bay University','First Juniper University','Juniper Valley College'],
  pacific:['Southern Sound University','Keystone Institute','Rimu Coast College'],
};
const group=n=>n>=89?'frontier':n>=73?'research':'regional';
const close=c=>c.status==='active' && c.kind==='prof' && c.letter!=='no' &&
  (c.done>0 || c.letter==='yes' || c.talks>=3 && c.regard>=66);
const mix=(s,level,offset)=>({rng:(s.seed^Math.imul(levels.indexOf(level)+3,0x46192371)^offset)>>>0});
export function facultyTargets(s) {
  const region=past(s,'region').choice;
  return levels.map((level,i)=>{
    const data=criteria[level];
    const isUS=region==='us';
    const list=networkSchools(s).filter(c=>c.id!==s.program.id && group(c.prestige)===level);
    const matches=isUS?(s.contacts||[]).filter(c=>close(c) && list.some(u=>u.name===c.org)):[];
    const ally=matches.sort((a,b)=>b.done-a.done || b.regard-a.regard)[0];
    const pool=mix(s,level,0x1633);
    const school=list.find(c=>c.name===ally?.org)||list[Math.floor(random(pool)*list.length)];
    const org=isUS?school.name:abroad[region][i];
    return {level,org,region,ally:ally?.id||null,prestige:isUS?school.prestige:data.prestige,
      size:data.size+Math.floor(random(pool)*data.spread),interviews:data.interviews,visitors:data.visitors};
  });
}
export const payFor=level=>criteria[level].pay;
const toPct=(rank,n)=>Math.round((n-rank)/(n-1)*1000)/10;

// Local stream per vacancy. No rolls in the UI, no personality attributes,
// no personal circumstances or citizenship in the evaluation. The other
// applicants are regenerated only at a round boundary. Saves need no CV list.
function distribution(s,level) {
  const rng=mix(s,level,0x82421);
  return ()=>((random(rng)+random(rng)+random(rng)+random(rng)+random(rng)+random(rng))-3)*Math.SQRT2;
}
export function rankFile(s,f,profile) {
  const {mean}=criteria[f.level];
  const draw=distribution(s,f.level);
  const base=profile.merit+draw()*6.8;
  const rivals=[];
  let higher=0;
  for(let n=1;n<f.size;n++) {
    const score=mean+draw()*10;
    const letter=clamp(62+draw()*15+(mean-56)*.32);
    if(letter>profile.letters) higher++;
    // Other shortlisted candidates have practised their interviews too.
    rivals.push({score,video:3.5+draw()*9,campus:3.4+draw()*10});
  }
  rivals.sort((a,b)=>b.score-a.score);
  const rank=1+rivals.filter(r=>r.score>base).length;
  return {
    rank,percentile:toPct(rank,f.size),letterPercentile:toPct(1+higher,f.size),
    // Keep only the other finalists, never the whole applicant pool.
    score:base,rivals:rivals.slice(0,f.interviews-1),video:draw()*8,campus:draw()*9,
  };
}

export function merit(s,f,packet,advisor) {
  const research=f.level!=='regional';
  const award=past(s,'fund');
  const writing=award?.choice==='help'?(award.result==='won'?5:2.5):
    award?.choice==='apply' && award.result==='won'?3:0;
  const quality=s.projects.filter(p=>!p.prior && p.kind!=='thesis' && p.status==='Accepted')
    .reduce((n,p)=>n+Number(['Oral','Spotlight','Award nomination'].includes(p.submissionHistory?.at(-1)?.outcome)),0);
  const teaching=Math.min(3,s.counts.taSemesters||0)+Number(took(s,'portfolio','teach'))*2+
    Number(took(s,'evaluation','hours') || took(s,'evaluation','rubric'));
  const papers=(s.counts.accepted-3)*(research?3.5:2)+Math.min(3,quality)*1.4;
  const exposurePoints=(exposure(s)-75)*.115+Math.min(2,totalCites(s)/70)+
    Math.min(1.5,(s.conferenceConnections||0)*.05);
  const fit=took(s,'package','polish')?1:past(s,'package')?.choice==='delay'?-3:0;
  const letters=(packet.score-65)*.15+((advisor?.quality||0)-50)*.095;
  const prestige=(s.program.prestige-74)*(research?.245:.17);
  const referral=hasReferral(s)?3+s.advisor.connections*.04:0;
  const network=(f.ally?8.5:0)+referral;
  return 58+papers+exposurePoints+fit+letters+prestige+network+
    writing*(research?1:.6)+teaching*(research?.25:1.55);
}

// Three different panels, one pool. Competition gets tighter at each round.
// A strong first conversation can put a relatively weak file on campus.
export function rankTalk(f,bonus) {
  const {score,rivals,video}=f.pool;
  const mark=x=>x.score*.53+x.video;
  const own=score*.53+video+bonus;
  const finalists=rivals.map(r=>({...r,score:mark(r)})).sort((a,b)=>b.score-a.score);
  const place=1+finalists.filter(r=>r.score>own).length;
  return {place,score:own,rivals:finalists.slice(0,f.visitors-1)};
}
export function rankVisit(f,bonus) {
  const own=f.talk.score*.52+f.pool.campus+bonus;
  return 1+f.talk.rivals.filter(x=>x.score*.52+x.campus>own).length;
}

const id=x=>typeof x==='string' && x.length>0 && x.length<164;
const within=(n,max,min=0)=>Number.isInteger(n) && n>=min && n<=max;
const finalists=(pool,n)=>pool && Number.isFinite(pool.score) && Array.isArray(pool.rivals) &&
  pool.rivals.length===n-1 && pool.rivals.every(x=>x && [x.score,x.video,x.campus].every(Number.isFinite));
export function validFaculty(s) {
  const f=s.jobs.faculty;
  if(f===undefined) return true;
  if(!f || !levels.includes(f.level) || !id(f.org) || !regionsFor(s).includes(f.region) ||
    !['sent','zoom','waiting','campus','voting','closed','offered','passed'].includes(f.stage) ||
    !within(f.filed,s.month) || !within(f.due,76,f.filed) || !within(f.size,750,50) || !within(f.prestige,100) ||
    f.interviews!==criteria[f.level].interviews || f.visitors!==criteria[f.level].visitors ||
    !(f.ally===null || id(f.ally))) return false;
  const q=f.pool;
  if(q && (!finalists(q,f.interviews) || !within(q.rank,f.size,1) || ![q.video,q.campus].every(Number.isFinite) ||
     ![q.percentile,q.letterPercentile].every(x=>Number.isFinite(x) && x>=0 && x<=100))) return false;
  if(f.talk && (!finalists(f.talk,f.visitors) || !within(f.talk.place,f.interviews,1))) return false;
  if(f.vote!=null && !within(f.vote,f.visitors,1)) return false;
  if(f.stage==='sent') return !f.packet && !q && !f.talk && f.vote==null;
  const packet=f.packet;
  if(!packet || !Array.isArray(packet.ids) || !packet.ids.every(id) || !id(packet.advisorId) ||
      typeof f.referred!=='boolean' || new Set(packet.ids).size!==packet.ids.length ||
      !within(packet.score,100) || typeof packet.complete!=='boolean') return false;
  const over=f.stage==='closed' || f.stage==='passed';
  if(!packet.complete) return over && f.round==='letters' && !q && !f.talk && f.vote==null;
  if(!q || packet.ids.length<LETTERS_REQUIRED) return false;
  if(q.rank>f.interviews) return over && f.round==='file' && !f.talk && f.vote==null;
  if(f.stage==='zoom') return !f.talk && f.vote==null;
  if(!Number.isFinite(f.videoBonus)) return false;
  if(f.stage==='waiting') return !f.talk && f.vote==null;
  if(!f.talk) return false;
  if(f.talk.place>f.visitors) return over && f.round==='video' && f.vote==null;
  if(f.stage==='campus') return f.vote==null;
  if(!Number.isFinite(f.visitBonus)) return false;
  if(f.stage==='voting') return f.vote==null;
  return f.stage==='offered' ? f.vote===1 : over && f.round==='campus' && f.vote>1;
}
