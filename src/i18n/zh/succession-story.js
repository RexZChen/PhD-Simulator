import { eventsG } from './events-g.js';

// Keep the existing choices while replacing claims the simulation has not earned yet.
export const successionStoryEvents = {
  advisor_retires: {
    title: '导师退休了，谁接着带你？',
    text: '{advisor}要退休了，递给你一张交接表。新导师的名字已经填好。你翻到背面，还是没找到谁来改你那篇论文。',
    choices: {
      coadvise: { text: '换新导师，也请原导师继续看稿', hint: '新导师正式接手，原导师未必有空',
        successText: '学校给你换了位导师。原导师也愿意继续读稿，每月留一个时段给你。要聊就提前约，不约也不会收到「今天怎么没来」。',
        failureText: '新导师接手了。原导师说，退休后不能保证定期见面。你重新打开那张讲课题背景的幻灯片，上一次用它还是博一。' },
      inherit_lab: { text: '接下课题和资料维护，换助研资助', hint: '交接期有津贴，免做助教，换新导师',
        result: '白纸黑字，交接期间发助研津贴，免做助教。你负责维护课题资料。你在协议上圈出了期限，拍照存进手机，文件名叫「到这天为止」。' },
      transfer: { text: '换本校导师，不接维护工作', hint: '继续做原来的研究，和新导师重新磨合',
        result: '新导师让你发来草稿和各项截止日期。你回了句“快做完了”。对方紧跟着问，“快，是周五还是明年？”' },
    },
  },
  advisor_industry: {
    ...eventsG.advisor_industry,
    choices: {
      ...eventsG.advisor_industry.choices,
      follow_intern: { text: '接受实习，暑假去导师的新公司', hint: '下个暑假带薪做研究，之前靠视频开会',
        result: '你接下了 {company} 的暑期实习。开始日期、工资、指导人都写得很清楚。指导人还是{advisor}。到六月之前，组会改在线上开。' },
      remote: { ...eventsG.advisor_industry.choices.remote,
        result: '你们约好减少见面，改开视频。新邀请上标了两个时区。上次发给导师的稿子，仍然在等回复。' },
    },
  },
  advisor_moves: {
    ...eventsG.advisor_moves,
    text: '{advisor}下个月要去另一所学校。那边给的启动经费更多。你问能不能一起去，导师把聘书翻到附件。\n\n已修的课和做过的研究都认。搬家费自理。',
    choices: {
      ...eventsG.advisor_moves.choices,
      move: { text: '下个月转学，跟导师一起搬', hint: '现在预付 $1,600 搬家费',
        result: '你签了转学协议，付好搬家费。同门也签了。拷完实验数据用了十二分钟。清理公共冰箱预计需要一周。' },
      stay_here: { text: '留在本校，让导师远程指导', hint: '不搬家，改开视频会，见面次数减少',
        result: '你保留了本校学籍和原来的住处。组会改成视频，次数也少了。你把进度文档放进会议邀请里，接着开始研究怎么把白板拍清楚。' },
    },
  },
  advisor_leaves: {
    title: '实验室要搬家了',
    text: '{advisor}接了另一所学校的聘书。你可以跟着转学，也可以留下换导师。\n\n导师的待遇写了三页。你的安排在最后一张附件上。',
    choices: {
      follow: { text: '下个月转学，跟导师一起搬', hint: '现在预付 $1,600 搬家费',
        result: '你和留下来的同门都签了转学协议。搬家费今天就要交。新津贴下个月到了才发，新房租也从那天开始算。' },
      stay: { text: '留在本校，换位导师', hint: '自己做主的事更多，师生关系从头磨合' },
    },
  },
  advisor_dies: {
    ...eventsG.advisor_dies,
    text: '早上七点四十，系主任发来邮件。一共四句话。第三句说，导师去世了。第四句是学校心理咨询中心的电话。\n\n十一点，大家照常到了组会的房间。有人带了点心。白板上还留着导师上周写的字。没人去拿板擦。',
    choices: {
      ...eventsG.advisor_dies.choices,
      committee: { ...eventsG.advisor_dies.choices.committee,
        successText: '两位委员答应轮流看稿，另一位老师接任导师。你把名字和下次见面的时间记在纸上。走到门口，又回头确认了一遍。',
        failureText: '系主任指定了新导师。大家还没缓过来，暂时没人能帮忙看稿。你新建一封邮件，试着从头介绍自己的课题。' },
      finish_it: { ...eventsG.advisor_dies.choices.finish_it,
        text: '换导师，接着写你们没写完的论文', hint: '消耗精力，改进写作，推进初稿',
        result: '你先写了致谢，再回头改摘要。作者栏里还留着导师的名字。今天只写了这么多。' },
    },
  },
};
export const successionStoryZh = {
  'A transfer is already arranged.': '你已经办过转学申请了。',
  'There is no time left to complete a transfer.': '剩余学期太短，来不及办完转学。',
  'Transfer arranged to {school}. Moving deposit: ${cost}. Arrival is next month; the new stipend and rent begin then.': '你将转去{school}，已预付搬家费 ${cost}。下个月报到，新津贴和新房租从那时算起。',
  'The transfer arrangement no longer matches your advisor or program. The move is cancelled and the ${cost} deposit is refunded.': '导师或项目变了，原来的转学安排已取消。预付的搬家费 ${cost} 已退回。',
  'Arrived at {school} with your advisor and lab. The new housing starts at ${rent} a month, with a ${stipend} gross monthly stipend and {months} months of RA support. Completed academic work and your continuing committee are preserved; your former cohort stays in touch remotely.': '你跟着实验室搬到了{school}。月租 ${rent}，税前月津贴 ${stipend}，助研资助共 {months} 个月。已修课程和研究成果都认，委员会成员不变。以后跟老同学约饭得开视频了。',
  'The departmental transfer funding guarantee has ended. Your regular teaching and funding rules apply again this month.': '转学时答应给的资助到期了。这个月起，按学校通常的规定领津贴、排助教班。',
  'Archived message · replies closed': '历史消息 · 已关闭回复',
  'The pending advisor read of “{title}” is closed. The draft is intact; send it to your new advisor when you are ready.': '原定的导师审稿取消了。《{title}》的草稿还在，改好可以发给新导师。',
  'Prof. {name} is now your advisor of record. Your completed milestones and paper authors stay as they were. Open requests from Prof. {old} are closed.': '从今天起，{name} 教授正式接手。已通过的考试和论文署名不变，{old} 教授布置但没做完的任务已取消。',
  'Could you send me your current draft and a list of deadlines? We can use our first meeting to work out what needs attention first.': '能把目前的草稿和截止日期列表发给我吗？第一次见面，我们先理一理哪些事情最急。',
  'Select an unfinished, editable paper to take this path.': '先选一篇还能改的稿子，才可以继续。',
  'You already have an internship arranged.': '你已经安排了一份实习。',
  'There is no full summer left before your funding ends.': '资助快到期了，剩下的时间不够做完一次暑期实习。',
  'Your advisor is off campus. Request a meeting in LabChat.': '导师现在不在本校，去 LabChat 约视频会吧。',
  'Message remote advisor': '联系远程导师',
  'withdrawn': '已撤销',
};
