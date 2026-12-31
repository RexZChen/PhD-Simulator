import { lastMonth,longRun } from '../data/horizon.js';
import { lastYearScene,playLastYear } from './last-year.js';
import { t } from '../i18n/index.js';
import { connection,exposure,readings } from '../data/degree.js';
import { defenseRecord,objectiveRun } from '../data/objectives.js';
import { markSearchDisclosed } from './jobsearch.js';
import { timelyOffers } from '../data/placements.js';
import { proposalScene,playProposal } from './proposal.js';
import { prelimScene,playPrelim } from './prelim.js';
import { sealedPaper } from '../data/story.js';
import { openQuestion, openingBid, responses, talks } from '../data/defense-talk.js';
import { venueById } from '../data/venues.js';
import { revealedPapers } from '../data/album.js';
import { decision, narrate } from './terms.js';
import { onSabbatical } from './advisor.js';
import { effects } from './state.js';

// These are meetings across semesters. A calendar click, gift or language
// switch while a question is open must never reroll it underneath the player.
function negotiation(s) {
  const history=talks(s);
  const a=s.advisor;
  const slow=['ghost','warlord','empire'].includes(a.archetype) || a.toxicity>=65;
  const warm=a.caring>=70 && a.ambition<80;
  const old=history.at(-1);
  const previous=old?.choice;
  const changed=!!old && old.ref!==a.id;
  const brought=choice=>history.some(p=>p.choice===choice);
  const strong=revealedPapers(s).find(d=>!d.file.outcome.endsWith('Reject') && venueById[d.file.venueId]?.tier===1);
  const backing=brought('sample') || brought('outline') || brought('chair') || brought('minutes') || !!strong;
  const trust=old?.before?.advisor??50;
  const direct=brought('date') || brought('chair');
  const info={round:history.length+1,previous,changed,backing,venue:strong?.file.venue};
  if(objectiveRun(s)) {
    if(!old) return {key:'ask',at:warm?6:slow?11:8,info};
    if(old.key==='ask' && !(warm && direct && !changed))
      return {key:'proof',at:old.month+(direct?10:slow?16:13),info};
    const scope=s.milestones.scope;
    if(!scope) return;
    const late=s.month>=60;
    if(old.key==='proof' && !late && (changed || (slow && !direct && trust<72) || (!backing && trust<55)))
      return {key:'delay',at:scope.month+1,info};
    const wait=previous==='wait'?9:previous==='ally'?2:direct?3:slow?7:5;
    const at=Math.min(60,Math.max(scope.month,old.month)+wait);
    return termsFor(s,at,info);
  }
  if(!old) return {key:'ask',at:warm?4:slow?9:6,info};
  if(old.key==='ask') {
    // In a supportive lab, a written agenda can earn an immediate answer
    // at the second meeting. It still takes more than a year of work.
    if(warm && (direct || trust>=65) && !changed)
      return deal(Math.max(19,old.month+10),s,info);
    return {key:'proof',at:old.month+(direct?7:slow?13:10),info};
  }
  if(old.key==='proof' && s.month<41 && (changed || (slow && !direct && trust<72) ||
      (!backing && trust<55)))
    return {key:'delay',at:old.month+(slow?10:8),info};
  const wait=previous==='wait'?11:previous==='ally'?4:direct?6:slow?10:8;
  return deal(Math.max(22,old.month+wait),s,info);
}

function deal(at,s,info) {
  const bid=openingBid(s);
  return {key:'deal',at:Math.min(at,44),info:{...info,bid}};
}

// A funded lab can afford to wait for the journal. A student with an
// offer can ask the PI to count work that has already gone out for review.
// The choice changes the evidence required, never the number of chapters.
// Faculty keeps a historical vote after a job expires. Check the actual
// offer and its deadline, just as the timeline negotiation does.
const offerInHand=s=>timelyOffers(s).length>0;
function termsFor(s,at,info) {
  const a=s.advisor;
  const {need,qa}=s.milestones.scope;
  const offer=offerInHand(s);
  const lean=a.funding<40 || s.flags.fundingGap || s.raLost?.until>s.month;
  const funds=lean?-20:a.funding;
  const advisor=.37*(connection(s)-48)+.22*(a.caring-50)-.22*(a.ambition-60)-
    .18*(a.toxicity-30)+.38*(53-funds);
  const leverage=advisor+qa*.15+(exposure(s)-35)*.09+(offer?15:0)+(info.backing?4:0);
  const concession=leverage>=33?2:leverage>=5?1:0;
  const bid=Math.max(2,need-concession);
  const reason=offer?'offer':lean?'lean':a.funding>=70 && bid===need?'funded':
    qa<0?'answer':a.caring>=68?'warm':exposure(s)>=55?'known':'cautious';
  return {key:'deal',at,info:{...info,need,bid,reason,offer}};
}

export function defenseTalkScene(s) {
  // A desktop player may have worked through the last month without
  // signing. Settle the terms before offering a canceled defense slot.
  const finalReport=longRun(s) && s.stage==='report' && s.month===lastMonth(s) &&
    s.milestones.scope && openQuestion(s);
  if(sealedPaper(s) || s.phase!=='playing' || (s.stage!=='plan' && !finalReport) || !s.advisor || !s.program ||
     s.thesis || s.milestones.defense==='pass' || s.event || s.leaveWeeks || s.pendingRelocation) return;
  if(!openQuestion(s)) {
    if(!objectiveRun(s) || !s.milestones.scope || s.milestones.defenseMonth!=null || !offerInHand(s)) return;
    const history=talks(s),prior=history.at(-1),d=defenseRecord(s);
    if(prior?.key!=='deal' || d.have>=d.need || prior.value<=1 || prior.hadOffer) return;
    return decision('defenseTalk',responses.offer,{round:history.length+1,need:d.need,bid:prior.value},'offer');
  }
  if(s.month<44 && (s.internship || s.flags.remoteTerm || onSabbatical(s) || s.supervision?.kind==='handover')) return;
  let step=negotiation(s);
  if(!step) return;
  // A reader returning after years at the desktop still gets to counter
  // before the registrar runs a late audit. Do not book a surprise meeting
  // between choosing a venue and resolving its deadline.
  if(!objectiveRun(s) && s.month>=44 && step.key!=='deal' && step.info.round>1) step=deal(s.month,s,step.info);
  if(finalReport && step.key==='proof') step=termsFor(s,s.month,step.info);
  if(s.month<step.at) return;
  return decision('defenseTalk',responses[step.key],step.info,step.key);
}

const answers={
  date:[{energy:-3,readiness:2},'“Put it on our next agenda.” You do. In the file name, too.',
    '“放进下次议程吧。”你把它写进了议程，顺手写进了文件名。'],
  sample:[{energy:-4,skill:{writing:2}},'Three alumni send their tables of contents. All three are labelled FINAL. None match.',
    '三位师兄师姐都发来了目录。文件名都叫「最终版」，毕业标准各有各的。'],
  listen:[{trust:5,satisfaction:3,hope:3},'“One idea I can explain on the walk home.” For the first time, your advisor walks home with you.',
    '“好论文嘛，走回家这段路能讲明白。”那天导师第一次和你一起走回家。'],
  outline:[{energy:-6,readiness:5},'Your advisor draws a line through one chapter. “That one belongs in the appendix.” A small, beautiful funeral.',
    '导师划掉一章。“这部分放附录。”你又把剩下的数了一遍，怕自己高兴早了。'],
  chair:[{trust:-6,dependency:-4},'The chair accepts the invitation. Your advisor finds a free hour that did not exist ten minutes ago.',
    '主任点了接受。导师凭空多出一小时，十分钟前还没有。'],
  work:[{trust:5,satisfaction:6,stress:3},'“Let’s see the next result.” You add a column to the spreadsheet for what “next” means this week.',
    '“看下一个结果吧。”你给表格加了一列，专门记本周的「下一个」指什么。'],
  minutes:[{energy:-4,readiness:4},'Your email quotes the last two meetings. “Good catch.” This is now evidence.',
    '你把前两次的原话贴进邮件。导师回了个“对”。头一次觉得一个字也值得备份。'],
  ally:[{trust:-4,dependency:-6},'A committee member joins the thread. Your message acquires a reply before it acquires a typo correction.',
    '委员进了邮件组。你还没来得及撤回错别字，导师已经回复了。'],
  wait:[{trust:6,stress:-5},'You have a pleasant meeting about the weather. The forecast for graduation remains cloudy.',
    '这回没提毕业，你们聊了半天的天气。下学期再问吧。'],
};

export function playDefenseTalk(s,p,{info}) {
  p.ref=s.advisor.id;
  if(objectiveRun(s) && ['deal','offer'].includes(p.key)) {
    if(p.choice==='keep') {
      p.result='kept';
      effects(s,{stress:-3});
      narrate(s,p,'You put the offer back in the folder. The original agreement stands.',
        '你把录用通知塞回文件夹。今天不打这张牌，原约定照旧。');
      return;
    }
    const cut=p.choice==='cut' || p.choice==='show';
    const n=info.bid-Number(cut),k=info.need-n;
    p.value=n; p.target=info.need; p.result='signed';
    if(info.offer) p.hadOffer=true;
    if(info.offer || p.choice==='show') markSearchDisclosed(s);
    const witnessed=p.choice==='witness';
    effects(s,p.choice==='show'?{stress:-6,hope:5}:witnessed?{trust:-3,dependency:-8,hope:6}:
      cut?(info.backing?{energy:-4,hope:7}:{trust:-8,satisfaction:-4,stress:5,hope:4}):
      {trust:6,satisfaction:5,stress:-4});
    const en=p.choice==='show'?'“All right. One more under review.” You ask for that sentence by email.':
      witnessed?'The minutes are signed.':cut?'Your advisor replies “Agreed.” You save the email in three places.':
      'A handshake. You write down the exact words.';
    const zh=p.choice==='show'?'“行，在投的再算一篇。”你请导师把这句话发到邮箱里。':
      witnessed?'委员们在纪要下签了字。':cut?'导师回了个“同意”。这封邮件你做了三份异地备份。':
      '握了个手。你一个字都不敢漏，赶紧记在本子上。';
    narrate(s,p,`${en} Of ${info.need} new studies, ${n} need acceptance. Up to ${k} may be under review.`,
      `${zh}开题后 ${info.need} 项工作，至少 ${n} 篇录用，${k?'最多 '+k+' 篇在投可抵。':'每篇都得中。'}`);
    return;
  }
  if(p.key!=='deal') {
    const [delta,en,zh]=answers[p.choice];
    effects(s,delta);
    narrate(s,p,en,zh);
    return;
  }
  p.value=info.bid-Number(p.choice==='cut');
  p.result='signed';
  const n=p.value;
  if(p.choice==='cut') {
    effects(s,info.backing?{energy:-4,hope:7}:{trust:-8,satisfaction:-4,stress:5,hope:4});
    narrate(s,p,`From ${info.bid} to ${n} lead acceptances. Your advisor replies “Agreed.” You back it up in three places.`,
      `从 ${info.bid} 篇谈到 ${n} 篇一作录用。导师回了“同意”。你做了三份异地备份。`);
  } else if(p.choice==='witness') {
    effects(s,{trust:-3,dependency:-8,hope:6});
    narrate(s,p,`The committee signs off on ${n} lead acceptances. Someone takes a photo before the board gets wiped.`,
      `主导录用 ${n} 篇。委员们签了字。这次白板擦慢了一步。`);
  } else {
    effects(s,{trust:6,satisfaction:5,stress:-4});
    narrate(s,p,`You agree on ${n} lead acceptances. There's a number in your notebook where the question mark used to be.`,
      `说定了，一作录用 ${n} 篇。笔记本里那个问号终于能退休了。`);
  }
}

// A player may switch to the detailed desktop in the middle of this arc.
// Keep a single record of the meeting and the same quotations in both views.
export const agendaAtDesk=s=>lastYearScene(s) || prelimScene(s) || proposalScene(s) || defenseTalkScene(s);
export function discussAtDesk(s,{key,id,kind='defenseTalk'}) {
  const scene=agendaAtDesk(s);
  if(s.journey?.active || !scene || kind!==scene.kind || key!==scene.key || !scene.options.some(o=>o.id===id))
    throw new Error(t('That action is unavailable.'));
  const p={kind:scene.kind,key,choice:id,month:s.month,week:s.week,phase:s.phase,
    again:!!s.flags.secondCycle,start:s.history.length,auto:0,before:readings(s),papers:s.counts.accepted};
  if(kind==='lastYear') playLastYear(s,p,scene);
  else if(kind==='prelimPrep') playPrelim(s,p,scene);
  else if(kind==='proposalTalk') playProposal(s,p,scene);
  else playDefenseTalk(s,p,scene);
  p.end=p.direct=s.history.length;
  s.journey.pages.push(p);
}
