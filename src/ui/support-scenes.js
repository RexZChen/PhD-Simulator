import { firstName } from '../engine/state.js';
import { friendPage,homePage,householdPlan } from '../data/household.js';
import { chapter,tr,local } from './reader-text.js';
import { money,esc } from './helpers.js';

const headings={
  paycheck:['Did you get paid?','工资发了没？'],
  repayment:['A calendar reminder','该还家里的钱了'],
  invoice:['Family tech support','家里店里的打印机又坏了'],
  wire:['The money comes back','转回来的钱'],
  overdraft:['Available balance','可用余额'],
  spare:['One last box','最后一箱'],
  away:['No longer on campus','已离校'],
  soup:['I made too much','给你留了一份晚饭'],
  lastBus:['The 11:42','末班车'],
};
export const supportName=p=>local(headings[p.key]);

export function supportView(s,{kind,key,info}) {
  const {who,family:w,warm,work}=info;
  const n=who&&firstName(who.name);
  const title=local(headings[key]);
  const home=tr('Family chat','家里人');
  if(key==='paycheck') {
    const phone={
      business:tr('“We can put $2,200 in your account. Also, the printer at the shop is doing that thing again.”',
        '“先给你转 $2,200。对了，店里的小票机又罢工了。你什么时候有空？”'),
      ordinary:tr('“We were going to replace the sofa. You could borrow the $760 until summer.”',
        '“家里本来要换沙发。那 $760 你先拿着用，暑假再说。”'),
      tight:tr('“No need to send us anything.” In the background, Dad is getting a second quote for the washing machine.',
        '“真不用往家里寄钱。”电话那头，爸正在问第三家店，修洗衣机能不能再便宜点。'),
    }[w];
    return chapter('paycheck',title,phone,{
      hold:[tr('Leave the money where it is','这次不收钱，也不汇钱'),tr('No change to my balance','“我够用，你们也别给我打钱。”')],
      company:[tr('Accept the transfer','收家里的钱，兼职当店里的技术员'),tr('+$2,200 · on call for the family shop','+$2,200 · 机器坏了要随叫随到')],
      advance:[tr('Borrow the sofa money','先借家里换沙发的钱'),tr('+$760 · talk about repayment in nine months','+$760 · 九个月后商量怎么还')],
      send:[tr('Send money home every month','从下个月起，每月汇钱回家'),tr('−$75 a month for five months','每月 −$75，连汇五个月')],
      shift:[tr('Work a shift at orientation','接系里迎新周的临时工'),tr('+$280 · costs sleep and lab time','+$280 · 少睡觉，耽误研究')],
      pool:[tr('Split groceries with '+n,'和 '+n+' 拼单买菜'),tr('Pay $60 now · save $36 a month for ten months','先付 $60 · 接下来十个月每月省 $36')],
    },home+' · '+tr('After card debt ','扣掉卡债还剩 ')+money(s.player.stats.money-(s.debt||0)));
  }
  if(key==='repayment') return chapter('paycheck',title,tr(
    '“Pay back the sofa money.” You set this reminder nine months ago. Nobody at home has mentioned it since.',
    '「还沙发钱」。九个月前你自己设的提醒。家里倒是一次也没提。'),{
    repay:tr('Send the full $760 today','今天还清 $760'),
    installments:tr('Pay $95 a month for eight months','下月起分八次还，每月 $95'),
    honest:[tr('Ask my family to forgive the loan','跟家里坦白，实在还不起'),tr('I can’t afford the payments','请家里把这笔借款当成资助')],
  },home);
  if(key==='invoice') return chapter('paycheck',title,tr(
    'A video call from the shop. The image is sideways. Your father is holding the phone six inches from a receipt printer.',
    '爸从店里打来视频。“小票打不出来了，你看看线接对没？”镜头紧贴着机器，你只看得见「请勿遮挡」四个字。'),{
    fix:[tr('Troubleshoot it over video','开视频，一步步教家里修'),tr('Spend the evening on the call','今晚不做实验了')],
    boundary:[tr('Hire a local repair tech','花钱请当地师傅上门修'),tr('−$180 · keep the evening','−$180 · 晚上的时间保住了')],
  },home);
  if(key==='wire') return chapter('paycheck',title,tr(
    'They sold the old machine for parts. “Should we put some of it toward your next trip home?”',
    '旧洗衣机拆了卖零件，攒下点钱。“要不要给你添点回家的机票钱？”'),{
    keep:tr('Tell them to keep the money','请家里留着钱，添点家具'),
    ticket:tr('Take $150 for my next visit','收下 $150，留着买机票'),
  },home);
  if(key==='overdraft') return chapter('paycheck',title,tr(
    'Card balance '+money(s.debt)+'. The credit union offers a free webinar on building a six-month emergency fund.',
    '信用卡欠款 '+money(s.debt)+'。银行邀请你免费参加「未雨绸缪」讲座。'),{
    carry:[tr('Leave the balance on my card','欠款先拖到下个月'),tr('Keep the time · interest may add up','暂时不用加班，但可能产生利息')],
    grant:[tr('Apply for the emergency grant','申请紧急补助'),tr('+$900 · once per degree','+$900 · 读博期间只能领一次')],
    grade:[tr('Pick up extra grading','多接一批试卷来改'),tr('+$320 · costs health and research time','+$320 · 伤身体，还耽误研究')],
    demo:[tr('Ask '+n+' for a paid demo gig','问 '+n+' 能否让出有偿演示的名额'),tr('+$480 · owe a favor','+$480 · 欠个人情')],
  },tr('Campus credit union','校园信用社'));
  const name=who.name;
  const whoSays=(face,line,choices)=>chapter(face,title,line,choices,name+' · '+tr('Messages','私信'));
  if(key==='spare') {
    const text=info.shared==='pool'?tr('“Remember the freezer? It fits in the elevator. Me and the freezer together, less so.”',
      '“今天搬家。还记得咱俩囤菜那个冰柜吧？冰柜能进电梯，加上我就有点悬了。能来帮把手吗？”'):
      info.shared?tr('“You still on campus? One box left to move.” A second bubble. “One very large box.”',
      '“你还在学校吗？搬家剩最后一箱了。”隔了一会儿。“挺大的一箱。”'):
      tr('“We met at the lunch table. Sorry, this is a weird first text. Can you help me move one box?”',
      '“开学那天午饭见过。第一次找你就说这个有点怪……能帮我搬一箱东西吗？”');
    return whoSays('moving',text,{
      boxes:tr('Go help them move','“发个定位，我来帮你搬。”'),
      key:[tr('Offer my couch and a spare key','帮忙搬家，留把钥匙让对方来借住'),tr('Stay to help unpack · lose lab time','帮忙收拾会耽误实验')],
      busy:tr('Send them a mover’s number','我赶进度，转个搬家公司的电话'),
    });
  }
  if(key==='away') return whoSays('chat',tr(
    'A gray dot beside the old lunch thread. “Account deactivated.” You still have the address they used for the lease.',
    '你去找上回约饭的聊天记录，头像已经灰了。「账号已停用」。搬家时留的私人邮箱倒还在。'),{
    write:tr('Text them to ask how the move went','发邮件问搬家顺不顺利'),save:tr('Download the conversation','存好聊天记录，先不联系'),
  });
  if(key==='soup') {
    const knock=friendPage(s,'spare').choice==='key'?tr('“The key still works, right?” ','“那把钥匙还能用吧？” '):'';
    const line=work==='sick'?tr('“You sounded awful on the call today. I’m downstairs with soup.”',
      '“你今天开会那个嗓子……我在楼下，带了汤。”'):work==='rejected'?
      tr('“I saw the reviews. You don’t have to talk about it. I’m downstairs with soup.”','“我看见审稿结果了。不想聊就不聊。我在楼下，带了汤。”'):
      tr('“I can see the lab lights from my kitchen. Come down before the noodles go soggy.”',
        '“从我家厨房都看得见你们实验室还亮着灯。快下来，面要坨了。”');
    return whoSays('noodles',warm?knock+line:tr('“I’m practicing my talk over dinner. Want to trade slides?”',
      '“边吃饭边练报告。要不要互相看一遍？”'),{
      invite:tr('Invite them in for dinner','请对方进来一起吃饭'),trade:tr('Eat and rehearse together','边吃边练，互相改幻灯片'),
      later:tr('Put off dinner until after the deadline','“我先赶稿，改天约吧。”'),
    });
  }
  const favor=homePage(s,'overdraft');
  const lead=favor?.ref===who.id?tr('“You said next time was your turn.” ','“你说过下回换你。” '):'';
  return whoSays('busStop',lead+tr('“My advisor wants a five-year plan. I think I need a different five years.” The last bus is four minutes away.',
    '“导师让我写未来五年的计划。可我想换掉的是过去五年。你说，我现在去投简历还来得及吗？”末班车还有四分钟进站。'),{
    listen:tr('Miss the bus and stay to talk','放弃末班车，坐下来听对方讲'),
    read:[tr('Offer to review their résumé','留下来帮对方改简历'),tr('Less writing time · job prep for both of us','少写一晚论文，两人都能练求职')],
    work:tr('Catch the bus and finish my draft','先赶末班车，回去写论文'),
  });
}

export function householdReceipt(s) {
  const a=homePage(s,'paycheck');
  if(!a) return '';
  const plan=householdPlan({...s,month:s.month+1});
  const rows=[];
  if(plan.sharedLeft) rows.push(tr('Grocery pool · save $36/mo · '+plan.sharedLeft+' left','拼单买菜 · 每月省 $36 · 还剩 '+plan.sharedLeft+' 个月'));
  if(plan.balance) rows.push(tr('Owed to family · ','还欠家里 ')+money(plan.balance)+
    (plan.monthly?tr(' · $95/mo',' · 每月还 $95'):tr(' · due in summer',' · 暑假商量怎么还')));
  if(plan.sendLeft) rows.push(tr('Sending $75 home · '+plan.sendLeft+' left','每月寄回家 $75 · 还剩 '+plan.sendLeft+' 个月'));
  if(a.choice==='company' && !homePage(s,'invoice')) rows.push(tr('On call for the family shop','店里有事会给你打电话'));
  const shifts=s.journey.agenda?.filter(b=>b.id==='shift' && ['done','short'].includes(b.result)).length;
  if(shifts) rows.push(tr('Campus shifts earned ','校内打工一共挣了 ')+money(44*shifts));
  return rows.map(text=>'<p class="j-home-receipt">'+esc(text)+'</p>').join('');
}
