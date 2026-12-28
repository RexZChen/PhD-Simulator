// The first few visits have their own stories. Regulars can still have
// dinner in year six. Their usual order gives a more modest lift.
export const counter=[
  {id:'bowl',price:14,every:3,name:['Noodles with an egg','加蛋热汤面'],effects:{energy:8,health:2},notes:[
    ['“For here?” You take your coat off. “For here.”','“打包吗？”你把外套脱了。“在这儿吃。”'],
    ['He starts cracking the egg before you get to the counter.','还没走到收银台，老板已经在磕鸡蛋了。'],
    ['There are two eggs. “That one broke,” he says. Both yolks are intact.','今天碗里有两个蛋。老板说有一个煎破了。你看了看，两个都是溏心的。'],
    ['He asks if you’ve graduated yet. You ask if he’s raised his prices. You both shake your heads.',
      '老板问毕业了没。你问面涨价了没。两个人都摇摇头。'],
  ],regular:{effects:{energy:5,health:1},notes:[
    ['“The usual?” You nod. He’s already reaching for the big bowl.','“老样子？”你点头的时候，老板已经拿了大碗。'],
    ['There’s a new cook. You hear someone tell him, “That one eats here.”','店里来了个新师傅。后厨有人喊了一声，“这位在店里吃。”'],
    ['He sees you at the door and moves his paper off the window seat.','老板看你进门，把窗边座位上的报纸收了起来。'],
  ]}},
  {id:'wash',price:32,every:3,name:['Wash, dry & fold','洗衣店代洗烘干'],effects:{energy:13,stress:-4},notes:[
    ['The dryer downstairs still says 14 minutes. Your shirts come back folded.','衣服送回来，连袜子都叠好了。楼下那台烘干机还剩十四分钟。'],
    ['The sheets are still warm. Your phone rings. You’ve tucked it under the fitted sheet.',
      '床单铺好还有点热。你往上一躺，手机在床笠底下响了。'],
  ],regular:{effects:{energy:8,stress:-3},notes:[
    ['The claim ticket has your name on it. They finally got the spelling right.','取衣条上印着你的名字。这回拼对了。'],
    ['A paper clip comes back in its own little bag.','店里把你口袋里的回形针单独装了个小袋子。'],
  ]}},
  {id:'pool',price:27,every:3,name:['Evening swim pass','夜场泳票'],effects:{stress:-10,health:5,energy:-3},notes:[
    ['A sign on the locker says “No phones on deck.” You check how late they stay open.',
      '柜门上写着“严禁携带手机进入泳池”。你去前台问，最晚能游到几点。'],
    ['The woman at the desk hands you the goggles you left behind. “I knew you’d be back.”',
      '前台阿姨从抽屉里拿出你上回落下的泳镜。“我就知道你还来。”'],
    ['You share a lane with a professor. At the wall you both say “Sorry” and push off.',
      '跟系里一位教授共用一条泳道。游到池边，两个人各说了句 sorry，蹬腿又出发了。'],
  ],regular:{effects:{stress:-6,health:3,energy:-3},notes:[
    ['“Lane three’s free.” You haven’t even asked.','“三号道空着呢。”你还没开口问。'],
    ['The lane ropes come out. You stay in the water one more minute.','分泳道的浮线都收起来了。你又在水里泡了一分钟。'],
  ]}},
  {id:'compute',price:135,every:8,name:['Overnight cloud run','租云主机跑一晚'],effects:{progress:10,evidence:4,energy:-4},notes:[
    ['The results are in. Back on the lab server, you’ve moved up from 43rd to 42nd in line.',
      '云端的结果出来了。实验室那台服务器上，你从队伍里的第 43 位排到了第 42 位。'],
    ['The new plot lands on top of the old one. You change the line to dashes so people can see both.',
      '新曲线跟上次那条严丝合缝。你把其中一条改成虚线，免得大家看不出来跑了两次。'],
  ]},
  {id:'mock',price:89,every:0,name:['A mock interview','约一次模拟面试'],effects:{career:6,communication:4,energy:-3},notes:[
    ['“What part did you do?” You answer. “Good. Put that sentence at the top.”','“哪一部分是你做的？”你答了。“很好。把刚才那句话放第一行。”'],
  ]},
  {id:'pin',price:6,every:0,keep:true,name:['Red dot pin','组会红点徽章'],effects:{hope:3,stress:-2},notes:[
    ['The print shop centers the dot. You ask them to move it back up and to the right.',
      '图文店好心把那个点居中了。你麻烦人家往右上角挪回去一点。'],
  ]},
  {id:'print',price:18,every:0,keep:true,name:['Two bound reprints','第一篇论文印两本'],effects:{hope:4,loneliness:-5},notes:[
    ['You keep one. The other goes home with a faint pencil line under your name on the first page.',
      '自己留一本，寄一本回家。怕他们找不着，你用铅笔在首页自己名字底下轻轻划了一道。'],
  ]},
];

export const visit=(item,n)=>{
  if(n<item.notes.length) return {effects:item.effects,note:item.notes[n]};
  const usual=item.regular;
  if(usual) return {effects:usual.effects,note:usual.notes[(n-item.notes.length)%usual.notes.length]};
};
export const stock=(item,orders,month)=>{
  const prior=orders.filter(p=>p.id===item.id);
  if(!visit(item,prior.length)) return 'gone';
  if(prior.length && month-prior.at(-1).month<item.every) return 'later';
  return 'ready';
};

const within=(n,max)=>Number.isSafeInteger(n) && n>=0 && n<=max;
export function validPurchases(s) {
  const j=s?.journey,orders=j?.purchases;
  if(orders===undefined) return true;
  if(!Array.isArray(orders) || orders.length>72) return false;
  const seen=[];
  for(const order of orders) {
    const item=counter.find(o=>o.id===order?.id);
    if(!item || Object.keys(order).length!==5 || order.price!==item.price || !within(order.month,s.month) ||
      !within(order.page,j.pages?.length) || !within(order.note,s.history?.length-1) ||
      stock(item,seen,order.month)!=='ready') return false;
    const prev=seen.at(-1),entry=s.history[order.note],pair=entry?.i18n?.pair;
    if(prev && (prev.month>=order.month || prev.page>order.page || prev.note>=order.note)) return false;
    // A receipt lies between two journal pages. The next answer owns none
    // of its lines, even when phone activity interleaves with purchases.
    if(order.note<(j.pages[order.page-1]?.end??0) || order.note>=(j.pages[order.page]?.start??s.history.length) ||
       entry?.phase!=='playing' || entry.month!==order.month || !Array.isArray(pair) || pair.length!==2 ||
       !pair.includes(entry.text) || j.phone?.actions?.some(a=>a.note===order.note)) return false;
    // Keep old receipts readable when a later build edits the punchline.
    if(!pair.every((line,i)=>typeof line==='string' && line.length<=420 &&
       line.startsWith(item.name[i]+' · −$'+item.price+' · ') && /\n[^\n]+$/.test(line))) return false;
    seen.push(order);
  }
  return true;
}
