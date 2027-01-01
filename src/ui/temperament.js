import { temperament } from '../data/temperament.js';
import { esc } from './helpers.js';
import { chapter, local, tr } from './reader-text.js';
import { dinnerSpot } from './dinner.js';
import { returnMeals } from './dinner-returns.js';

// Each table has one running joke. Keep the saved choice IDs so a
// half-finished conversation can be opened in either language.
const meals={
  noodles:{
    cv:['“Send me the CV. I’ve got three minutes.”','“简历发我吧，我有三分钟。”'],
    admit:['Your friend texts, “Celebrate at the noodle shop? I’m getting in line now.”','朋友秒回：“去那家面馆庆祝？我现在就去排队。”'],
    place:['Noodle shop · 8:10 pm','面馆 · 晚八点十分'],
    open:['Your friend squints at the order board. “So you’re applying for a PhD? Start here. It’s said ‘three minutes’ for half an hour.”',
      '朋友指着叫号屏。“‘还要三分钟’都挂了半小时了。你要读博，先研究研究这事呗？”'],
    why:{
      question:['“I have to know where they got three.”','“我还真想知道，这三分钟怎么算的。”'],
      build:['“Give me a week. I could build a better timer.”','“想做个能报准时间的叫号器。”'],
      teach:['“I’d use this on day one of my stats class.”','“以后我当老师，就拿它讲预测误差。”'],
    },
    second:['Two bowls arrive','面终于来了'],
    retort:{
      question:['“I asked. They start the clock when the water boils.”','“我问过了。水烧开了才开始算。”'],
      build:['“Great. Can you have it ready before our next bowl?”','“行，下次来吃能用上吗？”'],
      teach:['“Give me the lecture. I’ve got three minutes.”','“先给我讲讲呗。我有三分钟。”'],
    },
    incident:['The people who came in after you just asked for to-go boxes.','隔壁桌来得比你们晚，已经吃完了。'],
    options:{
      rerun:['“Let’s ask them what they ordered.”','“我去看看他们点的什么。”'],
      demo:['“Start a stopwatch. I’ll track each dish.”','“手机借我，每道菜分开计时。”'],
      explain:['“Let me draw you both lines on this napkin.”','“我画给你看，汤面和拌面分两队。”'],
    },
    turn:{
      rerun:['They ordered cold noodles.','隔壁点的凉面。'],
      demo:['You add a timer for how long it takes to start the timer.','你给“等水开”单设了一个计时器。'],
      explain:['Your friend draws a shortcut to the cold noodle counter.','朋友画了条近路，直通凉面窗口。'],
    },
    last:['The owner comes over','老板也凑过来了'],
    end:['“You two doing a study? Can I get a copy for the lunch rush?”','“你们在我这儿搞研究，成果能给我留一份吗？”'],
    replies:{
      user:['“I’ll send you the timer I made.”','“做好的计时器发你。”'],
      student:['“I can teach the new hires to estimate waits.”','“我来教新店员估时间。”'],
      correction:['“Let’s fix that screen first.”','“先把屏幕上那三分钟改了吧。”'],
    },
  },
  pizza:{
    cv:['“I’ll proofread your CV for one slice.”','“我帮你看简历。报酬就收一块披萨。”'],
    admit:['Your friend offers to buy you a pizza. “Remind me how many drinks to add?”','朋友说请你吃披萨庆祝。“上次算出来加几杯饮料最划算？”'],
    place:['Pizza for two · 7:25 pm','披萨店 · 晚七点二十五分'],
    open:['Your friend adds a soda. The pizza gets $4 cheaper. “Wait, you’re giving up a paycheck for grad school? What’s the math on that?”',
      '朋友加点一杯饮料，账单反而少了四美元。“有这脑子咱俩去挣钱多好，你干嘛非要读博？”'],
    why:{
      question:['“See, now I need to know why that worked.”','“就这种怪事，不搞懂我睡不着。”'],
      build:['“I’d write an app that finds the cheapest order.”','“我想做个自动凑单的工具。”'],
      teach:['“I want to teach math people can use at dinner.”','“我想当老师，拿这种事讲数学。”'],
    },
    second:['Another drink?','再点一杯呢？'],
    retort:{
      question:['“Okay, run the experiment.”','“成，大侦探。”'],
      build:['“Here’s your first customer.”','“我当你第一个用户。”'],
      teach:['“All right, professor.”','“行，老师。”'],
    },
    incident:['Your friend adds a second drink. “Why did the price jump by ten bucks?”',
      '朋友又加了一杯。“这回怎么贵了十美元？”'],
    options:{
      rerun:['“Take out one item at a time. Watch the total.”','“一样样删，看哪步涨的价。”'],
      demo:['“I’ll try every combo in a spreadsheet.”','“我做张表，自动比哪套便宜。”'],
      explain:['“Look. It says one coupon per order.”','“你看小字，每单只能用一张券。”'],
    },
    turn:{
      rerun:['The second soda canceled the pizza deal.','第二杯饮料把披萨的折扣顶掉了。'],
      demo:['The spreadsheet says to buy three sodas. Neither of you drinks soda.','表格建议买三杯。你俩本来只想喝水。'],
      explain:['“Oh. The cheaper coupon knocked out the big one.”','“懂了，小额券把大额券挤掉了。”'],
    },
    last:['One slice left','还剩一块'],
    end:['“How do we save the next hungry person twenty minutes?”','“下一个来买披萨的，怎么才能少算二十分钟？”'],
    replies:{
      user:['“I’ll put my calculator online.”','“我写个计算器，发群里。”'],
      student:['“I’ll show them which coupon to apply first.”','“我录个视频，教大家凑单。”'],
      correction:['“I’ll ask the app to preview the new total.”','“我去建议店里，把折后价直接标出来。”'],
    },
  },
  rice:{
    cv:['“I’ll read your CV after class. We get out early sometimes.”','“下课帮你看简历。没准还能提前十分钟。”'],
    admit:['Your friend sends a photo of the dining hall menu. “I checked. PhDs get the discount.”','朋友发来一张食堂菜单。“问过了，博士也享受学生价。”'],
    place:['Dining hall · Last call','学校食堂 · 快收摊了'],
    open:['Your friend gives you half the last scoop of rice. “You’re really going for a PhD? How much is that student discount worth to you?”',
      '朋友打到最后一碗饭，分给你一半。“你还真打算读博啊？就为了再吃几年学生价？”'],
    why:{
      question:['“I want to know why they always run out.”','“我想查查，为什么天天都少煮一锅。”'],
      build:['“I could build a system to order ahead.”','“想做个让人下课能吃上饭的订餐系统。”'],
      teach:['“Actually, I want to teach here someday.”','“其实我想以后留在学校教书。”'],
    },
    second:['A whole pot comes out','后厨又端出一锅'],
    retort:{
      question:['“There goes your theory.”','“你这结论下早了吧。”'],
      build:['“Is the rice in your system yet?”','“你那系统看得见这锅吗？”'],
      teach:['“Okay, professor. Break this one down for me.”','“老师，来道应用题。”'],
    },
    incident:['The cook sighs. “I made enough. Why’d everybody show up ten minutes early?”',
      '师傅叹了口气。“我做够了，今天大家早来了十分钟。”'],
    options:{
      rerun:['“Did a big class get out early?”','“哪门课提前下课了？我去问问。”'],
      demo:['“I can set a reminder for the kitchen.”','“我给后厨设个开饭提醒。”'],
      explain:['“Let me mark the rushes on the class schedule.”','“拿课表来，我把高峰期圈给你看。”'],
    },
    turn:{
      rerun:['An intro professor let 300 students out early.','一位老师提前放走了三百人。'],
      demo:['Your first alarm is called “Cook rice NOW.”','第一个闹钟叫“现在！煮饭！”'],
      explain:['Four big lectures end at six.','四门大课都在六点下课。'],
    },
    last:['Seconds','再添半碗'],
    end:['The cook asks, “So what do I do tomorrow?”','师傅给你添了半碗。“那我明天怎么办？”'],
    replies:{
      user:['“I’ll set up alerts based on when classes end.”','“给你做个跟着课表响的闹钟。”'],
      student:['“Let me show the next shift how to spot a rush.”','“我教下一班师傅看课表。”'],
      correction:['“I’ll get you this semester’s class schedule.”','“我去换张新课表，你这张过期了。”'],
    },
  },
  soup:{
    cv:['“Send me the CV. No voice notes, please.”','“简历发我看看。这次别发语音。”'],
    admit:['Your friend sends a voice note, “PhD! PhD!” The transcript says “Tea! Tea!”','朋友发来语音：“博士！博士！”你点了转文字。“萝卜！萝卜！”'],
    place:['Late-night takeout · 10:40 pm','夜宵摊 · 晚十点四十分'],
    open:['You mention a PhD while ordering soup. The app adds iced tea. Your friend grins. “I’d go with the tea. Why grad school?”',
      '你边点餐边说“来两碗粥，我想读博”。屏幕上多了份萝卜。朋友乐了。“连它都劝你再想想。读博图啥？”'],
    why:{
      question:['“I need to know why it keeps doing that.”','“我想弄清它为啥总听错。”'],
      build:['“I’d like to build one that understands me.”','“想做个听得懂人话的点餐机。”'],
      teach:['“I’d love to teach a class on how it works.”','“想当老师，教大家做语音识别。”'],
    },
    second:['The microphone is still on','麦克风还开着'],
    retort:{
      question:['“Think it’s the fan?”','“会不会是电扇太吵？”'],
      build:['“Start with this one.”','“就拿这台练手吧。”'],
      teach:['“Can I try?”','“老师，我能上手试试吗？”'],
    },
    incident:['Your friend leans into the mic. “No tea.” The order updates to two teas.','朋友凑过去说“不要萝卜”。屏幕变成了两份。'],
    options:{
      rerun:['“Turn off the fan. Try again.”','“把电扇关了，再说一遍。”'],
      demo:['“Hang on. I’ll sketch an undo button.”','“我来设计个撤销键。”'],
      explain:['“It only knows words on the menu.”','“它只认菜名，听不懂‘不要’。”'],
    },
    turn:{
      rerun:['You turn off the fan. A third tea appears.','四周一片寂静。第三份萝卜出现了。'],
      demo:['You draw a giant UNDO button on the back of the receipt.','你在纸巾上画了个红色的大撤销键。'],
      explain:['“So it hears ‘tea’ and ignores everything else?”','“合着它只听到了‘萝卜’？”'],
    },
    last:['Here comes the order','老板来送餐了'],
    end:['The owner sighs. “Happens every night. Any ideas?”','老板叹了口气。“每晚都有人点错。你俩有招吗？”'],
    replies:{
      user:['“I can build a screen to confirm each order.”','“给你做个确认订单的页面。”'],
      student:['“I’ll write a cheat sheet for the next person.”','“我来教客人怎么点单。”'],
      correction:['“Let’s send the recording to the company.”','“把录音发给厂家，让他们改。”'],
    },
  },
};

function meal(s) {
  const spot=dinnerSpot(s);
  const original=meals[spot];
  return s.journey?.sceneSet%2?{place:original.place,...returnMeals[spot]}:original;
}

const labels=rows=>Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,local(v)]));
export function dinnerView(s,bio) {
  const b=meal(s);
  return {...chapter('supper',s.player.name,bio+'\n'+local(b.open),labels(b.why),local(b.place)),dinner:local(b.open)};
}
export function temperView(s,{key}) {
  const b=meal(s);
  const choice=s.journey.pages.at(-1).choice;
  if(key==='midnight') return chapter('supper',local(b.second),local(b.retort[choice])+tr(' ','')+local(b.incident),{
    ...labels(b.options),skip:tr('Pay the check and start my CV','先结账，回去写简历'),
  },local(b.place));
  return chapter('supper',local(b.last),local(b.turn[choice])+tr(' ','')+local(b.end),labels(b.replies),local(b.place));
}
export const dinnerAnswer=(s,id)=>local(meal(s).why[id]);
export const dinnerReply=s=>local(meal(s).admit);
export const temperTitle=(s,p)=>local(meal(s)[p.key==='midnight'?'second':'last']);
export function temperReceipt(s,p) {
  if(p.key==='midnight' && p.choice!=='skip') return local(meal(s).turn[p.choice]);
  const type=temperament(s);
  return type?local(type.name)+' · '+local(type.line):'';
}
export function temperBadge(s,detail=false) {
  const type=temperament(s);
  if(!type) return '';
  const label=detail?local(type.line):tr('First project unlock','首个课题解锁');
  const message=detail?local(type.name):tr('Your friend texts, ','朋友发来消息，')+local(meal(s).cv);
  return `<div class="j-trait-card"><span>✦ ${esc(message)}</span>
    <small>${esc(label)}${detail?'':' · '+esc(local(type.task))}</small></div>`;
}
