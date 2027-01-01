import { cities,questioners } from '../data/conference.js';
import { t } from '../i18n/index.js';
import { givenName,personName } from '../i18n/people.js';
import { chapter,tr,local,visits,rotate } from './reader-text.js';
import { esc,money } from './helpers.js';
import { avatar } from './avatars.js';

const headings={
  trip:['Badge pickup','领取胸牌'],podium:['Your conference talk','轮到你做报告了'],
  floor:['“I have a comment and a question”','一个小问题'],sighting:['In the elevator','等电梯'],
  mixer:['An hour off','茶歇一小时'],byline:['Author proofs','校对论文，确认署名'],
  figure:['Re: Fig. 3','回复 · 图三'],
};
export const fieldName=kind=>local(headings[kind]);
const city=id=>cities[id]?t(cities[id].name):'';
export const onSite=s=>s?.stage==='trip' && s.trip?.phase==='days';

const breaks=[
  ['A professor is still at the mic. A postdoc at the next poster has been trying to run your code since Tuesday.',
    '教授还在台上等人提问。隔壁海报前的博后抱着电脑来找你。“周二就开始跑你的代码了。今天终于换了种报错。”'],
  ['A professor waves you over. A postdoc has your code open. The longest line is for coffee.',
    '教授在向你招手。博后打开了你的代码。咖啡机前排的队比两边都长。'],
  ['A professor wants to talk. A postdoc has a Python error. Your hotel room has blackout curtains.',
    '教授想找你聊聊。博后的程序又报错了。你想起酒店的床，只睡过三个小时。'],
  ['A professor offers you a coffee. A postdoc offers you a bug report. Your hotel key is in your pocket.',
    '教授递来一杯咖啡。博后递来一页报错。你摸到了口袋里的房卡。'],
];

const talks=[
  ['The last speaker ran over. Your twelve minutes just became eight. Which slide do you keep?',
    '上一位超时了。你的十二分钟只剩八分钟。哪一页一定要讲？'],
  ['Someone in the front row has your paper open to the appendix. Where do you start?',
    '前排有人打开了你的论文，直奔附录。你打算从哪儿讲起？'],
  ['The projector works. Everyone can see you trying to exit Presenter View. What do you open with?',
    '幻灯片投上了大屏幕。光标也投上去了。它在「开始」上绕了三圈。'],
  ['The chair gets your name right on the third try. Your timer started on the first.',
    '主持人第三遍终于念对了你的名字。计时器从第一遍就开始走了。'],
];

export function fieldView(s,{kind,info:q}) {
  const town=city(s.trip?.cityId||q.city);
  const title=fieldName(kind);
  const venue=s.trip?.venueName;
  if(kind==='trip') return chapter('postcard',town,
    t(cities[s.trip.cityId].blurb),{
      enter:[tr('Pick up my badge and go in','领胸牌，自己参会'),tr('Give my talk, take a question and explore','做报告、答问题、逛会场')],
      learn:tr('Auto · Attend talks','自动参会，重点听报告'),
      meet:tr('Auto · Network over coffee','自动参会，重点认识同行'),
    },tr('Four days · Auto repeats at this venue','会期四天 · 选自动参会，下次来同一会议也会照办'));
  if(kind==='sighting') return chapter('encounter',personName(q),
    tr('You’ve typed that name into BibTeX a dozen times. Now you have three floors to think of something to say.',
      '电梯口那位教授，光你论文的参考文献里就出现了八次。刚才听了主持人介绍，你终于知道人家的名字怎么念了。电梯还有三层。'),{
      photo:tr('Ask for a picture together','“方便一起拍张照吗？”'),
      ask:tr('Show them the outlier in Figure 3','拿出图三，请教那个异常值'),
      poster:tr('Stay and talk to the student at the posters','留在海报区，跟隔壁的学生聊'),
    },town+tr(' · After the keynote',' · 大会报告散场'));
  if(kind==='mixer') {
    const prices=cities[q.cityId].attractions.map(a=>a.cost);
    const fare=money(Math.min(...prices))+'–'+money(Math.max(...prices));
    return chapter('teaBreak',title,rotate(breaks,visits(s,kind)),{
      question:tr('Introduce myself to the professor','去跟教授做个自我介绍'),
      dataset:tr('Fix the code with the postdoc','帮博后找代码里的错误'),
      tour:tr('Slip out · ','溜出去逛景点 · ')+fare,
      skip:tr('Leave my badge in the hotel room','回酒店补觉'),
    },town+tr(' · Coffee break',' · 茶歇'));
  }
  if(kind==='podium') return chapter('lectureHall',tr('You have the clicker','翻页笔交给你了'),
    rotate(talks,visits(s,kind)),{
      demo:tr('Risk a live demo on hotel Wi-Fi','连酒店 Wi-Fi，冒险现场演示'),
      limits:tr('Explain where the method fails','稳妥点，讲清方法的局限'),
      pitch:tr('Lead with the record score','大吹特吹破纪录的成绩'),
    },venue+tr(' · Room 3B',' · 3B 厅'));
  if(kind==='floor') return chapter('lectureHall',title,'“'+t(q.text)+'”',
    Object.fromEntries(Object.entries(q.options).map(([id,o])=>[id,t(o.label)])),
    tr('Q&A · ','现场问答 · ')+t(q.who));
  if(kind==='byline') return chapter('lab',title,tr(
    givenName(q.person)+' kept the map from '+town+'. Your line of code made it into their paper. So did your name, sixth on the list. “Can you check the proofs?”',
    givenName(q.person)+'还留着'+town+'那张会场地图。当时你在背面补的那行代码，进了对方的论文。你也进了作者名单，排第六。“帮忙核一下校样？”'),{
    yes:[tr('Check the code and accept sixth author','核对代码，确认当第六作者'),tr('Coauthored paper · no first-author credit','合作论文 +1 · 不算一作')],
    thanks:tr('Ask for an acknowledgment instead','不当作者，写进致谢就好'),
  },personName(q.person)+tr(' · Two attachments',' · 两个附件'));
  return chapter('labSlide',title,tr(
    'Your draft still says “Great meeting you in '+town+'.” They asked about the point you dropped from Figure 3. You can’t find the original run.',
    '回信写到「很高兴在'+town+'见到您」就卡住了。教授想看图三里被删掉的那个点，可你已经清空了实验记录。'),{
    plot:[tr('Rerun the experiment tonight','今晚重跑实验，补上那个点'),tr('−9 energy · send the whole plot','精力 −9 · 发完整图给教授')],
    pdf:tr('Send the camera-ready PDF','只发论文终稿，不补图'),
    later:tr('Leave my reply in drafts','先不回信，留在草稿箱里'),
  },personName(q.person));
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
    '</div><figcaption>'+esc(personName(seen.ref))+' · '+esc(city(seen.key))+'</figcaption></figure>':'';
  return '<section class="conf-miles"><h3>'+tr('In the poster tube','海报筒里')+'</h3>'+snap+'<ul>'+list+'</ul></section>';
}
