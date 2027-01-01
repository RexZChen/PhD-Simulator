import { past } from '../data/degree.js';
import { placement, industryTracks, hasReferral, searchLanes } from '../data/placements.js';
import { lastMonth } from '../data/horizon.js';
import { employerById } from './market.js';
import { postdocLeads } from './postdoc-search.js';
import { industryLeads, industryLead } from './industry-search.js';
import { decision,narrate } from './terms.js';
import { effects,award } from './state.js';
import { circumstance } from './callbacks.js';
import { recordLateOffer } from './epilogue.js';

export const searchKinds=['searchPlan','labList','companyList','labCall','companyCall','startDate'];
const primary=s=>industryTracks.includes(s.jobs.track)?'industry':s.jobs.track==='postdoc'?'postdoc':'faculty';
const lanes=['faculty','postdoc','industry'];
const rows=s=>s.jobs.searches||[];
const plan=s=>past(s,'searchPlan');
const unfinished=a=>a.stage==='interview';
const live=a=>a.stage==='offer';
const matching=(a,lane)=>lane==='industry'?industryTracks.includes(a.track):a.track==='postdoc';
const ads=(s,lane)=>lane==='postdoc'?postdocLeads(s):industryLeads(s);
const selected=(s,a)=>a.track==='postdoc'?postdocLeads(s,a).find(l=>l.id===a.employerId):industryLead(s,a.employerId);
const held=s=>[s.jobs.regional,...rows(s)].filter(Boolean);
// A date the player explicitly kept is off limits. Only named, live
// offers with a real deadline can share the department's paperwork.
const flexibleDates=s=>held(s).filter(a=>live(a) && !a.extended && a.startBy>=s.month && a.startBy<lastMonth(s));
const retryable=a=>['rejected','expired','withdrawn'].includes(a.stage);

// The first direction determines which packet gets written first. No
// interview or decision here accepts an offer on the player's behalf.
export function searchScene(s,final=false) {
  if(s.journey?.searchFrom==null || !past(s,'region') || s.jobs.noSearch || s.leaveWeeks || s.jobs.outside) return;
  const goal=primary(s), current=plan(s);
  if(!current) {
    if(s.jobs.regional || s.jobs.faculty) return;
    const add=lanes.filter(l=>l!==goal);
    return decision('searchPlan',['all',...add,'focus'],{goal,add},s.jobs.track);
  }
  const open=searchLanes(s);
  const flexible=flexibleDates(s);
  const due=flexible.find(a=>a.startBy-s.month<=3);
  if(!final && due) {
    const others=flexible.filter(a=>a!==due);
    const ids=['extend','keep','withdraw'];
    if(others.length) ids.unshift('extendAll');
    return decision('startDate',ids,{...due,others},due.employerId);
  }
  const rush=final || !!s.thesis || s.milestones.defenseMonth!=null || s.month>=lastMonth(s)-4;
  const call=rows(s).find(a=>unfinished(a) && (rush || a.due<=s.month));
  if(call) {
    const lead=selected(s,call);
    const kind=call.track==='postdoc'?'labCall':'companyCall';
    return decision(kind,[...lead.answers.map(a=>a.id),'withdraw'],{lead,call},call.employerId);
  }
  for(const lane of open) {
    if(lane==='faculty') continue;
    const pd=lane==='postdoc', kind=pd?'labList':'companyList';
    const attempts=rows(s).filter(a=>matching(a,lane));
    if(s.journey.pages.some(p=>p.kind===kind && p.choice==='skip') || attempts.length>=2 ||
        attempts.some(a=>!retryable(a))) continue;
    if(attempts.length && !rush && s.month<attempts[0].resolved+2) continue;
    if(final && attempts.length && s.jobs.market.some(a=>matching(a,lane))) continue;
    const leads=ads(s,lane).filter(l=>!rows(s).some(a=>a.employerId===l.id));
    if(leads.length) return decision(kind,[...leads.map(l=>l.id),'skip'],
      {leads,retry:attempts[0],final},lane);
  }
}
function file(s,p,scene) {
  const pd=p.kind==='labList';
  if(p.choice==='skip') return narrate(s,p,
    'You close this search for the season. Your other applications stay active.','这轮招聘不再投这个方向。其他申请照常进行。');
  const lead=scene.info.leads.find(l=>l.id===p.choice);
  const e=pd?null:employerById(lead.id);
  const a={employerId:lead.id,track:pd?'postdoc':e.track,stage:'interview',month:s.month,
    ...pd?{term:lead.term,region:past(s,'region').choice,ally:lead.ally,prestige:lead.prestige}:
      lead.region!=='us'?{region:lead.region}:{},
    orgName:pd?lead.org:e.name,salary:lead.salary,due:s.month+(pd?1:2)};
  (s.jobs.searches??=[]).push(a);
  p.ref=a.employerId;
  if(pd) narrate(s,p,
    lead.label[0]+' writes back. “I read your paper. Do you have fifteen minutes?” You check which version is public.',
    lead.label[1]+' 回信了。“读过你的论文了，能聊十五分钟吗？”你先查了查网上挂的是哪一版。');
  else narrate(s,p,
    a.orgName+' invites you to a technical interview. Someone has put “casual” in the calendar title and attached a study guide.',
    a.orgName+' 约你技术面。日历标题是“随便聊聊”，附件是复习大纲。');
}
function interview(s,p,scene) {
  const row=rows(s).find(r=>r.employerId===p.key);
  const {lead}=scene.info;
  row.resolved=s.month;
  p.ref=p.key;
  if(p.choice==='withdraw') {
    row.stage=p.result='withdrawn';
    return narrate(s,p,'You withdraw from this search. The other interviews stay on your calendar.',
      '你撤回了这份申请，其他面试照常。');
  }
  const answer=lead.answers.find(a=>a.id===p.choice);
  // A different hiring panel for every posting. Reloading or visiting a
  // different employer first cannot draw a friendlier panel.
  const salt=Array.from(lead.id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0xd8421);
  if(circumstance(s,salt)>=answer.odds) {
    row.stage=p.result='rejected';
    effects(s,{hope:-2});
    return narrate(s,p,lead.label[0]+' turned you down. '+answer.loss[0],lead.label[1]+' 没录用。'+answer.loss[1]);
  }
  const pd=row.track==='postdoc', e=pd?null:employerById(row.employerId);
  const base=pd?placement(s,'postdoc'):{months:e.months??12,equity:e.equity||'none',
    prestige:e.prestige,ceiling:e.ceiling,permanence:e.permanence};
  const startBy=Math.min(lastMonth(s),s.month+(pd?21:18));
  const offer={...base,...row,kind:row.track,stage:'offer',startBy,deadlineMonth:startBy,
    ...(pd?{prestige:lead.prestige,term:lead.term,referred:hasReferral(s),advisorId:hasReferral(s)?s.advisor.id:null}:{})};
  Object.assign(row,offer);
  recordLateOffer(s,row);
  p.result='offer';
  award(s,'anoffer');
  effects(s,{hope:6,confidence:4});
  const pay='$'+row.salary.toLocaleString('en-US');
  narrate(s,p,lead.label[0]+' offered '+pay+'/year. '+answer.win[0],
    lead.label[1]+' 录用了，年薪 '+pay+'。'+answer.win[1]);
}
export function playSearch(s,p,scene) {
  if(p.kind==='searchPlan') {
    const n=p.choice==='all'?2:p.choice==='focus'?0:1;
    effects(s,{energy:-2*n,stress:n});
    if(n===1) return narrate(s,p,
      'You make two copies of your CV. In one, the same six months now fit on a single line.',
      '你复制了两份简历。换了个岗位，做了半年的活就剩一行了。');
    return narrate(s,p,n?
      'You make a folder for every search. The same paper is now a research agenda, a pilot study, or evidence that you ship.':
      'You close two tabs. The remaining one immediately opens a second login screen.',
      n?'你给每条求职线建了文件夹。同一篇论文，在教职申请里叫研究方向，在博后申请里叫预实验，在简历里叫交付成果。':
      '你关了两个网页。剩下的那个又弹出一个登录页。');
  }
  if(p.kind==='startDate') {
    if(p.choice==='extendAll') {
      const offers=flexibleDates(s);
      for(const row of offers) {
        row.extended=true;
        row.startBy=row.deadlineMonth=lastMonth(s);
      }
      effects(s,{stress:3*offers.length});
      return narrate(s,p,
        'All '+offers.length+' employers agree to wait. One letter from the department, '+offers.length+' different upload portals.',
        offers.length+' 家都同意等你毕业。同一份证明，在 '+offers.length+' 个系统里各传一次。');
    }
    const a=held(s).find(a=>a.employerId===p.key);
    a.extended=true;
    if(p.choice==='withdraw') {
      a.stage='withdrawn';
      return narrate(s,p,'You decline this offer. The others stand.','你谢绝了这份录用。其他录用照旧。');
    }
    if(p.choice==='keep') return narrate(s,p,'You keep the original start date. HR needs your degree by then.',
      '保留原定入职日。到那时还没毕业，岗位就会给别人。');
    a.startBy=a.deadlineMonth=lastMonth(s);
    effects(s,{stress:3});
    return narrate(s,p,'HR agrees to a start after graduation. They would love one more letter from your advisor.',
      '人事同意等你毕业再入职。只要导师再写一封证明。');
  }
  if(p.kind==='labList'||p.kind==='companyList') return file(s,p,scene);
  return interview(s,p,scene);
}
