import { requirement } from '../data/degree.js';
import { NOTICE_MONTH, PUSH_MONTH, finalBell, longRun } from '../data/horizon.js';
import { lastYearChoices, meeting } from '../data/last-year.js';
import { manuscripts } from '../data/manuscripts.js';
import { sealedPaper } from '../data/story.js';
import { award, effects, editable, log, message, say } from './state.js';
import { decision, narrate } from './terms.js';
import { syncProject } from './paper.js';

const writable=p=>editable(p) && !p.wizardStep && !['Ready','Rejected'].includes(p.status) && p.draft<100;
const paperFor=s=>manuscripts(s).filter(writable).sort((a,b)=>b.progress-a.progress)[0];
const thesisFor=s=>s.projects.find(p=>p.kind==='thesis' && writable(p));

// A full-desktop player may spend a whole term outside the Manager. Leave
// an invitation in their inbox even if the meeting itself is postponed.
export function enrollmentUpdate(s) {
  if(s.month===NOTICE_MONTH+1) {
    const ref={pair:[
      'A new student asks if you work here. You reach for the student ID you just renewed.',
      '新生问你是不是这里的教职工。你掏出了刚续期的学生证。',
    ]};
    log(s,say(s,'',ref),false,ref);
    award(s,'furniture');
  }
  if(s.journey.active) return;
  const notice=s.month===NOTICE_MONTH?
    [['Enrollment renewed','学籍续期'],['You have through year eight. Come see me about next fall.','学籍续到博八结束。来一趟，聊聊秋天的安排。']]:
    s.month===PUSH_MONTH?
      [['Re: Re: Re: Expected graduation','回复：回复：回复：预计毕业时间'],['Seven years. Bring whatever you have. We’re setting a date.','七年了。手里有多少带多少。今天谈毕业。']]:
      s.month===finalBell(s)?
        [['Four months left','最后四个月'],['August is the limit. Bring the latest file, even if its name still says draft.','最晚到八月。把最新版带过来，文件名里有“草稿”也行。']]:null;
  if(notice) message(s,s.advisor.name,say(s,'',{pair:notice[0]}),say(s,'',{pair:notice[1]}),'dashboard');
}

function meetingKey(s,g) {
  if(s.month<PUSH_MONTH) return !meeting(s,'renew') && 'renew';
  const push=meeting(s,'push');
  if(!push) return 'push';
  if(push.choice==='bind' && s.month>push.month && g.kind==='defense' && g.agreed &&
      g.have<g.need && !meeting(s,'appendix')) return 'appendix';
  if(s.month>=finalBell(s) && !meeting(s,'bell')) return 'bell';
}

// Stop at the first free page of each deadline month. A report covers a
// student away on leave. Neither a full paper ledger nor an empty one can
// silence the advisor. Keep sealed decisions and an open viva intact.
export function lastYearScene(s) {
  if(!longRun(s) || s.month<NOTICE_MONTH || s.phase!=='playing' ||
     !['plan','report'].includes(s.stage) || s.event || !s.advisor || !s.program ||
     s.milestones.graduated || s.thesis?.deposited || sealedPaper(s)) return;
  const g=requirement(s);
  const key=meetingKey(s,g);
  if(!key) return;
  const paper=!!paperFor(s);
  const focus=s.thesis?s.thesis.done<s.thesis.needed?'revisions':'prep':
    thesisFor(s)?'thesis':paper && (g.kind!=='defense' || g.have<g.need)?'paper':'prep';
  const ids=lastYearChoices[key==='push' && s.thesis?'edit':key];
  return decision('lastYear',ids,{g,focus,paper},key);
}

function writingSession(s,focus,amount) {
  if(focus==='revisions') {
    let left=2;
    for(const item of s.thesis.items) {
      const n=Math.min(left,item.effort-item.done);
      item.done+=n;
      s.thesis.done+=n;
      left-=n;
      if(!left) break;
    }
  } else if(focus==='prep') {
    effects(s,{readiness:8,confidence:4});
  } else {
    const file=focus==='thesis'?thesisFor(s):paperFor(s);
    file.draft=Math.min(100,file.draft+amount);
    syncProject(s);
  }
}

export function playLastYear(s,p,{info:{g,focus,paper}}) {
  p.result=g.kind;
  p.value=Math.max(0,g.need-g.have);
  p.ref=s.advisor.id;
  switch(p.choice) {
    case 'teach':
      effects(s,{money:900,energy:-10,stress:6});
      return narrate(s,p,'The fall section pays $900. One student was in middle school when you started here.',
        '秋季助教补贴 900 美元。点名时算了算，你入学那年，有个学生还在上初中。');
    case 'handoff':
      writingSession(s,focus,16);
      effects(s,{energy:-7,hope:6});
      return narrate(s,p,'You write down how to run the code. Your advisor pastes it straight into Methods.',
        '你把“这玩意儿怎么跑”写进交接文档。导师把标题改成了“研究方法”。');
    case 'rest':
      effects(s,{money:-180,energy:18,health:7});
      return narrate(s,p,'Two nights away for $180. You catch yourself looking for the university Wi-Fi in the woods.',
        '花 180 美元出去住了两晚。在林子里，下意识地搜了一下校园网。');
    case 'bind':
      writingSession(s,focus,25);
      effects(s,{energy:-9});
      return narrate(s,p,'Your advisor crosses out “venue” and writes “chapter.” The committee still wants a defense. The room can be booked on one month’s notice.',
        '导师把“拟投期刊”划掉，改成“第几章”。答辩照考，订教室只要提前一个月。');
    case 'publish':
      writingSession(s,paper?'paper':'prep',20);
      effects(s,{hope:6});
      return narrate(s,p,'You keep the publication plan. Your advisor replies to a draft before you can send “Sorry, wrong attachment.”',
        '还是按原来的约定争取录用。你还没来得及发“抱歉，附件传错了”，导师就回了批注。');
    case 'edit':
      writingSession(s,focus,0);
      effects(s,{energy:-7});
      return narrate(s,p,'Your advisor deletes “perhaps” from the correction list. You delete “perhaps” from your graduation date.',
        '导师删掉了修改意见里的“或许”。你删掉了毕业日期前的“有望”。');
    case 'limits':
    case 'replicate': {
      const replicate=p.choice==='replicate';
      effects(s,replicate?{energy:-16,readiness:9,trust:3}:{energy:-9,readiness:4});
      const line=replicate?['You attach the scripts. A committee member gets the same results on the first try and asks you to check again.',
        '附上复现脚本。委员一次就跑出了相同结果，觉得蹊跷，让你再检查一遍。']:
        ['You plot the failed runs. The boundary of the method is now the best figure in the dissertation.',
          '把失败的实验画成图，标出方法在哪儿失效。整本大论文里，这张图最清楚。'];
      return narrate(s,p,line[0]+' The committee counts the remaining work as dissertation chapters.',
        line[1]+'委员会同意把余下的工作按学位论文章节验收。');
    }
    case 'sprint':
      writingSession(s,focus,30);
      effects(s,{energy:-12,health:-4});
      return narrate(s,p,'At 3 a.m. the library printer works. You make a second copy in case this never happens again.',
        '凌晨三点，图书馆的打印机居然能用。怕以后再没这种机会，你多打了一份。');
  }
}
