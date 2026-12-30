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
    note:['“Your thesis starts on page four. What’s on the first three?”','“第四页才讲毕业论文？前三页你写了啥？”'],
    edit:['Your thesis makes page one. Your childhood goes.', '毕业论文挪到了第一页。“从小就”那段没了。'],
  },
  masters:{
    note:['“This bit looks familiar. Didn’t we edit it for your master’s?”','“这段眼熟。你申硕士那会儿我就改过吧？”'],
    edit:['They find the old file. Same opening. Same typo.', '朋友翻出两年前的文档。开头一模一样，连拼写错误都还在。'],
  },
  industry:{
    note:['“‘We’? Who else was awake when it shipped?”','“‘我们’？上线那晚还有谁没睡？”'],
    edit:['They put your name back on three things you did.', '有三件你一个人做完的事，朋友都帮你把“们”字删了。'],
  },
  theory:{
    note:['“I believe you love the problem. Is the proof necessary?”','“我信你喜欢这道题。倒也不用证明半页。”'],
    edit:['The proof goes. In the margin, “Tell me how you thought of it.”', '证明删了。旁边留了行小字，“讲讲你当时怎么想到的。”'],
  },
  changer:{
    note:['“Try ‘interdisciplinary’ instead of ‘starting over.’”','“要不把‘从头再来’换成‘跨学科’？”'],
    edit:['Your old job moves from a footnote to the opening paragraph.', '朋友把你上一份工作从脚注挪到了第一段。'],
  },
};

const motives={
  question:['One question keeps me up. Maybe I can get paid to answer it.','有个问题想得我睡不着。听说读博能领钱接着想。'],
  prove:['I want to prove I can. To whom? Good question.','想证明我能行。证明给谁看？好问题。'],
  love:['I like research. I even read the footnotes.','我喜欢做研究。看到脚注还会点进去那种。'],
  visa:['I need more time in the U.S. A PhD could give me a few years.','我想留在美国。读博能多争取几年。'],
  stuck:['Everyone asks about my five-year plan. A PhD takes about five years.','人人都问我的五年规划。读博刚好能填五年。'],
};

function identity(s) {
  const {background,international,topic,whyHere}=s.player.profile;
  const home=origin(s);
  const from=home && home!=='other'?local(countryNames[home]):'';
  const path=international?[tr('International','国际生'),from].filter(Boolean).join(' · '):tr('U.S. citizen','美国籍');
  const cash=money(s.player.stats.money);
  const bio=[t(backgrounds[background]?.name),path,t(topics[topic]),tr(cash+' on hand','手头 '+cash)];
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
      note=tr('Can put a number on the impact of your work.','能把你那三个月的贡献算到小数点后两位。');
      break;
    case 'research advisor':
      title=tr('master’s advisor','硕士导师');
      note=tr('Two years of meetings. Plenty of material.','两年的组会，光素材就够写一本。');
      break;
    case 'reading-group organiser':
      title=tr('reading group lead','读书会组织者');
      note=tr('Heard you make hard papers make sense for a year.','听你讲了一年论文。大家居然听懂了。');
      break;
    case 'undergraduate advisor (a decade ago)':
      title=tr('undergrad advisor','本科导师');
      note=tr('Can trace the career change back ten years. If they remember.','能把转行的伏笔埋到十年前。要是还记得。');
      break;
    case 'undergraduate thesis advisor':
      title=tr('thesis advisor','本科毕业论文导师');
      note=tr('Remembers exactly where you got stuck in March.','还记得你三月份卡在哪一步。');
      break;
    case 'course professor (large lecture)':
      title=tr('lecturer','大课老师');
      note=tr('Fast. Can confirm you were there.','回信很快。能证明你来上过课。');
      break;
    case 'thesis advisor':
      note=tr('Checked every proof twice. Writes three very good lines.','证明看了两遍。信写三行，句句顶用。');
      break;
    case 'co-author on the workshop paper':
      // A workshop draft can predate the applicant's first publication.
      title=s.player.profile.publications==='yes'?tr('workshop coauthor','合写论文的搭档'):tr('coauthor on a draft','一起写过初稿的搭档');
      note=tr('Knows the result, and whose idea it was.','知道结果，也知道主意是谁出的。');
      break;
    case 'a famous professor whose class you took':
      title=tr('famous professor','上过课的名教授');
      note=tr('A famous name. Knows you as a grade.','人人都认识教授。教授只认识你的分数。');
      break;
    case 'the professor whose lab you volunteered in':
      title=tr('lab supervisor','带你做研究的教授');
      note=tr('Eight months of unpaid evenings. One line on your CV.','八个月的无薪夜班。简历上占一行。');
      break;
    case 'online-course instructor':
      title=tr('online instructor','网课讲师');
      note=tr('Very keen. Little clout.','热情满分，说话分量不大。');
      break;
    case 'research scientist on your team':
      title=tr('team scientist','组里的研究员');
      note=tr('Published researcher. Knows what gets read.','读过博，发过论文，懂评委。');
      break;
    case 'former manager':
      note=s.player.profile.background==='industry'?tr('Can tell them what you actually got out the door.','能说清楚那款产品到底是怎么上线的。'):
        tr('Knows your best work, all of it in another field.','你最拿得出手的活儿都见过，就是跟计算机不沾边。');
      break;
    case 'open-source collaborator':
      title=tr('open source peer','开源项目的合作者');
      note=tr('Has read all your code. May never read your email.','你的代码全读过。你的邮件就不一定了。');
      break;
    case 'course professor (advanced)':
      title=tr('seminar professor','研讨课老师');
      note=tr('One seminar. One stellar final project.','只教过一门。你的大作业很拿得出手。');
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
  teach:['Saw you teach a roomful of exhausted people every week.','每周都看你给一屋子困鬼讲懂一篇论文。'],
  switch:['Knew your other field before it became “interdisciplinary.”','你还没管老本行叫“跨学科”时，就带过你。'],
};

const cvLines={
  record:['Lead with advanced coursework','挑几门最硬的课打头阵'],
  portfolio:['Link a project they can run','放个能亲手跑的项目链接'],
  lab:['Show how I rescued the lab experiment','写在实验室怎么救活失败的实验'],
  thesis:['Turn my master’s thesis into one result','把硕士论文压成一个研究发现'],
  shipped:['Show what happened after launch','亮出产品上线后的真实数据'],
  proof:['Lead with the lemma I proved','把自己证的引理摆在第一行'],
  switch:['Show what my old field taught me to see','写老本行教我看见的问题'],
};

function schoolList(s) {
  const prior=s.journey.pages.find(p=>p.key==='route0')?.choice;
  const title=s.flags.secondCycle?tr('Same password. New list.','旧密码，新名单。'):tr('Six tabs. Six towns.','六个网页，六座城。');
  const body=s.flags.secondCycle?
    (prior==='rent'?tr('Last year you sorted by rent. Your file carries over. Change the sort?',
      '去年按房租排。材料还能用，排序要换吗？'):tr('Last year you sorted by research. Keep the file and try a new list?',
      '去年按方向排。材料还能用，名单要换吗？')):
    tr('Two schools at each level. Your brain votes for the lab. Your stomach votes for dinner.',
      '冲、稳、保各两所。脑子要选实验室。胃想知道晚饭吃什么。');
  const list=id=>{
    const schools=shortlist(s,id);
    const fit=schools.filter(x=>x.fit).length;
    const net=money(Math.round(schools.reduce((n,x)=>n+x.margin,0)/schools.length));
    const title=id==='topic'?tr('Prioritize my research area','先找方向对口的导师'):tr('Prioritize affordable cities','先找房租吃得消的城市');
    return [title,tr(`${fit}/6 labs fit · Avg. ${net}/mo after rent, pre-tax`,
      `${fit}/6 对口 · 扣租后月均 ${net}，税前`)];
  };
  return chapter('file',title,body,{topic:list('topic'),rent:list('rent')},tr('School list','选校清单'));
}

export function preparationView(s,{kind,options}) {
  if(kind==='motivation') return chapter('file',s.player.name,
    identity(s)+'\n'+tr('Your friend just checked a PhD stipend against your rent. “Okay. What do you get out of it?”',
      '朋友拿博士津贴减了下房租，问你：“图啥？说实话。”'),{
      question:tr('“I need to know why that result is wrong.”','“有个结果我越想越不对，想查到底。”'),
      build:tr('“I want to build something people use.”','“想做个真有人用的东西。”'),
      teach:tr('“I want to be the one teaching that class.”','“那门课，以后我想自己讲。”'),
    },tr('Why a PhD? · 1/3','读博动机小测 · 1/3'));
  if(kind==='cv') return chapter('file',tr('Eight seconds','八秒钟'),
    tr('You spent two hours picking a font. They’ll give your CV eight seconds. What goes first?',
      '你选字体用了两小时。老师看简历只给八秒。第一行放什么？'),
    Object.fromEntries(options.map(({id})=>[id,local(cvLines[id])])),tr('Academic CV','学术简历 · CV'));
  if(kind==='filing') {
    const route=s.journey.pages.find(p=>p.key==='route'+Number(!!s.flags.secondCycle))?.choice;
    const names=shortlist(s,route).map(x=>x.school.name);
    const n=names.length;
    return chapter('file',tr(`${n} school${n===1?'':'s'} on my list`,`我的选校单 · ${n} 所`),names.join('\n'),{
      send:tr('Send · I’ll handle interviews','递交申请，面试我自己来'),
    },tr('Monthly after rent · pre-tax','税前津贴扣房租 · 每月'));
  }
  if(kind==='route') {
    if(objectiveRun(s)) return schoolList(s);
    const second=!!s.flags.secondCycle;
    const title=second?tr('“Welcome back.”','“欢迎回来。”'):s.player.name;
    const body=second?tr('Your old password works. Your letters are still here. So are you.',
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
      specific:tr('Read their papers. Lead with a question.','读导师的论文，从研究问题写起'),
      friend:tr('Let my friend cut the fluff','给朋友开权限，替我删套话'),
      reread:tr('Proofread, then chase my letters','自己顺一遍，留点时间催推荐信'),
    },label);
  }
  if(kind==='writer' && objectiveRun(s)) return chapter('lab',tr('One more witness','还缺一位证人'),
    tr('Two people agreed to write. Who can tell them something your CV can’t?',
      '已有两人答应写信。第三位，谁能讲点简历上没有的？'),
    Object.fromEntries(options.map(({id,detail})=>[id,writerLabel(s,detail)])),tr('Recommendation letters','推荐信'));
  if(kind==='writer') return chapter('lab',tr('Confidential','仅招生办可见'),
    tr('The school gets the letter. You get a green check mark.','学校能读到三封信。你能看到三个绿勾。'),
    Object.fromEntries(options.map(({id,detail})=>[id,writerLabel(s,detail)])),tr('References','推荐人'));
}

// Recreate the public shortlist, never the applications that happened to
// survive it. The route itself is bookmarked even before the forms are sent.
function listReceipt(s,p) {
  const {choice,schoolPlan}=p;
  if(schoolPlan) {
    const dream=schools.find(x=>x.id===schoolPlan.dream);
    if(dream) return tr(`★ ${dream.name} gets its own paragraph. The delete key gets a workout.`,
      `★ 给梦校 ${dream.name} 单写一段。退格键辛苦了。`);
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
    return tr(best.school.name+' leaves the most after rent. '+net+' a month, before tax.',
      '六所里，'+best.school.name+' 扣完房租剩得最多。每月 '+net+'，税前。');
  }
  const matches=list.filter(l=>l.fit);
  if(!matches.length) return tr('Six labs. You’ll have to explain the fit.','圈出六个组。方向怎么对得上，还得你自己解释。');
  const lab=prof(matches.at(-1).poi);
  const count=matches.length===list.length?tr('All six labs work in your field.','六个组，方向全对得上。'):
    tr(matches.length+' of 6 labs work in your field.','六个组，'+matches.length+' 个方向对口。');
  return count+tr(' You leave '+lab+'’s page open.',lab+'的主页还开着。');
}

export function preparationReceipt(s,p) {
  if(p.kind==='motivation') return ({
    question:tr('You put the puzzle in the first line of your pitch.','那道悬案，成了你申请的开场白。'),
    build:tr('Your pitch ends with a user, brave enough to click.','你写下了第一个敢点“试用”的人会是谁。'),
    teach:tr('You start with the class you’d love to teach.','你用一门将来想开的课，介绍了自己。'),
  })[p.choice];
  if(p.kind==='cv') return ({
    record:tr('You spell out the course names. Nobody knows what CS 497 was.','你把课名写全了。谁知道 CS 497 是什么。'),
    portfolio:tr('You test the link while logged out. Good catch.','你退出账号试了试链接。幸好试了。'),
    lab:tr('The lab notebook gets a second life as evidence.','积灰的实验记录，今天成了呈堂证供。'),
    thesis:tr('Two years fit into one bullet point.','两年硕士生涯，刚好塞进一个小圆点。'),
    shipped:tr('The graph stays. Legal gets the company name.','增长曲线留下了。公司名被法务带走了。'),
    proof:tr('You keep the lemma and spare them the twelve-page proof.','引理留着。十二页证明，先饶了老师。'),
    switch:tr('Your old career moves from a gap to a research question.','上一份工作从“空窗期”变成了研究问题。'),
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
    reread:tr('Two apologies in one reminder. You take one out.','催信草稿里有两个“实在不好意思”。你删了一个。'),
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
    const title=pulled?tr('Nothing left to sign','没有可以签的录取了'):tr('No offers this year','今年没有录取');
    const body=pulled?tr('The portal says “No updates.” The original offer is still in your Downloads folder.',
      '系统显示“暂无更新”。下载文件夹里，那封录取信还在。'):
      held?tr('April runs out before the waitlist does. You delete the weather widget for a city you’ve never been to.',
        '四月过完，候补没有转正。你删掉了天气预报里那座从没去过的城市。'):
        tr('You close the last tab. For the first time in months, your laptop fan stops.',
          '你关掉最后一个网页。几个月来，电脑风扇第一次安静下来。');
    return chapter('letter',title,body+(s.flags.secondCycle?'':tr(
      '\nYour statement and letters carry over to the next round.','\n文书和推荐信可以留到下一轮。')),
      {next:s.flags.secondCycle?tr('Read the ending','读完这段故事'):tr('Apply again in October','十月再申请')});
  }
  if(kind!=='correction') return;
  const {advisor,reason,school}=info;
  const body={
    seat:tr('“We’re sorry. This place was reserved for a student who deferred last year.” They withdraw your offer. When you sign back in, the confetti falls again.',
      '“很抱歉，这个名额已留给去年延期入学的学生。”你的录取撤回了。重新登录，网页又放了一遍礼花。'),
    grant:tr('The grant fell through. “You’re still very welcome to enroll.” Without the stipend and tuition waiver, you can’t cover even the first semester.',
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
    chair:tr('Ask the chair for a teaching position','找系主任争取一个助教岗'),
    lab:tr(`Ask ${prof(advisor)} about another grant`,`问问 ${prof(advisor)} 有没有其他项目经费`),
    release:[tr('Let this place go','放弃这个名额'),elsewhere],
  },school.name);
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
    if(objectiveRun(s)) return local(({
      question:[' You reopen the problem you promised to solve.',' 你翻出了申请时夸口要解的那道题。'],
      build:[' You draw the first screen of that tool you pitched.',' 你画出申请里那个工具的第一个界面。'],
      teach:[' You name the course you once promised to teach.',' 你给申请时想教的那门课起了名字。'],
    })[s.journey.pages.find(x=>x.kind==='motivation')?.choice]);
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
  const favorite=dream?'★ '+dream.name+' · '+t(p.dreamResult):'';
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
    return school.name+' · '+t(status)+reaction(s,p,status==='admitted',status==='waitlisted');
  }
  const tally=/^\d+,\d+,\d+$/.test(p.result)?p.result.split(',').map(Number):
    ['admitted','waitlisted','rejected'].map(status=>s.applications.filter(a=>a.opened && a.status===status).length);
  const [yes,wait,no]=tally;
  if(favorite) return favorite+tr(`. Total · ${yes} admitted, ${wait} waitlisted, ${no} rejected.`,
    `。合计录取 ${yes} 所，候补 ${wait} 所，拒信 ${no} 封。`);
  return tr(`${yes} admitted · ${wait} waitlisted · ${no} rejected`,`录取 ${yes} 所，候补 ${wait} 所，拒信 ${no} 封。`)+reaction(s,p,yes,wait);
}
