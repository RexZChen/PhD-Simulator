import { temperament } from '../data/temperament.js';
import { esc } from './helpers.js';
import { chapter, local, tr } from './reader-text.js';

const stories={
  question:['Your favourite paper has a result you can’t reproduce. The author just replied, “Works on my machine.”',
    '你最喜欢的论文怎么都复现不了。作者回信了，“在我电脑上能跑。”'],
  build:['A friend tries your weekend project. Five minutes later, a screenshot arrives. You didn’t know that error message existed.',
    '朋友试用了你的周末小项目。五分钟后发来一张报错截图。你都不知道自己写过这句报错。'],
  teach:['A friend sends a screenshot of your tutorial. “I got the opposite result. Is that on the exam?”',
    '朋友照着你写的教程做了一遍，结果刚好相反。“这个也要考吗？”'],
};
const title=key=>key==='midnight'?tr('11:48 p.m.','夜里十一点四十八分'):tr('Three unread','三封未读');
const prompt=key=>tr('Why a PhD? · '+(key==='midnight'?2:3)+'/3','读博动机小测 · '+(key==='midnight'?2:3)+'/3');
export function temperView(s,{key}) {
  if(key==='midnight') {
    const why=s.journey.pages.find(p=>p.kind==='motivation').choice;
    return chapter('lab',title(key),local(stories[why])+tr(' Twelve minutes before bed.',' 离睡觉还有十二分钟。'),{
      rerun:tr('Find the smallest case that still fails','把数据删到刚好还能出错'),
      demo:tr('Send a version they can open in one click','打包一份，点开就能跑'),
      explain:tr('Call and compare screens line by line','开个语音，共享屏幕逐行对'),
      skip:tr('Use my first answer. Skip the quiz.','按第一题算，直接准备材料'),
    },prompt(key));
  }
  return chapter('chat',title(key),tr('Jump ahead five years. You’re packing up your desk. Which email would you print and take home?',
    '快进五年，明天交还工位。下面哪封邮件你想打出来带走？'),{
    user:tr('“Our night shift still uses your tool.”','“夜班那组到现在还在用你的工具。”'),
    student:tr('“I understood it. Now I teach it.”','“你那次讲完我就懂了。现在换我教。”'),
    correction:tr('“You were right. We fixed the paper.”','“你说得对。我们发更正了。”'),
  },prompt(key));
}
export const temperTitle=p=>title(p.key);
export function temperReceipt(s,p) {
  if(p.key==='midnight' && p.choice!=='skip') return local({
    rerun:['You get it down to three rows.','最后三行就能复现。'],
    demo:['Two clicks. Close enough.','打包完试了一下。两次点击，差不多。'],
    explain:['Both cursors stop on line 14.','两个人的光标同时停在第十四行。'],
  }[p.choice]);
  const type=temperament(s);
  return type?local(type.name)+' · '+local(type.line):'';
}
export function temperBadge(s,detail=false) {
  const type=temperament(s);
  if(!type) return '';
  const label=detail?local(type.line):tr('First project unlock','首个课题解锁');
  return `<div class="j-trait-card"><span>✦ ${esc(local(type.name))}</span>
    <small>${esc(label)}${detail?'':' · '+esc(local(type.task))}</small></div>`;
}
