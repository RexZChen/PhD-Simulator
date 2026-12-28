import { past } from '../data/degree.js';
import { effects, lastName } from './state.js';
import { decision, narrate } from './terms.js';

// The other seats were drawn with the cohort. Leave the last one to the
// student, while there is still time to build a relationship before the qual.
export function committeeScene(s) {
  if(s.month<23 || s.month>34 || s.milestones.proposal || !s.milestones.prelim ||
     s.milestones.prelim==='retake' || s.leaveWeeks || s.pendingRelocation || s.flags.remoteTerm ||
     !s.committee?.length || s.letters?.asked?.length || past(s,'committee')) return;
  const occupied=new Set([...s.committee,s.advisor.name,...(s.formerAdvisors||[]).map(a=>a.name)]
    .map(n=>n.replace(/^Prof\. /,'')));
  const profs=(s.contacts||[]).filter(c=>c.kind==='prof' && c.status==='active' && c.letter!=='no' &&
    !occupied.has(c.name));
  const ally=profs.filter(c=>c.regard>=46 && (c.talks || c.done || c.letter==='yes'))
    .sort((a,b)=>b.done-a.done || b.regard-a.regard)[0];
  const star=s.advisors.filter(a=>a.schoolId!==s.program.id && !occupied.has(a.name) &&
      !s.contacts?.some(c=>c.name===a.name))
    .sort((a,b)=>Number(b.topic===s.player.profile.topic)-Number(a.topic===s.player.profile.topic) ||
      b.prestige-a.prestige)[0];
  if(!star && !ally) return;
  const names={reader:s.committee[0]};
  if(ally) names.ally='Prof. '+ally.name;
  if(star) names.star='Prof. '+star.name;
  return decision('committee',Object.keys(names),{names,ally});
}

export function playCommittee(s,p) {
  const {names,ally}=committeeScene(s).info;
  p.ref=names[p.choice];
  s.committee[0]=p.ref;
  const name=lastName(p.ref);
  if(p.choice==='ally') {
    ally.regard=Math.min(100,ally.regard+10);
    ally.talks++;
    ally.lastContact=s.month;
    p.result=ally.id;
    narrate(s,p,`Prof. ${name} sends back your old diagram with a new arrow. “I’ve been thinking about this.”`,
      `${name} 老师把你以前那张图又发了回来，多画了个箭头。“我后来又想了想。”`);
  } else if(p.choice==='star') {
    // A name can get a talk noticed. It cannot make someone know the work.
    effects(s,{academicCapital:6});
    narrate(s,p,`Prof. ${name} accepts. Their assistant asks which of the three attachments you’d like them to read.`,
      `${name} 老师答应了。助理来信问，三个附件里最希望老师看哪一个。`);
  } else {
    narrate(s,p,`At 6:40 a.m. Prof. ${name} asks about a minus sign on page 12. Somebody got to page 12.`,
      `早上六点四十，${name} 老师问第十二页的负号是不是少了。居然有人看到了第十二页。`);
  }
}
