import { cartOf,couriers,destinations,isRide,transit } from './errands.js';

const stories={
  lost:[
    ['The delivery photo shows a front porch. Your building has a revolving door.','照片里是个带院子的小木屋。你住九楼。'],
    ['Right room number. The chemistry building is having your dinner.','门牌号一模一样。化学系那栋楼替你吃了。'],
    ['The photo has a dog in it. You’ve never met that dog.','送达照片里有只狗。你和这只狗素不相识。'],
    ['The pin is in the lake. Support asks you to check the back door.','定位在湖里。客服让你去后门再找找。']],
  wrong:[
    ['Your bag says “Greg, 12 forks.” It’s just the forks.','袋子上写着「Greg，叉子要 12 把」。里面只有叉子。'],
    ['You got somebody’s office lunch. Whoever ordered six salads just got yours.','六份沙拉。某个六人课题组现在应该在分你的饭。'],
    ['Two kids’ meals. The little plastic dinosaur is going on your monitor.','两份儿童餐。赠品小恐龙以后就住显示器上了。'],
    ['You got a cake that says “Congrats, Dan.” At least Dan got out.','蛋糕上写着「恭喜 Dan 毕业」。真好，Dan 熬出头了。']],
  wrongCart:[
    ['Three bags of cat litter. Somewhere a cat is looking at your groceries.','三大袋猫砂。有只猫正在对着你的菜发愁。'],
    ['Congratulations on the new baby, judging by the box of size 1 diapers.','整箱新生儿纸尿裤。你反复确认了一遍自己的家庭情况。'],
    ['The bag holds a plunger and a sympathy card. You have questions.','袋子里只有一个皮搋子和一张慰问卡。你有点担心原来那位顾客。'],
    ['Twelve identical birthday candles. Nobody thought to include a cake.','十二盒生日蜡烛。连块蛋糕都没配。']],
  damage:[
    ['The bag has absorbed most of the sauce. The rest is on your laptop sleeve.','纸袋吸走了大半酱汁。电脑包吸走了剩下的。'],
    ['The lid was sideways. Dinner is now a group project with the paper towels.','盖子歪了。你和厨房纸抢救了十分钟，留住两口。'],
    ['A soda tipped over in the bag. Dinner is carbonated.','袋子里倒了杯可乐。饭吃起来带气。'],
    ['The box has a perfect shoe print. You go straight for the emergency crackers.','饭盒上有个完整鞋印。你拆了抽屉里的应急饼干。']],
  damageCart:[
    ['Something leaked all over the bag. You wash the groceries. Then the floor.','袋底漏了一路。洗完菜还得洗地。'],
    ['A jar broke in transit. You keep the sealed stuff and toss the rest.','玻璃瓶碎了。只敢留下没拆封的几样。'],
    ['The cold pack arrived warm. A brave effort by the cold pack.','冰袋到手还有点温。你摸了摸这袋菜，决定少冒点险。'],
    ['A bag split in the lobby. Two neighbors helped chase down your food.','袋子在楼下裂了。两位邻居帮你追回了一半。']],
  swap:[
    ['The kitchen ran out. You got fries and a printed apology.','主菜卖完了，给你换成薯条。道歉信还是彩印的。'],
    ['They substituted a plain bagel. Very plain. The center is the best part.','店家给换成了原味贝果。最好吃的是中间那个洞。'],
    ['Your entrée became two side salads. Same price, twice the containers.','主菜换成两份配菜沙拉。钱没少收，盒子倒是多给了一个。'],
    ['They swapped in the extra spicy special. Your sinuses are wide awake.','换成了今日特辣套餐。鼻子倒是通了。']],
  swapCart:[
    ['One item was out. You approved “similar” and got a gallon of ranch.','你勾了「缺货可替换」。现在家里有四升沙拉酱。'],
    ['You got the family size instead. Good luck closing the freezer.','缺货，换成了家庭装。你得用膝盖顶住冰箱门。'],
    ['They replaced half the basket with protein bars. Apparently you lift now.','一半的菜换成了蛋白棒。看来明天得去举铁了。'],
    ['“Closest match” was a pack of eight hot dog buns. No hot dogs.','系统选的「相似商品」是八个热狗面包。没有肠。']],
  slow:[
    ['The driver made three stops first. You watched lunch tour the entire campus.','前面拼了三单。你看着自己的饭把学校参观了一遍。'],
    ['The ETA said four minutes for half an hour. You took screenshots.','「还有四分钟」挂了半小时。你截了好几次图。'],
    ['Two drivers canceled. You met the third at the loading dock.','连换三位骑手。你亲自去卸货口迎接了第三位。'],
    ['You finished grading. The little bike finally crossed the street.','你把作业批完了。小车终于过了马路。']],
  slowCart:[
    ['The shopper went to the wrong branch. Your groceries got a second tour of town.','拣货员去了另一家分店。你这袋菜比你还熟悉本地。'],
    ['Six substitutions, five phone calls. You had to guide them through aisle four.','六个替换品，五通电话。第四排货架是你远程带的路。'],
    ['The driver has been “almost there” since the start of lab meeting.','从组会开场到散会，屏幕上一直是「马上就到」。'],
    ['The bags went to the dorm first. You walked over just as they drove back.','骑手先去了宿舍。你跑去找，正好和返程的车擦肩而过。']],
  detour:[
    ['Right campus, wrong entrance. The gate is locked until Monday.','司机开到学校后门。门上写着周一再来。'],
    ['You pass the same squirrel twice. The second time it’s finished eating.','同一只松鼠路过两次。第二次它已经吃完了。'],
    ['The driver misses the exit. The next one has its own ZIP code.','司机错过出口。下一个出口已经换邮编了。'],
    ['The map put you on the wrong side of the tracks. The nearest crossing is a mile back.','导航把你俩送到了铁轨对面。道口在一英里外。']],
  chatty:[
    ['“So what do you study?” At the next light, “How big was the control group?”','「学啥的？」下个红灯又问你「对照组多少人？」'],
    ['You give the driver your elevator pitch. “But who’s paying for that?”','你讲了一遍研究方向。司机追问「这也有人给钱？」'],
    ['The driver asks when you’ll graduate. You fill the rest of the ride with caveats.','司机问你什么时候毕业。剩下的车程全用来解释「要看情况」。'],
    ['“My kid’s applying for a PhD.” You have five traffic lights to talk them out of it.','「我家小孩也想读博。」你用了五个红灯劝退。']],
  tip:[
    ['You tap the middle tip. Then you see what the middle tip costs.','你顺手点了中间那档小费。这下知道为什么默认选它了。'],
    ['You meant to rate the trip. That was the tip screen.','你以为在打星。仔细一看，刚才点的是小费。'],
    ['You find “custom tip” right after tapping “confirm.”','点完确认，你才看见底下那行小字「自定义小费」。'],
    ['One thumb slip. Your driver can now afford a nicer lunch than you.','手一滑。司机今天的午饭预算超过了你。']],
  ok:[
    ['Right door. Right order. You get to eat while it’s hot.','没走错楼，菜也对。今天能趁热吃。'],
    ['The bag is still warm. You shut the laptop for exactly ten minutes.','袋子还是热的。你郑重地合上电脑，十分钟。'],
    ['It arrives between meetings. You eat with both hands for once.','刚好赶上两个会中间的空档。今天两只手都能拿来吃饭。'],
    ['You got the extra sauce you asked for. Someone read the instructions.','多要的酱都给了。今天有人认真读了你的备注。']],
  okCart:[
    ['Everything’s here. You can stop calling peanut butter a meal.','东西都齐了。今晚终于不用拿勺子挖花生酱当饭。'],
    ['No stairs, no sore fingers. You put the good stuff at eye level.','不用拎着爬楼，手指也没勒红。好吃的摆在冰箱正中间。'],
    ['It all fits in the fridge. This will never happen again.','刚好塞满冰箱。关门前你拍了张照。'],
    ['The bags made it upstairs intact. Now you have to cook.','菜原封不动送上来了。剩下的问题是，谁做饭？']],
  smooth:[
    ['A quiet ride. You rehearse absolutely nothing.','一路安静。你盯着车窗，什么都没想。'],
    ['The driver drops you at the correct door on the first try.','司机一次就找对了门。上回你自己还走错了。'],
    ['Green lights all the way. Even the left turn.','一路绿灯。连左拐都是。'],
    ['Nobody asks what you’ll do after graduation. Five stars.','没人问你毕业以后去哪儿。五星。']],
};
export const errandStatus={
  lost:['Missing','送丢了'],wrong:['Wrong bag','送错了'],swap:['Substituted','缺货换货'],
  damage:['Damaged','送坏了'],slow:['Delayed','绕了好几站'],ok:['Delivered','送到了'],
  detour:['Wrong turn','绕了远路'],chatty:['Rolling Q&A','被迫开讲'],tip:['Surprise tip','小费手滑'],arrived:['Arrived','到地方了'],
};
export function deliveryStory(o) {
  const id=isRide(o) && o.result==='ok'?'smooth':o.result;
  const line=(o.store && stories[id+'Cart'] || stories[id])[o.variant];
  return isRide(o) && o.tip>=6 && o.result!=='tip'?
    [line[0]+' Then you notice the $'+o.tip+' tip.',line[1]+'下车才看见，还点了 $'+o.tip+' 小费。']:line;
}
export function timeStory(o) {
  const [en,zh]=transit[o.mode],round=!isRide(o) || !!o.store;
  const mins=o.direct-o.minutes,paid=o.total-o.base;
  const a=en+(round?' there and back':'')+' · '+o.direct+' min';
  const b=zh+(round?'往返':'')+o.direct+' 分钟';
  const cost=o.result==='lost'?['Nothing arrived.','东西也没到。']:mins>0?['Saved '+mins+' min.','省了 '+mins+' 分钟。']:
    mins<0?['You waited '+(-mins)+' min longer.','还慢了 '+(-mins)+' 分钟。']:['Same time.','一分钟都没省。'];
  return [a+'. $'+paid+' extra. '+cost[0],b+'。多花 $'+paid+'，'+cost[1]];
}

export function errandJournal(s,o) {
  const food=cartOf(s,o),what=isRide(o)?destinations[o.place]:food.food;
  const story=deliveryStory(o),storyTime=timeStory(o);
  return [0,1].map(i=>couriers[o.via][i]+' · −$'+o.total+' · '+(food.name?food.name+' · ':'')+what[i]+' · '+
    o.minutes+[' min',' 分钟'][i]+'\n'+story[i]+' '+storyTime[i]);
}
