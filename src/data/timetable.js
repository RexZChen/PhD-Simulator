import { dayOfWeek,hearing,absenceOn,weekFor } from './agenda.js';
import { daysIn,holidays,isSummer,isTeachingTerm,monthOf } from './calendar.js';
import { assessments,courseStart,sectionFor,studyAhead } from './course-load.js';
import { courseworkTarget,objectiveRun } from './objectives.js';

// Lectures are part of the student's normal load. Only extra study takes
// an agenda block. Keep all three two-hour blocks free, even on lab days.
const times=[['08:30','09:45'],['12:30','13:45'],['16:30','17:45']];
const electives={
  proof:[[2,4],0,214],
  machine:[[2,4],2,108],
  critique:[[4],2,314],
};
const catalog={
  ml:[['ML','机器学习'],['Machine Learning','机器学习'],
    ['Run the model five times. Turn in all five scores, including the other four.','模型跑五次。除了你想交的那次，另外四次也要交。']],
  nlp:[['NLP','语言处理'],['Natural Language Processing','自然语言处理'],
    ['Label sarcasm in student evaluations. Start with “Great workload.”','给课程评价标反讽。第一句是“这点作业哪够写啊”。']],
  systems:[['Sys','系统'],['Distributed Systems','分布式系统'],
    ['Unplug one server. Explain why the other three also went down.','拔掉一台服务器的电源。解释一下，另外三台怎么也挂了。']],
  theory:[['Algo','算法'],['Advanced Algorithms','高级算法'],
    ['Find the smallest counterexample. There’s one on slide two.','找个最小反例。老师第二页幻灯片上就有一个。']],
  hci:[['HCI','人机交互'],['Human–Computer Interaction','人机交互'],
    ['Watch someone use your app. You lose a point every time you point at a button.','看别人用你做的应用。每伸手指一次按钮，扣一分。']],
  robotics:[['Bots','机器人'],['Robot Control','机器人控制'],
    ['Teach the arm to pick up a mug. The lab is down to its last mug.','教机械臂抓杯子。实验室就剩这一个了。']],
  proof:[['Math','基础课'],['Mathematical Foundations','数学基础'],
    ['Write out every step of the proof. “Clearly” is worth zero points.','把证明写全。“显然”这两个字不给分。']],
  machine:[['Proj','课设'],['Team Project','双人课设'],
    ['Test your half of the code on your partner’s laptop before the TA tries it.','把你那半份代码放到搭档电脑上跑一遍。别让助教第一个试。']],
  critique:[['Sem','研讨'],['Paper Seminar','小班研讨课'],
    ['Pick a paper and challenge one claim. Check the author list first.','挑篇论文，找出一处漏洞。建议先看作者名单。']],
  springLab:[['Demo','课设'],['Research Practicum','研究实践课'],
    ['Bring a working demo and the report. The TA actually reads the appendix.','现场演示，交报告。这门课的助教真看附录。']],
  methods:[['Design','实验设计'],['Experiment Design','实验设计'],
    ['Choose the metric before you see which one makes your method look good.','先定评价指标，再看结果。不能反过来。']],
  secondFall:[['Stats','统计'],['Statistical Inference','统计推断'],
    ['Practice for the midterm. The key skips the assumptions. The grader won’t.','做期中样卷。答案没写假设，阅卷时照扣。']],
  writing:[['Write','写作'],['Research Writing','论文写作'],
    ['Cut the abstract to 150 words. You’ve spent 60 explaining why it matters.','摘要限 150 词。光是“本研究意义重大”就写了 60 词。']],
  oral:[['Mock','模拟口试'],['Prelim Workshop','预考口试练习'],
    ['Explain one result at the board. A classmate plays the professor who missed slide one.','上台讲一个结果。同学负责扮演没听第一页的教授。']],
  section:[['Drill','习题'],['Problem Session','习题课'],
    ['Bring one problem you couldn’t solve. The TA is bringing two.','带一道不会的题来。助教准备带两道。']],
};

// Registration and assessments can happen outside a teaching week. Keep
// the same course names even when today's calendar has no scheduled class.
export const courseTitle=course=>[...catalog[course][1]];
export function electivePreview(choice) {
  const course=sectionFor(choice);
  const [days,slot]=electives[course];
  return {title:courseTitle(course),days:[...days],start:times[slot][0]};
}

function enrolled(s,month) {
  const g=s.milestones;
  return s.phase==='playing' && s.program && g && !g.graduated && !s.thesis &&
    (!g.prelim || g.prelim==='retake' || month<s.month && month<=g.prelimMonth) &&
    Number.isInteger(month) && month>=0 && month<24;
}

// The last fall elective is only known once the player registers. A
// change of GPA, a reload or a language switch never reshuffles sections.
function schedule(s,month) {
  const fall=monthOf(month)>=9,first=month<12;
  const rows=[];
  function add(course,days,slot,room,week=0) {
    const [short,title,detail]=catalog[course];
    const [start,end]=times[slot];
    rows.push({days,week,course,short:[...short],title:[...title],detail:[...detail],
      start,end,room:['CS '+room,'计算机楼 '+room]});
  }
  if(first && fall) {
    const topic=s.player?.profile?.topic;
    add(Object.hasOwn(catalog,topic)?topic:'methods',[1,3],1,203);
    const page=s.journey?.pages && courseStart(s);
    if(page && page.month<=month) {
      const key=sectionFor(page.choice),week=page.month===month?page.week:0;
      if(electives[key]) add(key,...electives[key],week);
    }
  } else if(first) {
    add('methods',[1,3],0,203);
    add('springLab',[2,4],2,108);
  } else if(fall) {
    add('secondFall',[2,4],1,214);
    add('writing',[3],2,314);
  } else add('oral',[3],2,214);
  // Exam-track schools require 65–70 points and run an extra problem session.
  if(courseworkTarget(s)>=65) add('section',[5],1,112);
  return rows;
}

function courseDetail(s,month,{course,detail}) {
  if(!objectiveRun(s) || !['proof','machine','critique','springLab','secondFall'].includes(course)) return detail;
  const done=assessments(s);
  if(done.some(p=>p.key===course)) return detail;
  if(course==='springLab' && done[0]?.choice==='extension')
    detail=['Bring last fall’s incomplete assignment to your spring demo, too.','上学期申请延期的作业，也得在这次课设验收时补交。'];
  if(month===s.month && studyAhead(s))
    return [detail[0]+' Study notes ready.',detail[1]+'复习笔记已备好。'];
  return detail;
}

export function classMeetings(s,month=s.month) {
  if(!enrolled(s,month) || !isTeachingTerm(month)) return [];
  const rows=schedule(s,month).map(row=>({...row,detail:courseDetail(s,month,row)}));
  const closed=holidays(month,s);
  const exam=hearing(s,month);
  const meetings=[];
  const last=daysIn(month,s);
  for(let day=1;day<=last;day++) {
    const dow=dayOfWeek(s,month,day),week=weekFor(month,day);
    if(!dow || dow===6 || exam?.day===day || week===s.journey?.awayWeek) continue;
    if(closed.some(h=>day>=h.day && day<h.day+(h.id==='spring_break'?7:h.id==='thanksgiving'?4:1))) continue;
    // Leave and trips block the whole day. An ordinary agenda booking
    // in the evening cannot displace an earlier class.
    if(absenceOn(s,week,day)) continue;
    for(const {days,week:from,...row} of rows) {
      if(week%4<from || !days.includes(dow)) continue;
      meetings.push({...row,month,day,id:`class-${month}-${day}-${row.course}`});
    }
  }
  return meetings.sort((a,b)=>a.day-b.day || a.start.localeCompare(b.start));
}

export function courseSummary(s,month=s.month) {
  if(!enrolled(s,month)) return;
  if(isSummer(month)) return ['Summer · No classes','暑假 · 无课'];
  if(!isTeachingTerm(month)) return monthOf(month)===12?
    ['Finals & winter break · No lectures','期末和寒假 · 停课']:['Finals · No lectures','期末 · 停课'];
  const rows=schedule(s,month);
  const fall=monthOf(month)>=9,n=rows.reduce((sum,c)=>sum+c.days.length,0);
  return [`${fall?'Fall':'Spring'} · ${rows.length} course${rows.length===1?'':'s'} · ${n}/wk`,
    `${fall?'秋':'春'}季 · ${rows.length} 门课 · 每周 ${n} 节`];
}
