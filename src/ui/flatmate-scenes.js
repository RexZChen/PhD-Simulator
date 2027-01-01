import { companion } from '../data/pets.js';
import { chapter, tr, local } from './reader-text.js';
import { money } from './helpers.js';

const titles={
  lease:['“Quiet, tidy, hardly ever home”','“作息规律，爱干净，很少在家”'],
  wall:['1:39 a.m.','凌晨一点三十九'],
  guest:['The third toothbrush','第三支牙刷'],
  power:['Fifty-fifty','一人一半？'],
  keys:['“Are you home?”','“在家吗？”'],
  favor:['The note on the fridge','冰箱上的便条'],
};

export const flatmateName=p=>['lease','flatmate'].includes(p?.kind)?local(titles[p.key]):'';

export function flatmateView(s,scene) {
  const title=flatmateName(scene);
  const home=(en,zh,labels)=>chapter('home',title,tr(en,zh),labels,tr('Your roommate','室友'));
  const cost=n=>money(n)+(s.player.stats.money<n?tr(' · balance on the card',' · 不够的部分刷信用卡'):'');
  switch(scene.key) {
    case 'lease': {
      const {net,rent,shared,energy}=scene.info;
      const pet=companion(s);
      const pets=pet?tr(' '+local(pet.name)+' is welcome too.', '房东同意你带上'+local(pet.name)+'。'):'';
      return chapter('home',title,tr(
        'Your stipend after tax is '+money(net)+'. A second-year in another department needs a roommate. Two bedrooms, one bathroom.',
        '津贴扣完税，到手 '+money(net)+'。隔壁系一位博二学生在找室友，两室一卫。')+pets,{
          solo:[tr('Keep my own place','继续自己住'),tr(money(rent)+'/month','月租 '+money(rent))],
          share:[tr('Split the rent','搬过去合租'),tr(money(shared)+'/month · Moving costs '+energy+' energy',
            '月租 '+money(shared)+' · 搬家消耗 '+energy+' 精力')],
        },tr('Campus housing list','校内租房群'));
    }
    case 'wall': return home(
      'You don’t play this game. Through the wall you’ve learned that Tyler is out of ammo and really needs to stop going in alone.',
      '凌晨一点半，室友还在开麦打游戏。你根本没玩过这款游戏，听多了也能隔着墙指挥两句。“泰勒！等队友！别一个人冲啊！”',{
        knock:tr('Ask my roommate to agree to quiet hours','敲门商量，以后半夜关麦'),
        plugs:[tr('Buy earplugs','买副耳塞'),cost(8)],
      });
    case 'guest': return home(
      'Your roommate’s partner stayed over “just for the night.” That was five weeks ago. You’re third in line for the shower.',
      '室友对象来借住，“就一晚”。五个星期过去了。今天早上洗澡，你排第三。',{
        nights:tr('Set a limit on overnight guests','约定室友对象每周最多住两晚'),
        split:[tr('Split this month’s utilities three ways','让室友对象分摊本月水电网费'),tr('Get $18 back','拿回 $18')],
      });
    case 'power': return home(
      'The electric bill jumped $92. Your roommate sends a request for half. Their new home server is keeping the hallway nice and warm.',
      '本月电费多了 92 美元，室友让你付一半。你路过室友新装的服务器。走廊里暖得像开了地暖。',{
        compare:[tr('Use the meter readings to split the bill','查电表，按实际用量分摊'),cost(12)+tr(' · takes all evening',' · 得搭上一晚上')],
        pay:[tr('Pay half and leave it at that','不算了，平摊多出来的电费'),cost(46)],
      });
    case 'keys': return home(
      '“Locked myself out again. Any chance you could come back?”\nYour laptop is open in the lab. The apartment office charges $35 to let someone in.',
      '“我钥匙又落家里了。能回来一趟吗？”\n你刚在工位坐下。找公寓前台开门要收 35 美元。',{
        home:[tr('Go home and let my roommate in','回去给室友开门'),tr('An hour round trip','来回一小时')],
        office:tr('“I’m in lab. Call the apartment office.”','请室友自费找前台开门'),
      });
    case 'favor': return home(
      'Your roommate peels the IOU off the fridge. “For the lockout. What can I take off your hands tonight?”',
      '室友撕下冰箱上那张“欠你一次”。“上回你专门回来给我开门，今晚我帮你干件事。洗衣服还是做饭？”',{
        laundry:tr('“Could you do my laundry?”','请室友帮我洗衣服'),
        dinner:tr('“I bought groceries. Can you cook?”','让室友包菜钱，做两人份晚饭'),
      });
  }
}
