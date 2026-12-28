import { cities,questioners } from '../data/conference.js';
import { t } from '../i18n/index.js';
import { firstName } from '../engine/state.js';
import { chapter,tr,local } from './reader-text.js';
import { esc,money } from './helpers.js';
import { avatar } from './avatars.js';

const headings={
  trip:['Badge pickup','领取胸牌'],podium:['On the record','轮到你了'],
  floor:['One quick question','一个小问题'],sighting:['In the elevator','等电梯'],
  mixer:['An hour off','空出一小时'],byline:['Author proofs','校样'],
  figure:['Re: Fig. 3','回复 · 图三'],
};
export const fieldName=kind=>local(headings[kind]);
const city=id=>cities[id]?t(cities[id].name):'';
export const onSite=s=>s?.stage==='trip' && s.trip?.phase==='days';

export function fieldView(s,{kind,info:q}) {
  const town=city(s.trip?.cityId||q.city);
  const title=fieldName(kind);
  const venue=s.trip?.venueName;
  if(kind==='trip') return chapter('postcard',town,
    t(cities[s.trip.cityId].blurb),{
      enter:[tr('Pick up my badge','挂上胸牌，进会场'),tr('Give the talk, take a question, wander','自己做报告、答问题、逛会场')],
      learn:tr('Auto · Talks','托管 · 听报告'),
      meet:tr('Auto · Coffee','托管 · 认识人'),
    },tr('Four days · Auto repeats at this venue','四天会议 · 托管后同一会议会沿用安排'));
  if(kind==='sighting') return chapter('encounter',q.name,
    tr('That surname is in half your bibliography. For once you know how to pronounce it. The elevator is three floors away.',
      '你参考文献里一半的论文都有这个姓。刚从主持人那儿学会怎么念。电梯还有三层。'),{
      photo:tr('Ask for a picture together','“方便一起拍张照吗？”'),
      ask:tr('Show them the outlier in Figure 3','翻出图三那个离群点，问问看法'),
      poster:tr('Stay with the student guarding the posters','留下来陪隔壁守海报的学生聊聊'),
    },town+tr(' · After the keynote',' · 大会报告散场'));
  if(kind==='mixer') {
    const prices=cities[q.cityId].attractions.map(a=>a.cost);
    const fare=money(Math.min(...prices))+'–'+money(Math.max(...prices));
    return chapter('teaBreak',title,tr('A professor is still at the mic. A postdoc at the next poster has been trying to run your code since Tuesday.',
      '刚才提问的教授还没走。隔壁海报的博后说，从周二起就在试着跑你的代码。'),{
      question:tr('Introduce myself to the professor','找刚才的教授攀谈'),
      dataset:tr('Debug it with the postdoc','帮博后看一眼代码'),
      tour:tr('Slip out · ','溜出去逛逛 · ')+fare,
      skip:tr('Leave the badge on the nightstand','回酒店补觉'),
    },town+tr(' · Coffee break',' · 茶歇'));
  }
  if(kind==='podium') return chapter('lectureHall',tr('The clicker is yours','翻页笔交给你了'),
    tr('The last speaker ran over. Your twelve minutes have become eight. Keep one slide.',
      '上一位超时了。你的十二分钟只剩八分钟。哪一页一定要讲？'),{
      demo:tr('Run the live demo, on hotel Wi-Fi','连酒店的网，现场跑一次'),
      limits:tr('Show exactly where it fails','讲清楚它什么时候会失效'),
      pitch:tr('Lead with the record score','只放刷新纪录的那张表'),
    },venue+tr(' · Room 3B',' · 3B 厅'));
  if(kind==='floor') return chapter('lectureHall',title,'“'+t(q.text)+'”',
    Object.fromEntries(Object.entries(q.options).map(([id,o])=>[id,t(o.label)])),
    tr('Q&A · ','现场问答 · ')+t(q.who));
  if(kind==='byline') return chapter('lab',title,tr(
    firstName(q.person.name)+' kept the map from '+town+'. That line of code is in their paper. So is your name, in sixth place. “Could you check the proof?”',
    firstName(q.person.name)+' 还留着'+town+'那张会场地图。背面那行代码进了论文。你的名字也在，第六个。“方便帮忙核一下校样吗？”'),{
    yes:[tr('Check the code and sign off','核对代码，确认署名'),tr('One coauthored paper · no lead credit','合作论文 +1 · 不抵主导论文')],
    thanks:tr('“The acknowledgments will do.”','“放致谢就行。”'),
  },q.person.name+tr(' · Two attachments',' · 两个附件'));
  return chapter('labSlide',title,tr(
    'Your draft still says “Great meeting you in '+town+'.” They asked for the point you cut from Figure 3. The old run is gone.',
    '草稿还停在「很高兴在'+town+'见到您」。对方要看图三删掉的那个点。上次的运行记录已经清掉了。'),{
    plot:[tr('Run it again tonight','今晚重跑'),tr('−9 energy · send the whole plot','精力 −9 · 寄出完整的图')],
    pdf:tr('Send the camera-ready PDF','发论文终稿'),
    later:tr('Keep it in drafts for now','先留在草稿箱里'),
  },q.person.name);
}

export function fieldReceipt(p) {
  if(p.kind==='floor') {
    const reply=questioners.find(a=>a.id===p.ref)?.options[p.choice];
    return tr('Q&A ','问答 ')+p.value+'/3 · '+(reply?t(reply.line):'');
  }
  if(p.kind==='mixer' && p.choice==='tour') {
    const spot=cities[p.key]?.attractions[Number(p.result)];
    return spot?t(spot.name)+' · '+money(p.value)+' · '+t(spot.blurb):city(p.key);
  }
  return '';
}

// A badge replaces the degree meter for the four days away from campus.
export function conferenceBadge(s) {
  const t=s.trip;
  const day=t.day+1;
  const itinerary=Array.from({length:t.days},(_,i)=>
    '<i class="'+(i===t.day?'now':i<t.day?'past':'future')+'">'+(i===t.talkDay?'✦':i+1)+'</i>').join('');
  const talk=t.qaDone?tr('Presented','已作报告'):t.talkDone?tr('Q&A','答疑'):tr('Talk on day ','报告在第 ')+(t.talkDay+1)+tr('',' 天');
  return '<button type="button" class="j-hud conf-pass" data-action="journey-file" aria-haspopup="dialog">'+
    '<span class="conf-stub" aria-hidden="true"></span><span class="conf-to"><b>'+esc(t.venueName)+' <em>·</em> '+esc(city(t.cityId))+'</b>'+
    '<small>'+talk+' · '+tr('My share ','自付 ')+money(t.yours)+'</small></span>'+
    '<span class="conf-days"><strong>'+tr('DAY ','第 ')+day+tr('',' 天')+' / '+t.days+'</strong>'+
    '<span aria-hidden="true">'+itinerary+'</span></span></button>';
}

export function souvenirs(s) {
  const trips=s.journey.trips||[];
  const seen=s.journey.pages.find(p=>p.kind==='sighting' && p.choice==='photo');
  if(!trips.length && !seen) return '';
  const list=trips.map(v=>'<li><span>'+esc(city(v.cityId))+' <b>'+esc(v.venue)+'</b></span>'+
    (v.conn==null?'':'<small>'+v.conn+tr(' conversations',' 次交谈')+' · '+money(v.paid)+'</small>')+'</li>').join('');
  const snap=seen?'<figure class="conf-snap"><div>'+avatar(s.player.name,74,{bg:'none'})+avatar(seen.ref,74,{bg:'none'})+
    '</div><figcaption>'+esc(seen.ref)+' · '+esc(city(seen.key))+'</figcaption></figure>':'';
  return '<section class="conf-miles"><h3>'+tr('In the poster tube','海报筒里')+'</h3>'+snap+'<ul>'+list+'</ul></section>';
}
