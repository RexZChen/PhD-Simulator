import { campusTowns } from './campus-towns.js';
export const seasons=['winter','spring','summer','fall'];

// Local observations for the campus postcard and quiet gaps in the film.
// Winter, spring, summer, fall. Nothing here predicts a paper or a grade.
const localLife={
  island:[
    ['Snow day in the group chat. Here, bring a towel.','群里都在晒雪。你也晒，晒刚淋湿的鞋。'],
    ['A gecko has been attending section for credit.','那只壁虎来听课的次数已经够拿学分了。'],
    ['Beach day. You brought a laptop. Rookie mistake.','电脑带去海边半天，空格键里全是沙。'],
    ['A rice cooker is the first shared lab expense.','全组开学第一笔集资，买电饭锅。'],
  ],
  aurora:[
    ['You miss daylight. The meeting ran long.','组会开完，今天的太阳已经下班了。'],
    ['Breakup season. The river, this time.','本地人说解冻了。你看了眼还没批的经费。'],
    ['You meant to stop working when it got dark.','你跟室友说天黑就睡。这话在这儿说早了。'],
    ['A moose has right of way. Even on deadline.','驼鹿堵住校门。迟到理由终于有照片为证。'],
  ],
  sound:[
    ['Your bike seat has its own rain jacket.','你没有雨衣。你的自行车座有。'],
    ['The cherry trees get more visitors than your lab.','樱花树下排长队，隔壁实验室开放日零人。'],
    ['Sun’s out. Your PI moves group meeting outside.','难得出太阳。导师决定去草坪开组会。'],
    ['The first wet socks of the academic year.','今天开始，工位抽屉里常备干袜子。'],
  ],
  prairie:[
    ['Wind chill gets its own line in the syllabus.','今天的风把你和作业分开交了。'],
    ['Tornado drill. Everyone saves their code first.','龙卷风演习响了。全组先按了一遍保存。'],
    ['Sweet corn for dinner. Also for breakfast.','玉米按打卖。明早继续啃。'],
    ['Saturday. Every parking lot is a tailgate.','橄榄球开赛。你常停的车位在烤香肠。'],
  ],
  rockies:[
    ['Your lab goes skiing. You guard the cocoa.','全组去滑雪。你自愿留守热巧克力摊。'],
    ['Shorts at noon. Scrape the windshield at five.','中午穿短裤。五点给挡风玻璃刮霜。'],
    ['“Easy hike.” Your host grew up at 6,000 feet.','师兄说这山好爬。忘了问他家海拔多少。'],
    ['The first yellow aspens. Campus tour season.','白杨一黄，招生办又带人来参观你的工位。'],
  ],
  desert:[
    ['Visiting speakers keep asking to stay till May.','来作报告的教授打听起了这儿的房租。'],
    ['Check your shoes. A scorpion may have tenure.','穿鞋前先倒一倒。上周倒出来一只蝎子。'],
    ['The shaded parking spot is worth the walk.','为了停在树荫下，你多走了半个校区。'],
    ['Day one. You learn which hallways connect.','新生第一课，如何全程蹭空调去上课。'],
  ],
  bay:[
    ['Rain on the roof. The rent goes up in March.','房东说三月涨租。天花板还在漏雨。'],
    ['A startup is recruiting at the free pizza table.','创业团队在披萨旁边招人。你只拿了披萨。'],
    ['Pack a jacket. Yes, even in July.','同门穿着羽绒服来接机。七月。'],
    ['Your new housemate has a pitch deck.','新室友加完微信，给你发了融资路演稿。'],
  ],
  valley:[
    ['Fog delay. Lab meeting still starts at eight.','学校发了大雾提醒，组会照旧早八。'],
    ['The trees are blooming. Your eyes know first.','花还没看见，你的眼睛先红了。'],
    ['You cool the bike seat with a wet paper towel.','骑车前，先拿湿纸巾给车座降温。'],
    ['A classmate brings a freezer bag of peaches.','同门送来一大袋桃子。要求今天内吃完。'],
  ],
  surf:[
    ['The department holiday photo has palm trees.','系里拍节日贺卡。棕榈树上挂着假雪。'],
    ['You miss the exit. Add 32 minutes to the trip.','错过一个出口。导航说再开三十二分钟。'],
    ['A beach parking pass costs a week of groceries.','海边停车一天，够你自己做一周饭。'],
    ['Four miles from campus. Forty minutes by car.','房东说离学校四英里。忘了说得开四十分钟。'],
  ],
  river:[
    ['Black ice. Suddenly the handrail has a fan club.','桥面结冰。全组扶着栏杆横着过了河。'],
    ['The river trail is briefly part of the river.','河边那条跑步道今天在河里。'],
    ['A barge beats the bus across downtown.','驳船比你坐的公交先到市中心。'],
    ['Your shortcut involves two bridges and a train.','同门教你抄近道，要过两座桥。'],
  ],
  hills:[
    ['One icy hill between you and office hours.','答疑地点在坡顶。今天这坡滑得像冰场。'],
    ['Spring arrives uphill about a week later.','山脚的花开了。山顶的车还在刮霜。'],
    ['Your bike has 18 gears. You use the lowest one.','车有十八档。骑去学校只用得上第一档。'],
    ['“Walkable” meant downhill, on the tour.','看房时走去学校一路下坡。回家才发现。'],
  ],
  texas:[
    ['The building’s AC has not heard about winter.','外头降温了。楼里空调还在制冷。'],
    ['Bluebonnet photos. Watch where you sit.','大家都在拍蓝帽花。你刚坐进一窝蚂蚁。'],
    ['Your steering wheel now requires oven mitts.','烤箱手套今天派上了用场。用来握方向盘。'],
    ['Game day. Even the lab has a brisket opinion.','比赛日。全组为哪家牛胸肉好吃吵了一小时。'],
  ],
  gulf:[
    ['You own one sweater. It lives in the lab.','全家只有一件毛衣，常年挂在工位上。'],
    ['Your windshield is yellow again. Pine pollen.','才洗完车，松树又给车顶刷了层黄漆。'],
    ['You pack a dry shirt for the walk from the car.','从停车场走到办公室，刚好湿透一件短袖。'],
    ['Your emergency kit includes a laptop charger.','开学要备应急包。你先塞了电脑充电器。'],
  ],
  lakes:[
    ['Your boots leave a small lake under the desk.','靴子上的雪化了。桌底多了一片小湖。'],
    ['The first 50-degree day. Shorts everywhere.','刚到十度，全校已经换上了短裤。'],
    ['The lab books a picnic table before a speaker.','组里先抢到了野餐桌，报告人还没定。'],
    ['A campus goose declines to yield the sidewalk.','你向校园大鹅申请借道。没批。'],
  ],
  delta:[
    ['Snow flurries. The bread aisle is empty.','天气预报提了一嘴雪。超市面包架空了。'],
    ['An inch of pollen. Technically, your car is blue.','花粉铺满停车场。你的蓝车变成了黄车。'],
    ['A cicada unmutes itself during your talk.','你在窗边线上汇报，蝉也开了麦。'],
    ['The stadium is louder than your noise canceling.','球场欢呼声穿透了你的降噪耳机。'],
  ],
  pines:[
    ['Ice expected. Everyone buys milk at once.','听说明天结冰，超市的牛奶先没了。'],
    ['The pines have turned every car the same color.','停车场全是花粉黄，找车只能按喇叭。'],
    ['Humidity curls the corners of your poster.','海报刚拿出门，四个角已经卷起来了。'],
    ['The bus between campuses is your second office.','你在校际公交上改完了今天最后一张图。'],
  ],
  capital:[
    ['Your commuter train is holding for a VIP.','通勤车临时停运。导师问你能不能跑过来。'],
    ['Cherry blossom season. Allow two extra trains.','赏樱季。你等到第三班车才挤上去。'],
    ['Federal interns have taken over the sublets.','暑期实习生把附近短租全订完了。'],
    ['Your poster tube sets off a security check.','背着海报筒进楼，又被安检叫住了。'],
  ],
  brick:[
    ['You defrost a bagel on the old radiator.','暖气片很烫。你顺手在上面解冻了贝果。'],
    ['The quad is dry. Every class moves outside.','草坪终于干了，老师把课挪到了树底下。'],
    ['The old building has AC on exactly one floor.','老楼只有一层有空调。那层没你的门禁。'],
    ['Your tour group is taking notes on your lunch.','带新生参观。大家只想知道你午饭哪买的。'],
  ],
  subway:[
    ['Train delayed. A stranger critiques your slide.','地铁停在隧道里。旁边大哥帮你改了页图。'],
    ['The bodega cat has a better window seat.','街角小店的猫有窗景位。你工位朝墙。'],
    ['The platform is hotter than the food cart grill.','地铁站台比路边餐车的铁板还烫。'],
    ['Broker calls a window a second bedroom.','中介说能隔个次卧。你问窗户分给谁。'],
  ],
  maple:[
    ['The snowplow starts its shift before your alarm.','你还没起，铲雪车已经来回两趟了。'],
    ['Mud season. Your boots stay in the hallway.','雪一化满地泥。靴子被室友扣在了门口。'],
    ['The summer bus runs once an hour. There it goes.','暑期公交一小时一班。刚刚开走那班。'],
    ['Leaf peepers have booked every motel in town.','家里人想来看看。镇上旅馆全被赏枫团包了。'],
  ],
  boston:[
    ['The T is delayed. Your iced coffee is fine.','地铁又晚点了。手里的冰咖啡倒没化。'],
    ['Marathon Monday. Your bus is on a scenic tour.','马拉松封路，公交带你绕城一圈。'],
    ['You sublet a room smaller than your poster.','暑期转租的房间，海报摊开门就关不上了。'],
    ['Sept 1. Free curbside desk. Fifth floor, no lift.','九月搬家季捡了张免费书桌。五楼，没电梯。'],
  ],
};
const specific={
  fairbanks:[
    ['The sun leaves before your two o’clock lets out.','两点上课，出了教室太阳已经落山了。'],
    ['The ice scraper finally gets a day off.','今天上车没刮冰。你决定把这天记下来。'],
    ['Midnight baseball. No stadium lights needed.','午夜棒球赛开打。居然不用开场灯。'],
    ['Someone labels the outlet for the engine heater.','同门教你认车位旁边的发动机预热插座。'],
  ],
  hilo:[
    ['You have a dry bag for the dry bag.','书包里套个防水袋。防水袋里再套一个。'],
    ['The rain stops. You hear the coquí frogs.','雨一停，蛙声就把导师的语音盖住了。'],
    ['Papaya for breakfast. The spoons are all in lab.','木瓜切好了，勺子全落在实验室。'],
    ['A rainbow over the bay. Dry socks in your bag.','海湾上挂着彩虹。你包里装着第二双袜子。'],
  ],
  udub:[
    ['Nobody told you the sun sets during seminar.','讲座前还是白天。散场时你以为错过了晚饭。'],
    ['The quad is full of tripods. Cherry trees, 1–0.','樱花开了。穿过草坪得给七张合照让路。'],
    ['The mountain is out. So is your entire lab.','雪山露头了。组里的人全跑出去拍照了。'],
    ['Your new rain shell squeaks through lecture.','新冲锋衣一动就响。你硬坐到下课。'],
  ],
  ucsf:[
    ['One block uphill. That counts as leg day.','回家只爬一个街口。明天腿还得疼。'],
    ['Your talk gets a soundtrack from the foghorn.','你讲一句，海湾的雾笛跟一句。'],
    ['The summer interns have all bought fleeces.','七月来实习的同学，人手一件抓绒。'],
    ['The fog lifts. Turns out that’s the ocean.','住进来两周，雾散了才知道窗外是海。'],
  ],
};
export const campusSeasons=id=>specific[id]||localLife[campusTowns[id]?.zone];
export function campusNote(weather) {
  const rows=specific[weather.id]||localLife[weather.town.zone];
  return rows[seasons.indexOf(weather.season)];
}
