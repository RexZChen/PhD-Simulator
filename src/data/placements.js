import { employers } from './employers.js';
import { companyName } from '../i18n/companies.js';
import { past,took,exposure,connection } from './degree.js';
import { say } from '../engine/state.js';
import { LETTERS_REQUIRED, supervisorSigned } from './letters.js';

export const academicTracks=['tenure_track','teaching_faculty','postdoc'];
export const industryTracks=['industry_research','product_eng'];
export const pathways=[...academicTracks,...industryTracks];
export const roles={
  tenure_track:['Assistant professor · tenure track','长聘轨助理教授'],
  teaching_faculty:['Teaching professor','教学岗教师'],
  postdoc:['Postdoctoral fellow','博士后'],
  industry_research:['Research scientist','企业研究员'],
  product_eng:['Software engineer','软件工程师'],
};
export const destinations={
  us:['United States','美国'],home:['Back home','回国'],canada:['Canada','加拿大'],
  europe:['Europe','欧洲'],asia:['Hong Kong / Singapore','香港 / 新加坡'],pacific:['Australia / New Zealand','澳大利亚 / 新西兰'],
};
// Fictional jobs. Keep the person's field separate from where they choose
// to go. A lecturer in Europe still gets the teaching epilogue.
const sites={
  us:['South Loop','Civic Signal',1],
  home:['Juniper Bay','Bridge Lantern',.79],
  canada:['Lake Pine','Ferry Labs',.86],
  europe:['Nordhavn','Cirrus Works',.82],
  asia:['Harbour East','Tidal Logic',.94],
  pacific:['Southern Sound','Kea Systems',.87],
};
export const regionalSalary=(salary,region='us')=>Math.round(salary*(sites[region]?.[2]??1)/1000)*1000;
export const regionsFor=s=>Object.keys(destinations).filter(id=>id!=='home'||s.player.profile.international);
export const boardSearch=s=>s.jobs?.track==='tenure_track' && !s.jobs.faculty &&
  (s.jobs.apps||[]).some(a=>a.track==='tenure_track');
export function searchLanes(s) {
  const plan=past(s,'searchPlan');
  if(!plan) return [];
  const main=industryTracks.includes(plan.key)?'industry':plan.key==='postdoc'?'postdoc':'faculty';
  const lanes=plan.choice==='all'?[main,...['faculty','postdoc','industry'].filter(l=>l!==main)]:
    plan.choice==='focus'?[main]:[main,plan.choice];
  if(past(s,'shortlist')?.choice==='labs') lanes.push('postdoc');
  return lanes;
}
export const facultySearch=s=>s.jobs?.track==='tenure_track' ||
  (s.jobs?.track!=='teaching_faculty' && searchLanes(s).includes('faculty'));
export function disputedOffer(s) {
  const clock=past(s,'clock');
  if(clock?.result!=='refused' || past(s,'refusal') || s.grad?.settled) return;
  return [s.jobs.regional,...(s.jobs.searches||[]),...(s.jobs.apps||[])].find(o=>o?.stage==='offer' &&
    o.employerId===clock.ref && !(s.month>o.startBy));
}
const monthsOnContract=[12,24,36];
// "months" in the employer catalog is paid months per year, not the
// contract length. Show this same term before and after signing.
export function postdocTerm(s,offer) {
  if((offer?.kind||offer?.track)!=='postdoc' || s.journey?.searchFrom==null) return;
  return offer.term ?? employers.find(e=>e.id===offer.employerId)?.term ?? 24;
}
const calendarMonth=(n,s)=>Number.isSafeInteger(n) && n>=0 && n<=s.month;
function validSearch(s,a) {
  if(!a || typeof a.employerId!=='string' || typeof a.orgName!=='string' || !a.orgName ||
      !Number.isFinite(a.salary) || a.salary<=0 || !calendarMonth(a.month,s)) return false;
  const pd=a.track==='postdoc';
  const region=past(s,'region')?.choice;
  if(!regionsFor(s).includes(region) || (a.region!==undefined && a.region!==region)) return false;
  if(pd) {
    if(!['pd-research','pd-frontier','pd-regional'].includes(a.employerId) ||
       !monthsOnContract.includes(a.term) || !a.region) return false;
  } else if(!industryTracks.includes(a.track) || !employers.some(e=>e.id===a.employerId && e.track===a.track)) return false;

  const pages=s.journey.pages;
  const filed=pages.find(p=>p.kind===(pd?'labList':'companyList') && p.choice===a.employerId);
  const call=pages.find(p=>p.kind===(pd?'labCall':'companyCall') && p.key===a.employerId);
  if(!filed || filed.month!==a.month || a.due!==a.month+(pd?1:2)) return false;
  if(a.stage==='interview') return !call && a.resolved===undefined;
  if(!call || !calendarMonth(a.resolved,s) || call.month<a.month) return false;
  // Expiry starts the two-month wait for a new application. The original
  // interview date stays on the page even as resolved moves to that week.
  if(a.stage==='expired'?a.resolved<=a.startBy:call.month!==a.resolved) return false;
  if(call.result==='rejected' || call.result==='withdrawn') return a.stage===call.result;
  return call.result==='offer' && ['offer','expired','withdrawn'].includes(a.stage) && a.kind===a.track &&
    Number.isSafeInteger(a.startBy) && a.startBy>=call.month &&
    Number.isSafeInteger(a.deadlineMonth) && a.deadlineMonth>=call.month;
}

function validPostdoc(s) {
  const pd=s.jobs.postdoc;
  const project=past(s,'pdProject'),sign=past(s,'pdSign');
  if(!project) return !sign && pd==null;
  const first=pd?.first||s.jobs.taken;
  if(first?.kind!=='postdoc' || !monthsOnContract.includes(first.term) ||
     !['publish','demo','team'].includes(project.choice) || !Number.isSafeInteger(project.valueAdded) ||
     project.valueAdded<0 || project.valueAdded>first.term/12) return false;
  if(!sign) return !pd && s.jobs.chosen==='postdoc';
  if(!pd || pd.first?.kind!=='postdoc' || typeof pd.first.name!=='string' ||
      pd.months!==first.term || sign.value!==pd.months/12 || pd.published!==project.valueAdded ||
      pd.choice!==sign.choice || !Array.isArray(pd.offers) || ![1,2].includes(pd.offers.length) ||
      !pd.offers.every(o=>o && typeof o.name==='string' && Number.isFinite(o.salary) && o.salary>0 &&
        employers.some(e=>e.id===o.employerId && e.track===o.kind))) return false;
  if(pd.choice==='continue') return s.jobs.chosen==='unplaced';
  return pd.offers.some(o=>o.employerId===pd.choice && o.kind===s.jobs.chosen && s.jobs.taken?.employerId===o.employerId);
}

export function validPlacement(s) {
  if(!validPostdoc(s)) return false;
  const rows=s.jobs.searches;
  if(rows!==undefined && (!Array.isArray(rows) || rows.length>4 || s.journey?.searchFrom==null ||
      !past(s,'searchPlan') || !rows.every(a=>validSearch(s,a)) ||
      new Set(rows.map(a=>a.employerId)).size!==rows.length)) return false;
  const o=s.jobs.regional;
  if(o==null) return true;
  if(!regionsFor(s).includes(o.region)) return false;
  if(o.stage==='rejected') return Array.isArray(o.missing) && o.missing.every(id=>typeof id==='string');
  return ['offer','expired','withdrawn'].includes(o.stage) && pathways.includes(o.kind) &&
    o.track===o.kind && o.employerId==='placement-'+o.region+'-'+o.kind &&
    typeof o.orgName==='string' && typeof o.referred==='boolean' &&
    (!o.referred || typeof o.advisorId==='string') && Number.isFinite(o.salary) && o.salary>=0 &&
    [o.month,o.deadlineMonth,o.startBy].every(n=>Number.isSafeInteger(n) && n>=0) &&
    o.month<=s.month && o.month<=o.deadlineMonth && o.month<=o.startBy;
}
export const canRefer=s=>s.flags.withheldBy!==s.advisor.id && s.advisor.connections>=68 && connection(s)>=66 && s.relationship.trust>=60 &&
  !(s.letters?.asked||[]).some(l=>l.advisorId===s.advisor.id && l.status==='no');
export const careerPath=s=>academicTracks.includes(s.jobs?.track)?'academic':industryTracks.includes(s.jobs?.track)?'industry':
  past(s,'direction')?.choice;
export const hasReferral=s=>took(s,'referral','call') && past(s,'referral')?.ref===s.advisor?.id && s.flags.withheldBy!==s.advisor?.id;
export const contactWith=s=> (s.contacts||[]).filter(c=>c.status==='active' && c.regard>=42);

export function placementGoals(s) {
  const path=careerPath(s);
  if(!['academic','industry'].includes(path)) return [];
  const track=s.jobs.track;
  const academic=path==='academic';
  const base=(id,have,need=1)=>({id,have:Number(have),need,met:Number(have)>=need});
  const routed=past(s,'package')?.ref===path;
  const contacts=contactWith(s);
  if(academic) {
    const confirmed=(s.letters?.asked||[]).filter(l=>l.status==='yes');
    const enough=supervisorSigned(s,confirmed) && confirmed.length>=LETTERS_REQUIRED;
    const external=hasReferral(s) || confirmed.some(l=>l.kind==='collaborator' && l.reach>=2) ||
      contacts.some(c=>c.kind==='prof' && (c.regard>62 || c.letter==='yes')) || s.counts.collabPapers>0;
    // The student can observe a relationship and a promise to recommend them,
    // but never read a confidential letter or see the reviewer's hidden score.
    const active=confirmed.find(l=>l.kind==='advisor' && l.advisorId===s.advisor.id);
    const grant=past(s,'fund');
    const named=grant?.ref===s.advisor.id && grant.choice==='help' && grant.result==='won';
    const target=track==='postdoc'?42:track==='teaching_faculty'?50:66;
    const backing=connection(s);
    const support=active?.register==='warm' || (s.flags.withheldBy!==s.advisor.id && (hasReferral(s) || backing+(named?12:0)>=target));
    const teaching=took(s,'portfolio','teach') && (took(s,'evaluation','hours') || took(s,'evaluation','rubric') || s.player.skills.teaching>=65);
    return [
      base('portfolio',routed || !!past(s,'portfolio')),
      {...base('letters',confirmed.length,LETTERS_REQUIRED),met:enough},
      {...base('support',backing,target),met:support},
      base('colleague',external),
      track==='teaching_faculty'?{...base('classes',s.counts.taSemesters||0,2),met:teaching || s.counts.taSemesters>=2}:
        base('profile',exposure(s),track==='postdoc'?44:82),
    ];
  }
  return [
    base('cv',routed || took(s,'practice','resume')),
    base('coding',took(s,'practice','problems') || (routed && took(s,'package','polish')) || s.player.skills.coding>=67),
    base('alumni',hasReferral(s) || !!s.counts.internships || contacts.some(c=>c.kind==='researcher') || took(s,'joint','intro')),
    base('career',Math.round(s.career),track==='industry_research'?64:53),
  ];
}

const rolesPay={tenure_track:105000,teaching_faculty:82000,postdoc:68000,industry_research:165000,product_eng:147000};
export function placement(s,kind=s.jobs.track) {
  const region=past(s,'region').choice;
  const academic=academicTracks.includes(kind);
  const [university,company]=sites[region];
  const salary=regionalSalary(rolesPay[kind],region);
  const referred=kind===s.jobs.track && hasReferral(s);
  const expires=s.month+2;
  return {kind,track:kind,region,stage:'offer',employerId:'placement-'+region+'-'+kind,
    deadlineMonth:expires,startBy:Math.max(s.month+7,63),month:s.month,orgName:academic?university+' University':company,
    salary,months:12,prestige:academic?75:65,permanence:kind==='postdoc'?0:kind==='teaching_faculty'?1:2,
    ceiling:5,referred,advisorId:referred?s.advisor.id:null};
}

export function placementView(s,o) {
  const line=pair=>say(s,'',{pair});
  const region=line(destinations[o.region]);
  const name=companyName(o.orgName)+' · '+region;
  const note=o.term?[`Funding for ${o.term} months. Ask who writes the next grant.`,`经费能发 ${o.term} 个月。记得问下一笔基金谁来写。`]:o.referred?['Your advisor’s former student will be on the other end of the weekly call.',
    '每周的例会上，电话另一端坐着导师以前的学生。']:
    ['They accepted your start date. They would like the final diploma by then.',
      '对方接受了你的入职日期，希望届时也能见到你的毕业证。'];
  return {...o,name,org:line(roles[o.kind]),where:region,catch:line(note),hook:line(note)};
}

export const timelyOffers=s=>[s.jobs?.regional,...(s.jobs?.searches||[]),...(s.jobs?.apps||[])]
  .filter(a=>a?.stage==='offer' && (a.deadlineMonth??99)>=s.month);
