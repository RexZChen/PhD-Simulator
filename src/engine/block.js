import { past } from '../data/degree.js';
import { isReading,lastPage } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { blockBudget,busLoad,carPrice,carMonthly,rentalMonthly } from '../data/transport.js';
import { activePeers,activeLabmates,effects,firstName } from './state.js';
import { circumstance } from './callbacks.js';
import { decision,narrate } from './terms.js';
import { t } from '../i18n/index.js';

export const blockKinds=['ride','groceries','neighbor'];
const busy=['setback','confide','reachOut','lease','flatmate','petition','gap','exam','successor','departure'];
const busEvent='firstyear_life_bus_schedule';
const elsewhere=s=>s.program.country && s.program.country!=='US';

// A classmate can offer a lift without being a confidant. The favor
// belongs to that person, even when a new class takes over the lunch table.
function locals(s) {
  return [...activePeers(s),...activeLabmates(s).filter(w=>w.role!=='phantom' &&
    (!w.schoolId || w.schoolId===s.program.id))];
}

function shopping(s,ride) {
  if(ride.choice!=='bus' || blockBudget(s).mode!=='bus' || ride.ref!==s.program.id ||
    s.month-ride.month<2 || s.month-ride.month>17) return;
  const first=past(s,'groceries');
  if(first) {
    if(first.key!=='shop' || first.result!=='lift' || s.month-first.month<2 || s.month-first.month>7) return;
    const who=locals(s).find(w=>w.id===first.ref);
    if(who) return decision('groceries',['listen','dinner','pass'],who,'return');
    return;
  }
  if(s.month-ride.month>9 || circumstance(s,0x6219c)>.76) return;
  const people=locals(s);
  const who=people.find(w=>w.id===s.story.tablePeer && s.story.choices[0]===0) ||
    people.sort((a,b)=>b.bond-a.bond)[0];
  if(who) return decision('groceries',['ask','delivery','carry'],who,'shop');
}

export function blockScene(s) {
  if(!isReading(s) || s.phase!=='playing' || s.stage!=='plan' || !s.program || elsewhere(s) ||
    s.month<3 || s.month>40 || s.event || s.eventQueue.length || s.leaveWeeks || s.pendingRelocation ||
    s.flags.remoteTerm || s.crunch || s.thesis || s.trip || s.pendingTrip || s.summons ||
    sealedPaper(s) || s.turnBite || s.milestones.defenseMonth!=null || s.milestones.graduated ||
    lastPage(s)?.month===s.month || s.month-(s.lastCrisisMonth??-99)<3 || s.crisis && !s.crisis.resolved ||
    s.internship && s.month>=s.internship.start && s.month<=s.internship.end ||
    s.journey.pages.some(p=>p.month>=s.month-1 && busy.includes(p.kind)) ||
    [s.milestones.prelimMonth,s.milestones.proposalMonth].some(n=>n!=null && Math.abs(n-s.month)<=1)) return;
  if(past(s,'neighbor')) return;
  const ride=past(s,'ride');
  if(ride) return shopping(s,ride);

  const load=busLoad(s.program.id);
  if(load && s.month<14 && s.month>=3+Math.floor(circumstance(s,0xb47d)*6) &&
      !s.seen[busEvent] && !s.scheduled.some(e=>e.id===busEvent) &&
      !s.journey.pages.some(p=>p.kind==='event' && p.key===busEvent) &&
      !s.history.some(e=>e.i18n?.ev===busEvent) &&
      circumstance(s,0xb471)<(load===2?.62:.31)+(s.story.route==='rent'?.08:0)) {
    const cash=s.player.stats.money-(s.debt||0);
    const buy=cash>=carPrice+carMonthly;
    return decision('ride',buy?['bus','buy','rent']:['bus','rent'],{buy},load===2?'loop':'transfer');
  }

  // The upstairs neighbor and the roommate gaming through the wall are
  // separate stories. Do not send both households through the same joke.
  if(s.month<15+Math.floor(circumstance(s,0x33e9)*17) || circumstance(s,0x927ac)>=.36 ||
     s.journey.pages.some(p=>p.kind==='flatmate' && p.key==='wall')) return;
  if(circumstance(s,0x7162)<.09)
    return decision('neighbor',['check','staff'],null,'help');
  return decision('neighbor',['manager','talk','report','avoid'],null,'noise');
}

function commute(s,p) {
  p.ref=s.program.id;
  if(p.choice==='buy') {
    effects(s,{money:-carPrice,energy:6,stress:3});
    narrate(s,p,`The car costs $1,100. Getting it on the road takes the other $300. Starting next month, allow $${carMonthly} for gas, parking and insurance.`,
      `车价 1,100 美元。剩下的 300 花在了把车开上路这件事上。下个月起，油费、停车和保险每月另计 ${carMonthly} 美元。`);
  } else if(p.choice==='rent') {
    effects(s,{money:-rentalMonthly,energy:4});
    narrate(s,p,`First month paid. Three more bills at $${rentalMonthly}, then back to the bus. The two drivers share a calendar called “Keys.”`,
      `首月已付。再付三个月，每月 ${rentalMonthly} 美元，然后改回坐公交。你俩合租一辆车，共享日历叫「钥匙在谁那」。`);
  } else {
    effects(s,{readiness:2,stress:-2});
    narrate(s,p,'The student pass covers the fare. Your new reading list is sorted by minutes between buses.',
      '学生证能抵车费。文献清单多了一种排序方式，按等车时间。');
  }
}

function shoppingTrip(s,p,who) {
  const name=firstName(who.name);
  const id=p.choice;
  if(p.key==='return') {
    p.ref=who.id;
    const [cost,en,zh]={
      listen:[{energy:-4,bond:8,skill:{communication:3},loneliness:-5},
        `You stop ${name} at slide six. “That’s your first slide.” You stay for the second run.`,
        `讲到第六页，你叫住了 ${name}。“这才应该是第一页。”你又陪着练了一遍。`],
      dinner:[{money:-14,bond:5,stress:-3},
        `${name} sends a photo of the empty takeout box. “First thing I’ve eaten sitting down today.”`,
        `${name} 发来一张空饭盒的照片。“今天头一回坐下来吃饭。”`],
      pass:[{bond:-2,progress:3},
        '“No worries.” A little later the same question appears in the group chat.',
        '“没事没事。”过了一会儿，群里出现了同一个问题。'],
    }[id];
    effects(s,cost,who);
    narrate(s,p,en,zh);
  } else if(id==='ask') {
    p.ref=who.id;
    const yes=who.bond>=52 || (who.id===s.story.tablePeer && s.story.choices[0]===0) || circumstance(s,0xe217)<.7;
    p.result=yes?'lift':'full';
    effects(s,yes?{bond:4,hope:3,loneliness:-4}:{energy:-4,stress:2},who);
    narrate(s,p,...(yes?
      [`${name} clears the passenger seat. You buy rice in a bag big enough to have a handle.`,
        `${name} 把副驾的东西挪开了。你终于敢买那种袋子上有提手的大米了。`]:
      ['“Sorry, all four seats are taken.” You buy the small bag and take the bus.',
        '“抱歉，四个座位都坐满了。”你买了小袋装，坐公交回去。']));
  } else if(id==='delivery') {
    effects(s,{money:-18,energy:3});
    narrate(s,p,'Delivery and tip come to $18. The app congratulates you on saving $1.20.',
      '配送和小费共 18 美元。平台恭喜你本单已省 1.20 美元。');
  } else {
    effects(s,{energy:-6,stress:2});
    narrate(s,p,'You carry the bags home in stages. The last bench is now a personal landmark.',
      '两手拎着菜，一站一站歇回家。最后那条长椅，值得在地图上加颗星。');
  }
}

function upstairs(s,p) {
  if(p.key==='help') {
    p.result='reported';
    effects(s,{energy:-4,stress:5});
    narrate(s,p,...(p.choice==='check'?
      ['You repeat the words you heard. The dispatcher takes the address. You don’t hear what happens upstairs.',
        '你复述了听到的呼救声。接线员记下地址。楼上后来的情况，你并不知道。']:
      ['The night manager relays your report and gives the entrance code. The lobby clock ticks through a long minute.',
        '值班经理转述了你听到的求救声，又报了门禁密码。大厅的钟走了很长的一分钟。']));
    return;
  }
  const id=p.choice;
  const night=circumstance(s,0x337ce);
  if(id==='talk' && night>.91) {
    p.result='threat';
    effects(s,{energy:-11,stress:13,hope:-3});
    narrate(s,p,'A guest follows you down the stairs, yelling. The night manager stays in the lobby with you until the hall is empty.',
      '有个客人骂骂咧咧地跟你下了楼。夜班管理员陪你在大堂坐了一会儿，直到走廊里没了脚步声。');
    return;
  }
  const quieter=night<({manager:.33,talk:.68,report:.42,avoid:0})[id];
  p.result=quieter?'quiet':'awake';
  effects(s,id==='avoid'?{energy:-5,stress:2}:{energy:quieter?-2:-7,stress:quieter?1:6});
  const line={
    manager:quieter?
      ['A building-wide reminder arrives. For the rest of the night you can hear your fridge again.',
        '物业群发了安静时段提醒。后半夜又能听见自家冰箱的声音了。']:
      ['At nine the office closes the ticket. “Please let us know if this is happening now.”',
        '早九点，物业关闭了工单。“如噪音仍在持续，请及时告知。”'],
    talk:quieter?
      ['“It carries that far?” They lift the speaker off the floor. The ceiling goes still.',
        '“楼下这么响？”对方把音箱从地板上搬开了。天花板终于不震了。']:
      ['They turn it down. Two songs later somebody else finds the volume knob.',
        '对方把声音调小了。两首歌之后，另一位客人找到了音量旋钮。'],
    report:quieter?
      ['You report the music. It stops while you’re waiting. You never find out why.',
        '你如实报了噪音。等消息的时候，音乐停了。你不知道是谁关的。']:
      ['You get a reference number. At two the downstairs group chat asks if anyone else knows the chorus by heart.',
        '你拿到一个受理编号。凌晨两点，楼下群里有人问，副歌是不是大家都能背了。'],
    avoid:['You move to the couch. The bass moves with you.','你搬到沙发上睡。低音也跟着搬了过去。'],
  }[id];
  narrate(s,p,...line);
}

export function playBlock(s,p) {
  const scene=blockScene(s);
  if(scene?.kind!==p.kind || scene.key!==p.key || !scene.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  if(p.kind==='ride') return commute(s,p);
  if(p.kind==='groceries') return shoppingTrip(s,p,scene.info);
  return upstairs(s,p);
}
