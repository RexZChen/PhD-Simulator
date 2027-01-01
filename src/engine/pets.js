import { companion, companions, vetFees, replacement } from '../data/pets.js';
import { past } from '../data/degree.js';
import { isReading,lastDecision } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { decision, narrate } from './terms.js';
import { effects, firstName } from './state.js';
import { buddy } from './buddy.js';
import { circumstance } from './callbacks.js';
import { t } from '../i18n/index.js';

// One adoption page in some lives. Most owners get one collision with work
// and some dogs need an extra visit. No maintenance screens or daily clicks.
export function petScene(s) {
  if(!isReading(s) || s.phase!=='playing' || s.stage!=='plan' || s.event || s.eventQueue?.length ||
    s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm || s.thesis || s.crunch ||
    s.summons || s.trip || s.pendingTrip || s.turnBite || sealedPaper(s) ||
    s.milestones.defenseMonth!=null || s.milestones.graduated || s.crisis && !s.crisis.resolved ||
    s.internship && s.month>=s.internship.start && s.month<=s.internship.end) return;
  const last=lastDecision(s);
  if(last?.month===s.month && ['setback','confide','reachOut','sickDay','illness','departure','successor',
    'holiday','returning','exam','petition','gap','crisis'].includes(last.kind)) return;
  const page=past(s,'roommate');
  if(!companion(s)) {
    if(!page && !s.seen.pet && !s.scheduled?.some(e=>e.id==='pet') &&
        s.month>=6 && s.month<17 && s.player.stats.money>=650 &&
        circumstance(s,0x3371ac)<.28) return decision('roommate',['post','cat','dog']);
    return;
  }
  // A desktop adoption may have happened yesterday, years into the degree.
  const adopted=page?.month ?? s.history.findLast(h=>h.i18n?.ev==='pet' && h.i18n.ch==='adopt')?.month;
  const elapsed=s.month-(adopted??0);
  if(s.month>=54 || elapsed<7) return;
  const previous=past(s,'petCare');
  const who=buddy(s);
  const close=who && (who.bond>=52 || (who.id===s.story.tablePeer && s.story.choices[0]===0));
  const help=close?{id:who.id,name:firstName(who.name)}:null;
  if(s.flags.dog) {
    if(!previous) return decision('petCare',help?['walk','pay','friend']:['walk','pay'],help,'walk');
    if(previous.key==='walk' && elapsed>=21 && s.month>=previous.month+8 && circumstance(s,0x73cc)<.43)
      return decision('petCare',help?['now','split','late']:['now','late'],help,'vet');
  } else if(!previous && s.flags.cat) {
    const key=circumstance(s,0x734dd)<.23?'monitor':'cable';
    return decision('petCare',help?['buy','wait','friend']:['buy','wait'],help,key);
  }
}

function timeAway(s,fraction) {
  s.turnBite=Math.min(.3,(s.turnBite||0)+fraction);
}

export function careForPet(s,p) {
  const id=p.choice;
  const scene=petScene(s);
  if(!scene || scene.kind!==p.kind || scene.key!==p.key || !scene.options.some(o=>o.id===id))
    throw new Error(t('That action is unavailable.'));
  if(p.kind==='roommate') {
    if(id==='post') {
      narrate(s,p,'Both find homes by dinner. Chair keeps the office as a second address.',
        '晚饭前就有人领走了猫和狗。主任照旧来办公室上班。');
      return;
    }
    const a=companions[id];
    s.flags[id]=true;
    s.flags.rentDeltaPet=true;
    effects(s,{money:-a.adoption,hope:8,stress:-7,loneliness:-5});
    narrate(s,p,...(id==='cat'?
      ['Chair spends the first night in the cardboard box the bed came in.',
        '给主任买的猫窝空了一晚。装猫窝的纸箱倒是睡满了。']:
      ['You add the six o’clock walk to your calendar. Major learns to recognize the chime before you do.',
        '你把遛狗时间定在每天六点。闹铃第二次响，大修已经叼着牵引绳在门口等了。']));
    return;
  }
  const peer=scene.info;
  if(id==='friend' || id==='split') {
    p.ref=peer.id;
    effects(s,{bond:4,loneliness:-4,hope:3},peer);
  }
  if(p.key==='walk') {
    if(id==='walk') {
      timeAway(s,.11);
      effects(s,{health:3,stress:-5,energy:-2});
      narrate(s,p,'In the park you spot the typo in your proof. Major spots the same stick as yesterday.',
        '走到公园，你想起证明里漏了个负号。大修也找到了昨天那根树枝。');
    } else if(id==='pay') {
      effects(s,{money:-25,stress:2});
      narrate(s,p,'The walker sends a picture. Major is sitting on a bench, watching your bus go by.',
        '遛狗的人发来一张照片。大修坐在长椅上，看你平时坐的那趟公交车开过去。');
    } else {
      effects(s,{stress:-3});
      narrate(s,p,`${firstName(peer.name)} sends you the route. Two laps past the deli, one stop for cheese.`,
        `${firstName(peer.name)} 发来了遛狗路线。大修坚持要路过熟食店两次，第二次蹭到了一片奶酪。`);
    }
    return;
  }
  if(p.key==='vet') {
    effects(s,{money:-vetFees[id],energy:id==='late'?-7:-3,stress:id==='late'?4:-2});
    if(id!=='late') timeAway(s,id==='now'?.24:.1);
    narrate(s,p,...(id==='split'?
      [`${firstName(peer.name)} stays and takes notes for you. Major eats the corner of the $204 receipt on the way home.`,
        `${firstName(peer.name)} 留下帮你记了笔记。回家的路上，大修把 204 美元的收据啃了个角。`]:
      [`The vet calls at breakfast. “How’s Major?” From under the table comes the sound of a very thorough breakfast. $${vetFees[id]} well spent.`,
        `第二天兽医来电话。“大修胃口怎么样？”你打开免提。桌底下，大修把饭盆舔得咣当响。${vetFees[id]} 美元，值了。`]));
    return;
  }
  const price=replacement[p.key];
  if(id==='buy') {
    effects(s,{money:-price,stress:2});
    narrate(s,p,'The receipt says “accidental damage not covered.” Chair sits on it.',
      '小票上写着“人为损坏不保修”。主任一屁股坐在了“人为”上。');
  } else if(id==='wait') {
    timeAway(s,.14);
    effects(s,{stress:-3,energy:3});
    narrate(s,p,'The lab has a spare. Until tomorrow, the only thing open on the desk is a paperback.',
      '组里有备用的，明天去拿。今晚桌上摊开的是本翻到一半的小说。');
  } else {
    narrate(s,p,`${firstName(peer.name)} brings a spare. You end up setting out two plates for dinner. Chair makes it three.`,
      `${firstName(peer.name)} 送来一个备用的。你俩干脆一起吃了晚饭。主任也算一位。`);
  }
}
