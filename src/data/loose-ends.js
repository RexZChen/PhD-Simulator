// The margin of the old paper. Each question goes with a card, so a change
// of method explains a different limitation than a change of subject.
import { observation } from './future-work.js';

const gaps={
  robotics:[
    [
      ['The arm was bolted down. Will this hold on a different machine?', '机械臂固定在桌上。换台机器还抓得住吗？'],
      ['How much depends on the fingers bending?', '软爪会弯。换种夹法，结果还一样吗？'],
      ['The warehouse robot has one job. Would another robot do as well?', '仓储机器人天天分拣。换台机器会怎样？'],
      ['Does this happen outside the kitchen?', '厨房那台测过了。别的机器人敢用这套吗？'],
    ],[
      ['We only tested glare. What else can go wrong?', '只试过逆光。拉上窗帘，还有什么会让它失手？'],
      ['What if the object is dry and something else goes wrong?', '先把水擦干。还有什么会让它失手？'],
      ['Hold the camera steady. What else affects the grip?', '把镜头固定好，还有什么会让它失手？'],
      ['Clear the table. What else can throw it off?', '桌上收拾干净，还能怎么翻车？'],
    ],[
      ['Can you measure grip strength from a video?', '慢放看得清动作。握力也能用眼睛量吗？'],
      ['A hundred tries. The same setup a hundred times.', '抓了一百次，连杯子都没挪窝。换个测法呢？'],
      ['The sensor gave us a number. Who checks the sensor?', '传感器报了个数。谁来查传感器？'],
      ['Nobody knew the setup. Can we verify the result?', '盲测做完了。换个方法，结果对得上吗？'],
    ],
  ],
  ml:[
    [
      ['Would you bet a second GPU on a different model?', '只试了小模型。敢把第二张显卡押给谁？'],
      ['Does this trick work on anything besides cat photos?', '猫狗分完了。这招换个任务还能用吗？'],
      ['What if we take the vote out of it?', '模型一起投票会影响结果吗？换个模型呢？'],
      ['Does anything besides a click behave this way?', '点不点击是一回事。换个预测任务呢？'],
    ],[
      ['We varied the seed. The data got a free pass.', '种子换了二十次，数据一次没碰。'],
      ['Give the labels an alibi. What else changes the ranking?', '先假设标签都对。还有什么能让榜单洗牌？'],
      ['Give it enough data. What else could move the score?', '样本管够，还有什么能让模型掉分？'],
      ['Hold the date fixed. Can the model still slip?', '就用同一天的数据，效果还会掉吗？'],
    ],[
      ['We read the mistakes. How many did we miss?', '错题翻完了。有没有漏掉整类问题？'],
      ['Did we also reproduce our bugs?', '重跑的时候，自己的 bug 一起跑了没？'],
      ['Removing one part changes the rest. Can we check another way?', '拆掉一个组件，别的也变了。还能怎么验？'],
      ['Hiding model names rules out exactly one bias.', '把模型名蒙上，只排除了一种偏见。'],
    ],
  ],
  nlp:[
    [
      ['Scoring a sentence is one thing. Can another tool read it?', '打个好评差评容易。换个工具还懂吗？'],
      ['A chatbot can always apologize. Can another tool tell why?', '聊天机器人先道歉准没错。别的工具听懂了吗？'],
      ['A fluent translation can still miss the joke.', '翻得挺顺。换个工具，笑点还在吗？'],
      ['A summary can quietly drop the hard sentence.', '摘要可以跳过最难那句。换个任务呢？'],
    ],[
      ['Take out the sarcasm. What else flips the meaning?', '去掉阴阳怪气，还有什么会把意思弄反？'],
      ['Put the whole thread back. Can we still fool it?', '把聊天记录补全，还能让它误会吗？'],
      ['Stick to one language. Is the tone clear now?', '全换成一种语言，语气就好懂了？'],
      ['Delete the smiley. What else makes “great” sound bad?', '删掉那个笑脸。“真棒”还能听出别的意思吗？'],
    ],[
      ['Two readers agreed. They also share an office.', '两位读者意见一致。他俩工位也挨着。'],
      ['We checked disputed labels. What if both readers were wrong?', '只查了有分歧的。两个人一起看错的呢？'],
      ['One word at a time. Who actually talks like that?', '每次只换一个词。现实里谁这么聊天？'],
      ['Readers couldn’t see the author. What else did they miss?', '盲测藏了作者名字，会不会也藏掉了线索？'],
    ],
  ],
  systems:[
    [
      ['We timed the server. Where else do requests wait?', '只给服务器计过时。请求还在哪儿排队？'],
      ['A request leaves the queue. Where does it go?', '出了队列，请求还会去哪儿？'],
      ['The cache is one stop. What about the rest?', '只测了缓存。系统别的地方呢？'],
      ['The query clock starts at the database. What about the trip there?', '计时从查库开始。路上花的时间呢？'],
    ],[
      ['What breaks on a quiet Tuesday?', '没那么多人同时访问，系统还会卡吗？'],
      ['Plug the cable back in. Is it fast yet?', '网线插回去就一定快了？'],
      ['What if the client is fine for once?', '这次客户端不卡。还能怪谁？'],
      ['Warm it up before the test. Still slow?', '提前把服务跑热，响应还会慢吗？'],
    ],[
      ['We followed one request. Was it just unlucky?', '只追了一条请求。会不会就它倒霉？'],
      ['Yesterday’s traffic never tries anything new.', '每天回放昨天的流量。今天来的用户呢？'],
      ['The load generator is on the same rack. Our users aren’t.', '压测机就在隔壁机架。用户坐哪儿？'],
      ['The live site changed twice during the test.', '在线实验还没做完，网站已经更新两次。'],
    ],
  ],
  theory:[
    [
      ['Coloring is one problem. Does the same idea travel?', '给点涂色用过了。换个图问题呢？'],
      ['How much of this argument depends on pairs?', '这套说法一定要把点两两配对才成立吗？'],
      ['We only had to find a path. What about a different task?', '上次只管找路。换个任务还成立吗？'],
      ['Is the trick specific to splitting graphs into groups?', '只有给点分组时，这招才管用吗？'],
    ],[
      ['Deleting an edge is one way to change a graph. What else matters?', '只试了删边。图换个地方动一动呢？'],
      ['Break every tie. Can the answer still change?', '把相同的边权错开，答案还会变吗？'],
      ['Leave the labels alone. What else can change the answer?', '编号不动，还有什么能改变答案？'],
      ['No new edges this time. Does the argument hold?', '不加新边，换种改法还能成立吗？'],
    ],[
      ['Four dots fit on a napkin. The theorem says “all.”', '餐巾纸上画了四个点。定理写的是“任意”。'],
      ['Who checked that the cases cover everything?', '情况分完了。谁来查有没有漏的？'],
      ['How would we recognize that worst case in a drawing?', '纸上推完最坏情况。真能画出来吗？'],
      ['A counterexample can sink a claim. Can a different test find one?', '一个反例就够推翻结论。换种办法找找？'],
    ],
  ],
  hci:[
    [
      ['A checkout has a price tag. Would people try as hard elsewhere?', '结账时真要付钱。换个页面还会这么认真吗？'],
      ['A search lets you try again. What if the next click counts?', '搜错了能重来。换个页面，用户还敢这么点吗？'],
      ['Would they act differently without a room at stake?', '不用抢会议室，操作习惯会变吗？'],
      ['Would they treat a real transaction like a survey?', '填问卷和办正事，操作习惯一样吗？'],
    ],[
      ['Take away the shortcut. What else slows people down?', '先把快捷键关了。还有什么会拖慢操作？'],
      ['Give them a big screen. Can they still get stuck?', '换块大屏幕，用户还会卡在哪儿？'],
      ['Silence the notifications. What else costs time?', '关掉通知，时间还会花在哪儿？'],
      ['How much time does the interface itself take?', '关掉读屏软件，界面本身又要花多长时间？'],
    ],[
      ['The participant kept looking at the researcher for help.', '有人每点一下都看你一眼。你不盯着呢？'],
      ['The log records every click. What happens between them?', '点击都记下了。中间那阵沉默呢？'],
      ['The stopwatch can’t tell you why they stopped.', '秒表能记下停了多久。为什么停？'],
      ['Half the participants were on the bus. Can we check indoors?', '实地研究碰上了早高峰。回屋再验一遍？'],
    ],
  ],
};

// A paper without a pitch has a real title but no record of its setup.
// Ask an open question instead of inventing details of a past experiment.
const older=[
  ['Where else would you expect to see this?', '换个研究对象，原来的发现还算数吗？'],
  ['What’s one case the paper leaves open?', '还有哪种情况，原文没讲清楚？'],
  ['How would another lab check your work?', '隔壁组要验一遍，除了老办法还能怎么做？'],
];
export const looseEnd=(p,axis)=>p.pitch?gaps[p.topic][axis][p.pitch[axis]]:older[axis];
// In each row the first observation goes against the opening claim, the
// middle one depends on a condition, and the last holds in the test at hand.
const findings={
  robotics:[
    [['The grip missed in direct sun.', '一逆光就抓偏。'],['It held until the sun hit the lens.', '阳光一照到镜头就脱手。'],['It held even at 4 p.m.', '四点正对太阳也抓稳了。']],
    [['Wet objects slipped out.', '表面沾水就滑落。'],['A damp surface was fine. Droplets weren’t.', '微潮能抓住，挂水珠就滑。'],['The wet objects stayed put.', '打湿了也没掉。']],
    [['A camera shake threw off the grip.', '镜头一抖就抓空。'],['It recovered from a single bump only.', '晃一下没事，连晃两下就抓空。'],['The grip survived the shake.', '镜头在抖，东西没掉。']],
    [['It picked up the wrong object.', '抓到旁边那件了。'],['It needed one edge in view.', '得露出一条边才抓得住。'],['It found the target in the pile.', '堆里那件也抓对了。']],
  ],
  ml:[
    [['The baseline won on every seed.', '种子全换遍，还是基线赢。'],['The winner depended on the seed.', '换个种子，第一名就换人。'],['The win held across seeds.', '换遍种子，排名都领先。']],
    [['Bad labels wiped out the lead.', '标签一错，优势归零。'],['The lead held on common labels only.', '只在常见标签上还领先。'],['The lead survived the label errors.', '掺进错标签，照样领先。']],
    [['The baseline won on small samples.', '数据一少，基线反超。'],['One extra example flipped the ranking.', '多一个样本，排名就反了。'],['It won even on the smallest sample.', '样本最少那组也赢了。']],
    [['The lead vanished on newer data.', '换成新数据就不领先了。'],['It won in May and lost in June.', '五月还赢，六月就输了。'],['It still led on the new data.', '新数据上仍然领先。']],
  ],
  nlp:[
    [['It took the insults as praise.', '反话全当成夸奖。'],['It caught sarcasm only with a cue.', '有提示词才听得出反话。'],['It caught the backhanded compliments.', '听出了哪句在挖苦人。']],
    [['It needed the missing sentence.', '抽掉上一句就猜错。'],['Short replies needed the full thread.', '短回复得配着全文看。'],['It got the tone from the reply alone.', '单看回复也猜对了语气。']],
    [['The switch in language fooled it.', '一换语言就会错意。'],['One switch worked. Two didn’t.', '切一次语言能懂，两次就懵。'],['It kept up with the language switches.', '混着说也听得懂。']],
    [['Every smile counted as sincere.', '每个微笑都被当成真心的。'],['It needed text next to the smiley.', '笑脸旁得有字才看得懂。'],['It caught the passive-aggressive smile.', '认出了那个阴阳怪气的微笑。']],
  ],
  systems:[
    [['The burst stalled the last request.', '流量一来，最后一条请求卡住了。'],['Short bursts passed. Longer ones stalled.', '顶得住短高峰，久一点就卡。'],['Even the last request made the cutoff.', '高峰时最后一条也按时回来了。']],
    [['Requests timed out during the outage.', '断网时请求超时了。'],['Only short outages were tolerable.', '断几秒能扛，再久就超时。'],['The fallback met the deadline.', '断网后备用方案按时响应。']],
    [['One slow client held up the rest.', '一个慢客户端拖住了所有人。'],['Only the slow client missed the cutoff.', '只有慢客户端自己超时。'],['Even the slow client got a reply in time.', '最慢的客户端也按时收到了回复。']],
    [['The first request timed out.', '第一次请求就超时。'],['Only a short idle period was safe.', '闲置时间一长就启动超时。'],['The first request came back in time.', '刚启动的第一条也按时回来了。']],
  ],
  theory:[
    [['Removing an edge broke the rule.', '删掉一条边就不成立了。'],['It depended on which edge we removed.', '得看删的是哪条边。'],['The rule held after each deletion.', '试过的删法都没推翻它。']],
    [['Equal weights broke the rule.', '权重一相同就出错。'],['The tie-breaking order mattered.', '先选哪条同权边会影响结果。'],['Both tie orders worked.', '同权边先选哪条都成立。']],
    [['New labels broke the rule.', '换了编号就不成立。'],['Some labelings worked. Others failed.', '有些编号成立，有些不行。'],['The rule survived each relabeling.', '试过的编号都成立。']],
    [['One extra edge broke the rule.', '多一条边就不成立。'],['It depended on where the edge went.', '得看新边加在哪儿。'],['It held with the extra edge.', '添了这条边仍然成立。']],
  ],
  hci:[
    [['Finding the shortcut took longer.', '找快捷键反而更费时。'],['Only repeat users saved time.', '只有老用户省了时间。'],['Even new users finished sooner.', '新手用快捷键也更快。']],
    [['Scrolling ate the time savings.', '省下的时间全花在滑屏上。'],['It helped only above the fold.', '不用往下滑时才快。'],['Small-screen users finished sooner.', '小屏用户也更快完成了。']],
    [['Restarting the task took longer.', '被打断后重来更费时。'],['A single interruption was fine.', '只打断一次还能省时间。'],['People got back on task faster.', '被打断后能更快接着做。']],
    [['Repeated labels slowed people down.', '重复的按钮名拖慢了操作。'],['Only familiar voices saved time.', '用熟悉的朗读声音才更快。'],['Users finished faster with audio.', '用读屏软件也更快完成了。']],
  ],
};
export const finding=(s,p)=>p?.pitch?findings[p.topic][p.pitch[1]][observation(s,p)]:undefined;
