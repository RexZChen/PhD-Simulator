import { shortLabel } from '../data/calendar.js';
import { roles, destinations, searchLanes, postdocTerm } from '../data/placements.js';
import { companyName } from '../i18n/companies.js';
import { esc } from './helpers.js';
import { local, tr } from './reader-text.js';

const lanes={
  faculty:['Faculty','教职'],postdoc:['Postdoc','博士后'],industry:['Industry','业界'],
  research:['Research','研究岗'],policy:['Policy','政策岗'],
};
const tracks={
  ...roles, quant:['Quant researcher','量化研究员'],founder:['Co-founder','联合创始人'],
  soft_money:['University research staff','高校科研岗'],national_lab:['National lab scientist','国家实验室研究员'],
  policy:['Science policy fellow','科技政策研究员'],abroad:['Faculty or research position abroad','海外教研岗'],
};
export const jobTitle=track=>local(tracks[track]);

const stages={
  submitted:['Applied','已投递'],screen:['Phone screen','电话初面'],onsite:['On-site interview','现场面试'],
  interview:['Interview scheduled','已约面试'],zoom:['Video interview','视频面试'],waiting:['Awaiting callback','等面试回信'],
  campus:['Campus interview','到校面试'],voting:['Committee vote','等委员会投票'],
  offer:['Offer','录用'],accepted:['Accepted','已接受录用'],expired:['Offer expired','录用已过期'],
  rejected:['Rejected','未通过'],ghosted:['No reply','失联'],withdrawn:['Withdrawn','已撤回'],
};
const closed=new Set(['rejected','expired','withdrawn','ghosted']);
const order=a=>closed.has(a.stage)?3:a.stage==='submitted'?2:['offer','accepted'].includes(a.stage)?0:1;

// The faculty file and its regional decision describe one application.
// A teaching job or postdoc after an unsuccessful vote is a separate one.
function applications(s) {
  const {searches=[],apps=[],regional,faculty,market=[],taken,track}=s.jobs||{};
  const postdoc=s.jobs?.postdoc;
  const rows=[...searches,...apps,...(postdoc?.offers||[])];
  if(faculty && !(faculty.stage==='offered' && regional)) {
    const stage=({sent:'submitted',closed:'rejected',passed:'rejected',offered:'offer'})[faculty.stage]||faculty.stage;
    rows.push({track:'tenure_track',stage,orgName:faculty.org,region:faculty.region,month:faculty.filed});
  }
  if(regional && !(faculty && regional.stage==='rejected')) {
    rows.push({...regional,track:regional.track||regional.kind||track,
      month:faculty?.stage==='offered'?faculty.filed:undefined});
  }
  // Promised positions and outside offers can arrive directly at graduation.
  for(const a of market) if(a.kind!=='unplaced' && !rows.some(r=>r.employerId===a.employerId))
    rows.push({...a,track:a.kind,stage:'offer'});
  return rows.map(a=>{
    const chosen=a.employerId && (taken?.employerId===a.employerId || postdoc?.first?.employerId===a.employerId);
    const offer=a.stage==='offer';
    const terms=chosen?(taken?.employerId===a.employerId?taken:postdoc?.first):offer && a.employerId && market.find(o=>o.employerId===a.employerId);
    // Board offers can outlive their negotiation window. Only startBy
    // actually closes a position.
    const stage=chosen?'accepted':offer && s.jobs.chosen?'withdrawn':offer && Number.isInteger(a.startBy) && s.month>a.startBy?'expired':a.stage;
    return {...a,stage,salary:a.salary??terms?.salary,term:a.term??terms?.term};
  }).sort((a,b)=>order(a)-order(b) ||
    (a.startBy??Infinity)-(b.startBy??Infinity) || (b.month??0)-(a.month??0));
}

function application(s,a,scene) {
  const lane=({tenure_track:'faculty',teaching_faculty:'faculty',postdoc:'postdoc',soft_money:'research',
    national_lab:'research',policy:'policy',abroad:'research'})[a.track]||'industry';
  const org=companyName(a.orgName||a.name);
  const place=local(destinations[a.region]);
  const title=jobTitle(a.track);
  const detail=[org && lane!=='postdoc' && title,place].filter(Boolean).join(' · ');
  const pay=Number.isFinite(a.salary)?'$'+a.salary.toLocaleString('en-US'):'';
  const liveCall=a.stage==='interview' && scene?.key===a.employerId &&
    (scene?.kind==='labCall' || scene?.kind==='companyCall');
  const status=liveCall?tr('Interview now','正在面试'):local(stages[a.stage])||tr('Application in review','申请审核中');
  const months=a.term||(liveCall && scene.info?.lead?.term)||postdocTerm(s,a);
  const term=lane==='postdoc' && months?tr(months+' months funded','经费已批 '+months+' 个月'):'';
  const terms=[pay && tr(pay+'/year','年薪 '+pay),term].filter(Boolean).join(' · ');
  const start=['offer','expired'].includes(a.stage) && Number.isInteger(a.startBy);
  const interview=!liveCall && a.stage==='interview' && Number.isInteger(a.due) && a.due>=s.month;
  const when=start?tr('Start by ','最晚入职 ')+shortLabel(a.startBy,s):
    interview?tr('Interview · ','面试时间 · ')+shortLabel(a.due,s):
    Number.isInteger(a.month)?tr('Applied · ','投递于 ')+shortLabel(a.month,s):'';
  const urgency=start && a.startBy-s.month<=3?' pa-job-due':'';
  return `<article data-app-item class="pa-job" data-job-state="${esc(a.stage)}">
    <div class="pa-job-head"><small>${local(lanes[lane])}</small>
      <span>${esc(status)}</span></div>
    <b>${esc(org||title||tr('Regional search','地区招聘'))}</b>
    ${detail?'<p>'+esc(detail)+'</p>':''}
    ${terms?'<p class="pa-job-pay">'+esc(terms)+'</p>':''}
    ${when?'<small class="pa-job-date'+urgency+'">'+esc(when)+'</small>':''}
    ${a.why==='sponsorship'?'<p>'+tr('No visa sponsorship','不提供签证担保')+'</p>':''}
  </article>`;
}

export function searchTracker(s,scene) {
  const rows=applications(s);
  if(!rows.length) {
    const plan=[...new Set(searchLanes(s))].map(l=>local(lanes[l])).filter(Boolean);
    return plan.length?`<article data-app-item class="pa-job-plan"><b>${tr('Search plan','求职计划')}</b>
      <p>${esc(plan.join(' · '))}</p></article>`:'';
  }
  return `<section class="pa-tracker"><h3>${tr('My applications','我的申请')} <span>${rows.length}</span></h3>
    ${rows.map(a=>application(s,a,scene)).join('')}</section>`;
}
