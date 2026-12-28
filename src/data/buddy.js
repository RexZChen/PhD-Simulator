// Parallel English / Chinese phrase tokens. Each row is a human-written
// example for the little language model. Independent clauses in a topic must
// still make sense together when the decoder finds a new continuation.
// The last field points to an invitation, never to an outcome.
const exchange = (en, zh, lines) => ({ prompt:[en,zh], lines });
export const exchanges = {
  arrive: exchange('Did you know what you were doing the first week?', '刚来的时候，你知道自己该干什么吗？', [
    ['No. I followed someone with a key.', '不知道。我跟着一个有钥匙的人走。', 'I still enter through the loading dock.', '我到现在还从卸货区进楼。', 'stairs'],
    ['I tried to make a schedule.', '我试着排了张时间表。', 'The two workshops on managing time overlapped.', '两场讲时间管理的新生培训撞了。', 'bench'],
    ['I picked a desk near an outlet.', '我挑了张靠插座的桌子。', 'The best advice so far came from the person who empties the bins.', '目前最有用的建议，是来倒垃圾的阿姨告诉我的。', 'lunch'],
    ['I almost went home after the first group meeting.', '第一次组会开完，我差点就想回家。', 'Someone asked me where to put their coat and I knew the answer. That felt good.', '后来有人问我外套挂哪儿。还好，这题我会。', 'tea'],
  ]),
  work: exchange('I spent all day on this. Nothing to show for it.', '忙了一整天，什么都拿不出来。', [
    ['Keep the failed run.', '失败的那次先别删。', 'I needed a plot I’d deleted to explain the one that worked.', '我上次为了讲清楚成功的那张图，得把删掉的那张找回来。', 'screen'],
    ['That counts as a day.', '这也算一天。', 'My last three lab notes are just increasingly specific ways of saying no.', '我最近三篇实验记录，都是在越来越精确地描述“不行”。', 'loop'],
    ['What did you expect to see?', '你本来以为会看到什么？', 'I always forget to write down what I expected.', '我自己老忘记把预期结果写下来。', 'board'],
    ['I know that feeling.', '我知道那种感觉。', 'I keep a folder called “for the next person who suggests this.”', '我有个文件夹，叫“留给下一个提出这主意的人”。', 'vending'],
  ]),
  review: exchange('I just checked the submission site again.', '我又刷了一遍投稿系统。', [
    ['I know the exact shade of that login button.', '那个登录按钮的色号我都快背下来了。', 'I signed out on my phone so I’d have to get up to look.', '我把手机上的账号退了。想看就得起床。', 'loop'],
    ['Mine logged me out yesterday.', '昨天系统把我踢出来了。', 'For a second I thought a change in the page layout meant something.', '有一瞬间，我以为网页改版是某种暗示。', 'bench'],
    ['You can let the email find you.', '让邮件自己找上门吧。', 'A friend turned off notifications and still got the exact same reviews.', '我朋友关了通知，审稿意见一个字也没少。', 'lunch'],
    ['I’m bad at waiting too.', '我也很不会等。', 'The worst bit is how normal the afternoon looks outside.', '最难受的是，窗外看起来就是个普通的下午。', 'tea'],
  ]),
  rejected: exchange('Paper got rejected. Can we skip the advice for now?', '稿子被拒了。今天先别跟我说怎么改哈。', [
    ['Yeah, no advice.', '好，今天不复盘。', 'I’m still in the building for a bit.', '我还在楼里，不急着走。', 'bench'],
    ['Ugh, I’m sorry.', '唉，抱一下。', 'I muted the lab chat for two days after my last one.', '我上次被拒，把组群静音了两天。', 'loop'],
    ['I won’t ask about the scores.', '分数我就不问了。', 'We can talk about literally anything else.', '咱俩聊点别的也行。', 'lunch'],
    ['God, I hate that email.', '这邮件看着就堵心。', 'I’ve got some very low-stakes gossip if you want it.', '想换换脑子的话，我这儿有个瓜，跟论文半点关系都没有。', 'tea'],
  ]),
  accepted: exchange('It got in. I thought I’d feel different.', '中了。我还以为会有什么不一样。', [
    ['Hey. Congratulations.', '喂，恭喜你呀。', 'I hope you saved the email somewhere outside your university account.', '那封邮件，记得往学校邮箱以外的地方也存一份。', 'bench'],
    ['It counts even if you just feel tired.', '就算只觉得累，也算数。', 'It took my friend three days to get excited about theirs.', '我朋友过了三天才后知后觉地高兴起来。', 'cake'],
    ['I’m really happy for you.', '我真的替你高兴。', 'We can talk about the camera-ready version tomorrow.', '定稿的事，明天再说。', 'lunch'],
    ['I grinned when I read that.', '我看到这条就笑了。', 'I want a photo of you on an ordinary day when something good happened.', '很想拍张照片，记住一件好事发生的这个普通日子。', 'loop'],
  ]),
  exam: exchange('Every practice question turns into three more.', '每练一道题，就又冒出三个问题。', [
    ['I have a whole page of those.', '我也攒了整整一页。', 'I keep forgetting that “I don’t know” is a complete sentence.', '我老忘了，“我不知道”也是个完整的句子。', 'board'],
    ['I started timing myself.', '我开始给自己计时了。', 'It takes me four minutes to get to the sentence I should start with.', '我要讲四分钟，才能讲到本来该放在开头的那句话。', 'practice'],
    ['What’s the one question you hope they don’t ask?', '你最怕他们问哪一句？', 'Writing down my worst question took some of the weight out of it.', '我把自己最怕的问题写下来，心里反倒松了一点。', 'screen'],
    ['There’s a point where the slides stop improving.', '幻灯片改到一定程度就不会再变好了。', 'I was moving the same arrow by one pixel each way last night.', '昨晚我就在那里把同一个箭头左右挪了一个像素。', 'tea'],
  ]),
  thesis: exchange('I don’t know how to end this chapter.', '这一章我不知道该怎么收尾。', [
    ['What do you need them to remember?', '你最想让读者记住什么？', 'I find the last paragraph hiding in the introduction half the time.', '我有一半时候会在引言里找到最后那一段。', 'read'],
    ['I’ve been reading the last pages of old theses.', '我最近在翻往届毕业论文的最后几页。', 'Somebody ended a chapter with a table and just walked away.', '有人放了张表，这一章就这么结束了。', 'screen'],
    ['Try telling me the ending out loud.', '要不你把结尾讲给我听。', 'The first thing you say before you get formal is usually pretty good.', '还没开始端着说话时的第一句，往往就挺好。', 'practice'],
    ['You’re allowed to leave some questions open.', '有几个问题没解决也可以。', 'I bookmarked a dissertation whose last section was eight lines long.', '我收藏了一篇博士论文，最后一节一共八行。', 'board'],
  ]),
  cash: exchange('I just did the rent math again.', '我刚又算了一遍房租。', [
    ['I have that spreadsheet too.', '我也有那张表。', 'I stopped putting the stipend and the take-home number in the same column.', '我已经不把津贴和到手的钱写在同一栏了。', 'bench'],
    ['The little charges are what got me.', '压垮我的是那些小额扣款。', 'The fee to pay my rent online has its own line in my budget.', '网上交房租的手续费，在我的预算里单独占一行。', 'loop'],
    ['I’m glad you said it.', '你肯说出来，我挺高兴。', 'I’ve been bringing lunch and pretending it’s because I like cooking.', '我最近一直带饭，假装是因为自己喜欢做饭。', 'packed'],
    ['I keep doing it too.', '我也总在算。', 'I miss when an invitation to dinner was just an invitation.', '真怀念以前别人约饭时，只需要考虑想不想去。', 'tea'],
  ]),
  tired: exchange('I’ve been staring at the same line for an hour.', '我已经盯着同一行看了一个小时。', [
    ['I’m going to close my laptop.', '我准备把电脑合上了。', 'I caught myself typing my password into a search box.', '刚才我差点把密码敲进搜索框。', 'stairs'],
    ['That sounds like enough for today.', '今天就先这样吧。', 'I spent last night fixing a mistake I made by staying up the night before.', '我昨晚熬夜修了前天熬夜犯的错。', 'bench'],
    ['It’s okay to be done for the day.', '今天可以到此为止了。', 'The lab lights make every hour look like two in the afternoon.', '实验室这灯，几点看都像下午两点。', 'packed'],
    ['I’m tired too.', '我也累了。', 'Yesterday I rode the elevator past my floor and felt relieved.', '昨天电梯坐过了头，我竟然松了口气。', 'loop'],
  ]),
  meeting: exchange('I’m not sure what my advisor actually wants.', '我没搞懂导师到底想要什么。', [
    ['What did they say, word for word?', '原话是怎么说的？', 'I put the actual words and what I heard in two separate columns.', '我把原话和我听出来的意思分成两栏写。', 'read'],
    ['I keep notes immediately after meetings now.', '我现在每次开完会都立刻记下来。', 'By the time I get back to my desk I’ve usually assigned myself extra work.', '我一般走回工位时，已经擅自给自己加活了。', 'board'],
    ['I’ve had that conversation.', '这种会我也开过。', 'My advisor once used “maybe” as a deadline.', '我的导师曾经用“也许”表示截止日期。', 'practice'],
    ['You can ask twice.', '你可以再问一遍。', 'It took me a year to work up the nerve to ask for a concrete example.', '让我导师举个具体例子这件事，我花了一年才敢做。', 'tea'],
  ]),
  homesick: exchange('I miss having people around who knew me before this.', '有点想念那些读博之前就认识我的人。', [
    ['I get that.', '我懂。', 'My oldest friend still asks about my terrible band before they ask about work.', '我最老的朋友到现在也会先问我那个很烂的乐队，再问工作。', 'stairs'],
    ['I was thinking about home this morning too.', '我今天早上也想家了。', 'I miss sitting next to someone without having to catch them up first.', '我想念那种坐在一起、不用先交代近况的感觉。', 'bench'],
    ['Tell me something about who you were then.', '跟我讲一件那时候的事吧。', 'I just realized I know everyone’s advisor and almost nobody’s birthday.', '我才发现，大家的导师我都认识，生日我几乎一个也不知道。', 'packed'],
    ['I’d like to know that version of you.', '我很想认识那时候的你。', 'I used to take a lot of pictures. I don’t know why I stopped.', '我以前很爱拍照，不知道后来怎么就不拍了。', 'tea'],
  ]),
  friend: exchange('How are you doing, really?', '你呢？最近到底过得怎么样？', [
    ['Honestly? A bit lonely.', '说实话？有点孤单。', 'I had a whole conversation with the person who came to fix the blinds.', '今天来修百叶窗的师傅，被我拉着聊了好久。', 'loop'],
    ['Today got better.', '今天好点了。', 'I took the long way in and saw the river for the first time in months.', '来学校时绕了点路。好几个月没看见那条河了。', 'bench'],
    ['I’m trying to have a life on Wednesdays.', '我正试着把星期三留给自己。', 'I signed up for a pottery class and put it on the calendar as a meeting.', '报了个陶艺班，在日历上写的是“开会”。', 'cake'],
    ['Thanks for asking.', '谢谢你问这句。', 'Someone outside the lab remembered my name today. I really needed that.', '今天有个实验室以外的人记得我叫什么。我还挺需要这个的。', 'tea'],
    ['Somewhere in the middle.', '不好不坏吧。', 'I brought my running shoes in yesterday. That’s as far as I got.', '昨天把跑鞋带来了。目前进展就到这里。', 'stairs'],
    ['I miss being good at something.', '有点怀念擅长一件事的感觉。', 'I fixed my roommate’s bike last night. It was very satisfying.', '昨晚给室友修好了自行车。特别有成就感。', 'lunch'],
  ]),
  campus: exchange('Anything happen while I was at my desk?', '我埋头干活这会儿，外面有什么新鲜事吗？', [
    ['They put a bench outside our building.', '楼下装了条长椅。', 'First time I’ve seen two people from different labs sit together.', '第一次看见不同组的两个人坐一块儿。', 'bench'],
    ['Facilities measured the hallway again.', '后勤又来量了一遍走廊。', 'We’re getting another screen telling us where the study rooms used to be.', '听说要再装块屏幕，告诉大家自习室原来在哪儿。', 'stairs'],
    ['The seminar ran over by forty minutes.', '报告拖了四十分钟。', 'The speaker stayed to help stack the chairs. I liked that.', '主讲人留下来帮忙摞椅子。我还挺喜欢他的。', 'tea'],
    ['The student lounge reopened.', '学生休息室重新开放了。', 'The microwave still has the same bowl in it.', '微波炉里还是那个碗。', 'packed'],
    ['They took the clock out of the windowless meeting room.', '那间没窗户的会议室，钟也被摘了。', 'I’m going to start bringing a watch.', '我得开始戴表了。', 'loop'],
    ['Someone finally fixed the door to the stairwell.', '楼梯间的门终于修好了。', 'I can get to the second floor without walking through a lecture.', '现在上二楼终于不用穿过正在上课的教室了。', 'vending'],
  ]),
  // Append new topics so older saved DMs keep their token IDs.
  stayed: exchange('You good with the weekly lunch invite?', '我把午饭设成每周五了，行吗？', [
    ['Friday lunch is a yes from me.', '行，周五的饭搭子有了。', 'I marked that hour busy before my PI could grab it.', '我赶紧把那一小时占上了，省得导师约我。', 'loop'],
    ['I’m in, as long as nobody brings slides.', '成，谁都不许带电脑啊。', 'It’s on my calendar as “research.”', '我日历上填的是“课题讨论”。', 'tea'],
    ['Yeah, let’s keep Fridays.', '就周五吧，挺好的。', 'First invite all week I didn’t hit “Maybe” on.', '这周那么多会议邀请，就这个我秒点了接受。', 'bench'],
    ['I’m down. Even on deadline weeks.', '行啊，赶稿也得吃饭嘛。', 'I liked hearing what everyone did before grad school.', '还挺想听你们接着聊读博以前的事。', 'stairs'],
  ]),
  missed: exchange('Sorry I bailed. What’d I miss?', '不好意思啊，刚被叫上楼了。你们聊啥了？', [
    ['We kept your seat open.', '给你占着座呢。', 'Hope the meeting went okay.', '刚还怕你开到两点呢。', 'packed'],
    ['Mostly we compared rent. Grim.', '就互相问了下房租，越聊越安静。', 'I’m around if you need to vent.', '想吐槽可以找我。', 'board'],
    ['Ah, the mandatory PI side quest.', '懂，导师又临时摇人了。', 'Same table next Friday, by the way.', '下周五还坐这桌哈。', 'tea'],
    ['We spent ten minutes figuring out whose fork it was.', '没啥，就帮一把叉子找了半天主人。', 'You’re good, seriously.', '不用道歉啦。', 'loop'],
  ]),
  // The phone samples the first two phrases only. The final invitation is
  // available for a longer conversation, never an automatic commitment.
  outlook: exchange('Is Overlook spinning for you too?', '你那边 Overlook 也在转圈吗？', [
    ['Since breakfast.', '从早饭转到现在。', 'My phone and my laptop are three emails apart.', '手机和电脑之间隔了三封邮件。', 'bench'],
    ['Yeah, don’t hit send twice.', '嗯，千万别再点一次发送。', 'I once thanked the dean six times.', '上次这么一急，一口气给院长发了六次“收到，谢谢”。', 'tea'],
    ['I’m still on “updating inbox.”', '我这儿还在“更新收件箱”。', 'We’ll find out about the free bagels at 4.', '中午的免费披萨，咱俩四点就知道了。', 'stairs'],
    ['Yep. Other tab works.', '转。隔壁标签页倒是好好的。', 'Last week I got a room change from someone standing in the old room.', '上周临时换教室，我是从旧教室门口站着的那个人那儿知道的。', 'loop'],
  ]),
  slack: exchange('Do we actually need all these channels?', '这些群咱都得看吗？', [
    ['I’m in three called “general.”', '我这儿光“全组通知”就仨。', 'I found out about the deadline in #pets.', '上次截稿日期是我在晒猫群里看见的。', 'bench'],
    ['I’m scared to leave any.', '反正我一个也不敢退。', 'My PI types “quick question” and waits for someone to start typing.', '我导师爱发个“在吗”，然后等谁先显示正在输入。', 'lunch'],
    ['I only open the bold ones.', '我只看加粗的。', 'There’s a whole channel about moving to a different channel.', '有个群从建群起就在讨论搬到哪个群。', 'vending'],
    ['My first year I read the archive.', '我刚来时还往上翻聊天记录呢。', 'Somebody pinned a lunch order in 2019. It’s still up there.', '2019 年点麻辣烫的接龙至今还置顶着。', 'tea'],
  ]),
  linkedin: exchange('Is everybody on here really this excited?', '怎么大家都这么荣幸啊？', [
    ['I think it comes with the account.', '可能注册的时候统一领的吧。', 'I have a draft that just says “rent.”', '我草稿箱写的是“终于有钱交房租了”。', 'loop'],
    ['At least two of us are hungry.', '反正这屋有俩人只想吃饭。', 'I watched a guy type “humbled” with both thumbs on the bus.', '昨天公交车上看人两只手打“何其有幸”，差点坐过站。', 'packed'],
    ['My roommate was excited to be done.', '我室友发完那条倒是真挺高兴。', 'We took 38 photos to get one candid.', '我上次帮忙抓拍，摆了三十八次。', 'bench'],
    ['Depends who’s hiring.', '看谁在招人吧。', 'An alum sent me a salary range in a DM. First useful numbers on here.', '有个学长私信了我薪资范围。刷一晚上，总算见着个有用的数字。', 'stairs'],
  ]),
  scholar: exchange('How often do you check that graph?', '你多久看一次那个柱状图？', [
    ['Once a week, several times a day.', '一周一次吧。一天能过好几周。', 'I know which pixel is new.', '多长一个像素我都看得出来。', 'tea'],
    ['I took it off my bookmarks.', '我把书签删了。', 'My browser knows what I mean by “g.”', '现在网址栏打个 g 就蹦出来了。', 'loop'],
    ['I tell people it’s for the alerts.', '我跟人说是去看文献提醒的。', 'Last summer I got very invested in another person with my name.', '去年暑假我追了两个月一个同名同姓的人。', 'stairs'],
    ['I keep the tab open.', '我一般就挂着。', 'Once I caught my mom refreshing it.', '我有回看见我妈也在刷。', 'bench'],
  ]),
  openreview: exchange('You ever dream about reviewer scores?', '你做梦会梦到审稿分数吗？', [
    ['I got a 7 in a dream once.', '梦里拿过一次 7。', 'I like when the reviewers start arguing with each other.', '我最爱看几个审稿人自己吵起来。', 'tea'],
    ['Mostly I dream I forgot the PDF.', '我一般梦见自己没传正文。', 'My favorite review said “please see below.” That was the whole thing.', '印象最深的一条意见是“详见下文”。全文完。', 'loop'],
    ['I had one where they used fractions.', '有一回梦见他们开始打小数了。', 'I miss when finding three people who’d read your paper was good news.', '以前要说有三个人认真看过我的论文，我能高兴一天。', 'lunch'],
    ['Just the little email sound.', '只梦到来邮件那一声。', 'I made my partner read the last decision out loud from across the room.', '上回出结果我躲到屋子另一头，叫我对象大声念。', 'bench'],
  ]),
};

// Each invite describes an action the player can actually take.
export const invitations = {
  stairs: ['walk', 'Want to take the long way back?', '回去绕点路呗？'],
  loop: ['walk', 'Wanna do a lap around the building?', '出去遛一圈？'],
  bench: ['talk', 'Got ten minutes to sit outside?', '楼下长椅坐会儿？'],
  tea: ['talk', 'I’m making tea. Want some?', '我泡茶呢，给你也来一杯？'],
  packed: ['talk', 'I packed too much. Want half?', '今天饭带多了，分你一半？'],
  lunch: ['meal', 'Wanna split a pizza downstairs?', '下楼一起分张披萨？'],
  cake: ['meal', 'Cake at the café?', '去咖啡馆吃块蛋糕？'],
  vending: ['walk', 'Walk with me to the vending machine?', '陪我走到自动售货机那边？'],
  screen: ['desk', 'Want a second pair of eyes?', '要不要我一起看看？'],
  board: ['desk', 'Whiteboard’s free. Wanna talk it through?', '白板正好空着，去比划两下？'],
  practice: ['desk', 'I can be your practice audience. Five minutes?', '我给你当五分钟听众？'],
  read: ['desk', 'Want to talk through it together?', '要不要一起捋一遍？'],
};

export const outings = {
  walk: { label:['Take a walk','出去走走'], effects:{energy:-2,health:2},
    stayed:['We got back to the door and kept walking. One more lap.', '走到楼门口，谁也没拐进去。又多绕了一圈。'] },
  talk: { label:['Sit together','一起坐会儿'], effects:{energy:-1,hope:1},
    stayed:['We meant to sit for ten minutes. Two campus shuttles went by.', '本来只打算坐十分钟。聊完一看，校车都开走两班了。'] },
  meal: { label:['Go to the café','去吃点东西'], effects:{money:-8,energy:2},
    stayed:['We split the bill. For once neither of us needed an itemized receipt.', '钱 AA 了。小票留在桌上，难得谁都不用拿去报销。'] },
  desk: { label:['Work together','一起捋一遍'], effects:{energy:-3,confidence:3},
    stayed:['Halfway through explaining where I got stuck, I heard myself go “oh.”', '我讲到一半，突然“哦”了一声。对面也跟着“哦”了一声。'] },
};
