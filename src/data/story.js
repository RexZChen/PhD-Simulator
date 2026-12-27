// The same hour in the same week, revisited over the course of the degree.
// Each passage reads the player's actual decision at the preceding table.
const option = (en,zh,effects,then,after) => ({label:[en,zh],effects,after:[then,after]});
export const fridays = [
  {
    due: () => true,
    text: (p, rent) => rent
      ? ['You picked schools with rent in mind. On Friday, the free lunch is gone by 12:04. Two students have saved a seat for you. Your advisor just asked if you’re free.',
        '选校时你算过房租。周五中午十二点零四分，免费午餐就没了。两个同学给你留了个座，导师刚好发来一句“有空吗”。']
      : ['The statement said you wanted to work with these people. At noon on Friday two students save you a seat. Your advisor just asked if you’re free.',
        '文书里写着，你想跟这里的人一起做研究。周五中午，两个同学给你留了个座，导师刚好发来一句“有空吗”。'],
    options:[
      option('“At one.” Sit down with them.', '“一点可以。”坐下来吃饭。', {hope:3,peerBond:3,energy:2},
        'You put Friday lunch in the calendar as a weekly meeting. Nobody asks for minutes.', '你把周五午饭设成了每周例会。没人找你要纪要。'),
      option('Go upstairs. Bring a notebook.', '拿上本子，上楼找导师。', {trust:3,energy:-3,readiness:2},
        'One useful question in the margin. When you get back, your chair is still empty.', '页边多了个有用的问题。回来时，那把椅子还是空的。'),
    ],
  },
  {
    due: s => s.month>=4,
    text: p => p[0] === 0
      ? ['The Friday table has grown to six. Someone asks a basic question about your project. You realize you can’t answer it.', '周五的饭桌坐了六个人。有人问了个关于你课题的基础问题。你发现自己答不上来。']
      : ['Someone slides a printout under your office door. It’s the question from your notebook. A student at the Friday table is stuck on it too.', '有人从办公室门缝塞进一张打印纸。正是你本子上那个问题。周五那桌有个同学也卡在了这里。'],
    options:[
      option('Bring the failed attempts to lunch.', '午饭时把失败记录带过去。', {energy:-3,peerBond:4,confidence:2},
        'Your ugliest plot gets passed around on a phone. Someone asks for a copy.', '最难看的那张图在一部手机上传了一圈。有人找你要了原图。'),
      option('Keep the notes private until they make sense.', '等想明白了再拿出来。', {energy:-2,readiness:4},
        'You work alone and finally write down what you don’t know. It takes half a page.', '你一个人把没弄明白的地方写了下来。半页纸就写完了。'),
    ],
  },
  {
    due: s => s.month >= 12 || (s.month >= 7 && s.counts.accepted+s.counts.rejected>0),
    text: p => p[1] === 0
      ? ['Your plot appears on a new student’s slide, credited to “the lab.” They look as nervous as you felt on that first Friday.', '新生的幻灯片上出现了你的图，来源写着“本实验室”。对方看上去和你刚来那个周五一样紧张。']
      : ['A new student spends a month on the dead end in your private notes. They ask at lunch if anyone has tried it before.', '新生在你笔记里那条死路上花了一个月。吃饭时，对方问有没有人试过这条路。'],
    options:[
      option('Speak up. Put names and dates on the file.', '当场说清楚。把姓名和日期补上。', {energy:-2,confidence:3,academicCapital:2},
        'A shared document begins with two names. Then somebody adds a third.', '共享文档上先写了两个人的名字。接着有人补了第三个。'),
      option('Talk privately after lunch.', '饭后单独聊聊。', {energy:-2,peerBond:3,hope:2},
        'You trade notes until the custodian folds up the other tables.', '你们交换笔记，一直聊到保洁员收起了其他桌子。'),
    ],
  },
  {
    due: s => s.month>=24 || s.milestones.prelimAttempts>0,
    text: p => p[2] === 0
      ? ['The shared document now has forty names. The department asks to feature it in a recruitment video. They want one person in the shot.', '共享文档已经有四十个署名。系里想拍进招生宣传片，镜头里只要一个人。']
      : ['People have started coming to lunch with questions they’re afraid to ask in meetings. The department would like to film a “typical Friday.”', '大家开始在饭桌上问那些组会上不敢问的问题。系里想来拍一个“普通的周五”。'],
    options:[
      option('Invite the camera. Ask for a food budget.', '让他们拍。顺便申请餐费。', {academicCapital:3,energy:-3},
        'They approve one catered lunch. The photographer eats first.', '批了一次工作餐。摄影师先吃。'),
      option('Give them the wrong room number.', '给个错误的房间号。', {hope:3,peerBond:3},
        'The video features an empty seminar room. It wins a small award for lighting.', '宣传片拍了间空教室。拿了个小小的灯光奖。'),
    ],
  },
  {
    due: s => s.month>=42 || s.milestones.proposal==='pass',
    text: p => p[3] === 0
      ? ['A prospective student recognizes the table from the video. “Is there really food every Friday?”', '有个申请者认出了宣传片里的桌子。“真的每周五都有饭吗？”']
      : ['A prospective student has been looking for the empty room from the video. They find your table instead. “Do you have time?”', '有个申请者在找宣传片里的空教室，找到了你们这桌。“能聊一会儿吗？”'],
    options:[
      option('Pull up a chair. Tell them what it costs.', '拉把椅子，说说真实的代价。', {energy:-3,hope:3,peerBond:2},
        'You show them the rent column first. It’s the first time anyone has.', '你先给对方看了房租那一栏。这还是头一次有人给对方看。'),
      option('Introduce them to everyone and go finish writing.', '介绍给大家，回去接着写。', {confidence:2,readiness:3},
        'As you leave, you hear someone ask the question you couldn’t answer in your first year.', '起身离开时，你听见有人问了你博一时答不上来的那个问题。'),
    ],
  },
];

export function fridayEnding(choices) {
  if (!choices?.length) return null;
  if (choices.length === fridays.length) return choices.at(-1) === 0
    ? ['A photograph arrives on a Friday. The applicant is at the table, pulling out a chair for someone just outside the frame.', '一个周五，你收到一张照片。那位申请者坐在桌旁，正为镜头外的人拉开椅子。']
    : ['Someone sends you the answer to that first-year question. It’s wrong. You write back. Lunch runs long again.', '有人发来博一那个问题的答案。答错了。你回了消息。这顿午饭又吃了很久。'];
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
const validEcho = e => e === undefined || (!!e && validRoute(e.route) && validChoices(e.choices) &&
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
  return {
    route: s.story?.route || null, choices: [...(s.story?.choices || [])],
    schoolId: s.story?.joined?.schoolId || s.program?.id || null,
    title: s.ending.title, accepted: s.counts.accepted,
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
