import { sideHistory, thread, sequence } from '../data/side-stories.js';
import { shortLabel } from '../data/calendar.js';
import { entryText } from '../engine/state.js';
import { esc } from './helpers.js';
import { chapter, tr, local } from './reader-text.js';

const names={bot:['Walking Papers','会走的废纸'],tape:['The Night Seven','夜七路']};
const titles={
  botFold:['Paper jam on 3','三楼又卡纸了'],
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
    const page=term?.choice==='reading'?tr('Page 89 of the reading packet walks across the copier.',
      '读书会要读九十页附录。现在第八十九页长了两条腿。'):
      term?.result==='printer'?tr('Your advisor’s boarding pass walks off the copier.',
        '打印机又响了。上面有个小纸人在走路。'):
        tr('A discarded graduation form walks off the copier.','一张作废的毕业申请表被折成了小人，正在打印机上走路。');
    return view(page+'\n'+tr('Ari from the lab next door folded it into a robot. It takes a step with every copy. “Hold it a sec?”',
      '隔壁组的博一新生阿黎折了个小机器人。打印机一震，它就能迈步。“帮我扶一下？”'),{
      boots:[tr('Make boots from silver tape','用银色胶带粘双小靴子'),tr('Help Ari · Energy −3','陪阿黎试试 · 精力 −3')],
      nod:[tr('Fold a spring so it nods','折个纸弹簧，让它会点头'),tr('Learn a trick · Less stress','学个小把戏，减压')],
      pass:pass(),
    });
  }
  if(key==='botCredit') {
    const lead=boots?tr('Those silver boots make the campus paper.','你和阿黎做的纸人穿着银靴子上了校报。'):
      tr('Your nodding robot makes the campus paper.','会点头的纸人上了校报。');
    return view(lead+tr(' “PhD student solves bipedal motion.” They got your name right. All you can see of Ari is two fingers.',
      '标题是「我校博士攻克双足行走难题」。照片里是你的脸，下面是你的名字。真正折纸的阿黎，照片里只露出两根手指，名字也没写。'),{
      name:[tr('Ask the paper to credit Ari first','要求校报更正署名，阿黎排第一'),tr('Speak up · Energy −3','站出来说清楚 · 精力 −3')],
      film:[tr('Film Ari teaching us how to fold it','重拍折纸视频，请阿黎来教'),tr('Build a portfolio · Energy −6','攒作品 · 精力 −6')],
      pull:[tr('Ask the paper to pull the story','和阿黎一起请校报撤稿'),tr('Keep it private · Less stress','留作私人纪念，减压')],
    });
  }
  if(key==='botMove') {
    const news=local({
      name:['Ari sends a photo of a new name tag. For once they spelled it right.',
        '阿黎发来新工牌的照片。名字一次就印对了。'],
      film:['Someone at the science museum saw the folding tutorial.','科技馆的人刷到了你们拍的折纸教程。'],
      pull:['Ari sends a close-up of two signatures on a paper sole.','阿黎发来一张特写。纸脚底下，两个小小的签名。'],
    }[extra]) || (boots?tr('A familiar pair of silver boots lands in your inbox.','隔壁组的阿黎发来照片，是你俩一起做的纸人，还穿着那双银靴子。'):
      tr('Ari sends a video. A paper head nods over a cardboard box.','隔壁组的阿黎发来视频。你俩一起做的纸人装进了箱子，还在点头。'));
    return view(news+'\n'+tr('“I quit the PhD. I build exhibits now. Just filled in ‘Future plans’ without lying for the first time.” Ari has one last question. “What do we do with our robot?”',
      '“我退学了，去科技馆做展品。头一回填「未来计划」没撒谎。”阿黎还有件事想问。“咱俩那小东西怎么办？”'),{
      mail:[tr('Pack it up and mail it to Ari','把原件装箱寄给阿黎'),price(s,12)],
      teach:[tr('Teach Ari’s class to fold robots on video','视频连线，一起教孩子们折'),tr('Teaching +6 · Energy −6','教学 +6 · 精力 −6')],
      keep:[away?tr('Ask my old lab to keep the robot','请阿黎原来的同门保管纸人'):
        tr('Keep it in the lab for Ari','请组里替阿黎收好原件'),tr('Bring the lab together','拉近同门关系')],
    });
  }
  const route=prior.at(-1).choice;
  const opening=local({
    mail:['Opening day. The robot you mailed Ari has its own spotlight.','科技馆开幕直播。聚光灯下站着你寄给阿黎的小纸人。'],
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
    march:[tr('“Print one blank page. Watch.”','开动打印机，让纸人表演'),tr('Show them how the original walks','借打印机的震动演示')],
    parade:[tr('Start all thirty robots at once','让三十个纸人一起走'),tr('Run the museum demo','主持一场科学表演')],
    loan:[tr('Ask the lab to zoom in on the original','请同门给原件一个特写'),tr('Introduce the lab · Energy −3','连线实验室 · 精力 −3')],
    fold:[tr('Teach the kids to fold one on the spot','“手边有纸吗？”现场教一遍'),tr('Teaching +6 · Energy −4','教学 +6 · 精力 −4')],
  });
}

function tape(s,key,{prior,away},view) {
  const voice=prior[0]?.choice==='late';
  if(key==='tapeStop') {
    const lead=tr('It’s 12:07 a.m. You just made the Night Seven, the last bus home from lab.',
      '凌晨零点零七分，你刚出实验室。再晚两分钟就赶不上夜七路，得走回家了。');
    return view(lead+'\n'+tr('Mo, the driver, holds out a tape recorder. “City wants to cut this route. Says nobody rides it. I’m getting seven seconds of tape from each of you nobodies. Want in?”',
      '司机老莫递过一台录音机。“市里说这趟车没人坐，想砍掉。我想让他们听听乘客的声音。每人七秒，你也来一段？”'),{
      late:[tr('Record “I got out early today.”','对着话筒说“今天下班早”'),tr('Make Mo laugh · Less stress','逗老莫笑，减压')],
      bell:[tr('Record three rings of the stop bell','录三声下车铃'),tr('Stay anonymous · feel less alone','不用留人声 · 孤独感下降')],
      pass:pass(),
    });
  }
  if(key==='tapeCut') {
    const sound=voice?tr('The tape fills up on the sound of you laughing about getting out “early.”','A 面最后一声是你的笑。'):
      tr('Ding. Ding-ding. Your three notes finish Side A.','叮。叮叮。你的三声铃，正好录满 A 面。');
    return view(sound+'\n'+tr('Mo, the Night Seven driver, flips the tape. “The city wants to know who needs the night bus. Who else should we record?”',
      '夜七路司机老莫翻过磁带。“市里想知道谁要坐夜班车。还有一面，咱录谁？”'),{
      driver:[tr('Ask Mo how drivers get home','问老莫，开完末班车自己怎么回家'),tr('Hear Mo’s story','听听老莫的故事')],
      dawn:[tr('Record the bakery opening at dawn','去录清晨面包房开门的声音'),tr('Less stress · Energy −5','减压 · 精力 −5')],
      stops:[tr('Announce the stops in my hometown accent','用家乡话报一遍站名'),tr('Communication +3','表达 +3')],
    });
  }
  if(key==='tapeVote') {
    const lead=away?tr('Remember Mo, the driver on your old bus route? Mo sends a city notice.','你以前坐夜七路认识的司机老莫，发来一张停运公告。'):
      tr('Mo sends you a photo of a city notice.','夜七路要停运了。司机老莫把市里的统计发给你看。');
    const call=local({
      driver:['“I walk home after my shift. Guess I’m walking both ways now.”','他自己收班后得走路回家。'],
      dawn:['The bakery has put up a second copy.','面包房门口也贴了一份。'],
      stops:['Mo reads the notice out in your accent.','老莫学着你的口音念了一遍。'],
    }[prior.find(p=>p.key==='tapeCut')?.choice]);
    return view(lead+tr(' “Proposed cut. Night Seven. Average ridership 0.4 passengers.” ','“平均乘客数 0.4 人。”')+call+
      '\n'+tr('Is that per stop or per trip? The city left out the units. You have until tomorrow to appeal.',
        '是每站上车的人，还是整趟车的乘客？公告没写。明天是申诉的最后一天。'),{
      count:[tr('Check the data and add up all 53 stops','查原始数据，算一趟车 53 站共上了几人'),tr('Challenge the cut · Energy −7','争取保留线路 · 精力 −7')],
      voices:[tr('Play riders’ clips at the hearing with permission','征得同意，带乘客录音去听证会'),tr('Let the city hear from riders · Energy −4','让市里听听谁在坐车 · 精力 −4')],
      taxi:[tr('Skip the hearing and get Mo a cab home','放弃申诉，打车送老莫回家'),price(s,18)],
    });
  }
  const end=local({
    count:['It was 0.4 per stop. Your math saved the Friday night bus. Mo’s retiring and asks you to record the announcement for the library stop.',
      '你查出市里算的是每站人数，保住了周五的夜七路。老莫要退休了，想请你给图书馆站录句报站词。'],
    voices:['The city cut the bus. The library put your recordings in a listening booth. Mo wants your help collecting more riders’ stories.',
      '夜七路停了。图书馆把你带去听证会的录音放进了一个电话亭。老莫想请你帮忙征集老乘客的故事。'],
    taxi:['The city cut the bus. The folks who split Mo’s cab started a carpool called “0.4 of a person.” Two night shift workers still need a ride tonight.',
      '夜七路停运那晚，你叫的那辆车捎了好几个人。后来他们建了拼车群。今晚还有两位夜班工人没找到车。'],
  }[prior.at(-1).choice]);
  return view(end+'\n'+(voice?tr('Mo calls on the walk home. “Get out early again?” You check the time. 12:07 a.m.','老莫正走路回家，给你打来电话。“又这么早下班啊？”一看表，零点零七分。'):
    tr('Mo calls on the walk home. Three familiar taps. “Still up?”','电话里，老莫学着你的铃声敲了三下。“还没睡？我正走回家呢。”')),{
    announce:[tr('Record the library stop announcement','给图书馆站录报站词'),tr('A little public speaking','练练公开表达')],
    booth:[tr('Ask former riders to leave a message','录个问题，请老乘客留言'),tr('Collect passenger stories','听听老乘客的故事')],
    dispatch:[tr('Match two riders for tonight’s carpool','帮两个夜班的人拼个车'),tr('Meet the neighbors','帮邻居认识彼此')],
    wait:[tr('Pass and keep Mo company by phone','不接这件事，打电话陪老莫走回家'),tr('Stay up late · Energy −3','陪老莫走一程 · 精力 −3')],
  });
}

const pass=()=>[tr('Say no thanks and head home','婉拒，先回家'),tr('End this story · Energy +3','结束这条支线 · 精力 +3')];
const price=(s,n)=>'$'+n+(s.player.stats.money<n?tr(' · put the balance on my card',' · 不足部分刷卡'):'');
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
  tapeVote:['The city is checking ridership on the Night Seven.','市里要根据乘客人数决定夜七路的去留。'],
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
    booth:['The library sorts riders’ stories by stop. The last stop has 83 variations on “I fell asleep.”',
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
    tr('A voicemail from Mo. Ding. Ding-ding.','老莫留了条语音。叮。叮叮。');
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
