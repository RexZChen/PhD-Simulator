// Night Line is a volunteer text service. Each thread starts with someone else's
// small piece of academic history. Store decisions, never translated dialogue.
const reply = (en, zh, effects, receipt, translated) => ({ label: [en, zh], effects, receipt: [receipt, translated] });
const message = (en, zh, a, b) => ({ body: [en, zh], choices: [a, b] });

export const origins = {
  undergrad: ['Your student discount expires in June. Your plan is to renew it for six years.', '学生优惠六月到期。你的计划是再续六年。'],
  masters: ['You know exactly what research involves. The committee finds your decision to continue intriguing.', '你已经知道科研是怎么回事了。招生委员会对你还想继续这件事很感兴趣。'],
  industry: ['You used to get paid for being on call. You’re about to learn which half was optional.', '以前值班有加班费。你马上就知道，哪个字是可以省掉的。'],
  theory: ['There used to be a correct answer in a sealed envelope. You miss the envelope.', '从前，标准答案装在密封袋里。你开始想念那个袋子了。'],
  changer: ['Your old field calls it starting over. Your statement calls it interdisciplinary.', '老同行管这叫从头再来。你在申请文书里写的是“跨学科”。'],
};

export const lines = [
  {
    name: ['Jo · night shift', '小乔 · 夜班'], item: ['Carbon copy', '复写纸'],
    start: message('I ran the department copier. Found a statement with one sentence underlined. “I like finding out.” Want the other four pages?',
      '我以前管系里的复印机。捡到一份文书，只有一句话画了线：“我就是想知道。”剩下四页你要吗？',
      reply('Send all five.', '五页都发来。', { confidence: 3 }, 'Pages 2–5 are the same sentence in grant English.', '第 2 到 5 页，是同一句话的基金申请版。'),
      reply('One sentence will do.', '一句就够了。', { hope: 3 }, 'I folded it down to the size of a fortune cookie slip.', '给你折成了幸运饼干里那张纸条的大小。')),
    second: a => message(a ? 'That little slip fits inside a badge. What goes on the back?' : 'Found the invoice for those five pages. The department billed them to “outreach.” What should we print next?',
      a ? '那张纸条刚好能塞进胸牌。背面印什么？' : '找到那五页的发票了。系里报的是“社会服务”。接下来印什么？',
      reply('A question nobody’s answered.', '印个没人答得出的问题。', { confidence: 2 }, 'The copier has offered “PC LOAD LETTER.”', '复印机提问了：“纸盒里明明有纸，为什么显示缺纸？”'),
      reply('My office hours. Both minutes.', '答疑时间。足足两分钟。', { hope: 2 }, 'Fully booked. One person wants directions.', '约满了。有个人来问路。')),
    arrival: a => a ? ['Your two minutes of office hours just expired. Somebody stayed to talk anyway.', '你那两分钟答疑结束了。有个人留下来，又聊了一会儿。'] : ['Somebody wrote “me too” under your question. That’s technically a research group.', '有人在你的问题下面写了“我也想知道”。严格来说，这就算课题组了。'],
  },
  {
    name: ['Sam · lost property', '阿森 · 失物招领'], item: ['Brass key', '黄铜钥匙'],
    start: message('Volunteer here. A student returned a key after seven years. Tag says OFFICE. Smaller tag says IF AVAILABLE. Want it?',
      '我是值班志愿者。有位同学七年后还了把钥匙。标签上写“办公室”，小一号的字写着“如有空位”。要吗？',
      reply('I’ll take the key.', '我要钥匙。', { hope: 3 }, 'It’s warm. They handed it in about eight seconds ago.', '还是热的。人家八秒前刚交回来。'),
      reply('Can I have the tag?', '标签能给我吗？', { confidence: 3 }, 'Sure. The key is now officially a mystery.', '行。现在这把钥匙正式成为了未解之谜。')),
    second: a => message(a ? 'Without the tag we tried every lock. It opens a piano. There’s an envelope inside.' : 'The key opens a piano in the student union. Somebody hid an envelope inside.',
      a ? '没了标签，我们把锁挨个试了一遍。打开了一架钢琴。里面有个信封。' : '钥匙能打开学生活动中心的钢琴。里面藏着一个信封。',
      reply('Read it to me.', '念给我听。', { hope: 2 }, '“Please water the fern.” Dated 1998.', '“麻烦浇一下蕨菜。”落款 1998 年。'),
      reply('Leave it for the pianist.', '留给弹琴的人吧。', { confidence: 2 }, 'Someone plays three notes. Then a very long silence.', '有人弹了三个音。然后沉默了很久。')),
    arrival: a => a ? ['The pianist called. Those three notes were the first music they’d played since starting grad school.', '弹琴的人打电话来了。读研以后，第一次弹琴，就是那三个音。'] : ['The fern lives. Six generations of students thought somebody else was in charge of it. Everybody watered it.', '蕨菜还活着。六届学生都以为有人专门负责。每个人都浇了水。'],
  },
  {
    name: ['Kit · campus café', '小柯 · 校园咖啡馆'], item: ['Meal ticket', '餐券'],
    start: message('Someone prepaid a meal for “the next person applying to grad school.” You’re up. What’ll it be?',
      '有人给“下一个申请研究生的人”预付了一顿饭。轮到你了。想吃什么？',
      reply('Soup. In a bowl, if funded.', '喝汤。经费允许的话，用碗装。', { health: 2 }, 'We got the bowl. Spoon is under review.', '碗批下来了。勺子还在外审。'),
      reply('Split it with whoever’s closing.', '跟打烊的人一人一半。', { hope: 3 }, 'That’s me. I’m applying too.', '那就是我。我也在申请。')),
    second: a => message(a ? 'Half a sandwich each and we’re still here. I have six words left on my statement. Any ideas?' : 'Spoon rejected. Reviewer 2 suggests drinking directly from the bowl. Appeal?',
      a ? '一人半个三明治，咱俩还没走。我的文书还能写六个字。有建议吗？' : '勺子被拒了。二审建议端起碗直接喝。申诉吗？',
      reply(a ? '“I know when to stop writing.”' : 'Request a second opinion.', a ? '“我懂适可而止。”' : '要求复审。', { confidence: 2 }, a ? 'I delete the last paragraph.' : 'Reviewer 3 sends chopsticks.', a ? '我把最后一段删了。' : '三审送来一双筷子。'),
      reply(a ? 'Leave them blank.' : 'Drink the soup.', a ? '留白吧。' : '把汤喝了。', { hope: 2 }, a ? 'Six words of breathing room.' : 'The bowl works. Please cite it.', a ? '给自己留六个字喘气。' : '碗确实好用。记得引用。')),
    arrival: (a, shared) => shared ? (a
      ? ['I left six words blank and got in. My acceptance letter is four pages longer than it needs to be.', '我空着那六个字，录取了。录取信倒是多写了四页。']
      : ['I deleted that paragraph and got in. The café pinned my letter over the grill. It’s already transparent.', '删了那段之后，录取了。店里把录取信钉在烤架上方。现在已经浸成透明的了。']) : a ? ['You were right about the bowl. We stopped buying spoons.', '你说得对，用碗喝就行。我们不再采购勺子了。'] : ['We put “peer reviewed” on the menu. Sales of soup tripled.', '我们在菜单上标了“经过同行评审”。汤的销量翻了三倍。'],
  },
];

// After enrolment the volunteer on the other end starts asking for help.
export const later = [
  (arrival) => message(arrival[0] + ' I’m going off shift. Can you cover the line?', arrival[1] + ' 我要下班了。能替我值班吗？',
    reply('Forward the calls.', '转给我吧。', { energy: -3, hope: 5 }, 'The handset weighs exactly one evening.', '听筒的重量刚好是一个晚上。'),
    reply('Text only. I need sleep.', '只收短信。我要睡觉。', { energy: 3 }, 'Auto-reply set. I copied yours for myself.', '自动回复设好了。我也照抄了一份。')),
  a => message(a ? 'A text made it past your away message. “Is everyone else getting results?”' : 'Your first caller whispers, “Is everyone else getting results?” Behind them a printer jams.',
    a ? '有人看完你的自动回复，还是发来了短信。“其他人都出结果了吗？”' : '第一位来电者压低声音：“其他人都出结果了吗？”背景里，打印机卡纸了。',
    reply('Send them my failures folder.', '把我的失败记录发过去。', { energy: -2, confidence: 4 }, 'Upload paused. Free storage exceeded.', '上传暂停。免费空间已满。'),
    reply('“What are you trying to find out?”', '“你想弄明白什么？”', { hope: 3 }, 'Three dots. Then a paragraph. Then a diagram.', '对方正在输入。一段话。一张图。')),
  (a, verdict) => message((verdict === 'yes' ? 'You got a paper in. ' : verdict === 'no' ? 'A rejection in your inbox. ' : 'Another year on the calendar. ') + (a ? 'The caller sends the diagram back. One arrow has reversed. “Can I show this?”' : 'The caller reproduced one of your failures. “Can I show this?”'),
    (verdict === 'yes' ? '你的论文中了。' : verdict === 'no' ? '邮箱里躺着拒稿信。' : '日历又翻了一年。') + (a ? '对方又发来那张图。有个箭头反了。“可以拿出去讲吗？”' : '对方复现了你的一次失败。“可以拿出去讲吗？”'),
    reply('“Yes. Put your name on it.”', '“可以。署你的名。”', { hope: 4 }, 'You get a slide deck titled PLEASE_CHECK_FINAL_v9.', '收到幻灯片《麻烦看下_终版_v9》。'),
    reply('“Let’s swap names and check it together.”', '“留个名字吧，咱们一起核对。”', { energy: -3, confidence: 5 }, 'They send their name. After two hours you find a missing minus sign. Both of you laugh.', '对方发来了姓名。电话打了两小时，发现漏了个负号。两个人都笑了。')),
  a => message(a ? 'They kept the minus sign on slide one. Now the department wants to measure the impact of Night Line.' : 'They put you in the acknowledgments. Now the department wants to measure the impact of Night Line.',
    a ? '负号留在了第一页。系里现在要评估夜线的影响力。' : '你的名字出现在致谢里。系里现在要评估夜线的影响力。',
    reply('Count the people who called twice.', '统计打过两次电话的人数。', { confidence: 3 }, 'They classify repeat callers as a retention success.', '他们把回头客归为“留存率提升”。'),
    reply('Send a blank spreadsheet.', '发一张空表格。', { hope: 3 }, 'They thank you for the clean data.', '他们感谢你把数据清洗得这么干净。')),
  a => message(a ? 'With zero reported problems they’re closing the line. Your first caller wants to keep it going.' : 'Retention is up. They’re replacing the line with a webinar. Your first caller wants to keep it going.',
    a ? '上报问题数为零，夜线要关停了。第一位来电者想接着办。' : '留存率上升，夜线将升级为线上讲座。第一位来电者想接着办。',
    reply('Print the number on bookmarks.', '把号码印在书签上。', { energy: -2, hope: 4 }, 'Every thesis in the library now has a reader. Briefly.', '图书馆里每本学位论文都迎来了读者。短暂地。'),
    reply('Pass it on by word of mouth.', '口口相传吧。', { confidence: 3 }, 'Someone whispers it to you in an elevator.', '在电梯里，有人悄悄把号码告诉了你。')),
  a => message(a ? 'Word got around. A new applicant asks if they should do a PhD.' : 'Someone found a bookmark in a dissertation nobody has checked out since 1998. “Should I do a PhD?”',
    a ? '消息传开了。有个申请者问：“我该读博吗？”' : '有人在一本 1998 年后再也没借出过的论文里发现书签。“我该读博吗？”',
    reply('Send them the thing I got on day one.', '把第一天收到的东西寄给对方。', { hope: 3 }, 'Postage paid by the alumni office. Finally.', '校友办终于出了一次邮费。'),
    reply('“What are you trying to find out?”', '“你想弄明白什么？”', { confidence: 3 }, 'Three dots. Then a paragraph. Then a diagram.', '对方正在输入。一段话。一张图。')),
];

// These are the same answers as the questionnaire. The file is a snapshot of
// the applicant, so a later move or breakup doesn't rewrite the starting point.
export const personalFile = {
  whyHere: {
    question: ['There is one question I want answered.', '我有一个非弄明白不可的问题。'],
    prove: ['I want to prove I can.', '我想证明自己能行。'],
    love: ['I like the work. Nothing else fits.', '我喜欢做研究。别的事都不太对。'],
    stuck: ['It was the next thing on the list.', '清单上的下一步就是读博。'],
    visa: ['It’s also how I get to stay.', '这也是我能留下来的办法。'],
  },
  household: {
    alone: ['Living on my own', '一个人住'], partner: ['A partner', '有伴侣'],
    partnerFar: ['A partner in another city', '和伴侣异地'], kids: ['A partner and a small child', '伴侣和年幼的孩子'],
    parent: ['A parent who needs me', '有位长辈需要我照顾'],
  },
  firstGen: { yes: ['First in my family to try for a doctorate', '家里还没有人拿过博士学位'], no: ['Someone at home has a doctorate', '家里有人读过博'] },
  fear: { fraud: ['Getting found out', '被人看穿'], money: ['Running out of money', '钱花光了'], waste: ['Wasting the years', '白白耗掉这些年'], letdown: ['Letting someone down', '让某个人失望'] },
  dealbreaker: { health: ['My health', '健康'], money: ['The bills', '账单'], meaning: ['Losing faith in the work', '不再相信研究有意义'], never: ['Nothing. I’m finishing.', '没有。我一定要读完。'] },
};

// A single note can cross into the next file on this device. No account,
// public messages or free text. The next player chooses whether to keep it.
export const deskNotes = [
  { icon: 'doc', label: ['The deleted paragraph', '删掉的那一段'],
    body: ['“I have always been passionate about” takes up exactly as much space as a question. Here’s my red pen.', '“从小我就对这个领域充满热情”这句话占的地方，刚好够写一个问题。红笔给你。'], effects: { confidence: 3 } },
  { icon: 'coffee', label: ['An unused meal voucher', '没用掉的餐券'],
    body: ['Eat before the seminar. The catering count includes the speaker twice.', '报告开始前先吃饭。订餐名单里，主讲人算了两次。'], effects: { energy: 3 } },
  { icon: 'mail', label: ['A stamped envelope', '贴好邮票的信封'],
    body: ['There is room on the back of a rejection letter to write to someone you miss.', '拒信背面有块空白。够给你想念的人写封信。'], effects: { hope: 3 } },
];
