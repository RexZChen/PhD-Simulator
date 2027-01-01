import weights from '../data/reply-weights.json' with {type:'json'};
import { cue,replyRows } from '../data/buddy-replies.js';
import { tableGuest,sealedPaper } from '../data/story.js';
import { hasMiniTote } from '../data/grocers.js';
import { step,logit,voices } from './buddy-language.js';
import { buddyModel } from './buddy.js';
import { beginReply,attachReplies } from './reply-model.js';
import { random } from './probability.js';

// Buddy keeps a separate stream. Its choice of words can never reroll
// a review, change a ride fare or decide who passes an exam.
let model;
try { model=attachReplies(buddyModel,weights); } catch { model=null; }
export const repliesReady=()=>!!model;
export function sampleReply(topic,voice,rng,prior=[]) {
  const rows=replyRows[topic];
  let h=model && step(model,cue(topic),beginReply(buddyModel,topic,voice));
  const result=[];
  for(let i=0;i<2;i++) {
    const pool=rows.map(row=>row[i]);
    let fresh=pool.filter(x=>!prior.slice(-2).some(old=>old[i]===x));
    if(i===1) {
      const unique=fresh.filter(x=>!prior.some(old=>old[0]===result[0] && old[1]===x));
      if(unique.length) fresh=unique;
    }
    const choices=fresh.length?fresh:pool;
    const scores=choices.map(id=>h?logit(model,h,id):0);
    const top=Math.max(...scores);
    const probs=scores.map(n=>Math.exp((n-top)/2.6));
    let r=random(rng)*probs.reduce((a,b)=>a+b,0);
    const next=choices.find((_,n)=>(r-=probs[n])<=0)??choices.at(-1);
    result.push(next);
    if(h) h=step(model,next,h);
  }
  return result;
}

export function pingBuddy(s,topic,peer=tableGuest(s),note) {
  const phone=s.journey?.phone;
  if(!peer || !phone || !Object.hasOwn(replyRows,topic) || sealedPaper(s)) return;
  const page=s.journey.pages.length,month=s.month;
  const rows=phone.pings??=[];
  if(rows.some(p=>p.page===page && p.topic===topic && p.note===note)) return;
  const previous=rows.filter(p=>p.topic===topic).map(p=>p.tokens);
  const name=peer.name.split(' ')[0];
  const voice=[...peer.name].reduce((n,c)=>n+c.charCodeAt(0),0)%voices;
  const rng={rng:(s.seed^Math.imul(page+1,0x632be59b)^Math.imul(cue(topic)+1,0x85ebca6b)^
    Math.imul((note??month)+1,0x9e3779b1)^Math.imul(phone.edition,0x27d4eb2d))>>>0};
  const item={page,month,name,peer:peer.id,topic,tokens:sampleReply(topic,voice,rng,previous)};
  if(note!=null) item.note=note;
  rows.push(item);
  return item;
}

// A message never creates another mandatory choice. Busy months coalesce
// several events into one DM. The final message follows the actual degree.
export function milestonePing(before,s,page) {
  if(!s.program || !s.journey?.objectives || !s.journey.phone || sealedPaper(s)) return;
  const history=s.journey.phone.pings||[];
  const won=s.milestones.graduated;
  const peer=tableGuest(s)||tableGuest(before);
  if(won && !history.some(p=>p.topic==='grad')) return pingBuddy(s,'grad',peer);
  if(s.phase==='ending' && !won) return pingBuddy(s,'leaving',peer);
  if(s.phase!=='playing' || won || s.pendingRelocation || s.flags.remoteTerm) return;
  const exam=['prelim','proposal'].some(k=>before.milestones[k]!=='pass' && s.milestones[k]==='pass');
  const topic=exam?'exam':page.accepted?'accept':page.rejected?'reject':page.sent?'sent':
    page.drafts || page.kind==='labLoop'?'draft':hasMiniTote(s) && !hasMiniTote(before)?'tote':null;
  if(!topic) return;
  const last=history.findLast(p=>p.note==null);
  if(!exam && (last?.month===s.month || history.some(p=>p.topic===topic && p.month>s.month-4))) return;
  return pingBuddy(s,topic,peer);
}
