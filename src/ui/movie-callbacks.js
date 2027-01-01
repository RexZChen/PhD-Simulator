import { revealedPapers } from '../data/album.js';
import { sealedPaper } from '../data/story.js';
import { blockBudget } from '../data/transport.js';
import { cities } from '../data/conference.js';
import { t } from '../i18n/index.js';
import { local } from './reader-text.js';

// A line can have a second or third beat in a different shot. No beat is
// scheduled. If the player skips the setup, the callback never plays.
const bits=[
  [
    ['meeting','Your PI draws a box labeled “future work.”','导师画了个框，写上「以后再做」。'],
    ['write','You put the box in the limitations section.','你把「以后再做」写进了论文局限。'],
    ['meeting','“Future work.” Your PI checks the date. “Now?”','导师指着「以后再做」。问现在算以后吗。'],
  ],[
    ['meeting','Your PI says to let the data speak.','导师说，让数据自己说话。'],
    ['lab','The data would like a lawyer present.','数据要求律师到场。'],
  ],[
    ['meeting','“One slide next time.” You write down “one.”','“下次就一页。”你给「一」画了圈。'],
    ['meeting','One slide. Forty-three animations.','真的就一页。点了四十三次下一步。'],
    ['meeting','The new rule is one slide, PDF only.','新规矩，限一页，必须交 PDF。'],
  ],[
    ['meeting','The PI asks who wrote this note. Nobody bites.','导师问这行批注谁写的。全屋装死。'],
    ['meeting','Version history says it was the PI.','翻了修改记录。批注是导师自己写的。'],
  ],[
    ['meeting','“We should grab coffee.” You open a calendar.','导师说改天喝咖啡。你当场打开日历。'],
    ['phone','Three calendar links. Still no coffee.','互发了三个约时间的链接。咖啡还没喝上。'],
    ['meeting','You meet over coffee. Both brought their own.','咖啡终于约上了。各自带了一杯。'],
  ],[
    ['meeting','“Would you bet your stipend on this?”','“敢拿你一个月的工资赌吗？”'],
    ['meeting','You offer to bet your parking permit instead.','你还了个价。赌一张学校停车证。'],
  ],[
    ['meeting','Someone writes “easy” on the board.','白板上多了一行字，「这个简单」。'],
    ['lab','The easy part has its own directory now.','「这个简单」已经单独建了个文件夹。'],
    ['meeting','The easy part gets a whole lab meeting.','这次组会专门讲「这个简单」。'],
  ],[
    ['meeting','“Pretend I know nothing.” Dangerous prompt.','导师说，「假设我什么都不懂。」'],
    ['meeting','“You can skip that.” So much for pretending.','你刚开始讲，导师说「这个我知道」。'],
  ],[
    ['meeting','Your PI saves a photo of the whiteboard.','导师给写满字的白板拍了张照。'],
    ['phone','“Can you read my handwriting?” Photo attached.','导师发来白板照片。问自己写的什么。'],
  ],[
    ['group','Nobody brought a dongle. The lab owns nine.','组里九个转接头，今天一个都没来。'],
    ['group','Eleven dongles today. No HDMI cable.','今天来了十一个转接头。没带线。'],
  ],[
    ['group','You’re in charge of snacks. You have no snacks.','组会零食轮到你带。你手里只有一块饼干。'],
    ['group','You score a ride to the store. Snacks for 200.','你找到个能蹭车去超市的同门。零食有救了。'],
  ],[
    ['advisor','“Let’s keep this between us.” You lean in.','导师说，这事咱俩知道就行。你凑近了点。'],
    ['advisor','The secret was a working printer on four.','秘密是四楼有台能用的打印机。'],
  ],[
    ['advisor','“Do you have five minutes?” You sit down.','导师问有五分钟吗。你坐下了。'],
    ['walk','Your PI owes you fifty-five minutes.','导师的五分钟用了一小时。还欠你五十五分。'],
  ],[
    ['walk','You start timing the walk to the lab.','你决定测一下走到实验室要几分钟。'],
    ['walk','Trial two. Same route. No free pizza this time.','第二次走同一条路。今天没人发披萨。'],
    ['walk','You report the median. And the pizza outlier.','报了个中位数。领披萨那次单列。'],
  ],[
    ['walk','A campus tour mistakes you for faculty.','参观团把你当成了老师。'],
    ['walk','Same tour guide. Now you’re a cautionary tale.','又是那个导游。这回拿你劝人别熬夜。'],
  ],[
    ['rest','You set one alarm for 7 and another for 7:05.','闹钟设了七点。保险起见又加了七点零五。'],
    ['rest','You add 7:10 to the committee.','闹钟委员会新增一名委员，七点十分。'],
    ['rest','The committee votes to reconvene at ten.','闹钟委员会一致通过，十点再议。'],
  ],[
    ['rest','A great idea. You type one word as a reminder.','想到个好点子。怕忘，记了个关键词。'],
    ['phone','Your note says “obviously.”','翻出那个关键词。上面写着「显然」。'],
  ],[
    ['rest','The lab group chat is now muted for 8 hours.','实验室群，免打扰八小时。'],
    ['rest','You renew the eight-hour grant.','八小时免打扰到期。顺手续上。'],
  ],[
    ['rest','You get a second pillow for your neck.','给脖子多备了个枕头。'],
    ['rest','The second pillow is holding up the laptop.','第二个枕头现在垫着电脑。'],
  ],[
    ['phone','A relative asks when you’ll graduate. Typing…','亲戚问你啥时候毕业。你开始打字。'],
    ['phone','You send a photo of campus. Nice trees.','最后发了张校园照。你看这树多好看。'],
    ['phone','“By the time the leaves turn?”','亲戚回了。说树叶黄之前能毕业吗？'],
  ],[
    ['phone','The group chat needs a name. You make a poll.','实验室群要改名。你发起了投票。'],
    ['phone','“Untitled group” wins by a landslide.','「未命名群聊」高票当选。'],
  ],[
    ['meal','You promise to cook together next week.','说好了，下周自己做饭。'],
    ['meal','You two made it as far as the grocery list.','上次说要做饭。目前进度，菜谱已收藏。'],
  ],[
    ['write','You leave yourself a note. “Fix this later.”','你给自己留了行批注，「回头再改」。'],
    ['write','“Later” left you no forwarding address.','又看到「回头再改」。你把头转了回去。'],
  ],[
    ['lab','One run takes six hours. Better start now.','跑一次要六小时。你赶紧按了开始。'],
    ['lab','Six hours of output. Where did you save it?','那轮跑了六小时。你找了半天保存的文件。'],
  ],
];


// Separate the private conversation from the public update. These all
// run on a regular lab day, never in the middle of an exam or a booking.
const smallTalk={
  advisor:[
    ['“How are you?” You start sharing your screen.','导师问你还好吗。你下意识开始共享屏幕。'],
    ['Your PI asks about sleep. You round up.','导师问你每天睡多久。你往上取了个整。'],
    ['“What do YOU think?” That was your question.','“你自己怎么想？”这正是你准备问的。'],
    ['“Off the record.” You put the pen down.','“这句别写进纪要。”你把笔放下。'],
    ['“Good.” You write that down verbatim.','导师说「挺好」。你一字不落地记下了。'],
    ['Your PI offers advice. You ask which part first.','导师一连提了五件事。你问先做哪一件。'],
    ['You ask what “soon” means in business days.','你斗胆问了一句，「尽快」是几个工作日？'],
    ['Your PI is late. You edit the agenda again.','导师迟到了。正好再删两条汇报内容。'],
    ['“Did you try the obvious thing?” Which one?','“最简单的办法试过没？”你等导师举例。'],
    ['Both of you brought the same paper. Relief.','你俩掏出了同一篇论文。省下五分钟。'],
    ['You start with the question this time.','这回你先把最想问的那句说了。'],
    ['“Take your time.” You ask for a date anyway.','“慢慢来。”你还是问了个具体日期。'],
  ],
  group:[
    ['The first slide says 1/74. Someone audibly sighs.','第一页右下角写着 1/74。有人叹出了声。'],
    ['“Any questions?” The person by the door freezes.','“还有问题吗？”门口那位停住了。'],
    ['Someone shares their screen. It’s this meeting.','有人共享了屏幕。屏幕里也是这场组会。'],
    ['The laser pointer works. Nobody touch anything.','翻页笔能用。谁都别动。'],
    ['The speaker skipped to backup slide 32.','报告人翻到备用页。第三十二张。'],
    ['Someone asks if the axis starts at zero.','后排有人问，纵轴是从零开始的吗？'],
    ['The talk is over. The pizza hasn’t arrived.','报告讲完了。披萨还在路上。'],
    ['Nobody wants to go first. You go first.','没人想第一个讲。你来吧。'],
    ['You explain last week’s work in this week’s font.','上周的进展换了个字体，接着讲。'],
    ['The demo works until you say “as you can see.”','演示本来挺顺。直到你说「大家可以看到」。'],
    ['They ask for the link. You drop it in chat.','有人要论文链接。你赶紧发到群里。'],
    ['The speaker cites you. Well, your slide template.','台上引用了你的成果。幻灯片模板。'],
  ],
  rest:[
    ['You let the laundry finish without supervision.','洗衣机脱水。你先躺着，不陪它转了。'],
    ['You remember the answer as you fall asleep.','刚要睡着，想起下午那题怎么答了。'],
    ['An hour free. You spend it horizontally.','空出一小时。横着用。'],
    ['You put the phone just out of reach.','手机往远处挪一点。要拿就得先起来。'],
    ['Downstairs, someone’s defending a drum solo.','楼下练鼓。你听得出他快学会了。'],
    ['You pull the quilt over the last bit of daylight.','被子往上一拉。天黑了。'],
    ['This nap has no learning objectives.','这节补觉课不留作业。'],
    ['You hear an email arrive. From the fridge.','又听到邮件提示音了。原来是冰箱。'],
    ['Upstairs, someone’s moving a couch. Again.','楼上又在挪沙发。听着像是往回挪。'],
    ['You try counting sheep. Lose track. Good.','数羊数乱了。正好。'],
    ['You mark the next hour as busy. You are.','日历上这段标了忙。忙着补觉。'],
    ['You wake up before the alarm. Rude.','比闹钟早醒一分钟。亏了。'],
    ['The spare charger has migrated again.','备用充电线放得特别好。好到找不着了。'],
    ['You catch yourself editing an email in your head.','怎么闭着眼睛还在改邮件。'],
  ],
  phone:[
    ['“Can I call?” You’re already on the call.','“方便接电话吗？”你都接了。'],
    ['You send a photo of what counts as lunch.','你发了张午饭照片。对方问主食呢。'],
    ['The voice memo opens with “real quick.” 8:42.','语音开头说简单讲两句。后面还有九条。'],
    ['Someone heard a rumor about free food. Where?','群里说有免费吃的。几楼？'],
    ['You type “No worries.” You have several.','你回了句「没事」。手里有好几件事。'],
    ['“Quick call?” You ask how quick.','“打个电话？”你先问要打多久。'],
    ['You send a thumbs-up. They read it as consent.','你回了个赞。对面问那你几点能来。'],
    ['This could’ve been an email. You’re glad it isn’t.','本来一句话就能发完。好久没听见这声音了。'],
    ['You both say “sorry, go ahead” three times.','“你先说。”“你先说。”来回让了三轮。'],
    ['You move two feet left. Reception returns.','往左挪两步。对方终于听见你了。'],
    ['A friend has news. You sit down for this.','朋友说有个大的。你先找地方坐下。'],
    ['You find a photo from before the PhD. Nice hair.','翻到读博前的合照。头发真多。'],
  ],
  walk:[
    ['The geese have right of way. You know the rule.','前面有鹅。你懂规矩，先让它走。'],
    ['Your steps app thinks you have a job outdoors.','计步软件觉得你今天干的是外勤。'],
    ['Same name, different lot. You keep walking.','这栋楼和停车场同名。上次你去了停车场。'],
    ['The sprinklers start. You discover a faster pace.','草坪开始喷水。你突然能跑了。'],
    ['You spot the campus bus. It spots you too. Bye.','校车来了。校车走了。司机看见你了。'],
    ['You remove one earbud near the crosswalk.','到路口，摘一边耳机。'],
    ['Your old shortcut is a construction site now.','上次抄近路的地方围起来施工了。'],
    ['The crosswalk beeps. You walk to the beat.','过街提示音一响，步子跟着踩上了拍。'],
    ['You think of a better comeback two blocks late.','都走出两条街了，终于想到该怎么回嘴。'],
    ['An empty bench. You seriously consider it.','一张空长椅。你很认真地考虑了一下。'],
  ],
  meal:[
    ['One of you did the math. Rent wins again.','你俩算了下时薪。算到房租就不想算了。'],
    ['You each order a different dish. Research.','一人点一样。扩大样本量。'],
    ['A lab rumor arrives before the food does.','菜还没上，隔壁组的八卦先到了。'],
    ['The hot sauce has a surprisingly long methods note.','辣椒酱瓶子上写了一整面使用方法。'],
    ['Someone brought fruit. You remember vitamins.','同学掏出一个橘子。你才想起还有水果。'],
    ['The receipt asks if you’d like a second receipt.','小票上有个码。扫码能再领一张小票。'],
    ['The last dumpling gets divided with great care.','最后一个饺子，你俩分得特别认真。'],
    ['“Split it?” You turn the calculator sideways.','“平摊？”你把计算器横过来。'],
  ],
  lab:[
    ['You hit Run and notice the missing minus sign.','刚点运行，你就看见了那个漏掉的负号。'],
    ['You open the logs. Start with the red part.','日志打开。先看红字。'],
    ['The baseline is annoyingly good.','最简单的对照方法，强得让人心烦。'],
    ['New machine. Same error. That narrows it down.','换了台机器，报错一样。排除一个嫌疑。'],
    ['You try an example small enough to do by hand.','先找个能手算的例子对一遍。'],
    ['The progress bar moves. You call a witness.','进度条动了。你喊同门过来作证。'],
    ['The first run was a fluke. In which direction?','第一次结果挺意外。得再跑一次才敢高兴。'],
  ],
  write:[
    ['The abstract is down to one “novel.”','摘要里还剩一个「首次」。'],
    ['You add a comma. You take a lap.','在「然而」后面加了个逗号。休息一下。'],
    ['You look up where you put Figure 3.','第三张图去哪了？正文提了它四次。'],
    ['One word spills onto page nine. You negotiate.','第九页只有一个字。你和它商量一下。'],
    ['“We believe.” You stare at the “we.”','写到「我们认为」。先去问问其他人。'],
    ['You find a citation for your least bold claim.','最没争议的那句，倒有四篇参考文献。'],
    ['You delete “clearly.” Better already.','删掉「显然」。这下读着顺多了。'],
  ],
};

// Campus details come from this run only. The meeting can refer to an
// opened letter, never to the engine's unrevealed decision.
function echoes(s,kind) {
  const out=[];
  if(kind==='meeting') {
    const m=s.milestones||{};
    if(m.defense==='pass') out.push(
      ['You almost call the committee back over a comma.','一个逗号，差点又得把答辩委员叫回来。'],
      ['Your PI tries out “Doctor.” You turn around.','导师试着叫了声「博士」。你回头了。']);
    else if(m.scope) {
      out.push(
        ['You pull up the proposal. The PI puts on glasses.','你翻出开题时说好的工作量。导师戴上眼镜。'],
        ['“How do these papers fit?” You draw a timeline.','“几篇论文怎么串？”你先画了条时间轴。'],
        ['You ask which experiment would actually be enough.','你问清楚，补完哪个实验就能收手。'],
        ['You bring last week’s list of things to cut.','你带了张清单。上次说好不用做的都在上面。']);
      if(m.scope.need===4) out.push(
        ['You point to paper four. “This was the add-on.”','你指着第四篇。这篇本来就是加的。']);
    } else if(['pass','conditional'].includes(m.prelim)) out.push(
      ['“Can I propose yet?” You try it out loud.','“我能开题了吗？”你终于问出了口。'],
      ['You pull up the first-author list. No rounding.','你翻出一作论文清单。一篇都不能凑整。'],
      ['You underline “proposed.” Twice.','你在「拟开展」底下画了两条线。'],
      ['The PI asks for the link between the papers.','导师问几篇论文有什么关系。先别说作者。']);
    else out.push(
      ['You ask what the prelim actually covers.','你问预考到底考什么。笔已经准备好了。'],
      ['“How are classes?” You give the course numbers.','“课上得怎么样？”你先报了课程编号。'],
      ['You ask if the committee reads the appendix.','你问预考委员看不看附录。'],
      ['Your PI sounds out your research question.','导师把你的研究问题念了一遍。你也听懵了。']);
    if(s.month>=60 && m.defense!=='pass') out.push(
      ['Your PI draws a hard line under “nice to have.”','导师把「有空可以做」那栏整个划了。'],
      ['Graduation comes up before the first slide.','第一页还没讲，导师先提了毕业。']);
  }
  if(kind==='rest' || kind==='phone') {
    if(s.flags?.cat) out.push(...(kind==='rest'?[
      ['Chair has the pillow. You get the corner.','主任占了枕头。你分到一个角。'],
      ['Chair kneads your ribs until you stop typing.','主任踩上你的肋骨。你终于不打字了。'],
      ['Chair purrs. The laptop fan harmonizes.','主任呼噜一声。电脑风扇跟着和了一声。'],
    ]:[
      ['“Put Chair on.” You turn the camera around.','“我看眼主任。”你把镜头转向猫。'],
      ['You send proof that the cat did eat the draft.','你发了张照片。稿子上的牙印和主任对上了。'],
    ]));
    else if(s.flags?.dog) out.push(...(kind==='rest'?[
      ['Major delivers a leash. Your nap is under review.','大修叼来了牵引绳。午觉得另约时间。'],
      ['Major gets most of the bed by seniority.','大修先上床。按先来后到，你睡边上。'],
      ['You roll over. Major rolls over too.','你翻了个身。大修也翻了个身。'],
    ]:[
      ['“Was that Major?” You hold the phone lower.','“大修在叫吗？”你把手机往下挪。'],
      ['You clarify. Major is the dog.','你解释了一下。家里那个大修是条狗。'],
    ]));
    if(s.conditions?.length) out.push(
      ['You check the clinic hours. Closed for lunch.','查了下校医院的作息。午休中。']);
  }
  if(kind==='walk') {
    const ride=blockBudget(s).mode;
    if(ride==='buy') out.push(
      ['Your car is on campus. So is most of the walk.','开车到了学校。从车位走到楼里还得半天。'],
      ['You walk past your car. Still there. Excellent.','路过停车场。车还在。很好。']);
    if(ride==='bus') out.push(
      ['The bus tracker says “now.” You see no bus.','公交软件说车到了。你左右看了看。']);
  }
  if(kind==='rest' || kind==='phone' || kind==='meal') {
    const trip=s.journey?.trips?.findLast(v=>v.month<=s.month && v.grade!=='remote' && Object.hasOwn(cities,v.cityId));
    if(trip) {
      const city=cities[trip.cityId].name;
      const zh=t(city);
      if(kind==='rest') out.push([`You still have the badge from ${city}.`,`${zh}的参会胸牌还挂在门后。`]);
      if(kind==='phone') out.push([`Found a good shot of ${city}. Sent.`,`翻出一张${zh}的照片。发给家里。`]);
      if(kind==='meal') out.push([`You compare this to lunch in ${city}.`,`你想起了在${zh}开会时吃的那顿饭。`]);
    }
  }
  if(sealedPaper(s) || !['meeting','phone','rest','write','lab','meal'].includes(kind)) return out;
  const last=revealedPapers(s).at(-1);
  if(!last || s.month-(last.file.decided??last.file.month)>8) return out;
  if(last.file.outcome.endsWith('Reject')) {
    if(kind==='meeting') out.push(
      ['You bring the reviews. The PI brings a red pen.','你带了审稿意见。导师带了支红笔。'],
      ['“Where next?” You already have the tab open.','“接下来投哪？”你把网页转给导师看。'],
      ['You try reading Reviewer Two out loud. Slowly.','你把二号的意见念出声。语速很慢。']);
    if(kind==='lab') out.push(['You try the baseline the reviewer asked about.','审稿人问的那个对照方法，你跑跑看。']);
    if(kind==='write') out.push(
      ['“Thank you for…” You step away for a moment.','先写「感谢审稿人」。缓一缓再接着写。'],
      ['That paragraph they hated? Three sentences now.','审稿人没看懂的那段，你拆成了三句。']);
    if(kind==='phone') out.push(['You forward the rejection to the right group chat.','转发拒信之前，你核对了三遍群名。']);
    if(kind==='rest') out.push(['Reviewer Two has no business in your bedroom.','二号审稿人别跟进卧室。手机扣下。']);
    if(kind==='meal') out.push(['You let a friend read the review. They swear first.','把拒信给朋友看。朋友先骂出了声。']);
  } else {
    if(kind==='phone') out.push(['You forward only the line that says “accepted.”','给家里发喜讯。截了写着「录用」的那一行。']);
    if(kind==='meal') out.push(['Your labmate toasts the paper with tap water.','同门举起一杯白水。敬那篇中的论文。']);
    if(kind==='meeting') out.push(
      ['“Congratulations.” Next slide.','“祝贺你录用。”下一页。'],
      ['The last paper goes on the lab website. You type.','组里网站该更新录用了。键盘递到了你手上。']);
    if(last.attempt>1 && kind==='rest') out.push(
      ['Same paper, new verdict. You read it again.','上次被拒的那篇真中了。你又看了一遍。']);
  }
  return out;
}

const sceneOf=shot=>shot.kind==='meeting' && shot.source==='fixed' && shot.id==='lab'?'group':
  shot.kind==='meeting' && shot.id==='advisor'?'advisor':shot.kind;

export function callbacks(s,shot,recent) {
  const scene=sceneOf(shot);
  const fits=k=>k===scene || k===shot.kind;
  const seen=new Map(recent.map((line,i)=>[line,i]));
  const options=[];
  let oldest=Infinity,reply;
  for(const arc of bits) {
    let last=-1,step=0;
    for(let i=0;i<arc.length;i++) {
      const at=seen.get(local(arc[i].slice(1)));
      if(at!=null && at>last) { last=at; step=i+1; }
    }
    const next=arc[step];
    if(!next || !fits(next[0])) continue;
    if(step===0) options.push(next.slice(1));
    // Give the setup one intervening shot. A joke which didn't find a
    // suitable scene while it was fresh can simply end on its first line.
    else if(last<oldest && recent.length-last>1 && recent.length-last<=30) {
      reply=local(next.slice(1));
      oldest=last;
    }
  }
  return {reply,options:[...options,...(smallTalk[scene]||[]),...echoes(s,shot.kind)]};
}
