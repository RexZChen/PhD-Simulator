import { workIdeas } from './quick-work.js';
import { totalMonths } from './horizon.js';
import { studyIdeas } from './quick-study.js';
import { extras } from './quick-extras.js';
import { chances,flattery } from './gambles.js';
import { outreach } from './outreach.js';
// One unscheduled favour per month. A quick action never spends a week,
// buys an item, submits a manuscript, or chooses the current story answer.
const idea=(id,effects,name,note)=>({id,effects,name,note});
const bet=(id,energy,name)=>({
  id,effects:{energy},name,outcomes:chances[id],
  risk:id==='study'?['May not qualify','通过筛选才能拿全款']:['Might fall flat','可能白忙，甚至翻车'],
});
const everyday={
  hope:[
    bet('praise',-2,['Find a nice email in my inbox','去邮箱搜一句“写得好”']),
    idea('friend',{hope:5,stress:-3,energy:-3},['Text a friend how I actually feel','跟朋友说实话，最近过得挺惨'],
      ['“Same.” No edits. No request for another baseline.','对面回了个“我也是”。没让你补引用。']),
    idea('list',{hope:4},['Make a to-do list of things I already did','列一张已经做完的待办清单'],
      ['You check every box. The app plays a sound you’ve never heard before.','全打了勾。软件响了一声，你用了三年才知道它还有音效。']),
  ],
  health:[
    idea('sleep',{health:4,energy:5},['Nap before I check my inbox','先睡二十分钟再查邮件'],
      ['You wake up. All seven emergencies are still available.','一觉醒来，七件急事都还在，没错过一件。']),
    idea('walk',{health:5,energy:-3},['Take the long way home','绕湖走一圈再回去'],
      ['A duck follows you for half a lap. Your first regular audience.','有只鸭子跟了你半圈。这是你第一位稳定听众。']),
    idea('stretch',{health:3,stress:-3},['Stretch my shoulders for five minutes','伸个懒腰，松松肩膀'],
      ['Your spine makes the sound of a seminar opening fifty bags of chips.','脊椎发出了一排人同时拆饼干的声音。']),
  ],
  advisor:[
    idea('summary',{trust:7,satisfaction:5,energy:-4},['Email my PI results before lab meeting','组会前给导师发一份周报'],
      ['Your PI cancels the status meeting and sends a paper that might explain the outlier.','导师取消了进度会，转来一篇可能解释异常结果的论文。']),
    idea('question',{trust:6,satisfaction:6,energy:-5},['Verify a surprise result before sharing it','复查异常数据，把过程发给导师'],
      ['“Good catch. I was about to put that figure in the grant.” The proposal goes in tomorrow.','“幸好你查了，这张图我差点放进基金申请。”明天就要交。']),
    idea('credit',{trust:4,satisfaction:4,energy:-2},['Test my PI’s fix and send both results','照导师的建议改一版，发对比图'],
      ['“Now I see why you did it the first way.” You keep the original and the email.','“现在我懂你原来为什么那么做了。”旧版和这封邮件你都留了。']),
  ],
  visibility:[
    bet('thread',-4,['Post notes on a paper I read','发一篇人话版论文笔记']),
    idea('demo',{academicCapital:8,energy:-6},['Demo my project in the hallway','在走廊演示两分钟新成果'],
      ['Two people miss the elevator for your demo. A personal record.','两个人为了看完演示错过了电梯。个人纪录。']),
    idea('slides',{academicCapital:4,energy:-2},['Post my clearest slide','公开分享那张最清楚的幻灯片'],
      ['A stranger asks if there is a longer version. Unfortunately, yes.','有人问有没有长版。很不幸，有。']),
  ],
  money:[
    bet('study',-5,['Volunteer for a $64 study','去校内实验当被试，最多挣 $64']),
    idea('tutor',{money:65,energy:-8},['Tutor a student on campus','接一节有偿辅导课'],
      ['You explain recursion. They explain the reimbursement form.','你教会了对方递归，对方教会了你报销。']),
    idea('resell',{money:18,energy:-2},['Sell my spare copy of a textbook','把买重的教材挂上二手群'],
      ['The buyer wrote the book. You agree to tell no one.','买家就是作者。你们约好互相保密。']),
  ],
};

export const shortcutsByStat={
  ...studyIdeas,
  ...workIdeas,
  ...Object.fromEntries(Object.entries(everyday).map(([k,ideas])=>[k,
    [...ideas,...extras[k],...(k==='advisor'?flattery:k==='visibility'?outreach:[])]])),
};

export function validQuickActions(s) {
  const rows=s.journey.boosts;
  return rows===undefined || Array.isArray(rows) && rows.length<=totalMonths(s) && rows.every((a,i)=>{
    const prior=rows[i-1];
    return a && Object.hasOwn(shortcutsByStat,a.stat) && shortcutsByStat[a.stat].some(x=>x.id===a.id) &&
      Number.isInteger(a.month) && a.month>=0 && a.month<=s.month &&
      Number.isInteger(a.page) && a.page>=0 && a.page<=s.journey.pages.length &&
      Number.isInteger(a.note) && a.note>=0 && a.note<s.history.length &&
      s.history[a.note]?.phase==='playing' && s.history[a.note]?.month===a.month &&
      (!prior || a.month>prior.month && a.note>prior.note && a.page>=prior.page);
  });
}
