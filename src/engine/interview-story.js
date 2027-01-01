import { cards,cases,closers,callbacks,invites,interviewIds,secondInterview,answerDelta,
  answerLabel,interviewHost,validInterviewReference } from '../data/interview-story.js';
import { getLanguage,t } from '../i18n/index.js';
import { personName } from '../i18n/people.js';
import { interviewQuestions } from '../data/threads.js';
import { say } from './state.js';
import { pickFresh,roll,clamp } from './probability.js';

// Sample without replacement within a filing, including when a player
// visits the desk and takes the calls out of order. Draw no offer here.
export function newInterview(s,app,school) {
  const poi=s.advisors.find(a=>a.id===app.poiId);
  const lead=pickFresh(s,'interviewCases',Object.keys(cases));
  const ending=pickFresh(s,'interviewEndings',closers);
  const caller=pickFresh(s,school.prestige>=90?'callback':'panel',Object.keys(callbacks));
  // Some professors keep a short slot. At the most selective departments
  // everybody gets the extra question before the invitation decision.
  const voice=poi?.archetype || 'parent';
  const longer=school.prestige>=90 || school.prestige>=85 && ['parent','warlord'].includes(voice);
  const story={version:1,lead,closer:longer?ending:null,caller,voice,fit:poi?.topic===s.player.profile.topic};
  return {story,questions:[],step:0,delta:0,done:false,qs:interviewIds(story)};
}

const local=pair=>pair[getLanguage()==='zh'?1:0];
const join=(left,right)=>[left[0]+' '+right[0],left[1]+right[1]];
const ready={
  slides:['Backup slide','备用图'],chalk:['Whiteboard','板书'],read:['Paper notes','文献笔记'],
  annotate:['Source notes','记录批注'],rehearse:['Rehearsed','彩排过'],ask:['Lab advice','前辈提醒'],
};
const opening={
  slides:['Keep that slide up.','这张先别翻。'],chalk:['Keep the marker.','笔先别放。'],read:['So you read our paper.','读过我们的论文了吧。'],
  annotate:['Thanks for the notes.','批注收到了。'],rehearse:['Try this one cold.','临场来一道。'],ask:['You know our lab, then.','组里的事你听说了吧。'],
};
function echo(row) {
  return cards[row.id].options.find(o=>o.id===row.choice)?.echo;
}
// The previous choice, or the specific answer passed on to the callback.
const cueFor=(v,id,number,index=v.step)=>id==='returnCall'?v.questions[2]:
  number===1 || number===2?v.questions[index-1]:null;
function prompt(story,id,number,cue) {
  const card=cards[id];
  if(id==='pack') return join(invites[story.voice],
    ['One evening left. How will you prepare?','还剩一个晚上，怎么准备？']);
  if(id==='returnCall') {
    const [en,zh]=echo(cue) || ['your unfinished answer','你没讲完的部分'];
    return story.caller==='student'?
      ['Three days later, a PhD student emails. “The PI mentioned '+en+'. Can we talk without slides?”',
        '三天后，组里的博士生来信。“老板转了你上次的回答，提到'+zh+'。这次咱俩聊聊，不用放幻灯片。”']:
      ['Three days later, another professor writes. “I heard about '+en+'. Can I borrow ten minutes to talk funding?”',
        '三天后，另一位教授发来邮件。“听说了'+zh+'。能借十分钟聊聊经费吗？”'];
  }
  if(number===1) return join(opening[cue.choice],card.them);
  if(number===2) {
    const prior=echo(cue) || ['Let’s try a concrete case.','换个具体的问法。'];
    return join(prior,card.them);
  }
  return card.them;
}

function position(v,index) {
  const split=v.qs.indexOf('returnCall');
  const round=split>=0 && index>=split?2:1;
  return {round,number:round===1?index:index-split,total:round===1?(v.story.closer?3:2):2};
}

// Reader, old desktop and the auto-interviewer all see the same three
// choices. Keep answer keys, threshold and unearned callbacks out of q.
export function storyStep(app) {
  const v=app.interview;
  if(v.done) return null;
  const id=v.qs[v.step], card=cards[id];
  const {round,number,total}=position(v,v.step);
  const prep=number>0?v.questions[v.step-number]:null;
  const them=prompt(v.story,id,number,cueFor(v,id,number));
  const options=card.options.map(o=>{
    const prepared=!!prep && o.tool===prep.choice;
    const hint=prepared?ready[o.tool]:o.hint;
    return {id:o.id,label:local(answerLabel(v.story,id,o)),check:{skill:o.skill},prepared,...(hint?{hint:local(hint)}:{})};
  });
  return {id,prep:!!card.prep,round,number,total,speaker:round===1?'advisor':v.story.caller,
    them:local(them),options};
}

const silence=['The timer ran out before I could answer.','时间到了，我没来得及回答。'];
const missed=['“You froze for a moment. We’ll leave that one open.”','“刚才你卡了一下。这题先空着吧。”'];
export function storyAnswer(s,app,choice) {
  const q=storyStep(app);
  if(!q) throw new Error(t('The interview is over.'));
  const v=app.interview,card=cards[q.id];
  const o=card.options.find(x=>x.id===choice);
  const timeout=choice==='timeout' && !q.prep;
  if(!o && !timeout) throw new Error(t('Choose an answer.'));
  const prep=q.prep?null:v.questions[v.step-q.number];
  const skill=o?s.player.skills[o.skill]:0;
  const aligned=prep && o?.tool===prep.choice;
  // Even a botched rehearsal gives the student a little practice. Use the
  // same draw on a timeout so waiting out the clock can't reroll the next test.
  const base=q.prep ? .56 : q.number===2 ? .43 : .48;
  const bonus=aligned ? (prep.ok ? .18 : .08) : 0;
  const passed=roll(s,clamp(base+(skill-50)/130+bonus,.15,.88));
  const ok=!timeout && passed;
  const them=prompt(v.story,q.id,q.number,cueFor(v,q.id,q.number)),you=timeout?silence:answerLabel(v.story,q.id,o);
  const reply=timeout?missed:ok?o.good:o.bad;
  v.questions.push({id:q.id,choice,ok,them:local(them),you:local(you),reply:local(reply),
    i18nThem:{pair:[...them]},i18nYou:{pair:[...you]},i18nReply:{pair:[...reply]}});
  if(!q.prep) v.delta+=answerDelta(q.round,ok);
  v.step++;
  if(v.step===v.qs.length && q.round===1 && secondInterview(app)) v.qs=interviewIds(v.story,true);
  v.done=v.step===v.qs.length;
  if(v.done) {
    app.status='under review';
    app.chance=clamp(app.chance+.045+v.delta,.02,.94);
  }
}

// Keep the face independent of the display language. A professor here is the
// original applicant's contact, not necessarily their eventual supervisor.
function byline(s,app,round) {
  const {person,speaker,seed}=interviewHost(s,app,round);
  const name=personName(person);
  const byline=speaker==='student'?local(['A PhD student in the lab','组里的博士生']):
    name?t('Prof. {name}',{name}):speaker==='faculty'?local(['A second faculty member','另一位教授']):
      t('Professor of interest');
  return {speaker,seed,byline};
}

function heading({round,number,total}) {
  if(!number) return round===1?local(['First interview prep','初面准备']):local(['Callback prep','二面准备']);
  const stage=round===1?['First interview','初面']:['Callback','二面'];
  return local(stage)+' · '+local(['Q'+number+'/'+total,'第 '+number+'/'+total+' 问']);
}

// Read an existing transcript row or the active prompt. Asking for an
// unanswered future question yields nothing, including any callback.
export function interviewTurn(s,app,index=app?.interview?.step) {
  const v=app?.interview;
  if(!v?.story || !Number.isInteger(index) || index<0 || index>v.step || index>=v.qs.length) return null;
  const at=position(v,index);
  const row=v.questions[index];
  const text=row?{
    them:say(s,row.them,row.i18nThem),you:say(s,row.you,row.i18nYou),reply:say(s,row.reply,row.i18nReply),
  }:{them:storyStep(app).them,you:'',reply:''};
  return {...byline(s,app,at.round),...at,prep:!at.number,heading:heading(at),...text};
}

function legacyReference(row) {
  const path=row.i18nReply?.p;
  const line=typeof path==='string' && path.split('.').at(-1);
  if(!['goodReply','badReply'].includes(line)) return {reply:row.reply};
  const hint=row.i18nReply.m?.hint?.r?.s;
  if(row.i18nReply.m && !hint) return {reply:row.reply};
  return hint?{line,hint}:{line};
}

// Only first-cycle pages need references. The journal already remembers the
// question, answer and school, so store the missing inputs, never a second
// application or a second copy of both languages.
export function archiveInterviews(s) {
  if(!s.journey?.pages || s.flags.secondCycle) return;
  for(const p of s.journey.pages) {
    if(p.again || !['interview','interviewPrep'].includes(p.kind)) continue;
    const app=s.applications.find(a=>a.schoolId===p.ref);
    const v=app?.interview,row=v?.questions?.[p.value];
    if(!row) continue;
    const call={poi:app.poiId};
    if(v.story) {
      if(row.id!==p.key || row.choice!==p.choice) continue;
      const at=position(v,p.value),cue=cueFor(v,p.key,p.question,p.value);
      call.ok=row.ok;
      call.total=at.total;
      if(p.key==='pack') call.voice=v.story.voice;
      if(at.round===2) call.caller=v.story.caller;
      if(cue) call.cue={id:cue.id,choice:cue.choice};
    } else Object.assign(call,legacyReference(row));
    if(validInterviewReference({...p,call})) p.call=call;
  }
}

// A journal page is keyed by cycle as well as school. A second application
// to the same program must never lend its interviewer or result to the first.
export function interviewEntry(s,p) {
  if(!['interview','interviewPrep'].includes(p?.kind)) return null;
  const app=p.again===!!s.flags.secondCycle && s.applications.find(a=>a.schoolId===p.ref);
  const row=app?.interview?.questions?.[p.value];
  const ref=p.call && validInterviewReference(p)?p.call:null;
  const file=app || {schoolId:p.ref,poiId:ref?.poi,interview:{story:ref}};
  if(!p.round) {
    const card=interviewQuestions.find(x=>x.id===p.key);
    const opt=card?.options.find(x=>x.id===p.choice);
    if(!row && !opt) return null;
    const reply=ref?.line?opt[ref.line].replace('{hint}',()=>ref.hint?t(ref.hint):''):ref?.reply;
    return {...byline(s,file,1),prep:false,heading:t('Transcript'),
      them:row?say(s,row.them,row.i18nThem):card.them,
      you:row?say(s,row.you,row.i18nYou):opt.label,
      reply:row?say(s,row.reply,row.i18nReply):reply||''};
  }
  if(row && row.id===p.key && row.choice===p.choice) return interviewTurn(s,app,p.value);
  const card=cards[p.key],opt=card?.options?.find(o=>o.id===p.choice);
  const timeout=p.choice==='timeout' && card && !card.prep;
  if(!opt && !timeout) return null;
  const at={round:p.round,number:p.question,total:ref?.total};
  const host=ref?byline(s,file,p.round):{speaker:'unknown',seed:p.ref,byline:t('Transcript')};
  // Already-cleared saves have no record of the professor's reaction.
  // Show the actual choice and base question without making up an outcome.
  const fallback=card.them || (p.round===1?['First interview prep','初面准备']:['Callback prep','二面准备']);
  return {...host,...at,prep:!!card.prep,heading:ref?heading(at):local(['Interview','面试']),
    them:local(ref?prompt(ref,p.key,p.question,ref.cue):fallback),
    you:local(timeout?silence:answerLabel(ref,p.key,opt)),
    reply:timeout?local(missed):ref?local(ref.ok?opt.good:opt.bad):''};
}
