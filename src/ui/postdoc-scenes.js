import { tr,local,chapter } from './reader-text.js';
import { companyName } from '../i18n/companies.js';
import { roles } from '../data/placements.js';
import { past } from '../data/degree.js';
import { money } from './helpers.js';

const stages={
  pdProject:['The contract has an end date','合同有到期日'],
  pdSign:['Where to after the postdoc?','出站后去哪儿？'],
};
export const postdocTitle=p=>local(stages[p.kind]);
export function postdocView(s,scene) {
  const {kind,info:b}=scene;
  const title=postdocTitle(scene),n=b.term/12;
  const label=tr(n+'-year postdoc',n+' 年博后');
  if(kind==='pdProject') return chapter('lab',title,tr(
    'Your PI has a five-year plan. Your funding covers '+b.term+' months. Which project gets your mornings?',
    '新老板展示了五年规划。你的工资只批了 '+b.term+' 个月。打算把精力放在哪儿？'),{
    publish:[tr('Lead a paper of my own','带头做自己的课题'),tr('More time to publish','多留时间发论文')],
    demo:[tr('Build a demo another team can use','做个能交给别组用的原型'),tr('Bring it to company interviews','企业面试可以带去演示')],
    team:[tr('Mentor a student on a joint paper','带学生一起发论文'),tr('Practice running a lab','攒带组经验')],
  },label+' · '+companyName(s.jobs.taken.name));
  const jobs=Object.fromEntries(b.offers.map(o=>[o.employerId,[companyName(o.name),
    (local(roles[o.kind])||tr('Research software engineer','科研软件工程师'))+' · '+money(o.salary)]]));
  jobs.continue=tr('Decline and keep looking','谢绝录用，继续找');
  const bridge=b.offers[0].kind==='soft_money';
  const credit=b.patent===2?tr('Your patent helped on the industry side. ','授权专利给企业申请加了分。'):
    b.patent?tr('Your patent application is still pending. ','专利申请还在审。'):'';
  const record=tr('You leave with '+b.papers+(b.papers===1?' paper':' papers')+', '+b.published+' from the postdoc. ',
    '博后新发 '+b.published+' 篇，累计 '+b.papers+' 篇。');
  const lastDay={
    publish:tr('Your badge expires Friday. The 8 a.m. meeting repeats forever.',
      '工牌周五到期。早八组会勾的是“永不结束”。'),
    demo:tr('You hand in your keys. Another lab asks if your demo comes with lifetime support.',
      '你刚交完钥匙，隔壁组问原型能不能终身保修。'),
    team:tr('Your student sends Figure 3. You open it twice. There’s nothing to fix.',
      '学生发来图三。你看了两遍，居然没什么要改的。'),
  }[past(s,'pdProject')?.choice];
  const body=bridge?tr('Neither search worked out. A campus software group has an opening maintaining the code you used.',
    '教职和企业都没拿到录用。校内有个科研软件岗，维护你用过的工具。'):
    lastDay||tr('The lab needs its keys back Friday.','周五要交还实验室钥匙。');
  return chapter('letter',title,record+(bridge?'':credit)+body,jobs,label);
}
