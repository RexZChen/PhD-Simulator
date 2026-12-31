const c = (text, hint, extra = {}) => ({ text, hint, ...extra });
export const consequenceEventsZh = {
  stipend_late: {
    title: '津贴“处理中”',
    text: '财务处换系统，把你的名字拼错了。工资发不下来。房东那边的系统倒还认得你。',
    choices: {
      wait: c('等下个月补发工资', '这个月少拿 1,200 美元，下月补齐'),
      emergency: c('向研究生院申请预支', '看沟通能力，成功就能先拿到这 1,200 美元', {
        successText: '研究生院给你开了张 1,200 美元的支票，正好补齐欠的工资。财务处会直接结清预支款，你不用再还这笔钱。',
        failureText: '“我们给您加急了。”1,200 美元仍要下月补发。你拿到了工单号，房东不收。',
      }),
    },
  },
  stipend_fix: {
    title: '薪资部门道歉了',
    text: '薪资部门准备补回上次少发的1,200美元。道歉信同时也是一份问卷。',
    choices: { ok: c('收下补发的工资，跳过问卷', '补回 1,200 美元，这次的工资结清了', {
      result: '少发的1,200美元到账了。这次工资已经结清。问卷仍然可以不填，房租可不行。',
    }) },
  },
  parents_visa: {
    title: '父母的签证被拒了',
    text: '答辩日定了，爸妈想来。签证官在拒签信上勾了个框，214(b)。\n\n妈妈问：“能在手机上看吗？”你还没安排直播，现在倒还来得及。',
    choices: {
      reapply: c('花 520 美元，帮爸妈重新申请', '可能再次被拒', {
        successText: '这次申请获批了。你把答辩日期发给他们，也解释了通过答辩后还要修改、存档。你父亲问，那间屋子冷不冷。',
        failureText: '又被拒了。520 美元没退，答辩日期也没变。你拨通家里的电话。',
      }),
      stream: c('架好摄像头，请爸妈在线看答辩', '不用再办签证，只能隔着屏幕见', {
        result: '你发了答辩当天的视频邀请。试连时，妈妈比你先找到取消静音的按钮。',
      }),
      after: c('约好交完终稿回家庆祝', '今天不花钱，真回去要付 900 美元路费', {
        result: '机票还没买，庆祝也还没办，舅舅已经把手机横过来试录了。你们约好等终稿交了再订票。',
      }),
    },
  },
};

export const consequencesZh = {
  'After the defense, you stay on the video call with your parents. They heard the questions and the result. You explain that the revisions and deposit still come next.': '答辩结束后，你继续和父母视频。他们听到了提问和结果。你解释说，接下来还要修改论文、办理存档。',
  'The travel is already paid for. There is no second charge.': '这趟行程已经付过款，不会再次扣钱。',
  'Making the trip costs $900. You can also leave the visit for another time.': '这趟行程需要900美元。你也可以以后再回去。',
  'The family celebration waits until the degree is deposited.': '家里的庆祝要等学位论文存档后再举行。',
  'Inventor names are unavailable in this record.': '这份记录没有可确认的发明人姓名。',
  'The photograph can happen now': '现在可以拍那张照片了',
  'Your degree is deposited. Your family returns to the idea of celebrating at home. Your uncle still has a room and a phone camera. Neither requires a committee signature.': '论文存档了。家里又提起庆祝的事。舅舅有场地，也有手机。两样都不用委员会签字。',
  'Make the trip': '花 900 美元回家庆祝',
  'At the family celebration, your uncle helps with the hood while someone else holds his phone. There are several photographs. For once, none is a required attachment.': '舅舅帮你披好学位兜帽，旁人接过手机。拍了好几张，没一张是必交附件。',
  'Leave the visit for another time': '暂时不买票，以后再回去',
  'You tell them the visit has to wait. They congratulate you on the call. The degree is finished; the family photograph can wait for a date that works.': '你说还得等等。家人在电话里道了贺。学位到手了，全家照可以慢慢挑日子。',
};
