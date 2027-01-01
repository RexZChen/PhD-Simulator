// Night Line is a volunteer text service. Each thread starts with someone else's
// small piece of academic history. Store decisions, never translated dialogue.
const reply = (en, zh, effects, receipt, translated) => ({ label: [en, zh], effects, receipt: [receipt, translated] });
const message = (en, zh, a, b) => ({ body: [en, zh], choices: [a, b] });

export const origins = {
  undergrad: ['Your student discount expires in June. Your plan is to renew it for six years.', '学生优惠六月到期。你的计划是再续六年。'],
  masters: ['You’ve already done research. Admissions would like to know why you’re back.', '面试官看完你的硕士论文，翻回第一页。“你都干过科研了，怎么还想读博？”'],
  industry: ['You used to get paid for being on call. You’re about to learn which half was optional.', '上班那会儿，加班有加班费。读博以后，系里帮你省掉了最后一个字。'],
  theory: ['Your last problem set had an answer key. You didn’t know to say goodbye.', '从前，标准答案装在密封袋里。你开始想念那个袋子了。'],
  changer: ['Your old field calls it starting over. Your statement calls it interdisciplinary.', '以前的同事管这叫“从头学起”。你在申请文书里写的是“跨学科”。'],
};

export const lines = [
  {
    name: ['Jo · night shift', '小乔 · 夜班'], item: ['The copier’s still warm', '申请文书复印件'],
    start: message('I work nights in the copy room. Someone left a statement here. “I like finding out.” That’s page one. Want the other four?',
      '我是夜线的志愿者小乔，以前管系里的复印机。这儿有份五页的申请文书，就一句话画了线。“我就是想弄明白。”剩下四页你要吗？',
      reply('Send me all five pages.', '五页都发给我看看。', { confidence: 3 }, 'Pages two through five say the same thing in grant English. NSF gets the deluxe edition.', '第 2 到 5 页是这句话的基金申请版。每个字都在要钱。'),
      reply('Just send me that sentence.', '只发画线那一句吧。', { hope: 3 }, 'I folded it down to the size of a fortune cookie slip.', '抄在纸条上了。刚好够塞进一块幸运饼干。')),
    second: a => message(a ? 'I printed it small enough to tuck in your ID holder. What should go on the back?' : 'Found the invoice for those five pages. The department billed them to “outreach.” What should we print next?',
      a ? '那张纸条刚好能塞进胸牌。背面印什么？' : '找到那五页的发票了。系里报的是“社会服务”。接下来印什么？',
      reply('Print the question I want to solve.', '印个至今没人答出来的问题。', { confidence: 2 }, 'The copier counters with a question of its own. “PC LOAD LETTER?”', '复印机提问了：“纸盒里明明有纸，为什么显示缺纸？”'),
      reply('Print my two minutes of office hours.', '印我的答疑时间，开放两分钟。', { hope: 2 }, 'Fully booked. One person wants directions.', '约满了。有个人来问路。')),
    arrival: a => a ? ['You ran over by an hour. Turns out that student had a second question.', '你那两分钟答疑结束了。有个人留下来，又聊了一会儿。'] : ['Somebody wrote “me too” under your question. That’s technically a research group.', '有人在复印机那道题下面写了“我也想知道”。恭喜，课题组凑齐了。'],
  },
  {
    name: ['Sam · campus lost and found', '阿森 · 失物招领'], item: ['Brass key', '黄铜钥匙'],
    start: message('Someone turned in a key after seven years. Tag says OFFICE. Fine print says IF AVAILABLE. Want it?',
      '我是夜线志愿者阿森，在失物招领处值班。有位同学读了七年，今天终于回来还钥匙了。纸签上写着“办公室”，底下一行小字，“如有空位”。想要吗？',
      reply('I’ll take the key.', '我要钥匙。', { hope: 3 }, 'It’s warm. They handed it in about eight seconds ago.', '还是热的。人家八秒前刚交回来。'),
      reply('Just give me the tag.', '我只要写着“如有空位”的纸签。', { confidence: 3 }, 'Sure. The key is now officially a mystery.', '行。现在这把钥匙正式成为了未解之谜。')),
    second: a => message(a ? 'Without the tag we had to try every lock on campus. It opens a piano. There’s an envelope inside.' : 'The key opens a piano in the student union. Somebody hid an envelope inside.',
      a ? '没了标签，我们只好挨个试锁。最后打开了学生活动中心的钢琴盖。里面藏着一封信。' : '钥匙寄给你之前，我试了一圈。它开的是活动中心的钢琴盖，里面还藏着一封信。',
      reply('Read it to me.', '拆信，念给我听。', { hope: 2 }, '“Please water the fern.” Dated 1998.', '“麻烦给窗边那盆蕨浇点水。”落款 1998 年。'),
      reply('Leave it for the pianist.', '别拆信，留给弹琴的人。', { confidence: 2 }, 'Three notes. Then the longest rest I’ve ever heard.', '有人弹了三个音。然后沉默了很久。')),
    arrival: a => a ? ['The pianist called. Those three notes were the first music they’d played since starting grad school.', '刚才弹了三个音的同学打来电话，说那是读研以后头一次碰琴。'] : ['The fern lives. Six generations of students thought somebody else was in charge of it. Everybody watered it.', '窗边那盆蕨还活着。连着六届学生都以为没人管，路过就给它浇水。'],
  },
  {
    name: ['Kit · campus café', '小柯 · 校园咖啡馆'], item: ['Meal ticket', '餐券'],
    start: message('A customer bought lunch for “the next person applying to grad school.” That’s you. What’ll it be?',
      '我是校园咖啡馆的小柯，今晚我值夜线。有人给“下一位申请研究生的人”买了顿饭。轮到你了。想吃什么？',
      reply('Soup. Can the budget cover a bowl?', '喝汤。经费允许的话，用碗装。', { health: 2 }, 'The bowl cleared. We’re waiting on approval for a spoon.', '碗批下来了。勺子还在外审。'),
      reply('Split it with the person closing up.', '我跟今晚关店的人分着吃。', { hope: 3 }, 'That’s me. I’m applying too.', '那就是我。我也在申请。')),
    second: a => message(a ? 'Half a sandwich each and we’re still here. I have six words left on my statement. Any ideas?' : 'Bad news on the spoon. Reviewer 2 says to drink straight from the bowl. Appeal?',
      a ? '一人半个三明治。趁关店前我再改改申请文书。离字数上限还差六个字，写点啥？' : '勺子的申请被拒了。二号审稿人建议端起碗直接喝。要申诉吗？',
      reply(a ? '“I know when to stop writing.”' : 'Appeal the spoon decision.', a ? '写“我懂适可而止”。' : '申诉，再要一次勺子。', { confidence: 2 }, a ? 'I’m cutting the last paragraph.' : 'Reviewer 3 sends chopsticks.', a ? '行，我懂了。我把最后一段删了。' : '三号审稿人送来了筷子。'),
      reply(a ? 'Leave those six words blank.' : 'Drink straight from the bowl.', a ? '别加了，就空着吧。' : '算了，端起碗喝。', { hope: 2 }, a ? 'Six words of breathing room.' : 'The bowl works. Please cite the bowl.', a ? '给自己留六个字喘气。' : '实验证明，用碗能喝汤。发表时请记得引用本店。')),
    arrival: (a, shared) => shared ? (a
      ? ['I left six words blank and got in. My acceptance letter is four pages longer than it needs to be.', '我空着那六个字，录取了。录取信倒是多写了四页。']
      : ['I deleted that paragraph and got in. The café pinned my letter over the grill. It’s already transparent.', '删了那段之后，录取了。店长把录取信钉在烤架上方。现在透过油渍能看见墙上的瓷砖。']) : a ? ['You were right about the bowl. We stopped buying spoons.', '你说得对，用碗喝就行。我们不再采购勺子了。'] : ['We added “peer reviewed” to the menu. Soup sales tripled.', '我们在菜单上标了“经过同行评审”。汤的销量翻了三倍。'],
  },
];

// After enrolment the volunteer on the other end starts asking for help.
export const later = [
  (arrival) => message(arrival[0] + ' I’m going off shift. Can you cover the line?', arrival[1] + ' 我得下班了。能替我接夜线的电话吗？',
    reply('Forward the calls to me.', '今晚的电话都转给我。', { energy: -3, hope: 5 }, 'You pick up. There goes your evening.', '你原本只想接五分钟。再看手机，天快亮了。'),
    reply('I’ll take texts, but no calls.', '我得睡觉，只收短信。', { energy: 3 }, 'Auto-reply set. I copied yours for myself.', '自动回复设好了。我也照抄了一份。')),
  a => message(a ? 'A text made it past your away message. “Is everyone else getting results?”' : 'Your first caller whispers, “Is everyone else getting results?” Behind them a printer jams.',
    a ? '有人看完你的自动回复，又发来一条短信。“大家都跑出实验结果了吗？就我还没出来？”' : '你接到第一个电话。对方压低声音问：“组里其他人都跑出结果了，就我没有。怎么办？”背后传来打印机卡纸的声音。',
    reply('Send my folder of failed experiments.', '把我那一整个失败实验文件夹发过去。', { energy: -2, confidence: 4 }, 'Upload paused. Free storage exceeded.', '上传暂停。免费空间已满。你挑了几个最惨的，分批发过去。'),
    reply('“What are you trying to find out?”', '“你做的是什么实验？想验证什么？”', { hope: 3 }, 'First the typing dots. Then a paragraph. Then a diagram.', '对方发来一大段解释，外加一张实验流程图。')),
  (a, verdict) => message((verdict === 'yes' ? 'You got a paper in. ' : verdict === 'no' ? 'A rejection in your inbox. ' : 'Another year on the calendar. ') + (a ? 'The caller sends the diagram back. One arrow has reversed. “Can I show this?”' : 'The caller reproduced one of your failures. “Can I show this?”'),
    (verdict === 'yes' ? '你的论文中了。' : verdict === 'no' ? '邮箱里躺着拒稿信。' : '日历又翻了一年。') + (a ? '第一次找你求助的同学又发来那张流程图。有个箭头反了。“这张能拿去组会上讲吗？”' : '第一次找你求助的同学照着你的记录，复现了同一个错误。“这事能拿去组会上讲吗？”'),
    reply('“Yes. Put your name on it.”', '“可以。你自己署名讲吧。”', { hope: 4 }, 'You get a slide deck titled PLEASE_CHECK_FINAL_v9.', '收到幻灯片《麻烦看下_终版_v9》。'),
    reply('“Tell me your name. Let’s check it together.”', '“留个名字吧，咱们先一起检查一遍。”', { energy: -3, confidence: 5 }, 'Two hours in, you find a missing minus sign. You’re both laughing too hard to explain why.', '对方发来了姓名。电话打了两小时，发现漏了个负号。两个人都笑了。')),
  a => message(a ? 'They kept the minus sign on slide one. Now the department wants to measure the impact of Night Line.' : 'They put you in the acknowledgments. Now the department wants to measure the impact of Night Line.',
    a ? '组会上，那位同学用整整一页讲了那个负号。系里来问你，夜线到底帮了多少忙？' : '那位同学在报告里专门谢了你。系里来问你，夜线到底帮了多少忙？',
    reply('Report how many people called back.', '报上找夜线求助过两次的人数。', { confidence: 3 }, 'The department calls that “excellent retention.”', '“这么多人来了又来，说明用户留存率高。”没人问他们为什么还得求助第二次。'),
    reply('Send a blank spreadsheet.', '交一张空白统计表。', { hope: 3 }, '“Thank you. This is the cleanest data we’ve gotten all year.”', '系里回信感谢你。“从没见过这么干净的数据。”')),
  a => message(a ? 'With zero reported problems they’re closing the line. Your first caller wants to keep it going.' : 'Great retention numbers! They’re replacing the hotline with a webinar. Your first caller wants to keep the phones on.',
    a ? '系里把空表看成了“没人求助”，打算关掉夜线。最早找你求助的同学想私下接着办。怎么把号码告诉大家？' : '系里看回头客这么多，打算把夜线改成每月一次的线上讲座。最早找你求助的同学想保住热线。怎么把号码传出去？',
    reply('Slip hotline bookmarks into dissertations.', '把号码印在书签上，夹进毕业论文。', { energy: -2, hope: 4 }, 'Every thesis in the library now has a reader. Briefly.', '为了塞书签，图书馆里每本学位论文都被翻开了一次。好多本还是头一回。'),
    reply('Ask students to share the number privately.', '拜托同学私下转告需要的人。', { confidence: 3 }, 'Somebody whispers the number to you in the elevator.', '在电梯里，有人悄悄把号码告诉了你。')),
  a => message(a ? 'Word got around. A new applicant asks if they should do a PhD.' : 'Someone found a bookmark in a dissertation nobody has checked out since 1998. “Should I do a PhD?”',
    a ? '号码传到了申请季。有个准备报博士的同学发来短信。“我该读博吗？”' : '有人在一本 1998 年后再也没借出过的论文里发现书签。“我该读博吗？”',
    reply('Send them the thing I got on day one.', '把我申请时收到的夜线纪念品寄给对方。', { hope: 3 }, 'Postage paid by the alumni office. Finally.', '校友办终于出了一次邮费。'),
    reply('“What are you trying to find out?”', '“有什么问题，是你特别想弄明白的？”', { confidence: 3 }, 'First the typing dots. Then a paragraph. Then a diagram.', '对方发来一大段解释，外加一张图。你把椅子往桌前挪了挪。')),
];

// These are the same answers as the questionnaire. The file is a snapshot of
// the applicant, so a later move or breakup doesn't rewrite the starting point.
export const personalFile = {
  whyHere: {
    question: ['There is one question I want answered.', '我有一个非弄明白不可的问题。'],
    prove: ['I want to prove I can.', '我想证明自己能行。'],
    love: ['I’d do research even if nobody asked.', '喜欢做研究。别的工作还真没看上。'],
    stuck: ['I ran out of things to put on my five-year plan.', '到了毕业季，身边的人都在申。我也就跟着申了。'],
    visa: ['A PhD buys me more time in the U.S.', '读博能让我继续留在这里。'],
  },
  household: {
    alone: ['Living on my own', '一个人住'], partner: ['A partner', '有伴侣'],
    partnerFar: ['A partner in another city', '和伴侣异地'], kids: ['A partner and a small child', '伴侣和年幼的孩子'],
    parent: ['A parent who needs me', '有位长辈需要我照顾'],
  },
  firstGen: { yes: ['First in my family to try for a doctorate', '我是家里第一个申请读博的'], no: ['Someone at home has a doctorate', '家里有人拿过博士学位'] },
  fear: { fraud: ['People finding out I’m winging it', '被人发现我其实什么都不会'], money: ['Running out of money', '钱花光了'], waste: ['Spending years on a dead end', '白白耗掉这些年'], letdown: ['Letting someone down', '让某个人失望'] },
  dealbreaker: { health: ['My health', '身体撑不住'], money: ['The bills', '付不起账单'], meaning: ['Losing interest in my own question', '不再相信研究有意义'], never: ['Nothing. I’m finishing.', '没有。我一定要读完。'] },
};

// A single note can cross into the next file on this device. No account,
// public messages or free text. The next player chooses whether to keep it.
export const deskNotes = [
  { icon: 'doc', label: ['The deleted paragraph', '写满红批的申请文书'],
    body: ['Cross out “I have always been passionate about.” That gives you room to say what you want to find out.', '“从小我就对这个领域充满热情”这句话占的地方，刚好够写一个问题。红笔给你。'], effects: { confidence: 3 } },
  { icon: 'coffee', label: ['An unused meal voucher', '没用掉的餐券'],
    body: ['Eat before the seminar. The catering count includes the speaker twice.', '报告开始前先吃饭。订餐名单里，主讲人算了两次。'], effects: { energy: 3 } },
  { icon: 'mail', label: ['A stamped envelope', '贴好邮票的信封'],
    body: ['There is room on the back of a rejection letter to write to someone you miss.', '拒信背面有块空白。够给你想念的人写封信。'], effects: { hope: 3 } },
];
