import { firstTable, replyToTable, tables, tableTerms } from '../data/roots.js';
import { clamp } from '../engine/probability.js';
import { activeProject } from '../engine/state.js';
import { givenName } from '../i18n/people.js';
import { money } from './helpers.js';
import { chapter, local, tr } from './reader-text.js';

export const tableTitle=p=>local(tables[p.key].title);
const line=(...pieces)=>pieces.filter(Boolean).join(' · ');

// Match the visible, rounded before/after values on the receipt. A draft at
// 98% gets two points, and a student at full health needn't be sold a cure.
function change(label,current,amount) {
  const delta=Math.round(clamp(current+amount))-Math.round(current);
  return delta?label+' '+(delta<0?'−':'+')+Math.abs(delta):'';
}
const energy=(s,n)=>change(tr('Energy','精力'),s.player.stats.energy,n);
const readiness=(s,n)=>change(tr('Readiness','备考进度'),s.readiness,n) || tr('Fully prepared','备考进度已满');

export function tableView(s,{key,info}) {
  const b=tables[key];
  const {friend,worked,month,write,rest}=info;
  const {price,shift,share,save}=tableTerms(s,info);
  const who=friend?givenName(friend):tr('Neighbor','邻居');
  const bill=worked?tr('Planned ahead · $0','已提前准备，免单'):shift?local(b.trade):money(price);
  const extra=rest?change(tr('Health','健康'),s.player.stats.health,save.health):
    write?change(tr('Draft','初稿进度'),activeProject(s).draft,save.draft) || tr('Finish draft','写完初稿'):
    readiness(s,save.readiness);
  const title=month===s.month?tr('Off the clock','课后聚会'):tr('From the first year','入学第一年');
  return chapter('keepsake-'+key,local(b.title),local(b.body),{
    share:[local(b.share),line(who,bill,energy(s,share.energy))],
    send:[local(b.send),tr('Free · unlock a video call next break','免费 · 下次聚会可选视频参加')],
    save:[local(b.save),line(extra,energy(s,save.energy)) || tr('Health and energy full','健康和精力已满')],
  },title);
}

function message(s,b) {
  const {first,home,deadline,local:near}=b;
  const card=tables[first.key];
  if(near) return local(card.local);
  const picture=local(card.away);
  const request=home==='kids'?tr('Your child circles a date. “Do you come home that day or leave again?”',
      '孩子在日历上画了个圈。“这天是你回来，还是你又要走？”'):
    home==='parent'?tr('“I moved my checkup to Friday. If you’re home, can you come with me?”',
      '“复诊挪到周五了。要是能回来，陪我去一趟？”'):
    home==='partnerFar'?tr('Your partner got time off. You have ten whole days when neither of you is working.',
      '异地的伴侣总算请到假。你们对了对日历，整整十天都能一起过。'):
    deadline?.choice==='work'?tr('“What day is the deadline? We can move dinner.”',
      '“这次哪天截稿？咱们可以提前一天吃。”'):
    s.player.profile.firstGen==='yes'?tr('“That lab meeting. Can you call in from here?”',
      '“你说的那个组会，在家也能开吗？”'):
    first.choice==='send'?tr('“Should I set up the laptop or pick you up at the airport?”',
      '“你确定能回来吗？到时我是去接你，还是开视频？”'):
    tr('“I need a head count by Thursday. Are you coming?”','“周四就要报人数了。算上你吗？”');
  return tr(picture+' '+request,picture+request);
}

export function homecomingView(s,{plan:b,strict,intl}) {
  const {first,friend,local:near,ride,prep,cost}=b;
  const card=tables[first.key];
  const owed=Math.round(cost-Math.min(cost,Math.max(0,s.player.stats.money)));
  const bill=line(owed!==cost && money(cost),owed && tr(money(owed)+' on credit','刷卡 '+money(owed)));
  const savings=ride && tr(givenName(friend)+' gives you a ride. You save '+money(ride)+'.',
    givenName(friend)+'捎你一程，省 '+money(ride)+'。');
  const discount=prep && tr('Planning ahead saved '+money(prep)+'.','提前准备省了 '+money(prep)+'。');
  const pi=strict?tr('Your advisor texts, “Stay for lab. You’re presenting.”','导师发来消息。“下次组会你主讲，得留下来。”'):
    tr('Lab meeting is still on.','正好撞上组会。');
  const border=intl && !s.program?.country && tr('Another border crossing on the way back.','返校还得重新过海关。');
  const story=message(s,b)+'\n'+[pi,border,savings,discount].filter(Boolean).join(tr(' ',''));
  return chapter(near?'keepsake-'+first.key:'travel',near?local(card.again):tr('Ten days back home?','能回家待十天吗？'),story,{
    visit:[near?local(card.visit):tr('Go home for ten days','回家待十天'),
      line(bill,tr('Miss lab meeting','缺席组会'),energy(s,near?7:11))],
    short:[near?local(card.short):tr('Go home and join lab meeting online','回家过节，线上参加组会'),
      line(bill,energy(s,near?-4:-10))],
    video:[near?local(card.video):tr('Join my family by video','和家里开视频'),line(tr('Free','免费'),energy(s,-4))],
    stay:[tr('Stay on campus and rehearse my talk','留校准备组会，试讲一遍'),line(readiness(s,9),energy(s,-5))],
  },tableTitle(first));
}

export function tableMemory(s) {
  const p=firstTable(s);
  if(!p) return;
  const row=s.journey.pages.find(x=>x.kind==='holiday');
  const b=tables[p.key];
  const memory=row?.choice==='video'?b.screen:row && row.choice!=='stay'?b.finish:replyToTable(s) && b.letter;
  if(memory) return {title:local(b.title),body:local(memory)};
}
