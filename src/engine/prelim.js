import { objectiveRun, prelimRecord, prelimGpa } from '../data/objectives.js';
import { sealedPaper } from '../data/story.js';
import { revealedPapers } from '../data/album.js';
import { manuscripts, waiting } from '../data/manuscripts.js';
import { activeProject, editable, effects, finish, say } from './state.js';
import { syncProject } from './paper.js';
import { t } from '../i18n/index.js';
import { decision, narrate } from './terms.js';

// Work from the actual letter. A desk rejection has no imaginary reviewer #2.
// Keep the question on the bookmark even after a revision replaces the reviews.
function letter(s,status) {
  if(status==='review') return {venue:manuscripts(s).find(waiting)?.submissionHistory?.at(-1)?.venue};
  const rejection=status==='rejected';
  const d=revealedPapers(s).findLast(x=>x.file.outcome.endsWith('Reject')===rejection);
  if(!d) return {};
  const {file,project,attempt}=d;
  const reviews=file.reviewers||[];
  const toughest=reviews.reduce((low,r)=>!low || r.score<low.score?r:low,null);
  return {venue:file.venue,id:project.id,attempt,reviewer:toughest?reviews.indexOf(toughest)+1:0,
    lens:toughest?toughest.concern||'mild':'desk'};
}

function help(s,f) {
  const low=f.gpa<3.5;
  const draft=activeProject(s);
  // A submitted paper and an advisor's review copy are read-only.
  const work=editable(draft) && draft.kind!=='thesis' && !draft.prior && draft.status!=='Ready' && !draft.wizardStep;
  if(!f.submitted && work) return low?['both','course','draft']:['draft','advisor'];
  return low?['course','study']:['advisor','practice'];
}

export function prelimScene(s) {
  if(!objectiveRun(s) || s.phase!=='playing' || !s.advisor || !s.program || s.journey.vote ||
     sealedPaper(s) || (s.milestones.prelim && s.milestones.prelim!=='retake')) return;
  const due=s.stage==='milestone' && s.milestoneKind==='prelim';
  if(!due && (s.stage!=='plan' || s.month<12 || s.leaveWeeks || s.pendingRelocation || s.event)) return;
  const f=prelimRecord(s);
  const pages=s.journey.pages.filter(p=>p.kind==='prelimPrep');
  const seen=key=>pages.some(p=>p.key===key);
  const show=(key,ids,extra)=>decision('prelimPrep',ids,{...f,...extra},key);
  if(due && !f.eligible) {
    if(s.month>=34) return show('fileClosed',[s.coursework>=55?'master':'fail']);
    return show('deferral',help(s,f),{delay:Math.min(34-s.month,f.submitted?2:3),
      prior:pages.filter(p=>p.key==='deferral').length});
  }
  if(!due && s.month<=16 && !seen('firstYear')) {
    const ids=help(s,f);
    if(ids.length<3 && !ids.includes('advisor')) ids.push('advisor');
    return show('firstYear',ids);
  }
  if(!due && s.month<s.milestones.prelimMonth-2) return;
  // A late rejection earns a workshop even if the group already rehearsed
  // a pending review. A deferral must not loop through the same warm-up.
  if(seen(f.status) || (f.status!=='rejected' && pages.some(p=>p.key!=='firstYear'))) return;
  const ids={
    accepted:['credit','advisor','sleep'],
    rejected:['evidence','rewrite','model'],
    review:['practice','advisor','limit'],
    missing:help(s,f),
  }[f.status];
  if(f.submitted && f.gpa<3.5) ids.splice(0,1,'course');
  return show(f.status,ids,f.submitted?letter(s,f.status):{});
}

const work={
  course:[{coursework:18,skill:{math:6},readiness:5,energy:-9,stress:3},
    'You redo the final project for credit. The professor checks the proof. You check the second decimal place.',
    '期末大作业重做，老师同意重新计分。老师盯着证明，你盯着小数点后第二位。'],
  study:[{coursework:11,skill:{math:4},energy:-4,peerBond:5,stress:-3},
    'You and a classmate take a short course for credit. Between you, one working calculator.',
    '跟同学一起修了门小学分课。两个人，一台能用的计算器。'],
  both:[{coursework:12,skill:{math:4},progress:15,draft:15,energy:-13,health:-4},
    'Saturday goes to a graded problem set. Sunday goes to the paper. Monday files a noise complaint.',
    '周六补交计分作业，周日补论文。周一的闹钟响了，你以为是周五的。'],
  draft:[{progress:20,draft:22,writingQuality:4,energy:-10},
    'You cut the second claim. The first finally gets a results section. Save a copy, then send it through review.',
    '砍掉第二个论点，第一个总算有地方放结果了。导师看完稿，还得把它正式投出去。'],
  advisor:[{trust:8,satisfaction:7,conflict:-4,energy:-4},
    '“Tell me the part you’re worried they’ll ask about.” You do. Your advisor stops checking the time.',
    '“挑个你最怕他们问的地方，讲给我听。”你才讲了半分钟，导师就说：“等一下，咱们从这儿重来。”'],
  practice:[{readiness:10,skill:{communication:3},energy:-6,stress:4},
    'At the third interruption you finish the sentence anyway. A labmate taps the timer. “Nine seconds. Again.”',
    '第三次被打断，你终于把话说完了。同门按停秒表。“九秒。再来。”'],
  limit:[{readiness:6,skill:{writing:3},trust:4,stress:-4},
    'You circle the limit of your claim. It’s roughly the size of the data you have. A first.',
    '你照着实验表重写了结论。“所有情况”改成了“表中这三种情况”。'],
  credit:[{readiness:5,labBond:5,trust:4},
    'You put everyone’s initials next to their contribution. “That little line was six months,” someone says.',
    '给每项工作标上负责人。同门指着一行小字：“我的半年在这里。”'],
  sleep:[{energy:10,stress:-6},
    'A labmate volunteers to guard the slides. When you wake up, there are still seven.',
    '同门答应替你守着幻灯片。一觉醒来，居然还是七页。'],
  evidence:[{readiness:9,skill:{research:4},energy:-7,labBond:4},
    'Three people crowd the whiteboard. One finds a test you can run before lunch. You photograph it before anyone adds a second.',
    '三个人挤在白板前，有人想出一个午饭前就能做完的检验。你抢在第二个建议出现前拍了照。'],
  rewrite:[{readiness:6,skill:{writing:5},stress:-5},
    'You read the revised claim aloud. For once the person at the back puts their hand down.',
    '你把改过的结论读了一遍。后排那只举了半天的手，终于放下了。'],
  model:[{trust:8,satisfaction:5,conflict:-3,skill:{communication:3},energy:-3},
    '“Start with what we agree on.” Your advisor hands you the pen. “The word ‘we’ is doing some work here.”',
    '“先写双方都同意的部分。”导师把笔递给你。“主语用‘我们’。这次我也算在里面。”'],
};

function close(s,p) {
  const master=p.choice==='master';
  const title=master?['One degree, a different ending','另一张学位证']:['The last filing date','最后一次交材料'];
  const body=master?
    ['The prelim deadline passes. Your coursework earns you a master’s. The registrar puts your transcript and a forwarding form in one envelope.',
      '预考材料没能在截止前补齐。修过的学分够领硕士学位。教务员把成绩单和改寄地址的表格装进同一个信封。']:
    ['The last prelim date passes. You leave without a degree. Before your account closes you send yourself a copy of the work you did here.',
      '最后一次预考的日期过了。你没拿到学位。账号注销前，你给自己寄了一份在这里做过的工作。'];
  finish(s,p.choice,say(s,'',{pair:title}),say(s,'',{pair:body}));
  s.ending.pairs={title,body};
  narrate(s,p,...body);
}

export function playPrelim(s,p,scene) {
  const current=prelimScene(s);
  if(!current || current.key!==p.key || current.key!==scene?.key || !current.options.some(o=>o.id===p.choice))
    throw new Error(t('That action is unavailable.'));
  const f=current.info;
  if(p.key==='fileClosed') return close(s,p);
  if(p.key==='rejected') {
    p.result=f.lens||'desk';
    if(f.id) { p.ref=f.id; p.value=f.attempt; }
  }
  const [delta,en,zh]=work[p.choice];
  effects(s,delta);
  if(delta.draft) syncProject(s);
  const gpa=prelimGpa(s);
  const marks=gpa!==f.gpa?' GPA '+f.gpa.toFixed(2)+' → '+gpa.toFixed(2):'';
  if(p.key!=='deferral') return narrate(s,p,en+marks,zh+marks);

  // The month has already been worked. Close its report exactly once,
  // then continue through the ordinary research and submission pipeline.
  p.nextExam=s.month+f.delay;
  s.milestones.prelimMonth=p.nextExam;
  s.report={...s.report,monthsCovered:1,advanceMonths:1};
  s.stage='report';
  s.milestoneKind=null;
  const desk=f.prior?'The registrar recognizes your footsteps.':'The room goes to the next student.';
  const office=f.prior?'教务员听脚步就认出了你。':'会议室让给了下一位同学。';
  const months=f.delay;
  narrate(s,p,desk+' Prelim moved back '+months+' month'+(months===1?'':'s')+'.'+marks,
    office+'预考顺延 '+months+' 个月。'+marks);
}
