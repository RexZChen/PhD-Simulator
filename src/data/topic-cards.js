// The order of these cards is part of the save format. A bookmark holds three
// indices and a title style, never prose, translated text or a running clock.
const subject=(en,zh,detail,note)=>({name:[en,zh],hint:[detail,note]});
// What fits on a card is often not what a writer would put in a sentence.
const context={
  午后逆光:'午后逆光下',表面湿滑:'物体表面湿滑时',镜头抖动:'镜头抖动时',杂物遮挡:'有杂物遮挡时',
  随机种子:'不同随机种子下',标签错标:'训练标签出错时',小样本:'样本稀缺时',数据漂移:'数据漂移后',
  反讽语境:'反讽语境下',上下文缺失:'缺少上下文时',多语混用:'多种语言混用时',表情符号:'文本含有表情符号时',
  流量突增:'流量突增时',网络中断:'网络中断后',客户端卡顿:'客户端卡顿时',冷启动:'冷启动时',
  删边:'删去一条边后',边权相同:'多条边权重相同时',顶点重编号:'顶点重新编号后',新增一条边:'多加一条边后',
  快捷键:'使用快捷键时',小屏显示:'小屏幕上',频繁打断:'用户频繁被打断时',读屏软件:'开启读屏软件后',
};
const problem=(when,zh,hook,pun,doubt,worry)=>({
  name:[when.replace(/^(under|with|on|in|during|after|at|across|without) /,''),zh],
  when, context:context[zh], hint:[hook,pun], doubt:[doubt,worry],
});
const method=(en,zh,detail,note,gain)=>({...subject(en,zh,detail,note),gain});

export const topicsForPitch={
  robotics:{
    objects:[
      subject('Robot Arms','机械臂','Pick up a mug','端起杯子'),
      subject('Soft Grippers','软体夹爪','Hold a raw egg','夹起生鸡蛋'),
      subject('Warehouse Robots','仓储机器人','Sort parcels','把快递分好类'),
      subject('Kitchen Robots','厨房机器人','Pass the salt','把盐递过来'),
    ],
    problems:[
      problem('in Afternoon Glare','午后逆光','Four O’Clock Drop','四点准摔','Did I just submit a paper on the weather in our lab?','我是不是写了篇实验室的天气预报？'),
      problem('with Wet Surfaces','表面湿滑','No Towels Allowed','擦干算作弊','Did we dry the test set with a paper towel?','测试那一批，谁拿纸巾擦过？'),
      problem('under Camera Shake','镜头抖动','Hold Still, Please','别动，拍着呢','How many shaky clips did I mark “bad footage”?','我删掉的「废片」，不就是镜头抖的那几段吗？'),
      problem('in Clutter','杂物遮挡','Some Assembly Required','桌上哪有空位','Did I move the box out of the way before pressing Record?','按录像之前，我是不是顺手把纸盒挪开了？'),
    ],
    methods:[
      method('Slow-Motion Studies','慢动作分析','Replay frame by frame','慢放录像，找出失手的那一帧','evidence'),
      method('Repeatability Trials','重复抓取实验','Run 100 attempts','同一动作做一百次','reproducibility'),
      method('Sensor Audits','传感器校验','Compare grip and video','对照握力和画面','technicalDepth'),
      method('Blind Trials','盲测','Let a labmate set up','让同门偷偷布置现场','novelty'),
    ],
    ask:['Can','Hold On','能抓稳吗'],
  },
  ml:{
    objects:[
      subject('Small Models','小模型','Fit on one GPU','只占一张显卡'),
      subject('Image Classifiers','图像分类器','Tell cats from dogs','区分猫狗'),
      subject('Ensembles','集成模型','Let models vote','让模型投票'),
      subject('Recommenders','推荐模型','Predict the next click','猜下一次点击'),
    ],
    problems:[
      problem('across Random Seeds','随机种子','Best of Twenty','二十次里挑一次','Why did I name one run “real” and the others “tmp”?','为什么只有一次叫「正式」，另外十九次都叫「临时」？'),
      problem('with Noisy Labels','标签错标','Who Labeled This?','谁标的？','Was the answer key wrong, or did I just dislike the answer?','真是标签错了，还是我不喜欢那个答案？'),
      problem('with Tiny Datasets','小样本','All Twelve Examples','样本全家福','Could I identify every test example by its filename?','测试集小到看文件名我都能背出答案了吧？'),
      problem('under Data Drift','数据漂移','Worked Last Tuesday','周二还好好的','Did we test on next month’s data or another copy of last month?','标着下个月的数据，怎么和上个月一模一样？'),
    ],
    methods:[
      method('Error Audits','错例分析','Read the misses','翻完所有错题','evidence'),
      method('Replication Studies','复现实验','Rerun the whole pipeline','从原始数据重跑','reproducibility'),
      method('Ablation Tests','消融实验','Remove one part at a time','每次拆掉一个组件','technicalDepth'),
      method('Blind Comparisons','盲测对比','Hide the model names','把模型名字遮住','novelty'),
    ],
    ask:['Do','Still Win','还能赢吗'],
  },
  nlp:{
    objects:[
      subject('Sentiment Models','情感模型','Is “fine” good?','“挺好”是夸人吗'),
      subject('Chatbots','聊天机器人','Reply to a complaint','回复投诉'),
      subject('Translation Tools','翻译工具','Translate a joke','翻译冷笑话'),
      subject('Review Summarizers','评论摘要模型','Sum up the complaints','一句话总结差评'),
    ],
    problems:[
      problem('with Sarcasm','反讽语境','Great Job, Really','你可真行','Did I just take “an ambitious submission” as a compliment?','“选题很有野心”这句，我当时是不是标了好评？'),
      problem('without Context','上下文缺失','Reply All','只看最后一句','They only quoted half my sentence. Is this how my dataset feels?','评审只引了半句。原来被我截掉后半句的人是这种感觉。'),
      problem('with Mixed Languages','多语混用','Lost in Office Hours','能不能说人话','Did the “English only” filter remove half our examples?','那行「仅保留英文」的代码，我关了没？'),
      problem('with Emoji','表情符号','Noted, Thanks','微笑着收到','Did the PDF turn every smile into the same empty box?','导出 PDF 之后，那几种微笑是不是都变成了方框？'),
    ],
    methods:[
      method('Human Evaluations','人工评测','Ask two readers','找两人分别打分','evidence'),
      method('Annotation Audits','标注复核','Check the disputed labels','重看有争议的标签','reproducibility'),
      method('Minimal Pair Tests','最小对比实验','Change a single word','每次只换一个词','technicalDepth'),
      method('Blind Reader Studies','读者盲测','Hide who wrote it','不告诉读者是谁写的','novelty'),
    ],
    ask:['Can','Read Tone','听得懂语气吗'],
  },
systems:{
    objects:[
      subject('Web Servers','网站服务器','Load the first page','打开首页'),
      subject('Request Queues','请求队列','Choose who goes first','决定谁先排队'),
      subject('Caches','缓存系统','Reuse old results','复用上次的结果'),
      subject('Cloud Databases','云数据库','Look up one record','查一条记录'),
    ],
    problems:[
      problem('under Bursty Traffic','流量突增','Please Hold','请稍候','Did we stop the clock before the last request got back?','最后一个请求回来之前，我是不是就停表了？'),
      problem('during Network Outages','网络中断','Still Connecting','还在重连','Were the missing requests counted as zero milliseconds?','没回来的请求，被我算成零毫秒了吗？'),
      problem('with Slow Clients','客户端卡顿','Works on Campus','校内访问正常','Did I measure latency on the machine next to the server?','我是不是就坐在服务器旁边测的延迟？'),
      problem('during Cold Starts','冷启动','First One’s on Us','第一次不算','“Discard the first run.” Who wrote that line?','“丢弃第一次运行结果。”这行代码谁写的？'),
    ],
    methods:[
      method('Trace Analyses','请求追踪分析','Follow one slow request','跟着最慢的请求跑','evidence'),
      method('Replay Tests','流量回放实验','Replay yesterday’s traffic','重放昨天的流量','reproducibility'),
      method('Load Tests','压力测试','Add users until it breaks','加人加到崩溃','technicalDepth'),
      method('Live Trials','在线实验','Test on the lab website','拿组里的网站试','novelty'),
    ],
    ask:['Can','Keep Up','还跟得上吗'],
  },
  theory:{
    objects:[
      subject('Graph Coloring Rules','图着色规则','Keep neighbors distinct','相邻的点涂不同颜色'),
      subject('Matching Algorithms','匹配算法','Pair up the vertices','两两配对'),
      subject('Path Finders','寻路算法','Connect two points','连通两个点'),
      subject('Graph Partitions','图划分方案','Split into groups','把点分成几组'),
    ],
    problems:[
      problem('after Edge Deletion','删边','Where Did It Go?','少了一条边','The figure still has one more edge than the proof. Which is right?','图上比证明多一条边，到底谁对？'),
      problem('with Tied Weights','边权相同','After You','你先请','Does picking the other tied edge change the answer?','同样重的两条边，换另一条会怎样？'),
      problem('under Relabeling','顶点重编号','It Was Vertex Two','原来是二号','Was the proof about the graph or how I numbered it?','我证明的到底是图的性质，还是我编号的习惯？'),
      problem('with One Extra Edge','新增一条边','Plus One','就加一条','Would one extra edge invalidate the whole appendix?','再添一条边，整份附录是不是都得重写？'),
    ],
    methods:[
      method('Small-Graph Tests','小图实验','Start with four dots','先画四个点','evidence'),
      method('Case Studies','分情况分析','List each possible case','列出每一种情况','reproducibility'),
      method('Worst-Case Analyses','最坏情况分析','Find the worst input','找最难处理的图','technicalDepth'),
      method('Counterexample Studies','反例分析','Try to break your claim','试着推翻自己的结论','novelty'),
    ],
    ask:['Do','Still Work','还成立吗'],
  },
  hci:{
    objects:[
      subject('Checkout Forms','结账表单','Buy one item','买一件东西'),
      subject('Search Boxes','搜索框','Find a paper','找一篇论文'),
      subject('Booking Screens','预约界面','Book a room','订一间会议室'),
      subject('Survey Tools','问卷工具','Submit a response','交一份问卷'),
    ],
    problems:[
      problem('with Keyboard Shortcuts','快捷键','Just Hit Enter','按回车就行','Did we time the whole task or just the last keystroke?','我们计的是整个任务，还是最后那一下回车？'),
      problem('on Small Screens','小屏显示','Below the Fold','再往下划一点','Did they find the button because they saw me scroll?','他们找到按钮，是不是看见我往下划了？'),
      problem('during Interruptions','频繁打断','One Quick Question','打断一下','Did we count my reminder to ignore interruptions?','我提醒他们别理干扰，那句提醒也算一次干扰吗？'),
      problem('with Screen Readers','读屏软件','Button, Button, Button','按钮、按钮、按钮','Does the screen reader still say “button” four times in a row?','读屏软件现在还连念四次“按钮”吗？'),
    ],
    methods:[
      method('Usability Tests','可用性测试','Watch a real user','看真人操作','evidence'),
      method('Session Replays','操作回放分析','Replay every click','回看每一次点击','reproducibility'),
      method('Timing Studies','计时实验','Time each step','分步计时','technicalDepth'),
      method('Field Studies','实地研究','Leave the lab','去现场看看','novelty'),
    ],
    ask:['Do','Save Time','能省时间吗'],
  },
};

export const pitchStyles=[
  {label:['Lead with the method','讲方法'],delta:{writingQuality:3}},
  {label:['Ask a question','提问题'],delta:{evidence:3}},
  {label:['Sneak in a joke','留个梗'],delta:{novelty:3,hype:3}},
];

export const validPitch=code=>typeof code==='string' && /^[0-3]{3}[0-2]$/.test(code);

export function pitchCards(topic,words) {
  const {objects,problems,methods}=topicsForPitch[topic];
  return [objects[words[0]],problems[words[1]],methods[words[2]]];
}

export function pitchTitle(topic,code) {
  const [subject,issue,method]=pitchCards(topic,code);
  const [what,who]=subject.name,[how,via]=method.name,when=issue.context;
  if(code[3]==='1') {
    const [aux,verb,q]=topicsForPitch[topic].ask;
    return [
      `${aux} ${what} ${verb} ${issue.when}? Evidence from ${how}`,
      `${when}，${who}${q}？一项${via}`,
    ];
  }
  if(code[3]==='2') {
    const [hook,pun]=issue.hint;
    return [
      hook+(hook.endsWith('?')?' ':' — ')+how+' of '+what+' '+issue.when,
      pun+'——'+when+who+'的'+via,
    ];
  }
  return [
    `Evaluating ${what} ${issue.when} via ${how}`,
    `用${via}评估${when}的${who}`,
  ];
}

export function pitchGain(topic,code) {
  const method=topicsForPitch[topic].methods[code[2]];
  const gain={ [method.gain]:4 };
  for(const [key,n] of Object.entries(pitchStyles[code[3]].delta)) gain[key]=(gain[key]||0)+n;
  return gain;
}

// The original title remains the canonical string on the manuscript. A second
// study with the same title gets the same suffix as other repeat projects.
export function proposedTitle(s,code) {
  const [title]=pitchTitle(s.player.profile.topic,code);
  return s.projects.some(p=>p.title===title)?title+' · Study '+(s.projects.length+1):title;
}

// Patent disclosures and older book entries remember the title, not a
// project ID. Only recognize an exact title and an optional study number.
let titles;
export function pitchByTitle(title) {
  if(typeof title!=='string') return;
  if(!titles) {
    titles=new Map();
    for(const topic of Object.keys(topicsForPitch)) {
      for(let i=0;i<64;i++) {
        const words=i.toString(4).padStart(3,'0');
        for(const n of pitchStyles.keys()) {
          const [name,zh]=pitchTitle(topic,words+n);
          titles.set(name,{topic,words,zh});
        }
      }
    }
  }
  return titles.get(title.replace(/ · Study \d+$/,''));
}

export function chinesePitch(title) {
  const name=pitchByTitle(title)?.zh;
  if(!name) return;
  const suffix=title.match(/ · Study (\d+)$/);
  return suffix?name+' · 研究 '+suffix[1]:name;
}
