import { campusTitle } from './movie-script.js';
import { schoolName } from '../i18n/companies.js';
import { specialMoves } from '../data/state-choices.js';
import { proofView } from './proof-copy.js';
import { lastYearView,lastYearTitle } from './last-year-scenes.js';
import { temperTitle,temperReceipt,temperView } from './temperament.js';
import { dreamSchool } from '../data/school-list.js';
// The reader only names the decision on the table. All the effects, odds,
// eligibility rules and dates still come from the simulation.
import { getLanguage,t } from '../i18n/index.js';
import { castText,castTranslator } from '../i18n/people.js';
import { tr, local, prof, chapter, examName, paperTitle } from './reader-text.js';
import { nextMeetingTarget } from '../engine/deadline-meeting.js';
import { negotiationView, negotiationName, negotiationReceipt } from './negotiation-scenes.js';
import { interventionView, interventionName, intervalReceipt } from './intervention-scenes.js';
import { supportName,supportView } from './support-scenes.js';
import { labView, submissionView, fileName, envelopeView, venueHint, openedMail, reviewScene, responseLine } from './lab-scenes.js';
import { talkView,talkTitle } from './defense-talk.js';
import { classTitle,classView } from './course-load.js';
import { tableView, homecomingView, tableTitle } from './roots.js';
import { sideStoryView,sideStoryTitle } from './side-stories.js';
import { prelimView,prelimTitle } from './prelim.js';
import { proposalView,proposalTitle } from './proposal.js';
import { clashCopy } from './agenda.js';
import { admissionView, admissionName, letterReceipt, preparationView, preparationReceipt } from './admission-scenes.js';
import { deadlineView, deadlineName } from './deadline-scenes.js';
import { examView,riteView,riteName } from './rite-scenes.js';
import { promiseName, promiseView } from './promise-scenes.js';
import { applicantMail, applicantReply } from '../data/ordinary.js';
import { successionName,successionView } from './succession-scenes.js';
import { termView, termName } from './term-scenes.js';
import { petKinds,petTitles } from '../data/pets.js';
import { petView } from './pet-scenes.js';
import { personalKinds } from '../engine/personal.js';
import { personalView,personalName } from './personal-scenes.js';
import { setbackView,setbackName } from './setback-scenes.js';
import { paperworkView,paperworkName } from './paperwork-scenes.js';
import { flatmateView,flatmateName } from './flatmate-scenes.js';
import { committeeView,committeeName } from './committee-scenes.js';
import { patentTitle,patentView } from './patent-scenes.js';
import { postdocTitle,postdocView } from './postdoc-scenes.js';
import { searchTitle,searchView } from './search-scenes.js';
import { facultyKinds } from '../engine/faculty.js';
import { facultyView,facultyName } from './faculty-scenes.js';
import { retentionView,retentionName } from './retention-scenes.js';
import { blockKinds } from '../engine/block.js';
import { blockView,blockName } from './block-scenes.js';
import { anecdote, anecdoteReceipt } from './anecdotes.js';
import { decisionEcho } from './echoes.js';
import { endingCopy } from './ending-copy.js';
import { careerView, careerName } from './career-scenes.js';
import { lifeAfter } from '../data/elsewhere.js';
export { tr };
import { fridays, fridayEnding } from '../data/story.js';
import { schools, topics } from '../data/catalog.js';
import { interviewEntry,interviewTurn } from '../engine/interview-story.js';
import { interviewQuestions } from '../data/threads.js';
import { deskNotes } from '../data/nightline.js';
import { epilogueBeats } from '../data/epilogue.js';
import { summonsKinds } from '../data/summons.js';
import { calendarOf, shortLabel } from '../data/calendar.js';
import { venueById } from '../data/venues.js';
import { chatBody, entryText, fill, lastName, requestText, say, yearOf } from '../engine/state.js';
import { offerView, beatText, offerFor } from '../engine/epilogue.js';
import { eventText, templateById, proposedQualMonth } from '../engine/events.js';
import { fieldName,fieldView,fieldReceipt } from './field-scenes.js';
import { departureCopy,paperwork } from './entry-copy.js';
import { passportOf } from '../data/entry.js';
import { tripCity, visaFee } from '../engine/trip.js';
import { money } from './helpers.js';

const atSchool=id=>schoolName(schools.find(a=>a.id===id)?.name);
const advisor=(s,id)=>s.advisors.find(a=>a.id===id);

// Before the packet is opened only the sender and envelope count are public.
const previews=[
  ['Last one. Your thumb stops just above the screen.','最后一封。拇指悬在屏幕上。'],
  ['Two left. You’ve microwaved your tea twice.','还剩两封。茶已经凉了。'],
  ['Halfway through. Three people are typing in the family chat.','拆了一半。家庭群里有人正在输入。'],
  ['You’re counting the exclamation marks in the subject line.','你发现自己在数预览里的感叹号。'],
  ['You’ve learned to skip the paragraph about the size of the applicant pool.','你已经学会跳过整段客套话。'],
  ['“Thank you for…” They all start like that.','“感谢您……”每封信都这么开头。'],
];

// Each lunch follows the choice at the previous table. Only read that
// earlier choice, so the journal keeps the same headline later in the run.
const lunches=[
  [['Lunch is on me','这顿算我的'],['Half a slice','最后半块披萨']],
  [['Zoom in again','还能再放大点吗？'],['The question on the napkin','餐巾纸上的问题']],
  [['Credit to “Lab archive”','署名叫“组内资料”'],['A month on one problem','卡住的那一个月']],
  [['One headshot, forty authors','四十位作者，一张近照'],['Friday, filmed on Tuesday','周二补拍周五的午餐']],
  [['“They feed you every Friday?”','真管饭啊？'],['The room in the video','宣传片里的空教室']],
];
const fridayTime=()=>tr('Friday, 12:04','周五 12:04');
function lunchTitle(s,key) {
  const i=Number(key.slice(6));
  const choice=i?s.story.choices[i-1]:Number(s.story.route==='rent');
  return local(lunches[i]?.[choice])||fridayTime();
}

export function chapterDate(s,page,compact=false) {
  const phase=page?.phase || s.phase,month=page?.month??s.month;
  const cycle=page?{secondCycle:page.again}:s;
  if (phase==='epilogue') {
    const n=page?.value??epilogueBeats.find(b=>b.id===s.epilogue?.beats[s.epilogue.index])?.when;
    if(n!=null) return tr(compact?`Year +${n}`:`Year ${n} after graduation`,`毕业后第 ${n} 年`);
  }
  if(phase==='ending') return tr('Epilogue','尾声');
  const idx=({prep:-11,application:-9,interviews:-7,admissions:(page?page.april:s.april)?-5:-6})[phase];
  const label=idx==null?tr('Year '+yearOf({month}),'博'+['一','二','三','四','五','六','七','八'][Math.floor(month/12)]):
    (page?.again??s.flags.secondCycle)?tr(compact?'Retry':'Second cycle','再申请'):tr(compact?'Apply':'Applications','申请季');
  return label+' · '+shortLabel(idx??month,cycle);
}

const campus=(s,detail)=>{
  const {advisor,sc,app}=detail;
  const same=advisor.topic===s.player.profile.topic;
  const info=same?t(topics[advisor.topic]):tr('Lab in ','方向为')+t(topics[advisor.topic]);
  const net=money(sc.stipend-sc.rent);
  const aid=app.funding==='fellowship'?tr('Fellowship','首年奖学金'):app.funding==='TA'?tr('TA','助教'):tr('RA','助研');
  return [(sc.id===dreamSchool(s)?'★ ':'')+schoolName(sc.name),prof(advisor)+' · '+info+' · '+aid+' · '+tr(net+' after rent', '扣房租剩 '+net)];
};
function event(s,e) {
  const edit=anecdote(s,e);
  const art=['advisor','office','meeting'].includes(e.scene)||e.category==='meeting'?'office':
    ['health','crisis','burnout'].includes(e.category)||e.id==='burnout'?'rain':
    ['lab','research','paper','funding','academic'].includes(e.category)?'lab':
    e.category==='peer'?'lunch':e.scene==='chat'?'chat':'campus';
  const compact={
    [e.id]:edit?.body,
    federal_visit:tr('Two FBI agents knock on the lab door. “A couple questions about your funding and your coauthors.” You clear three chairs.',
      '两名 FBI 探员来实验室打听经费和合作者。你搬了三把椅子，坐下才发现自己在中间。'),
    ice_stop:tr('A campus alert reports an ICE checkpoint between your bus stop and the lab. Two officers are asking everyone in line for papers.',
      '学校发来警报。移民执法人员在公交站和办公室之间设了检查点，正挨个查证件。'),
    port_of_entry:tr('On the way home from the conference, an officer sends you to another room. “Explain your research.” You just gave this talk. Nobody here has read the abstract.',
      '你刚开完会，入境时又被叫进小屋做一场报告。“讲讲你的研究。”这回听众有权把你送回去。'),
    sevis_glitch:s.eventVariant%2?
      tr('Someone entered the wrong code for a one-credit class. The registrar dropped you below full time. An hour later your immigration record says “Terminated.”',
        '一门课的代码填错了，教务系统把你移出了全日制名单。一小时后，身份记录显示“已终止”。'):
      tr('Friday, 4:52 p.m. A clerical error has ended your student status and put your pay on hold. Reason 05. You click for details. “Other.”',
        '周五下午 4:52。一处录入错误让你的学生身份失效，工资也停了。原因代码 05。点开详情，写着“其他”。'),
    fired_tell:fill(s,tr('{labmate} is back after nine days away. Their jacket never left the chair. “Does the handbook say anything about a written warning?”',
      '{labmate} 九天没来实验室，外套倒是天天在。今天一回来就问你：“手册上写没写，开除学生之前得先发书面警告？”')),
    fired_told:fill(s,tr('“Not a good fit.” {fired} leaves the office with an offer of a master’s and a date to get out. They head straight for the stairs.',
      '导师让{fired}拿个硕士学位走人，连离组日期都定好了。办公室门一开，平时等电梯的人径直拐进了楼梯间。')),
    fired_room:fill(s,tr('“{firedFirst} has decided to pursue other opportunities.” Your advisor moves on to hyperparameters. Nobody says a word. Someone has already cleared the desk.',
      '“{firedFirst} 决定去追求别的机会。”导师转头开始讲超参数。没人接话。那张桌子已经被清空了。')),
    cs_preprint:fill(s,tr('Two labs are close to your result. {advisor} wants a timestamp by midnight. It takes {venue} four paragraphs to avoid saying whether preprints are allowed.',
      '另两组也快做出来了。{advisor}催你今晚发预印本抢先。{venue} 的匿名规则写了四段，愣是没说能不能发。')),
    cs_four_people:tr('Four people could tell you if Chapter 3 is right. Two are on your committee. One is anonymous. The last went into industry and stopped replying.',
      '全世界能看懂第三章的只有四个人。两位在你的委员会，一位匿名审稿，最后一位去了企业，从此不回邮件。'),
    ra_lost:fill(s,tr('{advisor} shuts the door. “The grant didn’t come through. You’re covered until May. After that you’ll TA. Same pay.” Nobody says how many hours.',
      '{advisor} 关上门。“经费没续上。五月之后，你得当助教。钱不会少。”你问每周几小时，导师开始找水杯。')),
    thesis_decide:tr('Three ideas on the board. Two fit together. The third is the one you actually care about. How do you turn this into a dissertation?',
      '白板上有三个想法，一条线连起了两个。偏偏第三个最有意思。你想让毕业论文围绕什么展开？'),
    senior_now:fill(s,tr('A new student asks which printer works, how to log in to the cluster and whether {advisor} is nice. You can answer two of those.',
      '新生一口气问了三个问题。哪台打印机能用？集群怎么登？{advisor}人好吗？你会答两道。')),
    industry:fill(s,tr('{company} sends an offer. You divide the salary by your stipend. Then you check which one was monthly.',
      '{company} 发来录用通知。你盯着薪水那一栏，掏出计算器，开始折算成多少个月的津贴。')),
    conflict:tr('You agreed to send a draft. Your PI remembers a camera-ready paper. The grad director has ten minutes before the next meeting.',
      '你记得答应交初稿，导师记得你答应交终稿。研究生主任说，下一场会前能给你们十分钟。'),
    thesis_title:fill(s,tr('{advisor} suggests adding “Towards.” Now the title no longer promises you got there.',
      '{advisor}建议题目开头用“迈向”。你试了一下。妙啊，迈向了就不用保证到达。')),
    job_market:tr('Your advisor has forwarded five job boards and a reminder that you still owe a draft. Where should your applications go?',
      '导师转来五个招聘网站，顺便提醒你还欠一版初稿。你打算往哪儿投简历？'),
  };
  if(e.id==='thesis_decide' && proposedQualMonth(s)<s.milestones.proposalMonth) {
    const then=shortLabel(proposedQualMonth(s),s);
    compact.thesis_decide=tr(`Two of your three ideas fit together. The interesting one doesn’t. Pick a thesis direction now to move your qual up to ${then}.`,
      `三个想法里，两个连得起来。偏偏第三个最有意思。今天定下毕业论文的主线，资格考就会提前到 ${then}。`);
  }
  const labels={thesis_decide:{
    question:tr('Use my papers to answer one question','用几篇论文回答同一个问题'),
    method:tr('Apply one method to several problems','拿同一种方法解决不同问题'),
    artefact:tr('Build one system across several chapters','每章讲这套系统的一部分'),
    later:tr('Wait for the next result','等下一批结果出来再说'),
  },job_market:{
    faculty:tr('Apply for research-focused faculty jobs','投科研型教职'),
    teaching:tr('Apply for teaching jobs','找教学岗'),
    postdoc:tr('Apply for postdocs','申请博后'),
    industry:tr('Apply to industry research labs','投企业研究院'),
    engineering:tr('Apply for engineering jobs','投工程岗'),
    later:tr('Wait for the next hiring cycle','推迟一轮，明年再投'),
  },industry:{
    stay:tr('Decline the job and stay in the PhD','婉拒，继续读博'),
    leave:tr('Leave the PhD for the job','退学去上班'),
    master:tr('Ask to leave with an MS','争取拿硕士离校'),
  },senior_now:{
    mentor:tr('Show the new student around the lab','带新生熟悉实验室'),
    printer:tr('Just point out the working printer','只告诉对方哪台打印机能用'),
  },cs_preprint:{
    post:tr('Post it on arXiv tonight','今晚发到 arXiv'),
    hold:tr('Wait until the reviews come in','等评审意见回来再发'),
    policy:tr('Check the rules and email the chairs','读细则，发信问大会主席'),
  },sevis_glitch:{
    chase:tr('Take the paperwork to all four offices','自己跑四个办公室'),
    adviser:tr('Let the international office sort it out','请国际学生办公室处理'),
    advisor:tr('Ask my PI to call on my behalf','请导师打电话纠正学籍'),
  }}[e.id];
  const choices=Object.fromEntries(e.choices.map(c=>{
    const cost=c.effects?.money<0?money(c.effects.money):'';
    const risk=c.ending==='perpetual'?tr('Stay enrolled · ends the story here','继续读博 · 故事在这里结束'):
      c.ending?tr('Ends your PhD here','读博生涯到此结束'):c.endingOnFail?tr('You could lose your spot','可能失去学籍'):'';
    const hint=[cost,risk].filter(Boolean).join(' · ');
    return [c.id,[labels?.[c.id]||edit?.labels?.[c.id]||fill(s,c.text),hint]];
  }));
  if(e.id==='meet_deadline') {
    const next=nextMeetingTarget(s);
    if(next) choices.next=[choices.next[0],tr('If agreed · ','谈妥后 · ')+next.v.name+' · '+shortLabel(next.at,s)];
    choices.workshop=[choices.workshop[0],tr('Send the next version to the workshop','下次改投研讨会')];
  }
  if(e.id==='conflict') {
    choices.mediate=[tr('Ask the grad director to mediate','请研究生主任调解'),
      tr('Energy −8 · They may take your PI’s side','精力 −8 · 不一定谈得拢')];
    if(s.seen.conflict) {
      const renewal=s.flags.pactAdvisor===s.advisor?.id;
      const body=renewal?tr(
        'The work plan expired. “ASAP” is back on your calendar, twice this Friday. The director sends you the last signed copy.',
        '书面计划刚到期，导师又把截止日期写成了“尽快”。周五有两个“尽快”。主任发来上次签过字的那份。'):
        tr('Another dispute over a deadline. The director forwards the old thread. “Can we put the deliverables and dates on one page this time?”',
          '交稿日期又对不上了。主任转来上回的邮件：“这次能不能把交什么、哪天交，写在同一张纸上？”');
      choices.pact=[renewal?tr('Renew the plan for a year','续签一年的工作计划'):tr('Put a year of deadlines in writing','把一年的交付日期写下来，请系里签字'),
        tr('Energy −8 · Fewer disputes, less trust','精力 −8 · 缓和矛盾，导师信任下降')];
      return chapter(art,renewal?tr('The plan expires','约定到期了'):tr('Re: Re: Re: Deadline','主任翻出了旧邮件'),body,choices,
        tr('Graduate director','研究生主任'));
    }
  }
  if(e.id==='burnout' && s.seen.burnout) {
    choices.leave=tr('Take a recovery month','暂停一个月，休息缓一缓');
    choices.continue=tr('Keep working and ask my PI for help','继续做，请导师帮我减负');
    return chapter(art,tr('One more tab','电脑上还开着什么？'),
      tr('You open a tab to look up a word. It’s already open. So are four copies of the counseling center’s hours.',
        '你想查个词，点开浏览器才发现刚查过。旁边还有四个一模一样的网页，全是学校心理中心的营业时间。'),choices);
  }
  if(s.journey?.objectives && e.id.startsWith('job_market')) compact[e.id]=tr(
    'Which application goes out first? Pick a region next, then add other searches. You can interview for faculty jobs, postdocs and industry jobs at the same time.',
    '先投哪一类？选好地区后还能加投。教职、博后和业界可以同时面试，毕业再选去哪儿。');
  if(e.id==='job_market') choices.blank=tr('Skip the search through graduation','毕业前不再投递');
  const border=['ice_stop','federal_visit','port_of_entry','removal_hearing','federal_followup','sevis_glitch','export_control','opt_countdown'].includes(e.id);
  const title=e.id==='fired_tell'?tr('The jacket on the chair','同门收到过警告吗？'):edit?.title||fill(s,e.title);
  return {...chapter(e.id==='port_of_entry'?'travel':art,title,compact[e.id] || eventText(s,e),choices,
    border?tr('Fictional event','虚构事件'):''),
    original:compact[e.id]?eventText(s,e):null};
}

function career(s,options) {
  const labels=Object.fromEntries(options.map(({id,detail})=>{
    if(id==='elsewhere') return [id,tr('Decline the offers and change plans','全部谢绝，另选毕业去向')];
    const o=offerView(s,detail);
    const pay=o.salary?money(o.salary):'';
    return [id,[o.name,[o.org,pay,o.term&&tr(o.term+' months',o.term+' 个月')].filter(Boolean).join(' · ')]];
  }));
  return chapter('grad',tr('Where to, Doctor?','博士，接下来去哪儿？'),
    tr('Your university email will close soon. The first message addressed to Dr. '+lastName(s.player.name)+' asks for a forwarding address.',
      '学校邮箱即将停用。第一封称你为“'+lastName(s.player.name)+' 博士”的邮件，请你填写转发地址。'),labels);
}

export function chapterView(s,scene) {
  if(scene.kind==='campus') return {title:tr('Campus life','校园日常'),body:'',labels:{go:tr('Next choice','下一抉择')}};
  const view=sceneCopy(s,scene.base?{...scene,options:scene.base}:scene);
  if(scene.bonus) {
    const {id}=scene.bonus;
    const move=specialMoves[id];
    view.labels={...view.labels,[id]:[local(move.label),local(move.trade)]};
  }
  if(getLanguage()!=='zh') return view;
  const display=castTranslator(s);
  const labels=Object.fromEntries(Object.entries(view.labels||{}).map(([id,line])=>
    [id,Array.isArray(line)?line.map(display):display(line)]));
  return {...view,title:display(view.title),body:display(view.body),kicker:display(view.kicker),labels,
    ...(typeof view.letter==='string'?{letter:display(view.letter)}:{})};
}

function sceneCopy(s,scene) {
  const {kind,key,info:b,options}=scene;
  if(fieldName(kind)) return fieldView(s,scene);
  if(['negotiate','pushback'].includes(kind)) return negotiationView(s,scene);
  if(['audit','hearing','interval'].includes(kind)) return interventionView(s,scene);
  if(kind==='circle' || kind==='payday') return supportView(s,scene);
  if(admissionName(kind)) return admissionView(s,scene);
  if(successionName(kind,key)) return successionView(s,scene);
  if(kind==='deadline') return deadlineView(s,scene);
  if(riteName(kind)) return riteView(s,scene);
  if(promiseName(kind)) return promiseView(s,scene);
  if(personalKinds.includes(kind)) return personalView(s,scene);
  if(kind==='setback') return setbackView(s,scene);
  if(kind==='paperwork') return paperworkView(s,scene);
  if(kind==='lease' || kind==='flatmate') return flatmateView(s,scene);
  if(kind==='committee') return committeeView(s,scene);
  if(patentTitle(scene)) return patentView(s,scene);
  if(postdocTitle(scene)) return postdocView(s,scene);
  if(searchTitle(scene)) return searchView(s,scene);
  if(facultyKinds.includes(kind)) return facultyView(s,scene);
  if(kind==='retention') return retentionView(s,scene);
  if(kind==='classwork') return classView(s,scene);
  if(kind==='lastYear') return lastYearView(s,scene);
  if(kind==='defenseTalk') return talkView(s,scene);
  if(kind==='temper') return temperView(s,scene);
  if(kind==='roots') return tableView(s,scene);
  if(kind==='holiday' && b.plan) return homecomingView(s,b);
  if(kind==='sideStory') return sideStoryView(s,scene);
  if(kind==='prelimPrep') return prelimView(s,scene);
  if(kind==='proposalTalk') return proposalView(s,scene);
  if(blockKinds.includes(kind)) return blockView(s,scene);
  if(petKinds.includes(kind)) return petView(scene);
  if(termName(kind)) return termView(s,scene);
  if(careerName(kind)) return careerView(s,scene);
  const labels=fn=>Object.fromEntries(options.map(o=>[o.id,fn(o.detail,o.id)]));
  switch(kind) {
    case 'motivation': case 'cv': case 'filing':
    case 'route':
    case 'statement':
    case 'writer': return preparationView(s,scene);
    case 'reuse': return chapter('chat',tr('A familiar question','这题听着耳熟'),
      tr(`${atSchool(b.app.schoolId)} sent questions you’ve seen before. You’ll still answer any new ones.`,
        `${atSchool(b.app.schoolId)} 的面试题好眼熟。新题都会留给你答。`),{
        same:tr('Reuse past answers for repeats','旧题沿用上次的答案'),
        manual:tr('Answer every question myself','这次逐题重新答'),
      },tr('Another interview','下一场面试'));
    case 'interviewPrep':
    case 'interview': {
      if(b.app.interview.story) {
        const {q,app}=b;
        const who=interviewTurn(s,app).byline;
        const place=(app.schoolId===dreamSchool(s)?'★ ':'')+atSchool(app.schoolId);
        const title=q.prep?(q.round===1?tr('The night before','面试前一晚'):tr('A second interview invite','又来一个会议链接')):who;
        const byline=q.prep?place+' · '+who:place;
        const art=q.prep?(q.round===1?'interviewDesk':'secondLink'):'interviewLive';
        return chapter(art,title,q.them,labels(o=>[o.label,o.hint||'']),byline);
      }
      const {step,qs}=b.app.interview;
      const total=qs?.length ?? interviewQuestions.length;
      return chapter('chat',prof(advisor(s,b.app.poiId)),b.q.them,
        labels(o=>[o.label,o.id===b.previous?tr('Your last answer','上次的回答'):'']),
        tr(`Question ${step+1}/${total}`,`第${step+1}题（共${total}题）`)+' · '+atSchool(b.app.schoolId));
    }
    case 'letters': {
      const count=b.length;
      const title=atSchool(b[0].schoolId);
      const body=s.april?tr('A waitlist update. You’ve already got the rent calculator open.','候补有消息了。你早就把租房网页打开了。'):
        local(previews[Math.min(count,previews.length)-1]);
      return chapter('letter',title,body,{
        all:count===1?tr('Open the letter','拆开信封'):tr('Open all the decisions','一次全拆开'),
        one:tr('Open one letter at a time','先拆第一封'),
      },tr('Admissions','招生办'));
    }
    case 'offer': {
      const n=s.offers.length;
      const question=n?tr(n===1?'You have an offer':'Now subtract the rent',n===1?'收到一份录取':'先挑导师，顺便挑房东'):
        tr('Still on the waitlist','还在候补名单上');
      const body=n?tr('Accepting an offer also picks your advisor. Compare what’s left each month after rent, before taxes.',
        '接受录取也就定了导师。下面是每月扣完房租的余额，税还没扣。'):
        tr('You’ll hear in April. Your landlord would prefer March.','四月才有答复。房东希望你三月就给个准信。');
      return chapter('offer',question,body,labels((o,id)=>id==='wait'?tr('Wait for the April decisions','等到四月，看候补结果'):campus(s,o)));
    }
    case 'gift': return chapter('letter',local(deskNotes[b.id].label),local(deskNotes[b.id].body),{
      keep:tr('Take it with me','带在身上'),leave:tr('Leave it on the desk','留在桌上'),
    },tr('From the last person at this desk','上一位留下的'));
    case 'friday': return chapter('lunch',lunchTitle(s,key),
      local(b.text(s.story.choices,s.story.route==='rent',s)),labels(o=>local(o.label)),fridayTime()+' · '+schoolName(s.program.name));
    case 'event': return event(s,b);
    case 'buddy': {
      const cost=b.a.effects.money;
      return chapter('chat',b.who.name,chatBody(s,b.last),{
        yes:[local(b.a.label),cost<0?money(cost):''],later:tr('“Can we take a rain check?”','“今天不去啦，改天约？”'),
      },tr('LabChat · Private message','LabChat · 私信'));
    }
    case 'exam': return examView(s,key);
    case 'meeting': {
      const def=summonsKinds[b.id];
      const fmt=line=>fill(s,t(line).replaceAll('{who}',b.who||''));
      const overlap=clashCopy(s);
      if(overlap) return chapter('office',b.hard?tr('“One quick change.”','“就改一个地方。”'):tr('“Got five minutes?”','“有五分钟吗？”'),overlap,{
        go:[tr('“Sure, I’ll come by.”','放下手头的事去见导师'),tr('Give up the whole time slot','原定的两小时就没了')],
        late:[tr('“I can spare fifteen minutes.”','跟导师说只聊十五分钟'),tr('They might actually stop at fifteen','能不能准时走还得看导师')],
        decline:[tr('“I’ve already got plans.”','拒绝临时会议，按原计划来'),tr('Keep my schedule · lose some trust','导师会少信任你一点')],
      },prof(s.advisor)+' · '+tr('Calendar invite','日历邀请'));
      return chapter('office',fmt(def.title),fmt(def.text[b.variant]),labels(o=>t(o.label)));
    }
    case 'request': return chapter('office',prof(s.advisor),requestText(s,b),{
      do:tr('Draft the letter for my PI to sign','写好自己的推荐信，给导师签字'),push:tr('Ask to send it later','问导师能不能晚点交'),no:tr('Decline the request','婉拒这次代笔'),
    },'LabChat');
    case 'crisis': return chapter('rain',t(b.title),t(b.text[(s.seed+s.month)%b.text.length]),labels(o=>[t(o.label),t(o.hint)]));
    case 'proof': return proofView(s,scene);
    case 'labLoop': return labView(s,b);
    case 'paper': return envelopeView(s,b);
    case 'submit': return submissionView(s,scene);
    case 'review':
    case 'revise': return reviewScene(s,scene);
    case 'deposit': return chapter('grad',tr('Final_final.pdf','终稿_最终版.pdf'),
      tr('Your committee approved the science. The Graduate School would like a word about your margins.','委员会已经认可了你的研究。接下来研究生院要审查你的页边距。'),
      {deposit:tr('Submit my final dissertation','提交毕业论文')});
    case 'holiday': return chapter('lab',tr('“Are you coming home?”','“今年回来吗？”'),
      (b.strict?tr('Your advisor asks you to stay on campus. ','导师希望你留下。'):tr('Your advisor says, “Enjoy the break.” ','导师说“好好放假”。'))+
      tr('Everybody in your cohort is racing to submit. ','同届都在赶投稿。')+
      (b.intl?tr('You’re more worried about getting back to campus.','你担心出境之后回不来。'):tr('Dinner at home starts at six.','家里六点开饭。')),{
        visit:tr('Go home for ten days','回家十天')+(b.intl?' · $1,080':' · $220'),
        short:tr('Go home but attend meetings online','回家，照常线上开会')+(b.intl?' · $1,080':' · $220'),
        stay:tr('Stay on campus and work','留下和大家一起赶稿'),
      },tr('Winter break','冬假'));
    case 'boarding': {
      const city=t(tripCity(s).name);
      const {title,body,fly,video,approved}=departureCopy(s);
      const last=s.journey.pages.findLast(p=>p.kind==='boarding');
      if(!last || !approved || b.need?.kind==='hongkong' || b.need?.kind==='taiwan')
        return chapter('travel',title,body,{fly,video},b.venueName+tr(' · Travel simulation',' · 模拟入境手续'));
      const border=s.journey.pages.findLast(p=>p.kind==='returning' && p.month>=last.month);
      const reminder=last.choice==='video'?tr(
        'Last time you presented at 3 a.m. Two people asked questions. Your roommate had a third.',
        '上次你凌晨三点线上报告，听众问了两个问题。室友还有一个，能不能小点声？'):
        border?.key==='stamp'?tr('You remember waiting for the consulate to mail your passport back.',
          '还记得上回领馆扣着护照，你每天刷几次快递。'):
        border?tr('Last time, the trip home ended at passport control.','上回返程，入境那一关就没过。'):
        tr('You flew last time. Your advisor asks if you can bring back a few contacts. And a tote bag.',
          '上次你飞去开会。这回导师让你多带几张同行的名片回来。还有帆布袋。');
      return chapter('travel',tr('Fly to '+city+'?','这回去'+city+'吗？'),reminder+tr(
        ' Your visa came through. Reentry is still a risk.','这回签证批了，返程入境仍有风险。'),{
        fly:tr('Book a flight to '+city,'订机票，去'+city+'参会'),
        video:tr('Present online and save the airfare','留在学校线上报告，省下机票'),
      },b.venueName+tr(' · Travel simulation',' · 模拟入境手续'));
    }
    case 'returning': return chapter('travel',key==='stamp'?tr('The consulate keeps your passport','护照留在了领馆'):tr('Denied entry','又回到登机口'),
      key==='stamp'?tr(`The passport takes ${b.weeks} weeks to come back. Your advisor wants to know if you can still make group meetings.`,
        `护照要等 ${b.weeks} 周才寄回来。导师问，组会还能正常参加吧？`):
        passportOf(s)==='ca'?tr('The officer denies entry. The airline books you on the next flight back. Your lab asks if you’ll be in tomorrow.',
          '海关拒绝你入境，航司帮你订了下一班回去的机票。组里问你明天来不来。'):
        tr('Your visa is valid. The officer still denies entry. You’re booked on the next flight back. Your lab asks if you’ll be in tomorrow.',
          '签证还在有效期内，海关仍拒绝了你入境。返程航班订好了。组里问你明天来不来。'),{
        remote:tr('Arrange remote work with the department','联系学院，安排远程工作'),
        leave:tr('Request a leave of absence','向学院请假'),exit:tr('Withdraw from the PhD','退出博士项目'),
      },tr('Fictional event · Return journey','虚构事件 · 返程'));
    case 'visa': return chapter('travel',t(tripCity(s).name),paperwork(s).body,{
        normal:paperwork(s).label+' · '+money(visaFee(b.need)),
        rush:tr('Pay for priority processing','加急办理')+' · '+money(visaFee(b.need)+240),
        skip:tr('Ask a coauthor to present','请合作者代为报告'),
      },b.venueName+tr(' · Travel simulation',' · 模拟入境手续'));
    case 'caught': return chapter('travel',prof(s.advisor),fill(s,t(b.text)).replace('{place}',s.trip.caughtScene.place),{
      honest:tr('Admit I’m out sightseeing','承认我在逛景点'),back:tr('Head straight back to the conference','现在就回会场'),
      later:tr('Ask to catch up tomorrow','约明天再聊'),join:tr('Invite my advisor along','邀请导师一起逛'),awkward:tr('Pretend I’m on my way out','假装正要走'),
    });
    case 'job': return career(s,options);
    case 'otherLife': {
      const family=b.family==='business';
      const body=family?tr('The placement survey is still open when home calls. “We need someone to take over the company. You can have the corner office.”',
        '就业调查还没填完，家里来电话了。“公司总得有人接班。靠窗那间办公室，给你留着呢。”'):
        b.family==='tight'?tr('“We’re proud of you. How soon does the first paycheck come?” You look at the blank field marked Employer.',
          '“我们都为你骄傲。什么时候能发第一笔工资啊？”你看着空白的“工作单位”那一栏。'):
        tr('Your family offers to clear out the spare room. The university wants a forwarding address and a job title.',
          '家里说，客房已经给你收拾好了。学校问你要转寄地址，还有新职务。');
      return chapter('lab',tr('Please explain “Other”','毕业去向选了“其他”，请具体说明'),body,
        labels((o,id)=>[local(lifeAfter[id].name),id==='travel'?tr('Travel fund · $3,200','旅行预算 · $3,200'):'']),
        tr('Graduate survey','毕业去向调查'));
    }
    case 'nextLife': return chapter('elsewhere',local(b.name),local(b.question),
      labels((o,id)=>local(b.choices[id][0])),tr('After graduation','毕业以后'));
    case 'after': {
      if(b.id==='patent_granted') {
        if(b.patent) return patentView(s,b.patent);
        return {...chapter('future',tr('The university did the math','公平分配'),
          tr('Your patent cleared. They kept all three claims you defended from a parking lot. A company might pay $41,000. Your share, if the check clears, is $12,300.',
            '专利批了。留下来的三条，都是那天你蹲在停车场打电话争来的。有家公司出价 41,000 美元。谈成了，你分 12,300。'),
          {frame:tr('Frame the patent','把专利证书裱起来'),ask:tr('Ask why my cut is 30%','问清楚为什么我只分三成'),nothing:tr('File the patent with my diploma','收起来，跟学位证放一起')},
          'US 12,4XX,XXX B2'),letter:beatText(s,b)};
      }
      if(b.id==='student_email') {
        const letter=applicantMail(s);
        return chapter('lab',local(letter.subject),local(letter.body),labels(o=>local(letter.labels[o.id])),
          tr('Inbox · Prospective student','收件箱 · 一位申请者'));
      }
      return chapter(b.id==='hooding'?'grad':'future',t(b.subject),beatText(s,b),labels(o=>fill(s,t(o.label))));
    }
    case 'end': {
      const end=fridayEnding(s.story.choices);
      const {title,text}=endingCopy(s);
      return chapter(s.jobs.outside?'elsewhere':end?'photo':'lab',title,text.split('\n')[0]+(end?'\n'+local(end):''),{},
        s.player.name+(s.milestones.graduated?', Ph.D.':'')+' · '+calendarOf(s.month,s).year);
    }
    default: return chapter('lab',s.player.name,b?.desktop?
      tr('You left an activity running. Finish it at the desk to return to the story.','你离开时还有一项活动没做完。回桌面完成后就能接着读。'):
      tr('Your notes are right where you left them.','笔记还在原处。继续走到下一件要你拿主意的事。'),
      {go:tr('Continue the story','接着读')});
  }
}

// Short consequences are reconstructed from the action that actually ran,
// including its original name bindings. A later change of advisor or language
// must not change who said what.
function eventReceipt(s,p,records) {
  if(p.key==='fired_tell' && p.choice==='ask') return tr('“I’m fine.” Forty seconds later you’re both looking up the appeals process in the handbook.',
    '“没事。”过了四十秒，你俩都还站在原地。对方把手册翻到折角的那一页。');
  if(p.key==='thesis_decide' && p.value!=null) {
    const date=shortLabel(p.value,s);
    const hook={
      question:tr('Four hours later, you have a one-sentence research question.','花了四小时，终于能用一句话说清博士论文要回答什么。'),
      method:tr('One method ties together three chapters. You write the chapter titles in pencil.','定下一个方法。用铅笔写了三章的标题。'),
      artefact:tr('The system finally gets a name.','系统有名字了。'),
      later:tr('You take a photo of the board.','先把白板拍了下来。'),
    };
    return hook[p.choice]+tr(` Qual · ${date}`,`资格考 · ${date}`);
  }
  const ref=records.find(e=>e.i18n?.ev===p.key)?.i18n;
  const c=templateById[p.key]?.choices.find(o=>o.id===p.choice);
  if(!ref || !c) return '';
  const text=ref.r==='success'?c.successText:ref.r==='failure'?c.failureText:ref.r==='result'?c.result:say(s,'',ref.rt);
  if(text) return fill(s,text,ref.b);
  const where=p.key==='job_market_late'?'job_market':p.key;
  const scenes={
    union_meeting:{
      join:tr('You sign. By the time the card comes back, two other people are looking for pens.','你签了名。屋里又传起了第二支笔。'),
      watch:tr('The card goes by. You save the date of the vote.','卡片传到了下一位。你记下了投票日期。'),
    },
    union_vote:{
      celebrate:tr('The vote passed. Someone finally opened the good snacks.','投票通过了。有人终于拆了那包好吃的。'),
      shrug:tr('The vote passed. Your unit tests didn’t.','投票通过了。你的代码还没通过测试。'),
    },
    union_raise:{ok:tr('An extra $150 a month. You stop calculating groceries in hours.','每月多了 150 美元。你终于不用按工时算菜钱。')},
    thesis_title:{
      plain:tr('Your title fits on one line. This may be a first.','题目只占了一行。可能是系里头一次。'),
      grand:tr('Your PDF now opens with a promise to unify the field.','你的论文第一页承诺要统一整个领域。'),
    },
    job_market:{
      faculty:tr('Your future as a professor begins with four requests for letters.','当教授的第一步，先开口找四个人写信。'),
      teaching:tr('The teaching statement begins with the name of a student you remember.','教学陈述的开头，是一个你还记得名字的学生。'),
      industry:tr('You start practicing interview questions. The whiteboard has never been cleaner.','你开始练面试。白板从来没这么干净。'),
      postdoc:tr('You check the grant end date before you check the lab photo.','你先查经费哪天到期，再看实验室合照。'),
      engineering:tr('The CV becomes a résumé. Six years, one page.','把学术履历改成求职简历，忽然就只剩一页了。'),
      later:tr('You close the listings. Your draft is still open.','招聘网页关掉了。初稿还开着。'),
    },
    senior_now:{
      mentor:tr('They write everything down. You recognize the notebook.','对方逐字记了下来。你认得那种本子。'),
      printer:tr('The printer now has a student of its own.','打印机又多带了一个学生。'),
    },
    industry:{stay:tr('You turn them down. You save the salary email for a bad day.','你婉拒了。邮件留着，心情差的时候看看。')},
    burnout:{
      leave:tr('You take the month off. The inbox doesn’t.','你休息了一个月。收件箱没有。'),
      continue:tr('You ask for help with the workload.','你终于开口请人分担了一点。'),
    },
    funding_cliff:{
      ta:tr('Year six comes with a class roster.','第六年的工资有着落了。附件是下学期要教的学生名单。'),
      finish:tr('You move the deadline up. Everything else gets pushed back.','你把毕业日期往前挪，其余的事都往后排。'),
      loan:tr('Your bank is now invested in your graduation.','现在银行也有盼你毕业的理由了。'),
    },
    visa_opt:{
      early:tr('You save the receipt. You save a second copy of the receipt.','你存好回执。又存了一份回执的备份。'),
      later:tr('A calendar reminder will ask again after your defense.','日历提醒排在答辩之后。'),
    },
  };
  return scenes[where]?.[c.id] || anecdoteReceipt(s,p,ref) || fill(s,c.text,ref.b);
}

function examReceipt(p) {
  if(p.key==='proposal' && p.ref==='pass' && p.target) return p.target===4?
    tr('Passed. A loose end in Q&A just became a fourth study. New work · 0/4.',
      '开题通过。答问时没讲清的那处，成了第四项研究。新工作 0/4。'):
    tr('Passed. Three papers got you here. The committee wants three more. New work · 0/3.',
      '开题通过。前三篇是入场券，刚才提的三项才是接下来的工作。新工作 0/3。');
  const title={prelim:tr('Prelim','预考'),proposal:tr('Proposal','开题'),defense:tr('Defense','答辩')}[p.key];
  if(p.ref==='waiting') return tr('The chair switches off the projector. The committee needs a few minutes.','主席关掉投影仪。委员们需要几分钟。');
  if(p.choice==='master') return tr('You chose to leave with an MS.','你选择了拿硕士学位离开。');
  if(p.ref==='pass') return p.key==='defense'?
    tr('You passed. “Congratulations, Doctor. Just a few revisions.”','答辩通过了。“恭喜，博士。还有几处小修。”'):
    p.key==='proposal'?tr('Proposal approved. The committee wants the slides for its records.','开题过了。委员们想要一份刚才的幻灯片。'):
    tr('Prelim passed. Your keycard still works.','预考过了。办公室钥匙暂时不用还。');
  if(p.ref==='conditional' && p.key==='prelim') return tr('Conditional pass. One paper must be accepted by the end of year three.','有条件通过。博三结束前必须有一篇论文被录用。');
  const when=p.nextExam!=null?shortLabel(p.nextExam,{secondCycle:p.again}):'';
  if(p.key==='prelim' && p.result?.split(',').some(x=>['payroll','fit'].includes(x))) {
    const outcome=p.ref==='retake'?(when?tr('Prelim retake in '+when+'. ','预考没过，'+when+' 再来。'):tr('Prelim retake. ','预考要重考。')):
      tr('Prelim not passed. ','预考未通过。');
    return outcome+tr('“We have concerns about your fit.” You search the letter for “funding.” Zero results.',
      '“我们对你是否适合读博存在疑虑。”信里没有出现“经费”两个字。');
  }
  if(['revisions','retake','conditional'].includes(p.ref)) {
    const result=p.ref==='retake'?tr(' didn’t pass.','没过。'):tr(' needs revisions.','要大改。');
    return title+result+(when?tr(' Back in the same room in '+when+'.',when+'，还是这间会议室，再来一次。'):
      tr(' The calendar invitation is already here.','新的日历邀请已经到了。'));
  }
  return tr(title+' didn’t go through.',title+'未通过。');
}

export function consequence(s,p) {
  return castText(s,pageReceipt(s,p));
}

function pageReceipt(s,p) {
  if(!p) return '';
  if(p.kind==='campus') return '';
  if(p.kind==='temper') return temperReceipt(s,p);
  if(p.note!=null) return entryText(s,s.history[p.note]);
  if(p.kind==='floor' || p.kind==='mixer' && p.choice==='tour') return fieldReceipt(p);
  if(p.kind==='interval') return intervalReceipt(p);
  if(['negotiate','pushback','request'].includes(p.kind)) {
    const reply=negotiationReceipt(s,p);
    if(reply) return reply;
  }
  if(p.kind==='resume' && p.phase==='prep' && p.value) return preparationReceipt(s,p);
  const records=s.history.slice(p.start,p.direct);
  const first=()=>entryText(s,records.find(e=>!e.routine) || records[0]);
  switch(p.kind) {
    case 'motivation': case 'cv': case 'filing':
    case 'route':
    case 'statement':
    case 'writer': return preparationReceipt(s,p);
    case 'reuse': return p.choice==='same'?tr('You reuse your answers to the repeat questions.','旧题沿用上次的答案。'):
      tr('You set the prepared answers aside.','你合上了面试笔记。');
    case 'interviewPrep':
    case 'interview': {
      const entry=interviewEntry(s,p);
      return entry?.reply || tr('Interview over.','面试结束。');
    }
    case 'letters': return letterReceipt(s,p);
    case 'offer': return p.choice==='wait'?tr('You stay on the waitlist until April.','你留在候补名单上，等四月的回信。'):tr(
      `You enrolled at ${atSchool(p.choice)}. ${prof(advisor(s,p.ref))} is your advisor.`,
      `你去了 ${atSchool(p.choice)}，导师是 ${prof(advisor(s,p.ref))}。`);
    case 'again': return p.again?tr('You close the application file.','你关掉了申请文件夹。'):tr('By October you’ve saved $1,200. The portals reopen.','又到十月了。攒下 1,200 美元，申请系统也重开了。');
    case 'friday': return local(fridays[Number(p.key.slice(6))]?.options[p.choice]?.after);
    case 'buddy': return p.choice==='yes'?first():tr('“Can we take a rain check?” Your friend texts back, “Sure. Pick a day.”','你回了句“改天吧”。对方说：“行，等你约我。”');
    case 'event': return p.choice==='blank'?tr('You leave the placement survey unfinished.','你没填就业去向。'):eventReceipt(s,p,records) || first();
    case 'exam': return examReceipt(p);
    case 'corridor': return p.ref==='pass'?(p.choice==='phone'?tr('No new messages. Then the door opens.','等成绩的几分钟，你把一封三年前的未读邮件也看了。门开了。'):
      tr('Somebody laughs behind the door. Then it opens.','委员们在里面笑了一声。你把刚才的回答过了三遍，没找到笑点。门开了。')):examReceipt({...p,key:'defense'});
    case 'paper': {
      const f=s.projects.find(x=>x.id===p.ref)?.submissionHistory?.[p.value-1];
      if (!f) return '';
      return openedMail(s,p,f);
    }
    case 'review': return p.choice==='note'?entryText(s,records.at(-1)):responseLine(s,p)||first();
    case 'revise': {
      if(p.choice==='note') return entryText(s,records.at(-1));
      const project=s.projects.find(x=>x.id===p.ref);
      if(!project || !p.value) return first();
      const name=fileName(s,project);
      return name+' · '+responseLine(s,p)+(p.choice==='abandon'?'':tr(` Next up, try ${p.value+1}.`,`准备第 ${p.value+1} 投。`));
    }
    case 'request': return ({
      do:tr('You write the whole letter. Your PI changes the signature.','推荐信写完了。导师改了一处，落款。'),
      push:tr('You get an extension until Friday. Your other deadline is already there.','提醒挪到了周五。原来的截稿日也在那里。'),
      no:tr('You say you have a deadline. The typing indicator disappears.','你说自己在赶稿。对方正在输入的提示消失了。'),
    })[p.choice];
    case 'submit': {
      const venue=venueById[p.choice]?.name || p.choice;
      const project=s.projects.find(x=>x.id===p.ref);
      const file=project?.submissionHistory?.[p.value-1];
      if(file && venueById[file.venueId]) {
        const label=fileName(s,project)+' · '+venue;
        const date=venueHint(s,venueById[file.venueId],file.month);
        if(p.value>1) return label+tr(` · Try ${p.value}. ${date}`,` · 第 ${p.value} 投。${date}`);
        return label+tr(` · Submitted. ${date}`,` · 已投稿。${date}`);
      }
      return tr(`Sent to ${venue}. Refreshing the portal is now a hobby.`,`投给了 ${venue}。从此多了一项爱好，刷新投稿系统。`);
    }
    case 'job': {
      if(p.choice==='elsewhere') return tr('You turn down the offers.','你婉拒了这些录用。');
      const o=offerFor(s,p.choice);
      return o?offerView(s,o).name+' · '+tr('You signed.','你签了字。'):first();
    }
    case 'trip': return entryText(s,records.at(-1));
    case 'after': {
      if(p.key==='student_email') return local(applicantReply(s,p.choice));
      if(p.key==='patent_granted' && s.journey.patentEdition===1)
        return local(s.epilogue?.done.find(d=>d.id===p.key)?.pair);
      const line=epilogueBeats.find(b=>b.id===p.key)?.choices.find(a=>a.id===p.choice)?.line;
      return line?fill(s,t(line)):'';
    }
    case 'gift': return p.choice==='keep'?tr('You tuck it in your bag.','你把它收进了包里。'):'';
    default: return first();
  }
}

export function historyTitle(s,p) {
  return castText(s,pageTitle(s,p));
}

function pageTitle(s,p) {
  if(p.kind==='campus') return campusTitle(p.key.replace(/^campus-/,''));
  if(p.kind==='after' && p.key==='patent_granted' && s.journey.patentEdition===1)
    return tr('Patent office update','专利申请结果');
  if(p.kind==='classwork') return classTitle(p);
  if(p.round && ['interview','interviewPrep'].includes(p.kind)) {
    const round=p.round===2?tr('Second interview','复试'):tr('Interview','初面');
    const page=p.question?tr('Q'+p.question,'第 '+p.question+' 题'):tr('Prep','准备');
    return [atSchool(p.ref),round,page,p.choice==='timeout'?tr('Time up','超时'):''].filter(Boolean).join(' · ');
  }
  if(fieldName(p.kind)) return fieldName(p.kind);
  if(['negotiate','pushback'].includes(p.kind)) return negotiationName(p);
  if(['audit','hearing','interval'].includes(p.kind)) return interventionName(p);
  if(p.kind==='circle' || p.kind==='payday') return supportName(p);
  if(p.kind==='proof') return tr('Editing the paper · Try ','论文改稿 · 第 ')+p.value+tr('',' 投');
  if(p.kind==='labLoop') return tr('Lab meeting · Paper ','选题组会 · 稿件 ')+p.value+
    (p.pitch?' · '+paperTitle(s.projects.find(x=>x.id===p.ref)?.title):'');
  if(personalKinds.includes(p.kind)) return personalName(p);
  if(p.kind==='setback') return setbackName(p);
  if(p.kind==='paperwork') return paperworkName(p);
  if(p.kind==='lease' || p.kind==='flatmate') return flatmateName(p);
  if(p.kind==='committee') return committeeName();
  if(patentTitle(p)) return patentTitle(p);
  if(postdocTitle(p)) return postdocTitle(p);
  if(searchTitle(p)) return searchTitle(p);
  if(facultyKinds.includes(p.kind)) return facultyName(p);
  if(p.kind==='retention') return retentionName();
  if(p.kind==='lastYear') return lastYearTitle(p);
  if(p.kind==='defenseTalk') return talkTitle(p);
  if(p.kind==='temper') return temperTitle(s,p);
  if(p.kind==='roots') return tableTitle(p);
  if(p.kind==='sideStory') return sideStoryTitle(p);
  if(p.kind==='prelimPrep') return prelimTitle(p);
  if(p.kind==='proposalTalk') return proposalTitle(p);
  if(blockKinds.includes(p.kind)) return blockName(p);
  if(petKinds.includes(p.kind)) return local(petTitles[p.key]);
  if(p.kind==='event') {
    const binding=s.history.slice(p.start,p.direct).find(e=>e.i18n?.ev===p.key)?.i18n.b;
    const e=templateById[p.key];
    if(e) return anecdote(s,e,binding)?.title || fill(s,e.title,binding);
  }
  const names={
    deadline:p.kind==='deadline'?deadlineName(p):'',
    motivation:tr('Dinner with a friend','和朋友吃晚饭'),cv:tr('CV','学术简历'),filing:tr('Send','递交申请'),
    route:tr('Choosing schools','选校'),interview:tr('Interview','面试'),letters:tr('Decisions','来信'),
    statement:tr('Statement of purpose','个人陈述'),writer:tr('References & applications','推荐信和申请'),reuse:tr('Second call','又一场面试'),
    otherLife:tr('Graduate survey','毕业去向调查'),nextLife:local(lifeAfter[p.key]?.name),
    holiday:tr('A visit home','回家'),boarding:tr('Before the flight','登机之前'),returning:tr('Coming back','返程'),
    offer:p.choice==='wait'?tr('Waitlist','候补'):tr('Enrollment','入学'),
    again:tr('Application season','申请季'),friday:p.kind==='friday'?fridayTime()+' · '+lunchTitle(s,p.key):'',
    exam:examName(p.key),
    after:p.key==='student_email'?local(applicantMail(s).subject):t(epilogueBeats.find(b=>b.id===p.key)?.subject||''),job:tr('First job','毕业去向'),
    review:tr('Rebuttal','回复审稿人'),revise:tr('After rejection','拒稿之后'),paper:'OpenRegret',submit:tr('Submission','投稿'),
    buddy:'LabChat',request:tr('A favor','导师的请求'),meeting:tr('Meeting','临时会议'),trip:tr('Conference','参会'),
    crisis:tr('Time off','休养'),deposit:tr('Dissertation','提交论文'),visa:tr('Visa','签证'),
  };
  return names[p.kind] || riteName(p.kind) || successionName(p.kind,p.key) || promiseName(p.kind) || admissionName(p.kind) ||
    termName(p.kind,p.value) || careerName(p.kind) || tr('A page from the file','一页记录');
}

export function lastTime(s,scene) {
  return castText(s,decisionEcho(s,scene));
}
