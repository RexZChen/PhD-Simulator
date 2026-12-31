// The private copy of the statement follows the file, including runs opened
// from an older desktop save. Only use records the player has already seen.
import { castTranslator, playerName } from '../i18n/people.js';
import { getLanguage, t } from '../i18n/index.js';
import { personalFile } from '../data/nightline.js';
import { schools } from '../data/catalog.js';
import { lifeAfter } from '../data/elsewhere.js';
import { trackEndings } from '../data/endings.js';
import { marginalia } from '../data/story.js';
import { recordOf } from '../data/yearbook.js';
import { entryText, firstName, lastName } from '../engine/state.js';
import { endingCopy } from './ending-copy.js';
import { dateLabel } from '../data/calendar.js';
import { esc, money } from './helpers.js';

const tr = (en,zh) => getLanguage()==='zh' ? zh : en;
const heading = () => tr('Statement of purpose · tracked changes','个人陈述 · 修订记录');

function earlierTitle(s,echo) {
  if(echo.titleZh) return tr(echo.title,echo.titleZh);
  // Older drafts kept only the rendered heading. Recover known job titles
  // from their stable ids, and leave an unfamiliar quotation intact.
  const id=echo.facts?.ending;
  if(id?.startsWith('phd_')) {
    const role=id.slice(4);
    if(Object.hasOwn(trackEndings,role)) return t(trackEndings[role].title);
    const [life,choice]=role.split('_');
    const title=lifeAfter[life]?.choices?.[choice]?.[1];
    if(Array.isArray(title)) return tr(...title);
  }
  const pair=s.ending?.pairs?.title;
  if(Array.isArray(pair) && pair.includes(echo.title)) return tr(...pair);
  return t(echo.title);
}

export function statementPages(s) {
  const pages = [];
  const display = castTranslator(s);
  const note = (label,body) => pages.push({label,body:display(body)});
  const profile = s.player.profile;
  const why = personalFile.whyHere[profile.whyHere];
  if (Array.isArray(why)) note(tr('What I wrote','最初写下的'),tr(...why));
  const origin = s.story?.joined;
  const school = schools.find(x=>x.id===origin?.schoolId);
  const firstAdvisor = origin && s.advisors.find(a=>a.id===origin.advisorId);
  if (s.flags.secondCycle) note(tr('An extra year','多出来的一年'),
    tr('I changed the year in the filename and sent it again. The portal remembered my password.',
       '我把文件名里的年份改了，又投了一次。网站还记得我的密码。'));
  if (school) {
    const margin = money(school.stipend-school.rent);
    note(school.name, s.story.route==='rent'
      ? tr(`I picked the rent column first. The number I carried to campus was ${margin} a month, before tax. I had forgotten the cost of moving.`,
           `我先填了房租那一栏。入学时记住的数字是每月剩 ${margin}，税前。忘了算搬家。`)
      : s.story.route==='topic' && firstAdvisor
        ? tr(`I went looking for a research question. I came back with a calendar invite from ${lastName(firstAdvisor.name)}.`,
             `我想找一个值得做的问题。最后收到的是 ${lastName(firstAdvisor.name)} 老师的日历邀请。`)
        : tr(`I signed the form. It left me ${margin} a month after rent, before tax.`,`我签了字。每月扣完房租剩 ${margin}，税前。`));
  } else if (s.applications.length && !s.program) {
    // A continuous reader run has a receipt for each opening, including
    // April. Desktop and imported runs can only vouch for the current file.
    const record = s.journey?.replayable ? recordOf(s) : null;
    const sent = record?.schools ?? s.applications.length;
    const read = record?.mail ?? s.applications.filter(a=>a.opened).length;
    const label = !record && s.flags.secondCycle ? tr('This cycle','这一轮申请') : tr('Application season','申请季');
    note(label,tr(`${sent} application${sent===1?'':'s'} sent. ${read} letter${read===1?'':'s'} opened. I learnt where the refresh key was without looking.`,
       `投了 ${sent} 份申请，拆了 ${read} 封信。我学会了不看键盘也能找到刷新键。`));
  }
  const peer = s.peers.find(p=>p.id===s.story?.tablePeer);
  if (peer && s.story.choices.length) {
    const name=firstName(peer.name);
    const met = s.chatMessages.filter(m=>m.buddy?.answer==='yes' && m.senderId===peer.id).length;
    const first = s.story.choices[0]===0
      ? tr(`${name} and I made lunch a recurring appointment.`,`我和 ${name} 把午饭设成了每周例会。`)
      : tr(`I went upstairs to see my advisor. ${name} saved my lunch and wrote their number on the bag.`,`我上楼找导师，${name} 替我留了午饭，袋子上写着手机号。`);
    const later = met ? tr(` We made time for each other ${met} more time${met===1?'':'s'}.`,`后来我们又专门约了 ${met} 次。`)
      : peer.status==='remote' ? tr(' We work on different campuses now.', '现在我们在不同的校园。') : '';
    note(tr('12:04 on Friday','周五 12:04'),first+later);
  }
  const margin = s.story?.margin;
  if (margin) {
    const shared = s.story.choices[1]===0;
    const after = margin.met && peer ? tr(` ${firstName(peer.name)} and I checked it together.`,`我和 ${firstName(peer.name)} 一起核过。`) : '';
    const title = shared ? tr('The point circled at lunch','午饭时圈出的那个点') : tr('Half a page I kept','我留下的半页纸');
    note(title,tr(...marginalia[margin.topic])+after+(margin.stage==='Rebuttal'
      ? tr(' It went into the response to the reviewers.','写进了审稿回复。') : tr(' It made it into the next draft.','写进了下一稿。')));
  }
  const {requestsDone,requestsDeclined} = s.counts;
  if (requestsDone+requestsDeclined>=3) {
    note(tr('“A quick favor”','“帮个小忙”'),tr(`I said yes ${requestsDone} times and no ${requestsDeclined} times. `,
      `我答应了 ${requestsDone} 次，拒绝了 ${requestsDeclined} 次。`)+(requestsDeclined===0
      ? tr('The requests kept arriving with “if you have time.”','每条消息里照例写着“有空的话”。')
      : tr('Putting a period after “no” took practice.','给“不行”两个字加上句号，练了一阵子。')));
  }
  const first = s.projects.filter(p=>!p.prior && p.kind!=='thesis' && p.submissionHistory?.length)
    .sort((a,b)=>a.submissionHistory[0].month-b.submissionHistory[0].month)[0];
  if (first) {
    const file=first.submissionHistory;
    const n=file.length;
    const from = tr(`My first submission went to ${file[0].venue}. `,`第一次投稿，投给了 ${file[0].venue}。`);
    const later = first.status==='Accepted'
      ? tr(`Accepted at ${file.at(-1).venue} on try ${n}. Only one line on the CV.`,
           `第 ${n} 次，${file.at(-1).venue} 收了。简历上只占一行。`)
      : first.status==='Abandoned'
        ? tr('I stopped sending it. I still know the title by heart.', '后来没再投。题目我还背得出来。')
        : tr(`I’ve sent that file out ${n} time${n===1?'':'s'}. The filename still ends in “final.”`,`这份文件已经投了 ${n} 次。文件名末尾还是“终版”。`);
    note(dateLabel(file[0].month,s),from+later);
  }
  const jobs = s.jobs?.apps || [];
  if (jobs.length) {
    const answer = jobs.find(a=>a.stage==='offer');
    note(tr('The next inbox','后来投过的简历'),answer
      ? tr(`${answer.name} sent an offer. I opened it standing up.`,`${answer.name} 发来了录用通知。我站着读完了。`)
      : tr(`${jobs.length} job applications. I found my old statement while looking for a writing sample.`,
           `投了 ${jobs.length} 份求职申请。翻写作样本时，我找到了当年的个人陈述。`));
  }
  const end = s.phase==='ending';
  const echo = s.story?.echo;
  if (end && echo) {
    const title=earlierTitle(s,echo);
    const changes = echo.choices.filter((choice,i)=>s.story.choices[i] !== undefined && s.story.choices[i] !== choice).length;
    const diff = changes ? tr(` I chose differently at lunch ${changes} time${changes===1?'':'s'}.`,`有 ${changes} 次周五午饭，我换了个决定。`) : '';
    note(tr('Another draft','和上次读博相比'),tr(
      `The other draft ended with “${title}.” Papers accepted then and now — ${echo.accepted} and ${s.counts.accepted}.`,
      `上一次的结局是「${title}」。那次录用了 ${echo.accepted} 篇论文，这次是 ${s.counts.accepted} 篇。`)+diff);
  }
  if (end && s.program && Array.isArray(why)) {
    const last = {
      prove: tr('I wish I had asked who needed convincing.', '早知道该多问一句，我想证明给谁看。'),
      question: tr('I can finally write down the question in one sentence. It changed.', '现在我终于能用一句话写下那个问题。它已经变了。'),
      stuck: tr('For once I left the next box blank.', '这次，别人问我下个五年干什么，我说还没想好。'),
      visa: tr('There is still a date I check before making plans.', '现在做打算之前，我还是会先看一眼那个日期。'),
      love: tr('There were mornings when I forgot to check my email because the work was interesting.', '有几个早晨，研究太有意思，我忘了查邮件。'),
    }[profile.whyHere];
    if (last) note(tr('A note in the margin','页边批注'),last);
  }
  return pages;
}

export function statement(s, expanded=false) {
  if (!s.story) return '';
  const pages = statementPages(s);
  if (!pages.length) return '';
  return `<details class="statement" data-disclosure="statement-${s.phase}" ${expanded?'open':''}>
    <summary>${heading()} · ${pages.length}</summary>
    <div>${pages.map(row=>`<p><b>${esc(row.label)}</b>${esc(row.body)}</p>`).join('')}</div>
    <button class="btn" data-action="keep-statement">${tr('Save a text copy','保存一份文字版')}</button></details>`;
}

export function statementText(s) {
  const display=castTranslator(s);
  const pins = (s.pinnedMoments||[]).map(i=>display(entryText(s,s.history[i])));
  return [heading(), playerName(s), ...statementPages(s).map(row=>row.label+'\n'+row.body), ...pins,
    s.ending ? endingCopy(s).title : '', 'Academic OS · US CS PhD Simulator'].filter(Boolean).join('\n\n');
}
