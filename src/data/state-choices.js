// The choice on the transcript is still the concrete action (e.g. ask for
// a rehearsal). A special records how the student managed to pull it off.
// Each is a one-off. The base action keeps its regular cost and deadlines.
export const thresholds={health:40,energy:22,stress:70,advisor:40};
export const specialMoves={
  borrowedLab:{
    kind:'labLoop',base:'check',stat:'visibility',min:50,
    label:['Borrow another lab’s rig','去隔壁组借台机器'], trade:['Full study · Progress +8','全套实验 · 进度 +8'],
    effects:{progress:8},
    note:['“You’re the one who made that poster!” The server has a waiting list. You’re now above your PI.',
      '“你就是会上讲那张海报的？”隔壁组把你加进了服务器队列。排在你导师前面。'],
  },
  piScript:{
    kind:'labLoop',base:'check',stat:'advisor',min:65,
    label:['Ask for the PI’s old code','找导师要当年的代码'],trade:['Full study · Evidence +5','全套实验 · 证据 +5'],
    effects:{evidence:5},
    note:['Your PI sends a working script. The comments are mostly apologies to a postdoc named Dan.',
      '导师发来一个能跑的脚本。注释里一共三行代码，剩下的都在给当年的博后道歉。'],
  },
  hallway:{
    kind:'review',base:'careful',stat:'visibility',min:45,
    label:['Ask a rival to proofread','找同行挑回信的刺'],trade:['Full reply · Energy −10 · Stress ↓','逐条回 · 精力 −10 · 压力 ↓'],
    effects:{stress:-8,hope:4},
    note:['A rival circles “as we already explained.” You delete four words and possibly save a career.',
      '同行圈出“正如我们已经说过的”。你按了退格键。职业生涯得以续费。'],
  },
  buddyRead:{
    kind:'review',base:'weakest',stat:'stress',min:70,
    label:['Read it with a friend','拉朋友一起读最低分'],trade:['One reply · Energy −6 · Stress ↓','只回一位 · 精力 −6 · 压力 ↓'],
    effects:{stress:-10,hope:5},
    note:['“That’s a comment on the paper. You’re not Figure 3.” You finish the reply together.',
      '“他说图三看不懂。你又不是图三。”你俩把最低分那条回完了。'],
  },
  plusOne:{
    kind:'nextPaper',base:'replicate',stat:'hope',min:85,
    label:['Host a rerun party','组个复现局，大家带菜'],trade:['Repeat it · Health −4 · Energy −3 · Stress ↓','复现 · 健康 −4 · 精力 −3 · 压力 ↓'],
    effects:{stress:-12,energy:6},
    note:['Three people bring laptops, one brings a casserole. Only the bug survives the night.',
      '三人带电脑，一人带锅。饭吃了两轮，错误复现了六轮。'],
  },
  officeCopy:{
    kind:'fund',base:'help',stat:'advisor',min:60,
    label:['Ask the PI for last year’s winning draft','借导师中标的本子来改'],trade:['Write the grant · Energy −8','帮写基金 · 精力 −8'],
    effects:{energy:6},
    note:['Your PI shares a funded proposal. “Transformative” is already in there nine times. You finish early.',
      '导师发来上次中标的申请书。“颠覆性”已经写好了九处。今晚能早走。'],
  },
  indexCard:{
    kind:'defenseTalk',key:'ask',base:'listen',stat:'advisor',max:39,
    label:['Read my question off a sticky note','照着小抄问好论文的标准'],trade:['Trust ↑ · Stress ↓','攒信任 · 减压'],
    effects:{stress:-5},
    note:['You read “What counts as a good paper?” You manage to stop before “pause for answer.”',
      '你念完“什么样的论文算好论文”，及时刹住了。下一行写着“闭嘴，等他回答”。'],
  },
  calendar:{
    kind:'defenseTalk',key:'ask',base:'date',stat:'advisor',min:60,
    label:['Put the follow-up on the PI’s calendar','直接把下次会约进导师日历'],trade:['Meet sooner · No energy cost','早点再谈 · 不耗精力'],
    effects:{energy:3},
    note:['Your PI accepts a meeting called “Graduation.” You screenshot the notification before they can rename it.',
      '导师接受了名叫“毕业”的日程邀请。趁导师还没改名，你赶紧截了个图。'],
  },
  mockPanel:{
    kind:'proposalTalk',key:'ask',base:'rehearse',stat:'visibility',min:50,
    label:['Recruit a terrifying mock panel','请同行来场高压模拟考'],trade:['Mock exam · Extra prep +5','模拟考 · 额外备考 +5'],
    effects:{readiness:5},
    note:['The first volunteer starts with “This is more of a comment.” Perfect. Exactly like the real thing.',
      '第一位志愿者说“我提个建议，算不上问题”，然后讲了十二分钟。还原度满分。'],
  },
  footnotes:{
    kind:'defenseTalk',key:'proof',base:'outline',stat:'stress',max:25,
    label:['Bring a one-page map of the papers','把几篇论文画成一张图'],trade:['Bring the outline · Extra prep +4','带大纲去谈 · 备考 +4'],
    effects:{readiness:4},
    note:['You fit the dissertation on one page. Your PI prints it, points at a blank corner and asks what goes there.',
      '你把整本论文画在一页纸上。导师打印出来，指着右下角的留白问“这块打算做什么？”'],
  },
};

export function validSpecial(s,p,index) {
  if(p.special===undefined && p.nerves===undefined) return true;
  const {vitalsFrom,pages}=s.journey;
  if(vitalsFrom==null || index<vitalsFrom || p.phase!=='playing') return false;
  if(p.nerves!==undefined && !(p.nerves===true && p.special!=='indexCard' && (
    p.kind==='meeting' && p.choice!=='decline' || p.kind==='event' && p.key.startsWith('meet_') ||
    p.kind==='defenseTalk' && p.choice!=='witness' ||
    p.kind==='proposalTalk' && p.choice!=='chair' && p.key!=='clinic'))) return false;
  if(p.special===undefined) return true;
  if(typeof p.special!=='string' || !Object.hasOwn(specialMoves,p.special)) return false;
  const move=specialMoves[p.special];
  return p.kind===move.kind && (!move.key || p.key===move.key) && p.choice===move.base &&
    pages.findIndex(q=>q?.special===p.special)===index;
}
