// Parallel English / Chinese phrase tokens. Each row is a human-written
// example for the little language model. Independent clauses in a topic must
// still make sense together when the decoder finds a new continuation.
// The last field points to an invitation, never to an outcome.
const exchange = (en, zh, lines) => ({ prompt:[en,zh], lines });
export const exchanges = {
  arrive: exchange('Did you know what you were doing the first week?', '刚来的时候，你知道自己该干什么吗？', [
    ['Nope. I followed the guy delivering printer paper.', '没。我跟着送打印纸的大哥走的。', 'I still enter through the loading dock.', '我到现在还从卸货区进楼。', 'stairs'],
    ['I tried to make a schedule.', '我试着排了张时间表。', 'The two workshops on managing time overlapped.', '两场讲时间管理的新生培训撞了。', 'bench'],
    ['I chose the desk by the only outlet.', '我抢到了唯一靠插座的工位。', 'Then the cleaner explained where the vacuum plugs in.', '保洁阿姨说，挺好的，吸尘器也插这儿。', 'lunch'],
    ['By slide two I was lost.', '组会讲到第二页我就听不懂了。', 'Then the speaker asked if the back row could hear. Finally, one I knew.', '主讲人问后排听得见吗。总算有个问题我会答了。', 'tea'],
  ]),
  work: exchange('I spent all day on this. Nothing to show for it.', '忙了一整天，什么都拿不出来。', [
    ['Keep the failed run.', '失败的那次先别删。', 'I needed a plot I’d deleted to explain the one that worked.', '我上回刚把失败的实验删掉，导师就说，“做得好。把失败的也画上，我想看看差在哪儿。”', 'screen'],
    ['Did you at least rule anything out?', '起码排除了哪种办法吧？', 'My last three lab notes are just increasingly specific ways of saying no.', '我最近三篇实验记录，分别叫“不行”“这样也不行”和“周一到底是谁说行的”。', 'loop'],
    ['What did you expect to see?', '你本来以为会看到什么？', 'I always forget to write down what I expected.', '我自己老忘记把预期结果写下来。', 'board'],
    ['I know that feeling.', '我也有过这种时候。', 'I keep a folder called “for the next person who suggests this.”', '我有个文件夹，叫“留给下一个提出这主意的人”。', 'vending'],
  ]),
  review: exchange('I just checked the submission site again.', '我又刷了一遍投稿系统。', [
    ['I know the exact shade of that login button.', '那个登录按钮的色号我都快背下来了。', 'I signed out on my phone so I’d have to get up to look.', '我把手机上的账号退了。想看就得起床。', 'loop'],
    ['Mine logged me out yesterday.', '昨天系统把我踢出来了。', 'For a second I thought a change in the page layout meant something.', '有一瞬间，我以为网页改版是某种暗示。', 'bench'],
    ['You can let the email find you.', '让邮件自己找上门吧。', 'A friend turned off notifications and still got the exact same reviews.', '我朋友关了通知，审稿意见一个字也没少。', 'lunch'],
    ['I do that too.', '我也老刷。', 'I’ve done the time zone math so often I know what time it is in Honolulu.', '我都不用看手机，张嘴就能报出檀香山时间。托截稿时差的福。', 'tea'],
  ]),
  rejected: exchange('Paper got rejected. Can we skip the advice for now?', '稿子被拒了。今天先别跟我说怎么改哈。', [
    ['Yeah, no advice.', '好，今天不复盘。', 'I’m still in the building for a bit.', '我还在楼里，不急着走。', 'bench'],
    ['Ugh, I’m sorry.', '唉，抱一下。', 'I muted the lab chat for two days after my last one.', '我上次被拒，把组群静音了两天。', 'loop'],
    ['I won’t ask about the scores.', '分数我就不问了。', 'We can talk about literally anything else.', '咱俩聊点别的也行。', 'lunch'],
    ['God, I hate that email.', '这邮件看着就堵心。', 'I’ve got some very low-stakes gossip if you want it.', '想换换脑子的话，我这儿有个瓜，跟论文半点关系都没有。', 'tea'],
  ]),
  accepted: exchange('It got in. I thought I’d feel different.', '论文录用了。我还以为能高兴得跳起来。', [
    ['Hey. Congratulations.', '喂，恭喜你呀。', 'I hope you saved the email somewhere outside your university account.', '那封邮件，记得往学校邮箱以外的地方也存一份。', 'bench'],
    ['Too tired to celebrate?', '累得庆祝不动了？', 'My labmate slept twelve hours after getting in. Woke up checking for a rejection.', '我同门中了之后睡了十二个小时，醒来第一件事是查拒信。', 'cake'],
    ['I’m really happy for you.', '我真的替你高兴。', 'We can talk about the camera-ready version tomorrow.', '定稿的事，明天再说。', 'lunch'],
    ['Ha, I just yelled YES in the library.', '我刚在图书馆喊了声“好！”', 'Send me a screenshot. I wanna see that green tick.', '截个图呗。让我也看看那个绿勾。', 'loop'],
  ]),
  exam: exchange('Every practice question turns into three more.', '每练一道题，就又冒出三个问题。', [
    ['I have a whole page of those.', '我也攒了整整一页。', 'I’m practicing saying “I don’t know” without tacking on a guess.', '我在练说完“我不知道”以后，忍住别瞎猜。', 'board'],
    ['I started timing myself.', '我开始给自己计时了。', 'It takes me four minutes to get to the sentence I should start with.', '我要讲四分钟，才能讲到本来该放在开头的那句话。', 'practice'],
    ['What’s the one question you hope they don’t ask?', '你最怕他们问哪一句？', 'Writing down my worst question took some of the weight out of it.', '我把自己最怕的问题写下来，心里反倒松了一点。', 'screen'],
    ['There’s a point where the slides stop improving.', '幻灯片差不多就行了，真的。', 'I was moving the same arrow by one pixel each way last night.', '昨晚我把同一个箭头往左挪了一个像素，又挪回来，折腾到三点。', 'tea'],
  ]),
  thesis: exchange('I don’t know how to end this chapter.', '这一章我不知道该怎么收尾。', [
    ['What do you need them to remember?', '你最想让读者记住什么？', 'I find the last paragraph hiding in the introduction half the time.', '我有一半时候会在引言里找到最后那一段。', 'read'],
    ['I’ve been reading the last pages of old theses.', '我最近在翻往届毕业论文的最后几页。', 'Somebody ended a chapter with a table and just walked away.', '有人放了张表，这一章就这么结束了。', 'screen'],
    ['Try telling me the ending out loud.', '要不你把结尾讲给我听。', 'The first thing you say before you get formal is usually pretty good.', '别开幻灯片，你开口第一句往往就够好了。', 'practice'],
    ['You’re allowed to leave some questions open.', '有几个问题没解决也可以。', 'I bookmarked a dissertation whose last section was eight lines long.', '我收藏了一篇博士论文，最后一节一共八行。', 'board'],
  ]),
  cash: exchange('I just did the rent math again.', '我刚又算了一遍房租。', [
    ['I have that spreadsheet too.', '我也有那张表。', 'I stopped putting the stipend and the take-home number in the same column.', '我已经不把津贴和到手的钱写在同一栏了。', 'bench'],
    ['The little charges are what got me.', '压垮我的是那些小额扣款。', 'The fee to pay my rent online has its own line in my budget.', '网上交房租的手续费，在我的预算里单独占一行。', 'loop'],
    ['I’m glad you said it.', '你也得精打细算啊。', 'I’ve been bringing lunch and pretending it’s because I like cooking.', '我最近一直带饭，假装是因为自己喜欢做饭。', 'packed'],
    ['I keep doing it too.', '我也总在算。', 'I miss when an invitation to dinner was just an invitation.', '真怀念以前别人约饭时，只需要考虑想不想去。', 'tea'],
  ]),
  tired: exchange('I’ve been staring at the same line for an hour.', '我已经盯着同一行看了一个小时。', [
    ['I’m going to close my laptop.', '我准备把电脑合上了。', 'I caught myself typing my password into a search box.', '刚才我差点把密码敲进搜索框。', 'stairs'],
    ['That sounds like enough for today.', '今天就先这样吧。', 'I spent last night fixing a mistake I made by staying up the night before.', '我昨晚熬夜修了前天熬夜犯的错。', 'bench'],
    ['It’s okay to be done for the day.', '今天可以到此为止了。', 'The lab lights make every hour look like two in the afternoon.', '实验室这灯，几点看都像下午两点。', 'packed'],
    ['I’m tired too.', '我也累了。', 'Yesterday I rode the elevator past my floor and felt relieved.', '昨天电梯坐过了楼层，我居然有点开心。能多站两分钟再去干活。', 'loop'],
  ]),
  meeting: exchange('I’m not sure what my advisor actually wants.', '我没搞懂导师到底想要什么。', [
    ['What did they say, word for word?', '原话是怎么说的？', 'I put the actual words and what I heard in two separate columns.', '我会分两栏记，“导师说了什么”和“我给自己加了什么活”。', 'read'],
    ['I keep notes immediately after meetings now.', '我现在每次开完会都立刻记下来。', 'By the time I get back to my desk I’ve usually assigned myself extra work.', '我一般走回工位时，已经擅自给自己加活了。', 'board'],
    ['Does yours say “maybe” too?', '你导师也爱说“要不”吗？', 'Mine said “maybe try both” on Monday. Wednesday they wanted two plots.', '我导师周一说“要不都试试”，周三来找我要两张图。', 'practice'],
    ['You can ask twice.', '你可以再问一遍。', 'It took me a year to work up the nerve to ask for a concrete example.', '我读了整整一年，才敢问导师“比如呢？”', 'tea'],
  ]),
  homesick: exchange('I miss having people around who knew me before this.', '想找以前的朋友聊聊，聊点读博以前的事。', [
    ['I get that.', '我懂。', 'My oldest friend still asks about my terrible band before they ask about work.', '我发小每次都先问那个破乐队还在不在，最后才问我毕业没。', 'stairs'],
    ['I was thinking about home this morning too.', '我今天早上也想家了。', 'I miss sitting next to someone without having to catch them up first.', '想跟以前的朋友往路边一坐，谁也不用从“最近在忙什么”开始讲。', 'bench'],
    ['Tell me something about who you were then.', '跟我讲一件那时候的事吧。', 'I just realized I know everyone’s advisor and almost nobody’s birthday.', '我才发现，大家的导师我都认识，生日我几乎一个也不知道。', 'packed'],
    ['Got any pictures from then?', '你手机里还有那时候的照片吗？', 'I used to take pictures of my friends. Now it’s all whiteboards and receipts.', '我原来相册里全是朋友。现在一半白板，一半报销小票。', 'tea'],
  ]),
  friend: exchange('How are you doing, really?', '说了这么多，你最近过得怎么样？', [
    ['Honestly? A bit lonely.', '说实话？有点孤单。', 'I had a whole conversation with the person who came to fix the blinds.', '今天来修百叶窗的师傅，被我拉着聊了好久。', 'loop'],
    ['Today got better.', '今天好点了。', 'I took the long way in and saw the river for the first time in months.', '来学校时绕了点路。好几个月没看见那条河了。', 'bench'],
    ['I’m trying to have a life on Wednesdays.', '我正试着把星期三留给自己。', 'I signed up for a pottery class and put it on the calendar as a meeting.', '报了个陶艺班，在日历上写的是“开会”。', 'cake'],
    ['Better this week, I think.', '这周好像缓过来点了。', 'The coffee guy saw me coming and got out the oat milk. Made my day.', '楼下卖咖啡的大哥一见我就开始摇燕麦奶。把我高兴的。', 'tea'],
    ['Somewhere in the middle.', '不好不坏吧。', 'I brought my running shoes in yesterday. That’s as far as I got.', '昨天把跑鞋带来了。目前进展就到这里。', 'stairs'],
    ['I miss being good at something.', '我都快忘了做一件拿手的事有多爽了。', 'I fixed my roommate’s bike last night. It was very satisfying.', '昨晚给室友修好了自行车。特别有成就感。', 'lunch'],
  ]),
  campus: exchange('Anything happen while I was at my desk?', '我这阵子光顾着赶工了。学校有啥新鲜事？', [
    ['They put a bench outside our building.', '楼下装了条长椅。', 'First time I’ve seen two people from different labs sit together.', '第一次看见不同组的两个人坐一块儿。', 'bench'],
    ['Facilities measured the hallway again.', '后勤又来量了一遍走廊。', 'We’re getting another screen telling us where the study rooms used to be.', '听说要装个大屏幕，告诉大家已经拆掉的自习室原来在哪儿。', 'stairs'],
    ['The seminar ran over by forty minutes.', '报告拖了四十分钟。', 'The speaker stayed to help stack the chairs. I liked that.', '主讲人留下来帮忙摞椅子。我还挺喜欢他的。', 'tea'],
    ['The student lounge reopened.', '学生休息室重新开放了。', 'The microwave still has the same bowl in it.', '微波炉里还是那个碗。', 'packed'],
    ['They took the clock out of the windowless meeting room.', '那间没窗户的会议室，钟也被摘了。', 'I’m going to start bringing a watch.', '我得开始戴表了。', 'loop'],
    ['Someone finally fixed the door to the stairwell.', '楼梯间的门终于修好了。', 'I can get to the second floor without walking through a lecture.', '现在上二楼终于不用穿过正在上课的教室了。', 'vending'],
  ]),
  // Append new topics so older saved DMs keep their token IDs.
  stayed: exchange('You good with the weekly lunch invite?', '我把周五午饭设成每周重复，行吗？', [
    ['Friday lunch is a yes from me.', '行，周五的饭搭子有了。', 'I marked that hour busy before my PI could grab it.', '我赶紧把那一小时占上了，省得导师约我。', 'loop'],
    ['I’m in, as long as nobody brings slides.', '成，谁都不许带电脑啊。', 'It’s on my calendar as “research.”', '我日历上填的是“课题讨论”。', 'tea'],
    ['Yeah, let’s keep Fridays.', '就周五吧，挺好的。', 'First invite all week I didn’t hit “Maybe” on.', '这周那么多会议邀请，就这个我秒点了接受。', 'bench'],
    ['I’m down. Even on deadline weeks.', '行啊，赶稿也得吃饭嘛。', 'I liked hearing what everyone did before grad school.', '还挺想听你们接着聊读博以前的事。', 'stairs'],
  ]),
  missed: exchange('Sorry I bailed. What’d I miss?', '不好意思啊，刚被叫上楼了。你们聊啥了？', [
    ['We rated the microwaves. Third floor wins.', '在评比各楼层的微波炉。三楼夺冠。', 'Hope the meeting went okay.', '刚还怕你开到两点呢。', 'packed'],
    ['Mostly we compared rent. Grim.', '就互相问了下房租，越聊越安静。', 'I’m around if you need to vent.', '想吐槽可以找我。', 'board'],
    ['Ah, the mandatory PI side quest.', '懂，导师又临时摇人了。', 'Same table next Friday, by the way.', '下周五还坐这桌哈。', 'tea'],
    ['We spent ten minutes figuring out whose fork it was.', '没啥，就帮一把叉子找了半天主人。', 'You’re good, seriously.', '不用道歉啦。', 'loop'],
  ]),
  // The phone samples the first two phrases only. The final invitation is
  // available for a longer conversation, never an automatic commitment.
  outlook: exchange('Is Overlook spinning for you too?', '你那边 Overlook 也在转圈吗？', [
    ['Since breakfast.', '从早饭转到现在。', 'My phone and my laptop are three emails apart.', '同一个收件箱，手机比电脑少三封邮件。', 'bench'],
    ['Yeah, don’t hit send twice.', '嗯，千万别再点一次发送。', 'I once thanked the dean six times.', '上次这么一急，一口气给院长发了六次“收到，谢谢”。', 'tea'],
    ['I’m still on “updating inbox.”', '我这儿还在“更新收件箱”。', 'We’ll find out about the free bagels at 4.', '中午的免费披萨，咱俩四点就知道了。', 'stairs'],
    ['Yep. Other tab works.', '转。隔壁标签页倒是好好的。', 'Last week I got a room change from someone standing in the old room.', '上回临时换教室，邮件一直不来。我在旧教室门口守到第三个同学，才问出新地址。', 'loop'],
  ]),
  slack: exchange('Do we actually need all these channels?', '这么多群，每个都得翻一遍吗？', [
    ['I’m in three called “general.”', '我这儿光“全组通知”就仨。', 'I found out about the deadline in #pets.', '上次截稿日期是我在晒猫群里看见的。', 'bench'],
    ['I’m scared to leave any.', '反正我一个也不敢退。', 'My PI types “quick question” and waits for someone to start typing.', '我导师爱发个“在吗”，然后等谁先显示正在输入。', 'lunch'],
    ['I only open the bold ones.', '我只看加粗的。', 'There’s a whole channel about moving to a different channel.', '有个群从建群起就在讨论搬到哪个群。', 'vending'],
    ['My first year I read the archive.', '我刚来时还往上翻聊天记录呢。', 'Somebody pinned a lunch order in 2019. It’s still up there.', '2019 年点麻辣烫的接龙至今还置顶着。', 'tea'],
  ]),
  linkedin: exchange('Is everybody on here really this excited?', '为什么大家发动态都要写“很荣幸”？', [
    ['I think it comes with the account.', '可能注册的时候统一领的吧。', 'I have a draft that just says “rent.”', '我草稿箱写的是“终于有钱交房租了”。', 'loop'],
    ['At least two of us are hungry.', '反正这屋有俩人只想吃饭。', 'I watched a guy type “humbled” with both thumbs on the bus.', '昨天坐公交，旁边那位把“很荣幸”删了，改成“何其有幸”。他差点坐过站。', 'packed'],
    ['My roommate was excited to be done.', '我室友发完那条倒是真挺高兴。', 'We took 38 photos to get one candid.', '我上次帮忙抓拍，摆了三十八次。', 'bench'],
    ['Depends who’s hiring.', '看谁在招人吧。', 'An alum sent me a salary range in a DM. First useful numbers on here.', '有个学长私信了我薪资范围。刷一晚上，总算见着个有用的数字。', 'stairs'],
  ]),
  scholar: exchange('How often do you check that graph?', '你多久看一次论文引用量？', [
    ['Once a week, several times a day.', '一周一次吧。一天能过好几周。', 'I know which pixel is new.', '多长一个像素我都看得出来。', 'tea'],
    ['I took it off my bookmarks.', '我把书签删了。', 'My browser knows what I mean by “g.”', '现在网址栏打个 g 就蹦出来了。', 'loop'],
    ['I tell people it’s for the alerts.', '我跟人说是去看文献提醒的。', 'Last summer I got very invested in another person with my name.', '去年暑假，我替一个同名同姓的人高兴了两个月。', 'stairs'],
    ['I keep the tab open.', '我一般就挂着。', 'Once I caught my mom refreshing it.', '我有回看见我妈也在刷。', 'bench'],
  ]),
  openreview: exchange('You ever dream about reviewer scores?', '你也会梦见自己论文的审稿分数吗？', [
    ['I got a 7 in a dream once.', '梦里拿过一次 7。', 'I like when the reviewers start arguing with each other.', '我最爱看几个审稿人自己吵起来。', 'tea'],
    ['Mostly I dream I forgot the PDF.', '我一般梦见自己没传正文。', 'My favorite review said “please see below.” That was the whole thing.', '印象最深的一条意见是“详见下文”。全文完。', 'loop'],
    ['I had one where they used fractions.', '有一回梦见他们开始打小数了。', 'I miss when finding three people who’d read your paper was good news.', '放以前有人跟我说，有三个人会认真读我的论文，我能高兴一天。', 'lunch'],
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
  screen: ['desk', 'Want a second pair of eyes?', '要不要把文件发给我，咱俩一起看？'],
  board: ['desk', 'Whiteboard’s free. Wanna talk it through?', '白板正好空着，去画个图试试？'],
  practice: ['desk', 'I can be your practice audience. Five minutes?', '我给你当五分钟听众？'],
  read: ['desk', 'Want to talk through it together?', '你讲给我听，咱们一起找哪儿卡住了？'],
};

// A walk and a trip to the vending machine have the same cost but end
// differently. Derive the cost from the invitation, including on reload.
const costs={
  walk:{energy:-2,health:2},talk:{energy:-1,hope:1},meal:{money:-8,energy:2},desk:{energy:-3,confidence:3},
};
const outing=(label,stayed)=>({label,stayed});
export const outings = {
  stairs:outing(['Take the long way','一起绕远路回家'],
    ['We took the long way home and found the short way to the bakery.', '回家绕了远，倒是发现了一条去面包房的近路。']),
  loop:outing(['Walk a lap together','一起绕楼走一圈'],
    ['We got back to the door and kept walking. One more lap.', '走到楼门口，谁也没拐进去。又多绕了一圈。']),
  bench:outing(['Take ten minutes','去楼下长椅坐十分钟'],
    ['We meant to sit for ten minutes. Two campus shuttles went by.', '本来只打算坐十分钟。聊完一看，校车都开走两班了。']),
  tea:outing(['Share a pot of tea','喝杯茶'],
    ['One tea bag, two mugs, three refills. The last cup is nearly clear.', '一只茶包，两只杯子，续了三回水。最后一杯已经没颜色了。']),
  packed:outing(['Share the packed lunch','分着吃一份便当'],
    ['The box has a divider. All the good bits end up on my side.', '饭盒中间有个隔板。肉都被拨到我这边了。']),
  lunch:outing(['Split a pizza','一起吃披萨'],
    ['We halve the last slice. Then we halve the bill. The tip takes a calculator.', '最后一块披萨对半分，账单对半分。算小费掏出了计算器。']),
  cake:outing(['Go for cake','去吃蛋糕'],
    ['Two forks, one enormous slice. We finish the icing on the plate too.', '两把叉子，一大块蛋糕。连盘底的奶油都刮干净了。']),
  vending:outing(['Walk to the vending machine','陪你去趟售货机'],
    ['B6 is stuck again. We both crouch down to see how close the bag is to falling.', 'B6 又卡住了。俩人蹲在售货机前面，估算这包薯片还差几毫米就能掉下来。']),
  screen:outing(['Send over the file','发文件，请对方帮忙看'],
    ['“Is this the right file?” The open tab is three versions behind.', '“你确定是这份吗？”我打开的那个标签页已经落后三版了。']),
  board:outing(['Draw it on the board','一起到白板上画图'],
    ['The whiteboard fills up. The part we want to keep fits on a sticky note.', '画满了整块白板。最后要留下的那点，一张便利贴就够了。']),
  practice:outing(['Try a five-minute talk','试讲五分钟'],
    ['Five minutes in, I’m still on the title slide. Second try, we get to slide three.', '五分钟到了，我还在讲标题。第二遍进步了，讲到了第三页。']),
  read:outing(['Talk it through','跟朋友从头理一遍思路'],
    ['Halfway through explaining where I got stuck, I heard myself go “oh.”', '我讲到一半，突然“哦”了一声。对面也跟着“哦”了一声。']),
};
export const outingCost=offer=>costs[invitations[offer][0]];
