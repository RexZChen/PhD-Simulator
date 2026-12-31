import { past, connection } from '../data/degree.js';
import { lastPage } from '../data/journey.js';
import { decision, narrate } from './terms.js';
import { effects,currentHousehold,hasPartner } from './state.js';
import { random, roll, clamp } from './probability.js';
import { onSabbatical } from './advisor.js';

// Fixed circumstances for this life. Reading the question again does not
// throw the dice again, and the decision, if taken, still uses the main RNG.
export const circumstance=(s,salt)=>random({rng:(s.seed^salt)>>>0});
export const cold=s=>s.advisor.caring<45 || s.advisor.toxicity>60;
export const directive=s=>s.advisor.management+s.advisor.ambition+s.advisor.toxicity>=157;
export const callbackKinds=['illness','sickDay','nextPaper','againPlease','key'];

export function callback(s) {
  if (onSabbatical(s)) return;
  const page=lastPage(s);
  // These are short, consecutive messages within the same simulation week.
  if(page?.kind==='illness' && page.result==='ask') return decision('sickDay',['rest','send','join'],page);
  if(page?.kind==='nextPaper' && page.result==='repeat')
    return decision('againPlease',['plan','refuse','minutes'],page);
  if(page?.kind==='term' && page.result==='keys') return decision('key',['open','offline']);
  if(s.thesis || s.leaveWeeks>0) return;
  if(s.counts.accepted && !past(s,'nextPaper') && s.month<50) {
    const paper=s.projects.find(p=>p.status==='Accepted' && !p.prior && p.id!=='prior-0');
    if(paper) return decision('nextPaper',['replicate','own','rest'],paper);
  }
  if (!past(s,'illness') && !s.crunch && (s.player.stats.health<43 ||
    (s.month>=8+Math.floor(circumstance(s,371)*13) && s.month<28 && circumstance(s,512)<.59)))
    return decision('illness',['tell','quiet','work']);
}

export function answerAdvisor(s,p) {
  p.ref=s.advisor.id;
  const fear=s.player.profile.fear;
  const cares=!cold(s);
  const strict=directive(s);
  switch(p.kind) {
    case 'illness': {
      if(p.choice==='work') {
        effects(s,{health:-15,energy:-12,stress:9,progress:6,satisfaction:6});
        narrate(s,p,'The slides go out at 2:10. One thumbs-up. Your fever is still there.',
          '凌晨两点十分，幻灯片发出去了。收到一个大拇指。烧还没退。');
      } else {
        const told=p.choice==='tell';
        const help=hasPartner(s) && currentHousehold(s)!=='partnerFar';
        effects(s,{health:help?5:1,energy:5,stress:told && cares?-5:5,trust:told?2:-4});
        const held=told && cares && !strict && roll(s,s.advisor.caring/105);
        if(held) {
          effects(s,{health:12,stress:-9,hope:6});
          s.turnBite=Math.max(.16,s.turnBite||0);
          narrate(s,p,'“Stay home. I took you off the agenda.” You check. Your name is actually gone.',
            '“在家休息吧，这周组会不用汇报了。”你点开议程，名字真的不在了。');
        } else {
          p.result='ask';
          narrate(s,p,...(told?(cares?
            ['Monday, 9:14. “Take the week. Don’t even open the laptop.”','周一 9:14。“这周好好休息，电脑都别开。”']:
            ['9:14 · “Of course. Rest up.” 9:14 · Group meeting updated. You’re first.',
              '9:14　“当然可以，好好休息。” 9:14　组会议程有更新。你排在第一位。']):
            ['Monday. You turn off the phone. For one afternoon it works.','周一。你把手机关了。管用了一个下午。']));
        }
      }
      break;
    }
    case 'sickDay': {
      if(p.choice==='rest') {
        effects(s,{health:13,stress:cares?-5:6,hope:fear==='letdown'?-6:1,trust:cares?-1:-7,satisfaction:cares?0:-7});
        s.turnBite=Math.max(.2,s.turnBite||0);
        narrate(s,p,...(cares?['“Right, sorry. I’ll cover.” You go back to sleep.','“对，抱歉。我来讲。”你接着睡了。']:
          ['“OK.” At 10:03 your name is still on the agenda. You go back to bed anyway.','“行。”十点零三分，你还在议程上。你还是躺了回去。']));
      } else if (p.choice==='send') {
        effects(s,{health:1,energy:-4,trust:3,stress:3});
        narrate(s,p,'You forward last week’s slide. “Great progress.”','你转发了上周的那页。“进展不错。”');
      } else {
        effects(s,{health:-12,energy:-11,stress:9,satisfaction:9,trust:5,readiness:4});
        narrate(s,p,'You present with the camera off. “Good to have you back.” You never went anywhere.',
          '关了摄像头把组会讲完。“欢迎回来。”你连床都没下。');
      }
      break;
    }
    case 'nextPaper': {
      if(p.choice==='replicate') {
        effects(s,{trust:6,satisfaction:7,energy:-9,stress:7,health:-4,progress:10});
        narrate(s,p,'You agree to run the new baseline. Your celebration dinner is now a delivery order.',
          '你接下了新的对照实验。庆功宴改成了外卖。');
        break;
      }
      const odds=clamp(.17+(strict?.34:0)+s.advisor.toxicity/300+(60-connection(s))/220,.1,.91);
      if(roll(s,odds)) {
        effects(s,{stress:5,satisfaction:-4});
        if(strict && roll(s,.45)) {
          p.result='overruled';
          effects(s,{health:-6,energy:-10,stress:7,hope:-5,progress:7});
          narrate(s,p,'“Great, so we agree.” The minutes say you volunteered to run the baseline by Friday.',
            '“好，那就这么定了。”会议纪要上写着，你主动提出周五前跑完对照实验。');
        } else {
          p.result='repeat';
          narrate(s,p,'The typing dots appear, disappear, then come back.',
            '“正在输入”亮了又灭。你拿起手机，发现自己也在输入框里打了个“好”。');
        }
      } else if (p.choice==='own') {
        effects(s,{novelty:9,hope:8,trust:4,skill:{research:3}});
        s.player.personality.independent++;
        narrate(s,p,'They underline your question. “Two weeks. Show me something.”','导师在你的问题下画了条线。“给你两周，拿点东西来。”');
      } else {
        effects(s,{health:8,hope:7,stress:-9,satisfaction:strict?-5:0});
        narrate(s,p,'“Fine. Monday.” For once, they mean it.','“行，周一再说。”这次导师说到做到了。');
      }
      break;
    }
    case 'againPlease':
      if (p.choice==='plan') {
        effects(s,{trust:7,progress:8,health:-5,stress:9,energy:-7});
        narrate(s,p,'“That was my suggestion too.” It was, in fact, their suggestion.','“跟我想的一样。”本来就是导师的想法。');
      } else if(p.choice==='refuse') {
        effects(s,{trust:strict?-12:-5,conflict:8,satisfaction:-9,hope:6,health:5});
        s.player.personality.boundarySetter++;
        narrate(s,p,'“Your call.” The next lab meeting has a new slide called Commitment.','“你自己决定。”下次组会多了一页，标题叫《如何判断一个学生够不够投入》。');
      } else {
        effects(s,{trust:1,progress:4,energy:-4,stress:2,skill:{communication:3}});
        narrate(s,p,'You send the minutes first. Remarkably, Friday stays next Friday.','你先发了会议纪要。直到周五，导师都没把“下周五”改成“本周五”。');
      }
      break;
    case 'key':
      if (p.choice==='open') {
        effects(s,{trust:12,satisfaction:7,energy:-5,health:-3});
        narrate(s,p,'You open the door at 11:47 pm. On Monday your advisor calls you reliable.',
          '夜里 11:47，你给导师开了门。周一，导师向全组推荐了你的电话号码。');
      } else {
        effects(s,{energy:3,stress:4});
        narrate(s,p,'You leave by the stairs. The server keeps running. Nobody sees who started it.',
          '你没回消息，从楼梯间溜了。服务器还在跑，应该没人知道你已经下班。');
      }
  }
}
