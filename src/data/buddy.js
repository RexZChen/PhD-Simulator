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
  rejected: exchange('Got the rejection. I don’t want advice yet.', '收到拒稿了。现在还不太想听建议。', [
    ['Okay. No advice.', '好。不提建议。', 'I’ll be around when the first sting wears off. Or before.', '等那阵难受劲过去，我还在。没过去也在。', 'bench'],
    ['I’m sorry. That hurts.', '唉，这一下真难受。', 'I had to mute the lab channel on my last decision day.', '上次出结果那天，我把组里的群静音了。', 'loop'],
    ['I won’t ask what the scores were.', '我不问几分。', 'I hated having to explain mine to everyone in the lab.', '上回要跟全组解释一遍自己的拒稿，我特别烦。', 'lunch'],
    ['You don’t have to make it useful tonight.', '今晚用不着从中学到什么。', 'My last rejection took a while to sink in.', '我上次被拒，过了好一阵才缓过来。', 'tea'],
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
  stayed: exchange('Do we really have a meeting every Friday now?', '以后每周五真的要“开会”了？', [
    ['Yes. No slides.', '对。不用做幻灯片。', 'I’ve set the calendar invite to “busy.”', '我把日历上那一小时标成“忙碌”了。', 'loop'],
    ['We voted while you were getting water.', '你去接水的时候我们表决过了。', 'The room is booked under “longitudinal study.”', '借教室的时候填的是“纵向研究”。', 'tea'],
    ['Only if it helps.', '你想来就来。', 'It’s the first invite this week I wanted to accept.', '这是我这周第一封想点接受的邀请。', 'bench'],
    ['We can cancel on deadline weeks.', '赶截稿那周可以取消。', 'I liked hearing what people did before they came here.', '我挺喜欢听大家讲来这儿之前的事。', 'stairs'],
  ]),
  missed: exchange('Sorry I ran upstairs. Did I miss much?', '抱歉，刚才跑楼上去了。错过什么了吗？', [
    ['We saved you a chair.', '给你留了椅子。', 'What did your advisor say?', '导师跟你说了什么？', 'packed'],
    ['We compared the rent on our apartments.', '我们对了对各自的房租。', 'Did you get a useful question out of the meeting?', '开完会，想清楚点儿了吗？', 'board'],
    ['Nothing you need to catch up on.', '没什么需要补的。', 'There’s another Friday next week.', '下周还有周五。', 'tea'],
    ['We mostly just ate.', '基本上就在吃饭。', 'You don’t owe us an apology.', '不用给我们道歉。', 'loop'],
  ]),
};

// Each invite describes an action the player can actually take.
export const invitations = {
  stairs: ['walk', 'Want to take the long way out?', '要不要绕点路走走？'],
  loop: ['walk', 'One lap around the building?', '绕楼走一圈？'],
  bench: ['talk', 'Ten minutes outside? I can listen.', '出去坐十分钟？我听你说。'],
  tea: ['talk', 'I have a spare mug. Tea?', '我多带了个杯子。喝茶吗？'],
  packed: ['talk', 'I brought enough to share. Sit with me?', '我带的饭够两个人吃。过来坐坐？'],
  lunch: ['meal', 'Want to split a pizza downstairs?', '下楼拼张披萨？'],
  cake: ['meal', 'Cake at the café?', '去咖啡馆吃块蛋糕？'],
  vending: ['walk', 'Walk with me to the vending machine?', '陪我走到自动售货机那边？'],
  screen: ['desk', 'Want a second pair of eyes?', '要不要我一起看看？'],
  board: ['desk', 'I’ve got a marker. Whiteboard?', '我有笔。去白板那儿？'],
  practice: ['desk', 'I can be your practice audience. Five minutes?', '我给你当五分钟听众？'],
  read: ['desk', 'Want to talk through it together?', '要不要一起捋一遍？'],
};

export const outings = {
  walk: { label:['Take a walk','出去走走'], effects:{energy:-2,health:2},
    stayed:['We walked past the door twice before either of us was ready to go in.', '我们经过了两次门口，才肯回去。'] },
  talk: { label:['Sit together','一起坐会儿'], effects:{energy:-1,hope:1},
    stayed:['We sat together for a while. I forgot to check my phone.', '坐了一会儿。我忘了看手机。'] },
  meal: { label:['Go to the café','去吃点东西'], effects:{money:-8,energy:2},
    stayed:['We split the bill. For once neither of us needed an itemized receipt.', '我们平摊了账单。难得有一顿，谁都不用留报销凭证。'] },
  desk: { label:['Work together','一起捋一遍'], effects:{energy:-3,confidence:3},
    stayed:['I tried to explain it to someone else. Halfway through, I understood it.', '试着讲给别人听，讲到一半，自己懂了。'] },
};
