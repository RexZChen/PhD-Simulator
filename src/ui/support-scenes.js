import { firstName } from '../engine/state.js';
import { friendPage,homePage,householdPlan } from '../data/household.js';
import { chapter,tr,local } from './reader-text.js';
import { money,esc } from './helpers.js';

const headings={
  paycheck:['Did you get paid?','工资发了没？'],
  repayment:['A calendar reminder','日历提醒'],
  invoice:['Family tech support','家里的技术支持'],
  wire:['The money comes back','转回来的钱'],
  overdraft:['Available balance','可用余额'],
  spare:['One last box','最后一箱'],
  away:['No longer on campus','已离校'],
  soup:['I made too much','煮多了'],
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
        '“家里先给你转两千二。对了，店里的打印机又那样了。”'),
      ordinary:tr('“We were going to replace the sofa. You could borrow the $760 until summer.”',
        '“家里本来要换沙发。那 $760 你先拿着用，暑假再说。”'),
      tight:tr('“No need to send us anything.” In the background, Dad is getting a second quote for the washing machine.',
        '“真不用往家里寄钱。”电话那头，爸又问了一家修洗衣机的价钱。'),
    }[w];
    return chapter('paycheck',title,phone,{
      hold:[tr('“I’m getting by.”','“我够用。”'),tr('Keep my balance as it is','钱先不动')],
      company:[tr('Accept the transfer','收下转账'),tr('+$2,200 · on call for the family shop','+$2,200 · 家里店铺的事得管')],
      advance:[tr('Borrow the sofa money','先借沙发钱'),tr('+$760 · talk about repayment in nine months','+$760 · 九个月后商量怎么还')],
      send:[tr('Set up a transfer home','每月往家里转钱'),tr('−$75 a month for five months','每月 −$75，连汇五个月')],
      shift:[tr('Work orientation week','去帮系里带新生'),tr('+$280 · costs sleep and lab time','+$280 · 少睡觉，耽误研究')],
      pool:[tr('Split groceries with '+n,'和 '+n+' 拼单买菜'),tr('$60 to join · save $36 a month for ten months','先付 $60 · 接下来十个月每月省 $36')],
    },home+' · '+tr('After bills ','扣完账单 ')+money(s.player.stats.money-(s.debt||0)));
  }
  if(key==='repayment') return chapter('paycheck',title,tr(
    '“Pay back the sofa money.” You set this reminder nine months ago. Nobody at home has mentioned it since.',
    '「还沙发钱」。九个月前你自己设的提醒。家里倒是一次也没提。'),{
    repay:tr('Wire the $760 today','今天还清 $760'),
    installments:tr('Set aside $95 a month for eight months','分八个月，每月还 $95'),
    honest:[tr('“I can’t manage the payments.”','“我现在还不了。”'),tr('Ask them to write it off','开口请家里免掉这笔钱')],
  },home);
  if(key==='invoice') return chapter('paycheck',title,tr(
    'A video call from the shop. The image is sideways. Your father is holding the phone six inches from a receipt printer.',
    '店里打来视频。画面是横的。爸把镜头紧紧贴在小票打印机上。'),{
    fix:[tr('“Show me the back.”','“你翻过来我看看。”'),tr('Spend the evening on the call','今晚的实验先放下')],
    boundary:[tr('Call someone local','找当地师傅上门'),tr('−$180 · keep the evening','−$180 · 晚上的时间保住了')],
  },home);
  if(key==='wire') return chapter('paycheck',title,tr(
    'They sold the old machine for parts. “Should we put some of it toward your next trip home?”',
    '旧洗衣机拆了卖零件，攒下点钱。“要不要给你添点回家的机票钱？”'),{
    keep:tr('“Get something for the house.”','“买点家里用得上的吧。”'),
    ticket:tr('Accept $150 for the trip fund','收下 $150，留着买机票'),
  },home);
  if(key==='overdraft') return chapter('paycheck',title,tr(
    'Card balance '+money(s.debt)+'. The bank offers a free seminar on planning ahead.',
    '信用卡欠款 '+money(s.debt)+'。银行邀请你免费参加「未雨绸缪」讲座。'),{
    carry:[tr('Carry the balance','先欠着'),tr('Keep the time · interest may add up','留出时间，欠款可能产生利息')],
    grant:[tr('Apply for the emergency grant','申请紧急补助'),tr('+$900 · once per degree','+$900 · 整个博士期间一次')],
    grade:[tr('Take the extra grading','多接一批批改'),tr('+$320 · costs health and research time','+$320 · 损失健康和研究时间')],
    demo:[tr('Ask '+n+' for the paid demo','问 '+n+' 能不能把演示名额让给我'),tr('+$480 · owe a favor','+$480 · 欠个人情')],
  },tr('Campus credit union','校园信用社'));
  const name=who.name;
  const whoSays=(face,line,choices)=>chapter(face,title,line,choices,name+' · '+tr('Messages','私信'));
  if(key==='spare') {
    const text=info.shared==='pool'?tr('“Remember the freezer? It fits in the elevator. Me and the freezer together, less so.”',
      '“咱俩囤菜那个冰柜，能塞进电梯。加上我就有点悬了。”'):
      info.shared?tr('“You still on campus? One box left to move.” A second bubble. “One very large box.”',
      '“你还在学校吗？搬家剩最后一箱了。”隔了一会儿。“挺大的一箱。”'):
      tr('“We met at the lunch table. Sorry, this is a weird first text. Can you help me move one box?”',
      '“开学那天午饭见过。第一次找你就说这个有点怪……能帮我搬一箱东西吗？”');
    return whoSays('moving',text,{
      boxes:tr('“Send the address.”','“发个定位。”'),
      key:[tr('Offer a key and the couch','借把钥匙，沙发也能睡'),tr('Stay to help unpack · lose lab time','帮忙收拾，少做一轮实验')],
      busy:tr('Send a number for a mover','转发一个搬家电话'),
    });
  }
  if(key==='away') return whoSays('chat',tr(
    'A gray dot beside the old lunch thread. “Account deactivated.” You still have the address they used for the lease.',
    '那条约午饭的消息旁边，多了个灰点。「账号已停用」。你还有搬家时留的私人邮箱。'),{
    write:tr('“Did the boxes make it?”','“箱子都到了吗？”'),save:tr('Download the conversation','把聊天记录存下来'),
  });
  if(key==='soup') {
    const knock=friendPage(s,'spare').choice==='key'?tr('“The key still works, right?” ','“那把钥匙还能用吧？” '):'';
    const line=work==='sick'?tr('“Your voice on the call today. Yikes. I’m downstairs with soup.”',
      '“你今天开会那个嗓子……我在楼下，带了汤。”'):work==='rejected'?
      tr('“I saw the reviews. You don’t have to talk about it. I’m downstairs with soup.”','“我看见审稿结果了。不想聊就不聊。我在楼下，带了汤。”'):
      tr('“I can see the lab lights from my kitchen. Come down before the noodles go soggy.”',
        '“从我家厨房都看得见你们实验室还亮着灯。快下来，面要坨了。”');
    return whoSays('noodles',warm?knock+line:tr('“I’m practicing my talk over dinner. Want to trade slides?”',
      '“边吃饭边练报告。要不要互相看一遍？”'),{
      invite:tr('Find a second bowl','再找一只碗'),trade:tr('Eat and rehearse together','一边吃一边互相练报告'),
      later:tr('“After this deadline.”','“等这个截稿过了。”'),
    });
  }
  const favor=homePage(s,'overdraft');
  const lead=favor?.ref===who.id?tr('“You said next time was your turn.” ','“你说过下回换你。” '):'';
  return whoSays('busStop',lead+tr('“My advisor asked for a five-year plan. I think I need a different five years.” The last bus is due in four minutes.',
    '“导师让我写未来五年的计划。可我想换掉的是过去五年。”末班车还有四分钟进站。'),{
    listen:tr('Let the bus go by','陪着坐一会儿，让车开过去'),
    read:[tr('“Send me the résumé.”','“简历发我看看。”'),tr('Time off my paper · job prep for both of us','少写一晚论文，两个人都练了求职')],
    work:tr('Catch the bus · finish the draft','赶上车，回去写稿'),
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
  if(shifts) rows.push(tr('Campus shifts earned ','校内值班累计挣到 ')+money(44*shifts));
  return rows.map(text=>'<p class="j-home-receipt">'+esc(text)+'</p>').join('');
}
