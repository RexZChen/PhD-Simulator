import { shortLabel } from '../data/calendar.js';
import { longRun } from '../data/horizon.js';
import { creditedPapers } from '../data/objectives.js';
import { negotiating, openQuestion } from '../data/defense-talk.js';
import { folio,manuscriptNo } from '../data/manuscripts.js';
import { activeProject } from '../engine/state.js';
import { givenName } from '../i18n/people.js';
import { t } from '../i18n/index.js';
import { esc } from './helpers.js';
import { tr, local, chapter, examName, prof } from './reader-text.js';

const label=(s,p)=>tr('Paper ','稿件 ')+folio(manuscriptNo(s,p));
const next=(s,p)=>shortLabel(p.timeline.decision,s);
const signature=b=>({
  minutes:tr('the signed minutes','导师签过字的会议纪要'),
  fellow:tr('my fellowship letter','奖学金资助证明'),
  reader:prof(b),
  advisor:tr('my advisor','导师'),
})[b?.id];

export function interventionName(p) {
  if(p.kind==='interval') return tr('Time I saved','给自己留的时间');
  const key=p.key.split('@')[0];
  return examName(key)+' · '+(p.kind==='audit'?tr('File check','材料预审'):tr('Petition','复议'));
}

const pendingLine=(s,p)=>{
  const venue=p.submissionHistory?.at(-1)?.venue;
  return (venue||label(s,p))+' · '+tr('decision ','预计出结果 ')+next(s,p);
};

// The fax stays small enough to read before touching any of the options.
// The calendar date is the actual hearing, including a negotiated new one.
export function registrarSlip(s,scene) {
  if(!['audit','hearing','petition'].includes(scene.kind)) return '';
  const {g=scene.info,reason,pending=[]}=scene.info;
  const vote=reason==='vote';
  const date=shortLabel(g.date,s);
  const mark=vote?tr('Not passed','未通过'):g.metric==='course'?tr('Coursework','课程进度'):
    g.chapters?tr(`Including ${g.chapters} ch.`,`含 ${g.chapters} 章`):
    g.kind==='defense' && negotiating(s) && !openQuestion(s)?tr('Agreed with advisor','已达标的工作'):tr('Accepted','一作已录用');
  const count=vote?tr('Attempt ','第 ')+s.milestones[g.kind+'Attempts']+tr('',' 次'):
    g.kind==='defense' && openQuestion(s)?g.have:g.have+' / '+g.need;
  const credited=creditedPapers(s,g,pending);
  const rows=pending.slice(0,2).map(p=>{
    const counted=credited.has(p.id);
    const late=!counted && p.timeline.decision>g.date;
    return '<div class="i-row"><span>'+esc(pendingLine(s,p))+'</span><b class="'+(late?'i-late':'')+'">'+
      (counted?tr('Counted','在审，已计入'):late?tr('Too late','赶不上截止日'):tr('In review','还在审'))+'</b></div>';
  }).join('');
  return '<div class="i-slip" role="group" aria-label="'+tr('Registrar’s copy','教务处存根')+'">'+
    '<div class="i-line"><span>'+esc(mark)+' <b>'+esc(count)+'</b></span><span>'+tr('Due ','截止 ')+esc(date)+'</span></div>'+
    (vote?'':rows)+'</div>';
}

function audit(s,b) {
  const {g,shortfall:d,unbooked,draft,signer,renewal}=b;
  const pending=g.kind==='defense' && openQuestion(s);
  const agreed=g.kind==='defense' && negotiating(s) && !pending;
  const extended=longRun(s);
  const title=b.final?tr('The deadline is set','最后期限快到了'):renewal?tr('How will you spend the time?','延期批了，先补哪一项？'):
    g.metric==='course'?tr('An incomplete','还差一门课'):
    pending?tr('Defense requirements still up in the air','答辩条件还没谈妥'):
    tr(d===1?'One paper short':d+' papers short','还差 '+d+' 篇');
  const body=(b.final && extended?
    tr('You still haven’t booked a defense room. The registrar’s already picked your last day.','学院提醒你，答辩材料还没齐，学籍快到期了。'):
    b.final?
    tr('You still haven’t booked a defense room. Payroll’s already picked your last payday.','学院提醒你，答辩材料还没齐，工资快停了。'):
    renewal && extended?
    tr('The room booking changed. Your enrollment deadline didn’t.','考试可以推迟。教务员提醒你，学籍到期日没变。'):
    renewal?
    tr('The room booking changed. Your last payday didn’t.','考试可以推迟。财务提醒你，最后一笔工资照旧发到原定月份。'):
    unbooked?tr('“When are you defending?” You ask the department. They ask you the same thing.',
      '答辩还没排上。你问系里等谁签字。系里说，等你把材料补齐。'):
    pending?tr('“What did your advisor say?” You show them an empty inbox.','教务员问：“在审的论文也能算吗？”你给导师发的那封邮件还没等到回复。'):
    agreed?tr('“What did you two agree on?” You unfold your copy.','教务员帮你核对开题后完成的论文。“咱们按你和导师谈好的条件算。”'):
    tr('The registrar circles the number in red. “Everyone misses the small print.”','教务员在材料清单上圈出你没达标的那一项。“这行小字，年年都有人漏看。”'))+
    (g.metric==='course'?tr(' You need those credits to take the prelim.',' 学分不够，进不了预考。'):
      pending && extended?tr(' Settle the terms with your advisor before enrollment ends.',' 学籍到期前，得和导师谈妥答辩条件。'):
      pending?tr(' Settle the terms with your advisor before funding runs out.',' 资助到期前，得和导师谈妥答辩条件。'):
      g.agreed && g.minAccepted<g.need?tr(` At least ${g.minAccepted} must be accepted. Papers under review count toward the rest.`,
        ` 至少 ${g.minAccepted} 篇得录用。剩下的可以用在审论文凑齐。`):
      tr(' Only acceptances count. Miss the cutoff and you could leave with an MS.',
        ' 只有录用的论文才算数。到期还差论文，可能只能拿硕士离校。'));
  const ready=draft && ['Ready','Advisor Review'].includes(draft.status);
  const immature=draft && !ready && (draft.draft+20<60 || draft.progress+15<40);
  const note=immature?tr('Research '+Math.floor(draft.progress)+'/40 · draft '+Math.floor(draft.draft)+'/60. Even a short paper needs more work.',
    '研究 '+Math.floor(draft.progress)+'/40 · 初稿 '+Math.floor(draft.draft)+'/60，改成短文也得补实验或写作'):
    ready?tr('Decision a month after submission · less exposure','改成短文，投出后一个月出结果，曝光少'):
      tr('Lose sleep cutting pages · decision in one month','熬夜删成短文，投出后一个月出结果');
  const labels={
    plan:g.metric==='course'?[tr('Do my lab work and leave the assignment','照常做实验，暂不补交作业'),tr('Keep my class schedule','照旧修课')]:
      draft?[tr('Stick with the full-length paper','继续写长文，不改投短文'),tr('More visibility if accepted · reviews could come too late','录用后曝光更多，结果可能赶不上截止日')]:
      b.pending.length?[tr('Wait for the reviews','先等审稿结果'),tr('Keep working as planned','手头的事照旧做')]:
      [tr('Reserve the time for research','把时间留给课题'),tr('No new commitments','暂时不接别的事')],
    study:[tr('Turn in the missing assignment','补交作业'),tr('Course progress +10 · less lab time','课程进度 +10，少做一轮实验')],
    short:draft && [label(s,draft)+tr(' · Cut it to a workshop paper',' · 改成短文投研讨会'),note],
    together:b.partner && [tr('Write and submit tonight with ','今晚和')+givenName(b.partner)+tr('','合写短文投出去'),
      tr('First author · decision in a month · health −7, energy −19','你当一作 · 一个月出结果 · 健康 −7，精力 −19')],
    back:signer && [tr('Get my extension form signed now','提前办好延期申请的签字'),signature(signer)+tr(' · less pushback if I appeal',' · 以后申请延期，少和导师起冲突')],
    rest:[tr('Take the weekend off','这周末，先不碰邮箱'),tr('Recover energy · lose trust','恢复精力，损失信任')],
    practice:[tr('Practice Q&A with my lab','找同门排练'),tr('Sharpen my answers · costs energy','多练几轮问答，消耗精力')],
  };
  const cutoff=extended?tr('Enrollment ends','学籍到期'):tr('End of funding','资助截止');
  return chapter('report',title,body,labels,(unbooked?cutoff:examName(g.kind))+' · '+tr('File check','材料预审'));
}

function hearing(s,b) {
  const {g,reason,degree,review,canContinue,extra,signer,filed}=b;
  const title=reason==='vote'?tr('“Please stay a moment.”','成绩出来了，教务员请你留下'):
    canContinue?tr('Before you sign','还有一次机会'):tr('The other side of the form','离校前，还能做一件事');
  let body;
  if(!canContinue) {
    const why=reason==='vote'?tr('The department denied your request for a retake.','重考申请没再获批。'):
      reason==='clock' && !b.shortfall && longRun(s)?tr('Enrollment ended before you could defend.','没能赶在学籍到期前答辩。'):
      reason==='clock' && !b.shortfall?tr('The room was never booked. The funding ran out.','答辩室没订上，经费先到期了。'):
      tr('You missed the deadline. The department denied your extension.','已经过了截止日，学院没再批延期。');
    body=why+(degree?tr(' Your PhD ends with an MS.',' 博士读到这里，能领一张硕士文凭。'):
      tr(' You leave without a degree.',' 学分不够，没能拿到学位。'))+
      tr(' The coordinator offers to help with one last thing. “Your paper or your résumé?”',' 教务员问：“走之前，想先把手上的论文安排好，还是找人帮你看看简历？”');
  } else if(reason==='vote') {
    body=tr('The committee voted no. Someone’s already penciled in your exit date. You can still ask for one last retake.',
      '委员会没让你过。离校日期已经有人替你填了，用的是铅笔。还能争取最后一次重考。');
  } else if(reason==='clock') {
    body=tr('The last defense slot just opened up. “Can you go on now? We still have the sandwiches.”',
      '今天最后一场答辩临时取消了。教务员问：“现在能上吗？连三明治都给你留着。”');
  } else if(reason==='condition') {
    body=tr('Your conditional pass is expiring. No acceptance email yet. The coordinator says you can still ask for an extension.',
      '预考时答应补交的论文录用通知，到期还没拿到。教务员提醒你，还能申请一次延期。');
  } else {
    body=tr('Your paperwork was incomplete. You’re off today’s exam list. The coordinator flips the form over. “You can request an extension here.”',
      '因为材料不齐，你没排上今天的考试。教务员翻到表格背面：“这儿可以申请延期。”');
  }
  const ends=degree?tr('Leave with an MS','拿硕士离校'):tr('Leave without a degree','离校，不授予学位');
  return chapter('office',title,body,{
    room:[tr('Defend today','接下空出的名额，今天就答辩'),tr('No time to rehearse','来不及排练了')],
    wait:review && [tr('Request an extension with my submission receipt','用投稿回执申请延到审稿结束'),tr('Wait until ','等到 ')+next(s,review)+tr(' · still needs acceptance','，仍须录用')],
    file:b.draft && [label(s,b.draft)+tr(' · Submit a four-page version tonight',' · 今晚改成四页短文投出去'),
      tr('Workshop decision in a month · lose sleep and trust','一个月内必须录用 · 伤身体，导师也会不满')],
    cosign:signer && [signer.name?tr('Ask '+signature(signer)+' to co-sign','请 '+signature(signer)+' 签字帮我延期'):
      tr('Appeal with ','凭')+signature(signer)+tr('','申请延期'),
      shortLabel(extra,s)+tr(' · ',' · ')+(filed?tr('Already signed','已提前签字'):tr('Risk upsetting my advisor','导师关系受损'))],
    teach:extra!=null && [tr('TA another course','再当一门课的助教，换取延期'),tr('Until ','延至 ')+shortLabel(extra,s)+tr(' · costs energy','，消耗精力')],
    master:[ends,tr('Decline to appeal · leave the PhD','不再申请延期，结束博士生涯')],
    fail:[ends,tr('Close my file','放弃延期，办理退学')],
    credit:[tr('Protect my authorship credit','保留论文署名，留下私人邮箱'),ends],
    job:[b.friend?tr('Ask '+givenName(b.friend)+' for a job lead','请'+givenName(b.friend)+'帮我内推'):
      tr('Book the last career center appointment','约一次就业咨询'),ends],
  },examName(g.kind)+' · '+tr('Graduate Studies','研究生院'));
}

const plan={
  write:[['Finish the draft','接着写论文初稿'],['Writing · less energy','推进写作，消耗精力'],['You find a fourth way to say “more work is needed.”','“有待进一步研究”终于换了种写法。']],
  research:[['Run experiments','把时间用来跑自己的实验'],['Research · costs energy','做实验，消耗精力'],['Three weeks of work fit in one row of Table 2.','表格多了一行。只有你知道一行要花多久。']],
  career:[['Practice job interviews','练习面试'],['Job prep · lab work on hold','准备求职，暂缓研究'],['Even your reflection asks about the gap in your résumé.','浴室镜子里的面试官还有一个追问。']],
  network:[['Go to the seminar lunch','参加研讨会午餐'],['More visibility · travel costs','增加曝光，有出行开销'],['A professor waves at you in the hallway. You check behind you. Nobody there.','走廊里有人向你挥手。这回你认得了。']],
  coursework:[['Catch up on coursework','补上落下的课'],['Course credit and exam prep','补学分，备考'],['You put your lecture notes in order. Lecture six appears to have been a personal day.','按顺序理好讲义。第六讲失踪了。']],
  rest:[['Catch up on sleep','把觉补回来'],['Recover energy · my advisor might notice','恢复精力，导师可能不满'],['You wake up before the alarm and let it ring anyway.','你比闹钟醒得早。第一次有空听完了整段铃声。']],
  life:[['Run errands','处理生活杂事'],['Recover and reduce stress','喘口气，缓解压力'],['You open the fridge. There’s a vegetable in there and you bought it on purpose.','买菜、洗衣、收快递。冰箱里终于有了不靠微波炉也能吃的东西。']],
};
export function intervalReceipt(p) {
  if(p.result==='summons') return tr('You block the time. A meeting invite lands on top of it.','刚排好日程，临时会议的邀请就来了。正好撞上。');
  return local(plan[p.choice]?.[2])||tr('You’ve blocked off the time.','你把时间腾了出来。');
}
function interval(s,scene) {
  const {elapsed,season,manual}=scene.info;
  const project=activeProject(s);
  const file=project?.kind==='thesis'?tr('Dissertation','毕业论文'):project && !project.prior?label(s,project):'';
  const title=season && !s.journey.objectives?tr('The next three months','接下来三个月'):tr('This month is yours','这个月，你来定');
  const draft=Math.floor(project?.draft||0);
  const body=(elapsed>1?tr(elapsed+' months went by. ',elapsed+' 个月过去了。'):'')+
    (file && ['Idea','Prototype','Experiments','Drafting'].includes(project.status)?
      draft?tr(file+' is '+draft+'% written. What gets your time?',file+' 写到 '+draft+'%。这阵子先忙什么？'):
        tr(file+' has a title and a blinking cursor. Where do you start?',file+' 目前只写了标题。这阵子先忙什么？'):
      tr('Your calendar’s clear. Quick, before anyone checks your availability.','日历上居然有空。趁导师还没发现，先安排点自己的事。'));
  const choices=scene.options.map(({id,detail})=>[id,plan[id]?plan[id].slice(0,2).map(local):[t(detail.name),t(detail.desc)]]);
  return chapter('lab',title,body,Object.fromEntries(choices),tr('Calendar','日历')+
    (manual?tr(' · My schedule',' · 自己排期'):''));
}

export function interventionView(s,scene) {
  if(scene.kind==='interval') return interval(s,scene);
  return scene.kind==='hearing'?hearing(s,scene.info):audit(s,scene.info);
}
