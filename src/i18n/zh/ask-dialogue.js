import { misc } from './misc.js';
import { asksStoryZh } from './research-story.js';

const dialogue = {
  "after_crisis": {
    "draft": "老师，我还没恢复好。咱们能不能先定下这周我做得完的几件事？",
    "success": {
      "text": [
        "截稿日没变。好在这次排计划，导师把你生病的那几天划掉了。"
      ],
      "reply": [
        "先按你现在的身体状况来。哪几项得挪一挪？"
      ]
    },
    "failure": {
      "text": [
        "导师说“身体第一”。排第一的任务还是周五交稿。"
      ],
      "reply": [
        "当然，需要休息就休息。工作情况还是要告诉我。"
      ]
    }
  },
  "summer_money": {
    "success": {
      "text": [
        "暑假的生活费有着落了。你终于敢点开房东那条语音。"
      ],
      "reply": [
        "暑假的生活费有了，可以放心续租。"
      ]
    },
    "failure": {
      "text": [
        "工资待定，房租倒是定了，还涨了。"
      ],
      "reply": [
        "钱还没批，我现在答应不了你。"
      ]
    },
    "draft": "老师，暑假能发工资吗？房租下周就得交，我不敢把您上封邮件里的“应该有”算进去。"
  },
  "after_reject": {
    "success": {
      "text": [
        "导师把评语分成两栏。左边补实验，右边改写。你数了数，右边长。谢天谢地。"
      ],
      "reply": [
        "咱们从最重要那条结论看起。缺证据就补实验，写不清的地方就改。"
      ]
    },
    "failure": {
      "text": [
        "听着很解气。至于重投前该改哪儿，你俩一个字没聊。"
      ],
      "reply": [
        "二号审稿人错了。"
      ]
    },
    "draft": "《{project}》的评语里，哪些得补实验，哪些改写一下就行？"
  },
  "why_quiet": {
    "draft": "老师，最近几封邮件您可能漏看了。急着等您回复的事，我怎么标比较好？",
    "success": {
      "text": [
        "放心了，导师对你没意见。下次几天能回，导师也没说。"
      ],
      "reply": [
        "最近回信慢，跟你做得好不好没关系。下次把最急的事放第一行。"
      ]
    },
    "failure": {
      "text": [
        "回信确认了导师很忙，却没告诉你什么时候能联系上。"
      ],
      "reply": [
        "我这阵子太忙了，说不准哪天能回。"
      ]
    }
  },
  "authorship": {
    "success": {
      "text": [
        "你把这次谈好的顺序记下来，投稿前还得按实际分工再确认。"
      ],
      "reply": [
        "这篇我打算让你当一作。先记下来，投稿前再核对每个人做了什么。"
      ]
    },
    "failure": {
      "text": [
        "你追问怎么算贡献。会开完了，作者名单上还有个问号。"
      ],
      "reply": [
        "先看看最后做成什么样。"
      ]
    },
    "draft": "老师，这篇论文谁排第几，能不能趁现在先商量好？"
  },
  "visa_help": {
    "success": {
      "text": [
        "导师签好字，你交了费。办公室发来下一步的办事指南。"
      ],
      "reply": [
        "表格签好了。下一步再和办公室确认。"
      ]
    },
    "failure": {
      "text": [
        "表格没签成。办公室的倒计时还在走。"
      ],
      "reply": null
    },
    "draft": "老师，国际处说这张表得您签字才能办身份手续，麻烦您再填上日期。"
  },
  "labmate_left": {
    "draft": "老师，最近有同门离组。我有点担心，想问问我这边会不会受影响。",
    "success": {
      "text": [
        "导师说你的课题照旧。你这才敢问下周组会几点。"
      ],
      "reply": [
        "你还是按原来的计划做。组里这次变动不影响你。"
      ]
    },
    "failure": {
      "text": [
        "导师说“情况不同”。你想听的那句“你可以留下”，没听到。"
      ],
      "reply": [
        "你俩情况不一样。"
      ]
    }
  },
  "postdoc_here": {
    "success": {
      "text": [
        "导师说组里可能有博后名额，也鼓励你去别处看看。你多了一份选择。"
      ],
      "reply": [
        "有可能。别处也投投，哪儿合适就去哪儿。"
      ]
    },
    "failure": {
      "text": [
        "组里没有博后名额。你把求职网站的搜索范围从“本校”改成了“不限”。"
      ],
      "reply": [
        "我没法给你本组的职位。你可以看看其他实验室。"
      ]
    },
    "draft": "老师，我毕业后想留组做博后，组里有名额吗？没有的话我就早点往外投。"
  },
  "cut_scope": {
    "success": {
      "text": [
        "论文瘦了一圈。删下来的实验够你写满一页“未来工作”。"
      ],
      "reply": [
        "先留能支撑结论的实验。其余的写进“未来工作”。"
      ]
    },
    "failure": {
      "text": [
        "没能说服导师。实验一个没少，截稿又近了半小时。"
      ],
      "reply": [
        "单发这一半，审稿人肯定要问另一半。两边都做完才有说服力。"
      ]
    },
    "draft": "这篇稿子够写两篇了。能不能先把做完的那部分投出去？"
  },
  "grant_help_ask": {
    "success": {
      "text": [
        "导师答应下次写基金带上你。第一课，读懂预算表。"
      ],
      "reply": [
        "下一份申请书可以让你参与。先看看预算说明怎样对应研究计划。"
      ]
    },
    "failure": {
      "text": [
        "导师只回了四个字。你把刚打开的预算表关了。"
      ],
      "reply": [
        "下次再说。"
      ]
    },
    "draft": "老师，这轮基金申请能不能带我一起写？我想学学怎么把研究计划写成申请书。"
  },
  "update": {
    "draft": "做完的、卡住的和接下来要试的，都在这儿了。您看哪项得先做？",
    "success": {
      "text": [
        "导师收下进度表，居然没往里面添新活。",
        "“收到了。”你等了五分钟，没等来下半句。"
      ],
      "reply": [
        "谢谢，有帮助。",
        "收到了。"
      ]
    }
  },
  "leave": {
    "draft": "老师，我想请一周假。哪些活得先交接，哪些可以往后挪？",
    "success": {
      "text": [
        "假批了一周。你把电脑留在了办公室，充电器也留下了。",
        "一周假批了。导师回信用了十秒，你挪会议得挪一下午。"
      ],
      "reply": [
        "可以，休息一周吧。",
        "就休你申请的这一周。"
      ]
    },
    "failure": {
      "text": [
        "假没批下来。你翻了翻日历，发现一年有五十二周“关键阶段”。",
        "“再谈”没说哪天。这周的假还没请下来。"
      ],
      "reply": [
        "现在？我们正处在关键阶段。",
        "等手头工作再推进一些，我们再谈好吗？"
      ]
    }
  },
  "sick": {
    "success": {
      "text": [
        "病假记了一周。会议截稿日期照旧。"
      ],
      "reply": [
        "先休息，回来后再谈工作。"
      ]
    },
    "failure": {
      "text": [
        "病假已经生效。导师顺手催了进度，你还没回。"
      ],
      "reply": [
        "知道了，还能发个进度说明吗？"
      ]
    },
    "draft": "老师，我病了，接下来几天请假休息，等好点儿再回消息。"
  },
  "travel": {
    "draft": "老师，下次参会的路费和住宿能报销吗？我想问清楚再订票。",
    "success": {
      "text": [
        "实验室答应报销下一次参会的费用。你把邮件存了两份。"
      ],
      "reply": [
        "下次参会，差旅费组里出。"
      ]
    },
    "failure": {
      "text": [
        "今年的差旅费已经分完了，没你的份。",
        "导师给了你一个申请链接。能不能报销还得等院系批。"
      ],
      "reply": [
        "差旅预算已经分配完了。",
        "试试院系的差旅资助。"
      ]
    }
  },
  "letter": {
    "draft": "老师，您方便帮我写封推荐信吗？我把简历和申请要求发您。",
    "success": {
      "text": [
        "导师答应写推荐信了。你放心地在申请表上填下了导师的邮箱。"
      ],
      "reply": [
        "我来写。简历记得发最新版。"
      ]
    },
    "failure": {
      "text": [
        "导师想先看草稿，还没答应写。你对着空白文档琢磨，夸自己用几个“非常”比较好。"
      ],
      "reply": [
        "先发一份草稿给我。"
      ]
    }
  },
  "meeting": {
    "draft": "老师，能加开一次短会吗？我想先跟您确认下一步，怕白忙一周。",
    "success": {
      "text": [
        "加了一场会。第一项议程终于是你想问的事了。"
      ],
      "reply": [
        "可以，我们一起谈谈。"
      ]
    },
    "failure": {
      "text": [
        "导师建议改用邮件。没有安排额外会面。",
        "导师说改天，没说哪天。"
      ],
      "reply": [
        "我们用邮件说吧。",
        "这阵子实在挤不出时间加会。"
      ]
    }
  },
  "direction": {
    "success": {
      "text": [
        "导师同意缩小范围了。你俩对着实验清单一项项划掉，翻到第二页，发现不用翻了。"
      ],
      "reply": [
        "行，先把已经做完的写明白。"
      ]
    },
    "failure": {
      "text": [
        "进门前你想砍掉两个实验。出门时多了一个。"
      ],
      "reply": [
        "这个课题就得做得够全才有价值。"
      ]
    },
    "draft": "老师，按现在的计划肯定做不完。能不能只留已经跑通的部分，先写成论文？"
  },
  "timeline": {
    "success": {
      "text": [
        "备考计划排好了。预考还是原来那天。"
      ],
      "reply": [
        "先列出要准备什么，再从考试日期往回排。"
      ]
    },
    "failure": {
      "text": [
        "聊了半天实验，预考前到底要交什么还得另问。"
      ],
      "reply": [
        "先把研究做好。"
      ]
    },
    "draft": "老师，预考前要做完哪些事？能不能一起排个时间表？我好安排这学期的课。"
  },
  "more": {
    "success": {
      "text": [
        "例会排得更密了。十五分钟是你提的，导师没接这半句。"
      ],
      "reply": [
        "可以，以后咱们多碰几次头。"
      ]
    },
    "failure": {
      "text": [
        "导师发来一张日历截图。上面没空位。"
      ],
      "reply": [
        "目前的日程安排不了更多会面。"
      ]
    },
    "draft": "咱们能不能多碰几次头？哪怕每周十五分钟，我也能少走点弯路。"
  },
  "less": {
    "success": {
      "text": [
        "例会少了几次。平时要不要发邮件，你自己定。"
      ],
      "reply": [
        "行，少开几次。有事就发邮件。"
      ]
    },
    "failure": {
      "text": [
        "例会照旧。导师刚才那句结论，换你写进论文肯定得补引用。"
      ],
      "reply": [
        "会开得少，论文就发得少。"
      ]
    },
    "draft": "老师，能不能少开几次会，平时我发邮件报进度？每次准备汇报都要一天，我想留给实验。"
  },
  "coauthor": {
    "success": {
      "text": [
        "导师同意找人帮忙。具体谁来，得看课题分工。"
      ],
      "reply": [
        "好主意，可以请组里的人参与。"
      ]
    },
    "failure": {
      "text": [
        "没加人。导师说小组沟通快，你已经可以自己跟自己开会了。"
      ],
      "reply": [
        "暂时保持现在的团队吧。"
      ]
    },
    "draft": "能不能再找个同门帮忙做测试？我一个人怕赶不上截稿。"
  }
};

export const asksDialogueZh = Object.fromEntries(Object.entries(dialogue).map(([id, patch]) => {
  const base = { ...misc.asks[id], ...asksStoryZh[id] };
  return [id, { ...base, ...patch,
    ...(patch.success ? { success: { ...base.success, ...patch.success } } : {}),
    ...(patch.failure ? { failure: { ...base.failure, ...patch.failure } } : {}),
  }];
}));

// Legacy outgoing messages stored the English draft as a flat source key.
export const askDraftCompatibilityZh = {
  "I'm still recovering. Could we pick two or three things I can realistically finish this week?": asksDialogueZh.after_crisis.draft,
  "Will I be on payroll this summer? My lease renews next week, and the landlord won't take “probably” in lieu of a deposit.": asksDialogueZh.summer_money.draft,
  "For “{project}”, which reviewer comments need another experiment? Which ones can we fix in the draft?": asksDialogueZh.after_reject.draft,
  "I haven't heard back on my last few emails. How should I flag the one question that's holding up the project?": asksDialogueZh.why_quiet.draft,
  "Could we agree on the author order now? I'd rather work this out before we're all editing the same PDF at 3 a.m.": asksDialogueZh.authorship.draft,
  "The international office needs your signature and today's date on this form. Could you send it back to me?": asksDialogueZh.visa_help.draft,
  "Now that someone has left the lab, can we check whether my position or my research plan has changed?": asksDialogueZh.labmate_left.draft,
  "Could I stay on as a postdoc after graduation? I'm asking now so there's still time to apply elsewhere.": asksDialogueZh.postdoc_here.draft,
  "I think we're trying to fit two papers into one submission. Could we send the main result now and save the rest?": asksDialogueZh.cut_scope.draft,
  "Could I help write the next grant? I'd like to learn how the budget works while it's still somebody else's money.": asksDialogueZh.grant_help_ask.draft,
  "Quick update on what I finished, where I'm stuck, and what I'm trying next. Let me know if you'd change the order.": asksDialogueZh.update.draft,
  "I'd like to take a week off. What should I finish or hand off before I go?": asksDialogueZh.leave.draft,
  "I'm sick and need a few days offline. I'll check in when I'm back on my feet.": asksDialogueZh.sick.draft,
  "Can the lab cover my next conference trip? I'd like to know before I put a hotel block on my credit card.": asksDialogueZh.travel.draft,
  "Could you write me a recommendation? I can send my CV, deadlines, and submission links.": asksDialogueZh.letter.draft,
  "Could we meet once more to settle the next step? I'd like a second opinion before I spend another week on it.": asksDialogueZh.meeting.draft,
  "Could we write up the part that works and cut the rest? I'm worried we're going to run out of time.": asksDialogueZh.direction.draft,
  "Can we work backward from the prelim and set some dates for what I need to have ready?": asksDialogueZh.timeline.draft,
  "Could we check in more often? Even fifteen minutes a week would help me catch problems earlier.": asksDialogueZh.more.draft,
  "Could we meet less often and use written updates in between? I'd like to keep more full days free for experiments.": asksDialogueZh.less.draft,
  "Could someone from the lab help with the evaluation? I'm worried I won't finish it before the deadline.": asksDialogueZh.coauthor.draft,
  "I am still recovering. Can we discuss what I can realistically take on right now?": "老师，我还没恢复好。咱们能不能先定下这周我做得完的几件事？",
  "Can we confirm support for this summer? I would like the rent to depend on a funding arrangement rather than an optimistic reading of your last email.": "老师，暑假能发工资吗？房租下周就得交，我不敢把您上封邮件里的“应该有”算进去。",
  "For “{project}”, which reviewer concern changes the work, and which needs a clearer explanation?": "《{project}》的评语里，哪些得补实验，哪些改写一下就行？",
  "I have had trouble reaching you. Is there a better way to flag the question that needs an answer first?": "老师，最近几封邮件您可能漏看了。急着等您回复的事，我怎么标比较好？",
  "Can we talk about author order on this one before it goes out, rather than in the week it goes out?": "老师，这篇论文谁排第几，能不能趁现在先商量好？",
  "My status paperwork needs a signature from the department and the office says it has to come from you. It is one form and a date.": "老师，国际处说这张表得您签字才能办身份手续，麻烦您再填上日期。",
  "After the recent departure, I would like to discuss whether anything about my own situation has changed. I do not need anyone else’s private details.": "老师，最近有同门离组。我有点担心，想问问我这边会不会受影响。",
  "Would there be a postdoc here, if I wanted one? I am asking early so that the answer can be no without either of us minding.": "老师，我毕业后想留组做博后，组里有名额吗？没有的话我就早点往外投。",
  "I think this is two papers pretending to be one. I would like to cut it and send the smaller thing now.": "这篇稿子够写两篇了。能不能先把做完的那部分投出去？",
  "If a proposal is going out this cycle, I would like to work on it. I am asking because I want the experience, not because I want to be useful.": "老师，这轮基金申请能不能带我一起写？我想学学怎么把研究计划写成申请书。",
  "Here is my current status, what remains unresolved, and what I plan to try next. Please let me know if the priority should change.": "做完的、卡住的和接下来要试的，都在这儿了。您看哪项得先做？",
  "I would like to take a week off. Can we discuss what would need to be covered or moved around that time?": "老师，我想请一周假。哪些活得先交接，哪些可以往后挪？",
  "I am not well — I am going to be offline for a few days. I will pick things up as soon as I am upright.": "老师，我病了，接下来几天请假休息，等好点儿再回消息。",
  "Can we discuss funding for my next conference trip? I would like to know what support is available before committing to travel.": "老师，下次参会的路费和住宿能报销吗？我想问清楚再订票。",
  "Would you be willing to provide a recommendation for my applications? I can send my CV and the requirements.": "老师，您方便帮我写封推荐信吗？我把简历和申请要求发您。",
  "Could we arrange an extra discussion? I would like to talk through the next steps before committing more time.": "老师，能加开一次短会吗？我想先跟您确认下一步，怕白忙一周。",
  "Honestly, I think the project is too broad to finish well. Could we cut it down to the part that already works and write that up?": "老师，按现在的计划肯定做不完。能不能只留已经跑通的部分，先写成论文？",
  "Could we sketch a timeline to the prelim? I would like to know what you expect from me and roughly by when, so I can plan the semester around it.": "老师，预考前要做完哪些事？能不能一起排个时间表？我好安排这学期的课。",
  "I think I would move faster with more frequent check-ins — even fifteen minutes weekly. Would that work for your calendar?": "咱们能不能多碰几次头？哪怕每周十五分钟，我也能少走点弯路。",
  "I would like to try fewer meetings and more written updates for a while. I lose most of a day around each one and I would rather spend it on the experiments.": "老师，能不能少开几次会，平时我发邮件报进度？每次准备汇报都要一天，我想留给实验。",
  "Could we bring someone else onto this? A second pair of hands on the evaluation would get us to the deadline in a state I am not embarrassed by.": "能不能再找个同门帮忙做测试？我一个人怕赶不上截稿。",
  "I have not heard from you in a few weeks and I would rather ask than guess. Is everything all right on your end?": "老师，好几周没收到您回信了，您那边还好吗？"
};
