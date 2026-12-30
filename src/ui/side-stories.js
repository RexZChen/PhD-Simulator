import { sideHistory, thread, sequence } from '../data/side-stories.js';
import { shortLabel } from '../data/calendar.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { chapter, tr, local } from './reader-text.js';

const names={bot:['Walking Papers','会走的废纸'],tape:['The Night Seven','夜七路']};
const titles={
  botFold:['A jam on the third floor','三楼又卡纸了'],
  botCredit:['An error in the caption','照片少了半个人'],
  botMove:['The exit interview','离校清单上没有它'],
  botShow:['Please touch the exhibit','请触摸展品'],
  tapeStop:['Seven seconds at 12:07','零点零七分，借你七秒'],
  tapeCut:['Side B','翻到 B 面'],
  tapeVote:['0.4 passengers','0.4 个乘客'],
  tapeLast:['Next stop, home','下一站，家'],
};
export const sideStoryTitle=p=>local(titles[p.key]);

function paper(s,key,{prior,away},view) {
  const boots=prior[0]?.choice==='boots';
  const extra=prior.find(p=>p.key==='botCredit')?.choice;
  if(key==='botFold') {
    const term=s.journey.pages.find(p=>p.kind==='term');
    const page=term?.choice==='reading'?tr('Page 89 of the reading group appendix comes to life.',
      '读书会那份九十页的附录，第八十九页活了。'):
      term?.result==='printer'?tr('The copier that printed your advisor’s boarding pass is walking.',
        '上次给导师打登机牌的那台机器，长腿了。'):
        tr('A discarded graduation form walks off the copier.','一张作废的毕业申请表，自己走下了打印机。');
    return view(page+'\n'+tr('Ari, a first-year in the next lab, folded a tiny robot that runs on the vibration. “Hold it a second?”',
      '隔壁组的博一新生阿黎折了个小机器人。机器一震，它就走。“帮我扶一下？”'),{
      boots:[tr('Make two little tape boots','用银色胶带粘双小靴子'),tr('Help Ari · Energy −3','陪阿黎试试 · 精力 −3')],
      nod:[tr('Fold a spring so it can nod','折个纸弹簧，让它会点头'),tr('Learn a trick · Less stress','学个小把戏，减压')],
      pass:pass(),
    });
  }
  if(key==='botCredit') {
    const lead=boots?tr('Those silver boots make the campus paper.','银靴子上了校报。'):
      tr('Your nodding robot makes the campus paper.','会点头的纸人上了校报。');
    return view(lead+tr(' “PhD student solves bipedal motion.” Your face, your name. Only Ari’s fingers made the crop.',
      '标题是「我校博士攻克双足行走难题」。照片里是你的脸，下面是你的名字。阿黎只剩两根手指。'),{
      name:[tr('Correct the byline. Ari first.','联名更正，阿黎排第一'),tr('Speak up · Energy −3','站出来说清楚 · 精力 −3')],
      film:[tr('Reshoot with Ari teaching the folds','重拍，让阿黎教大家折'),tr('Build a portfolio · Energy −6','攒作品 · 精力 −6')],
      pull:[tr('Ask together to take it down','和阿黎一起请校报撤稿'),tr('Keep it private · Less stress','留作私人纪念，减压')],
    });
  }
  if(key==='botMove') {
    const news=local({
      name:['Ari sends a photo of a new badge. The name is right on the first try.',
        '阿黎发来新工牌的照片。名字一次就印对了。'],
      film:['Someone at the science museum saw the folding tutorial.','科技馆的人刷到了你们拍的折纸教程。'],
      pull:['Ari sends a close-up of two signatures on a paper sole.','阿黎发来一张特写。纸脚底下，两个小小的签名。'],
    }[extra]) || (boots?tr('A familiar pair of silver boots lands in your inbox.','邮箱里出现了一双眼熟的银靴子。'):
      tr('Ari sends a video. A paper head nods over a cardboard box.','阿黎发来视频。纸脑袋趴在纸箱沿上点头。'));
    return view(news+'\n'+tr('“I left the PhD. I build exhibits now. First time I’ve filled out ‘Future plans’ without lying.” Ari has one last question. “What about our robot?”',
      '“我退学了，去科技馆做展品。头一回填「未来计划」没撒谎。”阿黎还有件事想问。“咱俩那小东西怎么办？”'),{
      mail:[tr('Pack it up and mail it to Ari','把原件装箱寄给阿黎'),price(s,12)],
      teach:[tr('Teach Ari’s new class by video','视频连线，一起教孩子们折'),tr('Teaching +6 · Energy −6','教学 +6 · 精力 −6')],
      keep:[away?tr('Ask my old lab to keep it safe','拜托原来组里的同门收好它'):
        tr('Keep it in the lab for Ari','请组里替阿黎收好原件'),tr('Bring the lab together','拉近同门关系')],
    });
  }
  const route=prior.at(-1).choice;
  const opening=local({
    mail:['Opening day. The parcel you sent has its own spotlight.','开幕直播。你寄去的那位“行人”，有了一盏自己的追光灯。'],
    teach:['Opening day. Thirty tiny robots line up. You recognize a few from your video class.',
      '开幕直播。三十只纸人站成一排。你认出了视频课上见过的几只。'],
    keep:['Opening day. The center of the display is a live feed from the old copy room.',
      '开幕直播。展台正中间，是从那间打印室接来的实时画面。'],
  }[route]);
  const question=boots?tr('A kid points. “Do they really walk?” Ari passes you the microphone.',
    '小朋友举手：“真能走吗？”阿黎把麦切给你。'):
    tr('“Does it say yes to everything?” Ari unmutes you. “Good question.”',
      '“它什么都答应吗？”阿黎打开你的麦。“问得好。”');
  return view(opening+'\n'+question,{
    march:[tr('“Print one blank page. Watch.”','“打一张空白页。看好了。”'),tr('Give the original its moment','让老伙计露一手')],
    parade:[tr('Set all thirty walking at once','让三十只一起出发'),tr('Run the museum demo','主持一场科学表演')],
    loan:[tr('Ask the lab to zoom in on the original','请同门给原件一个特写'),tr('Introduce the lab · Energy −3','连线实验室 · 精力 −3')],
    fold:[tr('“Got a piece of paper?” Teach them live.','“手边有纸吗？”现场教一遍'),tr('Teaching +6 · Energy −4','教学 +6 · 精力 −4')],
  });
}

function tape(s,key,{prior,away},view) {
  const voice=prior[0]?.choice==='late';
  if(key==='tapeStop') {
    const first=s.journey.pages.find(p=>p.kind==='term');
    const ride=s.journey.pages.find(p=>p.kind==='ride');
    const lead=ride?.choice==='bus'?tr('Your student pass works on the night bus too.','原来学生证也能刷市里的夜班车。'):
      ride?tr('You stop at the shelter to get out of the rain.','你钻进公交站台躲雨。'):
      first?.choice==='movie'?tr('An old movie stub falls out with your bus pass.','掏公交卡时，那张电影票根也掉了出来。'):
      first?.choice==='reading'?tr('The wet bench calls for all ninety pages of the reading group appendix.',
        '站台的长椅全湿了。读书会那九十页附录，总算有了用处。'):
      first?.choice==='sprint'?tr('Another weekend shift. Another last bus.','又一个赶论文的周末。又一趟末班车。'):
      tr('The city night bus is taking its break.','夜班公交停在终点站等发车。');
    return view(lead+'\n'+tr('Mo, the driver, holds out a tape recorder. “I save one sound from each passenger. Seven seconds for the Night Seven?”',
      '司机老莫递过一台录音机。“上夜七路的人，我都想留个声儿。借你七秒？”'),{
      late:[tr('“I left work early today.”','“我今天下班早。”'),tr('Make Mo laugh · Less stress','逗老莫笑，减压')],
      bell:[tr('Ring the stop bell three times','按三下下车铃'),tr('See who answers','看看谁会回应')],
      pass:pass(),
    });
  }
  if(key==='tapeCut') {
    const sound=voice?tr('Your laugh is the last thing on Side A.','A 面最后一声是你的笑。'):
      tr('Ding. Ding-ding. Your three notes finish Side A.','叮。叮叮。你的三声铃，正好录满 A 面。');
    return view(sound+'\n'+tr('Mo flips the tape. “All these people going home. What do I put on the other side?”',
      '老莫把磁带翻过来。“这一面全是回家的人。另一面录什么？”'),{
      driver:[tr('“Who takes you home, Mo?”','“老莫，您下班谁接？”'),tr('Get to know the driver','听听老莫的故事')],
      dawn:[tr('Catch the bakery opening at dawn','去录清晨面包房开门的声音'),tr('Less stress · Energy −5','减压 · 精力 −5')],
      stops:[tr('Read the stops in my home accent','用家乡话报一遍站名'),tr('Communication +3','表达 +3')],
    });
  }
  if(key==='tapeVote') {
    const lead=away?tr('A letter from your old city.','原来的城市寄来一封信。'):
      tr('Mo sends a photo of a notice.','老莫拍了张告示发给你。');
    const call=local({
      driver:['“My feet are taking early retirement.”','“我这两条腿要提前退休了。”'],
      dawn:['The bakery has put up a second copy.','面包房门口也贴了一份。'],
      stops:['Mo reads the notice out in your accent.','老莫学着你的口音念了一遍。'],
    }[prior.find(p=>p.key==='tapeCut')?.choice]);
    return view(lead+tr(' “Average ridership 0.4. Night Seven proposed for closure.” ','“平均上车人数 0.4，拟取消夜七路。”')+call+
      '\n'+tr('Public comments close tomorrow. Mo asks, “Which four tenths of you rode with me?”',
        '明天截止征求意见。老莫问：“那天上我车的是哪 0.4 个你？”'),{
      count:[tr('Check what they divided by','去查平均数的分母'),tr('Challenge the cut · Energy −7','争取保留线路 · 精力 −7')],
      voices:[tr('Send clips from riders who opt in','征得同意，寄出乘客的录音'),tr('Give riders a voice · Energy −4','替乘客发声 · 精力 −4')],
      taxi:[tr('Buy Mo a ride after the final shift','替老莫约辆收班后的车'),price(s,18)],
    });
  }
  const end=local({
    count:['The Friday trial stuck. Mo is retiring. The new driver needs a voice for the library stop.',
      '周五末班车保住了。老莫要退休了。新司机想找个人给图书馆站报站。'],
    voices:['The library has built a bus stop with a phone. Pick it up and the old route comes back to life.',
      '图书馆门前多了个车站，里面只有一部电话。拿起听筒，就能听见从前那趟车。'],
    taxi:['The people who shared Mo’s cab now run a night carpool. The group is called “0.4 of a person.”',
      '当年跟老莫拼车的人拉起了夜班拼车群。群名「0.4 个人」。'],
  }[prior.at(-1).choice]);
  return view(end+'\n'+(voice?tr('At 12:07, Mo calls. “Leave work early again?”','零点零七分，老莫打来电话。“今天下班也这么早？”'):
    tr('Mo calls. Three familiar taps. “Still there?”','老莫打来电话。叮。叮叮。“还在吗？”')),{
    announce:[tr('Record the library stop','给图书馆站录报站词'),tr('A little public speaking','练练公开表达')],
    booth:[tr('Record a question for the booth','给电话亭录个问题'),tr('Collect passenger stories','听听老乘客的故事')],
    dispatch:[tr('Pair up two riders for tonight','帮两个夜班的人拼个车'),tr('Meet the neighbors','帮邻居认识彼此')],
    wait:[tr('“I’ll stay up until you get home.”','“老莫，今晚换我等您到家。”'),tr('Keep Mo company · Energy −3','陪老莫走一程 · 精力 −3')],
  });
}

const pass=()=>[tr('Pass and head home','婉拒，先回家'),tr('End this story · Energy +3','结束这条支线 · 精力 +3')];
const price=(s,n)=>'$'+n+(s.player.stats.money<n?tr(' · rest on credit',' · 不足部分刷卡'):'');
export function sideStoryView(s,{key,info}) {
  const {arc,prior,total}=info;
  const kicker=local(names[arc])+' · '+(prior.length+1)+' / '+total;
  const art=arc==='bot'?'paperBot':'nightTape';
  const view=(body,labels)=>chapter(art,sideStoryTitle({key}),body,labels,kicker);
  return (arc==='bot'?paper:tape)(s,key,info,view);
}

const hints={
  botCredit:['Someone at the campus paper has a camera.','校报记者带着相机来了。'],
  botMove:['Ari has been looking at jobs off campus.','阿黎开始看学校外面的工作了。'],
  botShow:['An invitation from the science museum is on its way.','等一封科技馆寄来的邀请。'],
  tapeCut:['There’s still a blank side to the tape.','磁带背面还是空的。'],
  tapeVote:['The city is counting night riders.','市里在统计夜班乘客人数。'],
  tapeLast:['Mo has kept your number.','老莫还存着你的号码。'],
};

export function sideStoryAfterword(s) {
  const book=sideHistory(s),first=book[0];
  if(!first || first.choice==='pass') return '';
  if(book.length===first.value) return local({
    march:first.choice==='boots'?['The museum gives its smallest employee an annual shoe allowance.',
      '科技馆给最小的员工批了年度劳保。每年一卷银色胶带。']:
      ['The museum puts the nodding robot in charge of field trip approvals.',
        '科技馆把春游审批权交给了那只点头的小纸人。'],
    parade:['Ari sends a class picture. They let the crab stand sideways.',
      '阿黎寄来全班合影。那只螃蟹获准横着站。'],
    loan:['The paper robot is still on loan. Every year someone knits it a smaller blanket.',
      '纸人还寄存在实验室。每年都有人给它换一床更小的被子。'],
    fold:['A package from the museum. A child has folded you a chair.',
      '科技馆寄来一个包裹。一个小朋友给你折了把椅子。'],
    announce:['Every Friday night, your voice still gets people to the library.',
      '每个周五夜里，还是你的声音把人送到图书馆。'],
    booth:['The library saves the messages by stop. Under the last stop there are 83 people who fell asleep.',
      '图书馆按站名归档留言。终点站那一栏，睡过头的有八十三位。'],
    dispatch:['The night carpool has eighty members now. They still call it “0.4 of a person.”',
      '夜班拼车群里已经有八十个人了。群名还叫「0.4 个人」。'],
    wait:['Every New Year, Mo waits until 12:07 to wish you a good morning.',
      '每年跨年，老莫都等到零点零七分，才发来一句“早啊”。'],
  }[book.at(-1).choice]);
  if(thread(first)==='bot') return first.choice==='boots'?
    tr('Ari sends a photo. The silver boots are still walking.','阿黎发来一张照片。小银靴还在走。'):
    tr('Ari asks the paper robot if you did well. It nods.','阿黎问纸人，你做得好不好。它点了头。');
  return first.choice==='late'?tr('A message from Mo. “Hope you get off early today. For real.”',
    '老莫留了条语音。“祝你今天早点下班。真早的那种。”'):
    tr('A voice mail from Mo. Ding. Ding-ding.','老莫留了条语音。叮。叮叮。');
}

export function sideStoryNotes(s) {
  const book=sideHistory(s),first=book[0];
  if(!first || first.choice==='pass') return '';
  const arc=thread(first),next=sequence(arc,first.value)[book.length];
  const tip=next && (s.phase==='ending'||s.phase==='epilogue'||s.milestones.graduated?
    sideStoryAfterword(s):local(hints[next]));
  const rows=book.map(p=>'<li><strong>'+esc(shortLabel(p.month,s))+' · '+esc(sideStoryTitle(p))+
    '</strong><p>'+esc(entryText(s,s.history[p.note]))+'</p></li>').join('');
  return '<details class="j-minutes j-side-story"><summary>'+esc(local(names[arc]))+' · '+book.length+' / '+first.value+
    '</summary><ol>'+rows+'</ol>'+(tip?'<p>'+esc(tip)+'</p>':'')+'</details>';
}
