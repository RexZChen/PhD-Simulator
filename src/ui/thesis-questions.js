import { caseFor, onSlide } from '../data/thesis-story.js';
import { labelOf, numberOf, focusName } from './future-work.js';

// A committee member has a copy of the student's slide, including the
// status on the day. The second member still gets to ask about workload,
// the fourth study, an appendix or the limits promised at the qual.
export function slideQuestion(s,slide,again,ask) {
  const {prior,answer,contrast,links,shared,fit}=caseFor(s,slide);
  const [a,b,c]=onSlide(s,slide);
  const [x,y,z]=[a,b,c].map(p=>numberOf(s,p));
  if(slide.key==='proposal') {
    const axis=slide.lens;
    const topic=[0,1].map(i=>focusName(s,slide.plan,axis,i));
    const [en,zh]=topic;
    const question=[
      [`“Why ${en}? What would carry over from ${z}?”`,`“为什么换成${zh}？${z} 的哪条结论能沿用？”`],
      [`“${en} wasn’t the focus of ${z}. What do you expect will break?”`,
        `“${z} 没重点讲${zh}。你觉得哪一步会出问题？”`],
      [`“You want to use ${en}. What could that tell us beyond ${z}?”`,
        `“你打算改用${zh}。比起 ${z}，能多看出什么？”`],
    ][axis];
    const line=again?[`“Last time we asked where this ends. What would count as a result on ${z}?”`,
      `“上次我们问你做到哪儿算完。接着 ${z} 做，什么结果才算数？”`]:
      links.some(l=>l.type==='repeat')?[`“Two of those look identical. What changes after ${z}?”`,
        `“有两项看着一模一样。${z} 之后，你到底打算改哪一步？”`]:
      links.some(l=>l.type==='back')?[`“You showed the sequel first. How did we get from ${x} to ${z}?”`,
        `“你把后续研究放在前面。从 ${x} 到 ${z} 是怎么串起来的？”`]:
      links.every(l=>l.score<2)?[`“Three papers, one stapler. How does ${z} earn its place?”`,
        `“先别拿订书机。${z} 和前两篇有什么关系？”`]:question;
    const compare=again?['Write down a test and a stopping rule','写明测试方法和停止条件']:
      line!==question?[`Map each paper to the question behind ${z}`,`逐篇说明它们怎么引出 ${z} 的问题`]:
      [['Repeat the old test on both subjects','让两个对象做同一项测试'],
        ['Run the same test with and without that condition','做两组对照，只改这个条件'],
        ['Measure the same cases both ways','用两种方法测同一批样本']][axis];
    return ask(0,line,compare,
      ['Drop the broad claim and test one case first','缩小结论范围，先测一个案例'],
      ['Promise all three papers by December','保证年底前把三篇都做完']);
  }
  if(again) return ask(2,
    [`“Last time, we circled ${z}. What changed?”`,`“上次我们在 ${z} 这里画了个圈。具体改了什么？”`],
    ['Put the old and new claims side by side','把修改前后的结论放在一起对比'],
    ['Show the part I still can’t explain','指出到现在还解释不了的部分'],
    ['Start from slide one again','再从第一页开始念']);
  if(prior && !answer) {
    const n=labelOf(s,prior.ids[2]);
    const [en,zh]=[0,1].map(i=>focusName(s,prior.plan,prior.lens,i));
    return ask(2,
      [`“I kept your proposal. What happened to ${en} after ${n}?”`,
        `“我留着你的开题报告。${n} 之后说要做的${zh}呢？”`],
      [`Show why I switched to the question in ${z}`,`解释为什么改做 ${z} 里的问题`],
      ['Name the test I still owe them','承认还有哪一步没验证'],
      ['Point to the Future Work slide','又把它放回“未来工作”']);
  }
  if(answer && !slide.ids.includes(answer.id)) {
    const n=numberOf(s,answer);
    return ask(2,
      [`“Why did ${n}, the one study you promised, end up in the backup slides?”`,
        `“开题特意提过的 ${n}，怎么塞进备用页了？”`],
      [`Pull up ${n} and compare it with ${z}`,`调出 ${n}，和 ${z} 并排比较`],
      ['Explain why I left it out of the main talk','说明为什么没把它放在主线上'],
      ['Blame the department’s time limit','说是系里给的时间太短']);
  }
  const pending=slide.ids.find(id=>slide.pending.includes(id));
  if(pending) {
    const n=labelOf(s,pending);
    return ask(2,
      [`“${n} is under review. If the email starts with ‘We regret,’ what still holds?”`,
        `“${n} 还在审。要是明天收到拒信，哪条结论还站得住？”`],
      ['Separate accepted evidence from the new finding','分开讲已录用的证据和在审的新发现'],
      ['Limit my claim to the published work','只保留已录用论文支持的结论'],
      ['“Can we vote before I check?”','“咱们能先投票再查邮箱吗？”']);
  }
  if(contrast && slide.lens!==2) {
    const [i,j]=contrast.map(p=>numberOf(s,p));
    return ask(2,
      [`“${i} and ${j} give different answers. Which one goes in the abstract?”`,
        `“${i} 跟 ${j} 结果不同。摘要里写哪一个？”`],
      ['Report both, with the conditions for each','两个都写，标清各自成立的条件'],
      ['Narrow the claim to the better tested case','只写证据更充分的那一组'],
      ['“Whichever one gets cited more.”','“看哪篇引用更多。”']);
  }
  if(answer) {
    const n=numberOf(s,answer);
    return ask(2,
      [`“Here’s your original slide. Did ${n} actually answer that question?”`,
        `“我把你开题的第一页带来了。${n} 真把这个问题答完了吗？”`],
      ['Put the original prediction beside the new figure','把原先的预测和新图并排放'],
      ['Point out the one case still untested','指出哪种情况还没测过'],
      ['“Well, we got a paper out of it.”','“反正又发了一篇。”']);
  }
  return ask(2,fit && shared!==undefined?
    [`“${x}, ${y}, ${z}. Three studies. What stayed the same?”`,`“${x}、${y}、${z}，三篇里什么没变？”`]:
    [`“Take out ${y}. Do you still need both ${x} and ${z}?”`,
      `“先把 ${y} 拿掉。${x} 和 ${z} 还有必要都留着吗？”`],
  ['Show which comparison needs all three','指出哪组比较少一篇都做不了'],
  ['Say which paper could go in the appendix','指出哪篇可以挪到附录'],
  ['“The binding is already paid for.”','“装订费已经交了。”']);
}
