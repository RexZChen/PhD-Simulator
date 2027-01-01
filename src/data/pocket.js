import { groceryOrder } from './grocers.js';
import { coupons } from './album.js';
import { totalMonths } from './horizon.js';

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
  {id:'wash',price:32,every:3,name:['Wash, dry and fold','洗衣店代洗烘干'],effects:{energy:13,stress:-4},notes:[
    ['Your shirts come back folded. Downstairs, the dryer still says “14 minutes.”','衣服送回来，连袜子都叠好了。楼下那台烘干机还剩十四分钟。'],
    ['The sheets are still warm. Your phone rings. You’ve tucked it under the fitted sheet.',
      '床单铺好还有点热。你往上一躺，手机在床笠底下响了。'],
  ],regular:{effects:{energy:8,stress:-3},notes:[
    ['The claim ticket has your name on it. They finally got the spelling right.','取衣条上印着你的名字。这回拼对了。'],
    ['A paper clip comes back in its own little bag.','店里把你口袋里的回形针单独装了个小袋子。'],
  ]}},
  {id:'pool',price:27,every:3,name:['Evening pool pass','夜场游泳票'],effects:{stress:-10,health:5,energy:-3},notes:[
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
  {id:'compute',price:135,every:8,name:['Overnight cloud computing','租云主机跑一晚'],effects:{progress:10,evidence:4,energy:-4},notes:[
    ['You have results. In the lab queue, your job just moved from 43rd to 42nd.',
      '云端的结果出来了。实验室那台服务器上，你从队伍里的第 43 位排到了第 42 位。'],
    ['The new plot lands on top of the old one. You change the line to dashes so people can see both.',
      '新曲线跟上次那条严丝合缝。你把其中一条改成虚线，免得大家看不出来跑了两次。'],
  ]},
  {id:'mock',price:89,every:0,name:['Practice job interview','约一次模拟面试'],effects:{career:6,communication:4,energy:-3},notes:[
    ['“What part did you do?” You answer. “Good. Put that sentence at the top.”','“哪一部分是你做的？”你答了。“很好。把刚才那句话放第一行。”'],
  ]},
  {id:'pin',price:6,every:0,keep:true,name:['Red dot pin','定做一枚未读消息徽章'],effects:{hope:3,stress:-2},notes:[
    ['The print shop centers the dot. You ask them to put the outlier back where it belongs.',
      '图文店把红点印在了正中间。你说要印右上角，看着才有半夜收到导师消息那种心慌。'],
  ]},
  {id:'print',price:18,every:0,keep:true,name:['Two bound reprints of my paper','把自己的第一篇论文印两本'],effects:{hope:4,loneliness:-5},notes:[
    ['You keep one. The other goes home with a faint pencil line under your name on the first page.',
      '自己留一本，寄一本回家。怕他们找不着，你用铅笔在首页自己名字底下轻轻划了一道。'],
  ]},
];

// Just one of these fits beside the till. The printed name and price
// stay fixed for old receipts. The invitation above it can be personal.
export const specials=[
  {id:'parcel',price:54,every:6,name:['Care package for home','寄一箱日用品'],occasion:['Postage home included','包邮到家'],
    effects:{hope:3,loneliness:-5},notes:[
      ['“Don’t waste money on postage.” A minute later Dad sends the size of the socks again, just in case.',
        '“别乱花钱，邮费多贵啊。”过了一分钟，爸又把袜子的尺码发了一遍。'],
    ],regular:{effects:{hope:2,loneliness:-3},notes:[
      ['They send a photo of the package by the door. Your last box is in the background, full of onions.',
        '家里发了张包裹到门口的照片。上次那个箱子也在，搁在墙角装洋葱。'],
      ['“The towel you sent last time was lovely. Do they make a big one?” You order two.',
        '“上回那条毛巾挺好，有大点儿的吗？”你下单买了两条。'],
      ['The clerk asks whether the address is still right. “That one, yes.” You cross out your own again.',
        '柜员问地址还是不是上回那个。“收件人没变。”你又把寄件地址划掉重填了一遍。'],
      ['Dad calls to say you’ve sent enough for a year. Right before he hangs up he asks what the stuff with the blue lid is called.',
        '爸打电话说这一箱够用一年了。临挂电话又问，那个蓝盖子的叫什么来着？'],
    ]}},
  {id:'sofa',price:920,every:0,name:['A new sofa','给家里换沙发'],occasion:['Loan paid off','家里的借款还清了'],
    effects:{hope:5,loneliness:-6},notes:[
      ['They send a picture of the new sofa under the old throw. “Come home and try the end that used to sag.”',
        '新沙发上搭着旧沙发巾，乍一看没换。“等你回来坐坐看，原来塌下去那头。”'],
    ]},
  {id:'till',price:328,every:0,name:['Spare receipt printer','添台备用小票机'],occasion:['For the family shop','给家里的店用'],
    effects:{stress:-7,hope:3},notes:[
      ['The shop sends a photo of its first test receipt. One item, $0.00. “HAVE YOU EATEN?”',
        '店里拍了张试打的小票发过来。品名「吃饭了吗」，数量 1，单价 0.00。'],
    ]},
  {id:'dinner',price:32,every:6,name:['Dinner for two','请朋友吃晚饭'],occasion:['Your treat · {name}','这回请 {name} 吃点好的'],
    effects:{bond:5,loneliness:-6},notes:[
      ['“This is for the soup.” {name} points out that the soup cost about eighty cents. You order dessert.',
        '“上次那顿面还没谢你呢。”{name} 屈指一算，两碗面八毛钱。你又点了份甜品。'],
    ],regular:{effects:{bond:3,loneliness:-4},notes:[
      ['{name} asks for two dessert spoons. Both phones buzz. You study the menu some more.',
        '{name} 要了两把甜品勺。两部手机同时一响，你俩又低头研究起菜单来。'],
      ['As you reach for the check, {name} slides you a handwritten coupon. “One bowl of soup. No expiration.”',
        '你去结账，{name} 往你手里塞了张餐巾纸。上面写着「凭此条换面一碗，长期有效」。'],
      ['“Table for—” You spot {name} waving a pair of chopsticks from the corner booth.',
        '“请问几……”角落里，{name} 已经冲你挥起了筷子。'],
      ['The server brings an extra plate. {name} puts both phones on it and covers them with a napkin.',
        '服务员多拿了个盘子。{name} 把两部手机摞在上面，盖了张餐巾纸。'],
    ]}},
  {id:'chair',price:640,every:0,name:['Adjustable desk chair','买把可调节的办公椅'],occasion:['For the home desk','在家办公用'],
    effects:{health:5,stress:-5},notes:[
      ['The chair comes with a six-year warranty. The registration card asks for a permanent address. You put the card back in the box.',
        '椅子保修六年。保修卡第一栏要填永久住址。你把卡塞回了纸箱。'],
    ]},
];
const catalog=[...counter,...specials];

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

// Freeze these benefits on the first draw. Rewinding an old life after
// unlocking a perk must not change its balance or its shopping receipts.
export const itemPrice=(s,item,prior=s.journey.purchases||[])=>
  (s.journey.starterStamps||0)>=coupons[item.id] && !prior.some(o=>o.id===item.id)?0:item.price;

const within=(n,max)=>Number.isSafeInteger(n) && n>=0 && n<=max;
export function validPurchases(s) {
  const j=s?.journey,orders=j?.purchases;
  if(orders===undefined) return true;
  if(!Array.isArray(orders) || orders.length>totalMonths(s)) return false;
  const seen=[];
  for(const order of orders) {
    // A student may have moved. The receipt belongs to the old campus.
    const item=catalog.find(o=>o.id===order?.id) || groceryOrder(s,order?.id,order?.month);
    if(!item || Object.keys(order).length!==5 || order.price!==itemPrice(s,item,seen) || !within(order.month,s.month) ||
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
       line.startsWith(item.name[i]+' · '+(order.price?'−$'+order.price:['Voucher','免单'][i])+' · ') && /\n[^\n]+$/.test(line))) return false;
    seen.push(order);
  }
  return true;
}
