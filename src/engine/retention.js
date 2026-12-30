// A supervisor who can afford to keep a productive student for one more term.
// This is a hold on the room request, not a change to the program minimum.
import { connection, past, requirement } from '../data/degree.js';
import { openQuestion, writtenDeal } from '../data/defense-talk.js';
import { isReading } from '../data/journey.js';
import { onSabbatical } from './advisor.js';
import { circumstance, directive } from './callbacks.js';
import { effects, lastName } from './state.js';
import { decision, narrate } from './terms.js';
import { feasibleGraduationTarget } from './timeline.js';
import { roll } from './probability.js';

export function retentionSettled(s) {
  return !!s.advisor && past(s,'retention')?.ref===s.advisor.id;
}
export function retentionDelay(s) {
  return retentionSettled(s) ? past(s,'retention').value || 0 : 0;
}

// A name on an old committee form alone is a poor introduction. In
// particular, the best-known person in the room may never have read the file.
function possibleChair(s) {
  const picked=past(s,'committee');
  const members=(s.committee||[]).filter(name=>name && name!=='Prof. '+s.advisor.name &&
    !s.formerAdvisors?.some(a=>name==='Prof. '+a.name));
  const candidates=members.map(name=>{
    const role=picked?.ref===name ? picked.choice : null;
    const c=s.contacts?.find(c=>c.kind==='prof' && 'Prof. '+c.name===name);
    if(c?.letter==='no' || c?.status==='advisor') return;
    const active=c?.status==='active' && c.regard>=42;
    const paper=s.projects.some(p=>!p.prior && p.kind!=='thesis' && p.status!=='Abandoned' &&
      p.collaborators?.some(x=>x===name || 'Prof. '+x===name));
    if(paper || active && c.done>0) return {name,tie:'ally',chance:.93};
    if(role==='ally' || active && (c.letter==='yes' || past(s,'portfolio')?.ref===c.id))
      return {name,tie:'mentor',chance:.84};
    if(role==='reader') return {name,tie:'reader',chance:.75};
    if(active && (c.talks>=2 || past(s,'course')?.ref===c.id)) return {name,tie:'course',chance:.66};
    if(role==='star') return {name,tie:'star',chance:.21};
    return {name,tie:'stranger',chance:.12};
  });
  return candidates.filter(Boolean).sort((a,b)=>b.chance-a.chance)[0];
}

export function retentionScene(s) {
  if(!isReading(s) || openQuestion(s) || s.phase!=='playing' || s.stage!=='plan' || !s.advisor || !s.program ||
    s.month<36 || s.month>55 || s.milestones.proposal!=='pass' || s.milestones.defenseMonth!=null ||
    s.event || s.thesis || s.leaveWeeks>0 || s.internship || s.pendingRelocation || s.journey.returning ||
    s.flags.remoteTerm || s.flags.remoteAdvisor || s.flags.fundingGap || s.raLost?.until>s.month ||
    s.flags.defenseCleared || s.flags.oneMorePaper || s.milestones.plannedDefense>63 ||
    s.advisorTenure?.status==='notice' || s.supervision?.kind==='handover' || onSabbatical(s) ||
    past(s,'retention') || past(s,'signature')) return;
  const pi=s.advisor, g=requirement(s,'defense');
  if(g.have<g.need || pi.ambition<65 || pi.caring>=75 || (!directive(s) && pi.archetype!=='ghost')) return;
  const f=past(s,'fund');
  const grant=f?.choice==='help' && f.ref===pi.id && f.result==='won';
  if(pi.funding<66 && !grant) return;
  const extra=g.have>g.need;
  if(connection(s)<51 && !(extra && s.relationship.trust>=36) && !grant) return;
  // One fixed propensity per run. Revisiting the plan every week never
  // rerolls it. PIs are less likely to reopen the question in year five.
  const propensity=({warlord:.9,empire:.76,star:.51,ghost:.32})[pi.archetype] ?? .24;
  if(circumstance(s,0x71bc)>=(propensity+(extra?.08:0)+(grant?.12:0))*(s.month>43?.62:1)) return;
  const minutes=past(s,'minutes');
  const signed=writtenDeal(s) || minutes?.choice==='copy' || (s.flags.committeeBacking && past(s,'refusal')?.choice==='committee') ||
    (minutes?.choice==='mail' && minutes.result==='confirmed' && minutes.ref===pi.id);
  const chair=possibleChair(s);
  const ids=['handover',...(chair?['chair']:[]),'stay'];
  return decision('retention',ids,{chair,grant,signed,have:g.have,need:g.need});
}

function changeChair(s,chair) {
  s.flags.independentChair=chair.name;
  s.flags.committeeBacking=true;
  // A different chair can put a target on file. The draft must still pass
  // its read and the degree requirements are checked again at booking.
  const month=s.milestones.plannedDefense ?? feasibleGraduationTarget(s,5).month;
  const year=Math.floor(month/12)+1;
  s.grad={...s.grad,asked:true,askedMonth:s.month,settled:true,condition:null,burned:false,targetMonth:month,targetYear:year};
  s.milestones.plannedDefense=month;
  s.milestones.targetGradYear=year;
}

export function playRetention(s,p) {
  const scene=retentionScene(s);
  if(!scene?.options.some(o=>o.id===p.choice)) throw new Error('The committee is no longer considering this request.');
  const {chair,signed}=scene.info;
  p.ref=s.advisor.id;
  if(p.choice==='stay') {
    p.value=6;
    p.result='stayed';
    effects(s,{satisfaction:10,trust:7,dependency:10,hope:-7,stress:5});
    narrate(s,p,'Six months go on the calendar. The lab manager renews your key card before you make it back to your desk.',
      '答辩往后挪了半年。你还没走回工位，门禁卡续期的短信就到了。');
    return;
  }
  if(p.choice==='handover') {
    p.value=signed?1:3;
    p.result=signed?'filed':'training';
    effects(s,{energy:-11,stress:8,trust:-4,skill:{teaching:4}});
    narrate(s,p,...(signed?[
      'You attach the signed minutes. “A month, then.” The new student asks if this conversation is in the handover notes.',
      '你附上签过字的纪要。“那就一个月吧。”新人问，刚才这段对话交接文档里有吗。']: [
      '“Until they can run it alone.” You get that down to three months. The new student quietly asks for the old slides.',
      '“带到能独立干活为止。”你把这句话谈成了三个月。新人悄悄找你要了去年的课件。']));
    return;
  }
  const success=roll(s,chair.chance);
  const refuse=roll(s,(s.advisor.toxicity+50-s.advisor.caring)/130+(success?.12:0));
  const name=lastName(chair.name);
  p.result=success?'changed':'declined';
  p.value=success?0:6;
  if(success) changeChair(s,chair);
  if(refuse) s.flags.withheldBy=s.advisor.id;
  effects(s,{trust:-16,satisfaction:-10,conflict:12,stress:10,dependency:success?-16:4,hope:success?8:-10});
  const [en,zh]=success ? [
    `Prof. ${name} takes the chair. No extra term.`,
    `${name} 老师签了主席栏的空格，不用多留了。`] : [
    `Prof. ${name} forwards your email to your PI. The six months stand.`,
    `${name} 老师把邮件转给了导师。还是得多留半年。`];
  narrate(s,p,en+(refuse?' Your PI replies, “Ask them for your next letter, too.”':' Your advisor moves the next meeting up to eight.'),
    zh+(refuse?'导师回信：“下封推荐信也找这位写吧。”':'导师把下次组会提前到了早上八点。'));
}
