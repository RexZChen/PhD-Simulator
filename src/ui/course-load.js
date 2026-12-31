import { chapter,local,tr } from './reader-text.js';
import { givenName } from '../i18n/people.js';
import { courseKeys } from '../data/course-load.js';

const titles={
  proof:['“The rest is obvious”','剩下的显然成立'],
  machine:['It ran at home','在我电脑上能跑'],
  critique:['You have the floor','请批评我的论文'],
  springLab:['Two finals, one laptop','一台电脑，两场验收'],
  secondFall:['The answer key says B','标准答案选 B'],
};

export const classTitle=p=>local(titles[p.key]);

const labels={
  repair:['Stay up and fix it, postpone lab work','熬夜写完作业，推迟组里的实验'],
  extension:['File an incomplete until spring','申请延期到春季再交'],
  partial:['Take partial credit, get back to the lab','交上写完的部分，回实验室'],
  rebuild:['Redo the full report on my own','独自重做，交完整报告'],
  exchange:['Swap drafts and check each other’s work','和同学交换草稿，互相找错'],
  demo:['Demo the working part, skip the appendix','只演示能跑的部分，省下附录去组会'],
  study:['Work through both cases tonight','今晚把两套推导都做一遍'],
  appeal:['Ask the instructor to accept both cases','请老师给两种解法都算分'],
  lab:['Secure the basics and keep my lab slot','只复习基础题，留半天跑实验'],
};

function body(s,{key,info}) {
  const {course,due,first}=info;
  const peer=s.contacts?.find(c=>c.id===course.ref);
  const partner=peer?.name?givenName(peer):tr('Your teammate','搭档');
  switch(key) {
    case 'proof': return tr('The final asks you to fill in the step the textbook calls “obvious.” It takes six pages. Your advisor wants the experiment by morning.',
      '期末作业要补全课本里“显然成立”的一步。你写了六页还没到那个等号。导师明早要看实验。');
    case 'machine': return tr(partner+' sends a green check. On the grader’s computer, your half of the project needs a file called /Users/me/Desktop/FINAL. Lab wants results tomorrow.',
      partner+' 那边全绿。助教的电脑跑到你这半截，找不到「我的桌面/最终版」。明早还得交实验。');
    case 'critique': return tr('“Pick a published paper and find a flaw.” You found one. The instructor wrote it. And the report is due the night before group meeting.',
      '期末要挑一篇已发表的文章找漏洞。找到了。第一作者是这门课的老师。今晚交报告，明早开组会。');
    case 'springLab': return (due?tr('Remember the incomplete? It’s due today. ','上学期缓评的那份作业，今天到期。'):
      tr('Your partner has a demo in another class. ','同学去隔壁班演示了。'))+
      tr('Your presentation and the lab demo are twelve minutes apart. The walk takes fifteen.',
        '课程验收和组内演示差十二分钟。两栋楼步行十五分钟。');
    case 'secondFall': return (first?.choice==='partial'?tr('The problem you skipped last winter is now on the practice midterm. ',
      '去年冬天没写完的那道题，进了期中样卷。'):tr('The midterm is tomorrow. The lab has finally booked you an afternoon. ',
      '明天期中考。组里好不容易给你排了半天机时。'))+
      tr('The professor’s slides say A. The key says B. Both are right, depending on one missing assumption.',
        '老师的课件选 A，参考答案选 B。题干漏了个条件，补法不同，两边都对。');
  }
}

function preview(s,cost) {
  const {effects:x,grade}=cost;
  const parts=['GPA '+grade.toFixed(2)+(grade<3.5?' !':'')];
  const minus=Math.min(Math.ceil(s.player.stats.energy),-x.energy);
  if(minus) parts.push(tr('Energy −','精力 −')+minus);
  if(x.draft) parts.push(tr('Draft +','写作 +')+Math.round(x.draft));
  else if(x.progress) parts.push(tr('Experiments +','实验 +')+Math.round(x.progress));
  else if(x.skill?.research) parts.push(tr('Research +','研究能力 +')+x.skill.research);
  else if(x.health) parts.push(tr('Health −','健康 −')+-x.health);
  else if(x.peerBond) parts.push(tr('Classmate ↑','同学好感 ↑'));
  else if(x.trust<0) parts.push(tr('Advisor ↓','导师好感 ↓'));
  else if(x.readiness) parts.push(tr('Prep +','备考 +')+x.readiness);
  return parts.join(' · ');
}

export function classView(s,scene) {
  const {key,info}=scene;
  const stage=key==='secondFall'?tr('Year 2 · Midterm','博二 · 期中'):
    key==='springLab'?tr('Year 1 · Spring','博一 · 课设验收'):tr('Year 1 · Finals','博一 · 期末');
  const help=info.ready?tr(' · Study notes ready',' · 有复习笔记'):'';
  const grades=tr('Projected GPA below · Prelim requires 3.50','下方是各选项对应的 GPA。预考至少要 3.50')+help;
  const actions=Object.fromEntries(courseKeys[key].map(id=>[id,[local(labels[id]),preview(s,info.costs[id])]]));
  return chapter('courseDesk',classTitle(scene),body(s,scene)+'\n'+grades,actions,stage);
}
