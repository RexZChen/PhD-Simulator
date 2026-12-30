import { interviewQuestions } from '../data/threads.js';
import { tr } from './reader-text.js';

// Count stages, not taps. Optional interviews can be skipped entirely and
// opening the same packet one envelope at a time must not move the finish line.
const progress=(current,stage,goal)=>({stage,goal,current,total:6});

function preparation(s,kind) {
  if(kind==='gift') return progress(1,tr('Check the desk','看看桌上'),
    tr('Decide what to do with the gift','要带上前人留下的东西吗？'));
  if(kind==='route') {
    if(!s.flags?.secondCycle) return progress(1,tr('Start applying','开始申请'),
      tr('Pick a priority. We’ll shortlist six schools','选个标准，系统帮你筛出六所学校'));
    const last=s.journey?.pages?.find(p=>p.kind==='route' && !p.again)?.choice;
    return progress(1,tr('Apply again','重新申请'),
      last==='rent'?tr('Rent came first last year. Change it?','上回先算房租，这次要换吗？'):
      last==='topic'?tr('Lab fit came first last year. Change it?','上回先看研究方向，这次要换吗？'):
      tr('Use last year’s file to pick six schools','沿用去年的材料，重新选六所学校'));
  }
  if(kind==='statement') return progress(2,tr('Edit your statement','改个人陈述'),
    tr('Cut four pages to two. Where do you start?','四页压成两页，先改哪儿？'));
  if(kind==='writer') return progress(3,tr('Ask for a letter','请人写推荐信'),
    tr('Two said yes. Pick your third reference','已有两人答应，选第三位推荐人'));
  return progress(3,tr('Submit applications','递交申请'),
    tr('Finish filing with your current materials','用备好的材料完成申请'));
}

function interview(s,scene) {
  const calls=s.applications.filter(a=>a.interview);
  const app=scene.info?.app || calls.find(a=>!a.interview.done);
  if(!app) return progress(4,tr('Wait for decisions','等学校回信'),
    tr('Check the portal in March','三月再查申请系统'));
  const number=calls.filter(a=>a.interview.done).length+1;
  if(app.interview.story && scene.info?.q) {
    const {round,prep,number:i,total}=scene.info.q;
    const stage=round===2?tr('Second interview','复试'):tr('First interview','初面');
    const school=tr(`School ${number}/${calls.length}`,`第 ${number}/${calls.length} 所`);
    return progress(4,stage,school+' · '+(prep?tr(`Prepare for ${total} questions`,`准备上场 · 共 ${total} 题`):
      tr(`Question ${i} of ${total}`,`第 ${i}/${total} 题`)));
  }
  const call=tr(`Call ${number} of ${calls.length} · `,`第${number}场（共${calls.length}场）· `);
  if(scene.kind==='reuse') {
    const n=scene.info.repeated.length;
    return progress(4,tr('Choose how to answer','选择答法'),
      call+tr(`Reuse ${n} answer${n===1?'':'s'}?`,`${n}道旧题，照上次答？`));
  }
  const stage=tr('Join the interview','参加面试');
  if(scene.kind==='resume') return progress(4,stage,call+tr('Continue the call','接着面试'));
  const {step,qs}=app.interview;
  const pending=(qs || interviewQuestions.map(q=>q.id)).slice(step);
  const pages=s.journey?.pages || [];
  const here=p=>p.ref===app.schoolId && !!p.again===!!s.flags?.secondCycle;
  const reuse=pages.some(p=>p.kind==='reuse' && here(p) && p.choice==='same');
  let left=pending.length;
  if(reuse) {
    // The question number in the scene includes automatic replies. Count
    // only prompts still needing a tap, even if a saved answer comes last.
    const saved=new Map(pages.filter(p=>p.kind==='interview' && !here(p)).map(p=>[p.key,p.choice]));
    left=pending.filter(id=>!interviewQuestions.find(q=>q.id===id)?.options.some(o=>o.id===saved.get(id))).length;
  }
  return progress(4,stage,call+tr(`${left} question${left===1?'':'s'} left to answer`,`还需亲答${left}题`));
}

function letters(s,scene) {
  // Only the envelope count is public. In particular, never read s.offers
  // or the new status of a waitlisted application while the letter is sealed.
  const n=scene.info.length;
  if(s.april) return progress(6,tr('Check the waitlist','查候补结果'),
    tr(`Open ${n} April update${n===1?'':'s'}`,`拆开 ${n} 封四月回信`));
  const stage=tr('Read decisions','读学校回信');
  const pages=s.journey?.pages || [];
  if(s.flags?.secondCycle && !pages.some(p=>p.kind==='letters' && p.again)) {
    const last=pages.find(p=>p.kind==='route' && !p.again)?.choice;
    const now=pages.find(p=>p.kind==='route' && p.again)?.choice;
    if(last && now) {
      const priority=now==='rent'?tr('rent','算房租'):tr('lab fit','看方向');
      const change=last===now?tr('Still prioritizing ','仍先'):tr('Switched to ','改为先');
      return progress(5,stage,change+priority+tr(` · Open ${n} letter${n===1?'':'s'}`,` · 拆开 ${n} 封信`));
    }
  }
  return progress(5,stage,n===1?tr('Open the last envelope','拆开最后一封信'):
    tr(`Open ${n} letters, together or one by one`,`还剩 ${n} 封，可以全拆或逐封看`));
}

export function applicationProgress(s,scene) {
  if(!s || !scene) return null;
  if(s.phase==='prep') return preparation(s,scene.kind);
  if(s.phase==='application') return progress(3,tr('Submit applications','递交申请'),
    scene.info?.desktop?tr('Finish your application on the desktop','去完整桌面完成申请'):
    tr('Finish filing before the December deadline','十二月截止前完成递交'));
  if(s.phase==='interviews') return interview(s,scene);
  if(s.phase!=='admissions') return null;
  if(scene.kind==='letters') return letters(s,scene);
  if(scene.kind==='correction') return progress(s.april?6:5,tr('Reply to the school','回复学校'),
    scene.key==='seat'?tr('Appeal the withdrawal or move on','争取另一个名额，或放弃这所学校'):
    tr('Ask for funding or turn down the place','另找资助，或放弃这所学校'));
  if(scene.kind==='again') return s.flags?.secondCycle?
    progress(6,tr('Close the file','结束申请'),tr('See how these two cycles end','读完这两轮申请的结局')):
    progress(6,tr('Reapply in October','十月再申请'),tr('Keep your statement and letters','留好文书和推荐信，下一轮接着用'));
  if(scene.kind==='offer') {
    const wait=scene.options.some(o=>o.id==='wait');
    const n=scene.options.length-Number(wait);
    if(!n) return progress(5,tr('Stay on the waitlist','保留候补资格'),
      tr('Check back in April','等四月的候补结果'));
    return progress(6,tr('Choose an advisor','选定导师'),wait?
      tr('Pick a lab or wait until April','现在选实验室，或等四月的候补'):
      n===1?tr('Confirm your school and advisor','确认学校和导师，接受这份录取'):
      tr(`Compare ${n} offers and pick a lab`,`从 ${n} 份录取中选定实验室`));
  }
  return progress(s.april?6:5,tr('Check for updates','查申请进度'),
    tr('Go back to the application portal','回申请系统查看进度'));
}
