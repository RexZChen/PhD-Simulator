import { tr, local } from './reader-text.js';
import { onSlide, caseFor, linkBetween } from '../data/thesis-story.js';
import { followAxis, observation } from '../data/future-work.js';
import { finding } from '../data/loose-ends.js';
import { pitchCards } from '../data/topic-cards.js';
import { cardName, labelOf, numberOf, planQuestion, testLabel } from './future-work.js';

const questions={
  robotics:['When can a robot hold on?','机器人什么时候才抓得稳？'],
  ml:['When does the new model actually win?','新模型到底在什么情况下能赢？'],
  nlp:['What does it take to get the tone right?','怎样才听得懂一句话的语气？'],
  systems:['Which requests miss the deadline?','哪种请求最容易超时？'],
  theory:['When does a change to the graph change the answer?','图变一点，答案也会变吗？'],
  hci:['Who actually saves time?','操作变快了，谁省了时间？'],
};

export const stripOf=(s,slide)=>slide.ids.map(id=>labelOf(s,id)).join(' → ');
export function conclusionLabels(s,slide) {
  const {answer,prior,contrast}=caseFor(s,slide);
  return [
    tr('Stick to what holds up','只讲共同点'),
    contrast?tr('Show the plot twist','讲翻车现场'):tr('Admit the limits','承认局限'),
    answer?tr('Show I kept my word','交开题时的作业'):prior?tr('Admit I changed topics','坦白中途改题'):tr('Tell it in order','按顺序讲'),
  ];
}

export function researchQuestion(s,slide) {
  const papers=onSlide(s,slide);
  const {shared}=caseFor(s,slide);
  const topic=s.player.profile.topic;
  if(!papers.every(p=>p.topic===topic)) return tr('What carries over to another field?','换个领域，什么还能用？');
  if(shared===undefined) return local(questions[topic]);
  const word=cardName(topic,papers[0].pitch,shared);
  if(shared===1) {
    const b=pitchCards(topic,papers[0].pitch)[1];
    return tr(local(questions[topic])+' A closer look at '+word.toLowerCase(),b.context+'，'+questions[topic][1]);
  }
  if(shared===2) return tr('What can '+word.toLowerCase()+' actually tell us?',word+'究竟能说明什么？');
  return tr('Where do '+word.toLowerCase()+' fall short?',word+'到底卡在哪一步？');
}

export function linkLine(s,a,b) {
  const link=linkBetween(a,b);
  const topic=s.player.profile.topic;
  if(link.type==='direct' || link.type==='test') {
    const axis=link.axis??followAxis(s,a,b.pitch.slice(0,3));
    if(!a.pitch) return tr('Take up the open question','接着上篇没答完的问题')+' · '+testLabel(s,b.pitch,axis);
    const before=cardName(a.topic,a.pitch,axis),after=cardName(b.topic,b.pitch,axis);
    return [tr('New subject','换对象'),tr('New condition','换条件'),tr('Second check','换方法复核')][axis]+' · '+before+' → '+after;
  }
  if(link.type==='shared') {
    const name=cardName(topic,a.pitch,link.axis);
    return tr('Keep '+name+' for comparison','保留「'+name+'」做对照');
  }
  if(link.type==='siblings') {
    const n=labelOf(s,b.fromPaper);
    return tr('Another way to check '+n,'回到 '+n+'，换个思路验证');
  }
  if(link.type==='back') return tr('Flash back to the original question','倒回去讲问题的来历');
  if(link.type==='repeat') return tr('Same test, different title','题目换了，实验没变');
  if(link.type==='switch') return tr('Try the idea in another field','把同一个问题带到另一个领域');
  return b.submissionHistory?.length>1?tr('Use the case that took a revision','拿返工过的那篇做比较'):
    tr('Put two separate tests side by side','两项独立研究，放在一起比');
}

export function comparedFinding(s,a,b) {
  if(!a?.pitch || !b.pitch || a.pitch[1]!==b.pitch[1] || observation(s,a)!==observation(s,b)) return local(finding(s,b));
  const n=numberOf(s,a);
  return [tr(`The same failure as ${n}.`,`和 ${n} 一样，还是没过。`),
    tr(`The same caveat as ${n}.`,`和 ${n} 一样，得看具体情况。`),
    tr(`The result in ${n} held up.`,`${n} 的结论在这里也成立。`)][observation(s,b)];
}

export function promiseStatus(s,slide) {
  const {answer,prior}=caseFor(s,slide);
  if(!prior) return '';
  const focus=testLabel(s,prior.plan,prior.lens);
  const place=!answer?tr('No match in the file','答辩材料里没找到这一项'):
    numberOf(s,answer)+' · '+(slide.pending.includes(answer.id)?tr('In review','在审'):tr('Accepted','已录用'));
  return tr('At my qual','开题约定')+' · '+labelOf(s,prior.ids[2])+' → '+focus+' · '+place;
}

// A plain-language claim that changes as studies are moved around. For
// independent papers we can argue a comparison, never a causal experiment.
export function lastLine(s,slide) {
  const {answer,prior,different,shared}=caseFor(s,slide);
  const [a,,c]=onSlide(s,slide);
  const start=numberOf(s,a),end=numberOf(s,c);
  if(slide.key==='proposal') {
    const goal=planQuestion(s,slide.plan);
    return tr(`Next I’ll ${goal[0].toLowerCase()}${goal.slice(1)}.`,`下一步，我想${goal}。`);
  }
  const pair=caseFor(s,slide).contrast;
  if(slide.lens===1) {
    if(pair) {
      const [x,y]=pair;
      const link=linkBetween(x,y);
      const axis=link.axis??(link.type==='direct'?followAxis(s,x,y.pitch.slice(0,3)):
        link.type==='back'?followAxis(s,y,x.pitch.slice(0,3)):-1);
      const left=local(finding(s,x)),right=local(finding(s,y));
      const tag=p=>axis<0 || link.type==='shared'?numberOf(s,p):cardName(p.topic,p.pitch,axis);
      return tr(`${tag(x)} — ${left} ${tag(y)} — ${right}`,`${tag(x)}这组，${left}换成${tag(y)}，${right}`);
    }
    return tr(`${end} sets the limit of what I tested. I still owe you an actual counterexample.`,
      `${end} 只能说明我测到了哪一步。真能推翻结论的反例，我还没找到。`);
  }
  if(slide.lens===0) {
    if(different) return tr('The studies don’t all agree. I’ll show the part they have in common.',
      '几篇的结果有出入。我只讲它们都支持的部分。');
    if(shared!==undefined) {
      const token=cardName(a.topic,a.pitch,shared);
      return tr(`From ${start} to ${end}, the pattern held for ${token.toLowerCase()}.`,
        `从 ${start} 到 ${end}，在「${token}」上看到的规律都一致。`);
    }
    return tr('These studies ask the same question. They tested it in different ways.',
      '几篇问的是同一个问题，各自用了不同的办法去验。');
  }
  if(answer) {
    const n=numberOf(s,answer);
    return (slide.pending.includes(answer.id)?tr(`${n} is still in review. Here’s what we saw. `,
      `${n} 还在审。现在我能说的是，`):tr(`${n} tested what I promised. `,`${n} 做了开题时答应的实验。`))+local(finding(s,answer));
  }
  if(prior) return tr(`I changed course. ${end} answers a different question. I’ll explain why.`,
    `后来我改了题。${end} 答的是另一个问题，我来讲为什么值得改。`);
  return tr(`I’ll put ${start} next to ${end} and show what changed along the way.`,
    `把 ${start} 和 ${end} 摆在一起，看看中间改了什么。`);
}

export function committeeNote(s,slide) {
  const {fit,links,answer,prior}=caseFor(s,slide);
  if(slide.key==='defense') {
    if(answer && !slide.ids.includes(answer.id)) return tr('Your promised study is on a backup slide. Bring '+numberOf(s,answer)+' forward?',
      '开题那篇藏在备用页里。要把 '+numberOf(s,answer)+' 调到前面吗？');
    if(prior && !answer && slide.lens!==2) return tr('They still have your proposal. Be ready to explain the detour.',
      '委员还留着开题报告。准备解释一下为什么改题。');
    if(slide.lens===0 && !fit) return tr('Do all three really say the same thing?', '这三篇真能得出同一个结论吗？');
    if(slide.lens===1 && !caseFor(s,slide).contrast) return tr('Which comparable results actually differ?', '有哪两项能直接比较，结果又不一样？');
  }
  if(links.every(l=>l.type==='direct')) return tr('Each paper answers a question the last one left open.', '每一篇都接住了前一篇没答完的问题。');
  if(links.some(l=>l.type==='repeat')) return tr('Same setup twice. What did that second test add?', '同样的实验做两次。第二次多知道了什么？');
  if(links.some(l=>l.type==='back')) return tr('You’re showing the follow-up first. Explain the flashback.', '你先讲了后续研究。记得交代为什么要倒叙。');
  if(links.some(l=>l.type==='siblings')) return tr('Two answers to one question. Put the figures on the same scale.', '同一个问题，两种答法。两张图的坐标轴记得对齐。');
  if(links.some(l=>l.score>=3)) return tr('One strong comparison. Lead with the change you made.', '有一组对照很清楚。开口先说你改了哪一步。');
  return tr('Separate projects? Tell us what makes the comparison fair.', '题目跨度挺大。先说清这几篇为什么能放在一起比。');
}
