import { shortLabel } from '../data/calendar.js';
import { chapter, tr, prof, local } from './reader-text.js';

const titles={
  firstYear:['“Can I bring a rejection?”','“老师，拒信也能带？”'],
  missing:['A draft has no receipt','草稿没有回执'],
  deferral:['Keep the file open','材料先别撤'],
  fileClosed:['The last filing date','最后一次交材料'],
  review:['“I’ll be the difficult one.”','“来，我演那个讨人嫌的。”'],
  accepted:['Seven slides will do','七页就够了'],
  rejected:['The lab takes on the review','全组一起回审稿人'],
};
export const prelimTitle=p=>local(titles[p.key]);

const labels=()=>({
  course:[tr('Redo the final project for credit','重做期末大作业，争取改分'),tr('Biggest GPA boost · Energy −9','优先拉高 GPA · 精力 −9')],
  study:[tr('Take a short course together','跟同学一起选门短课'),tr('Raise GPA · Energy −4','补学分，涨 GPA · 精力 −4')],
  both:[tr('Split the weekend between class and paper','周六补课，周日补论文'),tr('Raise GPA and advance draft · Health −4','涨 GPA，赶稿 · 健康 −4')],
  draft:[tr('Narrow the paper to one result','只写最稳的结果，赶紧投稿'),tr('Faster draft · Energy −10','加快成稿 · 精力 −10')],
  advisor:[tr('“Can we go over my weakest point?”','请导师听我讲最没把握的部分'),tr('Build advisor trust · Energy −4','争取导师支持 · 精力 −4')],
  practice:[tr('Have the lab interrupt me mid-sentence','请同门扮委员，随时打断提问'),tr('Practice under pressure · Energy −6','练抗压 · 精力 −6')],
  limit:[tr('Mark exactly where the evidence runs out','写清哪些结论还拿不出证据'),tr('Prepare an answer · Less stress','想好怎么答，少点压力')],
  credit:[tr('Give each coauthor a line','列清每位作者做了什么'),tr('Clear roles · Better lab ties','讲清分工，同门更亲近')],
  sleep:[tr('Close the slides. Sleep.','合上电脑，补觉'),tr('Energy +10 · Stress −6','精力 +10 · 压力 −6')],
  evidence:[tr('“What would settle this? Draw it.”','请全组一起设计验证实验'),tr('Design a test together · Energy −7','一起想验证办法 · 精力 −7')],
  rewrite:[tr('Pass the abstract around with a red pen','把摘要发给全组，帮我挑错'),tr('Tighten the claim · Less stress','改掉说过头的地方，减压')],
  model:[tr('“How would you start the reply?”','请导师示范怎么回第一句'),tr('Get the advisor on board · Energy −3','拉导师一起改 · 精力 −3')],
  master:tr('Collect the master’s and leave','拿硕士学位，结束读博'),
  fail:tr('Close the file and leave without a degree','办离校手续，无学位离开'),
});

function letter(f) {
  const opening=f.venue?tr(`The ${f.venue} rejection is on the wall.`,`${f.venue}的拒信投在大屏上。`):
    tr('The rejection fills the screen.','拒信投在大屏上。');
  if(!f.reviewer) return opening+tr(' No comments. “Let’s play reviewer. What did we bury on page four?”',
    '一个字的评语都没有。“咱们自己当审稿人。什么好东西埋到了第四页？”');
  const topic=local({
    empirical:['the comparison','实验对照'],theory:['the proof','证明里的假设'],
    repro:['reproducibility','别人怎么复现'],mild:['the main claim','核心贡献'],
  }[f.lens]||['the claim','文章的结论']);
  return opening+tr(` “Take Reviewer ${f.reviewer} on ${topic}. We lost this round. What goes in the next draft?”`,
    `“先看审稿人 ${f.reviewer}。就说${topic}这块吧。这轮没戏了，下版怎么改？”`);
}

export function prelimView(s,{key,info:f}) {
  const grade=f.gpa.toFixed(2);
  const target=shortLabel(s.month+(f.delay||0),s);
  const location=key==='deferral'||key==='fileClosed'?tr('Registrar','教务处'):prof(s.advisor);
  const stamp=tr('Prelim · ','预考 · ')+location+' · GPA '+grade;
  const view=(art,line)=>chapter(art,prelimTitle({key}),line,labels(),stamp);
  if(key==='firstYear') {
    const date=shortLabel(s.milestones.prelimMonth,s);
    return view('office',tr(`“For the ${date} prelim I need a GPA of 3.50 and proof you submitted one paper. A rejection counts. A file called FINAL doesn’t.”`,
      `“${date}预考，GPA 至少 3.50，还得投过一篇论文。拒信算，文件名叫「最终版」不算。”`)+
      '\n'+(f.submitted?tr('“We have your receipt. Now, what do I tell them when you leave the room?”',
        '“回执有了。等你出了会议室，我该怎么跟他们介绍你？”'):
        tr('“They’ll ask me if I want you back next year. Give me something to show them.”',
          '“他们会问我，明年还想不想留你。总得给我点东西往桌上放吧。”')));
  }
  if(key==='deferral'||key==='fileClosed'||key==='missing') {
    const missing=[f.gpa<3.5&&tr(`GPA ${grade} is below 3.50`,`GPA ${grade}，没到 3.50`),
      !f.submitted&&tr('no submission receipt','缺一篇正式投稿的回执')].filter(Boolean).join(tr(' and ','，'));
    const next=key==='fileClosed'?tr('The final deadline has passed. The committee can’t hear your case.',
      '最后期限过了。材料没齐，预考开不了。'):
      key==='deferral'?tr(`I can move the prelim to ${target}. It won’t count as an attempt.`,
        `预考改到 ${target}，这次不算挂科。`):
        tr('I need a submission, even if they turn it down. What can we finish this week?',
          '先投出去，哪怕被拒也算。这周能补什么？');
    return view('report',tr('File check · ','材料核对 · ')+missing+'\n“'+next+'”');
  }
  const course=f.gpa<3.5?tr('\nOne more snag. Your GPA needs to reach 3.50.','\n还有件事，GPA 得补到 3.50。'):'';
  if(key==='rejected') return view('lab',letter(f)+course);
  const venue=f.venue||tr('The conference','会议那边');
  if(key==='accepted') return view('office',
    tr(`“${venue} accepted it. Seven slides. Say who did what, then stop.” Your advisor deletes the other forty-six.`,
      `“${venue} 都收了。留七页，分工讲清楚就收工。”导师替你删了剩下四十六页。`)+course);
  return view('lab',tr(`“Still under review at ${f.venue||'the conference'}? Fine. I’ll ask what they can’t put in writing.” Your advisor sets a timer. “Two years for this?”`,
    `“${venue}还在审？行，我来问点他们不方便写进评语的。”导师按下秒表。“两年就做了个这？”`)+course);
}
