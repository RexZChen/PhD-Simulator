import { objectiveRun } from '../data/objectives.js';
import { sideHistory, chapters, sequence, thread, sideChoices } from '../data/side-stories.js';
import { isReading, lastDecision, quickRead } from '../data/journey.js';
import { sealedPaper } from '../data/story.js';
import { t } from '../i18n/index.js';
import { circumstance } from './callbacks.js';
import { effects } from './state.js';
import { decision, narrate } from './terms.js';

export function sideStoryScene(s) {
  if(!objectiveRun(s) || !isReading(s) || s.phase!=='playing' || s.stage!=='plan' || !s.program ||
     s.month<6 || s.thesis || s.milestones.defenseMonth!=null || s.milestones.graduated ||
     s.event || s.eventQueue?.length || s.crunch || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
     s.summons || s.trip || s.pendingTrip || sealedPaper(s) || s.turnBite || s.crisis && !s.crisis.resolved ||
     s.internship && s.month>=s.internship.start && s.month<=s.internship.end) return;
  const prior=sideHistory(s),first=prior[0];
  if(first?.choice==='pass' || (!first && s.month>=17)) return;
  const arc=first?thread(first):circumstance(s,0x5358)<.5?'bot':'tape';
  const total=first?.value || (quickRead(s)?3:4);
  const key=sequence(arc,total)[prior.length];
  if(!key) return;
  const chapter=chapters[arc].indexOf(key);
  const date=[6,14,26,42][chapter]+Math.floor(circumstance(s,0x73a0+chapter)*3);
  if(s.month<date || prior.length && s.month-prior.at(-1).month<5) return;
  // Wait for a quiet week. Never cut into a vote, an exam or a recovery.
  if(lastDecision(s)?.month===s.month || s.month-(s.lastCrisisMonth??-99)<2 ||
     [s.milestones.prelimMonth,s.milestones.proposalMonth].some(m=>m!=null && Math.abs(m-s.month)<=1)) return;
  const home=first?.ref || s.program.id;
  return decision('sideStory',sideChoices(key,prior),{arc,prior,total,home,away:home!==s.program.id},key);
}

const beats={
  boots:[{energy:-3,hope:4,skill:{teaching:2}},
    'Two silver shoes. Four tiny steps. On the fifth, Ari dives under the copier to catch it.',
    '银靴两只，碎步四下。第五下，阿黎钻到打印机底下接住了它。'],
  nod:[{stress:-5,skill:{communication:2}},
    'A paper spring under the chin. “Can we go home now?” It nods. A unanimous decision.',
    '下巴垫了个纸弹簧。“咱能下班了吗？”它点点头。全票通过。'],
  name:[{confidence:4,energy:-3},
    'The correction goes up. Ari sends it to the family chat. An aunt asks if the robot can peel garlic.',
    '更正发出来了。阿黎转到家族群。小姨问机器人能不能剥蒜。'],
  film:[{career:4,energy:-6,skill:{communication:3}},
    'An overhead shot of Ari’s hands. Twenty thousand plays. Most of the comments are pictures of other people’s desks.',
    '镜头对准阿黎的手。两万次播放，评论区全是别人家书桌的照片。'],
  pull:[{stress:-5,hope:4},
    'The article disappears. You both sign the bottom of one paper foot in very small letters.',
    '稿子撤了。你俩在一只纸脚底下，用特别小的字签上名字。'],
  mail:[{money:-12,hope:7,loneliness:-5},
    'The clerk asks what’s in the box. “A pedestrian.” On the customs label you settle for “paper.”',
    '柜员问箱子里装了什么。“一位行人。”最后在物品栏里填了“纸”。'],
  teach:[{energy:-6,skill:{teaching:6},career:3},
    'Ari teaches the first fold. You teach the second. Thirty children discover the third fold is optional.',
    '阿黎教第一折，你教第二折。三十个孩子发现，第三折可以自由发挥。'],
  keep:[{labBond:5,stress:-5},
    'You label the box “On loan from Ari.” Three labmates sign up to water it.',
    '盒子上贴了“阿黎寄存”。三位同门报名轮流保管，第一条规矩是“离咖啡远点”。'],
  parade:[{hope:8,career:6,skill:{teaching:4}},
    'Thirty paper walkers cross the table. One goes sideways. The child who made it takes a bow. “It’s a crab.”',
    '三十只纸人一起过桌。有一只横着走。折它的小朋友鞠了个躬。“我做的是螃蟹。”'],
  loan:[{energy:-3,hope:9,labBond:5},
    'Your camera pans to the original. Somebody in the lab has tucked a blanket around it, cut from an old conference tote.',
    '你把镜头转向原件。有人给它盖了床小被子。看布料，牺牲了一个会议帆布袋。'],
  fold:[{energy:-4,skill:{teaching:6},confidence:6},
    '“Mine looks nothing like yours,” a kid says. Ari does what you did years ago. Makes room at the table.',
    '小朋友嘟囔：“我折的都不像你的。”阿黎把手里的纸摊平。“我第一只连脚都没长出来。咱们从这儿折。”'],

  late:[{stress:-4,hope:3},
    'You say “I left work early.” Mo holds the mic up to the clock radio. “Twelve oh seven.” Both of you lose it.',
    '你说“今天下班早”。老莫把话筒凑到报时器旁。“零点零七分。”你俩都笑得没录下去。'],
  bell:[{loneliness:-5,hope:3},
    'Ding. Ding-ding. At the back of the bus someone taps the same rhythm on the window.',
    '叮。叮叮。后排有人在车窗上敲了三下，一模一样的节奏。'],
  driver:[{loneliness:-6,hope:4},
    '“Who gets you home, Mo?” The tape runs for six seconds. “I walk. I just drove the last bus.”',
    '“老莫，您下班谁接？”磁带空转六秒。“我走回去。末班车嘛，开完就没车坐了。”'],
  dawn:[{energy:-5,stress:-8},
    'At 5:10 the bakery shutter rattles up. Breakfast hits the microphone first. A paper bag, still warm.',
    '清晨五点十，面包房卷帘门拉开了。放录音时，最清楚的是老板那句“哎，先吃个热的”。'],
  stops:[{confidence:5,skill:{communication:3}},
    'You read the stops the way you’d say them at home. Mo plays it back twice to get the vowels right.',
    '你用家乡话报了一遍站名。老莫倒带两次，跟着学最后一个音。'],
  count:[{energy:-7,skill:{research:4},career:4},
    'It’s 0.4 riders per stop. There are 53 stops. The city agrees to a Friday trial. Mo circles every Friday in red.',
    '每站平均上车 0.4 人，53 站就是一趟约 21 人。市里同意暂时保留周五的末班车。'],
  voices:[{energy:-4,skill:{communication:5},confidence:4},
    'The route closes. The librarian at the hearing borrows the tape. “May we exhibit the recordings?”',
    '夜七路还是停了。图书馆员借走磁带，想做个能听乘客故事的展览。'],
  taxi:[{money:-18,loneliness:-8,hope:7},
    'The route closes. Your cab picks up Mo after the last run. Three riders headed the same way share his cab.',
    '夜七路停了。你叫的车送老莫回家，还捎上了三位顺路的老乘客。'],
  announce:[{confidence:8,skill:{communication:4},career:3},
    'Your voice comes on at the library. Then Mo’s, very faint. “That was the kid who made them count all 53.”',
    '车到图书馆，响起你的声音。后面还有一句很轻的老莫：“就是这孩子，让他们数完了五十三站。”'],
  booth:[{hope:9,stress:-8},
    '“Tell us where you got off.” The first reply comes from the night nurse. “Usually one stop late. I slept through mine.”',
    '“您以前在哪站下？”第一条留言来自夜班护士。“一般都在下一站。老睡过头。”'],
  dispatch:[{career:5,loneliness:-8,skill:{communication:4}},
    'You pair the baker with a night nurse. They’ve lived across the hall for eight years. Tonight they learn each other’s names.',
    '你把面包师和夜班护士排进同一辆车。两人住了八年门对门，今晚第一次知道彼此的名字。'],
  wait:[{energy:-3,loneliness:-10,hope:7},
    'You stay on the line. Footsteps. Keys. Mo whispers, “I’m home.” You get to say it this time. “Good night, driver.”',
    '你一直没挂。脚步声，钥匙响。老莫压低嗓子：“到家了。”这回轮到你说：“师傅，晚安。”'],
};

function reply(key,id,prior) {
  if(id==='pass') return key==='botFold'?[{energy:3},'“Maybe next time.” Ari waves with a paper hand.',
    '“我先走啦。”阿黎捏着一只纸手跟你挥了挥。']:[{energy:3},'Mo clicks Stop. You watch the lights go by.',
    '老莫按了停止键。你看着街灯一盏盏往后退。'];
  if(id==='march') return prior[0].choice==='boots'?[{hope:10,confidence:5},
    'The silver boots walk straight off the exhibit label. A small hand catches them on step five.',
    '小银靴径直走出了展签。第五步，一只小手接住了它。']:[{hope:10,confidence:5},
    '“Can I make one too?” The spring wobbles. A nod. By closing time it’s approved sixty-four requests.',
    '“我也能做一个吗？”纸弹簧一抖，点头。闭馆前，它批了六十四份申请。'];
  return beats[id];
}

export function playSideStory(s,p,scene) {
  const live=sideStoryScene(s);
  if(!live || p.kind!==live.kind || p.key!==live.key || p.key!==scene?.key || !live.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  // Pace can be changed on the tap itself. Remember what the reader saw.
  p.value=scene.info.total;
  p.ref=live.info.home;
  const [delta,en,zh]=reply(p.key,p.choice,live.info.prior);
  effects(s,delta);
  narrate(s,p,en,zh);
}
