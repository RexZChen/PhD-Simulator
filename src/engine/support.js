// The first pay stub and the spare key belong to the same story. A favor
// can come back through the door years later, but only from the same person.
import { agency } from '../data/intervention.js';
import { friendPage, homePage, sharedHistory, projectFriend, terms } from '../data/household.js';
import { lastDecision, quickRead } from '../data/journey.js';
import { past } from '../data/degree.js';
import { decision, narrate } from './terms.js';
import { familyMeans } from './elsewhere.js';
import { activePeers, effects, firstName } from './state.js';

const named=(s,id)=>activePeers(s).find(w=>w.id===id);
const guest=s=>named(s,s.story.tablePeer) || activePeers(s)[0];

// Keep this separate from card debt. Eating into the buffer has different
// consequences depending on who was able to advance the money.
function paycheck(s,who) {
  const family=familyMeans(s);
  const ids=['hold'];
  if(family==='business') ids.push('company');
  else if(family==='ordinary') ids.push('advance');
  else {
    if(!s.flags.remitting) ids.push('send');
    ids.push('shift');
  }
  if(who && s.player.stats.money-(s.debt||0)>=terms.pool.price) ids.push('pool');
  return decision('payday',ids,{family,who},'paycheck');
}

function bill(s,opening) {
  if(opening.choice==='advance' && !homePage(s,'repayment')) {
    const ids=s.player.stats.money-(s.debt||0)>=terms.advance.amount?['repay','installments']:['installments'];
    ids.push('honest');
    return decision('payday',ids,{},'repayment');
  }
  if(opening.choice==='company' && !homePage(s,'invoice'))
    return decision('payday',['fix','boundary'],{},'invoice');
  if(opening.choice==='send' && !homePage(s,'wire'))
    return decision('payday',['keep','ticket'],{},'wire');
}

export function supportScene(s) {
  if(!agency(s) || s.journey.interactiveFrom==null || s.phase!=='playing' ||
    s.stage!=='plan' || !s.program || !s.story || s.event || s.leaveWeeks || s.pendingRelocation ||
    s.flags.remoteTerm || s.thesis || s.milestones.graduated || s.trip || s.pendingTrip || s.summons ||
    s.crisis && !s.crisis.resolved) return;
  const opening=homePage(s,'paycheck');
  const recent=lastDecision(s);
  if(!opening && s.month>=1 && s.month<10 && past(s,'course')) return paycheck(s,guest(s));
  if(s.month<2 || s.crunch || ['circle','payday'].includes(recent?.kind) && recent.month===s.month) return;
  if(opening && s.month>=opening.month+(opening.choice==='send'?6:9)) {
    const due=bill(s,opening);
    if(due) return due;
  }
  // An old save that starts halfway through the degree can see the same
  // emergency fund. No retroactive loans or invented friendships.
  if(s.month>=6 && s.month<58 && !homePage(s,'overdraft') &&
     s.player.stats.money<500 && (s.debt||0)>=250 && !s.flags.emergencyGrant) {
    const who=projectFriend(s);
    const ids=['carry','grant',who?'demo':'grade'];
    return decision('payday',ids,{who},'overdraft');
  }
  const spare=friendPage(s,'spare');
  if(!spare && s.month>=5 && s.month<15) {
    const who=guest(s);
    if(who) return decision('circle',['boxes','key','busy'],{who,shared:sharedHistory(s,who.id)},'spare');
  }
  if(!spare) return;
  const who=named(s,spare.ref);
  const same=s.peers.find(p=>p.id===spare.ref);
  const warm=spare.choice!=='busy';
  if(!who && same && warm && !friendPage(s,'away') && !quickRead(s) && s.month<58)
    return decision('circle',['write','save'],{who:same},'away');
  if(!who) return;
  if(s.month>=spare.month+6 && s.month<30 && !friendPage(s,'soup') &&
      (warm || !quickRead(s))) {
    const work=past(s,'illness')?'sick':s.counts.rejected?'rejected':'late';
    return decision('circle',warm?['invite','trade','later']:['trade','later'],{who,warm,work},'soup');
  }
  const soup=friendPage(s,'soup');
  if(soup && soup.choice!=='later' && s.month>=37 && s.month<54 && !friendPage(s,'lastBus'))
    return decision('circle',['listen','read','work'],{who},'lastBus');
}

function firstPay(s,p,scene) {
  const {who,family}=scene.info;
  p.result=family;
  const name=who && firstName(who.name);
  if(p.choice==='pool') {
    p.ref=who.id;
    p.value=-terms.pool.price;
    effects(s,{money:p.value,bond:8,loneliness:-5},who);
    narrate(s,p,name+' labels the two halves of the freezer. The peas are joint property.',
      name+' 在冷冻室两边各贴了个名字。豌豆算共同财产。');
  } else if(p.choice==='advance') {
    p.value=terms.advance.amount;
    effects(s,{money:p.value,stress:-6});
    narrate(s,p,'The $760 arrives with the memo “until summer.” You put the date on your calendar. They don’t.',
      '$760 到账，备注是“先用到暑假”。你在日历上设了还钱提醒。家里没设。');
  } else if(p.choice==='company') {
    p.value=terms.company.amount;
    effects(s,{money:p.value,hope:4});
    narrate(s,p,'Two notifications. A $2,200 transfer. An invitation to the family business’s IT group.',
      '先收到转账通知，$2,200。接着收到一条群邀请。「欢迎加入公司信息部」。群里只有你和你爸。');
  } else if(p.choice==='send') {
    effects(s,{hope:4,stress:3});
    narrate(s,p,'Five transfers, $75 apiece, starting next month. Dad replies with a photo of the washing machine working.',
      '下个月起，连汇五个月，每次 $75。爸回了一张照片，洗衣机转起来了。');
  } else if(p.choice==='shift') {
    p.value=terms.shift.amount;
    effects(s,{money:p.value,energy:-12,progress:-6,health:-3});
    narrate(s,p,'The department pays $280 for orientation week. You now know every shortcut on campus except the one to your desk.',
      '新生周帮系里跑腿，挣了 $280。你摸清了学校每一条近路，唯独没空回实验室。');
  } else {
    narrate(s,p,'“Enough?” You type the figure after tax. Delete it. Send a picture of lunch.',
      '“钱够用吗？”你打出税后的数字。删了，改发一张午饭的照片。');
  }
}

function settle(s,p,scene) {
  const who=scene.info.who;
  if(p.key==='overdraft' && p.choice==='demo') p.ref=who.id;
  const [delta,en,zh]={
    repay:[{money:-760,hope:6,stress:-6},'The $760 goes home. A minute later the family group chat gets a single thumbs-up.',
      '$760 转回去了。一分钟后，家庭群里多了个大拇指。'],
    installments:[{stress:3},'Eight payments of $95, starting next month. You and the bank both call this a plan.',
      '从下个月起，每月还 $95，一共八个月。家里没收利息。你坚持要做个表格。'],
    honest:[{hope:-4,stress:-4},'“Then let it be a gift.” The old sofa at home gets another summer.',
      '家里说，“这钱就给你了。”旧沙发又得撑一个夏天。你现在坐着都有点心虚。'],
    fix:[{energy:-11,progress:-8,skill:{coding:3}},'The family shop can print receipts again. It was the cable. You had asked about the cable.',
      '小票终于打出来了。折腾一晚上，问题出在那根没插紧的线。就是你开头问了三遍、爸说肯定没问题的那根。'],
    boundary:[{money:-180,stress:-5},'You pay a local technician. The report says “Reconnected cable.” You save the PDF.',
      '维修费 $180。师傅在工单上写了五个字，「重新插上线」。你算了下，每字 $36。'],
    keep:[{hope:5},'“Keep it.” A month later, the first photo arrives. A chair with two good armrests.',
      '“留着用。”一个月后，他们发来照片。一把两边都有扶手的椅子。'],
    ticket:[{money:150,hope:2},'They wire $150 back under “plane ticket.” You let the search tab stay open.',
      '他们转回 $150，备注「机票」。你没关掉查航班的标签页。'],
    carry:[{},'The balance rolls over. The bank leaves the box marked “Minimum payment” checked for you.',
      '欠款滚到下个月。银行很贴心，替你勾上了「最低还款」。'],
    grant:[{money:900,energy:-5},'A one-time $900 grant. The application asks when the emergency will end.',
      '一次性补助 $900 到账。申请表最后一栏，「此次紧急情况预计何时结束」。你差点填了毕业日期。'],
    grade:[{money:320,energy:-12,health:-4,progress:-7},'The extra grading pays $320. Thirty-six students got the same answer wrong, including the answer key.',
      '多改一叠卷子，拿到 $320。有道题三十六个人都错了。标准答案也错了。'],
    demo:[{money:terms.help.amount,bond:6,stress:-7,energy:-8,progress:-3},'You take '+who?.name+'’s place on a paid demo. “My turn next time.” You put it in writing.',
      who?.name+' 把一个带薪演示的名额让给你。“下回换我。”你把这句写进了备忘录。'],
  }[p.choice];
  if(p.choice==='grant') s.flags.emergencyGrant=true;
  if(delta.money) p.value=delta.money;
  effects(s,delta,who);
  narrate(s,p,en,zh);
}

function visit(s,p,{who}) {
  p.ref=who.id;
  const n=firstName(who.name);
  const [delta,en,zh]={
    boxes:[{},n+' writes KITCHEN on the box. It contains two forks and a router.',
      n+' 在纸箱上写了「厨房」。里面有两把叉子，一个路由器。'],
    key:[{bond:13,energy:-6,progress:-4},'You trade spare keys. “For emergencies.” '+n+' defines this as any time the bus stops running.',
      '你们交换了备用钥匙。“紧急情况用。”'+n+' 说末班车开走以后都算。'],
    busy:[{bond:-3,progress:5},'You send the number of a mover. “All good!” That was the last box.',
      '你转了个搬家公司的电话。对方回了句“好嘞！”等你看见消息，那一箱早搬完了。'],
    invite:[{},'The two of you eat on the floor. When you wake up, '+n+' has washed both bowls.',
      '你们坐在地上吃。你醒来的时候，'+n+' 把两个碗都洗了。'],
    trade:[{bond:5,readiness:6,energy:-4},n+' stops you at slide six. “That’s your first slide.” You do the same for them.',
      '讲到第六页，'+n+' 打断你。“这才应该是第一页。”你也帮对方练了一遍。'],
    later:[{bond:-2,progress:4},'You type “after this deadline.” The keyboard suggests it after the first two letters.',
      '你想回“等这个截稿过了”。才打了个“等”，输入法就把整句话补完了。'],
    listen:[{},'You miss the last bus. Halfway home '+n+' says, “I didn’t want you to fix it.”',
      '你们错过了末班车。走到半路， '+n+' 说，“本来也没想让你帮我解决。”'],
    read:[{bond:8,energy:-7,progress:-4,career:6},'You pass the laptop back and forth. The last line of the résumé is the only one that survives.',
      '电脑来回推了三趟。简历只有最后一行原封不动。'],
    work:[{bond:-5,progress:6},'The typing dots appear. Then the last bus arrives.',
      '对话框里跳了几下「正在输入」。末班车到了。'],
    write:[{hope:3,loneliness:-3},'Your message goes to a private address. “Oh good. I thought I’d lost your number too.”',
      '你发到了私人邮箱。“还好，我以为连你号码也弄丢了。”'],
    save:[{hope:-2},'You save the old conversation. Their name still turns blue when you hover.',
      '你把聊天记录存到电脑里。名字还是蓝的，点进去还是「账号已停用」。'],
  }[p.choice];
  effects(s,delta,who);
  // A personal confidence and a good working relationship can diverge.
  // Keep the moment itself: an emergency key isn't six generic favor points.
  if(p.choice==='boxes' || p.choice==='key') p.result='neighbor';
  if(p.choice==='invite' || p.choice==='trade') p.result='friend';
  if(p.choice==='listen' || p.choice==='read') p.result='close';
  p.value=Math.round(who.bond);
  narrate(s,p,en,zh);
}

export function playSupport(s,p,scene) {
  // Scene data still references the previous bookmark.
  const id=scene.info.who?.id;
  const info={...scene.info,who:s.peers.find(w=>w.id===id)};
  if(p.kind==='circle') return visit(s,p,info);
  if(p.key==='paycheck') return firstPay(s,p,{info});
  settle(s,p,{info});
}
