import { pitchByTitle, pitchCards } from './topic-cards.js';

// The paper can have a punch line. The patent office wants a verb and
// something a machine can do. Each pair completes "Method and system for …".
export const inventionNames={
  'Small Models, Unreasonably Large Claims': ['finding the smallest model that still passes a test','筛选刚好通过测试的最小模型'],
  'Attention Is Not All We Had': ['identifying attention heads a model can do without','识别可删减的注意力头'],
  'Scaling Laws for Diminishing Returns': ['predicting when another GPU stops paying for itself','预测增购显卡何时不再划算'],
  'Emergent Behavior in a Model We Do Not Understand': ['detecting unplanned changes in model behavior','检测模型意外行为变化'],
  'Large Language Models Are Few-Shot Excuses': ['detecting stock explanations in generated text','识别生成文本中的套话'],
  'A Benchmark of Benchmarks': ['locating duplicate questions across test sets','识别不同测试集中的重复题目'],
  'Tokenization Considered Harmful, Again': ['flagging word breaks that change a sentence’s meaning','检测会改变句意的分词错误'],
  'Prompting Our Way Out of Evaluation': ['detecting answer leakage in prompts','检测提示词泄露答案'],
  'Eventually Consistent, Occasionally Correct': ['locating out-of-date replicas in a cluster','定位集群中的过期副本'],
  'A Distributed System With One Node': ['simulating network outages on a single computer','在单机上模拟网络中断'],
  'Zero-Copy, Some Regrets': ['tracing ownership of shared memory buffers','追踪共享缓冲区归属'],
  'Tail Latency and Other Personal Problems': ['tracing the slowest request in a batch','追踪一批请求中最慢的那一条'],
  'Towards a Bound on Our Expectations': ['estimating the upper limit on task throughput','估算任务吞吐量上限'],
  'A Nearly Tight Analysis of a Loose Idea': ['estimating the gap between a schedule and its best possible completion time','估算排期与最短工期之差'],
  'On the Hardness of Finishing': ['predicting how many new tasks the final task will generate','预测收尾工作会新增多少任务'],
  'Optimal Algorithms for a Problem We Invented': ['generating test cases with a known optimal solution','生成已知最优解的测试用例'],
  'A User Study of People Who Read the Instructions': ['measuring which steps users skip during setup','识别用户安装时跳过的步骤'],
  'Designing for Users Who Will Not Use It': ['identifying controls that no one uses','识别无人使用的界面控件'],
  'Twelve Participants and a Dream': ['detecting sample imbalance during participant recruitment','在招募受试者时检测样本偏差'],
  'Interfaces for the Chronically Interrupted': ['restoring a half-completed form after an interruption','在中断后恢复填到一半的表单'],
  'Sim-to-Real and Back Again': ['correcting a robot simulator using failed field trials','利用实测失败记录校准机器人仿真器'],
  'Grasping at Straws: A Manipulation Benchmark': ['measuring grip force on flexible objects','测量机械手抓取软物体时的力度'],
  'The Robot Worked Once': ['replaying the last successful robot motion','重放机器人上一次成功动作'],
  'Learning to Walk Before the Deadline': ['recovering a robot’s balance mid-stride','在迈步时恢复机器人平衡'],
  'A Small Note on a Large Problem': ['finding the smallest input that reproduces an error','查找能复现故障的最小输入'],
  'Preliminary Results, Permanent Caveats': ['attaching test conditions to exported results','将测试条件随结果一并导出'],
  'What We Found While Looking for Something Else': ['flagging unexpected patterns in experiment logs','在实验日志中标记异常模式'],
  'A Negative Result, Positively Framed': ['retrieving failed trials before repeating them','在重做实验前检索失败记录'],
  'What the Baseline Knew': ['detecting test examples a baseline has already seen','识别基线模型见过的测试样本'],
  'The Last Three Decimal Places': ['detecting ranking changes caused by rounding','检测四舍五入造成的排名变化'],
  'Ablating the Intern': ['tracing dependencies on manually labeled samples','追踪模型对人工标注样本的依赖'],
  'A Small Change to the Random Seed': ['measuring variation across repeated training runs','测量多次训练的结果波动'],
  'The Annotators Disagree': ['routing disputed labels to a third reader','将有争议的标注交给第三人复核'],
  'A Theory of the Missing Comma': ['detecting omitted punctuation in transcripts','检测转写稿遗漏的标点'],
  'Gold Labels in Pencil': ['tracking revisions to reference labels','追踪标准答案修改记录'],
  'A Very Short History of Long Context': ['recovering instructions buried in long documents','找回长文档中被遗漏的指令'],
  'Five Nines on a Tuesday': ['detecting service outages outside business hours','检测非工作时段的服务中断'],
  'A Queue of Length One': ['detecting stalled jobs in single-worker queues','识别单线程队列里卡住的任务'],
  'Please Do Not Unplug Node Three': ['predicting which services a disconnected node will take down','预测单个节点断电会影响哪些服务'],
  'Rebooting at Scale': ['scheduling restarts without taking a cluster offline','分批重启服务器以维持集群在线'],
  'The Constant We Hid': ['estimating the fixed cost of running an algorithm','估算算法运行的固定开销'],
  'A Counterexample in the Margin': ['generating boundary cases for automated rule checks','为规则校验生成边界案例'],
  'The Last Case of Lemma Four': ['identifying missing cases in a decision tree','识别决策树遗漏的分支'],
  'Almost Everywhere Except Here': ['locating regions where a prediction model fails','定位预测模型失效的区域'],
  'Where the Back Button Went': ['restoring a user’s last location after an interface update','在界面更新后恢复用户上次浏览的位置'],
  'The Checkbox Nobody Checked': ['detecting required checkboxes left blank','提示用户检查漏勾的必选项'],
  'In Search of Participant Thirteen': ['filling canceled study appointments from a waitlist','从候补名单中补招临时缺席的受试者'],
  'Are You Still There?': ['distinguishing a long pause from a lost connection','区分用户暂停操作与网络掉线'],
  'One Step Per Charge': ['estimating a robot’s remaining range on uneven ground','估算机器人在崎岖路面的剩余续航'],
  'On the Transferability of Carpet': ['adjusting a robot’s gait when the floor surface changes','根据地面材质调整机器人步态'],
  'Picking Up the Same Cup Twice': ['repeating a grasp after an object moves','在物体移位后再次抓取'],
  'Generalization to Other Tables': ['adjusting a robot arm to an unfamiliar work surface','让机械臂适应不同高度的工作台'],
  'A Footnote With Its Own Appendix': ['linking a reported number to its original calculation','将论文中的数值关联到原始计算过程'],
  'The Part We Left Out': ['identifying undocumented steps in a recorded procedure','识别操作记录中未写进文档的步骤'],
  'An Unexpected Control Group': ['matching comparison groups in historical records','利用历史记录匹配对照组'],
};

// Rewording a title doesn't give the university a second invention.
// The three cards describe what the office can actually file.
const applications={
  robotics:['detecting grasp failures by','检测','抓取失误'],
  ml:['tracking the accuracy of','监测','的准确率'],
  nlp:['identifying tone errors made by','识别','的语气误判'],
  systems:['locating delays in','定位','的延迟来源'],
  theory:['checking the validity of','验证','的有效性'],
  hci:['measuring task completion times for','测量','的操作耗时'],
};

export function inventionTopic(title) {
  if(typeof title!=='string') return;
  const key=title.replace(/ · Study \d+$/,'');
  if(Object.hasOwn(inventionNames,key)) return inventionNames[key];
  const pitch=pitchByTitle(key);
  if(!pitch) return;
  const [subject,issue,method]=pitchCards(pitch.topic,pitch.words);
  const [action,verb,result]=applications[pitch.topic];
  return [
    `${action} ${subject.name[0]} ${issue.when} using ${method.name[0]}`.toLowerCase(),
    `通过${method.name[1]}${verb}${issue.context}${subject.name[1]}${result}`,
  ];
}
