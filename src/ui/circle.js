// The address book is a view of actual appointments, contacts and choices.
// A face is only shown after the player has a reason to remember the name.
import { personName } from '../i18n/people.js';
import { sharedHistory,friendPage } from '../data/household.js';
import { sealedPaper } from '../data/story.js';
import { canPlan,plans,planToken } from '../data/agenda.js';
import { activePeers } from '../engine/state.js';
import { activityWho } from '../engine/agenda.js';
import { avatar } from './avatars.js';
import { tr,prof } from './reader-text.js';
import { kicker as heading } from './voices.js';
import { esc } from './helpers.js';

const visit=(s,c)=>s.journey.pages.findLast(p=>p.kind==='circle' && p.ref===c.id && p.result);
const involved=(s,c)=>sharedHistory(s,c.id) || s.journey.pages.some(p=>p.ref===c.id) ||
  plans(s).some(p=>p.id==='coffee' && p.ref===c.id && p.result==='done');
const professional=c=>c.regard!=null;
const role=c=>({
  prof:tr('Professor','教授'),researcher:tr('Researcher','研究员'),
  postdoc:tr('Postdoc','博后'),student:tr('Student','同学'),
})[c.kind] || tr('Colleague','同行');
const live=(s,c)=>c.status==='active' && (professional(c) || !c.schoolId || c.schoolId===s.program?.id);
const label=c=>c.kind==='prof'?prof(c):personName(c);
const meeting=(s,c)=>s.journey.pages.find(p=>p.kind==='sighting' && p.value===2 && p.ref===c.name);

function standing(s,c) {
  if(!live(s,c)) return c.status==='faded'?tr('Out of touch','断了联系'):tr('Off campus','已离校');
  if(professional(c)) {
    if(c.letter==='yes') return tr('Letter confirmed','已答应写推荐信');
    if(c.letter==='lukewarm') return tr('A short letter','只肯写两句推荐');
    if(c.done) return tr('Collaborator','合作者');
    if(c.talks>1 && c.regard>62) return tr('Knows your work','熟悉你的研究');
    if(c.regard<38) return tr('Losing touch','联系渐少');
    return role(c);
  }
  const link=visit(s,c)?.result;
  if(link==='close') return tr('Close friend','知心朋友');
  if(link==='friend' || sharedHistory(s,c.id)==='slide' || c.bond>=65) return tr('Friend','朋友');
  if(link==='neighbor') return tr('Neighbor','邻居');
  if(c.role) return tr('Labmate','同门');
  return tr('Classmate','同届');
}

function memory(s,c) {
  const pages=s.journey.pages;
  if(professional(c)) {
    if(meeting(s,c)) return pages.find(x=>x.kind==='figure' && x.ref===c.id)?.choice==='plot'?
      tr('Same outlier. Different cable.','两家实验室，碰上同一个异常值'):
      tr('Asked for the missing point in Fig. 3','想看图三里删掉的那个点');
    const paper=pages.find(x=>x.kind==='byline' && x.ref===c.id);
    if(paper) return paper.choice==='yes'?tr('Six names on the proof','你的名字排在作者名单第六位'):tr('Thanked you in print','在论文致谢里写了你的名字');
    const p=pages.find(x=>x.ref===c.id && ['course','mixer','joint'].includes(x.kind));
    if(p?.kind==='mixer') return p.choice==='dataset'?tr('You wrote on their map','你在对方的会场地图上补过代码'):tr('Left a personal email address','在手册上留了私人邮箱');
    if(p?.kind==='course') return p.choice==='office'?tr('Office hours in year one','博一时在答疑时间见过'):tr('The folder of past exams','历年真题的文件夹');
    return c.venue || c.org || role(c);
  }
  const bus=friendPage(s,'lastBus');
  if(bus?.ref===c.id && bus.choice==='listen') return tr('Walked home after the last bus','一起错过了末班车');
  if(bus?.ref===c.id && bus.choice==='read') return tr('Shared a laptop at the bus stop','一起在车站改过简历');
  const bowl=friendPage(s,'soup');
  if(bowl?.ref===c.id && bowl.choice==='invite') return tr('Came downstairs with dinner','带着晚饭，在楼下等你');
  if(bowl?.ref===c.id && bowl.choice==='trade') return tr('Made slide six your opening','帮你把报告的第六页挪到开头');
  const key=friendPage(s,'spare');
  if(key?.ref===c.id && key.choice==='key') return tr('Has your spare key','收着你的备用钥匙');
  return ({
    slide:tr('A ride and a rehearsal','捎你买过菜，你陪对方练报告'),boxes:tr('Two forks and a router','你帮忙搬过装叉子和路由器的箱子'),
    pool:tr('Shared grocery bill','拼单买菜'),walk:tr('Off the clock','一起下班回过家'),
    lunch:tr('Lunch on the first Friday','开学第一个周五的午饭'),
  })[sharedHistory(s,c.id)] || tr('Same intake','同年入学');
}

export function correspondents(s) {
  const contacts=(s.contacts||[]).filter(c=>activityWho(s,{id:'exchange',ref:c.id}));
  return [...activePeers(s),...contacts];
}
const method=c=>professional(c)?'exchange':'coffee';
export function contactPicker(s,ref) {
  const rows=correspondents(s);
  if(rows.length<2) return '';
  const pick=rows.find(p=>p.id===ref);
  return '<label class="p-invite"><span>'+tr('With','想约谁')+'</span>'+
    '<select data-invite="true" aria-label="'+tr('Choose a person','选择联系人')+'">'+
    '<option value="">'+tr('Suggest someone','推荐一位联系人')+'</option>'+
    rows.map(c=>'<option value="'+esc(c.id)+'"'+(pick===c?' selected':'')+'>'+esc(label(c))+' · '+standing(s,c)+'</option>').join('')+
    '</select></label>';
}

function row(s,c) {
  const net=professional(c),id=method(c);
  const known=standing(s,c);
  const place=memory(s,c);
  const latest=net && c.status==='active'?s.month-c.lastContact:0;
  const last=latest>0?tr(' · '+latest+' mo ago',' · '+latest+' 个月前'):'';
  const face=avatar(c.name,40,{bg:net?'#badcd6':'#f1c48c'});
  const can=canPlan(s) && !!activityWho(s,{id,ref:c.id});
  const tag=can?'button':'div';
  const action=can?' type="button" data-action="journey-contact" data-turn="'+planToken(s)+'" data-id="'+esc(c.id)+'"':'';
  const original=personName(c)!==c.name?'<small lang="en">'+esc(c.name)+'</small>':'';
  return '<'+tag+action+' class="p-row'+(live(s,c)?'':' p-old')+'">'+face+
    '<span><b>'+esc(label(c))+'</b> <em>'+known+'</em>'+original+'<small>'+esc(place+last)+'</small></span>'+
    (can?'<strong>'+(net?tr('Write','写信'):tr('Coffee','喝咖啡'))+' ›</strong>':'')+'</'+tag+'>';
}

export function contactsBook(s) {
  if(!s?.program || !s.journey || sealedPaper(s)) return '';
  const peers=[...(s.peers||[]),...(s.labmates||[]).filter(c=>c.role!=='phantom')].filter(c=>involved(s,c));
  const livePeers=peers.filter(c=>live(s,c));
  const contacts=(s.contacts||[]).filter(c=>c.name);
  const liveNet=contacts.filter(c=>live(s,c)).sort((a,b)=>b.lastContact-a.lastContact);
  const past=[...peers,...contacts].filter(c=>!live(s,c));
  const roster=[...livePeers,...liveNet];
  if(!roster.length && !past.length) return '';
  return '<details class="p-book"><summary>'+tr('People','联系簿')+
    '<b>'+roster.length+'</b><small>'+tr('Who still replies','还能联系上谁')+'</small></summary>'+
    roster.map(c=>row(s,c)).join('')+
    (past.length?'<details><summary>'+tr('Old addresses','已失联或离校')+' · '+past.length+'</summary>'+
      past.map(c=>row(s,c)).join('')+'</details>':'')+'</details>';
}

// Inline, not another step. A contact first appears at the moment the
// player knows their name. It is also a shortcut to a free calendar slot.
export function speaker(s,scene,kicker) {
  const basic=heading(scene,kicker);
  const b=scene.info;
  const c=['circle','buddy'].includes(scene.kind)?b.who:
    scene.kind==='groceries' || scene.kind==='joint'?b:
    ['byline','figure'].includes(scene.kind)?b.person:
    scene.kind==='audit'?b.partner:null;
  if(!c?.name || !c.id || scene.kind==='circle' && scene.key==='away') return basic;
  const booking=canPlan(s) && activityWho(s,{id:method(c),ref:c.id});
  const tag=booking?'button':'div';
  const action=booking?' type="button" data-action="journey-contact" data-id="'+esc(c.id)+'" data-turn="'+planToken(s)+
    '" title="'+tr('Find time on the calendar','打开日历，约个时间')+'"':'';
  // Keep the registrar's label on warnings. The helper is named in the choice.
  if(scene.kind==='audit') return basic;
  return '<'+tag+action+' class="j-kicker p-speaker">'+avatar(c.name,30,{bg:'#f3c28c'})+
    '<b>'+esc(personName(c))+'</b><span>'+standing(s,c)+(booking?' ›':'')+'</span></'+tag+'>';
}
