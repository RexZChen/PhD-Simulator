import { chapter, tr, local } from './reader-text.js';

const titles={
  digits:['Ten digits','只能填十位'],
  badge:['Two copies of you','系统里有两个我'],
  supplier:['Dear supplier','供应商您好'],
};

export const paperworkName=p=>p?.kind==='paperwork'?local(titles[p.key]):'';

export function paperworkView(s,scene) {
  const title=paperworkName(scene);
  const cost=n=>s.player.stats.money<n?tr(`$${n} · shortfall goes on your card`,`$${n} · 不足的部分刷信用卡`):`$${n}`;
  switch(scene.key) {
    case 'digits': {
      const name=scene.info?.friend;
      const labels={
        desk:tr('Take the paper form across campus','带着纸质表格跑一趟国际处'),
        hold:tr('Stay on hold while you work','打电话排队等接通，开免提干活'),
      };
      if(name) labels.friend=[tr(`Ask ${name} over coffee`,`请 ${name} 喝咖啡，问问愿不愿当联系人`),cost(5)];
      return chapter('lab',title,tr(
        'The international office wants an emergency contact. You enter the number back home, country code and all. When you reopen the form, the last few digits are gone.',
        '国际处催你更新紧急联系人。填好家里的电话，带上国家区号，点保存。再打开，号码末尾少了几位。'),
      labels,tr('Emergency contact','紧急联系人'));
    }
    case 'badge': return chapter('campus',title,tr(
      'The international office put your family name first. Card Services put it last. One account has access to the lab. Your card is linked to the other one.',
      '刷卡，嘀，门没开。国际处录姓名时把姓放在前面，校园卡中心放在后面。两个账号，一个有门禁，另一个绑着你手里的卡。'),{
      queue:[tr('Have the accounts merged on Friday','周五去排队合并账号'),tr('Free · allow half a day','免费 · 得空出半天')],
      rush:[tr('Get the right card printed now','当场补一张能用的卡'),cost(18)],
    },tr('Card services','校园卡中心'));
    case 'supplier': return chapter('lab',title,tr(
      'You earn $50 for a ten-minute Q&A with new international students. Finance sends a sixteen-page overseas vendor form. “When was your company founded?”',
      '国际处请你给新生答疑，讲了十分钟，酬金五十美元。财务发来十六页《境外供应商登记表》。第一栏，贵公司成立于哪一年？'),{
      claim:[tr('Take the form to Accounts Payable','带表格去财务处领钱'),tr('One morning · +$50','花一上午 · +$50')],
      pass:tr('Call it volunteering. Sleep in.','不领这 50 美元，明早多睡会儿'),
    },tr('Accounts Payable','财务处'));
  }
}
