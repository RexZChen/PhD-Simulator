export const asksStoryZh = {
  after_reject: {
    name: '问导师这篇拒稿该怎么改',
    desc: '先选一篇被拒的论文。每次拒稿能拿到一次有用的建议。导师这次没帮上忙，可以再问。',
    success: { text: ['导师在评语旁边写了两行字。“这里补对照。这里重写。”你第一次觉得审稿人的三页长信其实能看懂。'] },
    failure: { text: ['“二号审稿人错了。”导师把笔盖扣上。你心里痛快了，改稿计划还一个字没写。'] },
  },
  authorship: {
    name: '提前跟导师谈作者排名', desc: '想争一作，最好趁投稿前还有时间谈',
    success: { text: ['“你是一作。记下来，免得咱俩记岔。”你当场写进会议纪要，发给了导师。'] },
    failure: { text: ['“先看看最后做成什么样。”你追问，做成什么样才算一作？散会了，还是没问到标准。'] },
  },
  cut_scope: {
    name: '请导师同意砍掉部分实验', desc: '截稿前做不完时，试试只留关键实验',
    success: { text: ['“行，保留关键对照。其他放进未来工作。”你把待办清单里最长的三行剪切，粘贴进论文最后一节。'] },
    failure: { text: ['“这个故事得讲完整。”实验一个没少，离截稿又近了一场会。'] },
  },
};

export const researchStoryUi = {
  'For “{project}”, which reviewer concern changes the work, and which needs a clearer explanation?': '老师，《{project}》这几条评语，哪些得补实验，哪些把话写清楚就行？',
  'Can we talk about author order on this one before it goes out, rather than in the week it goes out?': '老师，咱们能先定一下这篇的作者顺序吗？我怕拖到截稿那周来不及谈。',
  'I think this is two papers pretending to be one. I would like to cut it and send the smaller thing now.': '这篇的工作量够写两篇了。能先砍掉一部分，把做得完的那篇投出去吗？',
  'Open a rejected paper whose decision you have not yet discussed.': '先打开一篇被拒的论文。导师已经给过有效建议的，这次不能再问。',
  'The paper does not resolve my central concern. I would need a direct comparison to assess the claimed improvement.': '我最担心的问题还没解决。请直接对比两种方法的结果，让我看看改进到底有多大。',
};
