import { courseStart,assessments,studyAhead } from '../data/course-load.js';
import { tables, firstTable, replyToTable } from '../data/roots.js';
import { monthOf } from '../data/calendar.js';
import { sealedPaper, verdicts } from '../data/story.js';
import { effects } from '../engine/state.js';
import { esc } from './helpers.js';
import { local, paperTitle, tr } from './reader-text.js';

const line=(from,body,busy=false)=>`<p class="j-feed-line"><strong>${esc(from)}</strong> ${busy
  ? `<small><span class="j-feed-loading" aria-hidden="true"></span> ${esc(body)}</small>`
  : esc(body)}</p>`;
const card=(preview,...rows)=>({preview,html:rows.join('')});
const visible=s=>s?.journey?.active && !sealedPaper(s);
const played=(s,service)=>s.journey.phone?.actions?.filter(a=>a.service===service) || [];
const planning=(s,done)=>s.phase==='playing' && s.stage==='plan' && !s.event && !s.pushback &&
  !s.leaveWeeks && !s.trip && !s.pendingRelocation && !s.milestones?.graduated && s.milestones?.defense!=='pass' &&
  done.length<2 && !done.some(a=>a.month===s.month);

// No unread counts or forwarded subjects. The engine can already have an
// interview, a funding correction or a second decision waiting in the inbox.
function admissionsMail(s) {
  switch(s.phase) {
    case 'prep': {
      if(s.flags?.secondCycle) return card(tr('Re: Re: Letter of recommendation','回复：回复：推荐信'),
        line(tr('Last year’s thread','去年的邮件'),
          tr('“Of course. Send me the new dates.”','“没问题。今年的截止日期再发我一下。”')));
      const pages=s.journey.pages || [];
      if(!pages.some(p=>p.kind==='statement') && !(pages.some(p=>p.kind==='route') && s.prep?.sopSteps?.length)) return null;
      return card(tr('Draft · Could I ask you for a letter?','草稿 · 想请您帮忙写封推荐信'),
        line(tr('To:','收件人'),tr('You’ve polished “Dear” six times. Still no address.','“尊敬的”改了六遍。收件人还没填。')),
        line(tr('Saved on this device','草稿已存到本机'),tr('Syncing 1 folder…','正在同步 1 个文件夹……'),true));
    }
    case 'application':
      return card(tr('Application portal · Email verified','申请系统 · 邮箱验证成功'),
        line(tr('Do not reply','系统自动发送'),tr('You may now close this tab. Only eleven to go.','您可以关闭这个标签页了。还剩十一个。')));
    case 'interviews':
      return card(tr('Calendar · Check the time zone','日历提醒 · 确认一下时区'),
        line(tr('Scheduling','日程安排'),tr('The calendar shows your local time. The spreadsheet says “my time.”','日历替你换算好了时差。约面试的老师在表格里写的是“按我这边的时间”。')));
    case 'admissions':
      return card(tr('Automatic reply · Application status','自动回复 · 关于申请进度'),
        line(tr('Graduate admissions','研究生招生办'),
          tr('“Have you checked the portal?” Your browser offers to restore all twelve copies.','“查过申请系统吗？”浏览器问你要不要恢复刚关掉的十二个申请网页。')));
    default: return null;
  }
}

function bulletin(s,reported) {
  const month=monthOf(s.month);
  if(month===5 || month===12) return card(tr('Library · Extended hours','图书馆 · 延长开放时间'),
    line(tr('Finals week','期末周'),tr('The library is open all night. The café closes at 4 p.m. as usual.','本周图书馆通宵开放。一楼咖啡厅照旧，下午四点打烊。')));
  if(reported && s.month>=12 && s.month%3===1) return card(tr('IT · About that free cello','信息中心 · 免费大提琴也是骗局'),
    line(tr('Campus security bulletin','全校通告'),tr('It’s the piano people again. Thanks to everyone who recognized the living room.','跟上回骗钢琴运费的是同一拨人。谢谢大家认出了照片里那间客厅。')));
  if(s.month%3===2) return card(tr('Wellness · Sleep workshop','健康中心 · 睡眠讲座'),
    line(tr('Registration opens at 5 a.m.','早上五点开放报名'),tr('Set an alarm. The last session on burnout sold out in nine seconds.',
      '记得定闹钟。上回讲如何缓解焦虑，名额九秒就抢完了。')));
  if(s.month%6===3) return card(tr('Library · Overdue notice','图书馆 · 逾期提醒'),
    line(tr('Automatic renewal denied','续借失败'),tr('Somebody else wants How to Finish Your Thesis in Ten Weeks.','另有读者预约了《十周写完毕业论文》。')));
  return card(tr('Re: Re: Please remove me from this list','回复：回复：请把我移出邮件组'),
    line(tr('All graduate students','全体研究生'),tr('“Please stop hitting Reply All.” Sent to all graduate students.','“麻烦大家不要再点全部回复了。”收件人是全体研究生。')));
}

// An ignored invitation can stay available for months. Change the story
// without changing the action ID, eligibility or number of rewards.
const pianoMail=[
  ['Fwd: Free baby grand piano','转发：免费赠送三角钢琴',
    'Retiring professor. Free piano. Just pay shipping. New professor this week, same cat on the bench.',
    '“教授退休，钢琴白送，只收运费。”跟上周比，教授换了，琴凳上的猫没换。'],
  ['Re: Final chance for the free piano','回复：钢琴最后一天送',
    '“Last chance!” You search your inbox. This is the ninth last chance.',
    '“最后一天！”你搜了下收件箱，今天是第九个最后一天。'],
  ['Fwd: Piano needs a good home','转发：钢琴急寻有缘人',
    'You could fit a grand piano in your apartment. You’d have to sleep inside it.',
    '目测这架钢琴在你家放得下。你睡琴里就行。'],
  ['Re: A piano in your area','回复：您附近有一架钢琴',
    'Now it’s “local.” Shipping is still more than your rent.',
    '这回改成了“同城赠送”。运费依然比房租高。'],
];
const payrollMail=[
  ['“Which of these 47 attachments do I fill out to actually get paid?”',
    '“入学邮件那 47 个附件里，到底要填哪个才能领到工资？”'],
  ['“I got 47 attachments and one pay stub. Is a zero normal?”',
    '“收到了 47 个附件和一张工资条。实发为零是正常的吗？”'],
  ['“The payroll office sent me all 47 forms again. Any idea which one we need?”',
    '“财务又把 47 张表全发了一遍。能不能剧透一下，哪张跟发钱有关？”'],
];

export function outlook(s) {
  if(!visible(s)) return null;
  if(s.phase!=='playing') return admissionsMail(s);
  if(!s.program) return null;
  const log=played(s,'outlook');
  const done=log.filter(a=>!['keepsake','pastExam'].includes(a.id));
  const copy=log.find(a=>a.id==='pastExam');
  if(copy?.month===s.month)
    return card(tr('Practice midterm · Saved','期中样卷 · 已存'),line(tr('Classmate','同学'),tr('“The marks in red are mine. The ones in tears too.”','“红笔是我批的，水印是我哭的。”')));
  if(!copy && s.journey.objectives && courseStart(s) && s.month>=12 && s.month<=18 &&
     !assessments(s).some(p=>p.key==='secondFall') && !s.milestones.prelim && !studyAhead(s) &&
     planning(s,log.filter(a=>a.month===s.month))) {
    const mail=card(tr('Practice midterm · Marked up','期中样卷 · 带批注'),line(tr('Classmate','同学'),
      tr('“I got my exam back. Want the scan? Don’t study the coffee stains. They’re new.”',
        '“卷子发回来了。要扫描件吗？褐色那圈别背，刚洒的咖啡。”')));
    mail.action={id:'pastExam',label:tr('Mark up the practice midterm together','和同学一起在样卷上做批注'),
      hint:tr('Energy −3 · Get ahead on midterm prep','精力 −3 · 提前准备期中考')};
    return mail;
  }
  const first=firstTable(s),reply=replyToTable(s);
  if(first && reply?.month===s.month)
    return card(local(tables[first.key].title),line(tr('Sent','已发送'),local(tables[first.key].answer)));
  if(first && !reply && s.month>first.month && s.month<27 && (s.month-first.month<5 || s.month>=23) &&
      !s.journey.pages.some(p=>p.kind==='holiday') && !log.some(a=>a.month===s.month)) {
    const b=tables[first.key];
    const mail=card(local(b.title),line(local(b.object),local(b.invite)));
    if(planning(s,done.filter(a=>a.month===s.month))) mail.action={id:'keepsake',label:local(b.answer),
      hint:first.choice==='send'?tr('Hope ↑ · Stress −4','希望 ↑ · 压力 −4'):
        tr('Hope ↑ · Unlock a video visit next break','希望 ↑ · 下次聚会可选视频参加')};
    return mail;
  }
  const piano=done.find(a=>a.id==='piano');
  const forms=done.find(a=>a.id==='forms');
  if(piano?.month===s.month) return card(tr('IT · Ticket closed','信息中心 · 工单已关闭'),
    line(tr('Thanks for reporting this','谢谢反馈'),tr('“Yes, we know about the piano. No, the music department doesn’t want it.”','“是的，我们知道那架钢琴。音乐系刚回了，他们也不要。”')));
  if(forms?.month===s.month) return card(tr('Re: First paycheck','回复：第一笔工资'),
    line(tr('Incoming student','新生'),tr('“Found it!! Mind if I send this to the group chat?”','“找到了！！我能转到新生群里吗？”')));
  if(s.month<12 && !piano) {
    const [title,zhTitle,text,zhText]=pianoMail[s.month%pianoMail.length];
    const mail=card(tr(title,zhTitle),line(tr('External sender · piano.jpg','校外来信 · 钢琴.jpg'),tr(text,zhText)));
    if(planning(s,done)) mail.action={id:'piano',label:tr('Report the scam','举报这封钓鱼邮件'),
      hint:tr('Stress −3 · Keep the rent money','压力 −3 · 不给骗子交运费')};
    return mail;
  }
  if(s.month>=12 && !forms) {
    const mail=card(tr('New grad list · First paycheck','新生邮件组 · 第一笔工资'),
      line(s.program.name,local(payrollMail[s.month%payrollMail.length])));
    if(planning(s,done)) mail.action={id:'forms',label:tr('Send the new student the right payroll form','圈出领工资要填的表，回信给新生'),
      hint:tr('Networking +2 · Hope ↑','人脉 +2 · 希望 ↑')};
    return mail;
  }
  return bulletin(s,!!piano);
}

// Count only work accepted during this degree. A prior publication, a draft,
// an application or a private conversation never becomes a suggested post.
function publication(s) {
  for(const p of s.projects || []) {
    if(p.prior || p.kind==='prior' || p.kind==='thesis' || p.status!=='Accepted') continue;
    const file=p.submissionHistory?.at(-1);
    if(file?.month>=0 && file.month<=s.month && file.venue &&
      verdicts.has(file.outcome) && !file.outcome.endsWith('Reject')) return {title:p.title,venue:file.venue};
  }
}

export function linkedin(s) {
  if(!visible(s) || s.phase!=='playing' || !s.program) return null;
  const paper=publication(s);
  const passed=s.milestones?.prelim==='pass' || s.milestones?.proposal==='pass';
  if(!paper && !passed) return null;
  const done=played(s,'linkedin');
  const post=done.find(a=>a.id==='post');
  const reply=done.find(a=>a.id==='reply');
  if(post?.month===s.month) return card(tr('1 new comment on your post','有人评论了你的论文链接'),
    line(tr('PhD student · 2nd','博士生 · 二度人脉'),tr('“Is there a PDF that doesn’t need a university login?”','“求个校外能打开的版本，感谢！”')));
  if(reply?.month===s.month) return card(tr('Alumni group · Seen','校友群 · 已读'),
    line(tr('Alumni volunteer','校友会志愿者'),tr('“That makes sense! Can I use that sentence under your name?”','“这下看懂了！我把这句放你名字底下行吗？”')));
  if(paper && !post) {
    const feed=card(tr('Suggested post · “Humbled and thrilled…”','动态草稿 · “很荣幸和大家分享……”'),
      line(tr('Accepted at ','录用 · ')+paper.venue,paperTitle(paper.title)));
    if(planning(s,done)) feed.action={id:'post',label:tr('Post the paper link','发动态，只贴论文链接'),
      hint:tr('Visibility ↑ · Job prep +2 · Pressure +3','曝光 ↑ · 求职准备 +2 · 压力 +3')};
    return feed;
  }
  if(passed && !reply) {
    const feed=card(tr('Alumni group · Can we feature you?','校友群 · 想给你写个介绍'),
      line(tr('Alumni volunteer','校友会志愿者'),tr('“I’m putting together a list of people our students can reach out to. What do you work on, in one sentence?”',
        '“在整理一份校友通讯录，方便学弟学妹找人请教。能用一句话说说你在做什么吗？”')));
    if(planning(s,done)) feed.action={id:'reply',label:tr('Describe my research in one plain sentence','给校友会回一句家里人都听得懂的介绍'),
      hint:tr('Job prep +3 · Communication +2 · Networking +1','求职准备 +3 · 沟通 +2 · 人脉 +1')};
    return feed;
  }
  return card(tr('Someone viewed your profile','有人查看了你的主页'),
    line(s.program.name,tr('A member of your university, working in Higher Education, viewed your profile in private mode.','本校一位从事高等教育工作的用户，匿名访问了你的主页。')));
}

// The phone owns the ledger and writes the returned line to history. These
// actions spend no turns, create no job offers and never roll the game RNG.
export function networkAction(s,service,id) {
  const feed=service==='outlook'?outlook(s):service==='linkedin'?linkedin(s):null;
  if(!feed?.action || feed.action.id!==id) return null;
  switch(id) {
    case 'pastExam':
      effects(s,{energy:-3,peerBond:4});
      return ['The circled “obvious” step takes a page. You save the page.','圈出来的那句“显然成立”，你们补了一整页。考试前能少熬一会儿了。'];
    case 'keepsake':
      effects(s,{hope:4,stress:-4,loneliness:-5});
      return tables[firstTable(s).key].thanks;
    case 'piano':
      effects(s,{stress:-3});
      return ['Reported. The piano disappears from your inbox.','举报成功。收件箱里清静了。'];
    case 'forms':
      effects(s,{skill:{networking:2},hope:1});
      return ['You send the form with the one box that matters circled.','你把领工资的表发过去，顺手圈出了当年自己漏填的那一格。'];
    case 'post':
      effects(s,{academicCapital:4,career:2,pressure:3});
      return ['You delete “humbled.” Then “thrilled.” You post the link and check the view count.','删掉“很荣幸”，再删掉“重磅”。光发了个链接。你还是看了眼阅读量。'];
    case 'reply':
      effects(s,{career:3,skill:{communication:2,networking:1}});
      return ['You save a copy of that one sentence for your résumé.','你把研究方向写成了一句家里人也看得懂的话。简历上也能用。'];
  }
}
