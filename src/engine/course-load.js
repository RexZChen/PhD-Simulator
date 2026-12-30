import { courseStart,courseKeys,courseMarkFor,assessments,sectionFor,studyAhead } from '../data/course-load.js';
import { objectiveRun,prelimGpa } from '../data/objectives.js';
import { quickRead } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { activeProject,editable,effects } from './state.js';
import { syncProject } from './paper.js';
import { decision,narrate } from './terms.js';
import { t } from '../i18n/index.js';

const efforts={
  repair:{energy:-16,stress:10,trust:-3,readiness:4},
  extension:{energy:-5,stress:4},
  partial:{energy:-3,satisfaction:5},
  rebuild:{energy:-14,stress:8,readiness:6},
  exchange:{energy:-9,stress:3,peerBond:7,skill:{communication:3}},
  demo:{energy:-5,stress:4,satisfaction:4},
  study:{energy:-18,stress:13,readiness:8,health:-3},
  appeal:{energy:-9,stress:5,readiness:4,confidence:4},
  lab:{energy:-3,satisfaction:7,trust:4},
};
const work={partial:14,extension:5,demo:10,lab:16};

function terms(s,id,ready) {
  const effects={...efforts[id]};
  const mark=courseMarkFor(id,ready);
  if(ready) {
    effects.energy=Math.min(-2,effects.energy+5);
    if(effects.stress) effects.stress=Math.max(0,effects.stress-5);
  }
  const p=activeProject(s);
  if(work[id]) {
    if(p && !p.prior && editable(p) && ['main','side'].includes(p.kind) &&
      !p.wizardStep && ['Idea','Prototype','Experiments','Drafting'].includes(p.status)) {
      const field=p.progress<40?'progress':'draft';
      effects[field]=Math.min(100-p[field],work[id]);
    } else effects.skill={research:Math.ceil(work[id]/4)};
  }
  return {effects,mark,grade:prelimGpa(s,mark)};
}

// Quick play keeps two high-stakes weeks. Filing an incomplete buys
// time in December but puts the spring assessment back on the calendar.
export function classScene(s) {
  if(!objectiveRun(s) || s.phase!=='playing' || s.stage!=='plan' || !s.journey.active ||
    s.event || s.leaveWeeks || s.pendingRelocation || s.trip || sealedPaper(s) || s.thesis ||
    s.milestones.prelim || s.month<3 || s.month>23 || !s.program || !s.advisor) return;
  const course=courseStart(s);
  if(!course) return;
  const prior=assessments(s),first=prior[0];
  const due=first?.choice==='extension';
  let key;
  if(!first && s.month<=9) key=sectionFor(course.choice);
  else if(first && prior.length===1 && s.month>=7 && s.month>first.month && s.month<=12 && (due || !quickRead(s))) key='springLab';
  else if(first && s.month>=14 && s.month<s.milestones.prelimMonth && !prior.some(p=>p.key==='secondFall')) key='secondFall';
  if(!key) return;
  const ready=studyAhead(s) || key==='springLab' && course.choice==='pair' ||
    key==='secondFall' && (course.choice==='office' || prior.some(p=>p.choice==='exchange'));
  const options=courseKeys[key];
  const costs=Object.fromEntries(options.map(id=>[id,terms(s,id,ready)]));
  return decision('classwork',options,{ready,due,costs,course,first,gpa:prelimGpa(s)},key);
}

const reactions={
  repair:['All tests pass. Your advisor has sent a question mark, followed by a second, more senior question mark.',
    '作业全对。导师发来一个问号。过了两分钟，又发来一个全角的。'],
  extension:['The registrar posts an I for Incomplete. Your spring calendar has acquired a final before you’ve picked a class.',
    '成绩单上挂了个 I，待补交。春季的课还没选，期末作业先有了。'],
  partial:['You submit what works. “Partial credit.” The first time anyone has paid you for a negative result.',
    '能做的部分先交了。老师给了步骤分。入学以来，失败的结果第一次换到了学分。'],
  rebuild:['The grader finds your old submission and the new one. “You can stop now.” You ask for that in writing.',
    '助教对完两版作业，说：“这下可以了。”你请他把这句话也写进系统。'],
  exchange:['You catch a missing assumption in their work. They catch the same one in yours. You book a study room for next fall.',
    '你指出同学漏了个前提。同学把同一句话原封不动地还给你。你俩约好下学期一起复习。'],
  demo:['The demo works. You lose the points for the appendix. At group meeting they ask to see the appendix.',
    '演示跑通了，没写的附录按零分算。组会上，导师说：“翻到附录看看。”'],
  study:['Half the midterm is the question you redid at 3 a.m. You get it right. You miss your stop by four stations.',
    '凌晨三点重做的那道题占了半张卷子。你答对了。回程一觉坐过四站。'],
  appeal:['“I’ll take either answer if you state the assumption.” You underline the assumption. So does the person grading it.',
    '老师说：“把假设写清楚，两边都算。”你给假设画了条横线。批卷的人又画了一条。'],
  lab:['Your lab gets the afternoon. The last question gets a diagram, a promising first line and a generous margin.',
    '下午留给了组里。卷子最后一题留下了示意图、开头一句，和可供批改的大片空白。'],
};

// The chosen page stays actionable when the player switches pace. The new
// pace controls which assessment appears next, never the one already shown.
export function playClass(s,p,sc=classScene(s)) {
  if(!sc || sc.key!==p.key || !sc.options.some(o=>o.id===p.choice)) throw new Error(t('That action is unavailable.'));
  const {costs,ready,gpa}=sc.info;
  const {effects:delta,grade,mark}=costs[p.choice];
  Object.assign(p,{grade,mark,prepared:ready});
  effects(s,delta);
  if(delta.progress || delta.draft) syncProject(s);
  const [en,zh]=reactions[p.choice];
  const shift='GPA '+gpa.toFixed(2)+' → '+grade.toFixed(2);
  const flag=grade<3.5 && p.key==='secondFall';
  narrate(s,p,shift+(flag?' · Below 3.50. Tap GPA to catch up. ':'. ')+en,
    shift+(flag?' · 没到 3.50，点 GPA 补救。':'。')+zh);
}
