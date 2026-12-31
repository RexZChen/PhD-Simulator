// The three answers are the source of truth. No rerolls or hidden bonus on
// redraw, on switching language, or on walking back through the yearbook.
export const temperTypes={
  question:{
    name:['“Let me check again.”','“我再验一遍”'],
    line:['You check the footnote before the headline.','看到“显然可得”，你下意识翻到附录找证明。'],
    pitch:'test',
    task:['Try to break the claim with a tiny example','找个最简单的反例，试着推翻结论'],
    hint:['Reproducibility ↑ · Energy −4','复现性 ↑ · 精力 −4'],
    delta:{reproducibility:12,evidence:6,energy:-4},
    receipt:['It breaks on exactly two items. Your advisor erases “for all” and hands you the chalk.',
      '只放两个样本就翻车了。导师擦掉“对于任意”，把粉笔递给你。'],
  },
  build:{
    name:['“Let’s make it work.”','“先跑起来再说”'],
    line:['Your first draft usually has a power button.','别人问“有思路吗”，你通常直接发个试用链接。'],
    pitch:'field',
    task:['Put a prototype in a labmate’s hands','先做个能跑的版本，给同门试用'],
    hint:['Progress ↑ · Energy −6','实验进度 ↑ · 精力 −6'],
    delta:{progress:14,skill:{coding:3},energy:-6},
    receipt:['Your labmate presses Back. The demo crashes. You add a test nobody thought to run.',
      '同门一按返回，演示崩了。测试集里多了个全组没想到的用法。'],
  },
  teach:{
    name:['“I’ll draw it for you.”','“我给你画个图”'],
    line:['A whiteboard and one confused friend are all you need.','身边的人一皱眉，你就开始借笔。'],
    pitch:'bridge',
    task:['Teach the method at the whiteboard','在白板上给新生讲一遍原理'],
    hint:['Writing ↑ · Energy −4','写作质量 ↑ · 精力 −4'],
    delta:{writingQuality:12,skill:{communication:3},energy:-4},
    receipt:['“Where did that variable go?” You put it back. Your first useful peer review took eleven seconds.',
      '“刚刚那个变量去哪儿了？”你默默补上。第一次有效同行评审耗时十一秒。'],
  },
  mix:{
    name:['“I know someone.”','“我认识一个人”'],
    line:['Your group chats keep discovering each other.','你拉的群里，大家先交换了三种对同一个词的定义。'],
    pitch:'bridge',
    task:['Ask another lab to try their method on it','借隔壁组的方法，试跑一次'],
    hint:['Novelty ↑ · Energy −5','创新性 ↑ · 精力 −5'],
    delta:{novelty:9,evidence:5,energy:-5},
    receipt:['The other lab calls it a baseline. Yours calls it a new direction. You ask for the citation.',
      '隔壁组入门就教这一招，你们组管这叫“新方向”。你赶紧要了篇参考文献。'],
  },
};
const votes={
  motivation:{question:'question',build:'build',teach:'teach'},
  midnight:{rerun:'question',demo:'build',explain:'teach'},
  inbox:{user:'build',student:'teach',correction:'question'},
};
const picked=(s,key)=>s.journey?.pages.find(p=>p.key===key && (key==='motivation'?p.kind==='motivation':p.kind==='temper'));
export function temperament(s) {
  const first=picked(s,'motivation'),middle=picked(s,'midnight'),last=picked(s,'inbox');
  if(!first || !middle || !last && middle.choice!=='skip') return;
  const a=votes.motivation[first.choice],b=votes.midnight[middle.choice],c=votes.inbox[last?.choice];
  return temperTypes[middle.choice==='skip'||a===b||a===c?a:b===c?b:'mix'];
}
export function quizSteps(s) {
  if(s.flags.secondCycle || !picked(s,'motivation') || s.journey.pages.some(p=>['cv','statement','writer','route'].includes(p.kind))) return [];
  const first=picked(s,'midnight');
  if(first?.choice==='skip' || picked(s,'inbox')) return [];
  const step=(key,ids)=>({kind:'temper',key,info:null,options:ids.map(id=>({id,action:null}))});
  return [...(first?[]:[step('midnight',['rerun','demo','explain','skip'])]),step('inbox',['user','student','correction'])];
}
export function validTemper(s) {
  const rows=s.journey.pages.filter(p=>p.kind==='temper');
  if(!rows.length) return true;
  const first=picked(s,'motivation');
  return !!s.journey.objectives && !!first && Object.hasOwn(votes.motivation,first.choice) &&
    rows.length<=2 && s.journey.pages.indexOf(first)<s.journey.pages.indexOf(rows[0]) &&
    rows.every((p,i)=>p.phase==='prep' && !p.again && p.key===(i?'inbox':'midnight') &&
      (p.choice==='skip'?!i && rows.length===1:Object.hasOwn(votes[p.key],p.choice)));
}
