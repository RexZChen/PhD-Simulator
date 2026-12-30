import { holidayPlan, attendOnline, localBreak } from './roots.js';
import { past } from '../data/degree.js';
import { circumstance, directive } from './callbacks.js';
import { decision, narrate } from './terms.js';
import { effects, finish, say, currentHousehold } from './state.js';
import { pushEvent,openNext } from './events.js';

// Fictional circumstances in one run, not real travel or legal probabilities.
// In particular, what the player says to an advisor cannot cause a border stop.
export function travelScene(s) {
  const intl=s.player.profile.international;
  const r=s.journey.returning;
  if(r) {
    const draw=circumstance(s,0x6802+r.month+(r.from==='home'?238:0));
    if(r.weeks) return decision('returning',['remote','leave'],r,'stamp');
    if(intl && !s.program.country && draw<.025) return decision('returning',['remote','exit'],r,'turned');
    if(intl && !s.program.country && draw<.15 && !s.seen.port_of_entry && r.from==='conference')
      return {action:{type:'CROSSING',id:'port_of_entry'}};
    return {action:{type:'CROSSING',id:'arrive'}};
  }
  if(s.leaveWeeks>0 || s.thesis) return;
  if(intl && !s.program.country && s.month>=16 && s.month<53 && !s.seen.ice_stop && !s.seen.federal_visit) {
    const rare=circumstance(s,0xb511);
    if(rare<.07 && s.month>=16+Math.floor(circumstance(s,0x1997)*32))
      return {action:{type:'CROSSING',id:rare<.035?'federal_visit':'ice_stop'}};
  }
  if(s.month>=27 && s.month<35 && !past(s,'holiday') && !s.crunch) {
    const plan=holidayPlan(s);
    if(!plan && !(intl || ['kids','parent','partnerFar'].includes(currentHousehold(s)))) return;
    if(plan && (s.pendingRelocation || s.flags.remoteTerm || s.trip || s.pendingTrip || s.event)) return;
    const ids=plan?.remote?['visit','short','video','stay']:['visit','short','stay'];
    return decision('holiday',ids,{intl,strict:directive(s),plan});
  }
}

export function crossing(s,id) {
  if(id==='campus') {
    delete s.flags.remoteTerm;
    const receipt={};
    narrate(s,receipt,'Weeks later, you make it back. Your key still works. A labmate has watered your plant and used your chair.',
      '几周后，这次顺利回到学校。钥匙还开得了门。同门替你浇过花，也替你坐过椅子。');
    s.journey.pages.at(-1).aside=receipt.note;
    return;
  }
  if(s.journey.returning) delete s.journey.returning;
  if(id==='arrive') return;
  pushEvent(s,id);
  s.eventReturn='plan';
  openNext(s);
}

export function travelChoice(s,p) {
  const intl=s.player.profile.international;
  if(p.kind==='holiday') {
    const strict=directive(s);
    const plan=holidayPlan(s);
    if(p.choice==='video') return attendOnline(s,p,plan);
    if(p.choice==='stay' && plan) {
      effects(s,{readiness:9,satisfaction:7,loneliness:plan.remote?3:7,energy:-5});
      narrate(s,p,plan.remote?'You rehearse for lab instead. Someone sends a voice note so you can catch up on the way home.':
        'You finish your slides. The group photo comes in. There is a thumb over your usual spot.',
        plan.remote?'你留下来试讲。回家路上，有人给你发了段语音，连席间吵的那一架都学了一遍。':
        '幻灯片改完了，合照也发过来了。你常坐的地方被拍照人的大拇指挡住了。');
      return;
    }
    if(plan?.local) return localBreak(s,p,plan);
    if(p.choice==='stay') {
      effects(s,{progress:9,satisfaction:7,loneliness:12,stress:5,hope:-6});
      narrate(s,p,'The group submits at midnight. You watch the family meal in portrait mode.',
        '组里午夜投了稿。你竖着手机，隔着屏幕看家人吃完那顿饭。');
      return;
    }
    const short=p.choice==='short';
    const cost=plan?.cost??(intl?1080:220);
    if(plan) p.paid=cost;
    effects(s,{money:-cost,energy:short?-10:11,hope:short?3:12,loneliness:-20,
      stress:short?7:-9,pressure:strict?10:4,trust:short?2:strict?-10:-1,satisfaction:short?1:strict?-13:-2});
    s.turnBite=Math.max(s.turnBite||0,short?.12:.29);
    if(intl) s.journey.returning={month:s.month,from:'home',weeks:0};
    if(short) narrate(s,p,'You make the meeting at 3 a.m. Someone at home leaves a plate of sliced fruit outside the door.',
      '凌晨三点你准时进了组会。门口多了一盘家里人切好的水果。');
    else narrate(s,p,'For ten days you are someone’s family. Your cohort sends a screenshot of the submission receipt.',
      '有十天，你只是家里的一员。同届发来了投稿成功的截图。');
    return;
  }
  const r=s.journey.returning;
  delete s.journey.returning;
  if(p.choice==='exit') {
    const title=['The other arrivals hall','另一座到达大厅'];
    const body=['Your return flight lands at home. A friend packs your desk and sends you the mug, wrapped in yesterday’s student newspaper. The department eventually finds a code for your absence.',
      '返程航班落在家乡。朋友帮你收了工位，用昨天的校报包好杯子寄来。系里终于给你的缺席找到了一个代码。'];
    finish(s,'turned_back',say(s,'',{pair:title}),say(s,'',{pair:body}));
    s.ending.pairs={title,body};
    narrate(s,p,'You ask the department to close your file.','你请学院办了离校手续。');
    return;
  }
  if(p.choice==='leave') {
    effects(s,{leaveWeeks:r.weeks,stress:-9,hope:4});
    narrate(s,p,'Your absence goes on the record. The committee date stays on the calendar.',
      '你正式请了假。委员会的日期还留在日历上。');
  } else {
    if(p.key==='turned') {
      effects(s,{hope:-13,stress:15,money:-720,leaveWeeks:6,progress:-12});
      s.flags.remoteTerm=true;
    } else effects(s,{energy:-9,health:-5,stress:6});
    narrate(s,p,...(p.key==='turned'?
      ['The program arranges remote supervision. Your office is now the far end of the kitchen table.',
        '学院安排了远程指导。你的新工位在餐桌尽头。']:
      ['You join meetings from the wrong time zone until the passport comes back.',
        '你隔着时差参加组会，直到护照寄回来。']));
  }
}
