import { tr,local,chapter,prof } from './reader-text.js';
import { negotiating, openQuestion } from '../data/defense-talk.js';

export function promiseName(kind) {
  return local({
    evaluation:['Two reviews, one class','同一门课，两条评价'],
    minutes:['Before they wipe the board','白板擦掉之前'],
    signature:['One empty box','还差一个签名'],
  }[kind]);
}

export function promiseView(s,{kind,info:b}) {
  const title=promiseName(kind);
  if(kind==='evaluation') return chapter('lab',title,tr(
    '★★★★★ “I owe the TA my degree.”\n★ “Does this class even have a TA?”\nYour only office hour overlaps the dining hall shift.',
    '★★★★★ “这门课全靠助教。”\n★ “从来找不到助教。”\n你的答疑时间刚好撞上了食堂的晚班。'),{
      hours:tr('Hold evening office hours after the shift','加一场晚班结束后的答疑'),
      rubric:tr('Post worked examples and the grading rubric','把例题和评分标准整理出来'),
      close:tr('Put off grading to finish my paper','晚点再改卷子，先写完论文'),
    },tr('Anonymous course reviews','匿名评教'));
  if(kind==='minutes') return chapter('office',title,openQuestion(s)?
    tr('“We’ll settle the paper count before you schedule your defense.” Everyone nods. The minutes say “Good discussion.”',
      '“约答辩前，咱俩再谈篇数。”全场点头。会议纪要上写着“讨论充分”。'):
    s.journey?.objectives?tr(
      '“Finish the '+b.need+' studies we agreed on. Then we schedule your defense.” The minutes say “Good discussion.”',
      '“开题的 '+b.need+' 项，按之前谈好的条件交齐，就约答辩。”会议纪要只写了“讨论充分”。'):
    negotiating(s)?tr(
      'Your advisor writes your agreement on the board. “'+b.need+' first-author acceptances, approved dissertation, then we schedule your defense.” The minutes say “Good discussion.”',
      '导师把你俩的约定写上白板。“你当一作的论文录用 '+b.need+' 篇，毕业论文获批，就约答辩。”会议纪要只写了“讨论充分”。'):tr(
    '“Once you have '+b.need+' first-author papers and an approved dissertation, we can schedule the defense.” Everyone nods. The minutes say “Good discussion.”',
    '“你当一作的论文录用 '+b.need+' 篇，毕业论文获批，就能约答辩。”全场点头。会议纪要上写着“讨论充分”。'),{
      mail:tr('Get email confirmation from my PI','发邮件请导师确认毕业条件'),
      copy:[tr('Ask the chair to put the terms in the minutes','请主任把毕业条件补进会议记录'),tr('Give everyone a written record','全体委员都能看到，导师可能介意')],
      verbal:tr('Trust them to remember','相信口头约定，不再补手续'),
    },tr('After the proposal','开题会后'));
  const line=b.wait?tr('“Submit the joint follow-up first.” Your coauthor has had the draft for six weeks. The department already approved your dissertation.',
    '“先把合作的续篇投出去。”稿子在合作者手里躺了六周。毕业论文倒是已经批了。'):
    tr('“Could you finish one more paper before we set a defense date?” Your dissertation is approved. The room reservation still needs a signature.',
      '“约答辩前，再写完一篇行吗？”毕业论文已经获批。订会议室的表还差一个签名。');
  const label={
    record:tr('Forward the signed minutes','转发签过字的会议纪要'),
    sent:tr('Forward my PI the unanswered email','转发当初的确认邮件'),
    ally:tr('Bring the professor who read my draft','请读过稿子的教授来帮忙'),
    alone:tr('Ask the chair to intervene','私下请主任帮忙协调'),
  }[b.file];
  return chapter('lab',title,line,{
    record:label,coauthor:tr('Ask my coauthor what’s holding up the draft','直接问合作者，还缺什么'),
    handover:tr('Offer to hand off the project','提出把项目交接给学弟学妹'),
    agree:[tr('Finish it myself','自己接下这篇论文'),tr('Up to six more months','答辩最多晚半年')],
  },prof(s.advisor));
}
