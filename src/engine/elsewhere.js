import { lifeAfter } from '../data/elsewhere.js';
import { past } from '../data/degree.js';
import { effects, say } from './state.js';
import { decision,narrate } from './terms.js';
import { startEpilogue } from './epilogue.js';
import { circumstance } from './callbacks.js';

// Family means are fixed by the applicant, separately from current liquidity.
// A well-paid internship can buy the ticket but cannot create an inheritance.
export function familyMeans(s) {
  if(['business','ordinary','tight'].includes(s.player?.profile?.means)) return s.player.profile.means;
  const x=circumstance(s,0xace21);
  return x<.14?'business':x<.49?'tight':'ordinary';
}

export function alternatives(s) {
  const ids=[];
  const family=familyMeans(s);
  if(family==='business') ids.push('inherit');
  if(['parent','kids'].includes(s.player.profile.household)) ids.push('care');
  if(s.player.stats.money-(s.debt||0)>=3200) ids.push('travel');
  ids.push('looking','pivot');
  return decision('otherLife',ids,{family});
}

export function nextLife(s,b) {
  const path=s.jobs.outside;
  if(path && !past(s,'nextLife') && (b.when>=2 || b.choices.some(c=>c.final))) {
    const data=lifeAfter[path];
    return decision('nextLife',Object.keys(data.choices),{...data,when:Math.min(b.when,2)},path);
  }
}

export function chooseLife(s,p) {
  if(p.kind==='nextLife') {
    s.jobs.nextLife=p.choice;
    const [,title]=lifeAfter[p.key].choices[p.choice];
    narrate(s,p,...title);
    effects(s,{hope:6,stress:-5});
    return;
  }
  const life=lifeAfter[p.choice];
  s.jobs.outside=p.choice;
  if(p.choice==='travel') effects(s,{money:-3200,health:9,stress:-14});
  else if(p.choice==='looking') effects(s,{hope:familyMeans(s)==='tight'?-8:-3,stress:5});
  else if(p.choice==='care') effects(s,{loneliness:-15,energy:-5});
  else effects(s,{confidence:8,hope:6});
  const id='elsewhere-'+p.choice;
  s.jobs.market.push({kind:'outside',employerId:id,name:say(s,'',{pair:life.name}),org:'',salary:0});
  startEpilogue(s,id);
  narrate(s,p,...life.arrival);
}
