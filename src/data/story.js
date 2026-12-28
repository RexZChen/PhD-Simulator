import { echoFacts, validEchoFacts } from './echoes.js';

// The same hour in the same week, revisited over the course of the degree.
// Each passage reads the player's actual decision at the preceding table.
const option = (en,zh,effects,then,after) => ({label:[en,zh],effects,after:[then,after]});
export const fridays = [
  {
    due: () => true,
    text: (p, rent) => rent
      ? ['12:00 · Free pizza on the third floor.\n12:04 · Just the little plastic table left in the box. A student slides you half a slice. Your advisor texts, “In the building?”',
        '12:00　群里说三楼有免费披萨。\n12:04　盒里只剩那张塑料小桌子。同桌分了你半块。导师问，“在楼里吗？”']
      : ['The people you wrote a whole essay about working with are arguing over whether a hot dog is a sandwich. Someone pulls out a chair.\nA text from upstairs. “Got a minute?”',
        '文书里那群你仰慕已久的人，正在争热狗算不算三明治。有人给你拉开一把椅子。\n楼上发来消息。“现在有空吗？”'],
    options:[
      option('“At one.” Sit down with them.', '“一点可以。”坐下来吃饭。', {hope:3,peerBond:3,energy:2},
        'You put Friday lunch in the calendar as a weekly meeting. Nobody asks for minutes.', '你把周五午饭设成了每周例会。没人找你要纪要。'),
      option('Go upstairs. Bring a notebook.', '拿上本子，上楼找导师。', {trust:3,energy:-3,readiness:2},
        'Your advisor draws a box around a very good question. Downstairs, somebody has put a coat on your chair to save it.', '导师在页边框了个好问题。再下楼，椅子上搭了件外套，还替你占着座。'),
    ],
  },
  {
    due: s => s.month>=4,
    text: p => p[0] === 0
      ? ['“I think I got a result.”\n“Huge if true.” You zoom in to 400%.\n“Wait, go back. What’s that dot on the right?”',
        '“出大结果了吗？”\n你把图放大了。\n“……再放大点。等下，右边那个点怎么回事？”']
      : ['At lunch, someone turns a napkin round so you can read it. There’s the question your advisor boxed in your notebook. “Have you got anywhere with this?”', '饭吃到一半，同桌把餐巾纸转了个方向推给你。纸上写着导师在你本子上框的那个问题。“哎，你这个后来弄明白了吗？”'],
    options:[
      option('Bring the failed attempts to lunch.', '午饭时把失败记录带过去。', {energy:-3,peerBond:4,confidence:2},
        'Your phone makes a full lap of the table. “AirDrop me that one? The ugly one.”', '手机绕桌传了一圈。“刚才那张发我一下呗。对，就最丑的那张。”'),
      option('Keep the notes private until they make sense.', '等想明白了再拿出来。', {energy:-2,readiness:4},
        'Back upstairs you give the problem half a page. You leave the other half for the answer.', '回楼上，问题写了半页。下面半页先空着，等有了答案再填。'),
    ],
  },
  {
    due: s => s.month >= 12 || (s.month >= 7 && s.counts.accepted+s.counts.rejected>0),
    text: p => p[1] === 0
      ? ['A new student puts your plot on the screen. Same typo on the axis. The credit reads “Lab archive.” They’re gripping the clicker with both hands.', '新生组会讲到第三页。你的图，连横轴的拼写错误都在。图注写着“组内资料”。台上的人两只手攥着翻页笔。']
      : ['“Has anybody tried this before? I’ve lost a month on it.”\nYou know the page number in your notebook.', '“这条路以前有人试过吗？我在这儿卡了一个月了。”\n你连笔记本上是哪一页都记得。'],
    options:[
      option('Speak up. Put names and dates on the file.', '当场说清楚。把姓名和日期补上。', {energy:-2,confidence:3,academicCapital:2},
        'You start a shared log. The first entry has two names. Before lunch is over it has three.', '建了份共享文档，第一条先署了你俩的名。饭还没吃完，底下多了第三个名字。'),
      option('Talk privately after lunch.', '饭后单独聊聊。', {energy:-2,peerBond:3,hope:2},
        'You trade notes until the custodian folds up the other tables.', '你们交换笔记，一直聊到保洁员收起了其他桌子。'),
    ],
  },
  {
    due: s => s.month>=24 || s.milestones.prelimAttempts>0,
    text: p => p[2] === 0
      ? ['The department wants the shared log in the recruitment video. There are forty names on it now. “Could you send us a headshot of the author?”', '系里想把那份共享文档拍进招生片。文件里有四十个署名。\n“麻烦发一下作者本人的近照。”']
      : ['People bring the questions they didn’t dare ask in group meeting. Admissions would like to film a “typical Friday.” Are you all free Tuesday morning?', '大家攒了一周不敢在组会上问的问题，周五来这桌聊。招生办想拍一期「普通的周五」。问大家周二上午有没有空。'],
    options:[
      option('Invite the camera. Ask for a food budget.', '让他们拍。顺便申请餐费。', {academicCapital:3,energy:-3},
        'They approve one catered lunch. The photographer eats first.', '批了一次工作餐。摄影师先吃。'),
      option('Give them the wrong room number.', '给个错误的房间号。', {hope:3,peerBond:3},
        'They use a slow pan of the empty classroom. The caption reads “Room to grow.”', '成片里有个空教室的长镜头。字幕缓缓浮现。\n「在这里，有无限可能。」'),
    ],
  },
  {
    due: s => s.month>=42 || s.milestones.proposal==='pass',
    text: p => p[3] === 0
      ? ['A prospective student recognizes the table from the video. “Is there really food every Friday?”', '有个申请者认出了宣传片里的桌子。“真的每周五都有饭吗？”']
      : ['A prospective student has been looking for the empty room from the video. They find your table instead. “Do you have time?”', '有个申请者在找宣传片里的空教室，找到了你们这桌。“能聊一会儿吗？”'],
    options:[
      option('Pull up a chair. Get my budget out.', '挪个座，打开自己的记账表', {energy:-3,hope:3,peerBond:2},
        'You show them the rent. “Oh,” they say. Then they scroll sideways to the deposit. “Oh.”', '看到房租，对方“哦”了一声。表格往右一拉，还有押金。又“哦”了一声。'),
      option('Introduce them to everyone and go finish writing.', '介绍给大家，回去接着写。', {confidence:2,readiness:3},
        'As you leave, you hear someone ask the question you couldn’t answer in your first year.', '起身离开时，你听见有人问了你博一时答不上来的那个问题。'),
    ],
  },
];

export function fridayEnding(choices) {
  if (!choices?.length) return null;
  if (choices.length === fridays.length) return choices.at(-1) === 0
    ? ['Friday, 12:04. A photo from campus. The applicant you showed the spreadsheet to has a coat draped over the empty chair beside them.', '周五 12:04，群里发来一张照片。当年跟你算房租的那个人，正拿外套替人占座。']
    : ['Someone sends you a solution to that first-year question. You type “No, because…” and get halfway through lunch before you delete the “No.”', '有人发来博一那道题的解法。你回了句“不对吧”。午饭吃到一半，赶紧又发了句“等下”。'];
  return choices[0] === 0
    ? ['Your campus account closes. The Friday invitation still arrives at your personal address.', '校园账号注销了。私人邮箱里每周五还是会收到那张邀请。']
    : ['You find the old notebook in a box. Somebody wrote “Fridays at noon, if you’re around” inside the cover.', '你从箱子里翻出那个旧本子。扉页上有人写着“周五中午，有空就来”。'];
}

// On a later round of reviews, a specific observation from the lunch table
// can be spent once. It remains in the statement even if the draft is shelved.
export const marginalia = {
  robotics:['The robot slips on the seam between two floor tiles. Every single time.', '机器人每次都在同一道瓷砖缝上打滑。'],
  ml:['A different random seed reverses the order of the top two methods.', '换一颗随机种子，排在前两名的方法就对调了。'],
  systems:['The first request takes ten times as long. All the others hit the cache.', '第一次请求慢了十倍，之后每次都命中缓存。'],
  hci:['Two people gave up before the timer started. The average excludes them.', '有两个人在计时开始前就放弃了。平均值里没有他们。'],
  nlp:['The tokenizer split one name into six pieces. Most names took one.', '分词器把一个名字切成了六段。其他名字大多只占一段。'],
  theory:['The argument uses a path that need not exist when the graph is disconnected.', '这段论证用到了一条路径。图不连通时，它未必存在。'],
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
  (s.story.searchAfter === undefined || (Number.isInteger(s.story.searchAfter) && s.story.searchAfter >= 0 && s.story.searchAfter <= 72)) &&
  (s.story.automatic === undefined || (Number.isInteger(s.story.automatic) && s.story.automatic >= 0 && s.story.automatic <= 40)) &&
  (s.story.autoFrom === undefined || (Number.isInteger(s.story.autoFrom) && s.story.autoFrom >= 0 && s.story.autoFrom <= s.history.length)) &&
  validRoute(s.story.route) && validEcho(s.story.echo) && Number.isInteger(s.story.from) &&
  validMail(s,s.story.mail) &&
  validMargin(s,s.story.margin) &&
  s.story.from >= 0 && s.story.from <= s.history.length &&
  Number.isInteger(s.story.lastFriday) && s.story.lastFriday >= -1 && s.story.lastFriday <= s.month &&
  validChoices(s.story.choices));
