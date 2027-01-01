import { echoFacts, validEchoFacts } from './echoes.js';
import { totalMonths } from './horizon.js';

// The same hour in the same week, revisited over the course of the degree.
// Each passage reads the player's actual decision at the preceding table.
const option = (en,zh,effects,then,after) => ({label:[en,zh],effects,after:[then,after]});
// Pick the same local student who will send the Friday follow-up. Some
// readers first meet them in a chat, others at lunch. Old saves can lack both.
export function tableGuest(s) {
  const peers=(s?.peers||[]).filter(p=>p.status==='active' && (!p.schoolId || p.schoolId===s.program?.id));
  const last=s?.chatMessages?.findLast(m=>m.buddy);
  return peers.find(p=>p.id===s.story?.tablePeer) || peers.find(p=>p.id===last?.senderId) || peers[0];
}
function lunchNames(s) {
  const peer=tableGuest(s)?.name?.split(' ')[0];
  const pi=s?.advisor?.name?.split(' ').at(-1);
  return {en:peer||'Your classmate',zh:peer?peer+' ':'同学',prof:pi?'Prof. '+pi:'Your advisor',teacher:pi?pi+' 老师':'导师'};
}
export const fridays = [
  {
    due: () => true,
    text: (p,rent,s) => {
      const {en,zh,prof,teacher}=lunchNames(s);
      const food=rent
        ? [`Free pizza on the third floor. Four minutes later, the boxes are empty. ${en} tears the last slice in half. “Can I keep the mushrooms?”`,
          `群里说三楼有免费披萨。等你赶到，盒子全空了。${zh}把手里最后一块掰成两半。“蘑菇都归我，行吗？”`]
        : [`${en} swipes you into the dining hall. “They gave me ten guest passes at orientation. I have until midnight to make eight more friends.”`,
          `${zh}帮你刷了饭卡。“迎新送了十张请客券，今晚到期。吃完这顿，我还得再交八个朋友。”`];
      return [food[0]+`\n${prof} texts. “Could you come upstairs? I’ve got a project in mind for you.”`,
        food[1]+`\n${teacher}发来消息。“现在方便上楼吗？手里有个题，想听听你的看法。”`];
    },
    options:[
      option('“At one?” Have lunch first.', '约导师一点见，先吃午饭', {hope:3,peerBond:3,energy:2},
        'You make Friday lunch a recurring meeting. Ends, never. Nobody asks for minutes.',
        '你把「周五午饭」设成每周例会。结束日期翻到预计毕业那年，点了「永不」。'),
      option('Grab my notebook and meet my advisor', '拿上本子，上楼找导师', {trust:3,energy:-3,readiness:2},
        'Your advisor circles the first line in your notebook. “If we did this twice, would we get the same answer?”',
        '导师把你本子上的第一行圈了起来。“照这个办法做两次，结果会一样吗？”'),
    ],
  },
  {
    due: s => s.month>=4,
    text: (p,rent,s) => {
      const {en,zh}=lunchNames(s);
      return p[0]===0
        ? [`“Zoom in a bit?” You’re already at 400%. ${en} points with a fork. “That little bump on the right. Did you get it both times?”`,
          `“再放大点？”你已经把图拉到了 400%。${zh}拿叉子指着屏幕。“右边鼓出来那一小截，两次都有吗？”`]
        : [`Over lunch you copy your advisor’s question onto a napkin. “Would we get the same answer twice?”\n${en} flips it over. “Okay, draw me the second one.”`,
          `你把导师圈过的那句抄在餐巾纸上。“做两次，结果会一样吗？”\n${zh}把餐巾纸翻过来。“来，第二次的结果画给我看看。”`];
    },
    options:[
      option('Show my labmate the failed runs', '把失败的几次也翻出来', {energy:-3,peerBond:4,confidence:2},
        '“Can you send me that plot?” “Which one?” “The ugly one. The one where you spelled ‘time’ wrong.”',
        '“那张图能发我吗？”“哪张？”“就最丑那张。横轴把 time 拼成 tiem 的那张。”'),
      option('Try to solve it on my own first', '先不拿给同学看，自己查原因', {energy:-2,readiness:4},
        'Back upstairs you fill half a page with everything you’ve ruled out. You save the other half for the answer.',
        '回楼上，光是排除掉的原因就写了半页。下面半页先空着，等有了答案再填。'),
    ],
  },
  {
    due: s => s.month >= 12 || (s.month >= 7 && s.counts.accepted+s.counts.rejected>0),
    text: p => p[1] === 0
      ? ['A new student puts up slide three. Your plot, right down to “tiem” on the x-axis. The credit reads “Lab archive.” Both hands are gripping the clicker.',
        '新生组会讲到第三页。你的图，横轴上还是那个「tiem」。图注写着「组内资料」。新生两只手攥着翻页笔。']
      : ['At lunch a new student passes you a notebook. “Have you tried this? I’ve been stuck for a month.”\nYou could give them the page number in yours.',
        '新生趁午饭把笔记本递到你面前。“这条路你试过吗？我在这儿卡了一个月。”\n你连自己记在哪一页都记得。'],
    options:[
      option('Start a shared log and credit each person', '建共享文档，写清谁在何时试过', {energy:-2,confidence:3,academicCapital:2},
        'You put both your names on the first entry. Before lunch ends, a third name appears, followed by “Tried this in 2019. See tab 2.”',
        '第一条署了你俩的名。饭还没吃完，底下多了第三个名字，后面跟着一句“2019 年也试过，见表二”。'),
      option('Talk to the new student in private', '饭后私下和新生对笔记', {energy:-2,peerBond:3,hope:2},
        'The new student pulls up a folder called “failures.” Yours has the same name.',
        '新生点开一个叫「没用」的文件夹。你把电脑转过去，给对方看你那个同名文件夹。'),
    ],
  },
  {
    due: s => s.month>=24 || s.milestones.prelimAttempts>0,
    text: p => p[2] === 0
      ? ['The department wants the shared log in the recruitment video. There are forty names on it now. “Could you send us a headshot of the author?”', '系里想把那份共享文档拍进招生片。文件里有四十个署名。\n“麻烦发一下作者本人的近照。”']
      : ['The new student brings friends on Fridays, each with a question they were afraid to ask in lab meeting. Admissions wants to film a “typical Friday.” Are you free Tuesday morning?',
        '新生每周五都带朋友来，专聊组会上没敢问的事。招生办想拍一期「普通的周五」。问大家周二上午有没有空。'],
    options:[
      option('Agree to film if they pay for lunch', '同意拍摄，请系里包顿饭', {academicCapital:3,energy:-3},
        'The department approves one catered lunch. The photographer gets the first plate.', '批了一次工作餐。摄影师先吃。'),
      option('Send the camera crew to the wrong room', '故意报错教室，躲开摄像机', {hope:3,peerBond:3},
        'They use a slow pan of the empty classroom. The caption reads “Room to grow.”', '成片里有个空教室的长镜头。字幕缓缓浮现。\n「在这里，有无限可能。」'),
    ],
  },
  {
    due: s => s.month>=42 || s.milestones.proposal==='pass',
    text: p => p[3] === 0
      ? ['An applicant recognizes your table from the video. “Is there really food every Friday? I’m trying to work out if I can afford to come here.”',
        '来访的申请者认出了宣传片里的桌子。“真的每周五都管饭吗？我在算，来这儿读书，钱够不够用。”']
      : ['An applicant looking for the empty room from the video finds your table instead. “Can I ask you about the stipend? Without the tour guide?”',
        '来访的申请者在找宣传片里的空教室，找到了你们这桌。“能问问奖学金的事吗？等带队老师走了再说。”'],
    options:[
      option('Show them my monthly budget', '打开自己的记账表给对方看', {energy:-3,hope:3,peerBond:2},
        'You show them the rent. “Oh,” they say. Then they scroll sideways to the deposit. “Oh.”', '看到房租，对方“哦”了一声。表格往右一拉，还有押金。又“哦”了一声。'),
      option('Introduce them to the group and get back to work', '请同桌帮忙解答，回去写论文', {confidence:2,readiness:3},
        'The table agrees on a rent figure. By the time you reach the stairs, the applicant is asking why anyone would run the same study twice.',
        '一桌人先报了房租。你才走到楼梯口，申请者已经在问，怎么同一个实验要做两遍？'),
    ],
  },
];

export function fridayEnding(choices) {
  if (!choices?.length) return null;
  if (choices.length === fridays.length) return choices.at(-1) === 0
    ? ['Friday, 12:04. The applicant sends back your spreadsheet, updated for next year’s cohort. New column, “Cash you’ll need before the first paycheck.”',
      '周五 12:04，跟你算过房租的申请者把表格发了回来，给下一届用。多了一栏「第一笔工资到账前，手里得有多少钱」。']
    : ['The applicant sends you a solution to that first-year question. You type “No, because…” Halfway through lunch you delete the “No.”',
      '那位申请者发来你博一时那道题的解法。你回了句“不对吧”。午饭吃到一半，赶紧又发了句“等下”。'];
  return choices[0] === 0
    ? ['Your campus account closes. The Friday invitation still arrives at your personal address.', '校园账号注销了。私人邮箱里每周五还是会收到那张邀请。']
    : ['You find the old notebook in a box. Under the circle you’ve penciled in “Try it a third time.”', '你从箱子里翻出那个旧本子。导师画的圈底下，你拿铅笔补了一句「要不再试第三次」。'];
}

// On a later round of reviews, a specific observation from the lunch table
// can be spent once. It remains in the statement even if the draft is shelved.
export const marginalia = {
  robotics:['The robot slips on the seam between two floor tiles. Every single time.', '机器人每次都在同一道瓷砖缝上打滑。'],
  ml:['Change the random seed and the top two methods trade places.', '换个随机种子重跑，第一名和第二名就反过来了。'],
  systems:['The first request takes ten times as long. The rest hit the cache.', '第一次请求慢了十倍。后面几次快，全靠缓存。'],
  hci:['Two people gave up before the timer started. The average excludes them.', '有两个人在计时开始前就放弃了。平均值里没有他们。'],
  nlp:['The tokenizer split one name into six pieces. Most names took one.', '分词器把一个名字切成了六段。其他名字大多只占一段。'],
  theory:['The proof assumes you can get from A to B. What if the graph is disconnected?', '证明里说两点之间有条路。万一根本走不通呢？'],
};

const validMargin = (s,m) => m === undefined || (!!m && s.story.choices.length>=2 &&
  typeof m.projectId==='string' && Number.isInteger(m.attempt) && m.attempt>0 &&
  ['Rebuttal','Rejected'].includes(m.stage) && typeof m.met==='boolean' &&
  Object.hasOwn(marginalia,m.topic) &&
  s.projects.some(p=>p.id===m.projectId && p.submissionHistory?.length>=m.attempt));
const validChoices = choices => Array.isArray(choices) && choices.length <= fridays.length &&
  choices.every(n => n === 0 || n === 1);
const validRoute = route => ['rent','topic',null].includes(route);
const shortTitle = s => typeof s==='string' && s.length>0 && s.length<=120 && !/[<>{}\r\n]/.test(s);
const sourceTitle = s => shortTitle(s) && /[a-z]/i.test(s) && !/[\u4e00-\u9fff]/.test(s);
const pairedTitle = (en,zh) => sourceTitle(en) && shortTitle(zh) && /[\u4e00-\u9fff]/.test(zh);
const validEcho = e => e === undefined || (!!e && validRoute(e.route) && validChoices(e.choices) &&
  validEchoFacts(e.facts) && (e.titleZh===undefined || pairedTitle(e.title,e.titleZh)) &&
  (e.schoolId === null || (typeof e.schoolId === 'string' && e.schoolId.length <= 60)) &&
  Number.isInteger(e.accepted) && e.accepted >= 0 && typeof e.title === 'string' && e.title.length <= 500);

// Keep references to the original submissions. The envelope never stores a
// second outcome, and opening it doesn't advance a turn or reroll a review.
export const verdicts = new Set(['Accept','Award nomination','Oral','Spotlight','Reject','Desk Reject','Phase-One Reject']);
export const sealedPaper = s => !!s?.story?.mail && !s.story.mail.open;
export function paperLetters(s) {
  return (s.story?.mail?.letters || []).map(({id,attempt}) => {
    const project=s.projects.find(p=>p.id===id);
    return {project,attempt,file:project?.submissionHistory?.[attempt-1]};
  });
}
const validMail = (s,m) => m === undefined || (!!m && typeof m.open === 'boolean' &&
  Array.isArray(m.letters) && m.letters.length > 0 && m.letters.length <= s.projects.length &&
  m.letters.every(x=>typeof x?.id === 'string' && Number.isInteger(x.attempt) && x.attempt > 0) &&
  paperLetters(s).every(({file})=>verdicts.has(file?.outcome)));

// Keep one margin note from the immediately preceding attempt. Never copy a
// run, its older echoes, or its private conversations into the next autosave.
export function previousDraft(s) {
  if (s?.phase !== 'ending' || !s.ending || !Number.isInteger(s.seed) || (!s.drawn && !s.originalForm)) return null;
  const facts=echoFacts(s);
  // Only keep the heading. Two endings with the same id (e.g. master)
  // can have different titles, and the next life may use another language.
  const {title,pairs,i18nTitle}=s.ending;
  const names=pairs?.title;
  const paired=Array.isArray(names) && names.length===2 && names.includes(title) && pairedTitle(...names);
  const source=sourceTitle(i18nTitle?.s) ? i18nTitle.s : title;
  return {
    route: s.story?.route || null, choices: [...(s.story?.choices || [])],
    schoolId: s.story?.joined?.schoolId || s.program?.id || null,
    title: paired?names[0]:source, accepted: s.counts.accepted,
    ...(paired?{titleZh:names[1]}:{}),
    ...(facts?{facts}:{}),
  };
}

export const validStory = s => s.story === undefined || (!!s.story &&
  typeof s.story.active === 'boolean' && typeof s.story.fast === 'boolean' &&
  [undefined,'protect','work','off','highlights'].includes(s.story.policy) &&
  (s.story.tablePeer === undefined || (typeof s.story.tablePeer === 'string' && s.story.tablePeer.length <= 60)) &&
  (s.story.joined === undefined || (!!s.story.joined && typeof s.story.joined.schoolId==='string' && typeof s.story.joined.advisorId==='string')) &&
  (s.story.searchAfter === undefined || (Number.isInteger(s.story.searchAfter) && s.story.searchAfter >= 0 && s.story.searchAfter <= totalMonths(s))) &&
  (s.story.automatic === undefined || (Number.isInteger(s.story.automatic) && s.story.automatic >= 0 && s.story.automatic <= 40)) &&
  (s.story.autoFrom === undefined || (Number.isInteger(s.story.autoFrom) && s.story.autoFrom >= 0 && s.story.autoFrom <= s.history.length)) &&
  validRoute(s.story.route) && validEcho(s.story.echo) && Number.isInteger(s.story.from) &&
  validMail(s,s.story.mail) &&
  validMargin(s,s.story.margin) &&
  s.story.from >= 0 && s.story.from <= s.history.length &&
  Number.isInteger(s.story.lastFriday) && s.story.lastFriday >= -1 && s.story.lastFriday <= s.month &&
  validChoices(s.story.choices));
