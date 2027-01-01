import { searchScene } from './search-season.js';
import { past,took,connection } from '../data/degree.js';
import { lastMonth,longRun,PUSH_MONTH,totalMonths } from '../data/horizon.js';
import { phdYear } from '../data/calendar.js';
import { pathways,careerPath,canRefer,hasReferral,regionsFor,placement,placementGoals,timelyOffers,
  contactWith,boardSearch,disputedOffer } from '../data/placements.js';
import { effects,award,firstName,lastName } from './state.js';
import { agency } from '../data/intervention.js';
import { introduction } from './network-echo.js';
import { decision,narrate } from './terms.js';
import { meetContact,askNetLetter } from './network.js';
import { canApplyIntern,applyInternships,openInternTalk,playInternMove } from './internship.js';
import { canAskTimeline,openTimeline,playTimelineMove,timelineMoves,timelineCondition,documentTimelineHandover } from './timeline.js';
import { discloseSearch,markSearchDisclosed } from './jobsearch.js';
import { cold } from './callbacks.js';
import { packetStrength } from './letters.js';
import { onSabbatical } from './advisor.js';
import { clamp,roll } from './probability.js';
import { facultyScene } from './faculty.js';
import { expirePlacement,recordLateOffer } from './epilogue.js';

export const careerKinds=['direction','portfolio','internSearch','practice','internOffer','summerTalk','package',
  'region','referral','clock','refusal','letterHome','alumni'];

const privateSearch=s=>took(s,'internSearch','private') && past(s,'internSearch').ref===s.advisor?.id;
const connected=s=>contactWith(s).filter(c=>c.kind==='prof').sort((a,b)=>b.regard-a.regard)[0];

// Once the player starts looking, a scheduled defense should speed up
// interviews, not erase the opportunity to apply.
export function applicationScene(s,final=false) {
  if(!pathways.includes(s.jobs?.track) || s.jobs.noSearch || s.jobs.outside || boardSearch(s)) return;
  if(!past(s,'region')) return decision('region',regionsFor(s),s.jobs.track);
  if(!final && !past(s,'referral') && canRefer(s) && !s.jobs.regional && !s.jobs.faculty && !onSabbatical(s))
    return decision('referral',['call','own']);
  return facultyScene(s);
}

export function careerScene(s) {
  if(s.jobs.faculty && !s.leaveWeeks) {
    const interview=facultyScene(s);
    if(interview) return interview;
  }
  const search=searchScene(s);
  if(search) return search;
  if(s.leaveWeeks>0) return;
  if(s.thesis || s.milestones.defenseMonth!=null)
    return s.journey?.searchFrom!=null ? applicationScene(s) : undefined;
  const path=careerPath(s);
  const academic=path==='academic';
  const recent=past(s,'internOffer');
  const offers=s.intern?.offers || [];
  const talk=s.intern?.talk;
  if (recent && !s.internship && talk && !talk.settled && talk.offerId===recent.choice) {
    const offer=offers.find(o=>o.id===talk.offerId);
    if(offer && s.month<offer.start) {
      const first=['plan','money'].filter(id=>!talk.used.includes(id)).slice(0,1);
      return decision('summerTalk',[...first,'go','decline'],{talk,offer,secret:privateSearch(s)},'talk'+talk.used.length);
    }
  }
  if(s.month<24) return;
  if(!past(s,'direction') && s.month<43 && !s.jobs.track)
    return decision('direction',['academic','industry','open']);
  if(s.month<43 && academic && !past(s,'portfolio') && s.month>=28)
    return decision('portfolio',['research','teach','peer'],connected(s));
  if(path==='industry' && s.month<43 && !s.internship) {
    if(!past(s,'internSearch') && canApplyIntern(s) && s.month<=40) return decision('internSearch',['tell','private','pass']);
    if(!past(s,'practice') && s.month>=25)
      return decision('practice',['problems','resume','network'],canApplyIntern(s) && !!past(s,'internSearch') && !took(s,'internSearch','pass'));
    if(!recent && offers.length && past(s,'practice')?.result==='interview' && !talk &&
        s.month>past(s,'practice').month && s.month<offers[0].start)
      return decision('internOffer',[...offers.map(o=>o.id),'decline'],{offers,secret:privateSearch(s)});
  }
  const packet=past(s,'package');
  if(past(s,'direction') && path!=='open' && s.month>=39 &&
    (!packet || (packet.ref && packet.ref!==path && packet.choice!=='delay')))
    return decision('package',academic?['polish','external','delay']:['polish','alumni','delay'],
      {academic,contact:connected(s),intro:academic?undefined:introduction(s)});
  if(!pathways.includes(s.jobs?.track)) return;
  const application=applicationScene(s);
  if(application) return application;
  const offer=timelyOffers(s)[0];
  const clock=past(s,'clock');
  if (disputedOffer(s)) {
    const condition=timelineCondition(s);
    const handoff=condition?.id==='handover' && !condition.met && !condition.blocked;
    const room=!longRun(s) || s.month<lastMonth(s);
    return decision('refusal',[...(room?['committee']:[]),...(room && handoff?['notes']:[]),'wait','leave'],{...clock,condition});
  }
  if(offer && !clock && canAskTimeline(s) && !onSabbatical(s)) return decision('clock',['show','ask','wait'],offer);
}

// A regional placement is an additional application with explicit requirements.
// No bonus roll on graduation. Its offer goes through the real defense negotiation.
export const placementDue=s=>s.jobs?.regional?.stage==='offer' ? s.month>s.jobs.regional.startBy :
  (!past(s,'searchPlan') || s.jobs.track==='teaching_faculty') && !!past(s,'region') && pathways.includes(s.jobs?.track) && s.jobs.track!=='tenure_track' && !s.jobs.regional &&
  (s.month>=past(s,'region').month+4 || !!s.thesis || s.month>=totalMonths(s)-6);
export function placementResult(s) {
  const page=s.journey.pages.at(-1),receipt={};
  if (s.jobs.regional?.stage==='offer') {
    expirePlacement(s);
    return;
  }
  // Only a vote after both interviews can create a tenure-track offer.
  if(s.jobs.track==='tenure_track') return;
  const goals=placementGoals(s);
  const missing=goals.filter(x=>!x.met);
  const academic=careerPath(s)==='academic';
  const letters=academic && packetStrength(s);
  const backing=academic?letters.score:s.player.skills.coding;
  const chance=clamp(.37-missing.length*.16+(backing-55)/300+(hasReferral(s)?.50:0),.04,.89);
  const short=academic && missing.some(x=>x.id==='letters');
  const missed=short || missing.length && !roll(s,chance);
  if (missed) {
    s.jobs.regional={stage:'rejected',region:past(s,'region').choice,missing:missing.map(g=>g.id)};
    effects(s,{hope:-5});
    if(short) narrate(s,receipt,'The search closes before all your letters arrive. The portal sends one last reminder to the only person who can’t upload them.',
      '招聘截止时，推荐信还没凑齐。系统把最后一封催信发给了你。');
    else narrate(s,receipt,'No offer in your chosen region. Your other applications are still in the system.',
      '目标地区没拿到录用。其他渠道投出的申请还在。');
  } else {
    s.jobs.regional=placement(s);
    recordLateOffer(s,s.jobs.regional);
    effects(s,{hope:11,confidence:6});
    award(s,'anoffer');
    narrate(s,receipt,hasReferral(s)?'You got the job. The hiring manager asks you to say hi to your advisor and uses a nickname you’ve never dared say out loud.':
      'An offer arrives with a start date. You still need a defense date.',
      hasReferral(s)?'录用了。招聘负责人直呼你导师的小名。':'录用了。入职日已经敲定，答辩日还没有。');
  }
  page.aside=receipt.note;
}

function prepare(s,p) {
  const id=p.choice;
  if(p.kind==='direction') {
    if(id!=='open') effects(s,{career:5,stress:2});
    const line={
      academic:['You make a folder named Independent Research. It syncs to your advisor’s shared drive.',
        '你建了个叫“独立研究”的文件夹。它自动同步到了导师的共享盘。'],
      industry:['You start a résumé. The last time it fit on one page, you were applying here.',
        '新建了一份简历。上次能写到一页里的时候，你正在申请来这里。'],
      open:['You decide to keep both options open and RSVP to two career panels at the same time.','你暂时没选求职方向。两场讲座的报名邮件倒是都留着。'],
    }[id];
    narrate(s,p,...line);
  } else if (p.kind==='portfolio') {
    const c=connected(s);
    effects(s,{career:7,energy:-8,academicCapital:4,progress:-5,
      skill:id==='teach'?{teaching:7}:id==='research'?{writing:7}:{networking:6}});
    if (id==='peer') {
      const who=c||meetContact(s,{kind:'prof',where:'seminar',regard:68});
      if(who) { who.regard=clamp(who.regard+18);who.lastContact=s.month;who.talks+=2;p.ref=who.id; }
      if(who && agency(s)) {
        const name=lastName(who.name);
        const joint=past(s,'joint');
        return narrate(s,p,...(joint?.choice==='paper' && joint.ref===who.id?
          [`Prof. ${name} leaves one “we” in your slides. “That one’s our paper. It can stay.”`,
            `${name} 老师删了十六个“我们”。“剩下这个是咱俩合写的，留着。”`]:
          [`Prof. ${name} circles all seventeen. “Try reading that slide with ‘I’.”`,
            `${name} 老师把十七个“我们”全圈了起来。“换成‘我’，再念一遍。”`]));
      }
    }
    const line={
      research:['Halfway through the research statement you find a question you could take to a new lab. You move it to the first line.',
        '你把研究计划从头读了一遍，终于有个题目换了实验室也能接着做。'],
      teach:['You write about the student who came back to explain recursion to you. You still have their diagram.',
        '你写到教递归的那堂课。讲到一半，是学生画了张图把你教会了。'],
      peer:['A professor crosses out every “we” in your job talk. “The rest of the lab isn’t applying.” You add the revised slides to your portfolio.',
        '一位教授看了你的试讲稿，把每个“我们”都划掉了。你的个人作品集成形了。'],
    }[id];
    narrate(s,p,...line);
  } else {
    const academic=careerPath(s)==='academic';
    if(id==='delay') {
      effects(s,{progress:9,draft:6,stress:-3});
      narrate(s,p,'The paper now has a Figure 6. Your job application folder still has zero files.',
        '论文多了一张图。求职文件夹还是空的。');
      return;
    }
    p.ref=careerPath(s);
    effects(s,{energy:-9,career:16,skill:academic?{communication:5}:{coding:4},draft:-5});
    if(id==='external') {
      const c=connected(s)||meetContact(s,{kind:'prof',where:'seminar',regard:62});
      if(c && !c.letter) {
        c.regard=clamp(c.regard+12);c.talks++;c.lastContact=s.month;
        p.result=askNetLetter(s,c.id);
      } else if(c) p.result=c.letter;
      if(c && agency(s)) {
        const name=lastName(c.name);
        const reader=past(s,'portfolio');
        const reply={
          yes:reader?.choice==='peer' && reader.ref===c.id?
            [`Prof. ${name} replies on the old thread. “Of course. Send me the revised slides?”`,
              `${name} 老师回在了上次改稿的邮件下面。“信我来写。改完那版也发我看看？”`]:
            [`Prof. ${name} agrees to write. A whole paragraph about your work, no mention of your advisor.`,
              `${name} 老师答应写信。整段回信都在说你的研究，一次都没提导师。`],
          lukewarm:[`“I can confirm that we met,” writes Prof. ${name}. You reread “confirm.”`,
            `${name} 老师回道：“我可以证明我们见过面。”你又读了一遍“证明”两个字。`],
          no:[`“Ask someone who knows your work better.” It takes a minute to realize Prof. ${name} did you a favor.`,
            `${name} 老师回道：“还是找更了解你研究的人吧。”过了一会儿，你才意识到对方帮了你。`],
        }[p.result];
        if(reply) return narrate(s,p,...reply);
      }
    }
    if(id==='alumni') {
      const thread=introduction(s);
      const alum=meetContact(s,{kind:'researcher',where:'intro',regard:75});
      if(thread) {
        const {via,to}=thread;
        const by=via.kind==='prof'?'Prof. '+lastName(via.name):firstName(via.name);
        const byZh=via.kind==='prof'?lastName(via.name)+' 老师':firstName(via.name);
        return narrate(s,p,...(alum?
          [`${firstName(to.name)} forwards your résumé on ${by}’s old thread. “Looping in ${firstName(alum.name)}. You two went to the same school.”`,
            `${firstName(to.name)} 在 ${byZh} 当初牵线的邮件里转了你的简历。“抄送 ${firstName(alum.name)}，你俩是校友。”`]:
          [`${firstName(to.name)} replies on ${by}’s old thread. “Sent it to a teammate. Same school as you.”`,
            `${firstName(to.name)} 在 ${byZh} 当初牵线的邮件下回了句：“简历转给同事了。你俩是校友。”`]));
      }
    }
    if(academic) narrate(s,p,...(id==='external' && p.result==='yes'?
      ['A professor outside the lab agrees to write. The reply names your work without mentioning your advisor.',
        '组外的教授答应写信。整封回信都在说你的研究，一次都没提到你的导师。']:
      id==='external' && p.result==='lukewarm'?
      ['“I can confirm that we met.” You reread the word “confirm.”','“我可以证明我们见过面。”你又读了一遍“证明”两个字。']:
      id==='external' && p.result==='no'?
      ['“I’d ask someone who knows your work better.” It takes a second to realize you’ve just dodged a very short recommendation letter.',
        '“建议找更了解你研究的人写。”至少你及时知道，这封信有多短。']:
      ['You send off the research, teaching, and service statements. You wrote the one about service on a Sunday. It seemed appropriate.',
        '材料备齐。研究、教学、服务。最后一项写在周日。']));
    else narrate(s,p,...(id==='alumni'?
      ['An alum forwards your résumé straight to a hiring manager. For once you know a human has the file.','毕业的师兄帮你把简历递给了招聘经理。终于绕开了自动筛选。']:
      ['One page and forty practice problems. “Reverse a linked list” is now a reflex.',
        '一页简历，四十道题。反转链表已经成了条件反射。']));
  }
}

function summer(s,p) {
  const id=p.choice;
  if(p.kind==='internSearch') {
    p.ref=s.advisor.id;
    if(id==='tell') {
      effects(s,{trust:4,pressure:5});
      narrate(s,p,'“Of course. As long as summer doesn’t interfere with our summer plans.”',
        '“当然可以。只要暑假不影响我们暑假的安排。”');
    } else if(id==='private') {
      narrate(s,p,'The recruiter calls your cell. On the shared lab calendar you’re at the dentist.',
        '招聘方拨的是你的私人号码。组里的日历上什么都没有。');
    } else {
      effects(s,{progress:9,stress:-3});
      narrate(s,p,'You skip the internship search and block off the summer to finish the paper.','今年夏天留给论文。');
    }
    return;
  }
  if(p.kind==='practice') {
    effects(s,{skill:id==='problems'?{coding:9}:id==='network'?{networking:9}:{communication:8},career:9,energy:-6});
    if(id==='network') meetContact(s,{kind:'researcher',where:'intro',regard:73});
    if(canApplyIntern(s) && past(s,'internSearch') && !took(s,'internSearch','pass')) {
      const offers=applyInternships(s);
      p.result=offers.length?'interview':'miss';
      if(offers.length) {
        narrate(s,p,'You take the video interview in a library study room. Halfway through your answer someone holds a reservation slip up to the glass.',
          '在没窗户的自习室里参加了视频面试。白板只有明信片那么大。');
        return;
      }
      narrate(s,p,'Forty applications. Six automated replies. You save the résumé for next year.',
        '投了四十份，收了六封自动回复。至少简历留下来了。');
    } else narrate(s,p,'You finish the résumé and save it as a PDF. The application form will now ask you to type it all in again.','简历写好了。求职文件夹从 0 字节变成了 78 KB。');
    return;
  }
  if(p.kind==='internOffer') {
    if(id==='decline') {
      s.intern.offers=[];
      effects(s,{hope:-4,stress:-4});
      narrate(s,p,'You close the offer email without bringing it up at lab meeting.','你关掉邮件。它从未出现在组会议程上。');
      return;
    }
    const secret=privateSearch(s);
    if(secret) effects(s,{trust:-18,satisfaction:-14,conflict:12,stress:9});
    const talk=openInternTalk(s,id,secret?17:0);
    p.result=talk.stance;
    if (talk.settled) narrate(s,p,'“Send me the dates. We’ll move the deadline.” Your summer goes on the calendar.',
      '“把日期发我，我们调一下截止时间。”实习被写上了日历。');
    else if(secret) narrate(s,p,'“You already have an offer? How long have you been interviewing without telling me?”',
      '“你都拿到 offer 了？背着我面了多久？”');
    else if(past(s,'internSearch')?.ref!==s.advisor.id)
      narrate(s,p,'“When would you leave? Who’s going to finish the paper?”','“什么时候走？那论文谁来收尾？”');
    else narrate(s,p,'“You said you were applying. You didn’t say you were going.”',
      '“你说你要申请。没说你要去啊。”');
    return;
  }
  const talk=s.intern.talk;
  const outcome=playInternMove(s,id);
  if(id==='go') narrate(s,p,...(['hijacked','forbidden'].includes(outcome.outcome)?
    ['You sign. “Fine.” The next request for a letter will be a harder email to write.',
      '你签了。“行。”以后再开口要推荐信，会难得多。']:
    ['You sign. The summer is yours, except for the standing Friday meeting.',
      '你签了。暑假归你，周五例会除外。']));
  else if(id==='decline') narrate(s,p,'The company thanks you for your time. Your advisor finds a use for it immediately.',
    '公司感谢你付出的时间。导师马上替你找到了这些时间的新用途。');
  else if(talk.settled) narrate(s,p,'“All right. Go.” The summer contract finally has a signature.',
    '“好吧，去吧。”暑期合同上终于有了签名。');
  else narrate(s,p,...(outcome.won?['They put the pen down. “Maybe. Who takes the project?”',
    '导师放下了笔。“也行。那项目给谁？”']:['“I’m thinking about your future.” The cursor is on the grant deadline.',
    '“我也是为你的前途着想。”鼠标停在经费截止日期上。']));
}

function clock(s,p) {
  if(p.kind==='clock') {
    const offer=timelyOffers(s)[0];
    p.ref=offer.employerId;
    if(p.choice==='wait') {
      p.result='wait';
      if(offer===s.jobs.regional || s.jobs.searches?.includes(offer)) offer.startBy=lastMonth(s);
      effects(s,{stress:4,pressure:5});
      narrate(s,p,'The employer holds the start date. You leave your advisor off the thread.',
        '对方同意等一等。邮件里没抄送导师。');
      return;
    }
    const g=openTimeline(s);
    if(p.choice==='show') {
      if(!g.settled && timelineMoves(s).some(m=>m.id==='offer' && !m.done)) playTimelineMove(s,'offer');
      else markSearchDisclosed(s); // Already agreed on a date before we had to press.
    }
    if(s.grad.settled) {
      p.result='date';
      narrate(s,p,'They open the calendar. A defense target, in writing. You still have to finish the dissertation.',
        '导师打开日历。第一次有了书面的答辩目标。论文还是得写完。');
    } else {
      p.result='refused';
      narrate(s,p,'“You’re not ready.” They close the calendar.','“你还没准备好。”导师把日历关了。');
    }
    return;
  }
  if(p.choice==='notes') {
    const c=timelineCondition(s);
    documentTimelineHandover(s,c.projectId,c.recipientId);
    p.ref=c.recipientId;
    narrate(s,p,`${c.recipientName} runs the code on a second laptop. It works. Your advisor sends a date.`,
      `${c.recipientName} 按你写的步骤换了台电脑。居然跑通了。导师发来一个日期。`);
  } else if(p.choice==='committee') {
    s.flags.committeeBacking=!!connected(s)||connection(s)>50||s.counts.accepted>=3;
    const backed=s.flags.committeeBacking;
    effects(s,{trust:-7,stress:9,conflict:8});
    if(backed) {
      s.grad.condition=null;
      s.grad.burned=false;
      s.grad.settled=true;
      // Respect the expedited booking after the advisor's final push.
      // A replay of an older run keeps the committee's original date.
      s.grad.targetMonth=longRun(s) && s.month>=PUSH_MONTH ? s.month+1 :
        Math.min(lastMonth(s)-1,Math.max(s.month+3,57));
      s.grad.targetYear=longRun(s)?phdYear(s.grad.targetMonth):s.month<58?5:6;
      s.milestones.plannedDefense=s.grad.targetMonth;
      s.milestones.targetGradYear=s.grad.targetYear;
    }
    narrate(s,p,...(backed?['The committee puts a target date in the minutes. Your advisor signs last.',
      '委员会把目标日期写进了纪要。导师最后一个签字。']:
      ['“Resolve it with your advisor first.” You have arrived back at the beginning.',
        '“还是先和导师商量吧。”你回到了起点。']));
  } else if(p.choice==='leave') {
    const offer=disputedOffer(s);
    if(!offer) throw new Error('This position is no longer open.');
    offer.stage='withdrawn';
    effects(s,{hope:-12,stress:-3,satisfaction:8});
    narrate(s,p,'You let the offer go. The reply from HR is kinder than the one from your lab.',
      '你谢绝了这份工作。人事回了封信，比导师那封客气得多。');
  } else {
    if(timelineMoves(s).some(o=>o.id==='accept')) playTimelineMove(s,'accept');
    const offer=[s.jobs.regional,...(s.jobs.searches||[])].find(a=>a?.employerId===past(s,'clock').ref);
    if(offer) offer.startBy=lastMonth(s);
    effects(s,{satisfaction:6,hope:-5});
    narrate(s,p,'HR agrees to a later start. The word “final” appears twice in their reply.',
      '人事同意延后入职。回信里“最后一次”出现了两次。');
  }
}

export function graduateScene(s,beat) {
  if (!beat || !s.jobs.taken) return;
  const when=beat.when;
  const elapsed=s.epilogue?.done.at(-1)?.year||0;
  const placed=!s.jobs.outside && s.jobs.chosen!=='unplaced';
  if (!past(s,'letterHome') && when>=1)
    return decision('letterHome',['thank','honest','keep'],{when:Math.max(1,elapsed)});
  if (!past(s,'alumni') && placed && when>=3 && past(s,'letterHome')) {
    const referred=!!s.jobs.taken.referred;
    const review=s.advisor.stage==='pre_tenure' && s.advisorTenure?.status!=='resolved';
    return decision('alumni',referred?['help','student','no']:['yes','student','no'],
      {when:Math.max(3,elapsed),referred,review},referred?'favor':review?'tenure':'placement');
  }
}

// The letter and its reply need to remember the same person and conversation.
export function letterMemory(s) {
  const key=past(s,'key'), fever=past(s,'sickDay');
  if(key?.choice==='open' && key.ref===s.advisor.id) return 'key';
  if(fever?.ref===s.advisor.id) return fever.choice==='rest' && !cold(s)?'covered':'fever';
  return cold(s)?'desk':'draft';
}

function later(s,p) {
  const id=p.choice;
  if(p.kind==='letterHome') {
    effects(s,{hope:id==='keep'?3:7,trust:id==='thank'?6:0});
    const pair={
      thank:letterMemory(s)==='key'?
        ['“Thank you. I miss you too.” You nearly delete the second sentence. Then you send both.',
          '“谢谢老师。其实我也挺想您的。”第二句删了，又打了一遍。发出去了。']:
        ['“Thank you. I miss you.” You nearly delete the second sentence. Then you send both.',
          '“谢谢老师。其实我挺想您的。”第二句删了，又打了一遍。发出去了。'],
      honest:['“For a while I could tell it was you just by the way my phone buzzed.” A few hours later, “I’m sorry.”',
        '“有几年，手机一震我就知道是您。”隔了几个小时，对面回了句“对不起”。'],
      keep:['You star it. Right underneath is a starred message from four years ago. “Where’s Figure 3?”',
        '你给这封信加了星。底下挨着另一封星标邮件，标题是“图三呢？”'],
    }[id];
    narrate(s,p,...pair);
    return;
  }
  if(id==='student') {
    effects(s,{hope:8,academicCapital:3});
    s.epilogue.citations+=2;
    narrate(s,p,'An applicant gets you on the phone. “Sorry. Is it OK to ask what time people usually go home?”',
      '有个申请者真打来了。“那个……方便问一下，你们组一般几点走吗？”');
  } else if(id==='no') {
    effects(s,{trust:-12,hope:4,dependency:-20});
    narrate(s,p,'You send “I can’t this time.” No one asks why. You still have the explanation on your clipboard.',
      '你回了句“这次不太方便”。没人追问。剪贴板里还存着刚才写好的理由。');
  } else if(id==='help') {
    effects(s,{trust:10,hope:-4,dependency:18});
    s.epilogue.citations+=7;
    narrate(s,p,'You take over the grant section. At your new job, a recurring meeting with your old lab appears on Fridays.',
      '你接下了那段基金申请。新单位的日历上，旧组的周五例会又回来了。');
  } else {
    effects(s,{trust:6,academicCapital:3});
    narrate(s,p,...(p.key==='tenure'?
      ['Your letter goes into the tenure file. This time you’re the person deciding what gets left out.',
        '你的信进了导师的长聘材料。这一次，决定哪些话不写进去的人是你。']:
      ['Your new title goes up on the lab website. They use the photo from your first week.',
        '实验室主页更新了你的职务。照片用的是入学第一周那张。']));
  }
}

export function playCareer(s,p) {
  switch(p.kind) {
    case 'direction':
    case 'portfolio':
    case 'package': return prepare(s,p);
    case 'internSearch':
    case 'practice':
    case 'internOffer':
    case 'summerTalk': return summer(s,p);
    case 'region':
      p.ref=s.jobs.track;
      if(s.journey.searchFrom!=null || s.jobs.track==='tenure_track') {
        narrate(s,p,'You save your location filter. The job board will keep showing you openings in that region.',
          '招聘网站记住了筛选条件。新开的每个标签页，地图都停在同一片地方。');
        return;
      }
      narrate(s,p,'You send your first application. It moves to “In progress” before the confirmation email arrives. A promising start for the software.',
        '你投出了第一份申请。系统秒回“处理中”。');
      return;
    case 'referral':
      p.ref=s.advisor.id;
      if(p.choice==='call') {
        if(!s.jobs.secret?.disclosed && !s.jobs.secret?.discovered) discloseSearch(s);
        effects(s,{dependency:19,career:8,stress:3});
        if(s.jobs.track==='tenure_track') narrate(s,p,'Your advisor sets the phone on the desk, face up. “Take your time.”',
          '导师把手机正面朝上，搁在桌上。“你慢慢选。”');
        else narrate(s,p,'Three minutes on the phone. “They’ll read it tonight.” You spent three weeks on the file.',
          '三分钟电话。“他们今晚就看。”那份材料你写了三周。');
      } else {
        effects(s,{dependency:-7,hope:3,skill:{networking:3}});
        narrate(s,p,'“Of course.” The phone goes back into a pocket.','“当然。”手机收回了口袋。');
      }
      return;
    case 'clock':
    case 'refusal': return clock(s,p);
    case 'letterHome':
    case 'alumni': return later(s,p);
    default: throw new Error('Unknown career decision');
  }
}
