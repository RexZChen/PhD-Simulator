import { schoolName } from '../i18n/companies.js';
import { tr } from './reader-text.js';
import { personName } from '../i18n/people.js';
import { esc } from './helpers.js';
import { packetStrength } from '../engine/letters.js';
import { LETTERS_REQUIRED,supervisorSigned } from '../data/letters.js';
import { past } from '../data/degree.js';
import { excerpt } from './reference-excerpts.js';

function packet(s) {
  const submitted=s.jobs.faculty?.packet;
  const asked=s.letters?.asked||[];
  const included=asked.filter(w=>w.status==='yes' && (!submitted || submitted.ids.includes(w.id)));
  const score=submitted?.score??Math.round(packetStrength(s).score);
  const complete=submitted?.complete??(included.length>=LETTERS_REQUIRED && supervisorSigned(s,included));
  return {included,score,complete,missingSupervisor:!complete && included.length>=LETTERS_REQUIRED};
}
export function applicationReview(s) {
  if(s.phase!=='ending' || !s.letters?.asked?.length && !s.jobs.faculty?.packet) return;
  const f=s.jobs.faculty;
  const {included,complete,score,missingSupervisor}=packet(s);
  const k=f?.pool;
  // An exam or a funding exit can end the degree between filing and
  // shortlisting. Keep the letters, but never invent a vote or a rank.
  if(f?.stage==='sent') return {
    kind:'market',label:schoolName(f.org),big:included.length,
    title:tr(included.length===1?'letter on file':'letters on file','封信已到'),
    body:tr('You left the PhD before the shortlist came out. The portal still said “Under consideration.”',
      '你离开博士项目那天，初面名单还没出。申请系统里还写着“正在审阅”。'),
  };
  const interrupted=['zoom','waiting','campus','voting'].includes(f?.stage);
  const report=k?{
    big:'#'+k.rank,title:tr('of '+f.size+' files',' / '+f.size+' 份材料'),
    body:interrupted?tr('Your last day in the program came before the department’s decision.',
      '系里还没定下来要谁。你在学校的最后一天先到了。'):
      f.vote===1 && s.jobs.regional?.stage==='expired'?tr('The vote went your way. The start date came and went while you were still here.',
        '投票通过。新单位开学那天，你还没能从这里毕业。'):
      f.vote===1?tr('You made it through the vote. The department asked for one more letter. This one was yours to send.',
        '投票通过。系里等你回信，决定要不要接下这份工作。'):
      f.vote?tr('They hired someone else. The hotel still sends you birthday discounts.',
        '岗位给了别人。住过的那家酒店，倒是年年记得你的生日。'):
      f.talk?tr('No campus visit. For months, your calendar kept trying to open the video link.',
        '没等来去学校的机票。日历还记得那个会议室的密码。'):
        tr(`The first ${f.interviews} got a video call. The rest of the department’s email was about how hard it was to choose.`,
        `前 ${f.interviews} 名收到视频面试邀请。系里用了剩下三段话解释，这个决定有多难。`),
    stats:[['mail',included.length,tr('Letters','推荐信')],
      f.talk?['talk',f.talk.place+'/'+f.interviews,tr('Video rank','初面排名')]:['talk',f.interviews,tr('Video slots','初面名额')],
      f.vote?['cite',f.vote+'/'+f.visitors,tr('Final rank','最终排名')]:['cite',f.visitors,tr('Campus slots','到校名额')]],
  }:missingSupervisor?{
    big:included.length,title:tr('letters, no supervisor','封信，缺导师那封'),
    body:tr('The portal counted every signature. The line marked “supervisor” stayed blank.',
      '系统一封也没漏算。“导师”那一栏，还是空的。'),
  }:{
    big:complete?score:included.length+'/'+LETTERS_REQUIRED,title:complete?tr('letter score','推荐信评分'):tr('letters','封推荐信'),
    body:complete?tr('A score out of 100. What they wrote finally catches up with how fast they replied.',
      '满分 100。猜猜那位十秒就回了“当然可以”的老师，写了多少好话？'):
      tr('Some applications are decided by the time the last reminder goes out.', '有些申请，最后一封催信发出去的时候，结果就定了。'),
  };
  const label=k?tr('File review · ','初筛排名 · ')+schoolName(f.org):schoolName(f?.org) || tr('Confidential','密封件');
  return {kind:'market',label,...report};
}

export const fileTitle=()=>tr('Inside the envelopes','拆开推荐信');
export function referenceReview(s) {
  if(s.phase!=='ending') return '';
  const f=s.jobs.faculty;
  const {included,score,complete,missingSupervisor}=packet(s);
  const k=f?.pool;
  const support=tr('Advisor','导师'),outside=tr('Collaborator','合作者');
  const role={advisor:support,committee:tr('Committee','委员'),mentor:tr('Mentor','实习导师'),collaborator:outside,
    senior:tr('Faculty','教授'),postdocmate:tr('Postdoc','博士后'),chair:tr('Department chair','系主任')};
  const line=(name,body,points='',quote='')=>{
    const alias=personName(name);
    const signature=alias!==name?`<small lang="en">${esc(name)}</small>`:'';
    return `<li><div><b>${esc(alias)}</b><span>${esc(points)}</span></div>${signature}
      <p>${esc(body)}</p>${quote?`<blockquote>“${esc(quote)}”</blockquote>`:''}</li>`;
  };
  const appointed=past(s,'committee');
  const writers=included.map(w=>{
    const seat=appointed?.ref?.replace(/^Prof\. /,'')===(w.person||w.name)?.replace(/^Prof\. /,'');
    const words=w.darkHorse?tr('The reply sounded better than the letter.','回信比推荐信热情。'):
      w.quality>=75?tr('Strong endorsement','强推'):w.quality>=55?tr('Supportive','明确支持'):
      w.quality>=40?tr('A careful yes','措辞保留'):tr('Faint praise','不痛不痒');
    const badge=seat?tr('Your pick for the committee','你请来的委员'):role[w.kind]||outside;
    return line(w.person||w.name,badge+' · '+words,Math.round(w.quality)+'/100',excerpt(s,w,seat));
  });
  const denied=(s.letters?.asked||[]).filter(w=>w.status==='no').map(w=>line(w.person||w.name,
    (role[w.kind]||outside)+' · '+tr('Declined','婉拒')));
  if(s.flags.withheldBy && !included.some(w=>w.advisorId===s.flags.withheldBy)) {
    const who=s.advisors.find(a=>a.id===s.flags.withheldBy);
    denied.push(line(who?.name||support,tr('No new letters after you went to the committee.','换主席那件事之后，导师没再给你写新信。')));
  }
  const context=k?tr(
    `${f.org} · #${k.rank} of ${f.size} simulated applicants. The share of other applicants you outranked`,
    `${schoolName(f.org)}，本局模拟 ${f.size} 位申请人，初筛第 ${k.rank}名。下面分别看整份申请和推荐信的排名。`):
    tr('No comparative rank was recorded for this file.','这份材料没有进入模拟排位。');
  const bar=(label,percent)=>`<div><dt>${esc(label)}</dt><dd><i aria-hidden="true" style="--pct:${percent}%"></i>${percent}%</dd></div>`;
  const chart=k?`<dl class="b-ranks">${bar(tr('Whole file','整份申请'),k.percentile)}
    ${bar(tr('Letters only','只看推荐信'),k.letterPercentile)}</dl>`:'';
  const status=complete?tr('Letters · '+score+'/100','推荐信综合评分 · '+score+'/100'):
    missingSupervisor?tr('Incomplete packet · Supervisor’s letter missing','未集齐有效推荐信 · 缺导师推荐信'):
      tr('Incomplete packet','未集齐有效推荐信');
  const note=tr('A look behind the simulation. Outside letters carry more weight. A single reservation can outweigh several endorsements.',
    '这是游戏结算时才能翻看的模拟档案。组外来信权重更高，一封带保留意见的信，可能压过好几句好话。');
  return `<section class="b-review"><p>${esc(context)}</p>${chart}<h3>${esc(status)}</h3>
    <ul>${writers.join('')}${denied.join('')}</ul><p class="j-note">${note}</p></section>`;
}
