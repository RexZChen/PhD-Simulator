import { labNote } from './buddy-post.js';
import { castText,givenName } from '../i18n/people.js';
// LabChat is a view of this particular lab. The phone owns the action log, and
// opening a channel never generates a turn, a message or a random number.
import { sealedPaper } from '../data/story.js';
import { absWeek, activeLabmates, activePeers, effects, firstName, requestText } from '../engine/state.js';
import { t } from '../i18n/index.js';
import { esc } from './helpers.js';
import { prof, tr } from './reader-text.js';

const line=(channel,who,text,detail='',voice=who==='LabChat'?'system':'friend')=>
  `<p class="j-feed-line" data-voice="${voice}"><strong>${esc(who)}</strong> <small><span class="j-feed-channel">${esc(channel)}</span>${detail?' · '+esc(detail):''}</small> ${esc(text)}</p>`;
const thread=(preview,...lines)=>({preview,html:lines.join('')});
const recent=(s,month,limit=1)=>Number.isInteger(month) && month<=s.month && s.month-month<=limit;
const ledger=s=>(s.journey?.phone?.actions||[]).filter(a=>a.service==='slack');
const members=s=>activeLabmates(s).filter(p=>p.role!=='phantom' && (!p.schoolId || p.schoolId===s.program?.id));

// Changing schools also marks people remote. Use the actual, resolved
// farewell and its saved cast. Never infer an exit from a person's fate.
function farewell(s,room) {
  const left=s.fired;
  if(left && !left.pending && recent(s,left.month) && s.flags.labmateFired &&
    s.labmates.some(p=>p.id===left.id && p.status==='left') &&
    (left.group ? activeLabmates(s).some(p=>left.group.includes(p.id)) : !s.formerAdvisors?.length)) {
    const name=givenName(left);
    return thread(tr(`#general · ${name} left the channel`,`#general · ${name} 已退出频道`),
      line('#general','LabChat',tr(`${name}’s account has been deactivated.`,`${name} 的账号已停用。`)),
      room.length ? line('#general2',givenName(room[0]),
        tr('I saved the setup guide. The whole lab still runs on it.','我把环境配置教程存下来了。全组还在用那一份。')) : '');
  }
  if(!s.flags.friendLeft) return;
  const entry=s.history.findLast(h=>h.i18n?.ev==='peer_leave');
  if(!entry || !recent(s,entry.month)) return;
  const peer=s.peers.find(p=>p.name===entry.i18n.b?.peer && p.status==='remote' &&
    (!p.schoolId || p.schoolId===s.program.id));
  if(!peer) return;
  const name=givenName(peer), classmate=activePeers(s)[0];
  return thread(tr(`#general2 · ${name} left the channel`,`#general2 · ${name} 已退出频道`),
    line('#general2','LabChat',tr(`${name} left. Their files are still here.`,`${name} 已离开。上传的文件仍然保留。`)),
    classmate ? line('#general2',givenName(classmate),
      tr('Keep the rent sheet pinned. I’ll do the updates.','房租表别取消置顶。以后我来更新。')) : '');
}

function invitation(s,room) {
  if(!room.length || !s.journey?.active || s.phase!=='playing' || s.stage!=='plan' ||
     s.event || s.pushback || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
     s.milestones.graduated || s.milestones.defense==='pass' || sealedPaper(s)) return;
  const used=ledger(s);
  if(used.length>=2 || used.some(a=>a.month===s.month)) return;
  const has=id=>used.some(a=>a.id===id);
  const kind=room.find(p=>['wholesome','helpful'].includes(p.trait));
  const friend=kind || room.reduce((a,b)=>a.bond>=b.bond?a:b);
  const name=givenName(friend);
  const tired=s.player.hidden.stress>=55 || s.player.hidden.loneliness>=50 || s.player.stats.health<45;
  // The spare chair is available occasionally even if the player is doing
  // well. No one has to burn out to see this part of the story.
  const close=kind || friend.bond>=45 || used.some(a=>a.id==='rejections' && a.month>(s.formerAdvisors?.at(-1)?.departedMonth??-1));
  if(close && !has('quiet') && s.month>=12 && (s.month%12===2 || (tired && s.month%3===0))) {
    return {friend,action:{id:'quiet',label:tr('Join '+name+'’s call on mute','进语音房，陪 '+name+' 安静待会儿'),
      hint:tr('Loneliness −7 · Stress −3 · Closer ties','孤独 −7 · 压力 −3 · 交情 ↑')},
      ...thread(tr('#general2 · One person in the huddle','#general2 · 语音房里有 1 人'),
        line('#general2',name,tr('I’m leaving the call open while I write. Cameras off.','我赶稿，语音房就开着吧。进来关麦就行，摄像头也不用开。'),'00:41'),
        line('#general2',name,tr('You can come in even if all you do is eat.','只想找个人陪着吃口饭也行。'),'00:43'))};
  }
  if(!has('rejections') && s.month>=3 && (s.month%10===4 || s.flags.recentReject)) {
    const n=s.counts.rejected;
    return {friend,action:{id:'rejections',label:n ?
      tr(`Add my ${n} rejection${n===1?'':'s'} anonymously`,`匿名填上我被拒的 ${n} 次`) :
      tr('Add a column for rejections','给统计表加一列「被拒次数」'),
      hint:tr('Private channel · Stress −4 · Closer ties','只发小群 · 压力 −4 · 交情 ↑')},
      ...thread(tr('#general2 · A copy of the lab spreadsheet','#general2 · 实验室投稿统计表'),
        line('#papers',name,tr('The lab website lists every paper we got in.','咱们组的主页上只有录用记录。')),
        line('#general2',name,tr('I made an anonymous copy. Want to add our rejections? The PI’s not in this channel.',
          '我把表复制过来，名字都删了。有没有人想把被拒的也补上？放心，导师不在这个群。')))};
  }
}

// A public post and its translation in the channel without the PI.
// The two channels have different audiences. A classmate from another
// lab can join the backchannel but never assigns work in this one.
function chatter(s,room,peer,away) {
  if(!room.length) return thread(tr('#general2 · Reading group','#general2 · 读书会'),
    line('#general2',givenName(peer),tr('Can we go over page two again? I got lost at “clearly.”','第二页能再讲讲吗？读到“显然”我就跟丢了。')));
  const mate=room[s.month%room.length];
  const name=givenName(mate), other=room.find(p=>p.id!==mate.id) || peer || mate;
  const back=givenName(other);
  const pi=prof(s.advisor);
  const exchange=(title,speaker,post,reply,channel='#general')=>thread(channel+' · '+title,
    line(channel,speaker,post,'',speaker===pi?'faculty':'friend'),line('#general2',back,reply));
  const index=(s.month + s.seed)%11;
  if(!away && index%3===0) {
    if(index===0) return exchange(tr('Group meeting','组会'),pi,
      tr('One slide each. Include negative results.','组会每人汇报一页。没做成的实验也得写。'),
      tr('Can the font go below eight?','字号能小于八吗？失败的有点多。'));
    if(index===3) return exchange(tr('Annual report','年度报告'),pi,
      tr('Add your accepted papers to the shared file by noon.','中午前把录用的论文填进共享文档。'),
      tr('Did anyone else open it just to count?','有多少人跟我一样，进去光数数，什么也没填？'),'#papers');
    if(index===6) return exchange(tr('Lab photo','实验室合照'),pi,
      tr('Please update your headshots. The grant is due tomorrow.','请大家更新一下头像。明天要交基金申请。'),
      tr('My face is in three proposals. Still waiting for my name.','三份申请里都有我的脸。还没见过我的名字。'));
    return exchange(tr('Optional rehearsal','自愿参加彩排'),pi,
      tr('Please react if you can make Sunday.','周日能来的点个赞。'),
      tr('Is there a reaction that looks like a dentist appointment?','哪个表情能表示“真不巧，那天要看牙医”？'));
  }
  if(s.ta && index%4===2) return exchange(tr('Office hours','答疑时间'),name,
    tr('Where do we log overtime on the TA form?','助教工时表，超出来的十小时填哪儿？'),
    tr('It turns red if you tell the truth.','照实填的话，那格会变红。'));
  if(s.milestones.proposal==='pass' && index%4===1) return exchange(tr('Job talks','求职报告'),name,
    tr('Anyone want to practice the first five minutes?','有人要一起练开场五分钟吗？'),
    tr('Especially the part where we say which work was ours.','尤其是讲清楚哪些工作是自己做的那段。'));
  const topics=[
    [tr('Author order','作者顺序'),tr('Are we listing authors alphabetically?','这次按姓氏排序吗？'),
      tr('Someone just sorted by graduation year.','刚才有人按谁最急着毕业排了一遍。')],
    [tr('Rebuttal','审稿回复'),tr('How many words does everyone have left?','大家回复还剩多少字？'),
      tr('Four if we thank the reviewers. Twenty if we don’t.','加上“感谢审稿人的宝贵意见”，还剩四个字。删掉就够写结论了。')],
    [tr('Weekend queue','周末排队'),tr('Who booked the whole weekend on the cluster?','谁把周末所有服务器都约满了？'),
      tr('I only booked one slot. I’ve been in it since Tuesday.','我只约了一个时段。从周二跑到现在。')],
    [tr('Submission count','投稿统计'),tr('Do workshop papers get a separate row?','研讨会论文也算进投稿统计吗？'),
      tr('Depends who’s counting.','做年度总结算。算毕业篇数的时候，导师说得另谈。')],
    [tr('Reimbursements','报销'),tr('Does anyone have a sample receipt that went through?','谁有一张报销成功的票据能给我看看？'),
      tr('Try the alumni channel.','去校友群问问。')],
    [tr('New preprint','新预印本'),tr('A group just posted something close to my idea.','刚有人发了篇预印本，跟我的想法很像。'),
      tr('Send it over. We’ll read past the abstract together.','发来吧。咱们一起往摘要后面读。')],
    [tr('Shared slides','共享幻灯片'),tr('Who has the final slides?','谁有最终版幻灯片？'),
      tr('Sort by last modified. Then go back one.','把文件按修改时间排。最新那份是导师手滑改坏的，往回退一版。')],
    [tr('Coffee machine','咖啡机'),tr('Did anybody ever fix the coffee machine?','咖啡机修好了吗？'),
      tr('Somebody cited the manual.','有人把说明书贴群里了。下面三条回复都写着“见上文”。')],
    [tr('New lab rule','实验室新规'),tr('Nobody should work alone past midnight.','新规定，过了午夜，请勿独自在实验室工作。'),
      tr('I made a sign-up sheet for pairs.','我建了个通宵搭子接龙。')],
    [tr('Reproducibility','复现'),tr('Why does my own code only work on my laptop?','为什么这段代码只在我的电脑上能跑？'),
      tr('How much does your laptop weigh? Supplement limit is 50 MB.','你电脑多重？补充材料上限 50 MB。')],
    [tr('Lab fridge','实验室冰箱'),tr('Did someone leave an experiment on shelf two?','二层放的是谁的实验样品？'),
      tr('It started as my lunch.','最初是我的午饭。')],
    [tr('Slide count','页数限制'),tr('Two slides max. Any questions?','每人最多两页。还有问题吗？'),
      tr('Does a 20-minute GIF count as one?','放一张二十分钟的动图，算一页吧？')],
    [tr('Printer','打印机'),tr('The printer wants cyan. It’s a black and white figure.','黑白图。打印机说缺青色。'),
      tr('It’s expressing uncertainty.','它觉得这张图的黑还不够严谨。')],
  ];
  const i=(s.month+s.seed)%topics.length;
  const [title,post,reply]=topics[i];
  return exchange(title,name,post,reply,[0,1,3,5].includes(i)?'#papers':'#general');
}

function assignment(s,request) {
  const pi=prof(s.advisor);
  const done=request.status==='done';
  const weeks=request.dueWeek-absWeek(s);
  const status=done?tr('Done','已完成'):weeks===0?tr('Due now','这周交'):
    Number.isInteger(weeks) ? tr(`Due in ${weeks} wk`,`${weeks} 周内交`) : tr('Requested','待办');
  const what=request.kind?t(request.kind):tr('Request','任务');
  return thread(`${pi} · ${what} · ${status}`,
    line(tr('Direct message','私信'),pi,requestText(s,request),status,'faculty'));
}

function messages(s) {
  if(!s.advisor || !s.program) return thread(tr('No lab invitation yet','还没收到实验室邀请'),
    line('#general','LabChat',tr('You’ll need a campus email to join.','加入频道需要学校邮箱。')));
  const pages=s.journey?.pages||[];
  const released=pages.some(p=>p.ref===s.advisor.id && p.result==='search' && ['departure','mediation'].includes(p.kind));
  if(s.phase!=='playing' || released || s.pendingRelocation) return thread(tr('Workspace archived','工作区已归档'),
    line('#general','LabChat',tr('Your old messages are still here.','以前的消息都还在。')));

  const room=members(s);
  const exit=farewell(s,room);
  if(exit) return exit;
  const mate=room[0], peer=activePeers(s)[0];
  const who=mate || peer;
  if(!who) return thread(tr('No new messages','暂无新消息'),
    line('#general','LabChat',tr('You’re caught up.','已读完所有消息。')));
  const name=givenName(who);
  if(sealedPaper(s)) return thread(tr('#papers · Anyone opened it yet?','#papers · 有人拆信了吗？'),
    line('#papers',name,tr('I turned off link previews. Open it when you’re ready.','我把链接预览关了。想看了再点开吧。')));
  if(s.milestones.defense==='pass') return thread(tr('#general2 · Dr. '+castText(s,firstName(s.player.name)),'#general2 · '+castText(s,firstName(s.player.name))+' 博士'),
    line('#general2',name,tr('I’ve been waiting years to change your display name.','等了好几年，终于能给你改群昵称了。')));
  const away=s.flags.remoteAdvisor || s.flags.sabbaticalUntil>s.month || ['traveling','checkedOut'].includes(s.advisorMode?.id);
  const pi=prof(s.advisor);
  const current=r=>r.advisorId===s.advisor.id && (!r.advisorName || r.advisorName===s.advisor.name) &&
    (r.templateId!=='help_student' || room.some(m=>r.text.includes(m.name)));
  const request=!away && s.requests.find(r=>current(r) && r.status==='open' && !(r.dueWeek<absWeek(s)));
  if(request) return assignment(s,request);
  if(mate && s.month===0) return thread(tr('#general · You’ve been added','#general · 你被拉进了群'),
    line('#general',name,tr('Welcome! The lab handbook is pinned.','欢迎入组！组里的手册在置顶。')),
    line('#general2',name,tr('The one with the real deadlines is pinned here.','真正的截止日期，在导师看不见的这个群的置顶里。')));
  const offer=invitation(s,room);
  if(offer) return offer;
  const actions=ledger(s);
  const here=id=>actions.some(a=>a.id===id && a.month>(s.formerAdvisors?.at(-1)?.departedMonth??-1));
  const now=actions.find(a=>a.month===s.month)?.id;
  if(now==='quiet' && here('quiet'))
    return thread(tr('#general2 · Huddle ended','#general2 · 语音通话已结束'),
      line('#general2','LabChat',tr('2 participants · No recording','2 人参加 · 没有录制')));
  if(now==='rejections' && here('rejections'))
    return thread(tr('#general2 · Two anonymous editors','#general2 · 两人正在匿名编辑'),
      line('#general2',name,tr('Can we keep this one pinned?','这张表能一直置顶吗？')));
  const sheet=actions.find(a=>a.id==='rejections');
  if(here('rejections') && s.month>=sheet.month+4 && s.month<sheet.month+16 && s.month%12===8)
    return thread(tr('#general2 · Someone edited the sheet','#general2 · 有人改了那张表'),
      line('#general2',name,tr('I showed the new column to a first-year. They stopped apologizing.','新生看了拒稿那一列，终于不再一见到我们就说对不起了。')));
  if(s.flags.sabbaticalUntil>s.month)
    return thread(tr('#general2 · Out of office','#general2 · 休假中'),
      line('#general2',name,tr('Do automatic replies count toward the monthly meeting requirement?','每月和导师见一次。收到自动回复算吗？')));
  if(mate && recent(s,s.formerAdvisors?.at(-1)?.departedMonth))
    return thread(tr('#general · Workspace updated','#general · 工作区有更新'),
      line('#general','LabChat',tr(`${pi} is now an admin.`,`${pi} 现在是管理员。`)),
      line('#general2',name,tr('I gave you edit access. Try saving a copy first.','编辑权限开好了。先另存一份吧。')));
  if(pages.some(p=>p.kind==='term' && p.choice==='movie' && p.result==='kept' && p.month===s.month))
    return thread(tr('#general · 83 unread messages','#general · 83 条未读消息'),
      line('#general',name,tr('Can everyone please vote on the new meeting time?','麻烦大家投个票，选一下新的组会时间。')),
      line('#general2',name,tr('We’re back to the original time.','又改回原来的时间了。')));
  if(s.lastAcceptMonth===s.month && s.lastAcceptVenue)
    return thread(tr('#papers · One more line on the lab page','#papers · 组里主页多了一行'),
      line('#papers',name,tr(`Congratulations on ${s.lastAcceptVenue}! Send me a photo you like.`,`你的论文被 ${s.lastAcceptVenue} 收了，恭喜！挑张自己喜欢的照片发我。`)),
      line('#general2',name,tr('Otherwise they use the one from your ID.','不然他们会用你的证件照。')));
  const done=!away && s.requests.findLast(r=>current(r) && r.status==='done' && recent(s,Math.floor(r.createdWeek/4)));
  if(done && s.month%2===0) return assignment(s,done);
  return chatter(s,room,peer,away);
}

export function slack(s) {
  const {preview,html,action}=messages(s);
  const latest=s.journey?.phone?.pings?.at(-1);
  const recent=latest && latest.month>=s.month-1?labNote(s,latest):'';
  return {preview:preview.replace(/\s+/g,' '),html:recent+html,...(action?{action}:{})};
}

export function labAction(s,service,id) {
  if(service!=='slack' || !id) return null;
  const item=messages(s);
  if(item.action?.id!==id) return null;
  const name=firstName(item.friend.name);
  if(id==='quiet') {
    effects(s,{bond:5,loneliness:-7,stress:-3,hope:2},item.friend);
    return [`${name} unmutes just long enough to say “goodnight.”`,`${name} 开了一秒麦，说了句“晚安”。`];
  }
  effects(s,{bond:4,stress:-4,hope:2},item.friend);
  return ['A second cursor joins yours in the rejection column.','你刚填完被拒次数，旁边那格也亮了。有人还在改数字。'];
}
