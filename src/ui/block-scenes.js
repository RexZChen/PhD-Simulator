import { neighborhoodStore } from '../data/grocers.js';
import { carMonthly,carPrice,rentalMonthly,rentalMonths } from '../data/transport.js';
import { firstName } from '../engine/state.js';
import { chapter,local,tr } from './reader-text.js';
import { money } from './helpers.js';

const titles={
  loop:['The last 6C','末班 6C'],transfer:['Missed it by a minute','就差一分钟'],
  shop:['The 20-pound bag','家庭装'],return:['The passenger seat','上次那个顺风车'],
  noise:['The bass line','楼上的低音炮'],help:['A voice upstairs','楼上有人喊'],
};
export const blockName=p=>['ride','groceries','neighbor'].includes(p?.kind)?local(titles[p.key]):'';

function price(s,n) {
  return money(n)+(s.player.stats.money<n?tr(' · rest on credit',' · 不足部分刷卡'):'');
}

export function blockView(s,scene) {
  const {kind,key,info:b}=scene;
  const title=blockName(scene);
  if(kind==='ride') {
    const short=s.player.stats.money<rentalMonthly;
    const body=key==='loop'?
      tr('The last 6C leaves campus at 11:40 p.m. Thirty-five minutes home by bus. The grocery store’s an eight-minute drive.',
        '末班 6C 晚上 11:40 开，坐 35 分钟到家。开车去超市只要八分钟。'):
      tr('The first bus gets in at 8:42. The second leaves at 8:41. You check the schedule for a typo.',
        '第一趟车 8:42 到站。接驳车 8:41 开走。你又看了一眼，想确认是不是印错了。');
    return chapter(key==='loop'?'lastBus':'transferBus',title,body+'\n'+(b.buy?
      tr('A graduating student wants $1,100 for their car. Add $300 in fees.','师兄卖车，车价 $1,100，过户再付 $300。'):
      tr('Buy the car and you’re short on next month’s bills.',
        '算上第一个月的开销，手头还不够买那辆二手车。')),{
        bus:[tr('Use my student bus pass','靠学生证坐公交'),tr('No extra fare · longer commute','不另付车费 · 通勤更累')],
        buy:[tr('Buy the used car','买下二手车'),
          tr(`${money(carPrice)} up front · then $${carMonthly}/mo`,`购车先付${money(carPrice)} · 往后每月多 $${carMonthly}`)],
        rent:[tr('Split a rental car this semester','找人合租一辆车，用到学期末'),
          tr(`${money(rentalMonthly)}/mo × ${rentalMonths}`,`${money(rentalMonthly)}/月 × ${rentalMonths}`)+
            (short?tr(' · rest on credit',' · 不足部分刷卡'):tr(' · then bus',' · 到期坐公交'))],
      },s.program.visiting?.host || s.program.name);
  }
  if(kind==='groceries') {
    const name=firstName(b.name);
    if(key==='return') return chapter('chat',title,tr(
      `${name}, who drove you to the store, sends a slide deck. “Could I run this by you tonight? I’m up first tomorrow.”`,
      `上次捎你去买菜的 ${name} 发来一份幻灯片。“今晚能听我试讲一遍吗？明早我第一个上。”`),{
        listen:tr('Stay and watch their practice talk','今晚留下来陪练'),
        dinner:[tr('Skip rehearsal but send dinner','今晚走不开，给对方点份饭'),price(s,14)],
        pass:tr('Say I can’t make it','直说今晚没空'),
      },name);
    const shop=neighborhoodStore(s)?.name || tr('The store','超市');
    return chapter('market',title,tr(
      `Big bags of rice are half the price per pound at ${shop}. The bus stop is a mile away. ${name} is driving there after lunch.`,
      `${shop} 的大袋米每磅便宜一半。出门得拎着走一英里才到车站。${name} 午饭后正好开车去。`),{
        ask:tr(`Ask ${name} for a ride`,`问问 ${name} 能不能捎我`),
        delivery:[tr('Order delivery','下单配送'),price(s,18)],
        carry:tr('Haul the groceries home on the bus','坐公交，剩下那段拎着走'),
      },tr('Saturday errands','周六采购'));
  }
  if(key==='help') return chapter('home',title,tr(
    'A heavy thud upstairs. A voice calls “Help me!” twice. Then silence. You can’t tell which apartment.',
    '楼上重重响了一声。有人连喊两声“救命”，随后安静了。你听不出具体是哪一户。'),{
      check:tr('Report what I heard and request a welfare check','直接报警，说有人喊救命，报上楼号'),
      staff:tr('Have the night manager call for help','找值班经理帮忙报警、确认房号'),
    },tr('Upstairs · 1:43 a.m.','楼上 · 凌晨 1:43'));
  return chapter('home',title,tr(
    'Upstairs they’re playing the same song for the third time. Your water glass knows the bass line. You have a morning meeting.',
    '楼上聚会，同一首歌已经放到第三遍。杯子里的水跟着打拍子。明早还得开会。'),{
      manager:tr('File a noise complaint with management','给物业提交噪音投诉'),
      talk:[tr('Ask them to turn it down in person','自己上楼，请他们把声音调小'),tr('They may get confrontational','可能起冲突')],
      report:tr('Call the non-emergency police line','打警方非紧急电话投诉噪音'),
      avoid:tr('Try sleeping on the couch','换到沙发上睡'),
    },tr('Upstairs · 1:43 a.m.','楼上 · 凌晨 1:43'));
}
