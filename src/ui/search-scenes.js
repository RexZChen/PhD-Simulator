import { tr,local,chapter } from './reader-text.js';
import { roles } from '../data/placements.js';
import { shortLabel } from '../data/calendar.js';
import { companyName, companyText } from '../i18n/companies.js';
import { postdocRecord } from '../engine/postdoc-search.js';

const names={
  searchPlan:['What else are you applying for?','这轮还想投哪儿？'],
  labList:['Email a PI','联系博后导师'],
  companyList:['Pick a team to interview with','挑一家投简历'],
  labCall:['The postdoc interview','博后面试'],
  companyCall:['Technical interview','技术面试'],
  startDate:['Can you start on time?','能按时入职吗？'],
};
export const searchTitle=p=>local(names[p.kind]);
const lines={faculty:['faculty jobs','教职'],postdoc:['postdocs','博后'],industry:['industry jobs','业界']};
export function searchView(s,scene) {
  const {kind,info:b}=scene;
  const title=searchTitle(scene);
  if(kind==='searchPlan') {
    const role=tr(({tenure_track:'tenure-track jobs',teaching_faculty:'teaching jobs',postdoc:'postdocs',
      industry_research:'industry research jobs',product_eng:'engineering jobs'})[scene.key],local(roles[scene.key]));
    const labels={all:[tr('Apply for all three','教职、博后和业界一起投'),tr('Energy −4 · Stress +2','精力 −4 · 压力 +2')]};
    for(const id of b.add) labels[id]=[tr('Also apply for ','加投')+local(lines[id]),tr('Energy −2 · Stress +1','精力 −2 · 压力 +1')];
    labels.focus=tr('Stick to ','这轮只投')+role;
    return chapter('lab',title,tr(
      'You’re starting with '+role+'. Interview in parallel and compare offers at graduation. Your advisor calls this “keeping an open mind” and requests three versions of your CV.',
      '先投'+role+'。还可以同时跑其他面试，毕业时再挑录用。导师表示支持，让你今晚交三版简历。'),labels,
      tr('Hiring season','招聘季'));
  }
  if(kind==='startDate') {
    const deadline=shortLabel(b.startBy,s);
    const employer=companyName(b.orgName);
    const n=1+b.others.length;
    const notice=tr(employer+' needs your degree by '+deadline+'. ',employer+' 要你在 '+deadline+' 前拿到学位。');
    const names=b.others.map(a=>companyName(a.orgName)+' · '+shortLabel(a.startBy,s)).join(tr(', ','，'));
    const context=n>1?tr('You can use the same letter to ask for a later start at '+names+'.',
      '同一份证明也能用于申请推迟入职。其他期限还有 '+names+'。'):
      tr('The grad school will certify a graduation date once you graduate.',
        '研究生院回复，毕业后就能开具预计毕业时间证明。');
    const labels={
      extend:[n>1?tr('Ask only '+employer+' to wait','只向 '+employer+' 申请延期'):
        tr('Ask to start after graduation','商量毕业后再入职'),tr('Stress +3','压力 +3')],
      keep:n>1?[tr('Keep '+employer+'’s date','保留 '+employer+' 的入职日期'),
        tr('Miss it and lose this offer','赶不上就失去这份录用')]:
        tr('Keep the date and risk losing this offer','保留原日期，赶不上就失去这份录用'),
      withdraw:n>1?tr('Decline only '+employer+'’s offer','只谢绝 '+employer):tr('Decline this offer','谢绝这份录用'),
    };
    if(n>1) labels.extendAll=[tr('Ask all '+n+' to wait for my degree','一起申请延期，'+n+' 家都等毕业再入职'),
      tr('Stress +','压力 +')+(3*n)];
    return chapter('letter',title,notice+context,labels,local(roles[b.kind])+' · '+deadline);
  }
  if(kind==='labList'||kind==='companyList') {
    const lab=kind==='labList';
    const {papers,helped,funded}=postdocRecord(s);
    const status=b.retry?b.retry.stage==='expired'?tr('The last offer expired. ','上一份录用过期了。'):
      b.retry.stage==='withdrawn'?tr('You withdrew from the first search. You can try another opening. ','你退出了上一次申请，还可以换一家。'):
      tr('The first interview didn’t pan out. ','上一次面试没过。'):'';
    const credit=helped?tr(' Mention the grant proposal you helped write, even if it didn’t get funded.','帮导师写过基金，没中也可以写进邮件。'):
      funded?tr(' Mention the funding you won.','别忘了写上自己申请到的资助。'):'';
    const body=lab?tr('Your CV lists '+papers+(papers===1?' accepted paper.':' accepted papers.')+' Which lab gets your email?'+credit,
      '简历上有 '+papers+' 篇已录用论文。先给哪位教授发邮件？'+credit):
      tr('Pick a team for a technical interview. You can still take other calls. All listings show annual base pay.',
        '选一个团队投简历，接下来有技术面试。下方列的是年薪，不含奖金。其他申请照常进行。');
    const labels=Object.fromEntries(b.leads.map(l=>[l.id,lab?
      [tr('Apply to ','申请 ')+companyName(l.org),local(l.pi)+' · '+local(l.detail)]:
      [companyText(local(l.label)),local(l.detail)]]));
    labels.skip=lab?tr('Skip postdocs this season','这轮不投博后'):tr('Skip company interviews this season','这轮不投企业岗');
    return chapter('lab',title,status+body,labels,lab?tr('Postdoctoral openings','博后招聘'):tr('Hiring managers','企业招聘'));
  }
  const {lead}=b;
  const labels=Object.fromEntries(lead.answers.map(a=>[a.id,[local(a.label),local(a.detail)]]));
  labels.withdraw=tr('Withdraw this application','撤回这份申请');
  return chapter('vroom',title,local(lead.question),labels,companyText(local(lead.label)));
}
