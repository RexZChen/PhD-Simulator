import { schoolName } from '../i18n/companies.js';
import { dinnerView,dinnerAnswer,dinnerReply } from './temperament.js';
import { backgrounds, schools, topics } from '../data/catalog.js';
import { objectiveRun } from '../data/objectives.js';
import { dreamSchool } from '../data/school-list.js';
import { origin,countryNames } from '../data/tradition.js';
import { origins } from '../data/nightline.js';
import { corroboration } from '../engine/applicant.js';
import { presetSchools } from '../engine/school-list.js';
import { lastName } from '../engine/state.js';
import { shortlist } from '../engine/story.js';
import { t } from '../i18n/index.js';
import { money } from './helpers.js';
import { tr, local, chapter, prof } from './reader-text.js';

// The first reader of the statement knows the applicant's old life. They
// don't know the admissions results, the family file or the committee's odds.
const comments={
  undergrad:{
    note:['“Your thesis is on page four. What were you doing for three pages?”','“第四页才讲毕业论文？前三页你写了啥？”'],
    edit:['Your thesis bumps your childhood off page one.', '毕业论文挪到了第一页。“从小就”那段没了。'],
  },
  masters:{
    note:['“Didn’t I edit this paragraph for your master’s application?”','“这段眼熟。你申硕士那会儿我就改过吧？”'],
    edit:['They find the old file. Same opening. Same typo.', '朋友翻出两年前的文档。开头一模一样，连拼写错误都还在。'],
  },
  industry:{
    note:['“‘We’? Who else was awake when it shipped?”','“‘我们’？上线那晚还有谁没睡？”'],
    edit:['They change “we” to “I” in three places. You check the commit history. Fair.', '有三件你一个人做完的事，朋友都帮你把“们”字删了。'],
  },
  theory:{
    note:['“I believe you love this problem. Do I need the proof?”','“我信你喜欢这道题。倒也不用证明半页。”'],
    edit:['The proof gets one comment. “How’d you come up with this?”', '证明删了。旁边留了行小字，“讲讲你当时怎么想到的。”'],
  },
  changer:{
    note:['“Try ‘interdisciplinary’ instead of ‘starting over.’”','“要不把‘从头再来’换成‘跨学科’？”'],
    edit:['Your old job gets promoted from footnote to opening paragraph.', '朋友把你上一份工作从脚注挪到了第一段。'],
  },
};

const motives={
  question:['There’s a question keeping me up at night. Apparently there’s funding for that.','有个问题想得我睡不着。听说读博能领钱接着想。'],
  prove:['I want to prove I can do this. To whom? Great question.','想证明我能行。证明给谁看？好问题。'],
  love:['I read the footnotes in papers nobody assigned.','我喜欢做研究。看到脚注还会点进去那种。'],
  visa:['I need more time in the U.S. A PhD could give me a few years.','我想留在美国。读博能多争取几年。'],
  stuck:['People keep asking for my five-year plan. I hear this takes five years.','人人都问我的五年规划。读博刚好能填五年。'],
};

function identity(s,short=false) {
  const {background,international,topic,whyHere}=s.player.profile;
  const home=origin(s);
  const from=home && home!=='other'?local(countryNames[home]):'';
  const path=international?[tr('International','国际生'),from].filter(Boolean).join(' · '):tr('U.S. citizen','美国籍');
  const cash=money(s.player.stats.money);
  const bio=[t(backgrounds[background]?.name),path,t(topics[topic]),tr(cash+' on hand','手头 '+cash)];
  if(short) return bio.join(' · ');
  const motive=local(motives[whyHere]);
  return bio.join(' · ')+'\n'+(motive?'“'+motive+'”':local(origins[background]));
}

function writerLabel(s,writer) {
  const name=lastName(writer.name);
  let title=t(writer.relation),note=t(writer.note);
  switch(writer.relation) {
    case 'lab postdoc who supervised you':
      title=tr('lab postdoc','带你的博士后');
      note=tr('Saw every failed run and the one you fixed.','实验翻车几次、怎么救的，全看见了。');
      break;
    case 'internship manager':
      title=tr('internship manager','实习主管');
      note=tr('Knows how many people used what you built.','能把你那三个月的贡献算到小数点后两位。');
      break;
    case 'research advisor':
      title=tr('master’s advisor','硕士导师');
      note=tr('Two years of drafts, meetings and track changes.','两年的组会，光素材就够写一本。');
      break;
    case 'reading-group organiser':
      title=tr('reading group lead','读书会组织者');
      note=tr('Heard you explain a tough paper every week for a year.','听你讲了一年论文。大家居然听懂了。');
      break;
    case 'undergraduate advisor (a decade ago)':
      title=tr('undergrad advisor','本科导师');
      note=tr('Knew you ten years ago. Might need a reminder.','十年前带过你，能说清你为什么转行。前提是还记得你。');
      break;
    case 'undergraduate thesis advisor':
      title=tr('thesis advisor','本科毕业论文导师');
      note=tr('Remembers exactly where you got stuck in March.','还记得你三月份卡在哪一步。');
      break;
    case 'course professor (large lecture)':
      title=tr('lecturer','大课老师');
      note=tr('Replies fast. Can vouch for your attendance.','回信很快。能证明你来上过课。');
      break;
    case 'thesis advisor':
      note=tr('Checks every proof twice. Writes three sentences.','证明看了两遍。信写三行，句句顶用。');
      break;
    case 'co-author on the workshop paper':
      // A workshop draft can predate the applicant's first publication.
      title=s.player.profile.publications==='yes'?tr('workshop coauthor','合写论文的搭档'):tr('coauthor on a draft','一起写过初稿的搭档');
      note=tr('Knows the result and whose idea it was.','知道结果，也知道主意是谁出的。');
      break;
    case 'a famous professor whose class you took':
      title=tr('famous professor','上过课的名教授');
      note=tr('Famous in the field. Knows you as a row in Canvas.','人人都认识教授。教授只认识你的分数。');
      break;
    case 'the professor whose lab you volunteered in':
      title=tr('lab supervisor','带你做研究的教授');
      note=tr('Supervised eight months of unpaid lab work.','八个月的无薪夜班。简历上占一行。');
      break;
    case 'online-course instructor':
      title=tr('online instructor','网课讲师');
      note=tr('Enthusiastic, but admissions may not know them.','热情满分，说话分量不大。');
      break;
    case 'research scientist on your team':
      title=tr('team scientist','组里的研究员');
      note=tr('Publishes in the field you’re applying to.','读过博，发过论文，懂评委。');
      break;
    case 'former manager':
      note=s.player.profile.background==='industry'?tr('Can say which parts of the product you shipped.','能说清楚那款产品到底是怎么上线的。'):
        tr('Knows your best work, all of it in another field.','你最拿得出手的活儿都见过，就是跟计算机不沾边。');
      break;
    case 'open-source collaborator':
      title=tr('open-source collaborator','开源项目的合作者');
      note=tr('Has read all your code. May never read your email.','你的代码全读过。你的邮件就不一定了。');
      break;
    case 'course professor (advanced)':
      title=tr('seminar professor','研讨课老师');
      note=tr('Taught you once. Loved your final project.','只教过一门。你的大作业很拿得出手。');
      break;
    case 'visiting professor you worked with':
      title=tr('visiting professor','访问教授');
      note=tr('A big name. Six time zones away.','名气很大。时差也很大。');
      break;
  }
  if(objectiveRun(s)) {
    const example=corroboration(s,writer);
    if(example) note=local(witnessNotes[example]);
  }
  return [name+' · '+title,note];
}

// Mention what this person saw, without revealing how good the letter is
// or whether it will arrive in time.
const witnessNotes={
  lab:['Was right there when you saved that experiment.','你救活那个实验时，唯一在场的人。'],
  portfolio:['Can point to the parts of that project you built.','点开简历里的链接，就能说出哪块是你做的。'],
  record:['Wrote the final for the toughest course on your CV.','简历上那门硬课，期末卷就是这位出的。'],
  question:['Remembers how you found your research question.','知道你是怎么盯上那道难题的。'],
  proof:['Saw the first draft of that lemma on your CV.','简历上那个引理，第一稿就看过。'],
  teach:['Saw you teach a roomful of grad students after lunch.','每周都听你给一屋子打瞌睡的人讲论文，还真有人听懂了。'],
  switch:['Knew your other field before it became “interdisciplinary.”','你还没管老本行叫“跨学科”时，就带过你。'],
};

const cvLines={
  record:['Put my hardest courses first','先列最难的几门专业课'],
  portfolio:['Link to a working demo','附上能直接运行的项目链接'],
  lab:['Explain how I fixed a failed experiment','写我怎么救回失败的实验'],
  thesis:['Lead with my main thesis result','只写硕士论文最重要的发现'],
  shipped:['Show how the product did after launch','亮出产品上线后的真实数据'],
  proof:['Lead with the lemma I proved','把自己证的引理摆在第一行'],
  switch:['Lead with a problem from my old field','从上份工作遇到的难题写起'],
};

function schoolList(s) {
  const prior=s.journey.pages.find(p=>p.key==='route0')?.choice;
  const title=s.flags.secondCycle?tr('Same password. New shortlist.','旧密码，新名单。'):tr('Six tabs. Six towns.','六个网页，六座城。');
  const body=s.flags.secondCycle?
    (prior==='rent'?tr('Last year you sorted by rent. Your letters are still on file. Change how you pick schools?',
      '去年按房租排。材料还能用，排序要换吗？'):tr('Last year you picked by research fit. Your letters are still on file. Try a different list?',
      '去年按方向排。材料还能用，名单要换吗？')):
    tr('Two reaches, two targets, two safer bets. Do you sort by research fit or by what’s left for groceries?',
      '冲刺、目标、稳妥各选两所。先按什么挑？房租每月都得交，导师每周都得见。');
  const list=id=>{
    const schools=shortlist(s,id);
    const fit=schools.filter(x=>x.fit).length;
    const net=money(Math.round(schools.reduce((n,x)=>n+x.margin,0)/schools.length));
    const title=id==='topic'?tr('Find labs in my research area','先找方向对口的导师'):tr('Pick cities where I can afford rent','先挑租得起房的城市');
    return [title,tr(`${fit}/6 labs fit · Avg. ${net}/mo after rent, pre-tax`,
      `${fit}/6 对口 · 扣租后月均 ${net}，税前`)];
  };
  return chapter('file',title,body,{topic:list('topic'),rent:list('rent')},tr('School list','选校清单'));
}

export function preparationView(s,{kind,options}) {
  if(kind==='motivation') return dinnerView(s,identity(s,true));
  if(kind==='cv') return chapter('file',tr('Eight seconds','八秒钟'),
    tr('You spent two hours deciding between two identical fonts. They’ll give your CV eight seconds. What goes first?',
      '你选字体用了两小时。老师看简历只给八秒。第一行放什么？'),
    Object.fromEntries(options.map(({id})=>[id,local(cvLines[id])])),tr('Academic CV','学术简历 · CV'));
  if(kind==='filing') {
    const route=s.journey.pages.find(p=>p.key==='route'+Number(!!s.flags.secondCycle))?.choice;
    const names=shortlist(s,route).map(x=>schoolName(x.school.name));
    const n=names.length;
    return chapter('file',tr(`${n} school${n===1?'':'s'} on my list`,`我的选校单 · ${n} 所`),names.join('\n'),{
      send:tr('Submit and do my own interviews','提交申请，亲自面试'),
    },tr('Monthly after rent · pre-tax','税前津贴扣房租 · 每月'));
  }
  if(kind==='route') {
    if(objectiveRun(s)) return schoolList(s);
    const second=!!s.flags.secondCycle;
    const title=second?tr('“Welcome back.”','“欢迎回来。”'):s.player.name;
    const body=second?tr('Your password still works. Your letters are on file. The portal even remembers your old typo.',
      '去年的密码还能用。推荐信还在。你也还在。'):identity(s);
    return chapter('file',title,body,{
      topic:tr('Find labs that fit my research','先看方向，找对口的导师'),
      rent:tr('Compare stipends after rent','先算房租，看津贴还剩多少'),
    },second?tr('Second attempt','第二次机会'):tr('You drew','这一局，你是'));
  }
  if(kind==='statement') {
    const comment=local(comments[s.player.profile.background]?.note);
    const label=objectiveRun(s)?tr('Statement of purpose · SOP','个人陈述 · SOP'):tr('A friend left a comment','朋友留下了一条批注');
    return chapter('lab',tr('Statement_final_v7','个人陈述_终版7'),comment,{
      specific:tr('Open with a question about their work','读导师的论文，从研究问题写起'),
      friend:tr('Let my friend edit the statement','请朋友帮忙删掉套话'),
      reread:tr('Proofread it and follow up on letters','自己改一遍，腾出时间催推荐信'),
    },label);
  }
  if(kind==='writer' && objectiveRun(s)) return chapter('lab',tr('Who should write the third letter?','第三封推荐信找谁写？'),
    tr('Two people said yes. Who else can tell the committee something your CV can’t?',
      '已有两人答应写信。第三位，谁能讲点简历上没有的？'),
    Object.fromEntries(options.map(({id,detail})=>[id,writerLabel(s,detail)])),tr('Recommendation letters','推荐信'));
  if(kind==='writer') return chapter('lab',tr('Confidential recommendation','仅招生办可见'),
    tr('They get a letter about your future. You get a green check mark.','学校能读到三封信。你能看到三个绿勾。'),
    Object.fromEntries(options.map(({id,detail})=>[id,writerLabel(s,detail)])),tr('References','推荐人'));
}

// Recreate the public shortlist, never the applications that happened to
// survive it. The route itself is bookmarked even before the forms are sent.
function listReceipt(s,p) {
  const {choice,schoolPlan}=p;
  if(schoolPlan) {
    const dream=schools.find(x=>x.id===schoolPlan.dream);
    if(dream) return tr(`★ ${schoolName(dream.name)} gets its own paragraph. The delete key gets a workout.`,
      `★ 给梦校 ${schoolName(dream.name)} 单写一段。退格键辛苦了。`);
    const n=schoolPlan.ids.length;
    return tr(`${n} tab${n===1?'':'s'} still open. You close the ranking spreadsheet.`,`留下 ${n} 个网页。排名表可以关了。`);
  }
  const list=presetSchools(s,choice);
  if(objectiveRun(s)) {
    const n=list.filter(x=>x.fit).length;
    return tr(`${n} of ${list.length} labs work in your field.`,`这 ${list.length} 个组里，有 ${n} 个方向对口。`);
  }
  if(choice==='rent') {
    const best=list.reduce((a,b)=>a.margin>=b.margin?a:b);
    const net=money(best.margin);
    return tr(schoolName(best.school.name)+' leaves the most after rent. '+net+' a month, before tax.',
      '六所里，'+schoolName(best.school.name)+' 扣完房租剩得最多。每月 '+net+'，税前。');
  }
  const matches=list.filter(l=>l.fit);
  if(!matches.length) return tr('None of these six labs list your field. Your statement has some explaining to do.','圈出六个组。方向都不太对口，这回得靠文书把话说圆了。');
  const lab=prof(matches.at(-1).poi);
  const count=matches.length===list.length?tr('All six labs work in your field.','六个组，方向全对得上。'):
    tr(matches.length+' of 6 labs work in your field.','六个组，'+matches.length+' 个方向对口。');
  return count+tr(' You leave '+lab+'’s page open.',lab+'的主页还开着。');
}

export function preparationReceipt(s,p) {
  if(p.kind==='motivation') return dinnerAnswer(s,p.choice);
  if(p.kind==='cv') return ({
    record:tr('You spell out the course names. CS 497 has meant four things since you took it.','你把课名写全了。谁知道 CS 497 是什么。'),
    portfolio:tr('You open the demo in a private tab. Good thing you checked.','你退出账号试了试链接。幸好试了。'),
    lab:tr('Your lab notebook finally has a reader.','积灰的实验记录，今天成了呈堂证供。'),
    thesis:tr('Two years of research fit in one bullet. With room to spare.','两年的硕士研究，在简历里刚够写一行。'),
    shipped:tr('Legal lets you keep the graph if you remove the company name.','增长曲线留下了。公司名被法务带走了。'),
    proof:tr('You keep the lemma and spare them the twelve-page proof.','引理留着。十二页证明，先饶了老师。'),
    switch:tr('The job that looked like a gap now explains why you want to do research.','上一份工作从“空窗期”变成了研究问题。'),
  })[p.choice];
  if(p.kind==='writer' && !p.value && objectiveRun(s)) {
    const writer=s.prep.letters.find(l=>l.id===p.choice);
    const name=lastName(writer.name);
    return tr(`You draft a request to ${name}. “At your convenience” means Friday.`,
      `给 ${name} 的邀请信写好了。“您方便时”的意思是周五之前。`);
  }
  if(p.kind==='statement' && !p.value) return ({
    specific:tr('The first sentence now ends in a question mark.','第一句现在以问号结尾。'),
    friend:local(comments[s.player.profile.background]?.edit),
    reread:tr('You find two apologies in one reminder. You cut the weaker apology.','催信草稿里有两个“实在不好意思”。你删了一个。'),
  })[p.choice];
  if(!p.value) return p.kind==='route'?listReceipt(s,p):'';
  const fee=p.paid?tr(money(p.paid)+' in fees.', '申请费共 '+money(p.paid)+'。'):tr('Fees waived.','费用全免。');
  const sent=tr(p.value+(p.value===1?' application sent. ':' applications sent. '),'寄出 '+p.value+' 份申请。')+fee;
  const selected=p.kind==='filing'?s.journey.pages.find(x=>x.kind==='writer')?.choice:p.kind==='writer' && p.choice;
  const writer=selected && s.prep?.letters.find(l=>l.asked && l.id===selected);
  if(!writer || !['on time','late'].includes(writer.status)) return sent;
  const name=lastName(writer.name);
  const line=writer.status==='late'?tr(name+'’s letter arrived late. “Received,” in red. ',name+' 的信迟到了。“已收到”三个字是红的。'):
    writer.reminded?tr('You sent the reminder. '+name+' made it on time. ','催信发了。'+name+' 赶上了截止时间。'):
      tr(name+'’s letter came in on time. ',name+' 的信准时到了。');
  return line+sent;
}

export const admissionName=kind=>kind==='correction'?tr('Correction to your offer','录取通知更正'):
  kind==='again'?tr('The last portal closes','最后一个申请系统关闭了'):'';

export function admissionView(s,{kind,info}) {
  if(kind==='again') {
    const pulled=s.applications.some(a=>a.status==='withdrawn');
    const held=s.applications.some(a=>a.wasWaitlisted);
    const title=pulled?tr('No offers left to sign','没有可以签的录取了'):tr('No offers this year','今年没有录取');
    const body=pulled?tr('The portal says “No updates.” The original offer is still in Downloads.',
      '系统显示“暂无更新”。下载文件夹里，那封录取信还在。'):
      held?tr('April ends. The waitlist doesn’t. You delete the weather widget for a city you’ve never seen.',
        '四月过完，候补没有转正。你删掉了天气预报里那座从没去过的城市。'):
        tr('You close the last tab. For the first time in months, your laptop fan stops.',
          '你关掉最后一个网页。几个月来，电脑风扇第一次安静下来。');
    return chapter('letter',title,body+(s.flags.secondCycle?'':tr(
      '\nYour statement and letters carry over to the next round.','\n文书和推荐信可以留到下一轮。')),
      {next:s.flags.secondCycle?tr('Read the ending','结束申请，看本局结局'):tr('Apply again in October','十月再申请')});
  }
  if(kind!=='correction') return;
  const {advisor,reason,school}=info;
  const body={
    seat:tr('“We’re sorry. That seat belongs to a student who deferred last year.” They withdraw your offer. You log back in. The portal fires the confetti again.',
      '“抱歉，这个名额得留给去年延期入学的学生。”学校撤回了录取。你重新登录，网页又放了一遍礼花。'),
    grant:tr('The grant fell through. “We’d still love to have you.” Without the stipend and tuition waiver, you can’t cover one semester.',
      '导师的基金没批，津贴和学费减免都没了。“我们仍然欢迎你入学。”你算了算，第一学期的钱都凑不齐。'),
    section:tr('The department canceled the class you were going to teach. Your stipend and tuition waiver went with it. The subject line still says “Congratulations.”',
      '你原本要带的课没开成，助教工资和学费减免也跟着没了。邮件标题还是“恭喜”。'),
    april:tr('9:03 am. Off the waitlist, with a TA position. At 9:17 the graduate director writes that the job was cut. You spent those fourteen minutes on the phone with your family.',
      '9:03，候补转正，有助教岗。9:17，项目主任来信，说预算刚砍了，这个岗没了。中间那十四分钟，你在给家里报喜。'),
  }[reason];
  const elsewhere=s.offers.length?tr('Keep my other offers','保留其他录取'):
    s.applications.some(a=>a.waitlisted && !a.resolved)?tr('Stay on the waitlist','继续等候补'):
    s.flags.secondCycle?tr('End my search','结束申请'):tr('Apply again in October','十月再申请');
  return chapter('letter',seatTitle(reason),body,{
    chair:tr('Ask the chair for a TA slot','找系主任争取一个助教岗'),
    lab:tr(`Ask ${prof(advisor)} about another grant`,`问问 ${prof(advisor)} 有没有其他项目经费`),
    release:[tr('Decline this offer','放弃这个名额'),elsewhere],
  },schoolName(school.name));
}

const seatTitle=reason=>reason==='seat'?tr('Offer withdrawn','录取已撤回'):tr('The funding line is blank','经费那栏空了');

// A quiet reaction on the first opening lets a bit of home into the scene.
// The remainder of the packet is still sealed, even if an offer is waiting.
function reaction(s,p,yes,wait) {
  if(p.april || s.journey.pages.some(x=>x.kind==='letters' && x.again===p.again && x.start<p.start)) return '';
  const {firstGen,fear,household}=s.player.profile;
  if(yes) {
    if(p.again) return tr(' You text the family chat. “Got one this time.”',' 你在家庭群发了一句“这次有了”。');
    if(firstGen==='yes') return tr(' A voice note from home. “They pay you to study?”',' 家里回了条语音。“读书还给你发钱呀？”');
    if(household==='partnerFar') return tr(' Before you call your partner, you check the distance on a map.',' 给对象打电话前，你先查了查两地的距离。');
    if(fear==='money') return tr(' You open the rent calculator before replying.',' 你先点开了租房网站。');
    if(objectiveRun(s) && s.journey.pages.some(x=>x.kind==='motivation')) return ' '+dinnerReply(s);
  } else if(wait) {
    return tr(' You add the city to your weather app. Just in case.',' 你还是把那座城市加进了天气预报。万一呢。');
  } else if(fear==='letdown') {
    return tr(' In the family chat you type “Still waiting.”',' 你在家庭群里打下了“还在等”。');
  }
  return '';
}

export function letterReceipt(s,p) {
  // A bookmark from before decision snapshots can still use the current
  // cycle's letters. A second cycle never overwrites the first one.
  if(!p.result && p.again!==!!s.flags.secondCycle) return tr('No offers this year.','这一轮没有录取。');
  const dream=p.dreamResult && schools.find(x=>x.id===dreamSchool(s,p.again));
  const favorite=dream?'★ '+schoolName(dream.name)+' · '+t(p.dreamResult):'';
  if(favorite && p.value===1) {
    const note=local({
      admitted:[' You read it out loud to make sure.',' 你大声念了一遍，确认没看反。'],
      waitlisted:[' You keep the apartment listing bookmarked.',' 收藏夹里那套房，先留着。'],
      rejected:[' You close the tab with the campus map.',' 你关掉了开了三个月的校园地图。'],
    }[p.dreamResult]);
    return favorite+tr('.','。')+note;
  }
  if(p.value===1) {
    const status=p.result || s.applications.find(a=>a.schoolId===p.ref)?.status;
    const school=schools.find(a=>a.id===p.ref);
    if(!school || !status) return '';
    return schoolName(school.name)+' · '+t(status)+reaction(s,p,status==='admitted',status==='waitlisted');
  }
  const tally=/^\d+,\d+,\d+$/.test(p.result)?p.result.split(',').map(Number):
    ['admitted','waitlisted','rejected'].map(status=>s.applications.filter(a=>a.opened && a.status===status).length);
  const [yes,wait,no]=tally;
  if(favorite) return favorite+tr(`. Total · ${yes} admitted, ${wait} waitlisted, ${no} rejected.`,
    `。合计录取 ${yes} 所，候补 ${wait} 所，拒信 ${no} 封。`);
  return tr(`${yes} admitted · ${wait} waitlisted · ${no} rejected`,`录取 ${yes} 所，候补 ${wait} 所，拒信 ${no} 封。`)+reaction(s,p,yes,wait);
}
