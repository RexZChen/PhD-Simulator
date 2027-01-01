import { timeStory } from '../data/errand-stories.js';
import { campusNote } from '../data/campus-notes.js';
import { basketAt,traderLine } from '../data/grocers.js';
import { monthFor,plans,startsAt } from '../data/agenda.js';
import { facultySearch } from '../data/placements.js';
import { shortcutsByStat } from '../data/quick-actions.js';
import { sealedPaper } from '../data/story.js';
import { local } from './reader-text.js';
import { shotReceipt } from './movie-script.js';
import { callbacks } from './movie-callbacks.js';

// The action is already the title. Give each shot one short, spoken beat.
// No verdict, promised reward or hint about the contents of a sealed letter.
const scene={
  study:[
    ['“Clearly.” You flip back four pages.','翻回去找了四页。原来「显然」是这意思。'],
    ['The cat has tenure at this table.','图书馆这张桌子，猫有终身席位。'],
    ['The solution skips the step you came for.','答案从第二行跳到第五行。你卡在第三行。'],
    ['Your study guide needs a table of contents.','复习提纲太长，得再写个提纲。'],
    ['You get it. Quick, write down why.','懂了！快，趁还懂，写下来。'],
    ['A footnote just saved you four chapters.','脚注一句话，讲明白了正文四页。'],
    ['You and the cat both lose your place.','猫爪一搭。刚才看到哪儿了？'],
    ['Two pages in. Time for a new bookmark.','看了两页，书签往前挪了一页。'],
    ['You can prove it. With the book open.','证明会写了。条件是书得摊开。'],
    ['The author leaves you a little exercise.','作者说留给读者。你把书往猫那边推了推。'],
    ['The cat lets you borrow the book.','猫挪了下爪子。你获准翻页了。'],
    ['The index says “see also.” You sigh.','翻到索引。好家伙，还得看另一本。'],
  ],
  class:[
    ['“This won’t be on the exam.” Pens stop moving.','“这段不考。”全班的笔都停了。'],
    ['The back row is trading adapters like currency.','后排正在以物易物。一个插头换两根线。'],
    ['You spot the typo before you copy it. Progress.','这回抄到一半就发现老师写错了。'],
    ['“Any questions?” You’re still on the last slide.','“有问题吗？”你还在抄上一页。'],
    ['A brave soul asks to see the last step again.','有人替全班问了，最后一步能再讲一次吗？'],
    ['It’s a group project. You make eye contact fast.','分组作业。赶紧跟旁边那位对个眼神。'],
    ['The proof ends right at the edge of the board.','最后一步刚好写到黑板边上。好险。'],
    ['“Any questions?” “Is this on the final?”','“有问题吗？”“老师，这个考吗？”'],
    ['You raise a hand. Three people nod.','你刚举手，后排三个人朝你点头。'],
    ['“You’ve all seen this.” You have now.','“这个大家都见过。”嗯，刚见到。'],
    ['You put a star next to the question mark.','没听懂，先画个星号。快画成银河系了。'],
    ['“One quick example.” The chalk snaps.','“再举个小例子。”粉笔都写断了。'],
    ['You ask about step two. So does the TA.','你问第二步怎么算的。助教也在等答案。'],
    ['The slides are online. That step isn’t.','课件传了。黑板上那一步没传。'],
    ['You copy the diagram. Including the typo.','图抄得很像。连错的地方都一样。'],
  ],
  lab:[
    ['You hit Run and spot the typo. In that order.','一点运行，就看见了拼写错误。'],
    ['Your old code wants your old laptop.','程序非要找你旧电脑上的一个文件。'],
    ['One more run. You said that two runs ago.','再跑一次。这话上上次也说过。'],
    ['You check the units. Then check them again.','横轴是秒还是毫秒？你坐直了。'],
    ['The lab fan changes pitch. You look up.','风扇换了个调。你抬头看进度条。'],
    ['The code works best when nobody’s watching.','你一盯着屏幕，进度条就不动了。'],
    ['You save the settings this time. All of them.','这回参数全记了。连没改过的也记了。'],
    ['You open the log at the scary end.','日志有一万行。你直接拉到底。'],
    ['You run the simplest version for comparison.','拿最简单的办法比一下。手心有点出汗。'],
    ['This run deserves its own lab meeting.','这一轮实验，够组会单聊一小时。'],
    ['A run called “quick_test” fills the queue.','任务名叫「测一下」。队里全是它。'],
    ['The server gets a fan. You get a paper cup.','服务器有专用空调。你有杯凉水。'],
  ],
  write:[
    ['You cut “novel.” One line closer.','删掉「首次提出」，刚好省出一行。'],
    ['Figure 2 moves to page 9. Again.','图二又跑到参考文献后面去了。'],
    ['You cut the title. The abstract grows.','标题短了。摘要又长了。'],
    ['“We prove.” Undo. “We think.”','“我们证明了”改成“我们观察到”。'],
    ['Miss a citation, meet a reviewer.','漏引的那个人，没准正在审你的稿。'],
    ['151 words. Which adjective gets tenure?','摘要超一个词。你盯着「显著」看了半天。'],
    ['Your favorite paragraph is a comment now.','最满意的那段，先注释掉。舍不得删。'],
    ['The clean copy has 37 comments.','文件叫「清稿」。右边还有 37 条批注。'],
    ['You print it. Now you can see the typo.','刚把稿子打出来，第一眼就看见错字。'],
    ['The margin has a page limit too, apparently.','页边写不下了。红笔拐了个弯。'],
    ['The coffee goes cold halfway through “First.”','“首先”写完，咖啡凉了。'],
    ['You type “in short.” Then cut a paragraph.','写完「简而言之」，你删了一整段。'],
  ],
  meeting:[
    ['“Quick update?” You turn the page over.','导师说简单讲讲。你把纸翻到背面。'],
    ['“Interesting.” You wait for the “but.”','导师说「有意思」。你等着那句「但是」。'],
    ['One more arrow. There goes your week.','导师补了一根箭头。你这周有活了。'],
    ['“Can we zoom in?” It’s a whiteboard.','导师说放大看看。你俩往白板挪了挪。'],
    ['Your PI circles the one dot you hoped to skip.','你最不想讲的那个点，被圈出来了。'],
    ['The word “just” appears in every suggestion.','导师提了三条建议。每条都以「顺手」开头。'],
    ['You bring one question and leave room for six.','带来一个问题。笔记本上先空出半页。'],
    ['You explain the axes before anyone can ask.','你抢先交代了横轴和纵轴的单位。'],
    ['Your PI uncaps the marker. You uncap yours.','导师拔下笔帽。你也拔了。'],
  ],
  meal:[
    ['You make it three bites without talking shop.','说好不聊科研。你们坚持了三口。'],
    ['Someone says “Reviewer Two.” You both laugh.','一提二号审稿人，你俩同时笑出了声。'],
    ['You split the check to six decimal places.','两个博士生分账，精确到小数点后六位。'],
    ['The noodles have a much firmer deadline.','现在最急的是这碗面。再聊就坨了。'],
    ['“How’s work?” “Try the broth.”','“论文怎么样了？”“你尝尝这个汤。”'],
    ['You save the last bite. For about a second.','打算把最后一口留到最后。就现在吧。'],
  ],
  coffee:[
    ['No Wi-Fi. You might actually talk.','店里没网。终于能好好聊两句。'],
    ['You toast eight hours of sleep. Someday.','碰个杯。祝咱俩早日睡够八小时。'],
    ['Two coffees. One shared yawn.','两杯咖啡。一个哈欠传来传去。'],
    ['“Decaf?” Both of you laugh.','“要低因的吗？”你俩都笑了。'],
    ['Cups clink. The first sip is all foam.','杯子一碰。第一口全是奶泡。'],
    ['You split a pastry and a very good rumor.','点心一人一半。八卦每人一整份。'],
  ],
  walk:[
    ['“Ten minutes on foot.” Sure, downhill.','招生办说步行十分钟。它只算了下坡。'],
    ['You take the long way around your PI’s office.','绕远一点，刚好避开导师办公室。'],
    ['The shortcut has its own set of stairs.','抄了条近路。多爬了两层楼。'],
    ['That clock tower can see you from anywhere.','走到哪儿，都躲不开钟楼那块表。'],
    ['You pass the lab. Keep going.','路过实验楼。忍住，继续走。'],
    ['A campus tour is gaining on you.','参观校园的家长团快追上来了。'],
    ['A good idea. Quick, say it twice.','突然有个好点子。赶紧默念两遍。'],
    ['Your legs get a turn after all that sitting.','坐得太久，前两步像在试用新腿。'],
  ],
  rest:[
    ['You get under the covers. Just to think.','钻进被窝想个问题。就想一会儿。'],
    ['For once the group chat can wait.','群里还在聊。你先躺着。'],
    ['You turn over. An excellent decision.','翻了个身。这个决定很对。'],
    ['One pillow. No required reading.','今天枕边没有必读文献。'],
    ['An email can wait. This pillow can’t.','邮件可以等等。枕头不行。'],
    ['You close both eyes for a second opinion.','左眼想睡。问了右眼，意见一致。'],
  ],
  phone:[
    ['“Quick question.” You plug in the charger.','对方说就问一句。你把充电线插上了。'],
    ['You pick your words. Then pick kinder ones.','话到嘴边，换了个客气点的说法。'],
    ['“How’s it going?” You start with the weather.','“最近怎么样？”你先讲了讲天气。'],
    ['You ask about their day. And actually listen.','你问对方今天怎么样。这回有空慢慢听。'],
    ['“You free?” A tough one.','“你有空吗？”这题有点难。'],
    ['The lab chat can wait its turn.','实验室群又响了。先聊完这句。'],
  ],
  shift:[
    ['Clock in. First job, unfold the chairs.','上班打卡。先把折叠椅撑开。'],
    ['For once, lifting something counts as paid work.','这班按小时算。椅子一把一把搬。'],
    ['The panel is on rent. You work it to pay rent.','台上讲生活成本。你在台下挣生活费。'],
    ['You’re on the clock, even for the last row.','最后一排也得摆齐。还在算工时呢。'],
    ['The time sheet has a box for “done.”','打工填工时表，居然有「完成」这一栏。'],
    ['The job posting said “moves furniture.” Fair.','兼职写着「布置会场」。一把椅子都没少算。'],
    ['A paid shift with an actual end time. Wild.','这份兼职写明了几点下班。好新鲜。'],
    ['The chairs stack. So do the hours.','椅子摞高一点，工时多记一格。'],
  ],
};

// A plate of food, a game of dice and packing lunches share the same
// broad camera category. A booked action always takes precedence over it.
const booked={
  swim:[
    ['Goggles on. Inbox out of range.','泳镜一扣，手机留在柜子里。'],
    ['At the wall, you forget which lap this is.','手碰到池壁。刚才第几趟来着？'],
    ['The lane is all yours. So is the slow end.','整条泳道就你一个。快慢自己定。'],
    ['Breathe in. Kick. Try that order again.','换气，蹬腿。脑子里只剩这两件事。'],
    ['A turn at the wall counts as a fresh start.','一蹬池壁，又能从头游一遍。'],
    ['You can’t hear notifications underwater.','头一埋进水里，消息提示音就没了。'],
  ],
  jobs:[
    ['Mock interview. Real sweaty palms.','模拟面试。手心的汗是真的。'],
    ['“Tell me about yourself.” How far back?','“请做个自我介绍。”你决定跳过童年。'],
    ['You try your interview answer without “um.”','试着把面试答案里的「呃」都去掉。'],
    ['Practice problem one. The cat gets a hint.','你给猫讲面试题。猫要求再提示一下。'],
    ['“Any questions for us?” You jot down six.','“你有什么想问的？”你记了六条。'],
    ['Your mock interviewer wants a shorter answer.','自我介绍才讲到本科。一分钟到了。'],
    ['“A time you failed?” Pick just one.','面试要讲一次失败经历。挑哪次呢？'],
    ['You rehearse saying the salary out loud.','练习报期望薪资。再试一次，别笑场。'],
  ],
  practice:[
    ['The short email to your PI took five drafts.','进度邮件给导师发短版。短版已改五遍。'],
    ['Subject line done. Now for the progress.','给导师的邮件写好标题了。还差进展。'],
    ['You move the good news above the screenshot.','给导师汇报进展，先把好消息挪到第一行。'],
    ['You check the attachment. And the recipient.','发给导师前，检查附件。再检查收件人。'],
  ],
  friend:[
    ['You call to say hi. There goes the battery.','本想打个电话问声好。电量快见底了。'],
    ['“Got a minute?” You find several.','“能聊一分钟吗？”你找出了好多分钟。'],
    ['You can hear a smile through the phone.','隔着电话，你也听出对方在笑。'],
    ['Neither of you asks about work. A record.','你俩聊了半天。谁都没问论文。'],
  ],
  crunch:[
    ['“One more edit.” You pull the chair closer.','“最后改一处。”你把椅子往前挪了挪。'],
    ['You delete a sentence you spent an hour on.','刚磨了一小时的那句，删掉只用了一秒。'],
    ['The draft gets your break, too.','赶稿赶得连休息时间都搭进去了。'],
    ['Another pass. The coffee goes untouched.','又改了一轮。咖啡就在手边，忘了喝。'],
  ],
  teach:[
    ['Office hours. “Does this count for credit?”','答疑第一问。“助教，这个算分吗？”'],
    ['You explain it twice. Now you get it too.','给学生讲了两遍。这回你也懂了。'],
    ['“Good question.” You reach for the answer key.','“这个问题很好。”你伸手去摸答案。'],
    ['Two students, three ways to break your example.','两个学生，给你的例题找出三种反例。'],
    ['“Will this be on the exam?” You miss asking.','学生问这个考不考。好怀念问这话的日子。'],
  ],
  seminar:[
    ['The talk starts. Somebody asks about lunch.','讲座刚开始，后排已经在问午餐在哪儿领。'],
    ['The speaker gets to slide two. A hand goes up.','讲到第二页，第一只手举起来了。'],
    ['A “quick comment” turns into a second talk.','“我补充一句。”第二场讲座开始了。'],
  ],
  international:[
    ['The visa office needs the original copy. Again.','去国际学生中心。原件复印件都带上。'],
    ['You bring every form with a number on it.','去问签证手续。带编号的表你全带了。'],
    ['A whole trip to ask which box to check.','专程去国际学生中心问该勾哪一格。'],
  ],
  firstgen:[
    ['First-gen lunch. Someone decodes “office hours.”','家里头一个读大学的，凑一桌聊怎么找老师。'],
    ['“Your folks ask what a TA is too?”','“你家里也问，助教到底算老师还是学生？”'],
  ],
  alumni:[
    ['An alum draws their “straight path.” Three loops.','校友说职业路线很直。笔尖拐了三个弯。'],
    ['You save the salary question for the hallway.','听校友聊求职。起薪留到散场再问。'],
    ['“How did you get that first interview?”','你问校友，第一场面试是怎么争取来的。'],
  ],
  proof:[
    ['The proof fits. You used the whole board.','证明写下了。白板也正好写满了。'],
    ['You reach the last line. Now prove line one.','推到了最后一行。回头还得证明第一行。'],
    ['You give “obvious” its own half of the board.','「显然可得」这一步，单独占了半块白板。'],
  ],
  writing:[
    ['The writing tutor wants to know who “we” is.','写作老师在「我们」底下画了线。“都有谁？”'],
    ['“Where’s the verb?” Both of you look.','写作老师问动词在哪儿。你俩一起找。'],
    ['The writing center lends you a red pen. Uh-oh.','写作中心递给你一支红笔。还有一支备用的。'],
  ],
  reproduce:[
    ['The README starts with “Simply…”','复现说明第一句是「只需」。'],
    ['You copy the seed. Then the software version.','随机种子对齐了。再核对软件版本。'],
    ['Time to try it on someone else’s machine.','换台电脑再跑。祈祷没漏传文件。'],
    ['The installation guide assumes it’s 2019.','安装教程要求一个早已停更的版本。'],
  ],
  rehearse:[
    ['“Next slide.” The whiteboard stays put.','试讲到「请看下页」。白板没动。'],
    ['You practice finishing before the marker dries.','白板试讲。争取在笔没水之前讲完。'],
    ['Your practice audience wants bigger letters.','刚试讲两句，后排就说字太小了。'],
  ],
  exchange:[
    ['You cut a “quick question” to one paragraph.','给前辈写信。「一个小问题」压到一段了。'],
    ['You debate “Hi” versus “Dear” for five minutes.','开头写「老师好」还是「您好」？五分钟了。'],
    ['You attach the example that actually breaks.','写信请教问题，附上真会报错的例子。'],
  ],
  games:[
    ['The dice have no respect for your model.','概率算得很准。骰子没听。'],
    ['One more roll. The postdoc wants a recount.','骰子刚落地，对面要求重算分数。'],
    ['You read the rules. They’ve already started.','你还在读规则，对面已经走了两步。'],
    ['The best move costs a friendship. Tempting.','这步能赢。代价可能是一个朋友。'],
  ],
  pantry:[
    ['At the food bank, you pack the bread on top.','在食品站帮忙装袋。面包得放最上面。'],
    ['One more bag of groceries. Two hands, please.','装好一袋食物。递过去时提醒了一句，当心沉。'],
    ['Two soup shelves. One says “Soup?”','食品站两排罐头。一排写「汤」，一排写「汤？」'],
    ['You slip an extra apple into the bag.','递出食品袋前，你又往里装了个苹果。'],
  ],
  groceries:[
    ['The small bag of spinach. You know yourself.','买小袋菠菜。上回那袋的教训还在冰箱里。'],
    ['You pick the fruit that can survive your week.','挑点耐放的水果。下周哪天回家吃还难说。'],
    ['Three colors of produce. The bar is low.','袋子里凑齐了三种颜色的菜。不错。'],
  ],
  mealprep:[
    ['Monday gets an apple. Tuesday gets one too.','周一的饭盒装个苹果。周二也来一个。'],
    ['Friday’s lunch goes under “Future Work.”','饭盒排好了。周五吃什么，留待后续研究。'],
    ['Three lunch boxes. One matching lid.','三个饭盒摆好了。只找到一个配套的盖子。'],
    ['Packing lunch for a very busy future you.','给忙得没空吃饭的自己，先装两盒饭。'],
  ],
  laundry:[
    ['You fold the shirt. One sock is still single.','衣服叠好了。旁边那只黄袜子还是单身。'],
    ['The dryer says one minute. You start folding.','烘干机说还剩一分钟。你先叠已经干的。'],
    ['You fold your good shirt. Both sleeves survived.','把见导师那件衣服叠好。两只袖子都还在。'],
    ['Clean shirt, hot out of the dryer. Small win.','刚烘好的衣服还热着。先抱一会儿。'],
  ],
  carcare:[
    ['You wipe the windshield. So that was a tree.','擦了擦挡风玻璃。前面原来是棵树。'],
    ['That spot on the glass is on the inside.','擦了半天。那块污渍在玻璃里面。'],
    ['Clear windshield. Now for the other half.','半边挡风玻璃擦亮了。换只手继续。'],
  ],
  pet:[
    ['One more pat. The client insists.','刚把手拿开，爪子又搭上来了。'],
    ['Your hand stops. A small complaint follows.','你停了两秒。床边传来一声抗议。'],
    ['Pet first. Check the time later.','再摸两下。几点了待会儿再说。'],
  ],
  nap:[
    ['Nine more minutes. You know the button by feel.','再睡九分钟。这个键闭着眼都能按中。'],
    ['The alarm works. So does snooze.','闹钟好用。贪睡键更好用。'],
    ['You set one alarm to sleep through on purpose.','第一个闹钟专门留着按掉。'],
    ['You turn the alarm down and the pillow over.','按掉闹钟，给枕头翻个面。'],
  ],
  support:[
    ['“Me too.” Two words you needed today.','互助小组里有人说「我也是」。你松了口气。'],
    ['Nobody here asks you for a productivity tip.','今天来互助小组，没人催你提高效率。'],
    ['You listen. No need to rehearse a reply.','这次听人说话，不用一边听一边想怎么答。'],
  ],
  postcard:[
    ['You draw your lab window on the postcard.','明信片上，你圈出了实验室那扇窗。'],
    ['One line left. “I miss you.”','明信片还剩一行。写「想你们了」。'],
  ],
  date:[
    ['Your partner steals a bite. Fair trade.','伴侣夹走一口面。你拿走一块甜点。'],
    ['Dinner for two. No room for a third author.','两个人的晚饭。今晚不加第三作者。'],
    ['“How was your day?” You start at breakfast.','伴侣问今天过得怎样。你从早饭讲起。'],
  ],
  distance:[
    ['“Three, two, one, play.” You’re two seconds off.','异地约好同步看。片头就差了两秒。'],
    ['The joke lands on the other end first.','电话那头先笑了。你这边还没演到。'],
  ],
  storytime:[
    ['“Again.” The little critic likes this draft.','孩子说再读一遍。原稿重投，不用改。'],
    ['Your kid corrects the cat’s accent.','猫咪的配音不对。孩子示范了一遍。'],
  ],
  parentcall:[
    ['“Have you eaten?” You both ask at once.','视频一接通，两边同时问「吃了吗？」'],
    ['You help aim the camera. Hello, ceiling.','家里接起视频。先和天花板打了个招呼。'],
    ['You ask to see the tomato plant on the balcony.','家里阳台的番茄怎么样了？镜头转了过去。'],
  ],
};
const culture={
  film:[
    ['A film screening. Nobody asks for your slides.','今天看电影。总算不用自己讲幻灯片了。'],
    ['For once the projector is someone else’s job.','放映机归别人管。你只管看电影。'],
  ],
  hometown:[
    ['“How much soy sauce?” “You’ll know.”','家乡菜第一步，问清楚「适量」到底是多少。'],
    ['Same hometown. Two recipes for one soup.','同乡做同一道汤。两个人，两套做法。'],
  ],
  archive:[
    ['This old photo needs a caption. You know it.','老照片缺个说明。这个地方你认得。'],
    ['You recognize the street before the people.','翻老照片。先认出了街，再认出人。'],
  ],
  reunion:[
    ['You save a place at the New Year table.','年夜饭多摆一副碗筷，给晚到的同学。'],
    ['New Year dinner. Somebody counts the bowls.','年夜饭先数碗。又要多添一副筷子。'],
  ],
  moon:[
    ['One mooncake. An intense debate about fractions.','分一个月饼，几个人算起了分数。'],
    ['You split the mooncake right through the yolk.','月饼这一刀刚好平分了蛋黄。'],
  ],
  iftar:[
    ['You count bowls while the iftar soup simmers.','开斋饭的汤还在熬。你先数一遍碗。'],
    ['One more bowl of soup for a late arrival.','给晚到的人留一碗热汤。'],
  ],
  shabbat:[
    ['Shabbat dinner. You double-check every name.','安息日晚餐的座位牌，名字再核一遍。'],
    ['You leave room for one more place card.','座位牌写好了。再给客人留个位置。'],
  ],
  choir:[
    ['The choir takes a breath. All at once.','合唱团一起换气。这次你跟上了。'],
    ['You circle the note that keeps escaping you.','又唱低了一点。你把那个音圈了出来。'],
  ],
  potluck:[
    ['You bring a family recipe and a spare spoon.','聚餐带了道拿手菜。还多带了把勺子。'],
    ['“Who made this?” You raise your hand.','聚餐有人问这道菜谁做的。你举了下手。'],
  ],
  call:[
    ['You pick a family photo with everyone in frame.','挑一张全家都在镜头里的照片。真难。'],
    ['You keep the blurry one. Everyone’s laughing.','这张有点糊。大家都在笑，留着。'],
  ],
};
const course={
  ml:['“Why did the loss drop?” You check the split.','老师问损失怎么降了。先查数据分错没有。'],
  nlp:['The parser gets lost halfway through the sentence.','句子分析到一半，主语找不到了。'],
  systems:['One server goes down. Three more follow.','一台服务器断电。为什么倒了四台？'],
  theory:['“What if n is one?” The room goes quiet.','“如果 n 等于一呢？”教室突然安静了。'],
  hci:['Five users. Six ways to miss the button.','五个用户，六种找不到按钮的方法。'],
  robotics:['The arm has one job. Please spare the mug.','机械臂练抓杯子。求它给实验室留一个。'],
  proof:['“By induction.” You ask about the first case.','老师写下「用归纳法」。你问第一步呢。'],
  machine:['“Does it run?” “On whose computer?”','“程序能跑吗？”“您指谁的电脑？”'],
  critique:['You check the author list before speaking up.','准备挑毛病。先确认作者坐不坐在台下。'],
  springLab:['You ask if the demo can have a backup video.','你举手问，演示能不能备段录像。'],
  methods:['“Pick the metric before you see the scores.”','老师说先定指标再看分数。有人默默低头。'],
  secondFall:['“Show your assumptions.” You underline that.','“假设条件要写出来。”你把这句圈了。'],
  writing:['“Lose the first sentence.” There goes an hour.','“第一句删掉。”你昨晚磨了一小时。'],
  oral:['“Could you say that without the acronym?”','口试练习。老师请你把缩写都说成人话。'],
  section:['The TA has a question about the answer key.','助教也有个问题想问标准答案。'],
};
const focus={
  coursework:[
    ['Problem 1 has a part (g). You turn the page.','作业第一题分七小问。你翻到了背面。'],
    ['The homework asks you to explain your answer.','作业还要写解题思路。你得先想起怎么做的。'],
    ['The hint is a chapter number.','作业给了提示。提示是整整一章。'],
    ['“Show your work.” You find a second notebook.','“请写出过程。”你又拿了个本子。'],
    ['The syllabus says “roughly four hours.” Per what?','大纲写着「大约四小时」。每题吗？'],
    ['The rubric gives one point for your name. Done.','写名字有一分。拿下。'],
    ['The sample solution is named “attempt 6.”','参考答案的文件名里有个「第六次尝试」。'],
    ['You check whether the lowest grade gets dropped.','你又查了一次，最低那次作业算不算分。'],
    ['Your study group is stuck. On different parts.','学习小组全卡住了。好在卡的地方不同。'],
  ],
  practice:[
    ['You practice answering “Why?” three times.','备考先练一件事。连答三个「为什么」。'],
    ['The committee in your head wants an example.','想象中的委员追问，能举个例子吗？'],
    ['You rehearse a calm “I don’t know yet.”','练习心平气和地说「这个我还不知道」。'],
    ['You try explaining it without looking down.','把书合上讲一遍。讲到一半又打开了。'],
    ['You practice saying “no” without a preamble.','练习直接说「不能」。前面别垫五句话。'],
    ['The timer goes off. You’re still on motivation.','计时器响了。你还在讲为什么做这题。'],
    ['One more dry run, this time with interruptions.','再练一遍。这回得有人中途打断你。'],
    ['You hide the notes and immediately miss them.','你把讲稿扣过来。下一秒就想它了。'],
    ['“What if you’re wrong?” You save that for last.','“要是你错了呢？”这题留到最后练。'],
    ['You test the short answer. Eleven minutes.','你试了下精简版的回答。十一分钟。'],
    ['Even your imaginary committee is running late.','想象中的委员都没能准点到齐。'],
    ['You practice drawing a straight line in public.','练习当众画出一条不抖的直线。'],
    ['You cut two slides. Now you miss the second one.','删了两页。想想还是留一页吧。'],
  ],
  internship:[
    ['First, figure out who owns the company server.','实习第一步，弄清哪台服务器归谁管。'],
    ['Your intern account needs one more permission.','实习账号又缺一个权限。'],
    ['The onboarding guide has an onboarding guide.','实习生手册也有一本使用手册。'],
    ['You look up the team’s favorite acronym. Again.','同事又说了个缩写。你悄悄查了一下。'],
  ],
  feedback:[
    ['“Could you skim this?” You attach the short draft.','请同门帮忙看稿。挑了最短的那一版。'],
    ['You ask a labmate where you lost them.','请同门标一下，从哪句开始看不懂。'],
    ['You send one figure and one specific question.','发给同门一张图。只问一件事，看得懂吗？'],
  ],
  career:[
    ['One page for the résumé. The CV gets a sequel.','简历要压到一页。学术版已经有续集了。'],
    ['A whole project. One bullet on the résumé.','把一整个项目塞进简历的一行。'],
    ['You replace “helped” with what you actually did.','把简历里的「参与」换成自己到底干了啥。'],
    ['Your résumé is one line over. Goodbye, hobbies.','简历多出一行。爱好先牺牲了。'],
    ['The job asks for teamwork. You think of revisions.','岗位要求团队协作。你想起了合写论文。'],
    ['You read the CV aloud. One date looks wrong.','简历念了一遍。这个年份好像不对。'],
  ],
  polish:[
    ['The axes need units. Both of them.','横轴忘了写单位。再一看，纵轴也是。'],
    ['The legend covers the best part of the plot.','图例正好挡住最好看的那段曲线。'],
    ['You print in grayscale. All six lines vanish.','黑白打印试了一下。六条曲线变成一条。'],
    ['You enlarge the labels. Now you need a bigger plot.','图里的字放大了。现在图装不下了。'],
  ],
  coordinate:[
    ['Three coauthors. Two time zones. One empty poll.','三个合作者，两个时区，凑不出一小时。'],
    ['You send the link labeled “Edit this one.”','给合作者发链接。特意写了「请改这版」。'],
    ['You check who still needs access to the draft.','还有谁打不开稿子？你又查了一遍权限。'],
  ],
  network:[
    ['You send a follow-up before you forget the name.','趁还记得名字，先跟同行打个招呼。'],
    ['“Great talk.” You add the part you liked.','“讲得真好。”你补了一句具体好在哪儿。'],
    ['You remind them which poster you stood next to.','担心对方想不起你，补了个海报编号。'],
  ],
  revise:[
    ['“One more edit.” You open a fresh red pen.','“再改一点。”你拆了支新红笔。'],
    ['You fix the sentence that made sense yesterday.','昨天还看得懂的那句，今天得重写。'],
    ['You check every reference to the old figure.','图号一改，全文都得跟着找一遍。'],
  ],
};

// These callbacks require a previous completed booking, never a cancelled
// slot or an invitation that is still in the future.
const again={
  shift:['Same chairs, new floor plan. You clock in.','还是上回那批椅子。这一班改摆成圈。'],
  swim:['Back in the pool. You remember the goggles.','又来游泳。这回记得先戴泳镜。'],
  laundry:['The yellow sock is back. Where’s its partner?','上次那只黄袜子又来了。对象呢？'],
  jobs:['Same mock question. This time you get to the point.','又练上次那道面试题。这回先说结论。'],
  mealprep:['You put the lids on before losing them this time.','又来装盒饭。这回装完一盒就盖一盒。'],
  coffee:['Same café. You remember the order this time.','又来这家咖啡馆。这次记得对方喝什么。'],
  pantry:['You know where the extra bags are now.','又来帮忙装袋。这次知道备用袋放哪儿了。'],
  practice:['You dig up the last update and hit Reply.','翻出上封进度邮件。直接在下面接着写。'],
  rehearse:['This run-through starts at last time’s stumble.','再练一遍。从上回卡壳的地方开始。'],
  reproduce:['Same code, same seed. You saved both this time.','又跑一遍。这回代码和随机种子都存了。'],
  games:['A rematch. This time you read the rules first.','再来一局。你决定先读规则。'],
  support:['You pick up where you left off last time.','上回没讲完的事，今天接着聊。'],
  parentcall:['You ask how the tomato plant is doing.','又给家里打视频。先问阳台的番茄怎么样了。'],
};

// These cues only apply while the corresponding action is on screen.
// In particular, stress on a pool day should never turn into a reading gag.
const stressed={
  study:['Same sentence. Fourth lap.','同一句话读第四遍了。先放下笔。'],
  class:['You miss a line worrying about the last one.','还在琢磨上一行。又漏抄了一行。'],
  write:['You reread the same comment. It hasn’t softened.','同一条批注看了三遍。语气没变好。'],
  lab:['You hover over Stop. Let it run.','手放在停止键上。再等等。'],
  meeting:['A pause. You start defending the axis labels.','导师一沉默，你连坐标轴都开始解释。'],
  walk:['You count the steps to the next tree.','走到下一棵树，慢慢数了十几步。'],
  phone:['You turn off the typing indicator.','光是看着「正在输入」就紧张。关掉。'],
  swim:['Face in the water. Just count the strokes.','一头扎进水里。只管数自己划了几下。'],
  jobs:['You try the first sentence again. Slower.','面试第一句又说快了。慢一点，再来。'],
};
const tired={
  study:['Your chin hits the book. Back to page four.','下巴碰到书了。刚刚看到第几页？'],
  class:['That nod was almost an answer.','头一低，老师以为你听懂了。'],
  write:['Your finger dozes off on the space bar.','打了个盹。空格键按出了半页纸。'],
  lab:['You yawn. The progress bar gains one pixel.','打了个哈欠。进度条挪了一格。'],
  meeting:['That was a yawn. You make it a question.','打哈欠张了嘴。干脆顺势提个问。'],
  walk:['The next bench looks awfully good.','前面那张长椅，越看越顺眼。'],
  rest:['Your eyes close before you finish the yawn.','哈欠还没打完，眼睛已经闭上了。'],
  shift:['Two chairs at once? One will do.','刚想一次搬两把。算了，还是一把吧。'],
  swim:['One easy lap. Rest at the wall.','慢慢游一趟。到池边歇口气。'],
};
const topics={
  ml:['A perfect score. Did you test on the training set?','满分？赶紧查查是不是拿训练集当考卷了。'],
  systems:['One slow machine. The whole cluster waits.','一台机器慢了。整个机房等它。'],
  hci:['The user clicks the part you made decorative.','用户一个劲地点那块装饰。'],
  theory:['You try a smaller case. Even smaller.','先用小例子试试。还能再小点。'],
  robotics:['The robot arm takes the scenic route.','机械臂想走条远路。你先护住杯子。'],
  nlp:['The model still thinks “great” is a compliment.','模型觉得「你可真行」一定是在夸人。'],
};
function cues(s,shot) {
  const {kind,id,start,variant,season}=shot;
  const early=start<660,late=start!=null?start>=1080:shot.night;
  const lines=[];
  const key=id==='swim'||id==='jobs'?id:kind;
  if(shot.stress && stressed[key]) lines.push(stressed[key]);
  if(shot.tired && tired[key]) lines.push(tired[key]);
  if(key!==kind) return lines;
  if(kind==='study') {
    if(early) lines.push(['First one in. Except for the cat.','你第一个到图书馆。猫不算。']);
    if(late) lines.push(['The window is a mirror now. Still on page six.','窗户照得见人了。还在第六页。']);
    if(s.month<12) lines.push(['You look up the course number. Right book?','博一的第一道题。书是不是拿错了？']);
    else if(s.month<24) lines.push(['A first-year asks for your old notes. Uh-oh.','博一的来借笔记了。你先翻开看了一眼。']);
  }
  if(kind==='class' && shot.source==='class' && course[id]) lines.push(course[id]);
  if(kind==='meeting') {
    if(s.relationship?.trust<35) lines.push(['Your PI sighs. You check both axes again.','导师一叹气，你赶紧再看一遍坐标轴。'],
      ['Your PI says your full name. You sit up.','导师叫了你的全名。背一下挺直了。']);
    if(s.relationship?.trust>70) lines.push(['You show your PI the messy plot first.','第一张就给导师看了最乱的那张图。']);
    if(s.month>=72) lines.push(['Year seven. Your PI draws a finish line.','博七了。导师先在白板上写「毕业」。']);
  }
  if(kind==='write' || kind==='lab') {
    if(early) lines.push(kind==='write'?['First draft before the first email.','趁第一封邮件还没来，先写两句。']:
      ['You beat the rush to the lab server.','趁大家还没来，先去服务器排个队。']);
    if(late) lines.push(kind==='write'?['The lamp is still on. Just one more sentence.','台灯还亮着。再改最后一句。']:
      ['After dark, the server lights steal the show.','天黑了。机房里数服务器的灯最精神。']);
    const project=!sealedPaper(s) && s.projects?.find(p=>p.id===s.activeProjectId);
    if(kind==='write' && project?.kind==='thesis') lines.push(
      ['You give three papers one introduction.','几篇论文怎么串起来？先给它们写个共同的开头。'],
      ['One thesis. Four definitions of the same term.','合到大论文里才发现，同一个词有四种定义。']);
    if(kind==='write' && project?.status==='Drafting') lines.push(
      ['Methods first. At least you were there.','先写方法。至少那天你在场。']);
    if(kind==='lab' && project?.status==='Idea') lines.push(
      ['You build the smallest demo you can get away with.','先拼个最小的演示。能动就行。']);
    const topic=project?.topic||s.player?.profile?.topic;
    if(kind==='lab' && topics[topic]) lines.push(topics[topic]);
  }
  if(kind==='walk') {
    if(season==='winter') lines.push(['Both hands go straight into your pockets.','手一出袖口，又缩了回去。']);
    else if(variant%3===2) lines.push(['Rain. You take the route with more awnings.','下雨了。挑条屋檐多的路走。']);
    if(late) lines.push(['You walk home by the lit windows.','沿着亮灯的那排窗户，慢慢走回去。']);
  }
  if(kind==='rest' && variant%2===1) lines.push(s.flags?.cat || s.flags?.dog?
    ['A paw asks for your undivided attention.','爪子往手上一搭。行，先陪你。']:
    ['You close the laptop. The fan works overtime.','你合上电脑，风扇又加了会儿班。']);
  return lines;
}

// In an insert the story has already happened. Quote a short, complete
// sentence from that receipt when possible. The journal keeps the full entry.
const purchase={
  bowl:[
    ['“For here?” “For here.”','“打包吗？”“在这儿吃。”'],
    ['He starts cracking your egg as you walk in.','人刚进店，老板已经在磕蛋了。'],
    ['Two whole yolks. “That one broke.”','老板说煎破了一个。明明两个蛋黄都好好的。'],
    ['“Graduate yet?” “Raise your prices yet?”','“毕业没？”“涨价没？”你俩一起摇头。'],
    ['“The usual?” Here comes the big bowl.','“老样子？”大碗已经拿出来了。'],
    ['The new cook learns you eat in.','新师傅听见后厨喊「这位在店里吃」。'],
    ['Your window seat is free again.','老板收起报纸，把窗边的位子留给你。'],
  ],
  wash:[
    ['They even folded the socks.','取回衣服一看，连袜子都叠好了。'],
    ['Your phone is ringing under the fitted sheet.','床单还热着。手机在下面响了。'],
    ['The laundry got your name right. Finally.','取衣条上，名字终于拼对了。'],
    ['They bagged your paper clip separately.','回形针也有单独的小袋子。'],
  ],
  pool:[
    ['No phones by the pool. When do they close?','泳池禁带手机。你问能游到几点。'],
    ['“Knew you’d be back.” Your missing goggles!','“就知道你还来。”前台递来上次落下的泳镜。'],
    ['You and a professor share a lane. “Sorry!”','和教授共用一条泳道。两个人都在说对不起。'],
    ['“Lane three’s free.” You haven’t even asked.','“三号道空着呢。”你还没开口。'],
    ['One more minute in the water.','再泡一分钟。就一分钟。'],
  ],
  compute:[
    ['Cloud run done. Lab queue, still #42.','云端跑完了。实验室这边还排第 42 位。'],
    ['Same curve twice. Make one dashed.','两条线完全重合。把其中一条改成虚线。'],
  ],
  mock:[['“What part did you do?” Lead with that.','“哪部分是你做的？”刚才那句放第一行。']],
  pin:[['“Could you put the red dot in the corner?”','“红点往右上角挪点。对，就是这股心慌。”']],
  print:[['You underline your name on the copy for home.','寄回家那本，先在自己的名字下面画条线。']],
  parcel:[
    ['“Don’t waste money.” Dad texts his sock size.','“别乱花钱。”爸又发来一遍袜子尺码。'],
    ['Your last box is now full of onions.','包裹到家了。上回那个箱子装满了洋葱。'],
    ['“Do they make a bigger towel?”','“上次那条毛巾，有大一点的吗？”'],
    ['Same address back home. Yours changed again.','收件地址没变。寄件人地址又要改。'],
    ['“What was the one with the blue lid?”','“那个蓝盖子的，叫什么来着？”'],
  ],
  sofa:[['New sofa, old throw. You almost missed it.','新沙发盖了旧沙发巾。差点没看出来。']],
  till:[['Test receipt. “HAVE YOU EATEN?” $0.00.','新机试打。品名「吃饭了吗」，单价零元。']],
  dinner:[
    ['Your turn to pay. Add dessert.','上次那顿面，这次请回来。再加份甜点。'],
    ['Two dessert spoons. Two phones ignored.','两把甜品勺。两部手机都没人理。'],
    ['A handwritten coupon for soup. Never expires.','收到一张手写面券。有效期，永久。'],
    ['A pair of chopsticks waves from the corner.','角落里有人拿筷子冲你招手。'],
    ['Both phones go under a napkin.','手机摞起来，盖上餐巾。开饭。'],
  ],
  chair:[['Six-year warranty. Permanent address?','椅子保修六年。保修卡上要填永久住址。']],
};
const walkTogether=[
  ['“Shortcut?” You both take the long way.','“抄近路吗？”你俩默契地绕了个远。'],
  ['You slow down to hear the rest of the story.','故事还没讲完。你俩都放慢了脚步。'],
  ['You walk a whole block without saying “paper.”','走了一条街，谁都没提论文。'],
  ['“One more block?” You nod.','“再走一个街区？”你点了点头。'],
];
const letters=[
  ['CV attached. Is that the right school’s name?','简历附好了。求职信里的校名对吗？'],
  ['Your cover letter still says “Dear NAME.”','求职信开头还是「尊敬的某某教授」。'],
  ['The search committee wants separate PDFs.','简历和求职信要分开传。又得拆文件。'],
];
// Companion beats to the two alternating agenda outcomes. Keep the final
// gag intact instead of clipping the middle of a sentence on a small phone.
const payoffs={
  seminar:[['You take home the answer on a pizza plate.','披萨吃完了。画着答案的纸盘带回家。'],
    ['Same pizza. This time you follow slide two.','披萨没换。这回你听懂了第二页。']],
  teach:[['You finally solve that undergrad problem.','本科跳过的那题，今天一起做出来了。'],
    ['The student explains it. You hand over the pen.','这回换学生给你讲。把好笔递过去。']],
  international:[['“Originals.” Three kinds of photocopy.','文件夹上写「原件」。里面三种复印件。'],
    ['They recognize your folder before your face.','办事员先认出了文件夹，然后才认出你。']],
  firstgen:[['Six people just found out it’s okay to drop in.','原来答疑时间可以直接去。六个人掏出了日历。'],
    ['You add a column for who can actually help.','机构缩写表多了一栏，写着「谁真能帮忙」。']],
  alumni:[['At last, a salary figure. Hold that elevator.','终于听到起薪了。快按住电梯开门键。'],
    ['The “straight path” has three loops.','校友说一路很顺。笔尖转了三个圈。']],
  proof:[['That “immediate” step took two hours.','课本里的「显然可得」，你推了两小时。'],
    ['One board of proof. Three boards erased.','证明只占一块白板。擦掉的占三块。']],
  writing:[['“We did it.” There goes half the passive voice.','“谁做的？”“我们。”被动句少了一半。'],
    ['Forty words cut. The sentence still works.','一句话删了四十个词。意思一点没变。']],
  reproduce:[['The missing file was on your desktop.','果然漏了个文件。一直在你桌面上。'],
    ['The README finally includes step zero.','复现说明终于补上了「第零步」。']],
  rehearse:[['“Next slide.” Oh, right. No projector.','“请看下一页。”哦，投影仪关了。'],
    ['A minute to spare. You practice “I don’t know.”','还剩一分钟。正好练练怎么说「我不会」。']],
  coffee:[['The open tab says “What else can PhDs do?”','电脑上还开着「博士毕业能转什么行」。'],
    ['Both phones face down. Both coffees cold.','两部手机都扣着。咖啡也都凉了。']],
  exchange:[['One answer and an even better question.','回信里有答案。还多了个更好的问题。'],
    ['The “quick question” thread now scrolls.','标题还是「一个小问题」。邮件已经翻页了。']],
  games:[['The rules are final. The author’s not here.','规则写死了。作者不在场，改不了。'],
    ['The postdoc wins before your second turn.','还没轮到你第二次，博后已经统一大陆。']],
  pantry:[['Relief arrives on time. You check twice.','接班的人准时到了。你看了两遍表。'],
    ['The next shelf says “Optimistically, soups.”','隔壁的货架也贴了标签。「姑且算汤」。']],
  groceries:[['Three colors. “Having company?”','买了三种颜色的菜。收银员问家里来客人了？'],
    ['Small bag of spinach. You learned last time.','只买一小袋菠菜。上回那袋放到过期了。']],
  mealprep:[['Four lunches packed. Friday is future work.','四天的饭装好了。周五留待后续研究。'],
    ['The freezer has better docs than the lab.','每盒都有标签。冰箱的文档比实验室齐全。']],
  laundry:[['Clean shirt. One job requirement met.','衬衫洗好了。求职要求满足了一条。'],
    ['Both socks made it home. Small sample size.','两只袜子都回了家。样本量为二。']],
  carcare:[['Clean glass. The campus has a skyline!','玻璃里侧擦干净了。学校居然有天际线。'],
    ['Your first parking ticket has faded to white.','车里那张停车罚单，字都褪没了。']],
  pet:[['Great review. Five more minutes, please.','评价很高。评审要求再玩五分钟。'],
    ['The box beats the toy you made from it.','纸箱做了个玩具。它只想要纸箱。']],
  swim:[['Eight lengths. No PI approval needed to turn.','游完八个来回。每次掉头都不用请示导师。'],
    ['Your only ranking today is the shower line.','今天只关心，洗澡还得排几个人。']],
  nap:[['You wake up. What year of grad school is this?','闹铃响了。等会儿，我博几了？'],
    ['You beat the alarm. Let it sleep in.','比闹钟先醒。今天换它睡懒觉。']],
  support:[['You say the hard part. Somebody nods.','最难开口的那句说出来了。对面有人点头。'],
    ['Someone remembers where you left off.','有人记得你上次说到哪儿了。']],
  postcard:[['You sketch your window on the postcard.','明信片背面，画上你常坐的那扇窗。'],
    ['One line left. “I miss you.”','最后一行填满了。「想你了」。']],
  date:[['You get to tell the whole story of your day.','从早饭讲到晚饭，伴侣一直听着。'],
    ['You split dessert. Both names fit the check.','甜品一人一半。小票不争谁排第一。']],
  distance:[['The laugh arrives two seconds before the joke.','那头先笑了。你这边还有两秒才到笑点。'],
    ['The credits end. Neither of you hangs up.','字幕都滚完了。谁也没挂电话。']],
  storytime:[['“Again.” A resubmission with no edits.','“再读一次。”全文重投，一个字不许改。'],
    ['Your child reads you the ending.','今天换孩子念结局给你听。']],
  parentcall:[['The tomato plant back home has its first flower.','镜头一转，家里的番茄开了第一朵花。'],
    ['A tomato close-up. Laughter off camera.','番茄特写。笑声从镜头外传来。']],
  film:[['Seven minutes of credits. Everyone gets a name.','片尾滚了七分钟。所有人都署了名。'],
    ['For half a movie, you forgot about Figure 3.','电影看到一半，把图三的误差线忘了。']],
  hometown:[['One missing ingredient. Three maps open.','少了种家乡的调料。三个人打开了地图。'],
    ['Everyone knows the taste. Nobody agrees on a name.','味道都说对。菜名还没吵明白。']],
  archive:[['The librarian recognizes that old shop.','图书管理员认出了照片里那家老店。'],
    ['New bus route. Same old delay.','照片里那趟车，线路改了，还是晚点。']],
  reunion:[['Three voice notes. All three say “a little.”','家里回了三条语音。三种语气说「适量」。'],
    ['They meant the bigger spoon.','刚记好放几勺，家里说是另一把大勺。']],
  moon:[['Six people. One mooncake. Out comes the ruler.','六个人分月饼。有人掏出了尺子。'],
    ['Whoever cuts gets the last slice. Agreed.','最后一块归切月饼的人。全票通过。']],
  iftar:[['The pot comes with a ladle and an invitation.','借了口大锅，捎来一把汤勺和一句「下回也来」。'],
    ['The soup pot gets out more than you do.','锅装满汤送回去。它比你爱串门。']],
  shabbat:[['Two candles drawn next to your name.','轮到你的座位牌，名字边上画好了两支蜡烛。'],
    ['A late guest. One more place card.','临开饭来了位客人。又添了一张座位牌。']],
  choir:[['You miss the cue. The conductor gives it again.','晚进了一拍。指挥又给你打了个手势。'],
    ['A stronger opening. This time you get a demo.','又被要求开头有力点。这回有人示范了。']],
  potluck:[['The sign-up sheet has a tab just for spoons.','聚餐表格里，光勺子就占了一个分页。'],
    ['Your name goes home on somebody else’s bowl.','写着你名字的标签，跟别人的碗回家了。']],
  call:[['Three generations point at the mute button.','二月的截图里，三代人一起指着静音键。'],
    ['Everyone’s in the photo. The filter stays on.','人齐了。角落里还有人没关滤镜。']],
};
// A failed gamble and a successful one can use the same picture. Resolve
// compact wording from the logged line, never by rolling the action again.
const quick={
  earplugs0:['You sleep through the upstairs furniture move.','楼上半夜又挪家具。你一觉睡到天亮。'],
  webinar0:['No fatigue webinar certificate. Excellent nap.','错过了抗疲劳讲座。睡得真好。'],
  snacks2:['“Enjoy!” freezes. Lunch is spent on hold.','机器卡在「请享用」。午饭时间全给了客服。'],
  catering1:['Two kinds of milk. Seventeen stirrers.','剩下牛奶、燕麦奶和十七根搅拌棒。'],
  catering2:['“Here to help?” You end up folding tables.','“来帮忙的吧？”最后折了二十分钟桌子。'],
  shredder0:['Eight pages shredded. Zero requests to clarify.','碎纸机连吃八页。一次没让你解释。'],
  unsubscribe0:['One last mindfulness email. You feel better.','正念中心最后一封邮件。果然舒服多了。'],
  vent0:['Your friend does the printer voice. You lose it.','朋友学打印机喊「请放纸」。你笑出了声。'],
  vent2:['Next booth over. “That policy was my idea.”','隔壁桌传来一句「这规定是我提的」。'],
  redo0:['That “immediate” step takes half a page.','答案里的「显然」，自己写要半页纸。'],
  recording0:['“Obviously” comes up three times. Start there.','回放里说了三次「显然」。就从这三处复习。'],
  steps0:['Two “routine” steps. Eleven lines on paper.','老师跳过的两步，你写了十一行。'],
  office0:['The TA quietly turns back to the definition.','助教看完第一行，默默翻回了定义那页。'],
  pastpaper2:['Two hours. Done! Wait. “Page 1 of 5.”','两小时写完。页脚小字「第 1 页，共 5 页」。'],
  typo0:['The correction includes your counterexample.','老师发了勘误，课上还讲了你的反例。'],
  typo1:['Fourteen “Following” replies. No instructor.','十四个人回了「蹲」。没有一个是老师。'],
  margins0:['The missing abstract sentence fits the margin.','摘要里卡了一周的那句，写在了页边。'],
  recipe0:['Four exceptions to the “default” settings.','所谓默认设置，光例外就有四条。'],
  photos0:['Your proof is right behind the birthday cake.','生日蛋糕后面，刚好拍全了那段证明。'],
  photos2:['Your own handwriting. “Tried this last year.”','新想法边上是自己的字。「去年试过」。'],
  elevator0:['“In recent years…” Ding. Try again on the way down.','刚说到「近年来」，电梯到了。下楼重来。'],
  dread0:['You explain why it matters. No grad date needed.','解释研究意义时，总算没提自己的毕业日期。'],
  cards0:['You drop the cards. The new order works better.','卡片撒了一地。捡起来的顺序反倒更好。'],
  stranger2:['Rehearsal ends at word three of the title.','题目第三个词就解释了整场。'],
  grill1:['“More of a comment.” Forty minutes’ worth.','同门说「补充一句」。讲了四十分钟。'],
  ablation0:['Three weeks of code off. Same score. Twice as fast.','关掉写了三周的功能。同分，速度翻倍。'],
  cleanrun0:['Missing file found in “Safe to delete.”','缺的文件找到了。在「放心删」文件夹里。'],
  backfill0:['Your run finishes before your coffee does.','任务见缝插针跑完了。咖啡都没喝完。'],
  backfill1:['Start time changed to “a Tuesday.”','预计周二开跑。没说哪个周二。'],
  oldscript1:['“Come by my desk.” It’s a printer now.','说明让你去工位问。工位上现在是打印机。'],
  secondbench2:['“Why is the answer in the input?”','“要预测的那一列，怎么也在输入里？”'],
  guestview0:['Your best work was behind “Request access.”','最得意的作品，点进去显示「申请权限」。'],
  jobverbs0:['You move the project you led to the top.','三家都看重主导经验。把自己带的项目挪上去。'],
  cvtrade0:['Your best line moves up from page two.','简历最亮眼的那行，终于从第二页搬了上来。'],
  cvtrade2:['Start date, September 2092. Sent it out yet?','入学时间写成了 2092 年。还没投出去吧？'],
  shortlist1:['“Holistic review.” You file it under “No data.”','“综合考虑。”你在笔记里填了「无数据」。'],
  shortlist2:['“What do young people want?” You get the mic.','“年轻人想要什么工作？”话筒递到了你手上。'],
  gradcoffee2:['You edit their application until closing time.','反过来帮对方改申请，改到了咖啡店打烊。'],
  praise0:['“Beautiful argument.” Straight to the fridge.','“论证漂亮。”打印出来，贴上冰箱。'],
  praise1:['Search for “fine.” Six parking tickets.','搜了个 fine。跳出来六张停车罚单。'],
  praise2:['“Good writing, wrong answer.” Clear history.','“写得好，答错了。”你清掉搜索记录。'],
  before0:['You used to underline “how to open a terminal.”','当年「怎么打开终端」还得画重点。'],
  tour0:['You remember how cool the telescope is.','带人参观才想起，这望远镜是真酷。'],
  archive0:['Your old hero asks how you got into grad school.','当年羡慕的那个人，问你怎么考上博士的。'],
  archive1:['The link to your graduation photos expired.','最后那条毕业照链接，过期了。'],
  speaker0:['“Five rejections. Same paper.” You stay to talk.','“同一篇，拒了五次。”你们聊到关门。'],
  speaker1:['“Let’s talk later.” They’re already in a cab.','“会后聊。”人已经坐上出租车了。'],
  speaker2:['“I’ll let you know when it happens.”','“等我被拒了再告诉你。”你放下话筒。'],
  stretch0:['Your spine sounds like fifty bags of chips.','一伸懒腰，脊椎响得像五十包薯片同时拆封。'],
  pool0:['For twenty minutes, the only pressure is water.','二十分钟里，你只感受到了水压。'],
  clinic0:['“Both monitors are on your left, right?”','理疗师一看就问，两个屏幕都放左边了？'],
  yoga2:['You sleep through the stretching.','躺在垫子上睡着了。拉伸环节全错过。'],
  summary0:['Your PI cancels the meeting and sends a paper.','导师取消进度会，转来一篇可能有用的论文。'],
  question0:['“Good catch. That nearly went in the grant.”','“幸好你查了。差点把图放进基金申请。”'],
  credit0:['Your PI likes the original. You save the email.','导师改口认可了原版。你存下邮件。'],
  calendar0:['Room “Mop Sink” seats twelve. Nobody booked it.','会议室叫「拖把池」。能坐十二人，没人抢。'],
  obscure0:['“You read the appendix?” Forty minutes of PI time.','“你连附录都读了？”导师跟你聊了四十分钟。'],
  obscure2:['“And the correction?” You only read the abstract.','“那勘误呢？”你只读了摘要。'],
  quote2:['“That was a report. I was mad when I read it.”','“那是审稿意见。我当时气得念了出来。”'],
  tribute1:['Three pages in, you learn it’s anonymous.','写完三页才发现，提名是匿名的。'],
  fan0:['“Glad you asked.” Six backup slides appear.','“问得好。”导师打开了六页备用幻灯片。'],
  coffee0:['You meet the person behind all those plots.','天天截图的那些曲线，今天见到了作者。'],
  replymail0:['A thank-you from your favorite online lecturer.','常看网课的那位教授回信道了谢。'],
  sticker1:['Your sticker disappears under a cleaning notice.','贴纸被一张更大的清洁通知盖住了。'],
  seminarSwap0:['New audience. Same question about sample size.','观众全换了。还是有人问样本量。'],
  publicCaption0:['Viewers can tell the algorithm from buffering.','观众终于分清哪段是算法，哪段是视频卡了。'],
  book0:['Your margin notes add $3 to the price.','书页边的勘误，多卖了三美元。'],
  lostreceipt0:['Receipt found in the box marked “Do not lose.”','收据在写着「千万别丢」的箱子里。'],
  survey0:['$80 to explain why you never buy premium.','解释自己为什么不买会员。拿了八十美元。'],
  survey1:['You check “student.” End of survey.','勾选「学生」。问卷到此结束。'],
  fridge0:['The buyer brings exact change and a hand truck.','买家自带零钱和手推车。你差点哭了。'],
  fridge1:['“Still available?” Your seventh “yes.”','第七次回复「还在」。'],
};
function quickReceipt(s,note) {
  const action=s.journey?.boosts?.find(item=>item.note===note);
  if(!action) return;
  const idea=shortcutsByStat[action.stat]?.find(item=>item.id===action.id);
  const original=s.history[note].i18n?.pair?.[0];
  if(!idea || !original) return;
  const index=idea.outcomes?idea.outcomes.findIndex(([,line])=>line===original):idea.note[0]===original?0:-1;
  return local(quick[action.id+index]);
}
const interrupted={
  lost:['“Five minutes.” Two hours later…','说好五分钟。出来时已经过了两小时。'],
  hearing:['The committee took those two hours.','这两个小时，委员会临时征用了。'],
  moved:['A meeting took your slot. Time to reschedule.','例会占了这两小时。原来的事得重排。'],
  rest:['Plans changed. Time to rest.','原来的安排取消了，先歇一会儿。'],
  trip:['Off campus. The slot stays empty.','人不在学校。这段时间空着。'],
  leave:['On leave. No need to catch up.','正在休假。这段时间空着。'],
};
function commonEnding(shot) {
  const {kind,id,changes=[]}=shot;
  switch(id) {
    case 'paper':
      if(kind==='study') return ['You finally read the paper you kept citing.','引用了好几次的论文，今天终于读完了。'];
      if(changes.some(c=>c.key==='writingQuality')) return ['Three captions fixed. The title survived.','修了三条图注。标题总算没动。'];
      return kind==='write'?['The blank page finally has a paragraph.','空白页上，终于有了一段话。']:
        ['Two runs agree. Quick, take a screenshot.','两次结果一样。赶紧截图。'];
    case 'practice': return ['Update sent. Keep that email thread handy.','进度邮件发完了。先别关掉这串邮件。'];
    case 'shift': return ['Chairs stacked. Time to clock out.','椅子摆好了。下班打卡。'];
    case 'crunch': return ['You find the switch for the lab lights.','你找到了实验室的电灯总闸。'];
    case 'study': return changes.some(c=>c.key==='coursework')?
      ['Time to compare with the answer key.','题做完了。再跟参考答案对一遍。']:
      ['For once you finish without interruption.','练习讲完了。这回没人打断。'];
    case 'jobs': return ['Practice over. Your palms are still damp.','模拟面试结束。手心的汗还没干。'];
    case 'friend': return kind==='walk'?['You take the long way home together.','回去的路，你俩多走了一段。']:
      ['Two buses pass while you talk to family.','给家里打了个电话，错过两班车。'];
    case 'break': return ['Two hours off. The email can wait.','休息了两小时。邮件可以晚点再说。'];
  }
}
function groceryLine(s,key,paid) {
  const store=basketAt(key,s.month);
  const portion=paid?[' · '+store.meals+' meals',' · 够吃 '+store.meals+' 顿']:[' · $'+store.price,' · $'+store.price];
  return local(store.food)+local(portion);
}
function receipt(s,shot) {
  const full=s.history && shotReceipt(s,shot);
  const limit=local([52,25]);
  if(!full || full.length<=limit) return full;
  const {id,note,result}=shot;
  if(shot.source==='action') {
    const text=quickReceipt(s,note);
    if(text) return text;
  }
  if(shot.store && !interrupted[result]) {
    const regular=shot.store==='trader' && traderLine(s,note);
    const short=regular && local(regular);
    if(short && short.length<=limit) return short;
    return groceryLine(s,shot.store,true);
  }
  if(shot.source==='purchase' && purchase[id]) {
    const orders=(s.journey?.purchases||[]).filter(p=>p.id===id);
    const index=Math.max(0,orders.findIndex(p=>p.note===note));
    const pool=purchase[id];
    // After the first visits, regular customers cycle through the last few notes.
    const regular={bowl:3,pool:2,wash:2,parcel:4,dinner:4}[id]||1;
    return local(pool[index<pool.length?index:pool.length-regular+(index-pool.length)%regular]);
  }
  if(interrupted[result]) return local(interrupted[result]);
  if(shot.source==='result' && (result==='done' || result==='short') && payoffs[id]) {
    const index=plans(s).filter(a=>a.id===id && (a.result==='done' || a.result==='short'))
      .findIndex(a=>a.note===note);
    if(index>=0) return local(payoffs[id][index%2]);
  }
  // Use only what was already revealed, including failed quick actions.
  const parts=full.split(/(?<=[。！？])|(?<=[.!?])\s+/u);
  const sentence=parts.findLast(p=>p.length>local([15,6]) && p.length<=limit && !/[“「”」]/u.test(p));
  if(sentence) return sentence;
  if(shot.source==='result' && (result==='done' || result==='short')) {
    const line=commonEnding(shot);
    if(line) return local(line);
  }
  const head=full.slice(0,limit-1);
  return local([head.replace(/\s+\S*$/u,''),head]).trimEnd()+'…';
}

// The base shot variant advances by multiples of 720 between slots, so
// using it alone repeats most short pools. Step through actual bookings
// in calendar order instead. No extra save state or simulation RNG.
export function caption(s,shot,recent=[]) {
  if(shot.order) return local(timeStory(shot.order));
  const {kind,id,variant=0,source,day=1,start,focus:task}=shot;
  if(shot.note!=null) {
    const text=receipt(s,shot);
    if(text) return text;
  }
  if(shot.store) return groceryLine(s,shot.store,false);
  let n=variant+day+6*Math.floor((day-1)/7)+Math.max(0,startsAt.indexOf(start));
  if(source==='plan' && id && s.journey?.agenda?.length) {
    const visits=plans(s).filter(a=>a.id===id && (!a.result || a.result==='done' || a.result==='short'));
    const index=visits.findIndex(a=>monthFor(a.week)===s.month && a.day===day && startsAt[a.slot]===start);
    if(index>=0) n=(s.seed||0)+index;
    if(index===1 && visits[0].result && again[id]) return local(again[id]);
  }
  // Start with the seeded line. If it has just played, use an unseen
  // line from the same scene or the one the player saw longest ago.
  const pick=pool=>{
    let oldest=Infinity,choice;
    for(let i=0;i<pool.length;i++) {
      const text=local(pool[(n+i)%pool.length]);
      const at=recent.lastIndexOf(text);
      if(at<0) return text;
      if(at<oldest) { choice=text; oldest=at; }
    }
    return choice;
  };
  if(source==='focus' && task==='teach') return pick(booked.teach);
  if(source==='focus' && task==='career' && s.jobs &&
      (s.jobs.track==='teaching_faculty' || facultySearch(s))) return pick([...focus.career,...letters]);
  if(source==='focus' && focus[task]) return pick(focus[task]);
  if(source!=='class' && id) {
    if(id==='friend' && kind==='walk') return pick(walkTogether);
    if(id==='coffee') return pick(scene.coffee);
    if(id==='pool') return pick(booked.swim);
    if(purchase[id]) return local(purchase[id][0]);
    if(culture[id]) return pick(culture[id]);
    if(booked[id] && id!=='swim' && id!=='jobs') return pick(booked[id]);
  }
  if(source==='break' && !id && shot.weather && (kind==='walk'||kind==='meal') && variant%3!==2) {
    const localLine=local(campusNote(shot.weather));
    if(!recent.includes(localLine)) return localLine;
  }
  if(kind==='meal' && !id && variant%2===1 && variant%6!==5) return pick(scene.coffee);
  const pool=source!=='class' && booked[id] || scene[kind] || scene.study;
  const extra=cues(s,shot);
  if(recent.length && ['break','fixed','focus'].includes(source)) {
    const {reply,options}=callbacks(s,shot,recent);
    if(reply) return reply;
    extra.push(...options);
  }
  return pick(extra.length?[...pool,...extra]:pool);
}
