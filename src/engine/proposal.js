import { temperament } from '../data/temperament.js';
import { calendarOf, SHORT } from '../data/calendar.js';
import { manuscripts } from '../data/manuscripts.js';
import { objectiveRun, proposalRecord, proposalPrompts as prompts } from '../data/objectives.js';
import { sealedPaper } from '../data/story.js';
import { t } from '../i18n/index.js';
import { syncProject } from './paper.js';
import { lastMonth } from '../data/horizon.js';
import { award, editable, effects } from './state.js';
import { decision, narrate } from './terms.js';
import { crunchSnapshot, tempoOf } from './time.js';

const meeting=(s,key)=>s.journey.pages.findLast(p=>p.kind==='proposalTalk' && p.key===key);

// Keep the chapter names with the stable choice ID. Translated transcripts
// and the proposal card should describe the same three future studies.
export const outlines={
  test:{kind:'question',chapters:['Find a counterexample · Map the limits · Build a fix','找出反例 · 查明原因 · 修正方法']},
  bridge:{kind:'method',chapters:['Isolate the cause · Remove a step · Replicate elsewhere','解释原理 · 逐项测试 · 换个领域验证']},
  field:{kind:'artefact',chapters:['Build a prototype · Stress test it · Follow real users','做出样品 · 测试极限 · 请用户试用']},
};

// The committee can move a rehearsal online late in the fourth year.
// Never postpone a qualified student past month 44 solely for this meeting.
function dates(s) {
  const at=n=>Math.min(lastMonth(s),s.month+Math.min(n,Math.max(1,44-s.month)));
  return {slot:at(1),rehearse:at(3),chair:at(2)};
}

export function proposalScene(s) {
  if(!objectiveRun(s) || s.phase!=='playing' || s.stage!=='plan' || !s.advisor || !s.program ||
    s.event || sealedPaper(s) || s.thesis || s.milestones.proposal || meeting(s,'plan')) return;
  const {have,need,eligible}=proposalRecord(s);
  const prelim=s.milestones.prelim;
  if(prelim!=='pass' && !(prelim==='conditional' && have>0)) return;
  const request=meeting(s,'ask');
  if(!eligible) {
    if(s.month<34 || request || meeting(s,'clinic') || s.leaveWeeks || s.pendingRelocation) return;
    // Help an editable draft. A manuscript in review belongs to its reviewers.
    const draft=manuscripts(s).filter(d=>editable(d) && !d.wizardStep && d.status!=='Rejected')
      .sort((a,b)=>(b.draft+b.progress)-(a.draft+a.progress))[0];
    return decision('proposalTalk',prompts.clinic,{have,need,draft:draft?.id},'clinic');
  }
  if(!request) return decision('proposalTalk',prompts.ask,{have,need,dates:dates(s)},'ask');
  // The desktop can advance the calendar or change advisors between replies.
  const date=request.value>s.month?request.value:dates(s).slot;
  return decision('proposalTalk',prompts.plan,{
    date,changed:request.ref!==s.advisor.id,moved:date!==request.value,request:request.choice,
  },'plan');
}

function clinic(s,p,id) {
  p.result='clinic';
  if(id) {
    s.activeProjectId=id;
    const [gain,en,zh]={
      edit:[{draft:25,progress:12,writingQuality:12,energy:-6},
        'The argument fits on one page. Your advisor has kept the other eleven in case of an appeal.',
        '核心论证只剩一页。导师把删掉的十一页存了档，以防你上诉。'],
      mock:[{progress:20,evidence:16,reproducibility:8,energy:-8},
        'Someone finds a missing comparison. For once the person who wants another experiment stays to run it.',
        '同门抓到一个漏做的对照。头一次，喊“再补个实验”的人留下来陪你跑了。'],
      cut:[{progress:25,draft:30,novelty:-5,scope:-12,stress:5},
        'You move a claim to Future Work. The most productive department on campus takes another delivery.',
        '砍掉的结论搬进了“未来工作”。全校产能最高的部门又收了一单。'],
    }[p.choice];
    effects(s,gain);
    syncProject(s);
    narrate(s,p,en,zh);
    return;
  }
  const [gain,en,zh]={
    edit:[{energy:-5,skill:{writing:4,research:2}},
      'A labmate lends you a marked-up draft. You learn where to put the figure that answers the first objection.',
      '师姐借你看满是红字的旧稿。你学会了把那张能堵住第一个问题的图往前挪。'],
    mock:[{energy:-6,readiness:9,confidence:4},
      'Three labmates try to sink the next idea. It floats. One of them asks to borrow it.',
      '三个同门轮流挑你下个点子的刺。没人挑倒。一个人问能不能借去做。'],
    cut:[{trust:-3,energy:14,stress:-8},
      'You resign from the weekly meeting about the weekly meeting. A second Tuesday opens up.',
      '你退出了“讨论周会怎么开”的周会。本周二，终于能拿来干点周会上要汇报的事。'],
  }[p.choice];
  effects(s,gain);
  narrate(s,p,en,zh);
}

const invitations={
  slot:[{energy:-7,stress:5},'Your advisor puts a hold on the room before the other lab can uncancel.',
    '隔壁组刚退订，你们就抢到了考场。等对方想反悔，门上已经贴了你的名字。'],
  rehearse:[{readiness:10,confidence:4,energy:-5},'Your lab volunteers to heckle. You fill a page with answers to questions nobody dared ask at the conference.',
    '组里踊跃报名当恶人。会上没人敢问的那些问题，你写了满满一页答案。'],
  chair:[{trust:-4,dependency:-6,readiness:6},'You copy the chair. Four calendars suddenly agree on something.',
    '你抄送了委员会主席。十分钟前还都说没空的四个人，周四下午突然都行。'],
};
const plans={
  test:{confidence:6,readiness:6,stress:4},
  bridge:{trust:5,satisfaction:5,energy:-4},
  field:{skill:{coding:3,research:2},energy:-6},
};

export function playProposal(s,p,scene) {
  const live=proposalScene(s);
  if(!live || scene?.kind!==live.kind || scene.key!==live.key || p.key!==live.key || !live.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  const {info}=live;
  p.ref=s.advisor.id;
  if(p.key==='clinic') return clinic(s,p,info.draft);
  if(p.key==='ask') {
    p.result='requested';
    p.value=info.dates[p.choice];
    const [gain,en,zh]=invitations[p.choice];
    effects(s,gain);
    narrate(s,p,en,zh);
    return;
  }
  p.result='signed';
  p.value=s.milestones.proposalMonth=info.date;
  const {kind,chapters}=outlines[p.choice];
  s.thesisIdea={kind,month:s.month};
  for(const d of manuscripts(s)) if(!['Accepted','Abandoned'].includes(d.status)) d.aimed=d.topic===s.player.profile.topic;
  award(s,'decidedit');
  effects(s,plans[p.choice]);
  if(temperament(s)?.pitch===p.choice) effects(s,{readiness:4});
  // beginTurn may already have batched this month with the two following it.
  // Re-evaluate the pace against the newly reserved room before resuming.
  if(s.tempo==='season' || info.date===s.month) {
    // The common journal appends p immediately after this handler returns.
    const signed={...s,journey:{...s.journey,pages:[...s.journey.pages,p]}};
    s.tempo=tempoOf(signed);
    s.crunch=crunchSnapshot(signed);
  }
  const {year,month}=calendarOf(info.date,s);
  narrate(s,p,`Qual booked for ${SHORT[month-1]} ${year}. Three new studies. ${chapters[0]}.`,
    `资格考约在 ${year} 年 ${month} 月。三篇新工作，${chapters[1]}。`);
}
