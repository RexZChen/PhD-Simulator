import { past,took } from './degree.js';

// The asterisk on the title screen turns into a question from the other
// side of the table. These are forms of the same three replies in the
// existing epilogue, with the example drawn from this particular file.
export function applicantMail(s) {
  const opening=took(s,'evaluation','hours')?
    ['I was the one who used to come to office hours in a dining hall apron. I got in!',
      '您还记得那个穿着食堂围裙来问作业的学生吗？我拿到录取了！']:
    took(s,'evaluation','rubric')?
    ['We still pass around your old solutions. I got an offer from your department.',
      '您那份例题详解还在年级群里传呢。我刚收到你们系的录取。']:
    past(s,'alumni')?.key==='placement' && took(s,'alumni','yes')?
    ['I found your name on the lab website, under “Where our students go.” Can I ask you something off the record?',
      '在实验室的「毕业去向」里找到您的。想私下打听个事儿。']:
    ['Sorry for the cold email. I’m deciding whether to take a PhD offer.',
      '冒昧打扰。我收到博士录取了，马上得决定去不去。'];
  return {
    subject:['About the asterisk next to “six years”','六年真能读完吗？'],
    body:[opening[0]+'\nProgram Details says six years “under ordinary circumstances.” What’s ordinary? Would you do it again?',
      opening[1]+'\n招生简章上写着“六年毕业*”，底下小字写着“在一切正常的情况下”。您读的那几年，正常吗？再选一次，您还读吗？'],
    labels:{
      honest:['Explain why I’d do it again','回信说“还会读”，讲讲理由'],
      different:['Tell them I’d choose another path','坦白说“再选一次，我不读了”'],
      short:['Send a screenshot of my weekly calendar','发一张自己平时的日程截图'],
    },
  };
}

export function applicantReply(s,id) {
  if(id==='short') return [
    'You send a typical week. “Thanks! Sorry, I meant a week when you didn’t have a deadline.”',
    '你挑了个平常的星期发过去。“谢谢老师！不好意思，我想问的是平时，不赶稿的时候。”'];
  if(id==='different') return took(s,'photoExit','list')?
    ['“I don’t think so. Do you know what I did ten minutes after I passed?” You attach the empty to-do list.',
      '“可能不会了。你猜我答辩完十分钟在干嘛？”你附上当时那份待办清单。上面只有一个「1.」。']:
    ['You type “Probably not.” Sleep on it. In the morning you fix the spelling of their name and hit Send.',
      '你写了句“大概不会了”，搁了一夜。第二天早上，只改了对方名字里的一个错字就发了。'];
  if(took(s,'evaluation','hours')) return [
    '“I would. Do you remember the night we finally got that example to work? I called my mom on the way home.”',
    '“会。还记得咱俩终于把那道题讲通的晚上吗？我走回去的路上还跟我妈说了。”'];
  if(s.story?.margin && s.story.choices[1]===0) return [
    '“Yes. Hang on, I have a picture.” You send the plot with the circle on it, straight from the lunch chat.',
    '“会。给你看张图。那个圈是我朋友吃午饭时画的。我们组里几个人盯了两周，居然谁也没看出那儿有问题。”'];
  return [
    '“I would. Are you around on Friday? There’s a table on campus where you can get five other answers.”',
    '“会。周五有空吗？来跟我们吃顿午饭。一桌六个人，你还能再听到五个版本。”'];
}

// A scene from the job they actually took, instead of a generic job description.
export function firstDay(s) {
  if(took(s,'alumni','help') && s.jobs.taken?.referred) return [
    'Your old lab’s Friday invite finds your new address. You open the guest list. Someone has moved your name from Students to Collaborators.',
    '旧组的周五例会发到了新邮箱。点开参会名单，你的名字从「学生」挪到了「合作者」。'];
  const witnessed=s.journey.pages.some(p=>p.kind==='term' && p.result==='printer');
  const board=took(s,'minutes','copy');
  const rooms={
    tenure_track:witnessed?
      ['You drop by on Sunday to print a boarding pass. One of your students is there. “Good to see you…” You know exactly where you picked that up.',
        '周日去办公室打印登机牌，看见学生也在。你脱口而出，“周末还在干活啊，不错。”完了。连语气都跟当年导师一模一样。']:
      board?
      ['Your first student emails to confirm what you agreed to. You reply all before you leave the room.',
        '第一个学生给你写了封会后确认邮件。你还没走出会议室，就点了「全部回复」。']:
      ['A student asks, “Are we expected to come in on weekends?” You type “Up to you,” remember what that meant in your old lab and start over.',
        '第一个学生问，“老师，咱们组周末要来吗？”你打了个“自愿”，按了两下退格。'],
    teaching_faculty:['A student asks you to move office hours. You flip your calendar around. “What time does your shift end?”',
      '学生来问能不能挪挪答疑时间。你把课表转向对方。“你几点下班？”'],
    postdoc:['On your first day the printer asks when your appointment expires. You look it up. It’s a Tuesday.',
      '入职第一天，开通打印权限要填合同到期日。原来你和打印机的合同，是同一个星期二到期。'],
    industry_research:['Same model, same bug. This time when you ask for another GPU, a person named Sam writes back, “How many?”',
      '还是那个模型，还是那个 bug。你试着申请一张显卡。对面回，“一张够吗？”'],
    product_eng:['At five a colleague closes the laptop in the middle of a sentence. On Monday they finish it.',
      '五点整，同事打字打到一半，合上了电脑。周一早晨，下半句发了过来。'],
    founder:['You put “CEO” under your name. The next email is from the landlord. They’d like a guarantor.',
      '你把邮件签名改成了 CEO。房东来信问，有没有人能给你做担保。'],
    national_lab:['The name on your badge is right. The face is still the one from your first conference.',
      '工牌上换了新头衔。照片还是当年开学术会议拍的，胸前那块牌子上写着“学生”。'],
    policy:['The director asks if you can get the result down to one page. Your new office has a very good printer.',
      '主任问，结论能不能压到一页。新办公室的打印机特别好使。'],
    quant:['You present the backtest. The person in the front row asks whether you included fees. You miss Reviewer Two a little.',
      '讲完回测，第一排问，“手续费算了吗？”你有一点点想二号审稿人。'],
  };
  return rooms[s.jobs.chosen];
}
