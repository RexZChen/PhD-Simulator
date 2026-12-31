import { events } from './events.js';

// Local outcomes keep the pressure in the room without inventing a player's history or future.
const patches = {
  "group_praise_public": {
    "choices": {
      "uncomfortable": {
        "result": "你刚把那句表扬记进本子，导师就转向其他人。“你们怎么还没做到？”你赶紧低头，假装还在记会议名称。"
      }
    }
  },
  "group_round_thin": {
    "choices": {
      "deflect": {
        "result": "你只说了一句“还在跑”。{advisor}等了两秒，没等到数字，叫了下一位。你头一回听见投影仪的风扇有多响。"
      }
    }
  },
  "group_round_strong": {
    "choices": {
      "credit": {
        "result": "你报了脚本的名字，也报了作者的名字。对方抬头说了声“谢谢”。下一秒，有人追问脚本怎么跑的。这回麦克风递给了作者。"
      }
    }
  },
  "group_public_correction": {
    "text": [
      "你讲了两分钟，{advisor}忽然打断你。“这张图可解释不出那个意思。”刚才还在回邮件的人都抬起头了。",
      "你刚报完数字，{advisor}就说，“不可能。”音量大到最后一排都听清了。可没人知道哪一步出了错。"
    ],
    "choices": {
      "check": {
        "hint": "当场查证，错了全组都能看见",
        "successText": "你打开实验记录，一行行往下对。数字没错。{advisor}咳了一声。“行，挺好。”这回轮到你问大家，要不要再看一遍。"
      },
      "fold": {
        "hint": "先结束争论，数字还没核实",
        "result": "你说了声“可能是我算错了”，按下翻页键。谁也没看记录，会议纪要上已经写好了“计算错误”。"
      }
    }
  },
  "group_laughed_at": {
    "choices": {
      "carry": {
        "result": "你把汇报讲完了，刚才笑出声的同学低头看手机。{advisor}接着追问对照实验。没人提那声笑。"
      },
      "name": {
        "successText": "对方脸一红。“没事，抱歉，你继续。”散会后，你去接水，又听见一句小声的“真对不起”。"
      },
      "after": {
        "result": "对方把手机递过来，指了指屏幕。“刚才笑的是这条消息。时机太差了，抱歉。”你憋笑憋得挺辛苦。"
      }
    }
  },
  "group_someone_else": {
    "choices": {
      "support": {
        "hint": "花点精力，替同门说句公道话",
        "result": "你指出哪组实验确实有效，顺手解释了原因。{labmate}总算能把话说完了。"
      }
    }
  },
  "group_derail": {
    "choices": {
      "notes": {
        "hint": "记下争论的焦点，留着做研究",
        "result": "原来两边连“什么算证据”都没谈拢。你把两套标准并排写下来。组会开了半天没结果，你倒捡到了个新课题。"
      }
    }
  },
  "group_visitor": {
    "choices": {
      "normal": {
        "result": "汇报结束，客人转头问{advisor}：“刚才讲那段的是谁？”你还没来得及换名片，名字先出了实验室。"
      }
    }
  },
  "group_reading": {
    "choices": {
      "cancel": {
        "result": "大家打开日历，约好下回都读完再来。散会前有人小声问了一句，“那篇论文能再发一次吗？”"
      }
    }
  },
  "group_your_turn_again": {
    "text": [
      "标题没变，目录没变，翻到第十二页，终于有了一张新图。这就是本周全部进展。",
      "轮到你汇报。你的时间有整整一刻钟。你本周的新结果，正常语速能讲三十秒。"
    ],
    "choices": {
      "honest": {
        "failureText": "“就这些？”{advisor}等你翻页。你往后按了一下。谢谢聆听。"
      }
    }
  }
};
// These scenes use present work and named participants, rather than invented prior contributions.
patches.group_nobody_read = {
  text: ['你打开《{project}》的草稿。“都看过了吧？”桌边一片安静。第一排有人问，“不好意思，能再说一遍你研究什么吗？”',
    '你把草稿投上屏幕。所有人都从摘要第一行开始看。下一位已经把自己汇报用的电脑合上了。'],
  choices: {
    rebook: { text: '今天先散，等大家读完再谈', hint: '省点精力，今天拿不到反馈',
      result: '大家都同意该提前读稿。新的时间还没约。你合上电脑，省下了当众朗读自己论文的半个钟头。' },
  },
};
patches.group_round_strong = {
  text: '每人三十秒。轮到你讲《{project}》。方法能讲清楚，还有几项得再查。{labmate}刚合上电脑，计时器已经走了三秒。',
  choices: {
    plain: { result: '你讲完方法和主要局限就停了。{advisor}问，“然后呢？”你看了眼钟，连这个问题都算上，刚好三十秒。' },
    long: { text: '超时两分半，讲清每个细节', hint: '讲得更细，后面几个人得少讲',
      result: '你讲了整整三分钟。下一位在手机上敲了几下，把自己的幻灯片从十二页删到了两页。' },
    credit: { text: '请{labmate}质疑你的下一步计划', hint: '分点时间给同门，增进交情',
      result: '你刚说完下一步，{labmate}就问，“你怎么知道这个假设一定成立？”你俩凑在一块儿改方案，谁都忘了计时。' },
  },
};
patches.group_public_correction = {
  text: ['你才讲了两分钟，{advisor}就打断你。“光凭这些，推不出那个结论。”全组回邮件的手同时停了。',
    '你在讲《{project}》的关键步骤。{advisor}突然说，“这不可能。”最后一排也听清了。可到底是哪一步不行？'],
  choices: {
    check: { hint: '当场核对，错了全组都能看见',
      successText: '你把推理拆开重讲，发现双方用的假设不同。{advisor}听完说，“那这一步没问题。”后排又开始回邮件了。',
      failureText: '你讲到一半，自己先发现少了一步。补不上。投影仪很争气，把那个缺口放到了两米宽。' },
    note: { hint: '留到会后再查，先不认错',
      result: '你记下要查的那一步，接着往下讲。结论仍未核实。至少你现在知道该查什么了。' },
    fold: { hint: '结束争论，先跳过这一步',
      result: '你说，“可能是我想错了。”翻到下一页时，大家已经把你那句“可能”省掉了。' },
  },
};
export const groupStoryEvents = Object.fromEntries(Object.entries(patches).map(([id, patch]) => {
  const base = events[id];
  return [id, {
    ...base, ...patch,
    ...(patch.text ? { text: Array.isArray(patch.text) ? patch.text.map((text, i) => text ?? base.text[i]) : patch.text } : {}),
    choices: Object.fromEntries(Object.entries(base.choices).map(([choiceId, choice]) =>
      [choiceId, { ...choice, ...patch.choices?.[choiceId] }])),
  }];
}));
