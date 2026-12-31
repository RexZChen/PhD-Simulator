const c = (text, hint, result) => ({ text, hint, ...(result ? { result } : {}) });
export const events = {
  ambulance: {
    title: '身体撑不住了，要不要请假？',
    text: ['你已经连续几个月身体不舒服。今天实在干不动了。你联系了学生服务中心，表格第一项就问，预计哪天回来？', '看病和截稿撞在了一起。系里发来两份表，一份请假，一份退学。两份的文件名只差一个字。'],
    choices: {
      recover: c('请四周病假，安排治疗', '保留学籍，支付治疗费，休息后继续', '你办好病假，把得暂停的工作列了一张清单发给系里。系里回得很快。“清单收到了，麻烦再按附件模板填一份。”'),
      withdraw: c('因病退学，结束本局', '离开博士项目，已完成的工作保留在档案里'),
      discharge: c('这次先不请假，照常工作', '健康下降，压力上升，之后可能还得请假', '日历上的工作全保住了。看着那张排满的日历，你还是觉得累。以后想请假，还可以再联系学生服务中心。'),
    },
  },
  flatline: {
    title: '上次没请的病假，现在还来得及',
    text: '上回你推迟了治疗，身体却一直没好转。学生服务中心说现在仍能请假。你点开上次填的表。「已结案，请重新申请。」',
    choices: {
      recover: c('重新申请四周病假，接受治疗', '保留学籍，支付治疗费，休息后继续', '办公室确认了请假日期。那张写着“暂不需要”的旧表也还在，和新表并排躺在档案里。'),
      withdraw: c('因病退学，结束本局', '离开博士项目，不再承担组里的工作'),
    },
  },
  special_care: {
    title: '这个月能停掉哪些事？',
    text: ['你已经很久没睡过一个踏实觉了。来谈话前，你还在想要怎么解释进度。坐下来，对方先问，“哪些事可以暂时不做？”', '你向学生服务中心求助。他们说，可以先请四周假，也可以办退学。系里还在催预计毕业日期。你只想先把下个月安排好。'],
    choices: {
      recover: c('请四周假，接受帮助', '保留学籍，支付治疗费，休息后继续', '你把请假日期填好了。在“预计毕业时间”那栏停了半天，工作人员说，“那一格今天不用填。”'),
      go: c('因健康原因退学，结束本局', '离开博士项目，先照顾好自己'),
    },
  },
};

export const endingUI = {
  "You choose to leave this programme and make room for care. The office records a withdrawal date. Your completed work does not disappear, even though the student portal puts it behind a different tab.\n\nThere are practical questions about money, housing, and what support continues. Those need answers; they do not need to become a story about your discipline. This run ends here. It does not decide whether you return to study, change direction, or need more time.": "你办了退学手续。课程、研究记录还在，学生系统把它们挪到了「往年档案」。\n\n房子能住到哪天，保险还能用多久，得一个个问清楚。以后还想不想读，今天先不做决定。",
  "Stepping Away for Care": "因健康原因退学",
  "You choose medical withdrawal rather than returning to the same workload. The support office helps you record the next steps. The department still asks for an expected completion date; for once, you leave that field unanswered.\n\nLeaving the programme does not resolve everything, and returning is not a condition of having recovered. Your care and your future continue beyond what this transcript can record.": "你决定退学。学生服务中心帮你列好后续安排。系里那张表还在问预计毕业日期。这一次，你把它空着了。\n\n回到家，你从日历里删掉每周例会。下次复诊的时间，终于不用再改了。",
  "The department sends a notice, and the people who knew you receive it in different places. There is work left unfinished. There are also relationships, conversations, and ordinary days that no publication list records.\n\nThe notice has a place for your name and your affiliation. It has much less room for what people remember. The institutional record is not the whole life.": "系里发出了你的讣告。有人在地铁上读到，有人在工位上读到。有人打开聊天记录，往上翻了很久。\n\n讣告上写着你的姓名和单位。群里，同学们开始找以前一起吃饭的照片。"
};
