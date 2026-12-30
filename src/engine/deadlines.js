import { dinnerFriend } from './roots.js';
import { tradition } from '../data/tradition.js';
export { tradition };
import { overlap, observances } from '../data/observances.js';
import { t } from '../i18n/index.js';
import { rhythm } from '../data/degree.js';
import { lastPage, quickRead } from '../data/journey.js';
import { agency } from '../data/intervention.js';
import { replyMonth, replyReceipt, submissionWindow } from '../data/submission-window.js';
import { venueById } from '../data/venues.js';
import { activePeers, activeProject, effects, firstName } from './state.js';
import { decision, narrate } from './terms.js';
import { applyStoryDraft, openVenues } from './story.js';
import { clearTarget } from './paper.js';
import { submissionPromise } from './deadline-meeting.js';

const file = id => ({type:'STORY',id:'submit-now',value:id});
const unavailable = () => { throw new Error(t('That action is unavailable.')); };

function helper(s) {
  const guest=dinnerFriend(s);
  if(guest) return guest;
  const who=activePeers(s).find(x=>x.id===s.story.tablePeer);
  if(who && (s.story.choices[0]===0 ||
      s.chatMessages.some(m=>m.buddy?.answer==='yes' && m.senderId===who.id))) return who;
}

function conflict(s,p,venue,venues,waiting=false) {
  if(s.leaveWeeks>0 || s.flags.remoteTerm) return;
  const occasion=overlap(s,venue,tradition(s));
  if(!occasion) return;
  const earlier=s.journey.pages.filter(x=>x.kind==='deadline');
  const previous=earlier.at(-1);
  // One memorable conflict at normal speed and at most one different echo
  // later. A player who already chose a venue still gets the promised choice
  // if they toggle speed while the draft is on screen.
  if(!waiting && (earlier.length>=(quickRead(s)?1:2) ||
      previous && (s.month-previous.month<8 || previous.result===occasion.id))) return;
  const ready=rhythm(s)==='sprint' || p.draft>=95 || p.reproducibility>=75;
  const friend=helper(s);
  const race=agency(s) && submissionWindow(s,venues);
  const alt=(race?.split?race.venues:venues).find(v=>v.rolling);
  const rescue=alt && race?.split && replyMonth(venue,s.month)>race.gate.date &&
    replyMonth(alt,s.month)<=race.gate.date;
  // Some advisors make the final check a condition of sending to that
  // venue. Never trap a player partway through the desktop's wizard.
  const required=!ready && !p.wizardStep && !!alt && s.advisor.management>=70;
  const options=required?['work']:[ready?'early':'freeze','work'];
  if(rescue) options.unshift('switch');
  else if(required || alt && !friend) options.push('switch');
  if(friend) options.push('cover');
  return decision('deadline',options,{venue,occasion,previous,friend,alt,required},venue.id);
}

// A venue promised in a meeting belongs to exactly one attempt of exactly
// one project. A later successful change of plan replaces that promise.
function workshopRequest(s,p) {
  const choice=submissionPromise(s,p);
  if(choice && ['workshop','short'].includes(choice.choice)) return choice;
}

export function submitWorkshop(s,action) {
  const p=activeProject(s);
  if(p?.status!=='Ready' || p.kind==='thesis' || p.id!==action.ref ||
      p.submissionHistory.length+1!==action.value) return unavailable();
  const request=workshopRequest(s,p);
  const v=openVenues(s,p).find(v=>v.id==='workshop');
  if(!v || !request) return unavailable();
  const [en,zh]=replyReceipt(s,v);
  const old=venueById[p.targetVenueId];
  if(p.targetVenueId && p.targetVenueId!==v.id) clearTarget(s,p);
  const result=applyStoryDraft(s,file(v.id));
  const receipt={};
  const changed=old && old.id!==v.id;
  // The phone keeps only the first sentence when a receipt overflows.
  narrate(result,receipt,
    (changed?'Switched from '+old.name+' to ':'As agreed, submitted to ')+v.name+' · '+en,
    (changed?'从 '+old.name+' 改投了 Workshop':'按约投给 '+v.name)+'，'+zh);
  const page=lastPage(result);
  if(page && page.end==null) page.aside??=receipt.note;
  return result;
}

export function submissionScene(s,p,venues,automatic) {
  const last=lastPage(s);
  const pending=last?.kind==='submit' && last.result==='waiting' && last.ref===p.id && last.month===s.month;
  if(!pending && workshopRequest(s,p) && venues.some(v=>v.id==='workshop'))
    return {action:{type:'WORKSHOP',ref:p.id,value:p.submissionHistory.length+1}};
  if(!pending && agency(s)) {
    const race=submissionWindow(s,venues);
    if(race.split) {
      venues=race.venues;
      automatic=false;
    }
  }
  if(automatic || pending) {
    const familiar=automatic && quickRead(s) && s.journey.pages.findLast(x=>x.venues &&
      venues.some(v=>v.id===x.choice) && venues.every(v=>x.venues.includes(v.id)));
    const v=pending && venues.find(v=>v.id===last.choice) ||
      venues.find(v=>v.id===p.targetVenueId) || familiar && venues.find(v=>v.id===familiar.choice) || venues[0];
    return conflict(s,p,v,venues,pending) || {action:file(v.id)};
  }
  // An explicit choice of venue is binding. Park the draft only when there's
  // something to ask. No wizard steps, penalties or submission on this click.
  const options=venues.map(v=>{
    const changed=p.targetVenueId && p.targetVenueId!==v.id;
    const action=changed || conflict(s,p,v,venues)?{type:'PAGE',kind:'submit',id:v.id}:file(v.id);
    return {id:v.id,action,detail:v};
  });
  return {kind:'submit',key:'submit',info:p,options};
}

export function playDeadline(s,page) {
  const p=activeProject(s);
  if(p?.status!=='Ready' || p.kind==='thesis') return unavailable();
  const venues=openVenues(s,p);
  const held=page.kind==='submit';
  const venue=venues.find(v=>v.id===(held?page.choice:page.key));
  const scene=conflict(s,p,venue,venues,true);
  if(held && venue && !scene && p.targetVenueId && p.targetVenueId!==venue.id) {
    clearTarget(s,p);
    return applyStoryDraft(s,file(venue.id));
  }
  if(!scene) return unavailable();
  page.ref=p.id;
  if(held) {
    page.result='waiting';
    narrate(s,page,`${venue.name} selected. One calendar conflict before you upload.`,
      `选定了 ${venue.name}。上传前，日历弹出一条冲突提醒。`);
    return s;
  }
  if(!scene.options.some(o=>o.id===page.choice)) return unavailable();
  const {occasion,friend,alt}=scene.info;
  page.result=occasion.id;
  page.value=p.submissionHistory.length+1;
  const target=page.choice==='switch'?alt:venue;
  const [dateEn,dateZh]=replyReceipt(s,target);
  let receipt;
  if(page.choice==='work') {
    s.player.personality.grinder++;
    effects(s,{evidence:16,reproducibility:8,trust:7,health:-7,hope:-4,energy:-9,stress:9,loneliness:6});
    const [en,zh]=observances[occasion.id].missed ||
      ['In the group photo you’re a phone on a chair.','合照里的你，是椅子上的一部手机。'];
    receipt=[`${venue.name} received your paper. ${en}`,`${venue.name} 收到稿子了。${zh}`];
  } else {
    s.counts.holidaysTaken++;
    s.player.personality.boundarySetter++;
    effects(s,{hope:6,loneliness:-7,stress:-7,health:3});
    if(page.choice==='early') {
      effects(s,{writingQuality:6,trust:3});
      receipt=[`Sent to ${venue.name} early. Your laptop stays in its bag long enough to go cold.`,
        `提前投给了 ${venue.name}。电脑在包里搁了很久，摸起来终于是凉的。`];
    } else if(page.choice==='freeze') {
      const strict=s.advisor.management>=65 || s.advisor.ambition>=70;
      effects(s,{satisfaction:strict?-11:-4,trust:strict?-5:-1});
      receipt=[`${venue.name} gets the current draft. Your advisor replies with a single question mark.`,
        `交给 ${venue.name} 的是手头这版。导师回了一个问号。`];
    } else if(page.choice==='cover') {
      const name=firstName(friend.name);
      effects(s,{evidence:8,reproducibility:6,energy:-6});
      s.turnBite=Math.max(.15,s.turnBite||0);
      receipt=[`${name} watched the queue. You got the paper in and spent the next morning checking their logs.`,
        `${name} 替你盯了队列，论文准时投出。第二天上午，轮到你帮忙查日志。`];
    } else {
      effects(s,{trust:-5,satisfaction:-8,pressure:5});
      receipt=[`Sent to ${alt.name} · ${dateEn} Your advisor adds “venue strategy” to the next meeting.`,
        `改投了 ${alt.name}，${dateZh}导师把“投稿策略”加进了下次组会议程。`];
    }
  }
  // A change of venue is neither meeting the old target nor missing it.
  if(p.targetVenueId && p.targetVenueId!==target.id) clearTarget(s,p);
  const result=applyStoryDraft(s,file(target.id));
  if(page.choice!=='switch') receipt=[receipt[0]+' '+dateEn,receipt[1]+dateZh];
  narrate(result,page,...receipt);
  return result;
}
