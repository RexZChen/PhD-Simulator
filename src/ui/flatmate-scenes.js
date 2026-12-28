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
      const pets=pet?tr(' '+local(pet.name)+' is welcome too.', '说了，可以带上'+local(pet.name)+'。'):'';
      return chapter('home',title,tr(
        'Your stipend after tax is '+money(net)+'. A second-year in another department needs a roommate. Two bedrooms, one bathroom.',
        '津贴扣完税，到手 '+money(net)+'。隔壁系一个博二的在找室友，两室一卫。')+pets,{
          solo:[tr('Keep my own place','继续自己住'),tr(money(rent)+'/month','月租 '+money(rent))],
          share:[tr('Split the rent','搬过去合租'),tr(money(shared)+'/month · Moving costs '+energy+' energy',
            '月租 '+money(shared)+' · 搬家消耗 '+energy+' 精力')],
        },tr('Campus housing list','校内租房群'));
    }
    case 'wall': return home(
      'You don’t play this game. Through the wall you’ve learned that Tyler is out of ammo and really needs to stop going in alone.',
      '你没玩过这个游戏。但隔着一堵墙，你已经知道辅助没大，打野还在刷，室友又一个人冲上去了。',{
        knock:tr('Knock and agree on quiet hours','敲门，商量几点以后别开麦'),
        plugs:[tr('Buy earplugs','买副耳塞'),cost(8)],
      });
    case 'guest': return home(
      'Your roommate’s partner stayed over “just for the night.” That was five weeks ago. You’re third in line for the shower.',
      '室友对象来借住，“就一晚”。五个星期过去了。今天早上洗澡，你排第三。',{
        nights:tr('Set a limit on overnight guests','商量好每周留宿几晚'),
        split:[tr('Split this month’s utilities three ways','这个月水电网费三个人摊'),tr('Get $18 back','拿回 $18')],
      });
    case 'power': return home(
      'The electric bill jumped $92. Your roommate sends a request for half. Their new home server is keeping the hallway nice and warm.',
      '电费比上个月多了 92 美元，室友发来 AA 收款。出门经过那台新添的家用服务器，一股暖风扑面而来。',{
        compare:[tr('Sit down with the meter readings','一起对一下用电记录'),cost(12)+tr(' · takes all evening',' · 得搭上一晚上')],
        pay:[tr('Pay half and leave it at that','算了，一人一半吧'),cost(46)],
      });
    case 'keys': return home(
      '“Locked myself out again. Any chance you could come back?”\nYour laptop is open in the lab. The apartment office charges $35 to let someone in.',
      '“我钥匙又落家里了。能回来一趟吗？”\n你刚在工位坐下。找公寓前台开门要收 35 美元。',{
        home:[tr('Go back and let them in','回去给室友开门'),tr('An hour round trip','来回一小时')],
        office:tr('“I’m at work. Try the office?”','“我在学校呢，问问前台？”'),
      });
    case 'favor': return home(
      'Your roommate peels the IOU off the fridge. “For the lockout. What can I take off your hands tonight?”',
      '室友把冰箱上那张“欠你一次”揭下来。“上回你专门跑回来给我开门。今晚我包一样，你挑。”',{
        laundry:tr('“Could you do my laundry?”','“帮我把衣服洗了吧。”'),
        dinner:tr('“I got the groceries. Dinner’s on you?”','“菜我买好了，今晚你请？”'),
      });
  }
}
