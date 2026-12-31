export const tenureStoryEvents = {
  tenure_result: {
    title: '导师的终身教职有结果了',
    text: '{advisor}点开了那封信。原来导师看结果时，也会用手捂住屏幕，只露出第一行。',
    choices: {
      congrats: { text: '问我的课题接下来怎么办', hint: '理清下一步，提升备考进度', result: '你把纸分成两栏，左边写“定了”，右边写“待定”。写完第三行，你把分界线往左挪了挪。' },
      support: { text: '先问导师“您还好吗？”', hint: '听导师聊聊，增进信任', result: '这回轮到你听导师把话说完了。到了门口你才想起来，原本是来催稿的。' },
    },
  },
  advisor_leaves: {
    title: '导师就要离校了',
    text: '终身教职投票没通过，十二个月过去了。{advisor}在另一所学校找到了职位。你可以下个月一起过去，也可以留校换导师。\n\n聘书是写给导师的。你的名字在附件里。',
    choices: {
      follow: { text: '下个月跟导师转去新学校', hint: '现在预付 $1,600 搬家费', result: '你和同门签了转学协议。搬家费已付，新学校要等你报到才发津贴。新房东倒是立刻就回了消息。' },
      stay: { text: '留在本校，换位导师', hint: '自己做主的事更多，师生关系从头磨合' },
    },
  },
  advisor_tenure_denied: {
    title: '导师没拿到终身教职',
    text: '{advisor}把信给你看。学校写清了导师离职的日子，就在十二个月后。你从头读到尾，又搜了一遍“学生”。零条结果。\n\n导师还没定下去处。你可以先谈自己的打算，也可以现在就在本校换导师。',
    choices: {
      follow: { text: '请导师找到新职位时通知我', hint: '增进信任，暂时不承诺转学', result: '“有消息我会跟你说。”你表示要先看资助和转学条件，再做决定。今天学校没换，明天的截稿也没换。' },
      stay: { text: '现在就在本校另找导师', hint: '留在原校，和新导师重新磨合' },
      finish: { text: '先不决定去留，接着改论文', hint: '推进研究和初稿，毕业要求照旧', result: '你们把下一节砍短了一半，当场改完了。至于“能不能赶在您走之前毕业”，导师说还得看后面几章。' },
    },
  },
};
export const tenureStoryZh = {
  '{advisor} turns the letter toward you. Tenure granted. The next grant deadline is still on the calendar, but this particular clock has stopped.': '{advisor}把信转向你。终身教职通过了。你们对着屏幕松了口气。接着，导师点开了下周到期的基金申请。',
  '{advisor} turns the letter toward you. Tenure denied. Their appointment ends in twelve months. No transfer is arranged today; you have notice, and a decision about whose lab to finish in.': '{advisor}把信转向你。终身教职没通过，十二个月后就得离校。导师还不知道下一站去哪儿。你得想想，接下来跟谁把学位读完。',
};
