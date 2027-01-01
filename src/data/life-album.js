import { stampIds } from './album.js';
import { sealedPaper } from './story.js';
import { footprint } from './footprint.js';
import { campusTowns } from './campus-towns.js';
import { calendarOf,monthOf } from './calendar.js';
import { venues } from './venues.js';

export const stampGroups={
  paper:['Papers','论文'],campus:['Campus','校园'],delivery:['Errands','跑腿'],
  travel:['Travel','差旅'],people:['Labmates','同门'],degree:['Degree','毕业'],
};
// Optional final pair is a clue. The name, icon and exact requirement
// stay off screen (and out of accessible labels) until a real unlock.
const catalog={
  campus:[
    ['basket','bag','First haul','开伙了','Go grocery shopping in person.','亲自去超市买一次菜。'],
    ['markets','shop','Peer review','货比三家','Shop at three different grocers in one run.','这局去过三家不同的超市。'],
    ['warehouse','box','Bulk citation','论斤引用','Split a warehouse club haul.','去 Costly Co 或 Slam’s Club 拼一次单。'],
    ['tinyBag','bag','Tiny tote','小包大用','Make four in-person trips to Trader Jokes.','亲自去 Trader Jokes 结账四次。','The cashier at Trader Jokes recognizes regulars.','Trader Jokes 的收银员记得常客。多去几次，别叫配送。'],
    ['quarterly','sun','Four seasons','全年无休','Shop for groceries in all four seasons.','春夏秋冬都亲自买过菜。','The freezer looks the same in June and January. Check the calendar.','冰柜里没有四季，你的买菜日历上可以有。'],
    ['clockIn','coin','Side income','打工人','Finish a paid campus shift you booked.','排一次校内兼职，做完拿到工资。'],
    ['sameAgain','calendar','Standing order','老样子','Complete a calendar activity copied into another term.','让自动沿用的日程在下学期实际执行一次。'],
    ['fullDay','clock','No lunch break','见缝插针','Finish three booked activities on the same day.','在同一天完成自己排的三项活动。','Morning, afternoon, evening. How much fits in one day?','一张日历，早、中、晚三个空。都填上试试。'],
    ['nightOwl','moon','Quiet hours','夜间施工','Finish three evening writing or research sessions.','在晚上额外赶稿或复现实验三次。'],
    ['longSoak','cup','Pool review','水一篇','Go for a swim, then buy a bowl of noodles in a later month.','先去游泳，隔月至少买一次热汤面。','Chlorine first. Broth later. Both are on the counter.','先泡凉水，过阵子再吃点带汤的。小店里找。']],
  delivery:[
    ['toDoor','box','Porch drop','送到楼下','Order a meal or groceries from DashBox.','叫一单外卖或送菜。'],
    ['allThree','shop','App sampler','三家都点','Try both takeout services and grocery delivery.','两家外卖和送菜平台都用一遍。'],
    ['emptyPorch','ghost','Photo evidence','仅图片送达','A delivery disappears. The photo survives.','收到送达通知，唯独没收到东西。','If you recognize the porch in the photo, keep trying.','仔细看看送达照片，那真是你家吗？'],
    ['swapMeet','fork','Close enough','仅供参考','Get an unexpected substitute OR the wrong bag.','收到替代品或别人的袋子。'],
    ['paperTowels','drop','Wet lab','湿实验室','Get a damaged delivery.','收到破损的外卖或商品。','Keep paper towels by the door.','门口备点厨房纸。外卖用得上。'],
    ['passedBy','bus','Missed the bus','慢过公交','Wait longer than a round trip by bus, train or shuttle.','等外卖或等菜，比公交、地铁或校车往返还慢。','You paid extra. The bus got back first.','明明多付了钱，校车却先回来了。'],
    ['driveThru','car','Parked all day','车白买了','Order delivery when driving yourself would be faster.','有车还叫配送，结果自己开车更快。','There’s a set of keys right next to your delivery receipt.','点开外卖小票，再看一眼桌上的车钥匙。'],
    ['mobileViva','talk','Curbside Q&A','后排答辩','Explain your PhD to a talkative driver.','在车上被司机追问研究。'],
    ['wrongTurn','map','Scenic route','城市观光','Pay for a driver’s wrong turn.','司机开错路，车费多了一截。'],
    ['generous','coin','Gratuitous','谢谢绕路','Pay at least $6 in tips on a detour.','司机绕路，你还多给了至少 $6 小费。','Two surprises fit on a single ride receipt.','同一张车费小票，连着两行都让你心痛。']],
  travel:[
    ['boarding','plane','Carry-on','随身海报','Go to a conference in person.','到现场参加一次学术会议。'],
    ['abroad','map','Out of office','出国开会','Go to a conference outside the US.','去美国以外的地方开会。'],
    ['localBus','bus','Poster on a bus','校车也算','Take a local shuttle to a conference.','在学校附近开会，坐接驳车过去。','Some boarding passes have no airport codes.','有张票不需要机场代码。留心家门口的会。'],
    ['noBill','coin','Travel grant','一分没掏','Finish an in-person conference with a zero-dollar bill.','参加完线下会议，自己没掏一分钱。'],
    ['goodTalk','talk','Any questions?','掌声有请','Get a “great” rating for a conference appearance.','去现场开会，报告表现达到最高档。'],
    ['returning','arrow','You again!','又是你啊','Attend two conferences in one city or go to three editions of the same annual conference.','在同一座城市开两次会，或集齐同一个年会三届的现场胸牌。','Your phone knows the hotel Wi-Fi. Or you have three years of matching conference totes.','酒店 Wi-Fi 自动连上了。另一条路？同款会议包，一年一个，第三个装前两个。'],
    ['homeTrip','home','Laundry flight','回家吃饭','Go home from abroad during your PhD.','作为国际生，在读博期间回一次家。'],
    ['threeWorlds','map','Three continents','跨三洲','Light up three continents in the travel log.','在足迹簿点亮三个大洲。'],
    ['fiveCodes','plane','Gate change','登机口变更','Collect five distinct airport codes.','在机票上集齐五个不同的机场代码。','Count the three-letter codes, not the cities.','别数地名。数一数机票上有几组三字母。'],
    ['islandTime','sun','Beyond the inset','小地图大事','Enroll at a campus in Alaska or Hawaii.','在阿拉斯加或夏威夷入学。','Try one of the two little maps below the mainland.','选校时，留意美国本土之外的两个小框。']],
  people:[
    ['plusOne','talk','Table for two','老位置','Follow the Friday conversation through three chats.','把周五餐桌上的故事聊到第三回。'],
    ['roommates','box','Free labor','人肉搬家','Help your friend move boxes.','帮朋友搬一趟箱子。'],
    ['twoSpoons','cup','Soup for two','多拿双筷子','Invite a labmate for soup, then take them out to dinner.','请同门喝汤后，再到小店约一次晚饭。','Keep inviting the same person to eat. Try the counter next time.','那碗汤喝完以后，看看小店有没有双人份。'],
    ['roomKey','home','Rent control','合租冰箱','Pool grocery money with a friend.','第一笔工资到账，和朋友凑钱买菜。'],
    ['petPapers','paw','Furry reviewer','毛茸茸的评审','Adopt Chair or Major.','领养「主任」或「大修」。'],
    ['chewed','bolt','No signal','没有信号','Deal with a pet and a cable or a monitor.','处理宠物和数据线或显示器引发的事故。','Loose cables and paws are a bad combination.','养了小动物，桌上的线最好收好。'],
    ['brew','cup','Coffee chat','咖啡续杯','Meet classmates for coffee twice through the calendar.','在日历里约同学喝两次咖啡。'],
    ['board','dice','Game night','今晚不开组会','Play a board game with friends.','用日历约朋友玩一次桌游。'],
    ['outbox','mail','Hit send','已读也回','Start three private chats in the phone apps.','在手机应用里主动发起三次私聊。'],
    ['outreach','bag','Office pantry','食物救济站','Volunteer at the pantry.','去食物救济站帮一次忙。']],
  degree:[
    ['grade','ribbon','Transcript flex','绩点硬气','Pass prelim with a GPA of 3.8 or higher.','通过初试，考试时 GPA 至少 3.8。'],
    ['reviews','mail','Free consulting','集体回信','Bring a rejection to prelim.','带着拒稿意见去参加初试。','Take the committee a particularly unkind letter.','有封不太客气的信，带去初试问问大家。'],
    ['oneMore','fork','Scope creep','加一篇吧','Leave proposal with four more studies to do.','开题后被要求再做四篇。','Sometimes a proposal grows during Q&A.','开题前数三篇，问答结束再数一次。'],
    ['grant','coin','Funded!','经费到账','Help write a successful grant application.','参与写基金，并且中了。'],
    ['filing','ribbon','Prior art','有专利了','Get the university to file your patent.','让学校正式递交一项专利申请。'],
    ['parallel','fork','Hedged bets','三手准备','Pursue industry, postdoc and faculty jobs at once.','同时跟进业界、博后和教职三条路。'],
    ['leverage','mail','Hard deadline','手里有牌','Use a real offer to negotiate a defense date.','拿到工作后，用 offer 谈答辩时间。','Your PI may read a job offer faster than a draft.','导师读 offer 可能比读初稿快。试着拿它谈日期。'],
    ['pending','clock','Still in review','先走一步','Defend with at least one paper still under review.','答辩通过，还有论文在审。','A chapter can sometimes graduate before its reviews arrive.','问问导师，最后一章一定要等到审稿结果吗？'],
    ['postdoc','arrow','Next contract','再来几年','Start a postdoc.','毕业后去做博后。'],
    ['seventh','moon','Year seven','七年之痒','Earn the doctorate in year seven or later.','到第七年或更晚，终于拿到博士学位。','The timeline can stretch. Try staying two years past five.','五年进度条再接两年，别忘了毕业。']],
};
export const lifeCards=Object.fromEntries(Object.entries(catalog).flatMap(([group,rows])=>
  rows.map(([id,art,en,zh,how,goal,clue,tip])=>[id,{group,art,name:[en,zh],rule:[how,goal],hint:clue?[clue,tip]:null}])));
export const lifeIds=Object.keys(lifeCards);
export const groupIds=group=>group==='paper'?stampIds:lifeIds.filter(id=>lifeCards[id].group===group);
export const stampCount=stampIds.length+lifeIds.length;
export function validLifeCollection(meta) {
  const ids=meta.lifeStamps;
  if(ids!==undefined && (!Array.isArray(ids) || ids.length>lifeIds.length ||
    new Set(ids).size!==ids.length || !ids.every(id=>lifeIds.includes(id)))) return false;
  const badge=meta.yearSeal;
  return badge===undefined || typeof badge==='string' && (ids?.includes(badge) ||
    stampIds.includes(badge) && Array.isArray(meta.paperStamps) && meta.paperStamps.includes(badge));
}
export const collectedCount=meta=>(meta?.paperStamps?.length||0)+(meta?.lifeStamps?.length||0);

const term=m=>2*Math.floor(m/12)+Number(m%12>=4);
const size=list=>new Set(list).size;

// Host cities rotate to favor new destinations. Returning to the same
// annual meeting is a route the player can pursue by choosing a venue.
// Two papers at one edition count once. Rolling workshops have no edition.
const annual=new Set(venues.filter(v=>v.conference).map(v=>v.name));
function regularAt(trips) {
  if(trips.length<3) return false;
  const years=new Map();
  for(const {month,venue} of trips) {
    if(!annual.has(venue) || !Number.isInteger(month)) continue;
    if(!years.has(venue)) years.set(venue,new Set());
    if(years.get(venue).add(calendarOf(month).year).size>=3) return true;
  }
  return false;
}

// Read receipts, not previews. A calendar booking can be canceled and an
// unopened decision can have already changed flags behind the scenes.
export function lifeStampsFor(s) {
  const j=s?.journey;
  if(!j || !s.program || !s.player || sealedPaper(s)) return [];
  const {pages,agenda=[],routines=[],purchases=[],errands=[],phone}=j;
  const has=(kind,choice,key)=>pages.some(p=>p.kind===kind && (!choice || p.choice===choice) && (!key || p.key===key));
  const kept=agenda.filter(a=>a.result==='done' || a.result==='short');
  const weekday=new Map();
  for(const a of kept) {
    const key=Math.floor(a.week/4)*32+a.day;
    weekday.set(key,1+(weekday.get(key)||0));
  }
  const walks=[
    ...kept.filter(a=>a.store).map(a=>[a.store,Math.floor(a.week/4)]),
    ...purchases.filter(o=>o.id.startsWith('basket-')).map(o=>[o.id.slice(7),o.month]),
    ...errands.filter(o=>o.place==='market').map(o=>[o.store,o.month]),
  ];
  const shops=walks.map(([id])=>id);
  const shipped=errands.filter(o=>o.via!=='bro'),mishap=code=>errands.some(o=>o.result===code);
  const travel=footprint(s);
  const {trips,routes,places}=travel;
  const m=s.milestones||{},f=s.flags||{};
  const earned={
    basket:shops.length,markets:size(shops)>=3,warehouse:shops.some(k=>k==='costco' || k==='sams'),
    tinyBag:shops.filter(k=>k==='trader').length>=4,
    quarterly:size(walks.map(([,month])=>Math.floor(monthOf(month)%12/3)))===4,
    clockIn:kept.some(a=>a.id==='shift'),
    sameAgain:kept.some(a=>routines[a.rule] && term(Math.floor(a.week/4))>term(Math.floor(routines[a.rule].week/4))),
    fullDay:[...weekday.values()].some(n=>n>=3),
    nightOwl:kept.filter(a=>a.slot===2 && ['paper','writing','reproduce'].includes(a.id)).length>=3,
    longSoak:purchases.some(a=>a.id==='pool' && purchases.some(b=>b.id==='bowl' && b.month>a.month)),
    toDoor:shipped.length,allThree:size(shipped.map(o=>o.via))>=3,
    emptyPorch:mishap('lost'),swapMeet:mishap('wrong') || mishap('swap'),paperTowels:mishap('damage'),
    passedBy:shipped.some(o=>['rail','bus','shuttle'].includes(o.mode) && o.minutes>o.direct),
    driveThru:shipped.some(o=>o.mode==='car' && o.minutes>o.direct),mobileViva:mishap('chatty'),
    wrongTurn:mishap('detour'),generous:errands.some(o=>o.result==='detour' && o.tip>=6),
    boarding:trips.length,abroad:places.some(p=>p.kind==='trip' && p.region!=='USA'),
    localBus:routes.some(r=>r.kind==='trip' && r.shuttle),noBill:trips.some(t=>t.paid===0),
    goodTalk:trips.some(t=>t.grade==='great'),returning:travel.cities.length<trips.length || regularAt(trips),
    homeTrip:s.player.profile?.international && places.some(p=>p.kind==='home'),
    threeWorlds:travel.continents.length>=3,
    fiveCodes:size(routes.flatMap(r=>[r.arrival,r.departure]).filter(Boolean))>=5,
    islandTime:places.some(p=>p.kind==='school' && ['AK','HI'].includes(campusTowns[p.schoolId]?.state)),
    plusOne:pages.filter(p=>p.kind==='friday').length>=3,
    roommates:has('circle','boxes','spare'),twoSpoons:has('circle','invite','soup') && purchases.some(o=>o.id==='dinner'),
    roomKey:has('payday','pool','paycheck'),petPapers:f.cat || f.dog || has('roommate','cat') || has('roommate','dog'),
    chewed:has('petCare',null,'monitor') || has('petCare',null,'cable'),
    brew:kept.filter(a=>a.id==='coffee').length>=2,board:kept.some(a=>a.id==='games'),
    outbox:phone?.threads?.length>=3,outreach:kept.some(a=>a.id==='pantry'),
    grade:m.prelim==='pass' && m.prelimGrade>=3.8,
    reviews:pages.some(p=>p.kind==='exam' && p.key==='prelim' && p.result?.split(',').includes('rejected')),
    oneMore:m.scope?.need===4,grant:pages.some(p=>p.kind==='fund' && p.choice==='apply' && p.result==='won'),
    filing:Number.isInteger(s.patent?.filedMonth) && s.patent.filedMonth>=0 && s.patent.filedMonth<=s.month,
    parallel:has('searchPlan','all'),leverage:f.usedOfferAsLeverage,
    pending:m.defense==='pass' && m.defendedWith?.review>0,postdoc:!!s.jobs?.postdoc?.first,
    seventh:m.graduated && (m.defenseMonth??s.month)>=72,
  };
  return lifeIds.filter(id=>earned[id]);
}
