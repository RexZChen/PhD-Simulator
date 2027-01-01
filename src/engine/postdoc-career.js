import { past,took } from '../data/degree.js';
import { industryTracks, regionalSalary } from '../data/placements.js';
import { patentCredit } from '../data/patent-credit.js';
import { postdocRecord } from './postdoc-search.js';
import { employerById } from './market.js';
import { decision,narrate } from './terms.js';
import { industryLeads } from './industry-search.js';
import { circumstance } from './callbacks.js';
import { clamp } from './probability.js';
import { say } from './state.js';

export const postdocKinds=['pdProject','pdSign'];
const published=s=>past(s,'pdProject')?.valueAdded||0;
const school=s=>['alder_state','longbridge_poly','overland_state'][s.seed%3];
const company=s=>{
  const pool=industryLeads(s);
  // A new season can reopen positions from the graduation search.
  return pool.find(l=>!s.jobs.searches?.some(a=>a.employerId===l.id))?.id || pool[0]?.id ||
    industryLeads({...s,jobs:{...s.jobs,apps:[],market:[]}})[0]?.id;
};
const pack=(s,id)=>{
  const e=employerById(id);
  const region=industryTracks.includes(e.track)?past(s,'region')?.choice:undefined;
  return {employerId:id,kind:e.track,track:e.track,name:e.name,stage:'offer',months:e.months,
    equity:e.equity,prestige:e.prestige,ceiling:e.ceiling,permanence:e.permanence,
    salary:regionalSalary((e.salary[0]+e.salary[1])/2,region)};
};
export function returnOdds(s,kind) {
  if(kind==='faculty') {
    const {papers,drafted}=postdocRecord(s);
    const independent=published(s)>0 && took(s,'pdProject','publish');
    const bonus=(independent?.10:0)+(drafted?.055:0)+(took(s,'pdProject','team')?.09:0);
    return clamp(.015+Math.min(11,papers+published(s))*.083+bonus+Math.min(.06,(s.conferenceConnections||0)*.005),.05,.96);
  }
  return clamp(.36+(s.career||0)*.003+patentCredit(s)*.15+(took(s,'pdProject','demo')?.17:0)+
    (s.counts.internships?.08:0),.12,.98);
}

// Keep postdoc papers separate from the PhD requirements.
export function postdocScene(s,b) {
  if(s.jobs.chosen!=='postdoc' || !s.jobs.taken?.term || !s.journey?.active ||
      s.journey.searchFrom==null || !b || b.when<1) return;
  const term=s.jobs.taken.term;
  if(!past(s,'pdProject')) return decision('pdProject',['publish','demo','team'],{term,when:1});
  if(b.id!=='career_postdoc') return;
  const info={when:b.when,term,papers:s.counts.accepted+published(s),published:published(s),
    patent:patentCredit(s),firm:company(s),school:school(s)};
  const offers=[];
  if(circumstance(s,0x74667)<returnOdds(s,'faculty')) offers.push(pack(s,info.school));
  if(info.firm && circumstance(s,0x51640)<returnOdds(s,'industry')) offers.push(pack(s,info.firm));
  if(!offers.length) offers.push(pack(s,'rse_university'));
  return decision('pdSign',[...offers.map(a=>a.employerId),'continue'],{...info,offers});
}
export function playPostdoc(s,p,scene) {
  const b=scene.info, id=p.choice;
  p.value=b.when;
  if(p.kind==='pdProject') {
    const term=b.term/12;
    const odds=id==='publish'?.81:id==='team'?.57:.25;
    const count=Array.from({length:term},(_,i)=>Number(circumstance(s,0x681b+i)<odds)).reduce((n,k)=>n+k,0);
    p.valueAdded=count;
    p.result=count?'published':'pending';
    return narrate(s,p,...({
      publish:['You reserve mornings for the paper. Your PI books a recurring meeting for 8 a.m. on the dot.',
        '你决定每天上午写论文。新老板发来一个早八的循环会议。'],
      demo:['You write an installer. A student in another lab gets it working on the first try and files a bug report about it.',
        '你写了个安装程序。隔壁组学生第一次就装好了，怀疑出错，给你提了个工单。'],
      team:['Your student gets the first figure working. You put their name on the slide before anyone else can suggest an order.',
        '学生跑通了第一张图。趁没人提署名顺序，你先把学生的名字写在图上。'],
    })[id]);
  }
  const first=s.jobs.taken;
  const signed=b.offers.find(a=>a.employerId===id);
  s.jobs.postdoc={first,months:b.term,published:b.published,offers:b.offers,choice:id};
  s.jobs.taken=signed||{kind:'unplaced',employerId:'open_cycle',salary:0};
  s.jobs.chosen=s.jobs.taken.kind;
  const pair=signed?['You sign with '+signed.name+'. Your postdoc badge works through Friday.',
    '你签了 '+signed.name+' 的合同。博后工牌还能用到周五。']:
    ['You turn down the offers and keep looking. The lab gives you until Friday to move your files.',
      '你谢绝了录用，继续找工作。组里让你周五前把文件拷走。'];
  narrate(s,p,...pair);
  s.epilogue.done.push({id:'career_postdoc',year:b.when,subject:say(s,'',{pair:['After the postdoc','博后合同到期']}),line:say(s,'',{pair})});
  s.epilogue.index++;
}
