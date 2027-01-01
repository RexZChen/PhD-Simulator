import { hasPlayed, isReading, lastDecision } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { blockBudget } from '../data/transport.js';
import { circumstance } from './callbacks.js';
import { effects } from './state.js';
import { decision, narrate } from './terms.js';
import { t } from '../i18n/index.js';

const prices={nearby:38,replace:145,cab:18};
const responses={
  car:{
    wait:[.09,{energy:-3,stress:2},
      'The truck arrives at four. On the way home, every speed bump makes the mint chocolate chip slosh.',
      '救援车四点才来。回家路上每过一个减速带，都能听见冰淇淋在桶里晃。'],
    nearby:[.02,{energy:-1},
      'A guy in coveralls walks over from the shop across the street. The invoice lists three miles of travel.',
      '修车师傅从马路对面走过来。账单上写着出车三英里。'],
  },
  breakin:{
    loan:[.1,{energy:-3,stress:4},
      'Your files open on the loaner. Then you remember the photo booth strip in the side pocket of the backpack.',
      '借来的电脑上，文件一个不少。你忽然想起背包侧袋里那条大头贴。'],
    replace:[.04,{energy:-2,stress:3},
      'The old inventory sticker won’t come off. You leave it there. It takes a few tries to type the new password.',
      '旧的校产标签撕不掉，就留着吧。新密码输了三遍才输对。'],
  },
  low:{
    clear:[.1,{hope:-2,energy:-1},
      'Around three, a patch of sun reaches the kitchen wall. It’s been a while since you were home to see it.',
      '快三点了，厨房墙上慢慢亮起一小块。上次这个点在家看见太阳，还是刚搬来那会儿。'],
    one:[.04,{hope:-2,energy:-4},
      'You fix the label on one axis. Save. Close. The laundry stays where it is.',
      '给横坐标补上单位，保存，关掉。椅子上那堆衣服明天再说。'],
  },
  bus:{
    transfer:[.08,{energy:-3,stress:2},
      'Forty minutes later you pass your apartment again, this time on the other side of the street.',
      '四十分钟后，你又路过了自己家。这次在马路对面。'],
    cab:[.01,{energy:-1},
      'The driver knows the side door with the broken handle. “Grad students always want this entrance.”',
      '司机熟门熟路停在那扇把手坏了的侧门。“你们读博的都从这儿进。”'],
  },
  leak:{
    stay:[.09,{energy:-3,stress:1},
      'The plumber comes at 4:58. The work order says “Time spent waiting for tenant: 2 minutes.”',
      '下午四点五十八，师傅到了。工单上写着“等待租户开门，耗时两分钟”。'],
    campus:[.03,{energy:-4,stress:4},
      'Maintenance sends a photo. The ceiling’s dry. Your desk is facing the other way.',
      '维修师傅发来完工照。天花板不滴了。你家的书桌转了个向。'],
  },
};
const incidents=Object.keys(responses);
const major=['exam','petition','gap','crisis','illness','sickDay','departure','successor','mediation','confide','reachOut'];

function boughtCar(s) {
  const event='firstyear_life_bus_schedule';
  return s.journey.pages.some(p=>p.kind==='event' && p.key===event && p.choice==='car') ||
    s.history.some(e=>e.i18n?.ev===event && e.i18n.ch==='car');
}

// Draw a particular interruption and its earliest month once per life. If
// that month is already spoken for, it waits for an ordinary week.
export function setbackScene(s) {
  if(!isReading(s) || s.phase!=='playing' || s.stage!=='plan' || s.month<12 || s.month>=48 ||
    hasPlayed(s,'setback') || circumstance(s,0x3569ed)>=.29 ||
    s.month<12+Math.floor(circumstance(s,0x72a1e5)*29)) return;
  const m=s.milestones;
  if(s.event || s.eventQueue?.length || s.crunch || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
    s.trip || s.pendingTrip || s.summons || s.thesis || m.defenseMonth!=null || m.graduated || sealedPaper(s) ||
    (s.internship && s.month>=s.internship.start && s.month<=s.internship.end) ||
    (s.crisis && !s.crisis.resolved) || s.month-(s.lastCrisisMonth??-99)<3 || s.player.stats.health<36 ||
    s.turnBite || lastDecision(s)?.month===s.month ||
    s.journey.pages.some(p=>p.month>=s.month-1 && major.includes(p.kind)) ||
    (m.prelim==='conditional' && !s.counts.accepted && s.month>=34) ||
    [m.prelimMonth,m.proposalMonth].some(n=>n!=null && Math.abs(n-s.month)<=1)) return;
  let key=incidents[Math.floor(circumstance(s,0xa1ad84)*incidents.length)];
  const road=key==='car' || key==='bus';
  const transport=road && blockBudget(s).mode;
  if(transport==='rent') return;
  const own=road && (transport==='buy' || boughtCar(s));
  if(own) key='car';
  const ids=Object.keys(responses[key]);
  return decision('setback',ids,{own,price:prices[ids[1]] || 0},key);
}

export function playSetback(s,p) {
  const answer=responses[p.key]?.[p.choice];
  if(!Array.isArray(answer)) throw new Error(t('That action is unavailable.'));
  const [time,delta,en,zh]=answer;
  // The next ordinary turn already accounts for time lost to interruptions.
  s.turnBite=Math.min(.3,(s.turnBite||0)+time);
  effects(s,prices[p.choice]?{...delta,money:-prices[p.choice]}:delta);
  narrate(s,p,en,zh);
}
