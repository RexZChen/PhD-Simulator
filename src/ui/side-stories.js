import { sideHistory, thread, sequence } from '../data/side-stories.js';
import { shortLabel } from '../data/calendar.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { chapter, tr, local } from './reader-text.js';

const names={bot:['Walking Papers','会走的废纸'],tape:['The Night Seven','夜七路']};
const titles={
  botFold:['A jam on the third floor','三楼又卡纸了'],
  botCredit:['An error in the caption','校报把功劳全算给了你'],
  botMove:['The exit interview','阿黎退学了，纸人怎么办？'],
  botShow:['Please touch the exhibit','请触摸展品'],
  tapeStop:['Seven seconds at 12:07','末班车要取消了？'],
  tapeCut:['Side B','再录一面磁带'],
  tapeVote:['0.4 passengers','一趟车只坐了 0.4 个人？'],
  tapeLast:['Next stop, home','下一站，家'],
};
export const sideStoryTitle=p=>local(titles[p.key]);

function paper(s,key,{prior,away},view) {
  const boots=prior[0]?.choice==='boots';
  const extra=prior.find(p=>p.key==='botCredit')?.choice;
  if(key==='botFold') {
    const term=s.journey.pages.find(p=>p.kind==='term');
    const page=term?.choice==='reading'?tr('Page 89 of the reading group appendix comes to life.',
      '读书会要读九十页附录。现在第八十九页长了两条腿。'):
      term?.result==='printer'?tr('The copier that printed your advisor’s boarding pass is walking.',
        '打印机又响了。上面有个小纸人在走路。'):
        tr('A discarded graduation form walks off the copier.','一张作废的毕业申请表被折成了小人，正在打印机上走路。');
    return view(page+'\n'+tr('Ari, a first-year in the next lab, folded a tiny robot that runs on the vibration. “Hold it a second?”',
      '隔壁组的博一新生阿黎折了个小机器人。打印机一震，它就能迈步。“帮我扶一下？”'),{
      boots:[tr('Make two little tape boots','用银色胶带粘双小靴子'),tr('Help Ari · Energy −3','陪阿黎试试 · 精力 −3')],
      nod:[tr('Fold a spring so it can nod','折个纸弹簧，让它会点头'),tr('Learn a trick · Less stress','学个小把戏，减压')],
      pass:pass(),
    });
  }
  if(key==='botCredit') {
    const lead=boots?tr('Those silver boots make the campus paper.','你和阿黎做的纸人穿着银靴子上了校报。'):
      tr('Your nodding robot makes the campus paper.','会点头的纸人上了校报。');
    return view(lead+tr(' “PhD student solves bipedal motion.” Your face, your name. Only Ari’s fingers made the crop.',
      '标题是「我校博士攻克双足行走难题」。照片里是你的脸，下面是你的名字。真正折纸的阿黎，照片里只露出两根手指，名字也没写。'),{
      name:[tr('Correct the byline. Ari first.','要求校报更正署名，阿黎排第一'),tr('Speak up · Energy −3','站出来说清楚 · 精力 −3')],
      film:[tr('Reshoot with Ari teaching the folds','重拍折纸视频，请阿黎来教'),tr('Build a portfolio · Energy −6','攒作品 · 精力 −6')],
      pull:[tr('Ask together to take it down','和阿黎一起请校报撤稿'),tr('Keep it private · Less stress','留作私人纪念，减压')],
    });
  }
  if(key==='botMove') {
    const news=local({
      name:['Ari sends a photo of a new badge. The name is right on the first try.',
        '阿黎发来新工牌的照片。名字一次就印对了。'],
      film:['Someone at the science museum saw the folding tutorial.','科技馆的人刷到了你们拍的折纸教程。'],
      pull:['Ari sends a close-up of two signatures on a paper sole.','阿黎发来一张特写。纸脚底下，两个小小的签名。'],
    }[extra]) || (boots?tr('A familiar pair of silver boots lands in your inbox.','隔壁组的阿黎发来照片，是你俩一起做的纸人，还穿着那双银靴子。'):
      tr('Ari sends a video. A paper head nods over a cardboard box.','隔壁组的阿黎发来视频。你俩一起做的纸人装进了箱子，还在点头。'));
    return view(news+'\n'+tr('“I left the PhD. I build exhibits now. First time I’ve filled out ‘Future plans’ without lying.” Ari has one last question. “What about our robot?”',
      '“我退学了，去科技馆做展品。头一回填「未来计划」没撒谎。”阿黎还有件事想问。“咱俩那小东西怎么办？”'),{
      mail:[tr('Pack it up and mail it to Ari','把原件装箱寄给阿黎'),price(s,12)],
      teach:[tr('Teach Ari’s new class by video','视频连线，一起教孩子们折'),tr('Teaching +6 · Energy −6','教学 +6 · 精力 −6')],
      keep:[away?tr('Ask my old lab to keep it safe','请阿黎原来的同门保管纸人'):
        tr('Keep it in the lab for Ari','请组里替阿黎收好原件'),tr('Bring the lab together','拉近同门关系')],
    });
  }
  const route=prior.at(-1).choice;
  const opening=local({
    mail:['Opening day. The parcel you sent has its own spotlight.','科技馆开幕直播。聚光灯下站着你寄给阿黎的小纸人。'],
    teach:['Opening day. Thirty tiny robots line up. You recognize a few from your video class.',
      '科技馆开幕直播。三十只纸人站成一排。你认出了视频课上见过的几只。'],
    keep:['Opening day. The center of the display is a live feed from the old copy room.',
      '科技馆开幕了。阿黎把实验室接上大屏幕，要让孩子们看看你保管的纸人。'],
  }[route]);
  const question=boots?tr('A kid points. “Do they really walk?” Ari passes you the microphone.',
    '小朋友举手：“真能走吗？”阿黎把麦切给你。'):
    tr('“Does it say yes to everything?” Ari unmutes you. “Good question.”',
      '“它什么都答应吗？”阿黎打开你的麦。“问得好。”');
  return view(opening+'\n'+question,{
    march:[tr('“Print one blank page. Watch.”','开动打印机，让纸人表演'),tr('Give the original its moment','借打印机的震动演示')],
    parade:[tr('Set all thirty walking at once','让三十个纸人一起走'),tr('Run the museum demo','主持一场科学表演')],
    loan:[tr('Ask the lab to zoom in on the original','请同门给原件一个特写'),tr('Introduce the lab · Energy −3','连线实验室 · 精力 −3')],
    fold:[tr('“Got a piece of paper?” Teach them live.','“手边有纸吗？”现场教一遍'),tr('Teaching +6 · Energy −4','教学 +6 · 精力 −4')],
  });
}

function tape(s,key,{prior,away},view) {
  const voice=prior[0]?.choice==='late';
  if(key==='tapeStop') {
    const lead=tr('12:07 a.m. You just left the lab. Without the Night Seven you’d be walking home.',
      '凌晨零点零七分，你刚出实验室。再晚两分钟就赶不上夜七路，得走回家了。');
    return view(lead+'\n'+tr('Mo, the driver, holds out a tape recorder. “City hall thinks nobody rides this bus. I’m collecting seven seconds from each rider to save the route. Want in?”',
      '司机老莫递过一台录音机。“市里说这趟车没人坐，想砍掉。我想让他们听听乘客的声音。每人七秒，你也来一段？”'),{
      late:[tr('“I left work early today.”','对着话筒说“今天下班早”'),tr('Make Mo laugh · Less stress','逗老莫笑，减压')],
      bell:[tr('Ring the stop bell three times','录三声下车铃'),tr('See who answers','不用留人声 · 孤独感下降')],
      pass:pass(),
    });
  }
  if(key==='tapeCut') {
    const sound=voice?tr('Your laugh is the last thing on Side A.','A 面最后一声是你的笑。'):
      tr('Ding. Ding-ding. Your three notes finish Side A.','叮。叮叮。你的三声铃，正好录满 A 面。');
    return view(sound+'\n'+tr('Mo flips the tape. “All these people going home. What do I put on the other side?”',
      '夜七路司机老莫翻过磁带。“市里想知道谁要坐夜班车。还有一面，咱录谁？”'),{
      driver:[tr('“Who takes you home, Mo?”','问老莫，开完末班车自己怎么回家'),tr('Get to know the driver','听听老莫的故事')],
      dawn:[tr('Catch the bakery opening at dawn','去录清晨面包房开门的声音'),tr('Less stress · Energy −5','减压 · 精力 −5')],
      stops:[tr('Read the stops in my home accent','用家乡话报一遍站名'),tr('Communication +3','表达 +3')],
    });
  }
  if(key==='tapeVote') {
    const lead=away?tr('A letter from your old city.','你以前坐夜七路认识的司机老莫，发来一张停运公告。'):
      tr('Mo sends a photo of a notice.','夜七路要停运了。司机老莫把市里的统计发给你看。');
    const call=local({
      driver:['“My feet are taking early retirement.”','他自己收班后得走路回家。'],
      dawn:['The bakery has put up a second copy.','面包房门口也贴了一份。'],
      stops:['Mo reads the notice out in your accent.','老莫学着你的口音念了一遍。'],
    }[prior.find(p=>p.key==='tapeCut')?.choice]);
    return view(lead+tr(' “Average ridership 0.4. Night Seven proposed for closure.” ','“平均乘客数 0.4 人。”')+call+
      '\n'+tr('Per stop or per trip? The notice doesn’t say. Comments close tomorrow.',
        '是每站上车的人，还是整趟车的乘客？公告没写。明天是申诉的最后一天。'),{
      count:[tr('Count boardings across all 53 stops','查原始数据，算一趟车 53 站共上了几人'),tr('Challenge the cut · Energy −7','争取保留线路 · 精力 −7')],
      voices:[tr('Send clips from riders who opt in','征得同意，带乘客录音去听证会'),tr('Give riders a voice · Energy −4','让市里听听谁在坐车 · 精力 −4')],
      taxi:[tr('Buy Mo a ride after the final shift','放弃申诉，打车送老莫回家'),price(s,18)],
    });
  }
  const end=local({
    count:['The Friday trial stuck. Mo is retiring. The new driver needs a voice for the library stop.',
      '你查出市里算的是每站人数，保住了周五的夜七路。老莫要退休了，想请你给图书馆站录句报站词。'],
    voices:['The library has built a bus stop with a phone. Pick it up and the old route comes back to life.',
      '夜七路停了。图书馆把你带去听证会的录音放进了一个电话亭。老莫想请你帮忙征集老乘客的故事。'],
    taxi:['The people who shared Mo’s cab now run a night carpool. The group is called “0.4 of a person.”',
      '夜七路停运那晚，你叫的那辆车捎了好几个人。后来他们建了拼车群。今晚还有两位夜班工人没找到车。'],
  }[prior.at(-1).choice]);
  return view(end+'\n'+(voice?tr('At 12:07, Mo calls. “Leave work early again?”','老莫正走路回家，给你打来电话。“又这么早下班啊？”一看表，零点零七分。'):
    tr('Mo calls. Three familiar taps. “Still there?”','电话里，老莫学着你的铃声敲了三下。“还没睡？我正走回家呢。”')),{
    announce:[tr('Record the library stop','给图书馆站录报站词'),tr('A little public speaking','练练公开表达')],
    booth:[tr('Record a question for the booth','录个问题，请老乘客留言'),tr('Collect passenger stories','听听老乘客的故事')],
    dispatch:[tr('Pair up two riders for tonight','帮两个夜班的人拼个车'),tr('Meet the neighbors','帮邻居认识彼此')],
    wait:[tr('“I’ll stay up until you get home.”','不接这件事，打电话陪老莫走回家'),tr('Keep Mo company · Energy −3','陪老莫走一程 · 精力 −3')],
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
  tapeCut:['There’s still a blank side to the tape.','老莫还在收集夜七路乘客的录音。'],
  tapeVote:['The city is counting night riders.','市里要根据乘客人数决定夜七路的去留。'],
  tapeLast:['Mo has kept your number.','夜七路的司机老莫说，有消息就打电话给你。'],
};

export function sideStoryAfterword(s) {
  const book=sideHistory(s),first=book[0];
  if(!first || first.choice==='pass') return '';
  if(book.length===first.value) return local({
    march:first.choice==='boots'?['The museum gives its smallest employee an annual shoe allowance.',
      '科技馆给最小的员工批了年度劳保。每年一卷银色胶带。']:
      ['The museum puts the nodding robot in charge of field trip approvals.',
        '科技馆拍了段视频。老师问能不能再来春游，纸人点了头。底下三十个孩子欢呼。'],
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
