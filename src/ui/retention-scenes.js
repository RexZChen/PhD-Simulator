import { chapter, local, prof, tr } from './reader-text.js';
import { lastName } from '../engine/state.js';
import { negotiating, openQuestion } from '../data/defense-talk.js';

export function retentionName() {
  return tr('Already on the roster','下学期排班表');
}

const ties={
  ally:['You’ve worked together','一起做过研究'],
  mentor:['Knows your work well','熟悉你的研究'],
  reader:['Caught the sign error on p. 12','记得第十二页的负号'],
  course:['You’ve met outside class','课外打过交道'],
  star:['Famous. Hard to reach.','名气很大，跟你不熟'],
  stranger:['You’ve barely met','只见过一两面'],
};

export function retentionView(s,{info}) {
  const {chair,grant,signed,have,need}=info;
  const count=s.journey?.objectives?tr(`Work since the proposal · ${have}/${need}`,`开题后完成 · ${have}/${need} 项`):
    openQuestion(s)?tr(`First-author acceptances · ${have}`,`主导论文录用 · ${have} 篇`):
    negotiating(s)?tr(`Advisor agreement · ${have}/${need} first-author acceptances`,`与导师约好 · 主导录用 ${have}/${need} 篇`):
    tr(`First-author acceptances · ${have}/${need}`,`主导论文录用 · ${have}/${need} 篇`);
  const reason=grant?tr(
    'Your PI opens the grant you helped win. “Stay another semester? Otherwise I have to explain to the program officer why we’re under budget.”',
    '导师翻出你帮忙申请到的经费。“预算里有你。再留一学期吧，不然这笔钱为什么省下来了，还得写说明。”'):
    tr('“They need to learn to get by without you. Could you stay one more semester?” You check the training schedule. You’re listed as your own backup.',
      '“得让新人学会不靠你。再留一学期吧？”\n你看了看培训排班表。主讲是你，替补也是你。');
  const labels={
    handover:signed?[tr('Send the signed minutes','附上签过字的纪要，只留时间交接'),
      tr('One month to train your replacement','答辩晚 1 个月，你带新人')]:
      [tr('Set a handoff date','把交接期限写下来'),tr('Three months to train your replacement','答辩晚 3 个月，你带新人')],
    stay:[tr('Agree to stay another semester','答应再留一学期'),
      tr('Six more months · could lose my job offer','答辩晚 6 个月，入职未必等得起')],
  };
  if(chair) {
    const name=lastName(chair.name);
    labels.chair=[tr(`Ask Prof. ${name} to chair instead`,`绕过导师，请 ${name} 老师主持答辩`),
      local(ties[chair.tie])+tr(' · Risk a six-month delay and my PI’s letter','。不成就晚半年，导师可能拒写新推荐信')];
  }
  return chapter('office',retentionName(),count+'\n'+reason,labels,prof(s.advisor));
}
