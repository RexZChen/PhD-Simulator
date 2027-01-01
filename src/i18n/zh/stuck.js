import { withCareerCopy } from './career-terms.js';

// 卡住了，以及你会去问谁。
//
// 六扇门的文案。英文原文的分寸是「具体、克制、不解释笑点」，中译沿用：不加感叹号，不把
// 「这很荒谬」说出来，让读者自己认出这是自己经历过的那个下午。
export const stuckZh = withCareerCopy({
  "They say the sentence that lets you cut it, which is a sentence only they can say.": "导师说：“这部分删了吧。”你等这句话等了一个月。",
  // 五种卡住
  "The method does not work": "这个方法不管用",
  "It runs. The numbers are wrong and you do not know why.": "程序跑通了，数字却对不上。",
  "You cannot say what the contribution is": "不知道论文的新意在哪儿",
  "Three paragraphs in and it is still setup.": "写了三段引言，读者还不知道你做了什么。",
  "Something is broken and it is not the obvious thing": "实验出错，查不出原因",
  "Eleven hours. It is not the obvious thing.": "排查了十一个小时。连电源插头都拔过两次了。",
  "It has grown past what a deadline can hold": "课题太大，赶不上截稿",
  "Every part is necessary. That cannot be true.": "合作者都同意要精简。问到删哪一节，全票弃权。",
  "You cannot make yourself start": "知道该做什么，就是不想动手",
  "Nothing is wrong. You have not opened it.": "文件夹开了一上午。文件还没打开。",

  // 面板
  "Stuck?": "卡住了？",
  "Suited to this kind of stuck": "适合解决眼前的问题",
  "Nobody teaches this and everybody has to work it out: which of these to try, and in what order, and how long to give each one.": "这事没人教过。卡了三天，是再查一晚，还是找个人问问？",
  "You have already been round this one this month.": "本月已经试过这个办法了。",
  "They are not reachable this month.": "这个月联系不上。",
  "You are not going to ask them for anything right now.": "你和导师最近闹得太僵，开不了这个口。",
  "You do not have a collaborator yet.": "你还没有合作者。",
  "There is nobody in the lab today.": "今天实验室里没人。",

  // 导师
  "High variance. They are not always there, and they are not always kind about it.": "未必找得到导师，找到了也未必挨得住点评。",
  "Four minutes at a whiteboard and the problem is a different, smaller problem. You have been carrying it for three weeks and they put it down in four minutes and you are not sure how to feel about that.": "导师把白板中间那一块圈了起来。“你先把这儿弄明白就行。”你卡了三周，导师用了四分钟。你决定删掉计时记录。",
  "“You are answering the wrong question.” They are right. It costs you a fortnight of work and saves you four months, and you will only be sure of the second part in the spring.": "“题问错了。”你白干了两周。到了春天才知道，这句话还帮你省了四个月。",
  "They reframe it into something twice the size, get visibly excited, and you leave with a bigger problem and less time. This is the most common way an advisor makes things worse and they will never know they did it.": "导师越听越兴奋，又在白板上添了两组实验。你进门时只卡在一个地方。",
  "“Have you tried the obvious thing?” You have tried the obvious thing. You say so. “Then try it again.” This is not advice; this is a person with four minutes.": "“那个最简单的办法呢？”“试过了。”“那就再试一遍。”导师赶去开会了。",
  "They answer a question you did not ask, at length, about their own work from 2019. It is genuinely interesting. You still have the problem.": "导师给你讲了半小时自己 2019 年的论文。挺有意思的。要是跟你问的有关系就更好了。",

  // 同门
  "Ask a labmate": "找个同门一起看",
  "Free, immediate, and they may not actually be listening.": "不花钱，成不成看对方忙不忙。",
  "They look at it for eleven seconds and say “that is a version thing.” It is a version thing. This is the single highest-yield interaction available to anybody in a building.": "同门看了十一秒。“你装的版本不对。”你换了个版本。好了。你没好。",
  "They hit exactly the same wall in March and did not tell anybody, and now you both know, and you are quietly furious that this was not written down anywhere.": "同门三月也栽过。你俩决定把解决办法写下来，省得下一位九月再来一遍。",
  "They say “huh, weird” and go back to their own screen. They were not being unhelpful; they were four lines into something and you were noise.": "“咦，怪了。”同门转回自己的屏幕，那边也有一排红字。",
  "They suggest restarting it. You restart it. It does not help and now you have lost the state you were debugging.": "同门建议重启。故障还在，刚才用来排查的记录倒是没了。",
  "They listen properly, ask two good questions, and have no idea. It is still the best twenty minutes of your day and you are exactly where you were.": "对方听了二十分钟，问了两个好问题。你们现在有三个问题不会。",

  // 合作者
  "Ask a collaborator": "问合作者",
  "They will help in proportion to their name position, which is honest of them.": "名字在作者名单上排得越靠前，回信通常越快。",
  "They are first author on the thing this feeds, so they answer in nine minutes with a working script and an apology for the variable names.": "合作者是一作。九分钟后就发来了能跑的脚本，顺便为变量名 a、aa 和 aaa 道了歉。",
  "A twenty-minute call, screen shared, and they solve it live. They are enormously good at this and it is the reason you wanted the collaboration.": "共享屏幕二十分钟，问题解决了。你想起当初为什么要找这位合作者。",
  "“Sounds like a plan!” with an exclamation mark, which is what somebody sends when they are not going to look at it.": "“听起来不错！”你又等了两天，发现感叹号后面确实没了。",
  "Three days. Then two sentences that restate your own question back to you, warmly, with a suggestion to loop in somebody else.": "三天后，对方用两句话把你的问题又问了你一遍。“要不再找人看看？”",
  "They are not on this paper. They are lovely about it. Nothing arrives.": "这篇没署对方的名。回信很客气，附件栏是空的。",

  // 搜索
  "Search for it": "上网搜同样的问题",
  "Mostly noise. The answer is in it about one time in five.": "多半白搜，偶尔能捞到现成答案。",
  "Page two, a 2011 blog post with three comments, and the third comment is the answer. The person who wrote it has not posted since.": "第二页，一篇 2011 年的博客，三条评论，第三条就是答案。写它的人从那以后再没发过东西。",
  "An issue thread, closed as wontfix, in which somebody describes your exact problem and somebody else describes the fix and then argues about whether it is a fix.": "有人报告过这个问题，下面就有修法。两个人又吵了三十楼，结论是“不予修复”。",
  "A question identical to yours, closed as a duplicate of a question that is not a duplicate of it, in 2014.": "十年前就有人问过。帖子因“重复提问”被锁。点开原帖，看起来只有问号是重复的。",
  "Nine results, four of them SEO content that restates the documentation, three of them the documentation, and two in a language you do not read.": "搜到九条结果。三份文档，四篇抄文档的博客。剩下两条你连是哪国话都看不出来。",
  "Forty minutes. You now know a great deal about an adjacent problem you do not have.": "查了四十分钟。隔壁组要是遇上另一个报错，你现在能救他们了。",

  // AI
  "Ask ChatPHD": "问 ChatPHD",
  "Fast, fluent, and occasionally confidently wrong in a way that costs you a day.": "秒回。万一它编了个答案，你可能得花一天才发现。",
  "It restates your problem back in cleaner language, and the cleaner language is the answer. It did not know anything you did not; it just said it in an order you had not.": "它把你的问题换了个说法。你读到一半就知道该改哪儿了。",
  "Four options, ranked, with the trade-offs. Two are wrong, one is obvious, and the fourth is a thing you would not have thought of for a month.": "四个选项，排了序，附取舍。两个是错的，一个是显然的，第四个是你一个月也想不到的。",
  "A confident, well-structured, entirely fictional API. Two functions do not exist. You find this out ninety minutes later, having built on them.": "它写了一段代码，连注释都配齐了。九十分钟后你查完文档，里面两个函数压根不存在。",
  "It agrees with you enthusiastically, which is worse than useless, because it is exactly what a person who is stuck wants and exactly what they should not get.": "“你的思路完全正确。”你把结论反过来又问了一遍。还是完全正确。",
  "A citation that does not exist. The authors are real. The paper is not. It takes you four searches to be sure.": "作者是真的，期刊也是真的。你换了四个数据库，终于敢确定论文是它现编的。",

  // 回家
  "Stop and go home": "今晚收工，回家睡觉",
  "Not the month off — tonight. The one that always works and that nobody counts as work, and it still costs you a piece of the month.": "只歇今晚。少干一晚活，明早再看也许就懂了。",
  "You wake up at ten past six knowing what is wrong. Nothing happened in between. This is the least explicable and most reliable debugging technique in the field.": "早上六点十分，你突然知道哪儿错了。昨晚唯一改过的东西是闹钟。",
  "In the shower, unbidden, with shampoo in your hand: the assumption you never checked. You are back at the desk in forty minutes.": "刚挤出洗发水，你想起来了。有个前提一直没验证。四十分钟后你坐回桌前，头发还在滴水。",
  "You sleep badly and think about it the whole time, which is the worst of both and is what \"stop and go home\" usually means at this stage.": "躺在床上琢磨了一宿。没睡着，也没想通。",
  "A full night, and in the morning it is exactly as broken as it was, and you have lost the evening as well.": "一觉睡到天亮。再跑一次，昨天那行报错一字没变。",
});

// 导师画像里那几行提示（funding / ambition）——这两组是后加的，而审计脚本当时够不到这里。
export const hintsZh = {
  "summer is covered and nobody has to ask": "暑假照发工资，不用开口求",
  "there is money for two of the three things you will want": "想做三件事，经费够做两件",
  "they aim everything at the top venue and take the rejections personally": "每篇都得冲顶会，稿子没中，老师比你还难受",
  "they would rather it be right than be first, which costs you a year and buys you a chapter": "老师宁愿慢一年也要做对，毕业论文能多写一章",
  "they pick the venue by who is reviewing that cycle": "先打听谁审稿，再决定投哪儿",
};
