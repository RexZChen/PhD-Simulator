// A choice takes one page. Everything it commits the player to is paid out of
// the ordinary project, calendar, contact list and funding record.
import { semesters, extras, weekends, past, took, requirement, extension, connection, funded } from '../data/degree.js';
import { quickRead } from '../data/journey.js';
import { agency } from '../data/intervention.js';
import { effects, log, say, finish, currentHousehold, lastName } from './state.js';
import { roll, clamp } from './probability.js';
import { addFunding, grantOdds, resolveHelp, recordRejection } from './funding.js';
import { transferSupportActive } from './relocation.js';
import { activeContacts, contactLabel, meetContact, netCollab, doCollab, openTasks } from './network.js';
import { handoverSupportActive } from './supervision.js';
import { onSabbatical } from './advisor.js';

export const decision=(kind,ids,info=null,key=kind)=>({
  kind,key,info,options:ids.map(id=>({id,action:{type:'PAGE',kind,id}})),
});

// Store a reference, not a localised snapshot, in the bookmark.
export function narrate(s,p,en,zh) {
  const ref={pair:[en,zh]};
  p.note=s.history.length;
  log(s,say(s,'',ref),false,ref);
}

export function requirementScene(s) {
  const g=requirement(s,s.milestoneKind);
  if(g?.kind==='prelim' && g.eligible!==undefined) return; // reviewed in prelimScene
  if (!g || g.have>=g.need) return;
  const months=extension(s,g);
  const degree=s.coursework>=55?'master':'fail';
  return decision('petition',months?['extend',degree]:[degree],{...g,months},g.kind);
}

function appeal(s,p) {
  const g=requirement(s,p.key);
  p.value=g.need-g.have;
  if (p.choice==='extend') {
    const n=extension(s,g);
    s.milestones[p.key+'Month']=s.month+n;
    s.stage='report';
    s.milestoneKind=null;
    effects(s,{hope:-7,stress:10,trust:-5});
    narrate(s,p,`${n} more months. The new date is in ink. The funding end date hasn’t moved.`,
      `多了 ${n} 个月。教务员把新日期写进表格，经费到期日还是原来那天。`);
    return;
  }
  const master=p.choice==='master';
  const title=master?['A smaller envelope','离校手续']:['The last course','最后一门课'];
  const body=master?
    ['The committee counts the credits twice. There are enough for a master’s. You pick up your diploma from the same window that issued your first student card.',
      '委员会把学分算了两遍，够换一张硕士文凭。领证的窗口，就是当初给你办学生卡的那个。']:
    ['The department closes your file. Your student login stops working before the email explaining why gets through.',
      '学院关闭了你的档案。解释原因的邮件还没送达，学校邮箱就先登不上了。'];
  finish(s,p.choice,say(s,'',{pair:title}),say(s,'',{pair:body}));
  s.ending.pairs={title,body};
  narrate(s,p,'The department closed the file without a hearing.','材料没交齐，学院没让你进考场。');
}

export function termScene(s) {
  const last=past(s,'term');
  if (last?.result==='clash' && !s.journey.pages.some(p=>p.kind==='interrupt' && p.key===last.key))
    return decision('interrupt',['protect','cancel','delay'],last,last.key);
  if (s.thesis || s.leaveWeeks>0 || s.pendingRelocation) return;
  const early=s.month<12;
  if (s.month>=1 && early && !past(s,'course')) return decision('course',['class','pair','office']);
  if (s.month>=8 && s.month<17 && !past(s,'fund'))
    return decision('fund',['apply','help','paper']);
  if (s.month>=25 && s.month<49 && s.advisor.funding<47 && !past(s,'gap') &&
      !transferSupportActive(s) && !handoverSupportActive(s)) {
    const safe=funded(s) || s.funding?.records?.some(r=>r.kind==='fellowship');
    const backed=connection(s)>=52 || s.player.skills.teaching>=60 || s.counts.accepted>=2;
    const ids=safe?['cover','teach']:backed?['teach','bridge']:['bridge','exit'];
    return decision('gap',ids,{safe,backed});
  }
  if (s.month>=26 && s.month<45 && s.contacts?.length && !past(s,'joint') && !openTasks(s).length) {
    const contact=partner(s);
    if(contact && s.player.stats.energy>=26) return decision('joint',['paper','intro','pass'],contact);
  }
  const i=semesters.findLastIndex(month=>s.month>=month);
  if (i<0 || (last && last.value>=i) || (s.milestones.defenseMonth!=null && s.milestones.defenseMonth<=s.month+2)) return;
  // Fast readers keep the current routine through alternate blocks unless it
  // is hurting them. Personal promises and the first invitation still come up.
  if (quickRead(s) && last && i%2 && s.player.stats.health>48 && !weekends.includes(last.choice)) return;
  return decision('term',[extras[i],'sprint',weekends[i]],{i},'term'+i);
}

function partner(s) {
  return activeContacts(s).filter(c=>c.regard>=38 && !c.task)
    .sort((a,b)=>b.regard-a.regard)[0];
}

function contact(s,p,kind,regard,where='seminar') {
  const local=p.kind==='course';
  const host=local && s.advisors.find(a=>a.schoolId===s.program.id && a.id!==s.advisor.id);
  const c=meetContact(s,{kind,regard,where,name:kind==='prof' && host ? host.name : null});
  if (local && c) Object.assign(c,{schoolId:s.program.id,org:s.program.name,labId:host?.id});
  if (c) { c.talks++; p.ref=c.id; }
  return c?contactLabel(c):'';
}

function courses(s,p) {
  const first=s.player.profile.firstGen==='yes';
  if (p.choice==='office') {
    const name=contact(s,p,'prof',76);
    effects(s,{coursework:7,readiness:6,energy:-5,skill:{communication:4},hope:first?7:2});
    narrate(s,p,first?`“You can just come in,” says ${name}. You’ve been waiting outside for twenty minutes.`:
      `${name} writes “How would you check?” next to Prelim on the map. “That’s usually my second question.”`,
      first?`“下次直接进来就好。”${name} 开了门。你在走廊里排了二十分钟，前面没人。`:
      `${name} 在地图的“预考”旁写了句“怎么验证？”说是自己每年必问的第二个问题。`);
  } else if (p.choice==='pair') {
    const name=contact(s,p,'student',84);
    effects(s,{coursework:7,progress:9,loneliness:-14,peerBond:5,skill:{coding:3}});
    narrate(s,p,`${name} sends the starter code, then a link to a folder called “Prelim questions, by professor.”`,
      `${name} 发来课设代码，顺手分享了个文件夹，叫「历年预考真题（按老师分）」。`);
  } else {
    effects(s,{coursework:15,readiness:7,energy:-6,skill:{math:4},progress:-4});
    narrate(s,p,'“Full credit.” You read the feedback twice. Then you find the four emails about your unfinished experiment.',
      '助教批了句「满分」。你点进去看了两遍。切回邮箱，四封邮件都在问实验做完没。');
  }
}

function funding(s,p) {
  p.ref=s.advisor.id;
  if (p.choice==='paper') {
    effects(s,{progress:9,draft:12,writingQuality:6,energy:-7});
    narrate(s,p,'You finish a figure that has been called “temporary” since October.','你终于画完了那张从十月起就叫“临时版”的图。');
    return;
  }
  p.result='pending';
  effects(s,{energy:-14,stress:5,progress:-8,skill:{writing:3}});
  if (p.choice==='help') {
    effects(s,{trust:9,satisfaction:8});
    narrate(s,p,'Your advisor pastes your paragraph into the grant. For once, Track Changes has your name on it.',
      '导师把你写的那段粘进了经费申请。这回修订记录里终于有了你的名字。');
  } else {
    narrate(s,p,'You submit the fellowship application. The panel meets in four months.',
      '独立奖学金申请交了。评审团四个月后开会。');
  }
}

export function panelDue(s) {
  const p=past(s,'fund');
  return p?.result==='pending' && s.month>=p.month+4;
}

export function resolvePanel(s) {
  const p=past(s,'fund');
  const same=p.ref===s.advisor.id;
  const grant=p.choice==='help';
  const odds=grant?grantOdds(s,{help:'heroic'}):
    clamp(.25+(s.player.skills.writing-45)*.006+s.counts.accepted*.07+
      (took(s,'course','office')?.11:0)+(s.flags.sopRevised?.04:0),.15,.74);
  const yes=roll(s,odds);
  p.result=yes?'won':'lost';
  if(grant) {
    if (same) {
      resolveHelp(s,{help:'heroic',awarded:yes,name:'Project Lighthouse',amount:240000});
      if(yes) s.advisor.funding=clamp(s.advisor.funding+27);
    } else if(yes) addFunding(s,'named',{name:'Project Lighthouse',amount:240000,source:'advisor'});
  } else if (yes) {
    addFunding(s,'fellowship',{name:'Open Door Fellowship',source:'independent',amount:36000});
    s.ta=false;
    s.flags.fundingGap=false;
    effects(s,{hope:12,money:1250,academicCapital:6});
  } else {
    recordRejection(s,'Open Door Fellowship');
    effects(s,{hope:s.player.profile.fear==='fraud'?-10:-5,stress:4});
  }
  const receipt={};
  if(grant) narrate(s,receipt,yes?'Funded. You’re named on the award. The budget still calls you “other personnel.”':
    'The grant missed the line. Your advisor kept your paragraph for the next round.',
    yes?'经费批了。你有正式署名，预算表里依然属于“其他人员”。':'经费没批。导师把你写的那段留给了下一轮。');
  else narrate(s,receipt,yes?'The fellowship is yours. The first $1,250 is for settling in. You have already moved in.':
    '“Highly competitive.” The fellowship panel sends a list of winners. You know one of them.',
    yes?'独立奖学金到手，先领 1,250 美元安家费。你已经安完家一年了。':
    '“竞争非常激烈。”奖学金评审团附上了获奖名单。有个名字你很熟。');
  s.journey.pages.at(-1).aside=receipt.note;
}

function support(s,p) {
  if (p.choice==='cover') {
    s.ta=false;
    s.flags.fundingGap=false;
    effects(s,{hope:6,stress:-9});
    narrate(s,p,'The grant expires. Your pay arrives on Friday, from the fellowship account.',
      '经费到期了。周五工资照发，付款人变成了奖学金办公室。');
  } else if (p.choice==='teach') {
    s.ta=true;
    s.flags.extraTA=true;
    effects(s,{energy:-10,stress:8,progress:-8,skill:{teaching:6}});
    narrate(s,p,'The department finds you a class. A hundred and twelve people now know your email.',
      '学院给你安排了助教岗。现在多了 112 个人知道你的邮箱。');
  } else if (p.choice==='bridge' && roll(s,.24+connection(s)/220+s.player.skills.teaching/370)) {
    effects(s,{energy:-7,hope:7,trust:4});
    s.advisor.funding=Math.max(s.advisor.funding,61);
    narrate(s,p,'The chair signs the bridge funding. “Please don’t tell the others that form exists.”',
      '系主任签了过渡经费。“那张表的事，先别告诉其他人。”');
  } else {
    const title=['The last funded Friday','最后一个发薪日'];
    const body=['There’s a desk for you next fall. There’s no salary attached to it. You leave your key at reception and keep the mug.',
      '下学期你还能注册。工资那一栏是空的。你把钥匙留在前台，带走了杯子。'];
    finish(s,'funding_exit',say(s,'',{pair:title}),say(s,'',{pair:body}));
    s.ending.pairs={title,body};
    narrate(s,p,'Your appointment ends in May.','你的聘期到五月为止。');
  }
}

function collaborate(s,p) {
  const c=partner(s);
  p.ref=c.id;
  const name=contactLabel(c);
  const zh=agency(s) && c.kind==='prof'?lastName(c.name)+' 老师':name;
  if(p.choice==='paper') {
    // They offered the project. Build the relationship before using the same
    // cost, manuscript status and deferred citations as an accepted invitation.
    c.regard=Math.max(76,c.regard);
    netCollab(s,c.id,'huge');
    doCollab(s,c.id);
    effects(s,{academicCapital:6});
    s.flags.collabOffer=true;
    s.collabFrom=name;
    narrate(s,p,`A paper with ${name}. Your name is in the middle. Your own draft stands still for a month.`,
      `和 ${zh} 的合作论文有了着落，你排在中间。自己的稿子停了一个月。`);
  } else if(p.choice==='intro') {
    c.talks++;
    c.lastContact=s.month;
    c.regard=clamp(c.regard+10);
    const person=contact(s,p,'researcher',75,'intro');
    // contact() keeps the introduced person in ref for the letter system.
    if(person && agency(s)) p.result=c.id;
    effects(s,{energy:-4,career:8,skill:{networking:4}});
    narrate(s,p,`${name} introduces you to ${person||'a recruiter'}. The next email contains a calendar link.`,
      `${zh} 给你牵了线。${person||'招聘方'} 的下一封邮件里附了预约通话的链接。`);
  } else {
    effects(s,{progress:6,draft:6,stress:-4});
    narrate(s,p,'Your own figures finally have axis labels.','自己的图终于有了坐标轴标签。');
  }
}

function weekend(s,p,plan,late=false) {
  const i=weekends.indexOf(plan);
  const peer=s.player.profile.fear==='waste' || s.pressure>58;
  p.result=late?'late':'kept';
  s.player.personality.boundarySetter++;
  effects(s,{health:late?5:12,stress:late?-3:-12,hope:peer?-3:6,energy:late?5:14,
    loneliness:-8,pressure:peer?14:6});
  const memory=[
    ['You see the whole movie. The lab chat adds 83 messages during the credits.','你看完了整部电影。片尾字幕播完，组里多了 83 条消息。'],
    ['At the summit, one bar of signal. Enough to learn your cohort just submitted.','山顶一格信号。够你知道同届刚投了一篇。'],
    ['You take a train to the sea. Nobody there asks how your experiments are going.','坐火车去了海边。那里没人问实验进展。'],
    ['Dinner lasts two hours. Someone asks what you like doing. You need a minute.','一顿饭吃了两小时。有人问你有什么爱好。你想了一会儿。'],
    ['Nine hours of sleep. The first dream in months without a progress bar.','睡了九小时。这几个月第一个没有进度条的梦。'],
    ['You go back to the coast. Somebody else has to book the meeting room.','你又去了海边。终于轮到别人订会议室。'],
  ][i];
  narrate(s,p,(late?'A week later. ':'')+memory[0],(late?'一周后。':'')+memory[1]);
}

function term(s,p) {
  p.value=Number(p.key.slice(4));
  const i=p.value;
  const a=s.advisor;
  const weekendPlan=weekends.includes(p.choice);
  const room=currentHousehold(s);
  if (weekendPlan) {
    const cost=[16,85,155,47,0,180][i];
    effects(s,{money:-cost});
    const odds=clamp(.17+a.management*.003+a.toxicity*.003+(s.pressure>65?.12:0)-a.caring*.001,.12,.87);
    if (!onSabbatical(s) && roll(s,odds)) {
      p.result='clash';
      narrate(s,p,i===4?'You turn off the alarm. The phone lights up.':'The reservation is non-refundable. Your phone vibrates.',
        i===4?'你刚关掉闹钟，导师的消息就把你叫醒了。':'预订不可退款。手机震了一下。');
    } else weekend(s,p,p.choice);
    return;
  }
  if (p.choice==='sprint') {
    effects(s,{health:-9,energy:-9,stress:8,progress:9,draft:6,readiness:5});
    s.player.personality.grinder++;
    p.result=!onSabbatical(s) && roll(s,.48+a.availability/300)?(i%2?'keys':'printer'):'alone';
    if (p.result==='printer') effects(s,{trust:12,satisfaction:8});
    const pair={
      keys:['The run finally starts at 11:42 pm. You put on your coat.','夜里 11:42，实验终于跑起来了。你穿上外套。'],
      printer:['Your advisor stops by to print a boarding pass on Sunday. “Good to see you here.” The printer gets the credit for nothing.',
        '周日导师来打印登机牌，看见了你。“你也在啊，不错。”打印机没有得到表扬。'],
      alone:['At two in the morning the result finally holds. Only the server knows when you left.',
        '凌晨两点结果终于稳了。只有服务器知道你几点走的。'],
    }[p.result];
    narrate(s,p,...pair);
    return;
  }
  const who=[2,3].includes(i)?contact(s,p,i===2?'prof':'student',84):'';
  const household=room==='kids'||room==='parent';
  const costs=[
    {coursework:7,readiness:6,skill:{writing:3}},
    {progress:10,evidence:9,readiness:7},
    {academicCapital:5,skill:{communication:4},readiness:6},
    {skill:{teaching:6},career:4,labBond:5},
    {readiness:10,confidence:5,career:6},
    {draft:15,writingQuality:6,stress:-5},
  ];
  effects(s,{...costs[i],energy:-6,health:household?-2:0});
  narrate(s,p,...[
    ['The appendix goes around the table. Six sets of highlights, all ending on page four.',
      '六个人把附录摊在桌上。荧光笔的痕迹整齐地停在了第四页。'],
    ['You can reproduce the result exactly. All you have to do is drop the same minus sign as the authors.',
      '复现出来了。只要跟原作者漏掉同一个负号就行。'],
    [`${who||'The speaker'} asks to see your draft. At the airport, they send back page one covered in notes.`,
      `${who||'主讲人'} 找你要了初稿。刚到机场，就发回了批得密密麻麻的第一页。`],
    [`${who||'Your student'} sends you a thank-you note. It’s the first thing on the desk with no deadline.`,
      `${who||'你带的学生'} 发来一张感谢卡。桌上第一次有了不带截止日期的东西。`],
    ['Your lab cuts twelve slides. The talk gets ten minutes shorter and considerably better.','组里替你删了十二页幻灯片。报告短了十分钟，也好听多了。'],
    ['The bibliography finally fits into one file. Every citation in the PDF now reads “[?]”.',
      '参考文献总算合并进了一个文件。整本论文的引用全变成了「[?]」。'],
  ][i]);
}

function interrupted(s,p) {
  const plan=past(s,'term').choice;
  const strict=s.advisor.toxicity>48 || s.advisor.management>72;
  if (p.choice==='protect') {
    effects(s,{satisfaction:strict?-12:-3,trust:strict?-8:-1,conflict:strict?6:1});
    weekend(s,p,plan);
  } else if (p.choice==='cancel') {
    p.result='lost';
    s.turnBite=Math.max(.24,s.turnBite||0);
    effects(s,{satisfaction:7,trust:7,energy:-13,health:-5,stress:14,hope:-9});
    narrate(s,p,'“Ten minutes” takes Saturday. On Sunday the slides come back with comments.',
      '“十分钟”耗光了周六。周日，幻灯片带着批注回来了。');
  } else {
    effects(s,{trust:3,energy:-5,stress:4});
    s.turnBite=Math.max(.12,s.turnBite||0);
    if (strict && roll(s,.55)) {
      p.result='lost';
      effects(s,{health:-4,stress:8,hope:-6});
      narrate(s,p,'Next Saturday is now a recurring meeting. You are the only required attendee.',
        '下周六的会被设成了每周重复。必到人员只有你。');
    } else weekend(s,p,plan,true);
  }
}

export function playTerm(s,p) {
  switch(p.kind) {
    case 'petition': return appeal(s,p);
    case 'fund': return funding(s,p);
    case 'gap': return support(s,p);
    case 'course': return courses(s,p);
    case 'joint': return collaborate(s,p);
    case 'term': return term(s,p);
    case 'interrupt': return interrupted(s,p);
    default: throw new Error('Unknown term decision');
  }
}
