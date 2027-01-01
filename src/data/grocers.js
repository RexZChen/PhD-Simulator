import { townWeather } from './campus-weather.js';
import { monthOf,startsAt } from './calendar.js';
import { blockBudget } from './transport.js';
import { townOf } from './campus-towns.js';

// Fictional student baskets in a campus shopping area (sometimes a trip
// into the next town). Prices are save-file constants, not retail quotes.
// Warehouse quantities and prices reflect the player's share of a group buy.
const shelves={
  costco:['Costly Co','CC','#a13e4e',36,10,'Rotisserie chicken & rice','烤鸡配大米'],
  sams:['Slam’s Club','SC','#2366a1',32,9,'Chicken & a tray of rolls','烤鸡配餐包'],
  walmart:['Wall Mark','WM','#1663a0',17,4,'Eggs & frozen vegetables','鸡蛋和冷冻蔬菜'],
  whole:['Whole Paycheck','WF','#16694e',24,2,'Hot bar & berries','热食自选和莓果'],
  trader:['Trader Jokes','TJ','#b1433c',19,4,'Orange chicken & fried rice','陈皮鸡和炒饭'],
  aldi:['ALL-D','AL','#174988',12,4,'Pasta & tomato sauce','意面和番茄酱'],
  ranch:['98 Ranch','98','#ae333c',25,6,'Bok choy & dumplings','小白菜和速冻水饺'],
  hmart:['H-Minus Mart','HM','#b93744',23,5,'Tofu & kimchi stew','豆腐和泡菜锅'],
  kroger:['Krograder','KR','#3b58a0',16,4,'Pasta & meatballs','肉丸和意面'],
  safeway:['Save-Wait','SW','#b93146',18,4,'Deli chicken & sourdough','熟食烤鸡和酸面包'],
  qfc:['Q for Coupons','QF','#235f92',21,3,'Smoked salmon bagels','烟熏三文鱼贝果'],
  fred:['Fred Major','FM','#a6243f',22,5,'Potatoes & chili','土豆配辣肉酱'],
  carrs:['Carrpool','CA','#276088',26,5,'Fish chowder & bread','鱼汤和面包'],
  foodland:['Food Lab','FL','#9e4034',18,3,'Ahi poke & rice','金枪鱼盖饭'],
  kta:['K-TA','KT','#a23734',15,3,'Spam musubi & papaya','午餐肉饭团和木瓜'],
  don:['Don Quizote','DQ','#254b7d',14,2,'Bento & melon bread','便当和菠萝包'],
  winco:['Win-Cost','WC','#9f3630',14,5,'Bulk lentils & rice','散装扁豆和大米'],
  rosauers:['Rose Hours','RS','#805043',16,3,'Deli soup & sandwiches','浓汤和三明治'],
  king:['King Snoozers','KS','#90354b',19,4,'Green chile burritos','青椒炖肉卷饼'],
  lacoop:['Los Almost Co-op','LA','#27664a',18,3,'Green chile stew','青椒炖肉'],
  bighollow:['Big Hollow Wallet','BH','#7d493a',16,3,'Soup & farm eggs','浓汤和农场鸡蛋'],
  smith:['Smithereens','SM','#a83c46',17,4,'Tortillas & beans','玉米饼和豆子'],
  frys:['Fry Days','FY','#993240',17,4,'Tortillas & salsa','玉米饼和莎莎酱'],
  sprouts:['Sprout Drop','SP','#417338',16,3,'Avocados & eggs','牛油果和鸡蛋'],
  raleys:['Rally’s','RA','#a83c36',21,4,'Pears & deli wraps','梨和鸡肉卷'],
  save:['Save Mark','SV','#a54633',16,4,'Almonds & overnight oats','杏仁和隔夜燕麦'],
  ralphs:['Ralph’s Drafts','RL','#b9343f',17,4,'Avocados & sandwich fixings','牛油果和三明治料'],
  vons:['Von Sale','VO','#b1343b',16,3,'Fish tacos & limes','鱼肉塔可和青柠'],
  hugos:['You Go’s','HU','#a73447',17,4,'Hash browns & eggs','薯饼和鸡蛋'],
  hyvee:['High Fee','HV','#ae3a46',20,5,'Pork chops & sweet corn','猪排和甜玉米'],
  dillons:['Deal-ons','DI','#a53743',16,4,'Baked potatoes & chili','烤土豆和辣肉酱'],
  supersaver:['Super Savor','SS','#aa283d',12,4,'Sweet corn & sausages','玉米和香肠'],
  crest:['Cramfest','CF','#963535',19,5,'Biscuits & gravy','咸味松饼和肉汁'],
  schnucks:['Shucks','SN','#9d2c3b',18,4,'Toasted ravioli & salad','炸意式饺子和沙拉'],
  harps:['Harps On','HP','#285685',16,4,'Cornbread & chili','玉米面包和肉酱'],
  heb:['H-E-Broke','HE','#b4323b',18,5,'Fresh tortillas & brisket','现烙饼和牛胸肉'],
  cub:['Cubicle Foods','CU','#a4373b',19,4,'Tater tots & ground beef','薯球和牛肉末'],
  woodmans:['Wouldman’s','WD','#a13439',17,5,'Cheddar & potatoes','切达奶酪和土豆'],
  jewel:['Jewel-Odds','JO','#a63547',20,4,'Italian beef & rolls','意式牛肉和面包卷'],
  meijer:['Major’s','MJ','#af3546',17,5,'Apples & sandwich fixings','苹果和三明治料'],
  kingm:['Count It Market','CM','#2b6756',16,3,'Sweet corn & chicken','甜玉米和烤鸡'],
  rouses:['Rouse Us','RM','#9a3a38',18,4,'Red beans & rice','红豆饭和香肠'],
  publix:['Publish','PU','#337443',19,3,'Chicken tender subs','炸鸡柳长面包'],
  ingles:['Ingless','IN','#9f3148',14,3,'Biscuits & country ham','咸味松饼和火腿'],
  harris:['Harris Tutor','HT','#366850',19,4,'Barbecue & coleslaw','手撕烤肉和卷心菜沙拉'],
  lion:['Food Lyin’','FL','#1b5b95',13,4,'Peanut butter & apples','花生酱和苹果'],
  giant:['Grant Giant','GI','#813d75',17,4,'Old Bay chicken & corn','香料鸡和玉米'],
  acme:['AC-Meh','AC','#a52e38',18,4,'Hoagies & pickles','长三明治和酸黄瓜'],
  eagle:['Giant Beagle','GE','#b33245',17,4,'Pierogies & onions','波兰饺子和洋葱'],
  wegmans:['Wage Man’s','WG','#764738',20,4,'Subs & soup','潜艇三明治和汤'],
  tops:['Top-Up','TO','#ab2b38',14,3,'Wings & celery','辣鸡翅和芹菜'],
  shoprite:['ShopWrite','SR','#a33037',15,4,'Bagels & cream cheese','贝果和奶油奶酪'],
  stop:['Stop & Swap','SS','#81396e',17,4,'Apples & English muffins','苹果和英式松饼'],
  morton:['Moreton Bills','MW','#2b604a',14,2,'Egg sandwiches & coffee','鸡蛋三明治和咖啡'],
  key:['Key Fob Foods','KF','#23568b',16,3,'Rice & black beans','大米和黑豆'],
  market:['Market Bracket','MB','#af3145',15,5,'Chicken, rolls & apples','烤鸡、面包和苹果'],
  star:['Starving Market','ST','#a5283d',17,3,'Chowder & crackers','蛤蜊浓汤和小饼干'],
  bigy:['Big Why','BY','#295791',16,4,'Deli turkey & bread','火鸡肉和面包'],
  hannaford:['Hanna-Broke','HF','#ab333e',18,4,'Oats & blueberries','燕麦和蓝莓'],
  coop:['Co-Op Hours','CO','#22674b',20,3,'Cheddar & apples','切达奶酪和苹果'],
  shaw:['Shaw Enough','SH','#a1492e',17,4,'Cheese & soup','奶酪和浓汤'],
  saveon:['Save-None','SO','#377046',21,4,'Salmon & noodles','三文鱼和面条'],
  tnt:['T&Tea','TT','#196d58',16,3,'Roast pork & greens','烧肉和油菜'],
};
export const grocers=Object.fromEntries(Object.entries(shelves).map(([id,[name,sign,ink,price,meals,en,zh]])=>
  [id,{id,name,sign,ink,price,meals,food:[en,zh],club:id==='sams'||id==='costco'}]));

// Campus-specific runs, including metro stops reachable with a friend.
// Do not infer the presence of a chain from the state alone.
// Trader Joe’s directory, Dec 2026. A second stop can be in an adjacent
// town such as Hadley (Amherst), Somerville (Medford) or Lake Grove.
const routes={
  alohastate:'foodland don safeway walmart costco sams whole',
  hilo:'kta safeway walmart',
  fairbanks:'fred safeway walmart costco', anchorage:'carrs fred walmart costco',
  udub:'qfc trader safeway hmart costco whole', pullman:'safeway winco walmart',
  oregonstate:'fred trader winco safeway walmart costco', eugene:'safeway trader fred winco walmart costco whole',
  boise:'winco trader fred walmart costco whole', bozeman:'rosauers winco safeway walmart costco whole',
  laramie:'safeway bighollow walmart', reno:'raleys trader winco safeway walmart costco sams whole',
  vegas:'smith trader sprouts ranch walmart costco sams whole', utah:'smith trader winco sprouts walmart costco sams whole',
  boulder:'king trader safeway sprouts costco whole', schoolofvibes:'king trader safeway sprouts walmart costco whole',
  losalamosly:'smith lacoop', solarstate:'frys trader sprouts ranch walmart costco sams whole',
  tucson:'frys trader sprouts safeway walmart costco sams whole',
  stanfurd:'safeway trader ranch walmart costco whole', brrkeley:'safeway trader ranch costco whole',
  ucsf:'safeway trader hmart costco whole', sjsu:'ranch trader safeway sprouts walmart costco whole',
  davis:'safeway trader walmart costco', merced:'save raleys walmart costco',
  santacruz:'safeway trader costco whole', santabarbara:'ralphs trader vons costco whole',
  caltek:'vons trader ralphs hmart costco whole', uclost:'ralphs trader ranch costco whole',
  uscry:'ralphs trader hmart walmart costco whole', irvine:'ranch trader hmart ralphs walmart costco sams whole',
  riverside:'ralphs trader vons sprouts walmart costco sams', ucsandiego:'vons trader ralphs ranch walmart costco whole',
  und:'hugos aldi walmart sams', sdsu:'hyvee walmart', nebraska:'supersaver trader hyvee walmart costco sams whole',
  kansas:'dillons hyvee aldi walmart', oklahoma:'crest sprouts aldi walmart sams',
  cornbelt:'hyvee aldi walmart sams', washu:'schnucks trader aldi walmart costco sams whole',
  arkansas:'harps aldi walmart sams whole',
  utd:'kroger trader hmart ranch walmart costco sams whole', tamu:'heb kroger walmart costco sams',
  utawesome:'heb trader ranch walmart costco sams whole', ricearoni:'heb trader kroger ranch walmart costco sams whole',
  minnesota:'cub trader aldi walmart costco sams whole', wiscornsin:'woodmans trader hyvee aldi walmart costco sams whole',
  northwestern:'jewel trader aldi costco whole', uchicago:'jewel trader aldi walmart costco whole',
  uiucorn:'kingm meijer aldi walmart costco sams', notreshame:'meijer trader aldi walmart costco sams whole',
  purdont:'meijer aldi walmart sams', state:'meijer trader kroger aldi walmart costco sams whole',
  michigoon:'kroger trader meijer walmart costco whole', ohio:'kroger trader meijer aldi walmart costco sams whole',
  lsu:'rouses trader aldi walmart costco sams whole', mississippi:'kroger walmart',
  auburn:'publix kroger aldi walmart sams', florida:'publix trader aldi walmart sams whole',
  ucf:'publix trader aldi walmart costco sams whole', miami:'publix trader aldi walmart costco sams whole',
  twerk:'kroger trader publix aldi hmart walmart costco sams whole', uga:'kroger trader publix aldi walmart sams',
  vandy:'kroger trader publix aldi walmart costco sams whole', kentucky:'kroger trader aldi walmart costco sams whole',
  clemson:'ingles publix aldi walmart', unc:'harris trader lion wegmans walmart whole',
  duke:'harris trader lion walmart costco sams whole', ncsu:'lion trader harris wegmans walmart costco sams whole',
  uva:'kroger trader harris wegmans walmart costco sams whole', vt:'kroger lion aldi walmart',
  wvu:'kroger eagle aldi walmart sams', maryland:'giant trader safeway walmart costco whole',
  georgetown:'safeway trader giant harris walmart costco whole', hopkins:'giant trader safeway aldi walmart costco sams whole',
  delaware:'acme trader shoprite wegmans walmart costco', melon:'eagle trader aldi walmart costco sams whole',
  pennstate:'wegmans trader aldi walmart sams', penn:'acme trader shoprite walmart whole',
  princetron:'wegmans trader shoprite walmart costco whole', rutgers:'shoprite trader hmart aldi walmart costco sams',
  cornhell:'wegmans trader tops aldi walmart', buffalonely:'tops trader wegmans aldi walmart sams whole',
  rochester:'wegmans trader tops aldi walmart costco whole', stony:'stop trader shoprite walmart costco whole',
  columbiad:'morton trader key hmart costco whole', nyuniverse:'key trader hmart costco whole',
  newyikes:'morton trader key hmart costco whole', yail:'stop trader shoprite walmart costco whole',
  brown:'stop trader market walmart whole', umassive:'bigy trader stop walmart whole',
  mitt:'market trader star hmart costco whole', harvarsity:'star trader market hmart costco whole',
  bu:'star trader market stop costco whole', northeastern:'stop trader star market hmart costco whole',
  tufts:'market trader wegmans stop walmart costco whole', brandeis:'market trader hannaford star walmart costco whole',
  dartmouth:'coop hannaford walmart', maine:'hannaford shaw walmart sams',
  vermont:'hannaford trader shaw walmart costco', northquay:'saveon tnt safeway costco whole',
};
export const storeIds=s=>townOf(s) && Object.hasOwn(routes,s.program.id)?routes[s.program.id].split(' '):[];
export const serves=(s,id)=>storeIds(s).includes(id);
export const storeById=id=>typeof id==='string' && Object.hasOwn(grocers,id)?grocers[id]:undefined;
const busEvent='firstyear_life_bus_schedule';
export function canDrive(s,month=s.month) {
  if(s.journey?.pages!=null && !Array.isArray(s.journey.pages)) return false;
  const mode=blockBudget({...s,month}).mode;
  return mode==='buy' || mode==='rent' ||
    !!s.journey?.pages?.some(p=>p?.kind==='event' && p.key===busEvent && p.choice==='car') ||
    Array.isArray(s.history) && s.history.some(e=>e?.i18n?.ev===busEvent && e.i18n.ch==='car');
}

const firstVisit={
  costco:['The chicken costs $4.99. You spend the rest on your way to the chicken.',
    '烤鸡只要 4.99。问题是从入口走到烤鸡那一路。'],
  sams:['Three grad students split a pack of rolls. The spreadsheet has a corresponding author.',
    '三个博士生分一袋面包。算账的 Excel 里填了通讯作者。'],
  trader:['The cashier asks what you’re doing this weekend. You say “laundry” because it sounds better than “revision two.”',
    '收银员问你周末去哪玩。你说洗衣房，听起来比实验室远点。'],
  whole:['You weigh the hot bar box. Two potatoes cost more than an hour of grading.',
    '热食盒往秤上一放。你把那两块按助教时薪计价的土豆吃得很干净。'],
  aldi:['For three years, the quarter in your coat has had one job. Today it gets you a cart.',
    '外套兜里的 25 美分硬币又上班了。它只负责解锁购物车。'],
  market:['You recognize your PI in the checkout line. You both pretend to be reading the weekly circular.',
    '结账时撞见导师。你俩同时低头，仔细研读本周特价。'],
  kroger:['Your lab shares a loyalty number. Your PI gets the fuel points.',
    '全组报同一个会员手机号。加油积分全进了导师的油箱。'],
  safeway:['Three logins, one password reset, two dollars off chicken. You’re getting good at grant applications.',
    '登录三次，重设一次密码，烤鸡便宜两块。小额基金申请成功。'],
  heb:['You buy warm tortillas. By the time you get home the bag is down to a statistically significant half.',
    '饼出锅时是整整一袋。到家清点，路上吃了半袋。'],
  foodland:['The poke is sold by weight. You ask for a little more and quietly cancel tomorrow’s coffee.',
    '鱼生按重量算。你让店员再添一勺，明天的咖啡钱就没了。'],
  kta:['You save a musubi for the late shift. At 3:12 p.m. you decide the late shift has started.',
    '特意留了一个饭团当夜宵。下午三点十二分，你宣布今晚开始了。'],
  fred:['Frozen food in one bag, laptop in another. You check on the laptop first.',
    '购物袋里有冻货，背包里有电脑。你先摸了一下电脑冷不冷。'],
  carrs:['You bring chowder back for the lab. Suddenly everyone can make a noon meeting.',
    '你拎了一锅鱼汤回实验室。第一次，组里所有人中午都有空。'],
  ranch:['You buy the dumplings marked “family size.” Your family will hear about them on Sunday.',
    '买了袋家庭装水饺。周日视频时，家里人可以看你吃。'],
  hmart:['Your lab mate texts “one thing if you’re there.” The typing dots stay up for two minutes.',
    '同门发来一句“顺手帮我带个东西”。对方正在输入，持续了两分钟。'],
  publix:['The sub is longer than your teaching break. You take the other half to office hours.',
    '午休只够吃半条三明治。另半条跟你一起坐班答疑。'],
  wegmans:['You order a whole sub for two meals. The second meal is in the parking lot.',
    '买了一整条三明治，计划分两顿。第二顿在停车场吃的。'],
};
const returns=[
  ['You label two lunches TODAY and TOMORROW. At 4 p.m. you eat TOMORROW.',
    '饭盒上写了「今天」和「明天」。下午四点，你把明天吃了。'],
  ['The lab fridge has two shelves for samples and six inches for your lunch. You file it vertically.',
    '实验室小冰箱只剩一条缝。你给午饭办了个竖版。'],
  ['You leave the receipt on the kitchen table. Your roommate sends you a Venmo request for the bag.',
    '小票忘在厨房。室友在群里问，袋子五分钱跟谁平摊。'],
  ['The deli takes returns with a receipt. You have a PDF from the bursar’s office.',
    '收银员问要不要退货。你问学费行不行。'],
  ['You keep the containers. That makes fourteen containers and three lids.',
    '你把塑料饭盒洗了留下。现在有十四个盒子和三个盖。'],
  ['Your advisor’s email says “quick call?” You put the food away first.',
    '导师发来一句“方便通个电话吗”。你先把吃的都放进冰箱。'],
  ['You save the receipt to track spending. It joins a drawer of unprocessed data.',
    '说好留着小票记账。抽屉里已经攒了半年的原始数据。'],
  ['The self-checkout asks for help. Two of you now.',
    '自助收银机喊人来帮忙了。它开口倒是比你快。'],
];
const traderStories=[
  ['The cashier asks how the PhD is going. Nobody at work has asked you that in six months.',
    '收银员问你博士读得怎么样。你想了想，上次关心你进度的也是她。'],
  ['The bell rings twice. Your lab mate just asked if there’s any orange chicken in the back.',
    '收银台铃响了两下。你同门在问，仓库里还有没有陈皮鸡。'],
  ['The cashier saved you a mini tote. The paper fits. The appendix rides home loose.',
    '收银员给你留了最后一只迷你帆布袋。装得下正文，附录得自己抱。'],
  ['The parking lot has three spots and six committees deciding who gets them.',
    '停车场只剩三个车位，六辆车原地开起了答辩会。'],
  ['The cashier remembers your dissertation topic. You ask if they’re free to serve on a committee.',
    '收银员还记得你的论文题目。你问她有没有兴趣来当答辩委员。'],
  ['You recognize a lab mate by their tote. Then six more lab mates. Then the entire bus.',
    '你凭帆布袋认出了同门。再一看，整车人都背着同款。'],
];
// One punch card for the wallet and the calendar. Looking at a store,
// cancelling a booking or losing the slot to a meeting earns no visit.
export function storeVisits(s,key,before=Infinity) {
  let total=0;
  for(const order of s.journey?.purchases||[]) if(order.note<before && order.id==='basket-'+key) total++;
  for(const block of s.journey?.agenda||[]) if(block.note<before && block.store===key &&
    (block.result==='done' || block.result==='short')) total++;
  for(const ride of s.journey?.errands||[]) if(ride.note<before && ride.place==='market' && ride.store===key) total++;
  return total;
}
export const toteVisit=4;
export const hasMiniTote=s=>storeVisits(s,'trader')>=toteVisit;
// Movie versions fit in the two-line caption. The long receipt stays
// available even after the film moves on.
const shortTrader=[
  ['The cashier asks how the PhD is going. Again.','上次问你读博顺不顺的，也是这位收银员。'],
  ['Two bells. Your lab wants more orange chicken.','铃响两下。同门在问还有没有陈皮鸡。'],
  ['Got the mini tote! The appendix won’t fit.','迷你帆布袋到手！附录得自己抱。'],
  ['Three parking spots. Six dissertation defenses.','三个车位，六辆车原地开起了答辩会。'],
  ['She knows my topic. Can she be on my committee?','她还记得论文题目！能来当答辩委员吗？'],
  ['Same tote. Wrong lab mate. Again.','凭帆布袋认同门。又认错了。'],
];
export function traderLine(s,note) {
  const prior=storeVisits(s,'trader',note);
  if(!prior) return;
  const n=prior-1;
  return shortTrader[n]||returns[(n-shortTrader.length)%returns.length];
}
const traderSeason={
  10:['Pumpkin bagels & egg bites','南瓜贝果和鸡蛋杯'],
  11:['Butternut squash mac & cheese','奶油南瓜芝士通心粉'],
  12:['Mushroom risotto & peppermint bark','蘑菇烩饭和薄荷巧克力'],
  1:['Tomato soup & grilled cheese','番茄浓汤和烤芝士三明治'],
  2:['Soup dumplings & scallion pancakes','小笼包和葱油饼'],
  3:['Spinach ravioli & frozen peas','菠菜馅意面和冻豌豆'],
  4:['Pesto gnocchi & a lemon cake','青酱土豆丸和柠檬蛋糕'],
  5:['Chicken tikka masala & garlic naan','咖喱鸡和蒜香烤饼'],
  6:['Shrimp tacos & mango salsa','虾仁塔可和芒果莎莎酱'],
  7:['Kimbap & mini ice cream cones','紫菜包饭和迷你甜筒'],
  8:['Breakfast burritos & hash browns','早餐卷饼和薯饼'],
};
export function basketAt(key,month) {
  const shop=storeById(key);
  const food=shop?.id==='trader' && traderSeason[monthOf(month)];
  return food?{...shop,food}:shop;
}
const plates=(item,line)=>line.map((text,i)=>item.food[i]+' · '+text);
export function groceryOrder(s,id,month=s.month,appointment) {
  const item=typeof id==='string' && id.startsWith('basket-') && basketAt(id.slice(7),month);
  if(!item || !Number.isSafeInteger(month) || month<0) return;
  const {meals,price,club}=item;
  const car=canDrive(s,month),m=monthOf(month),town=townOf(s);
  // Calendar blocks have an exact departure time. A wallet receipt only
  // has a month, so keep its walk consistent even after a rewind.
  const weather=!car && appointment && townWeather(s,{month,day:appointment.day,minute:startsAt[appointment.slot]});
  const freezing=weather?weather.snow || weather.temp<3:
    town?.lat>39 && [12,1,2].includes(m) && !['sound','bay'].includes(town?.zone);
  const hot=weather?weather.temp>=32:['desert','texas','gulf','delta'].includes(town?.zone) && m>=6 && m<=9;
  const haul=car?1:(club?7:meals>4?3:2)+(freezing||hot||weather?.rain?1:0);
  const effects={health:meals>=6?5:meals>=4?4:3,stress:meals<=3?-6:club?-3:-4,energy:-haul};
  const start=(month*3+item.id.length)%returns.length;
  const regular=returns.map((_,n)=>plates(item,returns[((item.id==='trader'?0:start)+n)%returns.length]));
  const note=firstVisit[item.id] || returns[(start+returns.length-1)%returns.length];
  const notes=[plates(item,note)];
  // The cashier hands over the bag once. Only the everyday jokes loop.
  if(item.id==='trader') notes.push(...traderStories.map(line=>plates(item,line)));
  const mode=car?['Drive','开车']:weather?.snow?['Carry in snow','冒雪拎回去']:weather?.rain?['Carry in rain','冒雨拎回去']:
    freezing?['Carry in the cold','冒冷风拎回去']:hot?['Carry in the heat','顶着太阳拎回去']:['Carry home','自己拎'];
  return {id,name:[item.name,item.name],price,every:1,effects,notes,regular:{effects,notes:regular},
    occasion:[meals+' meals · '+mode[0],meals+' 顿 · '+mode[1]],shop:item,haul};
}
export function groceries(s,key,month,visits=0,appointment) {
  const order=groceryOrder(s,'basket-'+key,month,appointment);
  if(!order) return;
  const {shop,price,haul,effects:{energy,...gain}}=order;
  const copy=line=>line.map(text=>shop.name+' · '+text);
  const notes=order.regular.notes;
  const line=copy(order.notes[visits]||notes[(visits-order.notes.length)%notes.length]);
  return {price,energy:haul,gain,line,again:line};
}

// In background scenes pick a place the player chose recently, if it is
// still within reach. Merely looking at the store never rolls a new scene.
export function neighborhoodStore(s) {
  const keys=storeIds(s);
  if(!keys.length) return;
  const order=s.journey?.purchases?.findLast(o=>o.id.startsWith('basket-') && keys.includes(o.id.slice(7)));
  const visit=s.journey?.agenda?.findLast(a=>a.store && keys.includes(a.store) && ['done','short'].includes(a.result));
  const recent=visit && (!order || visit.note>order.note)?visit.store:order?.id.slice(7);
  const ride=s.journey?.errands?.findLast(o=>o.place==='market' && keys.includes(o.store));
  if(ride && ride.note>Math.max(order?.note??-1,visit?.note??-1)) return grocers[ride.store];
  return grocers[recent||keys[0]];
}
export function storefront(shop) {
  const label=shop.name.toUpperCase().replace(/’/g,'').replace(/[^A-Z0-9 ]/g,' ').replace(/ +/g,' ').trim();
  return label.length<=12?label:label.split(' ')[0].slice(0,12);
}
