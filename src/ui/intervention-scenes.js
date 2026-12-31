import { shortLabel } from '../data/calendar.js';
import { longRun } from '../data/horizon.js';
import { creditedPapers } from '../data/objectives.js';
import { negotiating, openQuestion } from '../data/defense-talk.js';
import { folio,manuscriptNo } from '../data/manuscripts.js';
import { activeProject,firstName } from '../engine/state.js';
import { t } from '../i18n/index.js';
import { esc } from './helpers.js';
import { tr, local, chapter, examName } from './reader-text.js';

const label=(s,p)=>tr('Paper ','稿件 ')+folio(manuscriptNo(s,p));
const next=(s,p)=>shortLabel(p.timeline.decision,s);
const signature=b=>({
  minutes:tr('the signed minutes','那份签过字的纪要'),
  fellow:tr('my fellowship letter','自己的奖学金批文'),
  reader:tr('Prof. '+b?.name,b?.name+' 老师'),
  advisor:tr('my advisor','导师'),
})[b?.id];

export function interventionName(p) {
  if(p.kind==='interval') return tr('Time I kept','给自己留的时间');
  const key=p.key.split('@')[0];
  return examName(key)+' · '+(p.kind==='audit'?tr('File check','材料预审'):tr('Petition','复议'));
}

const pendingLine=(s,p)=>{
  const venue=p.submissionHistory?.at(-1)?.venue;
  return (venue||label(s,p))+' · '+tr('decision ','回信 ')+next(s,p);
};

// The fax stays small enough to read before touching any of the options.
// The calendar date is the actual hearing, including a negotiated new one.
export function registrarSlip(s,scene) {
  if(!['audit','hearing','petition'].includes(scene.kind)) return '';
  const {g=scene.info,reason,pending=[]}=scene.info;
  const vote=reason==='vote';
  const date=shortLabel(g.date,s);
  const mark=vote?tr('Not passed','未通过'):g.metric==='course'?tr('Coursework','课程进度'):
    g.chapters?tr(`Incl. ${g.chapters} ch.`,`含 ${g.chapters} 章`):
    g.kind==='defense' && negotiating(s) && !openQuestion(s)?tr('Agreed with advisor','与导师约好'):tr('Accepted','主导录用');
  const count=vote?tr('Attempt ','第 ')+s.milestones[g.kind+'Attempts']+tr('',' 次'):
    g.kind==='defense' && openQuestion(s)?g.have:g.have+' / '+g.need;
  const credited=creditedPapers(s,g,pending);
  const rows=pending.slice(0,2).map(p=>{
    const counted=credited.has(p.id);
    const late=!counted && p.timeline.decision>g.date;
    return '<div class="i-row"><span>'+esc(pendingLine(s,p))+'</span><b class="'+(late?'i-late':'')+'">'+
      (counted?tr('Counted','在审已抵'):late?tr('Too late','晚于截止'):tr('In review','仍在审'))+'</b></div>';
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
  const title=b.final?tr('The date is in ink','日期已经写死了'):renewal?tr('What will you do with it?','多出来的时间，给谁？'):
    g.metric==='course'?tr('An incomplete','还差一门课'):
    pending?tr('A blank on the form','有一栏还是空的'):
    tr(d===1?'One paper short':d+' papers short','还差 '+d+' 篇');
  const body=(b.final && extended?
    tr('The room still needs a name. Your enrollment already has an end date.','答辩室门口还没贴你的名字。学籍表上的截止日期倒是早就填好了。'):
    b.final?
    tr('The room still needs a name. The last paycheck already has a date.','答辩室门口还没贴你的名字。最后一张工资单已经有了日期。'):
    renewal && extended?
    tr('The room booking moved. The enrollment deadline didn’t.','会议室往后挪了。学籍到期日没挪。'):
    renewal?
    tr('The room booking moved. The last paycheck didn’t.','会议室往后挪了。最后一张工资单没挪。'):
    unbooked?tr('“When are you defending?” You ask the department. They ask you the same thing.',
      '你问系里什么时候能答辩。系里说，正想问你呢。'):
    pending?tr('“What did your advisor say?” You show them an empty inbox.','“导师怎么说？”你把空荡荡的收件箱给教务员看。'):
    agreed?tr('“What did you two agree on?” You unfold your copy.','“你和导师怎么约的？”你摊开手里的备份。'):
    tr('The registrar circles the number in red. “Everyone misses the small print.”','教务员拿红笔圈了个数。“这行小字，年年都有人漏看。”'))+
    (g.metric==='course'?tr(' You need the credits to sit the prelim.',' 学分不够，进不了预考。'):
      pending && extended?tr(' Settle the terms with your advisor before enrollment ends.',' 学籍到期前，得和导师谈妥答辩条件。'):
      pending?tr(' Settle the terms with your advisor before funding runs out.',' 资助到期前，得和导师谈妥答辩条件。'):
      g.agreed && g.minAccepted<g.need?tr(` At least ${g.minAccepted} must be accepted. A review receipt can cover the rest.`,
        ` 至少 ${g.minAccepted} 篇得录用。剩下的，在审回执也算。`):
      tr(' Only acceptances count. Miss the cutoff and you could leave with an MS.',
        ' 只算录用。到期还缺篇数，可能只能拿硕士离校。'));
  const ready=draft && ['Ready','Advisor Review'].includes(draft.status);
  const immature=draft && !ready && (draft.draft+20<60 || draft.progress+15<40);
  const note=immature?tr('Research '+Math.floor(draft.progress)+'/40 · draft '+Math.floor(draft.draft)+'/60. Still needs work after the cut.',
    '研究 '+Math.floor(draft.progress)+'/40 · 初稿 '+Math.floor(draft.draft)+'/60，删完还得再赶工'):
    ready?tr('Once cleared, a one-month review · less prestige','获准投出后一个月回信，曝光较少'):
      tr('Cut scope and sleep · one month after submission','缩小课题，熬夜赶稿，投出后一个月回信');
  const labels={
    plan:g.metric==='course'?[tr('Protect the lab time','把时间留给实验室'),tr('Keep the usual study schedule','照旧修课')]:
      draft?[tr('Keep the full paper','保留长文'),tr('More exposure if accepted · reviews can run late','录用后曝光更多，回信可能太晚')]:
      b.pending.length?[tr('Wait for the reviews','先等审稿结果'),tr('Leave my work schedule alone','手头的事照旧做')]:
      [tr('Keep my research time','把时间留给课题'),tr('No new commitments','暂时不接别的事')],
    study:[tr('Redo the missing assignment','补交作业'),tr('10 course points · less time in the lab','课程进度 +10，少做一轮实验')],
    short:draft && [label(s,draft)+tr(' · Aim for the workshop',' · 改投 workshop'),note],
    together:b.partner && [tr('Write it tonight with ','和 ')+firstName(b.partner.name)+tr('',' 今晚合写短文'),
      tr('Lead author · decision in one month · health −7, energy −19','你主笔 · 一个月回信 · 健康 −7，精力 −19')],
    back:signer && [tr('Get a signature now','先去补个签名'),signature(signer)+tr(' · less friction if I appeal',' · 给复议留条后路')],
    rest:[tr('Take the weekend off','这周末，先不碰邮箱'),tr('Recover energy · costs trust','恢复精力，损失信任')],
    practice:[tr('Rehearse with the lab','找同门排练'),tr('Get ready for questions · costs energy','多练几轮问答，消耗精力')],
  };
  const cutoff=extended?tr('Enrollment ends','学籍到期'):tr('End of funding','资助截止');
  return chapter('report',title,body,labels,(unbooked?cutoff:examName(g.kind))+' · '+tr('File check','材料预审'));
}

function hearing(s,b) {
  const {g,reason,degree,review,canContinue,extra,signer,filed}=b;
  const title=reason==='vote'?tr('“Please stay a moment.”','“你先留一下。”'):
    canContinue?tr('Before you sign','先别签字'):tr('The other side of the form','表格的背面');
  let body;
  if(!canContinue) {
    const why=reason==='vote'?tr('No further sitting was approved.','重考申请没再获批。'):
      reason==='clock' && !b.shortfall && longRun(s)?tr('Enrollment ended before you could defend.','没能赶在学籍到期前答辩。'):
      reason==='clock' && !b.shortfall?tr('The room was never booked. The funding ran out.','答辩室没订上，经费先到期了。'):
      tr('The deadline has passed. No further extension was approved.','已经过了截止日，学院没再批延期。');
    body=why+(degree?tr(' Your PhD ends with an MS.',' 博士读到这里，能领一张硕士文凭。'):
      tr(' You leave without a degree.',' 学分不够，没能拿到学位。'))+
      tr(' The back of the form asks what to forward.',' 教务员把表翻过来。“还要转寄什么？”');
  } else if(reason==='vote') {
    body=tr('The committee voted no. Someone has already filled in your exit date in pencil. You can ask for one more sitting.',
      '委员会没让你过。离校日期已经有人替你填了，用的是铅笔。还能争取最后一次重考。');
  } else if(reason==='clock') {
    body=tr('The last defense slot just opened up. The professor who canceled left the sandwiches.',
      '最后一个答辩时段有人退订。三明治没退。');
  } else if(reason==='condition') {
    body=tr('Your conditional pass expires without an acceptance. The registrar holds the envelope open. “Anything to add?”',
      '预考附带的那篇录用，到期没交上。教务员没封信封。“还有材料要补吗？”');
  } else {
    body=tr('You’re off the list for today. The registrar turns the form over. “There’s a box back here.”',
      '今天的名单里没你。教务员把表翻了个面。“背后还有一栏。”');
  }
  const ends=degree?tr('Leave with an MS','拿硕士离校'):tr('Leave without a degree','离校，不授予学位');
  return chapter('office',title,body,{
    room:[tr('Take the room today','今天就上场'),tr('No rehearsal','来不及排练了')],
    wait:review && [tr('File my submission receipt','递交在审回执'),tr('Hold until ','等到 ')+next(s,review)+tr(' · still needs acceptance','，仍须录用')],
    file:b.draft && [label(s,b.draft)+tr(' · Send four pages tonight',' · 今晚压成四页投出去'),
      tr('Workshop · a month to get accepted · lose sleep and trust','短会，一个月内须录用，透支健康和信任')],
    cosign:signer && [signer.name?tr('Ask '+signature(signer)+' to co-sign','请 '+signature(signer)+' 联名复议'):
      tr('Appeal with ','凭')+signature(signer)+tr('','申请复议'),
      shortLabel(extra,s)+tr(' · ',' · ')+(filed?tr('Already signed','已提前签字'):tr('Strain with my advisor','导师关系受损'))],
    teach:extra!=null && [tr('Take another class as TA','再接一门助教课'),tr('Until ','延至 ')+shortLabel(extra,s)+tr(' · costs energy','，消耗精力')],
    master:[ends,tr('Decline the appeal · ends the PhD','放弃复议，结束博士生涯')],
    fail:[ends,tr('Close my file','关闭档案')],
    credit:[tr('Keep my name on the work','留下署名和私人邮箱'),ends],
    job:[b.friend?tr('Ask '+firstName(b.friend.name)+' for a job lead','请 '+firstName(b.friend.name)+' 帮我内推'):
      tr('Take the last careers appointment','约一次就业咨询'),ends],
  },examName(g.kind)+' · '+tr('Graduate Studies','研究生院'));
}

const plan={
  write:[['Finish the draft','接着写稿'],['Writing · less energy','推进写作，消耗精力'],['You find a cleaner way to say “more work is needed.”','“有待进一步研究”终于换了种写法。']],
  research:[['Keep the lab time','留给自己的课题'],['Run the experiments · less energy','做实验，消耗精力'],['A new row in the table. You know how long a row takes.','表格多了一行。只有你知道一行要花多久。']],
  career:[['Practice interviewing','练习面试'],['Prepare for jobs · put the lab on hold','准备求职，暂缓研究'],['The interviewer in your bathroom mirror has a follow-up.','浴室镜子里的面试官还有一个追问。']],
  network:[['Go to the seminar lunch','参加研讨会午餐'],['More visibility · travel costs','增加曝光，有出行开销'],['Someone waves at you in the corridor and you know why.','走廊里有人向你挥手。这回你认得了。']],
  coursework:[['Catch up on class','补上落下的课'],['Course credit and exam prep','补学分，备考'],['You put the lecture notes in order. Lecture six is missing.','按顺序理好讲义。第六讲失踪了。']],
  rest:[['Catch up on sleep','把觉补回来'],['Recover energy · my advisor may notice','恢复精力，导师可能不满'],['You wake up before the alarm and let it ring anyway.','你比闹钟醒得早，还是等它响完了。']],
  life:[['Get the errands done','处理生活杂事'],['Recover and reduce stress','喘口气，缓解压力'],['The refrigerator contains a vegetable you bought on purpose.','冰箱里有一棵你专门去买的青菜。']],
};
export function intervalReceipt(p) {
  if(p.result==='summons') return tr('You block the time. A meeting invite lands on top of it.','时间刚圈好，一封会议邀请就压了上来。');
  return local(plan[p.choice]?.[2])||tr('You make time for it.','你把时间腾了出来。');
}
function interval(s,scene) {
  const {elapsed,season,manual}=scene.info;
  const project=activeProject(s);
  const file=project?.kind==='thesis'?tr('Dissertation','毕业论文'):project && !project.prior?label(s,project):'';
  const title=season?tr('The next three months','接下来三个月'):tr('This month is yours','这个月，你来定');
  const draft=Math.floor(project?.draft||0);
  const body=(elapsed>1?tr(elapsed+' months went by. ',elapsed+' 个月过去了。'):'')+
    (file && ['Idea','Prototype','Experiments','Drafting'].includes(project.status)?
      draft?tr(file+' is '+draft+'% written. What gets your time?',file+' 写到 '+draft+'%。这阵子先忙什么？'):
        tr(file+' has a title and a blinking cursor. Where do you start?',file+' 有了标题，还有一个闪烁的光标。先干点什么？'):
      tr('There’s a gap in your calendar. Quick, before anyone spots it.','日历上居然还有空。快，趁没人发现。'));
  const choices=scene.options.map(({id,detail})=>[id,plan[id]?plan[id].slice(0,2).map(local):[t(detail.name),t(detail.desc)]]);
  return chapter('lab',title,body,Object.fromEntries(choices),tr('Calendar','日历')+
    (manual?tr(' · My schedule',' · 自己排期'):''));
}

export function interventionView(s,scene) {
  if(scene.kind==='interval') return interval(s,scene);
  return scene.kind==='hearing'?hearing(s,scene.info):audit(s,scene.info);
}
