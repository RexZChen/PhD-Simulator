import { chapter,local,tr } from './reader-text.js';
import { givenName } from '../i18n/people.js';
import { assessments,courseKeys } from '../data/course-load.js';
import { objectiveRun } from '../data/objectives.js';
import { courseTitle } from '../data/timetable.js';

export function gpaEstimate(s) {
  if(!objectiveRun(s) || s.month>=12 || s.milestones?.prelim || assessments(s).length) return;
  return {
    label:tr('Est. GPA','预估 GPA'),
    tip:tr('You attend class automatically. Pick Plan → Study to prepare for finals.',
      '上课不用手动排。想备考，点「花时间」选「复习功课」。'),
  };
}

const titles={
  proof:['“The rest is obvious”','剩下的显然成立'],
  machine:['It ran at home','在我电脑上能跑'],
  critique:['You have the floor','请批评我的论文'],
  springLab:['Two finals, one laptop','一台电脑，两场验收'],
  secondFall:['The answer key says B','标准答案选 B'],
};

export const classTitle=p=>local(titles[p.key]);

const labels={
  repair:['Delay lab and finish it tonight','熬夜写完作业，推迟组里的实验'],
  extension:['Ask to finish it in spring','申请延期到春季再交'],
  partial:['Submit what I have, go to lab','交上写完的部分，回实验室'],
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
    case 'proof': return tr('Six pages into one “obvious” step of the proof. Your PI wants lab results by 9.',
      '课本上“显然”的一步，你写了六页。导师明早还要看实验。');
    case 'machine': return tr(partner+' passed. Your code passed too. On your laptop. Lab results due at 9.',
      partner+' 的代码跑通了。你的也能跑，仅限你的电脑。明早还得交实验。');
    case 'critique': return tr('Find a flaw in a paper by midnight. You found one. The prof grading you wrote it.',
      '今晚交论文挑错报告。错是找到了，作者是给你打分的老师。明早还要开组会。');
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
  const name=local(courseTitle(key));
  const stage=key==='secondFall'?tr(`Year 2 · ${name} midterm`,`博二 · ${name}期中`):
    key==='springLab'?tr(`Year 1 · ${name} demo`,`博一 · ${name}验收`):tr(`Year 1 · ${name} final`,`博一 · ${name}期末`);
  const help=info.ready?tr('\nStudy notes ready.','\n有复习笔记。'):'';
  const actions=Object.fromEntries(courseKeys[key].map(id=>[id,[local(labels[id]),preview(s,info.costs[id])]]));
  return chapter('courseDesk',classTitle(scene),body(s,scene)+help,actions,stage);
}
