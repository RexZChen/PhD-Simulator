import { shortLabel } from '../data/calendar.js';
import { lastMonth, totalMonths, NOTICE_MONTH, PUSH_MONTH } from '../data/horizon.js';
import { meeting } from '../data/last-year.js';
import { effects, entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { chapter, local, prof, tr } from './reader-text.js';

const titles={
  renew:['“Did I get kicked out?”','“老师，我被开了？”'],
  push:['“Seven years. Time to graduate.”','“七年了，该毕业了。”'],
  appendix:['“Omitted for lack of space.”','“限于篇幅，细节略。”'],
  bell:['“Will all graduates please… Is this on?”','“请毕业生到……喂？喂？”'],
};
export const lastYearTitle=p=>local(titles[p.key]);
const line=(...pieces)=>pieces.filter(Boolean).join(' · ');
const gap=g=>Math.max(0,g.need-g.have);

// Show the same rounded changes as the receipt, including diminished hope,
// partial credit for trust and the part of a hotel bill that goes on a card.
function preview(s,delta) {
  const copy={journey:s.journey,hopeTarget:s.hopeTarget,readiness:s.readiness,relationship:{...s.relationship},
    projects:[],player:{stats:{...s.player.stats},hidden:{...s.player.hidden}}};
  effects(copy,delta);
  const names={energy:tr('Energy','精力'),health:tr('Health','健康'),stress:tr('Stress','压力'),
    hope:tr('Hope','希望'),readiness:tr('Prep','备考'),trust:tr('Trust','信任'),confidence:tr('Confidence','信心')};
  const value=(state,k)=>state.player.stats[k]??state.player.hidden?.[k]??state.relationship[k]??state[k];
  return line(...Object.keys(delta).map(k=>{
    const change=Math.round(value(copy,k))-Math.round(value(s,k));
    if(k==='money') return line(change && (change<0?'−$':'+$')+Math.abs(change),
      copy.debt && tr('$'+copy.debt+' on credit','刷卡 $'+copy.debt));
    return change && names[k]+' '+(change<0?'−':'+')+Math.abs(change);
  }));
}

const practice=s=>preview(s,{readiness:8,confidence:4}) || tr('Fully prepared','已准备充分');
function help(s,{focus,g},points) {
  if(focus==='thesis') return tr(`Dissertation up to +${points}`,`大论文最多 +${points}`);
  if(focus==='paper') return tr(`Paper draft up to +${points}`,`论文初稿最多 +${points}`);
  if(focus==='revisions' && gap(g)) return tr('Revisions +','修改进度 +')+Math.min(2,gap(g));
  return practice(s);
}

function nextStep(s,g) {
  const left=gap(g);
  if(g.kind==='deposit') return left?
    tr(`Defense passed. Revisions ${g.have}/${g.need}. Then submit the final copy to the library.`,
      `答辩已过，修改进度 ${g.have}/${g.need}。改完记得交终稿。`):
    tr('All edits done. Upload the final copy for the format check.','意见都改完了。上传终稿，过格式审查。');
  if(g.kind==='prelim') return tr('For the prelim you still need a submission and a 3.50 GPA.','预考要有一次投稿，GPA 至少 3.50。');
  if(g.kind==='condition') return tr('Your conditional prelim pass needs an acceptance. That paper also counts toward the three for your qual.',
    '先中一篇，补齐预考条件。这篇也算进开题要的三篇。');
  if(g.kind==='proposal') {
    if(left) return tr(`The qual requires 3 first-author acceptances. You have ${g.have}.`,
      `资格考得有 3 篇一作录用。现在有 ${g.have} 篇。`);
    return g.booked?tr('You’ve got the three acceptances. Rehearse your proposal.','三篇一作都中了。开题时间已定，先排练。'):
      tr('Your three first-author acceptances are in. Book the qual.','三篇一作都中了，先约资格考。');
  }
  if(!g.agreed) return tr(`We still need to agree on what counts for the ${g.need} studies you proposed.`,
    `开题时提的 ${g.need}项工作，得先谈好做到哪一步才算完成。`);
  if(left) {
    const n=Math.max(0,g.minAccepted-g.accepted);
    const rest=left-n;
    return tr(`We can count ${g.have} of the ${g.need} studies you proposed.`,`开题后的 ${g.need} 项，达标 ${g.have} 项。`)+
      (n?tr(` We need ${n} more acceptance${n===1?'':'s'}.`,`还得中 ${n} 篇。`):'')+
      (rest?tr(` The other ${rest} can still be under review.`,`剩下 ${rest} 篇在审就行。`):'');
  }
  const date=s.milestones.defenseMonth;
  if(date!=null) return tr(`Defense booked for ${shortLabel(date,s)}. Leave time for edits and the final upload.`,
    `答辩约在 ${shortLabel(date,s)}。得留时间改稿、交终稿。`);
  const thesis=s.projects.find(p=>p.kind==='thesis');
  if(thesis?.status==='Ready') return tr('I signed off on the dissertation. Book the defense.','大论文我签过字了。赶紧约答辩。');
  if(thesis?.status==='Advisor Review') return tr('The dissertation is in my inbox. You can book the defense once I sign.',
    '大论文到我邮箱了。等我签字就能约答辩。');
  return tr(`All ${g.need} studies count. Finish the dissertation and get my sign-off before you defend.`,
    `${g.need} 项工作都够了。写完大论文，签过字就能约答辩。`);
}

function push(s,info,rest,view) {
  const {g,paper}=info;
  const renewal=meeting(s,'renew');
  const lead=renewal?.choice==='teach'?
    tr('A student you taught hands in a keycard. You’re at the same counter to renew yours.',
      '去年你带过的学生来退门禁卡。你排在后面，办续期。'):
    renewal?.choice==='handoff'?
      tr('You’re on the third edition of your lab handoff guide. You still have the keys.',
        '去年写的交接文档已经出到第三版。钥匙还在你手里。'):
      tr('Your PI taps “Expected graduation” on the renewal form. Last year you wrote in this month.',
        '导师指着门禁续期表上的「预计毕业时间」。去年你填的就是这个月。');
  const status=nextStep(s,g);
  if(g.kind==='deposit') return view('office',lead+'\n'+status,{
    edit:[gap(g)?tr('Review the committee list with my PI','跟导师逐条对照委员意见改论文'):tr('Check the PDF with my PI','和导师核对终稿'),
      line(help(s,info),preview(s,{energy:-7}))],
    rest,
  });
  const enough=g.kind==='defense' && !gap(g);
  const offer=enough?'':g.kind==='defense' && g.agreed?
    tr(' Or turn each missing paper into a dissertation chapter. Add an appendix. You’ll still have to defend and file the dissertation.',
      '还差几项，就在附录里补几章。答辩和交终稿都得照常来。'):
    g.kind==='defense'?
      tr(' Once we agree on the requirements, add an appendix and write up any missing papers as chapters. You’ll still need to defend and file.',
        '谈妥后再补份附录，缺几项写几章。答辩、交终稿照旧。'):
    tr(' We’ll sign the agreement after your qual. Then you can add an appendix and turn missing papers into chapters. You’ll still need to defend and file.',
      '过了开题，咱俩签好条件，再补份附录，缺几项写几章。答辩、交终稿照旧。');
  return view('office',lead+'\n“'+status+offer+'”',{
    bind:[enough?tr('Focus on the dissertation and defense','集中精力赶大论文和答辩'):
      tr('Write up missing papers as chapters','选补附录，把缺的工作写成章节'),line(help(s,info,25),preview(s,{energy:-9}))],
    publish:[tr('Stick to publishing the papers','继续发论文，不用附录抵'),
      line(paper?tr('Paper draft up to +20','论文初稿最多 +20'):practice(s),preview(s,{hope:6}))],
  });
}

export function lastYearView(s,{key,info}) {
  const {g}=info;
  const left=totalMonths(s)-s.month;
  const stamp=key==='bell'?tr(`Year 8 · ${left} month${left===1?'':'s'} left`,`博八 · 剩 ${left} 个月`):
    key==='appendix'?tr('Dissertation appendix','博士论文附录'):
      key==='renew'?s.month===NOTICE_MONTH?tr('End of year 6','博六结束'):tr('Renewal','续期'):
        s.month===PUSH_MONTH?tr('End of year 7','博七结束'):tr('Year 8','博八');
  const view=(art,body,labels)=>chapter(art,lastYearTitle({key}),body,labels,line(prof(s.advisor),stamp));
  const rest=[tr('Book two quiet nights off campus','自费住两晚，睡到退房'),preview(s,{money:-180,energy:18,health:7})];
  if(key==='renew') return view('chat',tr(
    'Two red flashes at the lab door. You text your PI.\n“Your card expired. You’re good through year eight. We’ll review your file at the end of year seven. I’ll let you in. Are you free to TA this fall?”',
    '实验室门禁连闪两次红灯。你给导师发了条消息。\n“是卡到期。学籍续到博八结束。博七读完我找你对账。等着，我来开门。对了，秋天缺个助教，你接吗？”'),{
    teach:[tr('Take the paid fall TA slot','接下秋季助教岗'),preview(s,{money:900,energy:-10,stress:6})],
    handoff:[tr('Write a handoff guide for one-on-one PI time','写交接手册，请导师单独辅导我'),
      line(help(s,info,16),preview(s,{hope:6,energy:-7}))],
    rest,
  });
  if(key==='push') return push(s,info,rest,view);
  if(key==='appendix') {
    const n=gap(g);
    const terms=tr((n===1?'Finish the appendix and your last study counts as a dissertation chapter.':
      `Finish the appendix and your last ${n} studies count as dissertation chapters.`)+' You’ll still need to defend and file.',
      `补完这份附录，剩下的 ${n} 项才能按大论文章节算。写完还得答辩、交终稿。`);
    return view('lab',tr('Your PI circles the page limit. “The conference gave you eight pages. Does the library charge by the pound?”',
      '导师圈出这行字。“会议只让写八页，我理解。图书馆按斤收费吗？”')+'\n'+terms,{
      limits:[tr('Write up failed runs and limitations','写清哪些实验没跑通，结论有哪些局限'),preview(s,{energy:-9,readiness:4})],
      replicate:[tr('Attach scripts and a replication checklist','附上复现脚本，逐项核对结果'),preview(s,{energy:-16,readiness:9,trust:3})],
    });
  }
  const date=shortLabel(lastMonth(s),s);
  const call=tr('Commencement sound check. Your advisor shuts the window.','楼下在给毕业典礼试麦。导师关上窗。');
  return view('office',call+'\n“'+tr(`${date} is the last month. `,`${date}是最后一个月。`)+nextStep(s,g)+'”',{
    sprint:[tr('Stay late for one last push','今晚加班，能多做一点是一点'),
      line(help(s,info,30),preview(s,{energy:-12,health:-4}))],
    rest,
  });
}

export function lastYearNotes(s) {
  const pages=s.journey?.pages.filter(p=>p.kind==='lastYear');
  if(!pages?.length) return '';
  const rows=pages.map(p=>'<li><strong>'+esc(shortLabel(p.month,s))+' · '+esc(lastYearTitle(p))+
    '</strong><p>'+esc(entryText(s,s.history[p.note]))+'</p></li>').join('');
  const plan=meeting(s,'push');
  const tip=meeting(s,'appendix')?tr('Extra chapters count toward your defense. They won’t show up as published papers on your CV.',
    '补写的章节算答辩工作量，简历上的录用篇数不变。'):
    s.phase==='playing' && !s.thesis && plan?.choice==='bind' && (plan.result!=='defense' || plan.value>0) &&
      tr('After your qual, sign off on the requirements with your PI. You can count missing studies as chapters once the appendix is done.',
        '开题通过、条件谈妥后，如果仍有缺项，导师会再约你一次。到时补完附录，才能按章节算。');
  return '<details class="j-minutes"><summary>'+tr('Graduation plan','毕业安排')+' · '+pages.length+
    '</summary><ol>'+rows+'</ol>'+(tip?'<p>'+esc(tip)+'</p>':'')+'</details>';
}
