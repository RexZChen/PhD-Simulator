import { playerName } from '../i18n/people.js';
import { deskTitle, getLanguage, t } from '../i18n/index.js';
import { schools, topics } from '../data/catalog.js';
import { interviewQuestions } from '../data/threads.js';
import { requestById } from '../data/requests.js';
import { trackById } from '../data/tracks.js';
import { efforts } from '../data/portals.js';
import { LETTERS_REQUIRED } from '../data/letters.js';
import { fridays, fridayEnding, previousDraft } from '../data/story.js';
import { activeProject, dateLabel, entryText, requestText, say, fill } from '../engine/state.js';
import { templateById } from '../engine/events.js';
import { buddy } from '../engine/buddy.js';
import { cycleComplete, interviewStep, unopenedDecisions } from '../engine/apply.js';
import { interviewTurn } from '../engine/interview-story.js';
import { openVenues, pendingInterview, remainingFiles, shortlist, storyBeat, storyPlans, skipReply, fridayNote } from '../engine/story.js';
import { campusSky, fridayTable } from './window.js';
import { reviewNotes, paperReceipt } from './paper-mail.js';
import { identity, incoming, inheritedNote } from './pocket.js';
import { avatar } from './avatars.js';
import { btn, esc, money } from './helpers.js';
import { icon } from './icons.js';

const tr = (en,zh) => getLanguage() === 'zh' ? zh : en;
const local = pair => tr(...pair);
const schoolOf = a => schools.find(sc => sc.id === a.schoolId);
const action = (label,name,id,attrs='',cls='') => btn(esc(label),name,{id,attrs,cls});
const shortcut = (label,id,value='',cls='') => action(label,'story',id,`data-value="${esc(value)}"`,cls);
const open = (label,app,page='') => btn(esc(label),'open',{app,attrs:`data-page="${page}"`});
const more = (label,html) => `<details class="story-more"><summary>${esc(label)}</summary>${html}</details>`;
const question = (title,prose,actions,art='') =>
  `<section class="story-question">${art}<h2>${esc(title)}</h2>${prose ? `<p>${esc(prose)}</p>` : ''}<div class="story-actions">${actions}</div></section>`;
export const storyName = () => tr('My story','我的故事');

export function storyStart(saved) {
  const resume = saved && saved.phase !== 'ending';
  return `<div class="story-start">${btn(
    resume ? tr('Continue my story →','继续这段人生 →') : tr('Play a random applicant →','抽一份人生，开始 →'),'story-start')}
    <small>${resume ? esc(playerName(saved)) + ' · ' + esc(dateLabel(saved))
      : tr('Random applicant · fictional people and schools · saves on this device', '随机身份 · 人物和学校均为虚构 · 自动存档在本机')}</small></div>`;
}

export function tableEnding(s) {
  const ending = fridayEnding(s.story?.choices);
  if (!ending) return '';
  return `<div class="story-last">${fridayTable(s,true)}<b>${tr('Friday, 12:04','周五，12:04')}</b><p>${esc(local(ending))}</p>
    ${more(tr('Who sat here','上几局的人生'), s.story.choices.map((choice,i) =>
      `<p>${esc(local(fridays[i].options[choice].after))}</p>`).join(''))}</div>`;
}

export function replayOption(s) {
  if (!previousDraft(s)) return '';
  return `<details class="story-replay">
    <summary>${tr('Same applicant, another path','用同一份背景重新申请')}</summary>
    <p>${tr('Start over with the same applicant. At familiar decisions you’ll see what you picked last time. This replaces your autosave. Save this ending in another slot first if you want to keep it.',
      '带着相同的入学档案回到申请季。再到熟悉的路口，能看到上次做的选择。重新开始会覆盖自动存档，要保留这个结局可以先另存到存档位。')}</p>
    ${btn(t('Saved runs'),'saves')} ${btn(tr('Replay with this applicant →','用这个人物重开 →'),'story-replay',{cls:'primary'})}
  </details>`;
}

function inMargin(s,where) {
  const prev = s.story.echo;
  if (!prev) return '';
  let text;
  if (where === 'friday') {
    const i = s.story.choices.length;
    const opt = fridays[i]?.options[prev.choices[i]];
    if (opt) text = local(opt.label);
  } else if (where === 'prep' && prev.route) {
    text = prev.route==='rent' ? tr('Rent came first.','第一列填了房租。') : tr('Research came first.','第一列填了研究方向。');
  } else if (where === 'reply') {
    const school = schoolOf(prev);
    if (school) text = school.name;
  }
  return text ? `<aside class="story-echo"><b>${tr('Last time','上一次')}</b> ${esc(text)}</aside>` : '';
}

function prepare(s) {
  return question(tr('What comes first on your spreadsheet?', '选校表格的第一列，填什么？'),
    s.flags.secondCycle
      ? tr('A year later, your recommenders still have your letters. You have a little more cash and another December to lose.',
           '一年后。推荐人还留着那份文件。你多攒了一点钱，又迎来了十二月。')
      : tr('Six tabs open. One blank statement. Pick a priority and we’ll draft your statement, ask for letters and build a shortlist. Fees are due when you apply.',
           '文书还是空的，浏览器已经开了六个标签页。选个方向，自动写文书、请人推荐、列出六所学校。递交时才扣费。'),
    shortcut(tr('Find people working on ', '找研究方向相近的导师 · ')+t(topics[s.player.profile.topic]),'prepare','topic') +
    shortcut(tr('Rank schools by stipend after rent', '按扣完房租剩下的钱选校'),'prepare','rent'),inMargin(s,'prep'));
}

function applications(s) {
  const batch = remainingFiles(s);
  const total = batch.reduce((sum,f) => sum + f.cost.money,0);
  const energy = batch.reduce((sum,f) => sum + f.cost.energy,0);
  const route = s.story.route === 'rent';
  const list = shortlist(s).map(({school,poi,margin}) => {
    const sent = s.applications.find(a => a.schoolId === school.id);
    const f = batch.find(a => a.schoolId === school.id);
    if (!sent && !f) return '';
    return `<li><span><b>${esc(school.name)}</b> · ${esc(route ? money(margin) : t(topics[poi.topic]))}</span><small>${sent ? '✓' : f.effort === 'tailored' ? tr('Tailored','定制') : tr('Standard','通用')}</small></li>`;
  }).join('');
  const sent = s.applications.length;
  const named = s.prep.letters.filter(l=>l.asked).length;
  const label = batch.length ? tr(`Send ${batch.length} · ${money(total)} · ${energy} Energy`,`递交 ${batch.length} 份 · 共 ${money(total)} · ${energy} 精力`) : '';
  return question(route ? tr('Stipend minus rent, before tax','奖学金减房租，税前') : tr('Six labs, six versions of “passion”','六所学校，六种“热爱”'),
    tr(`Letters requested from ${named} people. Applications sent so far · ${sent}. ${s.prep.waivers ? 'Fee waiver granted.' : 'You pay as each application goes out.'}`,
       `已请 ${named} 人写推荐信，递交了 ${sent} 份申请。${s.prep.waivers ? '申请费减免通过了。' : '每投一所才扣一次钱。'}`),
    (list ? `<ul class="story-shortlist">${list}</ul>` : '') +
    (batch.length ? shortcut(label,'file','','prominent') : '') +
    (batch.length>1 ? `<small>${tr('We’ll pause if a message needs a reply.','遇到需要你回复的消息，递交会暂停。')}</small>` : '') +
    (sent ? action(tr(`Close applications at ${sent} →`,`就投这 ${sent} 所，等消息 →`),'admissions') : '') +
    (!batch.length && !sent ? open(tr('Check my application budget','查看申请预算'),'life') : ''));
}

function interview(s) {
  const app = pendingInterview(s);
  if (!app) return question(s.applications.some(a=>a.interview?.done)?
    tr('Interviews over','通话结束'):tr('No interviews this cycle','这轮没有面试'),
    tr('In March every portal updates at once. At 2 a.m., as a courtesy.', '三月，所有申请系统约好了一起更新。凌晨两点。'),
    action(tr('Refresh my inbox →','刷新邮箱 →'),'decisions'));
  const q=interviewStep(app);
  const turn=interviewTurn(s,app);
  const number=app.interview.step+1,total=app.interview.qs?.length ?? interviewQuestions.length;
  const faculty=s.advisors.find(a=>a.id===app.poiId);
  const last=app.interview.questions.at(-1);
  const stage=turn?.heading || tr(`Question ${number}/${total}`,`第${number}题（共${total}题）`);
  const skip=turn?tr('Skip this school · auto-pick the first options','剩下的面试题全选第一项'):
    tr('Skip this interview · auto-pick the first answers', '这场面试剩下的题都选第一项');
  return question((turn?.byline || faculty.name)+' · '+schoolOf(app).name,q.them,
    q.options.map(o=>action(o.hint?o.label+' · '+o.hint:o.label,'interview',o.id,`data-target="${esc(app.schoolId)}"`)).join('')+
    shortcut(skip,'skip-interview','','subtle'),
    `<div class="story-call">${avatar(turn?.seed || faculty.id,36)}<div><b>MeetMe</b> · ${esc(stage)}</div></div>`+
    (last?`<blockquote>${esc(say(s,last.reply,last.i18nReply))}</blockquote>`:''));
}

function decisions(s) {
  const sealed = unopenedDecisions(s);
  const opened = s.applications.filter(a=>a.opened);
  const mail = opened.length ? more(tr(`Read decisions (${opened.length})`,`已读来信（${opened.length}）`),
    opened.map(a => {
      const label=schoolOf(a).name+' · '+t(a.status);
      return a.letter ? action(label,'decision-read',a.schoolId,'data-source="application"') : `<p>${esc(label)}</p>`;
    }).join('')) : '';
  if (sealed.length) {
    const next = sealed[0];
    return question(tr(`${sealed.length} sealed letter${sealed.length===1?'':'s'}`,`${sealed.length} 封未拆的信`),
      tr('One at a time, or all at once? The portal remembers where you stopped.', '一封一封拆，还是一口气读完？读到哪封，系统就存到哪封。'),
      action(tr('Open · ','拆开 · ')+schoolOf(next).name,'decision-open',next.schoolId,'','prominent') +
      (sealed.length > 1 ? shortcut(tr('Open all the letters','一次读完'),'read-rest') : '') + mail,
      `<div class="story-envelope" aria-hidden="true">${icon('mail',42)}<span>${esc(playerName(s))}<br>c/o Graduate Admissions</span></div>`);
  }
  if (cycleComplete(s)) return question(tr('No offers this fall','今年没拿到录取'),
    s.flags.secondCycle ? tr('Two Decembers of applications. That’s the last decision.', '连申两年，都没拿到录取。')
      : tr('Your letters and draft stay on file. You can apply again for next year’s class.', '推荐信和文书都留档。想赶下一届入学，得多等一年。'),
    action(s.flags.secondCycle ? tr('Read the last page','结束申请，看结局') : tr('Apply again in October','十月再申请'),'close-cycle') + mail);
  const waiting = s.applications.filter(a=>a.waitlisted && !a.resolved);
  const offers = opened.filter(a=>s.offers.includes(a.schoolId));
  return question(offers.length ? tr('Where would you live?', '接受哪所学校的录取？') : tr('On the waitlist','候补名单'),
    offers.length ? tr('Monthly stipend after rent, before tax. Open an offer to accept or decline.', '金额是每月扣完房租、还没交税的余额。打开回执，可以接受或婉拒。')
      : tr('The waitlist moves in April. Meanwhile, every university on earth will email you a survey.', '四月才知道候补能不能转正。'),
    offers.map(a => {
      const sc = schoolOf(a), advisor = s.advisors.find(x => x.id===a.poiId);
      return btn(`<span><b>${esc(sc.name)} · ${money(sc.stipend - sc.rent)}</b><small>${esc(advisor.name)} · ${esc(t(topics[advisor.topic]))}</small></span>›`,
        'offer-open',{id:a.schoolId,attrs:`data-advisor="${esc(advisor.id)}"`});
    }).join('') + (waiting.length ? action(t('Wait for the waitlist ({n}) →',{n:waiting.length}),'wait-april') : '') + mail,inMargin(s,'reply'));
}

function progress(s) {
  const p = activeProject(s);
  if (!p) return '';
  const pct = n => Math.round(n) + '%';
  return `<div class="story-paper"><b>${esc(deskTitle(p.title))}</b><span>${esc(t(p.status))} · ${tr('Research','研究')} ${pct(p.progress)} · ${tr('Draft','初稿')} ${pct(p.draft)}</span></div>`;
}

function margin(s,p) {
  const note=fridayNote(s,p);
  if (!note) return '';
  const title=note.shared ? tr('Friday lunch notes','周五 · 圈出的那个点') : tr('The half page you kept','留下的那半页纸');
  const checked=note.met ? tr(`${note.peer.name} helped check this. Save 2 Energy.`,`${note.peer.name} 帮你复核了，少花 2 点精力。`) : '';
  const verb=p.status==='Rebuttal' ? tr('Cite this in my rebuttal', '写进审稿回复')
    : note.shared ? tr('Reopen the draft and document what failed','重开稿件，补全失败记录') : tr('Revise the claim to explain its limits','改写结论，写明在哪些情况下才成立');
  const cost=` −${note.cost} ${t('Energy')}`;
  return `<aside class="story-margin"><b>${title}</b><p>${local(note.line)}</p>
    ${checked?`<small>${esc(checked)}</small>`:''}
    ${s.player.stats.energy>=note.cost ? shortcut(verb+cost,'use-note',p.id) : `<small>${tr('Too tired to use this note','太累了，这次用不了笔记')}${cost}</small>`}</aside>`;
}

function plan(s) {
  const opts = storyPlans(s);
  const period = {day:tr('today','今天'),week:tr('this week','这周'),season:tr('this term','这学期'),month:tr('this month','这个月')}[s.tempo];
  const primary = opts[0];
  const take = f => shortcut(t(f.name),'focus',f.id);
  const other = opts.find(f=>f.id!==primary.id && ['rest','sleep','life'].includes(f.id));
  const rest = opts.filter(f=>f!==primary && f!==other);
  const fast = s.story.fast;
  return question(tr(`What will you do ${period}?`,`${period}，时间留给谁？`),
    fast ? tr('Pick this turn’s plan. Your routine takes over until the next decision or three months pass.', '先按我的选择行动，再按偏好处理日常。遇到决定，或最多三个月后停下。') : t(primary.desc),
    shortcut(t(primary.name) + (fast ? ' »' : ' →'),'focus',primary.id,'prominent') + (other ? take(other) : '') +
    (rest.length ? more(tr('Other plans','换个安排'),rest.map(take).join('')) : ''), progress(s));
}

function chapter(s) {
  if (s.stage === 'report') {
    const before = s.report?.before?.stats || {};
    const delta = ['energy','hope','health'].map(k => {
      const n = Math.round(s.player.stats[k]-before[k]);
      return n ? `${t(k)} ${n>0?'+':''}${n}` : '';
    }).filter(Boolean).join(' · ');
    return question(tr('How did that go?','这段时间过得怎么样？'),delta,action(tr('Keep going →','继续 →'),'dismiss-report'),progress(s));
  }
  if (s.stage !== 'plan' || s.event) return '';
  const beat = storyBeat(s);
  if (!beat) return plan(s);
  const { id, friday, request, project, item } = beat;
  if (project && project.id !== s.activeProjectId) return question(tr('Another project needs attention','还有一个课题没做完'),
    deskTitle(project.title)+' · '+t(project.status),action(tr('Open this draft','切到这个项目'),'select-project',project.id));
  switch (id) {
    case 'references':
    case 'postings': {
      const writing = id === 'references';
      const track = trackById[s.jobs.track];
      const pause = shortcut(tr('Check back next month','下个月再说'),'job-search','later');
      const manual = shortcut(tr('Manage my own job search','之后我自己安排'),'job-search','manual');
      if (writing) {
        const n = beat.writers.length;
        return question(tr('Job references','求职推荐信还差几封？'),
          tr(`${beat.count}/${LETTERS_REQUIRED} letters lined up. One has to come from your PI. You needed letters to get in. Now you need them to get out.`,
            `已有 ${beat.count}/${LETTERS_REQUIRED} 人答应，其中必须包括导师。当年求他们写信送你进来，现在要请他们送你出去。`),
          shortcut(tr('Email ','发信给 ')+beat.writers.map(w=>w.name).join(' · ')+` (−${4*n} ${t('Energy')})`,'job-search','ask')+
          pause + more(tr('Other options','其他选择'), open(tr('Pick my own references','自己选推荐人'),'dashboard')+manual));
      }
      const [first] = beat.listings, n = beat.listings.length;
      const one = s.player.stats.energy >= efforts.tailored.energy ?
        shortcut(tr('Tailor my application for ','精投一家 · ')+first.name+` (−${efforts.tailored.energy} ${t('Energy')})`,'job-search','tailored') : '';
      return question(t(track.name),t(first.hook),
        `<ul class="story-shortlist">${beat.listings.map(e=>`<li><b>${esc(e.name)}</b> · ${esc(t(e.where))}</li>`).join('')}</ul>`+
        shortcut(tr(`Apply to ${n} · −${n*efforts.standard.energy} Energy`,`投递 ${n} 份 · −${n*efforts.standard.energy} 精力`),'job-search','standard')+
        one + pause + more(tr('Other options','其他选择'), open(tr('Browse all job postings','全部招聘网站'),'browser','jobs')+manual));
    }
    case 'friday':
      return question(tr('Friday, 12:04','周五，12:04'),local(friday.text(s.story.choices,s.story.route==='rent',s)),
        friday.options.map((o,i) => shortcut(local(o.label),'friday',i)).join(''),
        fridayTable(s)+inMargin(s,'friday'));
    case 'request': {
      const cost = requestById[request.templateId].cost.energy || 0;
      return question(s.advisor.name + ' · LabChat',requestText(s,request),
        (s.player.stats.energy >= cost ? action(tr(`Take it on · −${cost} Energy`,`我来做 · −${cost} 精力`),'req-do',request.id) : '') +
        (!request.pushed ? action(tr('Ask for more time','商量能否延期'),'req-push',request.id) : '') +
        action(tr('Decline the request','拒绝这次请求'),'req-decline',request.id));
    }
    case 'rebut': return question(tr('Reviewer 2 has questions','二号审稿人有些问题'),deskTitle(project.title),
      reviewNotes(project.reviewers) + action(tr('Reply point by point · −10 Energy','逐条认真回复 · −10 精力'),'rebut','careful') + action(tr('Run the extra experiment · −18 Energy','补做实验 · −18 精力'),'rebut','experiments') + margin(s,project) + open(tr('Draft my reply in OpenRegret','打开 OpenRegret 自己写回复'),'browser','openregret'));
    case 'recycle': return question(tr('“We regret to inform you…”','“很遗憾地通知您……”'),deskTitle(project.title),
      reviewNotes(project.reviewers) + action(tr('Add experimental evidence · −6 Energy','补实验证据 · −6 精力'),'recycle','revise') + action(tr('Rewrite the pitch · −4 Energy','改写论文主张 · −4 精力'),'recycle','reframe') + margin(s,project) +
      action(tr('Abandon the paper','放弃这篇稿子'),'recycle','abandon'));
    case 'submit-now': return question(tr('Your PI approved the draft','导师同意投稿了'),tr('Pick a venue. We’ll run the four checks when you submit.', '选好投稿去处，系统会自动走完四项检查。'),
      openVenues(s,project).map(v=>shortcut(tr('Submit to ','投稿到 ')+v.name,'submit-now',v.id)).join(''),progress(s));
    case 'revise': return question(tr('Passed, with revisions','通过，须修改'),t(item.line),
      action(t(item.label)+` · ${item.done}/${item.effort} · −6 ${t('Energy')}`,'revise',item.id));
    case 'deposit': return question(tr('One last PDF','最后一个 PDF'),tr('The committee signed off. Now the library gets to reject your margins.','委员会签完字了。页边距要接受更高级别的审查。'),action(tr('Deposit my dissertation','提交学位论文'),id));
    case 'schedule-defense': return question(tr('Book a room','订一间教室'),s.program.name,action(tr('Schedule the defense','排定答辩日期'),id));
    case 'start-thesis': return question(tr('The blank dissertation','一份属于自己的文件'),tr('Start with the acknowledgments. It’s the only section of the dissertation you can write without opening a PDF.', '先写致谢。至少这些名字你都知道。'),action(tr('Start the dissertation','开始写学位论文'),id));
    case 'decide-thesis': return question(tr('An afternoon without meetings','一个没有会议的下午'),tr('If these papers belong in one dissertation, what question do they answer?', '如果这些论文连得起来，它们回答的究竟是哪一个问题？'),action(tr('Choose a thesis question','定下学位论文要回答的问题'),id));
    case 'send-advisor': return question(tr('Ready to be read?','敢发出去了吗？'),s.advisor.name,
      action(tr('Send my draft to my advisor','把初稿发给导师'),id),progress(s));
    case 'start-project': return question(tr('The lab has a “small” project','组里有个“小”课题'),s.advisor.name+' · '+t(topics[s.advisor.topic]),
      action(tr('Check the workload','查看新课题的工作量'),id));
    default: return plan(s);
  }
}

export function recent(s,fold=false) {
  const entries = s.history.slice(s.story.from);
  const n = s.story.automatic;
  const direct = n ? entries.slice(0, s.story.autoFrom - s.story.from) : entries;
  const routine = n ? s.history.slice(s.story.autoFrom) : [];
  const significant = direct.filter(e => !e.routine);
  const choice = significant.find(e => e.i18n?.ev);
  const lines = choice ? [choice] : (significant.length ? significant : direct).slice(-2);
  if (!entries.length || s.phase === 'prep') return '';
  const label = s.story.policy === 'highlights' ? tr('Highlights','快读') : s.story.policy === 'protect' ? tr('Time off first','优先休息') : tr('Research first','优先研究');
  const title = routine.length ? tr(`${label} · ${n} automatic step${n===1?'':'s'}`,`${label} · 自动处理了 ${n} 步`)
    : tr('Recent activity','刚刚发生的事');
  const previous = list => `<ol>${list.map(e=>`<li>${esc(entryText(s,e))}</li>`).join('')}</ol>`;
  if (fold) return `<div class="story-recent folded">${more(title,previous(entries))}</div>`;
  const expanded = routine.length ? more(title,previous(routine)) : '';
  return `<div class="story-recent">${lines.map(e=>`<p>${esc(entryText(s,e))}</p>`).join('')}${expanded}</div>`;
}

function speedOptions(s) {
  const policies = [
    ['off',tr('1× · I’ll handle each turn','常速 · 每步自己来')],
    ['work',tr('» Research first · accept requests if I have energy','加速 · 优先研究，有精力就帮忙')],
    ['protect',tr('» Time off first · ask for extensions sooner','加速 · 优先休息，忙不过来就申请延期')],
    ['highlights',tr('»» Highlights · also handle errands, brief admin meetings and starting new projects','快读 · 也代办校园杂事、临时行政会议，接着开下个课题')],
  ];
  return `<aside class="story-speed story-actions"><b>${tr('How fast do you want to play?','日子怎么过？')}</b>
    <p>${tr('After enrollment, fast play handles routine meetings, requests, plans and drafts. It opens paper decisions right away. You still pick venues and decide whether to stay. Each jump covers up to three months.',
    '入学后，加速会代答日常组会、处理请求、安排行程、送审初稿，并直接拆开论文结果。投稿去向与去留仍由你决定。每次最多跳过三个月。')}</p>
    ${policies.map(([id,label])=>shortcut(label,'speed',id,(s.story.policy||'off')===id?'prominent':'')).join('')}</aside>`;
}

function paceLabel(s) {
  if (!s.story.fast) return tr('1× · Speed','常速 · 加速');
  if (s.story.policy === 'highlights') return tr('»» Highlights','»» 快读');
  return s.story.policy === 'protect' ? tr('» Rest','» 休息') : tr('» Work','» 研究');
}

export function storyScene(s) {
  if (s.phase !== 'playing') return {};
  const reply=skipReply(s);
  const option=reply && templateById[s.event].choices.find(c=>c.id === reply.id);
  const skip=option ? shortcut(tr('Skip with “','跳过这次，选“')+fill(s,option.text)+'”','skip-event',s.event,'one-skip') : '';
  return {speed:`<details class="scene-speed"><summary>${paceLabel(s)}</summary>${speedOptions(s)}</details>`,skip,recent:paperReceipt(s)+recent(s,true)};
}

export function examPace(s) {
  return `<label class="story-exam"><input type="checkbox" id="exam-quick" ${s.story.fast ? 'checked':''}>
    <span><b>${tr('Skip the live exam','跳过现场口试')}</b><small>${tr('Your record and the strategy you pick below determine the outcome. You’ll miss the live performance bonus.', '按已有表现和下方所选策略判定，不计现场加成。')}</small></span></label>`;
}

export function quickConference(s,ui) {
  if (!s.trip || s.trip.phase === 'visa' || s.trip.caughtScene || ['intro','game','qa'].includes(ui.talkStage)) return '';
  return `<section class="story-conference"><h2>${tr('Skip ahead to the flight home?', '快进到回程航班？')}</h2>
    <p>${tr('Pick a schedule for the remaining days. Your preparation, communication and energy determine how the rest of the talk and Q&A go.',
    '选好剩余行程。尚未完成的报告和提问，会按你的准备、表达和精力判定。')}</p>
    <div class="story-actions">${shortcut(tr('Sessions and posters','听报告，看海报'),'conference','learn')}
    ${shortcut(tr('Coffee and conversations','喝咖啡，认识同行'),'conference','meet')}</div>
    <small>${tr('Or play through each day below.','也可以在下面逐日行动。')}</small></section>`;
}

export function storyApp(s, ui) {
  const playing = s.phase === 'playing';
  const screens = {prep:prepare,application:applications,interviews:interview,admissions:decisions,playing:chapter};
  const stats = s.player.stats;
  const pace = paceLabel(s);
  const peer = playing && ui.buddyEnabled && buddy(s);
  const ping = peer && s.chatMessages.some(m=>m.friday && !m.read && m.month===s.month && m.senderId===peer.id);
  const tools = open(tr('History','回看'),'pocket','record') +
    (peer ? open(tr('Buddy','搭子')+(ping?' ●':''),'pocket','buddy') : '') +
    open(tr('Desktop ↗','桌面 ↗'),playing ? 'dashboard':'gradapply');
  const header = s.phase === 'prep' ? identity(s) : `<div class="story-hero night-sky">${campusSky(s)}
    <div><small>${esc(dateLabel(s))}<span> · ${esc(playerName(s))}</span></small><h2>${esc(s.program?.name || 'GradApply 98')}</h2></div></div>
    <div class="story-vitals"><span>${t('Hope')} <b>${Math.round(stats.hope)}</b></span><span>${t('Energy')} <b>${Math.round(stats.energy)}</b></span><span>${money(stats.money)}</span></div>`;
  return `<article class="story" data-phase="${s.phase}">
    <header class="story-tools">${btn(pace,'story-speed',{attrs:`aria-expanded="${!!ui.storySpeed}"`,title:tr('Choose speed','选择速度')})}${tools}</header>
    ${ui.storySpeed ? speedOptions(s) : ''}
    <div class="story-layout"><div class="story-file">${header}${paperReceipt(s)}${recent(s)}</div>
      <div class="story-page">${screens[s.phase](s)}</div></div>
    <footer>${s.phase==='prep' && !s.deskNote?.kept ? inheritedNote(s) : ''}${incoming(s)}</footer>
  </article>`;
}
