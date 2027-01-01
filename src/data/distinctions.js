// A distinction belongs to this version of this life. Read the receipts on
// each visit, including on an old desktop save. Nothing to roll or to undo.
import { plans, slots } from './agenda.js';
import { calendarOf, monthOf } from './calendar.js';
import { totalCites } from './degree.js';
import { sealedPaper, verdicts } from './story.js';
import { timelineFor, venueById } from './venues.js';

const same=text=>[text,text];
const won=f=>verdicts.has(f?.outcome) && !f.outcome.endsWith('Reject');
const kept=a=>a.result==='done' || a.result==='short';
const crossed=(pages,first,second)=>pages.some((p,i)=>first(p) && pages.some((q,j)=>j>i && second(q,p)));

// Count editions of the meeting, not years on the submit button. In
// particular, the spring and fall rounds can feed the same proceedings.
function residency(s,winners) {
  const editions=new Map();
  for(const file of winners) {
    const v=venueById[file.venueId];
    if(v?.tier!==1 || !v.conference || !Number.isInteger(file.month) || file.month<0) continue;
    const m=timelineFor(v,file.month,monthOf).conference;
    if(!editions.has(v)) editions.set(v,new Set());
    editions.get(v).add(calendarOf(m,s).year);
  }
  for(const [v,years] of editions) {
    for(const y of [...years].sort((a,b)=>a-b)) {
      if(years.has(y+1) && years.has(y+2)) return v.name+' · '+[y,y+1,y+2].join(' / ');
    }
  }
}

function papers(s,add) {
  // The engine can already know the verdict while its envelope is sealed.
  // Exclude the exact attempts even when comparing the state *before* opening.
  const hidden=sealedPaper(s)?s.story.mail.letters:[];
  const files=(s.projects||[]).filter(p=>!p.prior && ['main','side'].includes(p.kind))
    .map(p=>p.submissionHistory?.filter((_,i)=>!hidden.some(h=>h.id===p.id && h.attempt===i+1))||[]);
  const winners=files.map(attempts=>attempts.find(won)).filter(Boolean);
  const streak=residency(s,winners);
  if(streak) add('resident','laurel',95,['Season ticket','年卡用户'],
    ['You type the first three letters. Your browser offers three different years.',
      '投稿网址刚敲三个字母，浏览器已经列出了往届大会。'],same(streak));
  const sealedWins=hidden.filter(h=>won(s.projects?.find(p=>p.id===h.id)?.submissionHistory?.[h.attempt-1])).length;
  const lead=s.counts?.accepted==null?winners.length:Math.max(0,s.counts.accepted-sealedWins);
  const paperCount=n=>[n+' first-author papers accepted','主导论文录用满 '+n+' 篇'];
  if(lead>=5) add('appendix','paper',82,['See attached','详见附件'],
    ['The application has four boxes for publications. You’ve always liked this form.',
      '网申只留了四行。这是你头一回嫌表格短。'],paperCount(5));
  if(lead>=3) add('trilogy','paper',46,['A trilogy','三部曲'],
    ['You open the other two PDFs to see how you spelled your department.',
      '填单位英文名时，你把前两篇翻出来看了看。两种写法。'],paperCount(3));
  if(files.some(a=>a.some(won) && a.filter(f=>f.outcome?.endsWith('Reject')).length>=2))
    add('thirdTime','paper',55,['Final, really','真·最终版'],
      ['For once you get to leave the filename alone.','这回文件名末尾的 final，终于用对了一次。'],
      ['Accepted after at least two rejections','同一篇稿子被拒至少两次后录用']);

  const cites=totalCites(s),count=n=>['Reached '+n+' citations on Gaggle Scholar','Gaggle Scholar 被引达到 '+n+' 次'];
  if(cites>=100) add('hundred','bars',88,['Three digits','破百'],
    ['You save the screenshot in case they merge any duplicates.',
      '怕明天系统剔除重复引用，你先截了一张图。'],count(100));
  if(cites>=42) add('answer','bars',67,['42','四十二'],
    ['You have the answer. The chair would still like to know the question.',
      '答案有了。主席说，再讲讲你的研究问题。'],count(42));
  if(cites>=10) add('double','bars',30,['Cited by 10','两位数'],
    ['You close the tab. You open the tab. Both digits are still there.',
      '关掉网页，又从历史记录里点进去看了一眼。'],count(10));
}

function network(s,pages,blocks,add) {
  const contacts=(s.contacts||[]).filter(c=>c.id);
  const people=new Map(contacts.map(c=>[c.id,c]));
  const seen=pages.filter(p=>p.kind==='sighting' && p.ref);
  const contact=seen.find(p=>p.choice==='ask' && p.value===2 && contacts.some(c=>c.name===p.ref));
  const answer=seen.find(p=>p.choice==='ask' && p.value===1);
  const photo=seen.find(p=>p.choice==='photo');
  if(contact) add('personal','star',100,['Figure 3','图三那个点'],
    ['You’ve typed that name into a bibliography a hundred times. Today it goes in the “To” field.',
      '这个名字在参考文献里敲过好多次。头一回填进收件人那一栏。'],
    [contact.ref+' · swapped contact info',contact.ref+' · 留了联系方式']);
  if(answer) add('oneLine','bubble',75,['Office seconds','答疑十秒'],
    ['You write down the answer. Then you write down who told you, in case your PI asks.',
      '先掏手机把那句话记下来，再去群里说碰见了谁。'],same(answer.ref));
  if(photo) add('photo','camera',74,['Related work','本人及相关工作'],
    ['A very good photo of the two of you looking at somebody else’s camera.',
      '给组里发了原图。怕大家认错，补了一句，“旁边那个是我。”'],same(photo.ref));

  const credit=pages.find(p=>p.kind==='byline' && p.choice==='yes' && p.result==='published');
  const who=people.get(credit?.ref)?.name;
  if(credit) add('etAl','pen',94,['Et al.','等人里的等'],
    ['The line of code was shorter than the author list.',
      '把六个人名敲一遍，比当时写那行代码还费事。'],
    who?[who+' · coauthor','合作署名 · '+who]:['A small favor earned a byline','举手之劳换来一次合作署名']);
  const joint=pages.find(p=>p.kind==='joint' && p.choice==='paper' && p.papers===0);
  if(joint && s.counts?.collabPapers) add('middle','pen',65,['In the middle','合作论文抢先一步'],
    ['Your own draft is still anonymous. Their PDF has your name on it.',
      '自己的稿子还在匿名评审。合作那篇已经能搜到你的名字了。'],
    ['Coauthored a paper before your first lead acceptance','有合作论文时，主导论文还没中']);
  const work=pages.find(p=>p.ref && people.has(p.ref) && (p.kind==='joint' && p.choice==='paper' || p===credit) &&
    blocks.some(a=>a.id==='exchange' && a.ref===p.ref && Math.floor(a.week/4)<p.month));
  if(work) add('correspondence','mail',90,['Re: Re: Re:','回复：回复：回复'],
    ['The subject is still “Quick question.” The attachment has both your names on it.',
      '邮件标题还是「一点小问题」。附件里已经有了两个人的名字。'],
    same(people.get(work.ref).name));
  const professor=pages.find(p=>p.kind==='course' && p.choice==='office' && p.ref && people.get(p.ref)?.kind==='prof' &&
    pages.some(q=>q.kind==='committee' && q.choice==='ally' && q.result===p.ref && q.month>=p.month));
  if(professor) add('office','bubble',79,['Office hours','答疑续杯'],
    ['Last time you went in with one question. This time they bring a list.',
      '上次你揣着一道题去找老师。这回老师带了一页纸来找你。'],
    [people.get(professor.ref).name+' · now on your committee',people.get(professor.ref).name+' · 从任课老师到委员']);

  // A hallway conversation, a name in Contacts and a photo are three
  // different things. Repeated encounters count once, even after they fade.
  const met=new Set(contacts.filter(c=>['poster','conference'].includes(c.where)).map(c=>c.id));
  for(const p of pages) if(p.kind==='mixer' && ['question','dataset','tour'].includes(p.choice) &&
      people.has(p.ref)) met.add(p.ref);
  if(met.size>=3) add('lanyard','people',60,['Badge optional','不用看胸牌'],
    ['Someone waves across the lobby. You risk waving back.',
      '隔着大堂有人冲你挥手。这回你没先往身后看。'],
    [met.size+' different conference contacts','在会场认识了 '+met.size+' 位联系人']);
  if(s.conferenceConnections>=12) add('hallPass','bubble',48,['Next session?','下一场在哪'],
    ['You know exactly where the good coffee is. You are less sure about Room B.',
      '哪台咖啡机不用排队你门儿清。B 厅在哪儿来着？'],
    [s.conferenceConnections+' conference conversations','累计在会场聊了 '+s.conferenceConnections+' 次']);
}

function nights(pages,blocks,add) {
  // Consecutive crunch bookings are forbidden. A completed evening writing
  // slot can bridge two of them. A cancellation or a day off breaks the run.
  const late=blocks.filter(a=>a.id==='crunch' || a.id==='paper' && slots[a.slot]==='19:00');
  const streak=late.some((a,i)=>i>=2 && a.week===late[i-2].week+2 &&
    late.slice(i-2,i+1).some(b=>b.id==='crunch'));
  if(streak) add('nightTrain','moon',86,['Night classes','夜大连读'],
    ['You know which vending machine takes cards after midnight.',
      '自动售货机凌晨补货，课表上没有，你知道。'],
    ['Worked late for three weeks, including a crunch week','连续三周熬夜，其中一周熬夜冲论文']);
  if(late.some(a=>a.id==='crunch') || pages.some(p=>p.kind==='term' && p.choice==='sprint' && p.result==='alone'))
    add('twoAM','moon',45,['2 AM','凌晨两点'],
      ['The motion sensor needs a little wave every twenty minutes. You’re on good terms.',
        '隔一会儿就得跟感应灯招一下手。今晚它理你的次数最多。'],
      ['Stayed in the lab until 2 a.m.','凌晨两点还在实验室']);
  const holidays=pages.filter(p=>p.kind==='deadline' && p.choice==='work').length;
  if(holidays>=2) add('observed','clock',53,['Observed','法定截稿日'],
    ['The campus ID reader is how you find out it’s a federal holiday.',
      '看门禁调整通知才知道，原来又放假了。'],
    [holidays+' holidays spent submitting papers','赶稿过了 '+holidays+' 个节']);
  if(pages.some(p=>p.kind==='term' && p.choice==='sprint' && p.result==='printer') &&
     pages.some(p=>p.kind==='key' && p.choice==='open'))
    add('facilities','key',81,['Key staff','人形门禁'],
      ['Your advisor has two data points now. You live here.',
        '两次抽查全命中。导师估计你就住这儿。'],
      ['Sunday at the printer · 11:47 pm at the door','周日偶遇打印登机牌 · 深夜替导师开门']);
  if(pages.some(p=>p.kind==='nextPaper' && p.result==='overruled'))
    add('minutes','pen',41,['Unanimous','全票通过'],
      ['You check the minutes to find out what you volunteered for.',
        '收到会议纪要，你才知道自己还挺主动。'],
      ['Your advisor answered for you','下一篇做什么，导师替你答了']);
}

function home(s,pages,blocks,add) {
  const times=id=>blocks.filter(a=>a.id===id).length;
  if(times('storytime')>=2) add('bedtime','paper',83,['Read it again','原稿重投'],
    ['You skip one word. Your youngest reviewer immediately spots it.',
      '想少念一句早点睡。小评审说，漏了一句。'],
    ['Read your child two bedtime stories','陪孩子读了两回故事']);
  if(times('parentcall')>=3) add('tomato','sprout',72,['Field notes','番茄周报'],
    ['You can tell how things are going at home by which pot the camera points at.',
      '到第三次连线，你先问了句，“番茄呢？”'],
    ['Three calls home · balcony garden','和爸妈聊了三回 · 阳台那盆番茄']);
  if(times('distance')>=2) add('credits','camera',66,['Still there?','你挂吧'],
    ['The movie ended a while ago. You’re both listening to the other person type.',
      '字幕都走完了。耳机里是对方敲键盘的声音。'],
    ['Two long-distance movie dates','异地一起看了两场电影']);
  const pay=pages.find(p=>p.kind==='payday' && p.key==='paycheck');
  const settled=(key,choices)=>pages.some(p=>p.kind==='payday' && p.key===key &&
    choices.includes(p.choice) && p.month>pay.month);
  if(pay?.choice==='company' && settled('invoice',['fix','boundary']))
    add('cable','plug',76,['Root cause','先看线'],
      ['You can finally close the family IT ticket. It’s still pinned in the group chat.',
        '家里那台收银机修好了。你在群里的备注还叫「技术」。'],
      ['Family business · loose cable','家里的店 · 线没插紧']);
  if(pay?.choice==='send' && settled('wire',['ticket']))
    add('return','mail',77,['Round trip','往返'],
      ['You sent it home for the washing machine. It came back marked “plane ticket.”',
        '你往家里汇的钱，兜了一圈，又变成了催你回家的机票钱。'],
      ['Five transfers out · $150 back','往家汇了五次 · 收到机票钱 $150']);
  if(pay?.choice==='advance' && settled('repayment',['honest']))
    add('sofa','house',74,['One more summer','再坐一年'],
      ['You get to keep the money. They get to keep the old sofa.',
        '他们说沙发还好着呢。你知道坐哪一头会陷下去。'],
      ['Your family forgave the $760 loan','家里说那 $760 不用还了']);
  const orders=s.journey?.purchases||[];
  if(orders.some(o=>o.id==='print')) add('pencil','mail',69,['Underlined','铅笔划的'],
    ['Someone at home can open straight to the important line.',
      '寄回家的那本，整篇只划了一个重点。'],
    ['Sent a copy home with your name underlined','在名字下面划线，寄了一本回家']);
  const dinners=orders.filter(o=>o.id==='bowl').length;
  if(dinners>=5) add('regular','bowl',52,['The usual','老样子'],
    ['Your department still needs your student ID. The noodle place knows your order.',
      '学院还得报学号。面馆推门就行。'],
    [dinners+' bowls at the same place','常去的那家面馆 · '+dinners+' 碗']);
  if(crossed(pages,p=>p.kind==='circle' && p.key==='spare' && p.choice==='key' && p.ref,
      (q,p)=>q.kind==='circle' && q.key==='lastBus' && q.choice==='listen' && q.ref===p.ref))
    add('lastBus','key',92,['Emergency use','紧急情况'],
      ['You once agreed that missing the last bus counted as an emergency. Tonight you walk home together.',
        '交换钥匙那天说过，错过末班车也算紧急情况。真错过了，你俩慢慢走。'],
      ['Spare keys · same friend, years later','从交换备用钥匙，到一起错过末班车']);
  if(crossed(pages,p=>p.kind==='circle' && p.key==='soup' && p.choice==='trade' && p.ref,
      (q,p)=>q.kind==='circle' && q.key==='lastBus' && q.choice==='read' && q.ref===p.ref))
    add('swap','people',80,['Two reviewers','互审小组'],
      ['Two people now know why you opened with slide six.',
        '为什么第六页要挪到最前面，世界上有两个人知道。'],
      ['Rehearsed together · later edited their résumé','一起练过报告，又帮同一位朋友改简历']);
  if(crossed(pages,p=>p.kind==='flatmate' && p.key==='keys' && p.result==='owed' && p.ref,
      (q,p)=>q.kind==='flatmate' && q.key==='favor' && ['dinner','laundry'].includes(q.choice) && q.ref===p.ref))
    add('fridge','house',71,['Paid in full','冰箱清账'],
      ['The IOU on the fridge comes down. The magnet stays exactly where it was.',
        '冰箱上那张「欠你一次」撕了，磁铁还吸在原来的位置。'],
      ['Came back with the key · roommate returned the favor','回去给室友开过门，后来人情还上了']);
  if(pages.some(p=>p.kind==='flatmate' && p.key==='guest' && p.choice==='split'))
    add('toothbrush','house',58,['Plus one','第三位租客'],
      ['The third toothbrush is finally paying rent.',
        '那位隔三差五住进来的客人，终于也开始分摊账单了。'],
      ['Roommate’s guest · $18','室友的常客 · 分摊 $18']);
}

// Keep a few actual desktop easter eggs on the same shelf, without pulling
// in account-wide achievements earned by somebody else in a different life.
function desktop(ids,add) {
  const has=id=>ids?.includes(id);
  if(has('plasticdevotion') || has('waterit')) {
    const n=has('plasticdevotion')?30:12;
    add('plant','sprout',70,['Control group','对照组'],
      ['No new leaves. No dead leaves. Excellent reproducibility.',
        '没长新叶，也没掉叶。重复性好得令人羡慕。'],
      ['Watered the plastic plant '+n+' times','给塑料盆栽浇了 '+n+' 次水']);
  }
  if(has('thechair')) add('chair','house',64,['A shared position','联合培养'],
    ['You’ve never met the person who lowers it. You know roughly how tall they are.',
      '没见过那位调低椅子的人，身高倒是有个数了。'],
    ['Raised the chair 15 times','把椅子调高了 15 次']);
  if(has('theyogurt')) add('yogurt','bowl',49,['Lab culture','菌群管理'],
    ['It had a name. It needed a date.','写了名字。没写哪一年的。'],
    ['Threw out the lab fridge yogurt','扔掉了冰箱里那盒酸奶']);
  if(has('draftsfolder')) add('drafts','mail',56,['Drafts (4)','草稿箱（4）'],
    ['Four emails. All of them still editable.','四封消息。好在每一封都还可以改。'],
    ['Wrote four messages without sending them','写了四封没发出去的消息']);
  if(has('rolodex')) add('rolodex','people',39,['A small field','圈子很小'],
    ['Your list of people to exclude as reviewers is getting longer.',
      '投稿系统里，要回避的审稿人越来越多了。'],
    ['Kept in touch with five people outside your lab','同时和五位组外同行保持联系']);
}

function earned(s) {
  const rows=[];
  const add=(id,icon,priority,title,body,proof)=>rows.push({id,icon,title,body,proof,priority});
  const pages=s.journey?.pages||[],blocks=plans(s).filter(kept);
  papers(s,add);
  network(s,pages,blocks,add);
  nights(pages,blocks,add);
  home(s,pages,blocks,add);
  desktop(s.achievements,add);
  return rows.sort((a,b)=>b.priority-a.priority);
}

export function distinctions(s) {
  return !s || sealedPaper(s)?[]:earned(s);
}

// A load, a replay and a backwards or sideways jump are not unlocks.
export function newDistinctions(before,s) {
  if(!s || !before || before.seed!==s.seed || s.month<before.month || before.journey?.reconstructing ||
     s.journey?.reconstructing || sealedPaper(s)) return [];
  const prior=before.journey?.pages||[],now=s.journey?.pages||[];
  if(prior.length>now.length || prior.some((p,i)=>{
    const n=now[i];
    return p.kind!==n.kind || p.key!==n.key || p.month!==n.month || p.choice!==n.choice;
  })) return [];
  const known=new Set(earned(before).map(b=>b.id));
  return earned(s).filter(b=>!known.has(b.id));
}
