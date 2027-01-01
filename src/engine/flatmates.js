import { lifeActionById } from '../data/life.js';
import { past } from '../data/degree.js';
import { isReading, lastDecision } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { currentHousehold, effects, hasPartner, WEEKS } from './state.js';
import { doLifeAction, lifeActionAvailable, monthlyBudget } from './life.js';
import { circumstance } from './callbacks.js';
import { decision, narrate } from './terms.js';
import { t } from '../i18n/index.js';

const share=lifeActionById.roommate;
const incidents=['wall','guest','power','keys'];
const choices={
  wall:['knock','plugs'],guest:['nights','split'],power:['compare','pay'],
  keys:['home','office'],favor:['laundry','dinner'],
};

function offer(s) {
  if(past(s,'lease') || s.month>=12 || s.month<2+Math.floor(circumstance(s,0x74ed2)*4) ||
    lifeActionAvailable(s,share) || currentHousehold(s)==='kids' ||
    (hasPartner(s) && currentHousehold(s)!=='partnerFar')) return;
  const b=monthlyBudget(s);
  // Compare ordinary bills. An April tax refund or one-off semester fee
  // shouldn't turn a year-long lease into a good or bad idea by itself.
  const left=b.net+b.support-b.rent-b.food-b.premium-b.other-b.interest-b.remit;
  const short=s.player.stats.money-(s.debt||0)<Math.min(900,b.rent*.6);
  const careful=s.story.route==='rent';
  if(!short && !careful && left>=150 && b.rent<b.net*.55) return;
  const chance=careful ? .85 : left<0 ? .78 : .55;
  if(!short && circumstance(s,0x70b5d)>=chance) return;
  return decision('lease',['solo','share'],{
    net:b.net,rent:b.rent,shared:b.rent+share.effects.rentDelta,energy:share.cost.energy,
  });
}

export function flatmateScene(s) {
  if(!isReading(s) || s.phase!=='playing' || s.stage!=='plan' || s.event || s.eventQueue?.length ||
    s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm || s.crunch || s.thesis || s.trip ||
    s.pendingTrip || sealedPaper(s) || s.turnBite || s.milestones.defenseMonth!=null || s.milestones.graduated ||
    lastDecision(s)?.month===s.month || s.month-(s.lastCrisisMonth??-99)<3 || s.crisis && !s.crisis.resolved ||
    s.internship && s.month>=s.internship.start && s.month<=s.internship.end) return;
  // The old August renewal has its own discount and a scheduled kitchen
  // story. A pet adoption uses the page kind "roommate" and shares neither.
  const moves=s.lifeCooldowns;
  if(s.flags.roommate || s.flags.moved || moves?.further || moves?.closer ||
    s.scheduled.some(e=>e.id==='roommate')) return;
  if(!moves?.roommate) return offer(s);
  const lease=past(s,'lease');
  if(lease?.choice==='share' && lease.ref!==s.program.id) return;
  // An explicit housing action from the desktop also signed the lease.
  // Relocating clears that record, even on a return to the same campus.
  const signed=Math.floor((moves.roommate-share.cooldown)/WEEKS);
  const age=s.month-signed;
  if(signed<0 || age<2 || age>15 ||
    [s.milestones.prelimMonth,s.milestones.proposalMonth].some(n=>n!=null && Math.abs(n-s.month)<=1)) return;
  const previous=past(s,'flatmate');
  if(previous) {
    if(previous.result==='owed' && previous.ref===s.program.id && previous.month>=signed &&
      s.month>=previous.month+2) return decision('flatmate',choices.favor,null,'favor');
    return;
  }
  if(age<2+Math.floor(circumstance(s,0x98b64)*4)) return;
  const key=incidents[Math.floor(circumstance(s,0xf33aa)*incidents.length)];
  return decision('flatmate',choices[key],null,key);
}

const outcomes={
  knock:[{energy:-3,hope:3,stress:-3},
    'After midnight, the only thing you hear through the wall is a very intense whisper. You fall asleep.',
    '午夜一过，室友开始小声指挥全队。最后一声“撤”没喊完，你就睡着了。'],
  plugs:[{money:-8,health:-2,stress:2},
    'The earplugs muffle the voices. You can still tell when they lose.',
    '耳塞挡住了说话声。至于他们什么时候输的，墙在震。'],
  nights:[{energy:-3,stress:-4,hope:2},
    'Two nights a week. You get the bathroom back on Mondays, including the good towel hook.',
    '说好一周两晚。周一早晨，卫生间终于不用排队了。最顺手的毛巾钩也空出来了。'],
  split:[{money:18,stress:3},
    'An $18 transfer lands. The third toothbrush gets a cup of its own.',
    '到账 18 美元。第三支牙刷有了专用的杯子。'],
  compare:[{money:-12,energy:-3,stress:2},
    'You owe $12 of the increase. Your roommate spends the evening explaining why the server saves money.',
    '对完电表，你只用多付 12 美元。室友花了一整晚给你算，自建服务器能省多少钱。'],
  pay:[{money:-46,stress:4},
    'You send $46. Your roommate offers you half the storage.',
    '你付了 46 美元。室友很够意思，连服务器的硬盘都愿意分你一半。'],
  home:[{energy:-4,loneliness:-3},
    'You miss an hour of work. On the fridge, in large letters, “I owe you one.”',
    '来回耽误一小时。冰箱上多了张便条，斗大的字：“欠你一次！”'],
  office:[{stress:2},
    'The office charges your roommate $35. By dinner there’s a key hook next to the door.',
    '公寓前台收了室友 35 美元。晚饭前，门口装上了钥匙钩。'],
  laundry:[{energy:7,stress:-4,hope:3},
    'You get an evening back. All the socks are paired, even the ones that only share a color.',
    '你多了个空闲的晚上。室友把袜子全配成了对。颜色对了，长短随缘。'],
  dinner:[{money:14,health:2,hope:4,loneliness:-5},
    'Your roommate pays back $14 for groceries and cooks for two. You eat at the table for once.',
    '室友把 14 美元菜钱转还给你，做了两人份的饭。难得坐在餐桌边吃了一顿。'],
};

export function playFlatmate(s,p) {
  const scene=flatmateScene(s);
  if(!scene || p.kind!==scene.kind || p.key!==scene.key || !scene.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  p.ref=s.program.id;
  if(p.kind==='lease') {
    if(p.choice==='solo') {
      narrate(s,p,'The top shelf of the fridge is yours. So is the bottom one.',
        '冰箱上层归你。下层也归你。房租全归你。');
      return;
    }
    doLifeAction(s,'roommate');
    p.value=scene.info.rent-scene.info.shared;
    narrate(s,p,`From next month, you save $${p.value} on rent. You put your initials on two identical jars of chili crisp.`,
      `下个月起，房租少交 ${p.value} 美元。两瓶一模一样的老干妈，瓶盖上各写了个姓。`);
    return;
  }
  const [delta,en,zh]=outcomes[p.choice];
  if(p.choice==='compare') s.turnBite=.04;
  if(p.choice==='home') {
    s.turnBite=.06;
    p.result='owed';
  }
  effects(s,delta);
  narrate(s,p,en,zh);
}
