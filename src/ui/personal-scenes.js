import { chapter,local,prof,tr } from './reader-text.js';
import { firstName } from '../engine/state.js';

const titles={
  date:['The spin cycle','还剩三分钟'],near:['Two bowls','两副碗筷'],far:['Still on the line','先别挂'],
  family:['One more page','再讲一页'],parent:['Please hold','正在转接'],
  confide:['A blank message','消息发给谁'],friend:['The next morning','第二天早上'],advisor:['Meeting notes','谈话记录'],
};
export const personalName=p=>local(titles[p.kind==='confide'?'confide':p.key]);

function home(title,key,b) {
  if(key==='date') return chapter('home',title,tr(
    'Three Saturdays in a row at the laundromat. Today they ask, “Should we go on a date somewhere without a dryer?”',
    '连续三个周六在自助洗衣店碰见同一个人。今天对方先开了口。“下次约会，找个没有烘干机的地方？”'),{
      yes:tr('Say yes and save Saturdays for dates','开始交往，把周六留给彼此'),
      friends:tr('Offer coffee as friends','说好只做朋友，约杯咖啡'),
      solo:tr('Say no and keep Saturdays for myself','婉拒。周六我想自己过'),
    },tr('Saturday','星期六'));
  const {hard,partner}=b;
  const scene={
    near:[
      hard?['“I still set two places. I can’t keep doing this.” Dinner is cold again.',
        '伴侣把凉透的饭又端回了厨房。“我每次都摆两副碗筷。总这样，我有点撑不住了。”']:
        ['“Come eat while it’s hot?” You’ve just opened final_v6_reallyfinal.tex.',
          '伴侣喊你趁热吃。你刚打开「终稿_第六版」。上次说只改五分钟，饭热了三回。'],
      ['Reheat dinner and eat together','放下电脑，陪伴侣吃饭']],
    far:[
      hard?['“I miss knowing what you do on an ordinary Tuesday. Are we going to live in the same city again?”',
        '异地的伴侣打来电话。“我连你周二一般忙什么都不知道了。咱俩还能搬到同一座城市吗？”']:
        ['Your partner calls from the kitchen in the other city. “Nothing happened. I just wanted you here for a bit.”',
          '异地的伴侣从厨房打来电话。“没什么事，就是想让你在这儿待会儿。”'],
      ['Stay on the call and talk','先不工作了，开免提陪对方聊聊']],
    family:[
      hard && partner?['“I miss being a couple. All we talk about is whose turn it is.” Your child appears with a book.',
        '伴侣说：“咱俩现在说话，只剩下问今晚轮到谁哄睡。”孩子抱着本书跑过来。']:
        ['Your child slips a picture book under the door. A tiny sock marks the page where you stopped.',
          '孩子从门缝底下塞来一本绘本。一只小袜子夹在上次讲到的那页。'],
      ['Read the bedtime story tonight','今晚我哄孩子，给孩子讲故事']],
    parent:[
      hard?['Three missed calls from home. Two offices keep sending your parent back to each other.',
        '三个未接来电，全是家里打的。两个办事窗口都说“这事儿归隔壁管”，家里人白跑了两趟。']:
        ['A call from home. “Could you stay on the line while I make this appointment?”',
          '家里来电话。“我打电话约时间，你能在旁边陪我听着吗？”'],
      ['Stay on the line and help','陪家里打完办事的电话']],
  }[key];
  return chapter('home',title,local(scene[0]),{
    time:local(scene[1]),
    work:tr('Finish the figure first','让家里再等等，先画完这张图'),
    apart:key==='family'?tr('Separate and work out a parenting plan','和伴侣分开，商量怎么一起带孩子'):
      tr('End the relationship','和伴侣说清楚，结束这段关系'),
  },tr('After hours','下班以后'));
}

const drafts={
  split:['“We broke up. I keep reaching for my phone to tell them.”','“我们分开了。我下意识拿起手机，还想跟对方说这件事。”'],
  struggle:['“I keep checking my phone under the table. I’m worried about things at home.”','“开会时我一直在桌子底下偷看手机。家里的事，我还是放心不下。”'],
  illness:['“The fever’s still here. The apartment gets very quiet after a call.”','“烧还没退。挂了电话，屋里特别安静。”'],
  car:['“The car wouldn’t start. I’m still thinking about that clicking sound.”','“车打不着火。现在脑子里还是那几声咔哒。”'],
  bus:['“The shuttle’s out. I never realized how much of my day depended on it.”','“校车停运了。原来我一天的安排全靠那趟车。”'],
  breakin:['“Someone broke in and took my laptop. My work is backed up. I keep checking the lock.”','“家里进了贼，电脑丢了。研究有备份。门锁我已经看了好几次了。”'],
  low:['“I’ve been feeling low for weeks. Even sending this took a while.”','“我有好几个星期都提不起劲。这条消息也写了好久。”'],
  leak:['“The ceiling started leaking at four. Every little noise sounds like another drop.”','“凌晨四点天花板漏水。现在听见什么动静都觉得又在滴。”'],
};

const atHome={
  near:['“I have dinner with the lab more often than I do with my partner.”','“我跟组里吃饭的次数，比跟对象一起吃还多。”'],
  far:['“We still can’t put a date on living in the same city.”','“我们算了半天，还是说不准什么时候才能结束异地。”'],
  family:['“I keep trying to fit bedtime in around my deadlines. One of us always ends up crying.”','“每天算几点哄孩子睡觉、还剩几小时赶稿，怎么算都不够。”'],
  parent:['“I can run an experiment from here. I wish it were that easy to help my folks.”','“隔这么远我都能跑实验。家里真需要人了，我反倒有点使不上劲。”'],
};

const checkIn={
  split:['“Want dinner or a walk tonight? If you catch yourself about to text them, send it to me.”',
    '“晚上给你送饭，还是一起出去走走？再想发消息给前任的话，发给我。”'],
  illness:['“How’s the fever? I could drop soup at your door. Rain check on a walk?”',
    '“还烧吗？我煮了汤，可以放你门口。散步等你好了再约？”'],
  low:['“I’m at the library till noon. I could bring soup after, or meet you for a walk. Happy to walk in silence.”',
    '“我在图书馆待到十二点，出来给你送点汤？要不陪你走走？咱俩一路不说话也行。”'],
  breakin:['“Did you get any sleep? I’ll text before I come over. Lunch at your place, or meet outside?”',
    '“昨晚睡着了吗？我去之前先发消息，不敲门。给你带午饭，还是约在外面？”'],
  leak:['“Still dry? I can bring soup in my biggest pot. Keep it just in case. Or we could walk to the library.”',
    '“天花板没再滴吧？我拿家里最大的锅给你装汤，锅留给你备用。还是出去走走？”'],
  car:['“How’d the ice cream do? I’m walking past the library. Can drop off lunch or meet you for a walk.”',
    '“车坏了，昨天买的冰淇淋没化光吧？我一会儿路过图书馆，帮你带份午饭？想出去走走也行。”'],
  bus:['“Found a shortcut behind the library. Saves two bus stops. Want to try it, or should I bring lunch to you?”',
    '“图书馆背后有条小路，能抄近两站。咱俩去试试？还是我把饭给你带过去？”'],
  struggle:['“I’ve got a break at noon. You can leave your ringer on. Want me to bring lunch, or do you need some air?”',
    '“中午我没课，你手机开着响铃就行。给你捎点吃的，还是咱俩出去透口气？”'],
};

export function personalView(s,scene) {
  const {kind,key,info:b}=scene;
  const title=personalName(scene);
  if(kind==='together') return home(title,key,b);
  if(kind==='confide') return chapter('chat',title,local(key==='struggle' && atHome[b.home] || drafts[key]),{
    friend:b.friend && tr('Tell my friend '+firstName(b.friend.name),'跟朋友 '+firstName(b.friend.name)+' 聊聊'),
    peer:b.peer && (b.peer.role?tr('Tell a labmate, ','发给同组的 '):tr('Tell a classmate, ','发给同届的 '))+firstName(b.peer.name),
    advisor:tr('Tell ','告诉 ')+prof(s.advisor),
    private:tr('Keep it to myself','存成草稿，先不发'),
  },tr('Unsent','未发送'));
  if(key==='friend') return chapter('chat',title,local(checkIn[b.source] || [
    '“Hey. I’m making soup. I could bring some by, or we could take a walk. We can talk about other things.”',
    '“早。我在煮汤，给你捎点？要不出去走两步也行。咱们可以聊点别的。”']),{
      food:tr('“Could you bring me some food?”','“好，帮我带点吃的吧。”'),
      walk:b.source==='illness'?tr('Save a walk for later','等好些了再一起散步'):tr('Meet for a walk by the library','约在图书馆门口，一起散散步'),
      later:tr('“Thanks. I need some quiet today.”','“谢谢，今天想自己静一静。”'),
    },firstName(b.who.name));
  return chapter('office',title,tr(
    'Your advisor shares a progress report. “I put ‘personal circumstances’ here to explain the pace. That’s what you told me about, right?”',
    '导师把进度报告共享给你看。“我写了‘因个人情况进展较慢’，帮你解释一下。上次你私下跟我说的事，可以写吧？”'),{
      correct:tr('Ask my PI to delete that line','请导师删掉这句话'),
      record:tr('Send dated drafts to show my progress','把不同日期的稿子发给导师，证明进度'),
      private:tr('Drop it and talk about my work','不谈私事，接着聊论文'),
    },prof(s.advisor));
}
