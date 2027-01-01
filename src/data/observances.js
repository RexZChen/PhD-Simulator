import { calendarOf, firstWeekday, holidays } from './calendar.js';

// The venues are fictional. Their submission months still come from venues.js.
// The lab's final run and upload dates are authored for this game.
const lastRun = {
  neuripsy:13, icmlater:28, iclearn:25, aaaight:28, ijcaiguess:19, cvpretty:14,
  kddish:{2:9,7:31}, aclmao:8, emnlplease:28, naaclose:14, osdisaster:11,
  sospicious:18, nsdiy:{4:25,9:18}, stock:5, focsed:2, sodastream:15, chill:12,
  uisted:31, icramble:15, rsstress:30, corly:28,
};

export function deadlineDay(venue,month) {
  if(!venue || venue.rolling || !venue.deadlines?.includes(month)) return;
  const anchor=lastRun[venue.id];
  return typeof anchor==='number'?anchor:anchor?.[month];
}

// A dinner someone actually put on this applicant's calendar. Personal dates
// are independent of citizenship, language and name. No faith is a stat.
// MMDD. The first two columns are New Year's Eve and Mid-Autumn, based on
// the HKO tables through 2035 and the ICU Chinese calendar for 2036–37.
// https://www.hko.gov.hk/en/gts/time/conversion.htm
// The remaining entries are fictional shared meals *within* Ramadan,
// never claims about the start or end of local observance. Two different
// Ramadans can touch the same civil year. Keep these records offline so an
// ICU update or a different device cannot change a choice on a saved page.
// https://mcb.org.uk/wp-content/uploads/2026/01/Ramadan-Guide.pdf
const meals={
  2028:[125,1003,205],
  2029:[212,922,118,207],
  2030:[202,912,112,1230],
  2031:[122,1001,106,1222],
  2032:[210,919,106,1219],
  2033:[130,908,1127,1208],
  2034:[218,927,1120,1207],
  2035:[207,916,1113],
  2036:[127,1004,1104],
  2037:[214,924,1025],
};

export const traditions=['lunar','iftar','shabbat','choir','potluck','call','solo'];
export const observances={
  reunion:{
    name:['Lunar New Year’s Eve','除夕'],
    line:['There’s a bowl in front of the tablet at the family table. They keep asking if they should start.',
      '除夕夜，家里给平板也摆了副碗筷。第三条消息来了。“你的视频还接得上吗？要不要等你开饭？”'],
    missed:['At home they wash your clean bowl with all the others.','家里洗碗时，把你那副干净的碗筷也洗了一遍。'],
    echo:['They still set a place for you.','家里还是给你留了位子。'],
  },
  moon:{
    name:['Mid-Autumn Festival','中秋节'],
    line:['You promised to call when you could both see the moon. A photo arrives. “Your turn.”',
      '中秋约好一起赏月。家里发来照片。“该你了。”'],
    missed:['By the time you get outside it’s light. You send a picture of the sky anyway.','走到室外，天已经亮了。你还是拍了张天空发回去。'],
    echo:['Your photo of the empty sky is still in the family chat.','全家群里还留着你那张没有月亮的照片。'],
  },
  iftar:{
    name:['Ramadan · Community iftar','斋月开斋饭'],
    line:['You put your name down to bring soup at sunset. There are already six people asking if you need a ride.',
      '你报名给大家的开斋饭带一锅汤。日落前，已有六个人问要不要顺路来接你。'],
    missed:['A friend drops off dinner. They take the pot. “Next year you’re on dishes.”','朋友把饭送来，接过汤锅。“明年轮到你洗碗。”'],
    echo:['You still owe somebody a shift at the sink.','下次开斋饭，轮到你洗碗。'],
  },
  shabbat:{
    name:['Shabbat dinner','安息日晚餐'],
    line:['Your Friday rule is to shut the laptop before sundown. Someone always saves the seat nearest the candles.',
      '每周五日落前，你都合上电脑。长桌上离烛光最近的位置，总是留给你。'],
  },
  choir:{
    name:['Sunday service','主日礼拜'],
    line:['The choir director sends the program for Sunday service. They kept your solo.',
      '唱诗班指挥发来主日礼拜的曲目单。你的独唱还在上面。'],
  },
  call:{
    name:['First Sunday of the month','每月第一个周日'],
    line:['Once a month everyone finds a time to call. The youngest one has a loose tooth to show you.',
      '全家每月凑出一次都方便的视频通话。最小的那位有颗松动的牙，想给你看看。'],
    missed:['You miss the call. A photo comes through. The tooth is gone.','没接到电话。发来的照片里，那颗牙已经掉了。'],
    echo:['You missed the call about the tooth last time. It’s still a sore subject.','上回全家视频，你错过了小朋友掉牙。'],
  },
  potluck:{
    name:['Potluck for everyone stuck on campus','留校生聚餐'],
    line:['Every break, the people who stay in town push two tables together. This time you promised to bring chairs.',
      '每逢放假，留在城里的人都会把两张桌子拼起来。这次说好由你带椅子。'],
  },
  newyear:{
    name:['New Year’s Day','元旦'],
    line:['The kitchen countdown reaches zero. The submission countdown keeps going.',
      '厨房里的跨年倒计时归零了。投稿页面上还剩七分钟。'],
  },
  mlk:{
    name:['Martin Luther King Jr. Day','马丁·路德·金纪念日'],
    line:['You signed up to sort donations. The volunteer coordinator needs a headcount. So does your advisor.',
      '你报名去整理捐赠物资。志愿者负责人开始点名。导师也开始点名。'],
  },
  spring:{
    name:['Spring break','春假'],
    line:['Campus has cancelled the evening bus. The lab has scheduled an evening meeting.',
      '学校取消了晚班校车。组会改到了晚上。'],
  },
  memorial:{
    name:['Memorial Day','阵亡将士纪念日'],
    line:['You promised to drive a friend home for the long weekend. The rental car is already outside.',
      '你答应长周末开车送朋友回家。租来的车已经停在楼下。'],
  },
  fourth:{
    name:['Fourth of July','美国独立日'],
    line:['The roof is the best place in town to see the fireworks. Your office faces the other way.',
      '楼顶是全城看烟花最好的地方。你办公室的窗户朝另一边。'],
  },
  canada:{
    name:['Canada Day','加拿大国庆日'],
    line:['Your new neighbors put you in the group photo plan. Nobody here has asked how your work is going yet.',
      '新邻居说合照一定等你。到现在为止，这儿还没人问过你科研进度。'],
  },
  labor:{
    name:['Labor Day','劳动节'],
    line:['The cabin’s booked for the long weekend. Your name is still on the grocery run.',
      '朋友趁长周末订了小木屋。采购清单里还有你的名字。'],
  },
  thanksgiving:{
    name:['Thanksgiving','感恩节'],
    line:['You agreed to bring the pie. The only other person still online is looking up the same recipe.',
      '你答应带个派。组里唯一还在线的人，正在看同一份食谱。'],
  },
  leftovers:{
    name:['The second Thanksgiving','补过的感恩节'],
    line:['You ran jobs through Thanksgiving. Friends moved dinner to tonight. Your advisor just requested one last run.',
      '感恩节你在跑实验。朋友把聚餐改到今晚。导师刚发消息，再跑最后一次。'],
  },
  winter:{
    name:['The second winter break','补过的寒假'],
    line:['Classes ended in mid-December. This paper took the whole break. Your family moved the reunion to Saturday. So did the lab meeting.',
      '十二月中旬就结课了。这篇论文占了整个寒假。全家把团聚改到周六。组会也改到了周六。'],
    missed:['Someone asks if spring break works better. You know enough to say “maybe.”','家里又问，改到春假行不行。你把「行」删了，改成「可能行」。'],
    echo:['Your last “maybe” is still in the family chat.','“可能行”还挂在家庭群里。你还没敢往下翻。'],
  },
};

const first = (s,day) => 1+(day-firstWeekday(s.month,s)+7)%7;

function home(s,tradition,month,year,by) {
  const [eve,moon,...mealsOut]=meals[year]||[];
  const inMonth=d=>Math.floor(d/100)===month;
  if(tradition==='lunar') {
    if(inMonth(eve)) return ['reunion',eve%100];
    if(inMonth(moon)) return ['moon',moon%100];
  }
  if(tradition==='iftar') {
    const dinner=mealsOut.find(inMonth);
    if(dinner) return ['iftar',dinner%100];
  }
  if(tradition==='call') return ['call',first(s,0)];
  if(tradition==='shabbat'||tradition==='choir') {
    const date=first(s,tradition==='shabbat'?5:0);
    if(date<=by) return [tradition,date+7*Math.floor((by-date)/7)];
  }
}

// Reuse the game's year-aware holiday rules. A transfer changes which campus
// calendar is relevant, not the paper's due month or the household's plans.
// https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/discover-canada/read-online/canadian-symbols.html
function campus(s,month,venue,by) {
  const ca=s.program?.country==='CA';
  const date=i=>holidays(s.month,s)[i].day;
  if(venue.id==='ijcaiguess') return ['winter',first(s,6)+7];
  switch(month) {
    case 1:return !ca && by>=date(1)?['mlk',date(1)]:['newyear',1];
    case 3:return ['spring',date(0)];
    case 5:if(!ca) return ['memorial',date(1)];break;
    case 7:return ca?['canada',1]:['fourth',date(0)];
    case 9:return ['labor',date(0)];
    case 10:if(ca) return ['thanksgiving',first(s,1)+7];break;
    case 11:if(!ca) return ['thanksgiving',date(0)];break;
    case 12:if(!ca && venue.id==='osdisaster') return ['leftovers',first(s,6)];break;
  }
}

// A month is the largest playable turn. Never interrupt an extension, a
// rolling journal, a holiday that follows the deadline or one already past
// when the player returned from a weekly plan.
export function personalDate(s,tradition,by=31) {
  const {month,year}=calendarOf(s.month,s);
  return home(s,tradition,month,year,by);
}

export function overlap(s,venue,tradition) {
  const {month,year}=calendarOf(s.month,s);
  const by=deadlineDay(venue,month);
  if(!by) return;
  const elapsed=(s.week||0)*7+(s.dayIndex||0);
  const due=pair=>pair && pair[1]>elapsed && pair[1]<=by;
  const personal=home(s,tradition,month,year,by);
  const local=campus(s,month,venue,by);
  const civic=due(local)?local[0]:null;
  if(!civic && !due(personal)) return;
  const id=due(personal)?personal[0]:tradition==='potluck' && !['leftovers','winter'].includes(civic)?'potluck':civic;
  return {id,civic,day:due(personal)?personal[1]:local[1],by,month};
}
