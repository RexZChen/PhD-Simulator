import { temperament } from '../data/temperament.js';
import { firstCheck } from '../data/pitch-scenes.js';
import { totalMonths } from '../data/horizon.js';
import { newCohort, past, requirement } from '../data/degree.js';
import { folio,manuscripts } from '../data/manuscripts.js';
import { quickRead, lastPage } from '../data/journey.js';
import { activePeers, activeLabmates, activeProject, effects, firstName } from './state.js';
import { onSabbatical } from './advisor.js';
import { decision, narrate } from './terms.js';

// Keep the evidence consistent with the first slide and the prelim Q&A.
const checks={
  theory:['You number the four vertices. Somewhere between page six and page seven an edge disappears.',
    '你给四个点编了号。第六页还有的那条边，翻到第七页就没了。'],
  ml:['You plot all twenty runs. The record-breaking one is now a tiny dot above the error bar.',
    '你把二十次的结果全画出来。破纪录的那次，成了误差棒上头一颗孤零零的点。'],
  systems:['The client log says eleven seconds. The server says nine milliseconds. You start a third clock.',
    '客户端说十一秒，服务器说九毫秒。你又架了第三个计时器。'],
  nlp:['You restore the second sentence. “It’s fine. For a first draft.” Both annotators want to change their answers.',
    '你把后半句放了回来。“挺好的。作为初稿来说。”两位标注员都想改答案。'],
  robotics:['At 3:59 you put a pillow under the cup. At four the video shows a bright streak across the lens.',
    '三点五十九分，你在杯子底下垫了个枕头。四点整，录像里闪过一道白光。'],
  hci:['You turn up the audio on the recording. Three seconds in, you hear a single keystroke.',
    '你把录像的音量调到最大。第三秒，听见了一声敲键盘的声音。'],
};

// One fork at the birth of each main manuscript, never on a resubmission.
// Normal "check" is the original research routine, with all its deadlines.
// In Quick, later meetings are opt-in. Use the setting from the turn that
// advanced time, so changing it cannot take away a question in progress.
export function labLoop(s,answering=false) {
  if(!newCohort(s) || s.thesis || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
    s.month>=totalMonths(s)-5 || s.milestones.defenseMonth!=null || onSabbatical(s)) return;
  const previous=past(s,'labLoop');
  if(quickRead(s) && previous && !answering && !lastPage(s)?.pitchPapers) return;
  const gate=requirement(s,'defense');
  if(gate.have>=gate.need) return;
  const peers=activePeers(s), lab=activeLabmates(s);
  const partner=peers.find(x=>x.id===s.story.tablePeer && s.story.choices[0]===0) ||
    [...lab,...peers].sort((a,b)=>b.bond-a.bond)[0];
  const no=manuscripts(s).length+1;
  const instinct=!previous && temperament(s);
  return decision('labLoop',['check',...(instinct?['instinct']:[]),'rush',...(partner?['pair']:[])],
    {no,gate,partner,previous,instinct},'lab'+no);
}

export function startManuscript(s,page,{no,partner},originalRef) {
  // Starting a project refreshes the planner. A rebuttal or side deadline
  // can already be in focus again. Keep it there, but give this meeting
  // to the new manuscript. Old rewinds retain their recorded assignment.
  const p=originalRef && originalRef===s.activeProjectId?activeProject(s):manuscripts(s)[no-1];
  const apply=delta=>effects(s,delta,null,p);
  page.ref=p.id;
  page.value=no;
  const prior=s.journey.pages.filter(x=>x.kind==='labLoop' && x.choice===page.choice).length;
  const num=folio(no);
  if(page.choice==='instinct') {
    const type=temperament(s);
    apply(type.delta);
    narrate(s,page,...type.receipt);
  } else if(page.choice==='rush') {
    // A head start on the draft costs sleep and a narrower claim. The
    // conference still does its own review, including the missing evidence.
    apply({progress:16,draft:9,scope:-9,novelty:-6,health:-7,stress:7,energy:-9,satisfaction:4});
    narrate(s,page,...(prior?[
      `Paper ${num} · A smaller claim fits on the slide. Your receipt says “Breakfast, served all day.”`,
      `稿件 ${num} · 砍掉半页结论。买夜宵的小票上写着“全天供应早餐”。`,
    ]:['At 2:06 a.m. the plot fits on one slide. You put the other question in “Future Work”.',
      '凌晨两点零六分，图终于放得下了。另一个问题挪进了「未来工作」。']));
  } else if(page.choice==='pair') {
    const name=firstName(partner.name);
    const again=s.projects.some(x=>x!==p && !x.prior && x.collaborators?.includes(partner.name));
    p.collaborators.push(partner.name);
    partner.bond=Math.min(100,partner.bond+6);
    apply({energy:-7,hope:3,loneliness:-5,reproducibility:8});
    s.turnBite=Math.max(s.turnBite||0,.20);
    page.result=partner.id;
    narrate(s,page,...(again && prior>1?
      [`Paper ${num} · ${name} sends the first plot. You can tell which curve is yours by the font.`,
        `稿件 ${num} · ${name} 发来第一张图。哪条曲线是你画的，看字体就知道。`]:
      again?
      [`${name} already has the old script open. “Same order on the paper?” You type your name first.`,
        `${name} 已经打开了旧脚本。“署名还照上回？”你把自己填在第一位。`]:
      [`${name} finds a hard-coded path to your desktop. You spend the afternoon making it run on two computers.`,
        `${name} 一眼看见了代码里写死的桌面路径。你们花了一下午，终于能在两台电脑上跑了。`]));
  } else if(p.pitch && !s.journey.pages.some(x=>x.kind==='labLoop' && x.choice==='check' && x.pitch?.[2]===p.pitch[2])) {
    narrate(s,page,...firstCheck(p));
  } else {
    const notes=[
      checks[s.player.profile.topic],
      ['You copy the last notebook. Under “What I’d do differently” you write today’s date.',
        '复制上个课题的实验记录。「下次一定要改」那一栏，今天总算填了日期。'],
      ['You rerun the oldest test. The first comment says “Delete by Friday.” It’s dated two years ago.',
        '先跑最老的测试。开头一条注释写着「周五前删掉」。两年前的周五。'],
      ['The new control takes ten minutes. Learning you needed it took three papers.',
        '多做一组对照花了十分钟。知道要做这组对照，花了三篇论文。'],
      ['You look for a citation for the method. Your own name turns up.',
        '想给这个方法补一条引用，搜出来的是自己的名字。'],
    ];
    narrate(s,page,...(notes[prior]||[`Paper ${num} · You put the date in the filename first this time.`,
      `稿件 ${num} · 这回，日期写在文件名最前面。`]));
  }
}
