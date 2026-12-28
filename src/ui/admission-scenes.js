import { backgrounds, schools, topics } from '../data/catalog.js';
import { origin,countryNames } from '../data/tradition.js';
import { origins, personalFile } from '../data/nightline.js';
import { lastName } from '../engine/state.js';
import { shortlist } from '../engine/story.js';
import { t } from '../i18n/index.js';
import { money } from './helpers.js';
import { tr, local, chapter, prof } from './reader-text.js';

// The first reader of the statement knows the applicant's old life. They
// don't know the admissions results, the family file or the committee's odds.
const comments={
  undergrad:{
    note:['“Hang on. Your whole thesis is down here on page four?”','“等一下，你的毕业论文怎么放到第四页才讲？”'],
    edit:['Your thesis makes page one. Your childhood goes.', '毕业论文挪到了第一页。“从小就”那段没了。'],
  },
  masters:{
    note:['“Didn’t we edit this paragraph two years ago for your master’s?”','“这段咱俩是不是改过？两年前，你申硕士那会儿。”'],
    edit:['They find the old file. Same opening. Same typo.', '朋友翻出两年前的文档。开头一模一样，连拼写错误都还在。'],
  },
  industry:{
    note:['“Change ‘we’ to ‘I’ here. You were the only one up that night.”','“这儿把‘我们’改成‘我’吧。上线那天晚上就你一个人没睡。”'],
    edit:['They put your name back on three things you did.', '有三件你一个人做完的事，朋友都帮你把“们”字删了。'],
  },
  theory:{
    note:['“I believe you love this problem. You can cut the half page of proof.”','“我信你喜欢这道题。后面半页证明就不用附了吧。”'],
    edit:['The proof goes. In the margin, “Tell me how you thought of it.”', '证明删了。旁边留了行小字，“讲讲你当时怎么想到的。”'],
  },
  changer:{
    note:['“Try ‘interdisciplinary’ instead of ‘starting over.’”','“要不把‘从头再来’换成‘跨学科’？”'],
    edit:['Your old job moves from a footnote to the opening paragraph.', '朋友把你上一份工作从脚注挪到了第一段。'],
  },
};

function identity(s) {
  const {background,international,topic,whyHere}=s.player.profile;
  const home=origin(s);
  const from=home && home!=='other'?local(countryNames[home]):'';
  const path=international?[tr('International','国际生'),from].filter(Boolean).join(' · '):tr('U.S. citizen','美国籍');
  const cash=money(s.player.stats.money);
  const bio=[t(backgrounds[background]?.name),path,t(topics[topic]),tr(cash+' on hand','手头 '+cash)];
  const motive=whyHere==='visa'?tr('I want to stay in the U.S. A PhD would buy me time.','我想留在美国。读博可以多争取几年。'):
    whyHere==='stuck'?tr('I don’t really have a plan. I figured I’d apply and see.','我也没想好。先申请看看吧。'):
    local(personalFile.whyHere[whyHere]);
  return bio.join(' · ')+'\n'+(motive?'“'+motive+'”':local(origins[background]));
}

function writerLabel(s,writer) {
  const name=lastName(writer.name);
  let title=t(writer.relation),note=t(writer.note);
  switch(writer.relation) {
    case 'undergraduate thesis advisor':
      title=tr('thesis advisor','本科毕业论文导师');
      note=tr('Remembers exactly where you got stuck in March.','还记得你三月份卡在哪一步。');
      break;
    case 'course professor (large lecture)':
      title=tr('lecturer','大课老师');
      note=tr('Will promptly confirm your grade and attendance.','能很快证明你的成绩和出勤。');
      break;
    case 'thesis advisor':
      note=tr('Checked every proof twice. Can say a lot in a few lines.','每个证明都检查了两遍。信写得短，句句有分量。');
      break;
    case 'co-author on the workshop paper':
      // A workshop draft can predate the applicant's first publication.
      title=s.player.profile.publications==='yes'?tr('workshop coauthor','合写论文的搭档'):tr('coauthor on a draft','一起写过初稿的搭档');
      note=tr('Knows the result, and whose idea it was.','知道结果，也知道主意是谁出的。');
      break;
    case 'a famous professor whose class you took':
      title=tr('famous professor','上过课的名教授');
      note=tr('Everyone knows the name. All they know is your grade.','谁都认识这位教授。教授只记得你的分数。');
      break;
    case 'the professor whose lab you volunteered in':
      title=tr('lab supervisor','带你做研究的教授');
      note=tr('You worked evenings for free for eight months.','下班后去实验室白干了八个月。简历上只占一行。');
      break;
    case 'online-course instructor':
      title=tr('online instructor','网课讲师');
      note=tr('Genuinely enthusiastic. Knows it won’t count for much.','热情是真的。也知道自己的话分量不大。');
      break;
    case 'research scientist on your team':
      title=tr('team scientist','组里的研究员');
      note=tr('Has a PhD and papers. Knows what committees read for.','读过博，发过论文，知道评委想看什么。');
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
      note=tr('One seminar. One very good final project.','一门研讨课，一个做得很漂亮的期末项目。');
      break;
    case 'visiting professor you worked with':
      title=tr('visiting professor','访问教授');
      note=tr('A name they know. Currently six time zones away.','叫得响的名字。现在隔着半个地球，很难联系。');
      break;
  }
  return [name+' · '+title,note];
}

export function preparationView(s,{kind,options}) {
  if(kind==='route') {
    const second=!!s.flags.secondCycle;
    const title=second?tr('“Welcome back.”','“欢迎回来。”'):s.player.name;
    const body=second?tr('Your old password still works. Your letters are on file. Which six schools this time?',
      '去年的密码还能用。推荐信也都在。这回投哪六所？'):
      identity(s)+'\n'+tr('You can apply to six schools. What matters most?','能投六所学校。你最在意什么？');
    return chapter('file',title,body,{
      topic:tr('Find advisors in my field','优先找研究方向相近的导师'),
      rent:tr('Put rent and funding first','先算津贴够不够付房租'),
    },second?tr('Second attempt','第二次机会'):tr('You drew','这一局，你是'));
  }
  if(kind==='statement') {
    const comment=local(comments[s.player.profile.background]?.note);
    return chapter('lab',tr('Four pages. They want two.','写了四页，只收两页。'),
      tr('A friend left one comment. '+comment+' What will you do tonight?',
        '朋友留了条批注。'+comment+'今晚先做什么？'),{
        specific:tr('Read the lab’s papers. Open with a question.','读意向导师的论文，把开头改成研究问题'),
        friend:tr('Give my friend editing access','给朋友开编辑权限，删掉套话'),
        reread:tr('Read it aloud. Leave time to chase letters.','自己顺一遍，留点时间催推荐信'),
      },tr('Statement of purpose','个人陈述'));
  }
  if(kind==='writer') return chapter('lab',tr('One last letter','还差一封推荐信'),
    tr('Two people said yes. You won’t get to read any of these letters. Who do you ask for the third?',
      '两个人已经点头了。信写好直接寄给学校，你看不到。第三封请谁写？'),
    Object.fromEntries(options.map(({id,detail})=>[id,writerLabel(s,detail)])),tr('References','推荐人'));
}

// Recreate the public shortlist, never the applications that happened to
// survive it. The route itself is bookmarked even before the forms are sent.
function listReceipt(s,choice) {
  const list=shortlist(s,choice);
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
  if(p.kind==='statement' && !p.value) return ({
    specific:tr('The first sentence now ends in a question mark.','第一句现在以问号结尾。'),
    friend:local(comments[s.player.profile.background]?.edit),
    reread:tr('Two apologies in one reminder. You take one out.','催信草稿里有两个“实在不好意思”。你删了一个。'),
  })[p.choice];
  if(!p.value) return p.kind==='route'?listReceipt(s,p.choice):'';
  const fee=p.paid?tr(money(p.paid)+' in fees.', '申请费共 '+money(p.paid)+'。'):tr('Fees waived.','费用全免。');
  const sent=tr(p.value+(p.value===1?' application sent. ':' applications sent. '),'寄出 '+p.value+' 份申请。')+fee;
  const writer=p.kind==='writer' && s.prep?.letters.find(l=>l.asked && l.id===p.choice);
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
  if(p.value===1) {
    const status=p.result || s.applications.find(a=>a.schoolId===p.ref)?.status;
    const school=schools.find(a=>a.id===p.ref);
    if(!school || !status) return '';
    return school.name+' · '+t(status)+reaction(s,p,status==='admitted',status==='waitlisted');
  }
  const tally=/^\d+,\d+,\d+$/.test(p.result)?p.result.split(',').map(Number):
    ['admitted','waitlisted','rejected'].map(status=>s.applications.filter(a=>a.opened && a.status===status).length);
  const [yes,wait,no]=tally;
  return tr(`${yes} admitted · ${wait} waitlisted · ${no} rejected`,`录取 ${yes} 所，候补 ${wait} 所，拒信 ${no} 封。`)+reaction(s,p,yes,wait);
}
