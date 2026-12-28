import { newCohort, past, requirement } from '../data/degree.js';
import { folio,manuscripts } from '../data/manuscripts.js';
import { quickRead } from '../data/journey.js';
import { activePeers, activeLabmates, activeProject, effects, firstName } from './state.js';
import { onSabbatical } from './advisor.js';
import { decision, narrate } from './terms.js';

// One fork at the birth of each main manuscript, never on a resubmission.
// Normal "check" is the original research routine, with all its deadlines.
// Fast reading leaves new work on that routine after the first meeting.
export function labLoop(s,answering=false) {
  if(!newCohort(s) || s.thesis || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
    s.month>=67 || s.milestones.defenseMonth!=null || onSabbatical(s)) return;
  const previous=past(s,'labLoop');
  if(quickRead(s) && previous && !answering) return;
  const gate=requirement(s,'defense');
  if(gate.have>=gate.need) return;
  const peers=activePeers(s), lab=activeLabmates(s);
  const partner=peers.find(x=>x.id===s.story.tablePeer && s.story.choices[0]===0) ||
    [...lab,...peers].sort((a,b)=>b.bond-a.bond)[0];
  const no=manuscripts(s).length+1;
  return decision('labLoop',['check','rush',...(partner?['pair']:[])],{no,gate,partner,previous},'lab'+no);
}

export function startManuscript(s,page,{no,partner}) {
  const p=activeProject(s);
  page.ref=p.id;
  page.value=no;
  const prior=s.journey.pages.filter(x=>x.kind==='labLoop' && x.choice===page.choice).length;
  const num=folio(no);
  if(page.choice==='rush') {
    // A head start on the draft costs sleep and a narrower claim. The
    // conference still does its own review, including the missing evidence.
    effects(s,{progress:16,draft:9,scope:-9,novelty:-6,health:-7,stress:7,energy:-9,satisfaction:4});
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
    effects(s,{energy:-7,hope:3,loneliness:-5,reproducibility:8});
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
  } else {
    const notes=[
      ['You save the odd point as a test case. The first run fails. At least it fails every time.',
        '你把那个点单独存成测试用例。跑一次，错一次。好消息是能稳定复现。'],
      ['You copy the last notebook. Under “What I’d do differently” you write today’s date.',
        '复制上个课题的实验记录。「下次一定要改」那一栏，今天总算填了日期。'],
      ['You rerun the oldest test first. Somebody put a little heart in the comments. It was you.',
        '先跑最老的那个测试。有人在注释里画了颗心。查了一下，是你。'],
      ['The new control takes ten minutes. Learning you needed it took three papers.',
        '多做一组对照花了十分钟。知道要做这组对照，花了三篇论文。'],
      ['You look for a citation for the method. Your own name turns up.',
        '想给这个方法补一条引用，搜出来的是自己的名字。'],
    ];
    narrate(s,page,...(notes[prior]||[`Paper ${num} · You put the date in the filename first this time.`,
      `稿件 ${num} · 这回，日期写在文件名最前面。`]));
  }
}
