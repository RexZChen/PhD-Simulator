import { hasPlayed, isReading, lastDecision, quickRead } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { activePeers, effects, firstName } from './state.js';
import { onSabbatical } from './advisor.js';
import { circumstance } from './callbacks.js';
import { decision, narrate } from './terms.js';
import { t } from '../i18n/index.js';

const answers={
  digits:{
    desk:[.07,{energy:-2,stress:-3},
      'She writes the country code on the back of the form. On the front she draws an arrow. After a moment she adds a second arrow.',
      '她把区号补在表格背面，又在正面画了个箭头。想了想，又画了一个。'],
    hold:[.02,{energy:-4,stress:2},
      'The school song has played seven times when someone picks up and fixes the number. Just before she hangs up you hear her humming it too.',
      '校歌放到第七遍，总算有人接了，帮你补齐了号码。快挂电话时，你听见她也在哼。'],
  },
  badge:{
    queue:[.09,{energy:-3,stress:-2},
      'The clerk puts two identical photos side by side. “Which one do you want to keep?” You pick the one that can open doors.',
      '柜台把两张一模一样的照片并排放好。“想留哪个？”你挑了能开门的那个。'],
    rush:[.01,{energy:-1,money:-18},
      'The new card looks exactly like the old one. The guy at the desk draws a smiley face on the back. “Carry the happy one.”',
      '新卡跟旧卡一模一样。柜台大叔在背面画了个笑脸，递给你。“以后带笑的这张。”'],
  },
  supplier:{
    claim:[.10,{money:50,energy:-4},
      '“Oh, you’re a student?” She takes all sixteen pages back and slides a single sheet across the counter. The $50 lands on Friday.',
      '“你也是我们学校的学生啊？”她把那十六页收回去，递过来一张纸。周五，五十美元到账。'],
    pass:[0,{hope:2,stress:-2},
      'You sleep in. At noon a message comes through from one of the new students. “I asked like you said. They gave me my deposit back!”',
      '你睡了个懒觉。中午收到一个新生的消息。“我照你说的去问了，押金真给退了！”'],
  },
};
const forms=Object.keys(answers);
const interruptions=['visa','boarding','returning','holiday','trip','crisis','sickDay','illness',
  'exam','petition','gap','setback','confide','reachOut','departure','successor','mediation'];

// The form only offers a local number after the two of you have actually met.
function contact(s) {
  const local=activePeers(s);
  const friday=local.find(w=>w.id===s.story?.tablePeer && s.story.choices?.[0]===0);
  return friday || local.find(w=>w.bond>=55 || s.chatMessages?.some(m=>m.senderId===w.id && m.buddy?.answer==='yes'));
}

export function paperworkScene(s) {
  if(!isReading(s) || s.phase!=='playing' || s.stage!=='plan' || !s.player.profile.international ||
    !s.program || (s.program.country && s.program.country!=='US') || s.program.id==='northquay' || s.program.visiting ||
    s.month<16 || s.month>43 || hasPlayed(s,'paperwork')) return;
  // A single draw for the whole run. A trip can postpone the errand, but it
  // can't make a second form appear or reroll a pending paper decision.
  const chance=quickRead(s) ? .13 : .35;
  if(circumstance(s,0xbec047)>=chance ||
     s.month<16+Math.floor(circumstance(s,0xd631ea)*20)) return;
  const {flags,milestones:m}=s;
  if(s.leaveWeeks || flags.remoteTerm || flags.remoteAdvisor || onSabbatical(s) || s.advisorDeparture ||
    s.pendingRelocation || s.trip || s.pendingTrip || s.journey.returning || flags.detained || flags.visaTrouble ||
    s.visaCase?.outcome==='delayed' || s.event || s.eventQueue?.length || s.summons || s.crunch ||
    s.thesis || m.defenseMonth!=null || m.graduated || sealedPaper(s) || s.probation ||
    (s.internship && s.month>=s.internship.start && s.month<=s.internship.end) ||
    (s.crisis && !s.crisis.resolved) || s.month-(s.lastCrisisMonth??-99)<3 || s.player.stats.health<36 ||
    s.turnBite || lastDecision(s)?.month===s.month ||
    [m.prelimMonth,m.proposalMonth].some(n=>n!=null && Math.abs(n-s.month)<=1) ||
    s.journey.pages.some(p=>p.month>=s.month-1 && interruptions.includes(p.kind))) return;

  const key=forms[Math.floor(circumstance(s,0x4fcc62)*forms.length)];
  const ids=Object.keys(answers[key]);
  const peer=key==='digits' && contact(s);
  if(peer) ids.push('friend');
  return decision('paperwork',ids,{friend:peer?firstName(peer.name):null},key);
}

export function playPaperwork(s,p) {
  if(p.kind!=='paperwork' || p.note!=null || hasPlayed(s,'paperwork')) throw new Error(t('That action is unavailable.'));
  const peer=p.key==='digits' && p.choice==='friend' && contact(s);
  if(peer) {
    p.ref=peer.id;
    effects(s,{bond:5,loneliness:-5,hope:3,money:-5},peer);
    const name=firstName(peer.name);
    narrate(s,p,`${name} nods and slides a phone across the table. “Can I put you down too?”`,
      `${name} 点了点头。你刚填好，对面就把手机推了过来。“那我也能填你吗？”`);
    return s;
  }
  const answer=answers[p.key]?.[p.choice];
  if(!Array.isArray(answer)) throw new Error(t('That action is unavailable.'));
  const [time,delta,en,zh]=answer;
  if(time) s.turnBite=Math.min(.3,(s.turnBite||0)+time);
  effects(s,delta);
  narrate(s,p,en,zh);
  return s;
}
