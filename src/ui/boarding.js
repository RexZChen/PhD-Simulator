import { shortLabel } from '../data/calendar.js';
import { airportNames } from '../data/airport-names.js';
import { footprint,newFlights } from '../data/footprint.js';
import { placeName,landingLabel,homeLine,flightPurpose } from './footprint.js';
import { play } from './sound.js';
import { paintFlight } from './flight-art.js';
import { local,tr } from './reader-text.js';
import { openReel,stillMode } from './reel.js';

// Little notes on the information flap. They're optional, so nobody
// needs to read a joke to find the gate or to advance the story.
const airportNotes={
  JFK:['Keep the AirTrain receipt. Yes, that one too.','AirTrain 的小票也留着。对，那张也要。'],
  LGA:['The Q70 is free. The expense form won’t take $0.','Q70 免费。报销系统不让填 0。'],
  EWR:['Your New York flight leaves from New Jersey.','纽约出发。先去新泽西。'],
  PAE:['“We’re at SEA. Where are you?”','组群里问“都到 SEA 了吗？”你又看了一眼票。'],
  SEA:['Two texts from the lab. “SEA?” “PAE?”','师弟连发两条。“西雅图？”“哪个机场？”'],
  HND:['Your coauthor just landed at Narita.','合作者刚落地。人在成田。'],
  NRT:['Your coauthor just landed at Haneda.','合作者刚落地。人在羽田。'],
  BOS:['You fit on the Silver Line. The poster almost does.','你上了银线公交。海报筒还卡在车门外。'],
  SIN:['The airport has a waterfall. Your lab has a leak.','机场有瀑布。实验室也有。上周开始的。'],
  XSP:['The group photo at Changi will be missing one author.','樟宜机场的课题组合照，少了一位作者。'],
  YTZ:['An airport on an island. You walk in under the lake.','机场在岛上。走湖底隧道就能到。'],
  YVR:['The aquarium gets better foot traffic than your poster.','机场鱼缸前看鱼的人比看你海报的多。'],
  LHR:['A labmate is also at Heathrow. Different terminal. See you in June.','同门也在希思罗。不同航站楼。那就下学期见。'],
  LAX:['The grant ends before the rideshare gets here.','车还没排到。经费先到期了。'],
  SFO:['You count four startup pitches before baggage claim.','还没走到行李转盘，已经听了四个创业项目。'],
};
const takeoff=[
  ['The poster tube gets a window seat. You get the middle.','海报筒靠窗，你坐中间。'],
  ['Your slides are on three drives. Your socks are at home.','幻灯片备份了三份。袜子一双没带。'],
  ['Seat 28E. You and both elbows will be presenting.','28E。你和两边的胳膊肘一起改稿。'],
  ['You save the receipt for a bagel. Just in case.','把面包的小票收好。报销全靠它了。'],
  ['Be sure to pack the one cable the venue won’t have.','把实验室唯一的转接头带走了。群里在找。'],
  ['Your carry-on weighs exactly one laptop more than allowed.','行李超重一台电脑。你抱着它过了秤。'],
];
const airborne=[
  ['No Wi-Fi. You finish your slides in twenty minutes.','飞机没网。二十分钟，报告改完了。'],
  ['You’re at cruising altitude. The title still wraps.','飞机平飞了。标题还是多出一行。'],
  ['You’re four miles up. Someone resolves your comment.','你刚睡着，合作者把图二全换了。'],
  ['You rehearse your talk. The aisle seat offers a question.','默练了一遍报告。隔壁已经举手了。'],
  ['The seatbelt sign is off. Your advisor is online.','安全带指示灯灭了。导师头像亮了。'],
];
const landed=[
  ['You make it. Your poster went to baggage claim.','你到会场了。海报还在行李转盘上。'],
  ['Fourteen hours of prep. A seven-minute talk.','准备了两个星期。上台七分钟。'],
  ['First stop, badge pickup. Second stop, free coffee.','先领胸牌，再看咖啡在哪儿。'],
  ['“Is this the shuttle?” First question of the conference.','到了。先解决第一个问题，“大巴在哪儿？”'],
  ['The hotel lobby is full of people from your group chat.','大堂里全是认识头像、叫不出名字的人。'],
];
const underWay=[
  ['You pack gifts, then fill the gaps with charging cables.','箱子里塞满礼物。缝里全是充电线。'],
  ['You get one message. “Have you eaten?”','刚开飞行模式，就想起没回那句“吃了吗”。'],
];
const upcoming=[
  ['Your student ID still lists the other school.','新学校报到，胸牌上印着老学校。'],
  ['You test both campus logins. Both need new passwords.','两套校园账号。两套密码都得重设。'],
  ['You made it. The lab shipment arrives next week.','你到了。实验设备下周才到。'],
];
function caption(route,s,stage,index) {
  if(route.shuttle && route.kind==='home') return [
    tr('A short commute home. They still ask you to pack a coat.','坐车就能回家。家里还是让你多带件外套。'),
    tr('Three stops to go. Dinner is ready.','还有三站。家里说饭做好了。'),homeLine(route.to),
  ][stage];
  if(route.shuttle && route.kind!=='trip') return [
    tr('The campus shuttle is here. Your boxes fill the back row.','接驳车来了。你的纸箱占了一整排。'),
    tr('You count the boxes again. Where’s the monitor?','又数了一遍箱子。显示器呢？'),
    tr('All accounted for. The monitor rode up front.','齐了。显示器坐的副驾。'),
  ][stage];
  if(route.shuttle && stage<2) return [
    tr('The conference is in town. You still packed a charger.','会就开在本市。你还是带上了充电器。'),
    tr('Your poster takes the window seat. You stand.','海报筒有座，还靠窗。你站着。'),
  ][stage];
  if(route.shuttle) return tr('You live here. You still went to the wrong entrance.','就住这儿，还是走错了门。');
  if(route.kind==='home') {
    if(stage===2) return homeLine(route.to);
    if(route.to.occasion==='celebration') return stage===0?
      tr('Your gown takes up half the suitcase. You pack it anyway.','学位服占了半个箱子。还是带上吧。'):
      tr('Your family needs a photo. The diploma can wait.','家里催着拍合影。毕业证还在路上。');
    if(route.to.occasion==='short') return stage===0?
      tr('You packed one shirt and two laptop chargers.','带了一件换洗衣服，两根电脑充电线。'):
      tr('You change time zones. Lab meeting stays put.','手机自动换了时区。组会时间没换。');
    return local(underWay[stage]);
  }
  if(route.kind!=='trip') return local(upcoming[stage]);
  if(route.visit>1 && stage===2) return tr('Back again. You know the coffee queue by heart.','又来了。哪条队能先喝到咖啡，你门儿清。');
  const pool=[takeoff,airborne,landed][stage];
  return local(pool[((s.seed>>>0)+index)%pool.length]);
}

const symbol=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M2 10h7l-4-8h3l7 8h5l3 2-3 2h-5l-7 8H5l4-8H2L0 8h2z"/></svg>`;
const coach=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path fill-rule="evenodd" d="M4 4h15l4 7v7h-3a3 3 0 0 1-6 0H9a3 3 0 0 1-6 0H1V7zm0 3v5h4V7zm6 0v5h4V7zm6 0v5h5l-3-5z"/></svg>`;
const terminal=(key,label)=>`<div class="air-end">
  <button type="button" class="air-code" data-reel="${key}">
    <small>${label}</small><span><b></b><i aria-hidden="true">i</i></span>
  </button><strong></strong>
</div>`;
const passTitle=trips=>tr(trips?'Flight log':'Boarding pass',trips?'航线回放':'登机牌');
const number=n=>String(n).padStart(2,'0');
const length=5880;

function fly(root,s,settings,{log,flights},source,done) {
  const title=passTitle(source);
  const all=flights.length>1;
  const close=source?tr('Close','关闭'):tr('Skip','跳过');
  const body=`<section class="air-board">
    <div class="air-top"><strong></strong><span>${title}</span>
      <button type="button" class="reel-close" data-reel="close" autofocus>${close} ✕</button></div>
    <div class="air-reel">
      <canvas width="360" height="240" aria-hidden="true"></canvas>
      <div class="air-landing">
        <div class="air-sub"><i></i><span></span></div>
        <b class="air-stamp" hidden></b>
      </div>
      <div class="air-detail" role="status" hidden><b></b><span></span><small></small></div>
    </div>
    <div class="air-pass">
      <div class="air-print"><b class="air-venue"></b><time></time></div>
      <div class="air-cities" aria-live="polite">
        ${terminal('departure',tr('FROM','出发'))}<span></span>
        ${terminal('arrival',tr('TO','抵达'))}
      </div>
      <p class="air-caption"></p>
      <div class="air-stub"><i></i><span></span><i></i></div>
    </div>
    <footer class="air-bottom">
      <button type="button" data-reel="back">${tr('‹ Back','‹ 上一程')}</button>
      <button type="button" data-reel="hold"></button>
      <button type="button" data-reel="next"></button>
    </footer>
  </section>`;
  let index=0,card,priorStage=-1,phase=-1,mode='';
  let detail='',resume=false;
  const next=api=>{
    if(index>=flights.length-1) return api.close();
    index++;api.seek(0,true);
  };
  const action=(act,api)=>{
    if(act==='departure' || act==='arrival') {
      if(!detail) resume=api.running;
      detail=detail===act?'':act;
      api.seek(api.elapsed,!detail && resume);
      return;
    }
    detail='';
    if(act==='next') return next(api);
    if(act==='back') {index=Math.max(0,index-1);api.seek(0,true);}
    if(act==='hold') {
      if(api.still) api.seek(api.elapsed?0:length*.96,false);
      else api.seek(api.elapsed>=length-1?0:api.elapsed,!api.running);
    }
  };
  return openReel(root,{title,kind:'flight',body,settings,source,done,controls:action,
    key:(key,api)=>{
      const map={ArrowLeft:'back',ArrowRight:'next',p:'hold'};
      if(!Object.hasOwn(map,key)) return false;
      action(map[key],api);return true;
    },
    frame:(d,ms,api)=>{
      if(ms>=length) {
        if(source && index===flights.length-1) return api.seek(length-1,false);
        return next(api);
      }
      const route=flights[index],n=log.routes.indexOf(route);
      const get=sel=>d.querySelector(sel);
      if(card?.route!==route) {
        mode='';
        card={route,detail:null,draw:paintFlight(get('canvas'),s,route)};
        d.dataset.route=route.kind;
        d.classList.toggle('air-local',route.shuttle);
        get('.air-top strong').innerHTML=route.shuttle?coach+' CAMPUS BUS':symbol+' CAMPUS AIR';
        const label=route.shuttle?tr('City shuttle','同城接驳'):title;
        get('.air-top>span').textContent=label;
        d.setAttribute('aria-label',label);
        get('.air-cities>span').innerHTML=route.shuttle?coach:symbol;
        for(const key of ['departure','arrival']) {
          const btn=get('[data-reel="'+key+'"]'),code=route[key];
          btn.disabled=!code || route.shuttle;
          btn.querySelector('b').textContent=code||'···';
          if(!btn.disabled) btn.setAttribute('aria-label',code+' · '+local(airportNames[code]));
          else btn.removeAttribute('aria-label');
        }
        d.dataset.index=String(n);
        get('.air-venue').textContent=flightPurpose(route);
        get('time').textContent=route.month==null?'':shortLabel(route.month,s);
        const [from,to]=d.querySelectorAll('.air-cities strong');
        from.textContent=placeName(route.from);to.textContent=placeName(route.to);
        get('.air-stub span').textContent=(route.shuttle?tr('SHUTTLE','接驳'):tr('FLIGHT','航程'))+'  '+number(n+1)+' / '+number(log.routes.length);
        const prev=get('[data-reel=back]');
        prev.hidden=!all;
        prev.disabled=!index;
        const end=index===flights.length-1;
        get('[data-reel=next]').textContent=end?tr('Continue ›','继续 ›'):tr('Next ›','下一程 ›');
        get('.air-stamp').textContent=route.kind==='home'?tr('HOME','到家了'):route.visit>1?
          tr('VISIT '+route.visit,'第 '+route.visit+' 次'):tr('ARRIVED','已抵达');
        phase=-1;priorStage=-1;
        if(!api.still) play('send');
      }
      if(card.detail!==detail) {
        card.detail=detail;
        const info=get('.air-detail');
        info.hidden=!detail;
        for(const btn of d.querySelectorAll('.air-code')) {
          if(btn.disabled) btn.removeAttribute('aria-expanded');
          else btn.setAttribute('aria-expanded',String(btn.dataset.reel===detail));
        }
        if(detail) {
          const code=route[detail];
          get('.air-detail b').textContent=code;
          get('.air-detail span').textContent=local(airportNames[code]);
          get('.air-detail small').textContent=route.kind==='home' && detail==='arrival'?
            tr('Gateway for the trip home','回家途经的机场'):
            airportNotes[code]?local(airportNotes[code]):tr('Connections omitted here. List them on the expense report.','中转站略。报销单上可别略。');
        }
      }
      const progress=api.still?(ms ? .96 : .67):ms/length;
      const stage=progress<.23?0:progress<.61?1:2;
      if(priorStage!==stage) {
        priorStage=stage;
        get('.air-caption').textContent=caption(route,s,stage,n);
        get('.air-sub span').textContent=stage===2?landingLabel(log,route):route.shuttle?
          tr('City shuttle','同城接驳'):stage===0?tr('Takeoff','起飞'):tr('In flight','飞行中');
        get('.air-stamp').hidden=stage!==2;
        if(stage===2 && !api.still) play('stamp');
      }
      const shot=progress<.23?'takeoff':progress<.752?'map':'arrived';
      if(phase!==shot) {phase=shot;d.dataset.flight=shot;}
      const state=api.still?ms?'map':'city':api.running?'pause':ms>=length-1?'replay':'play';
      if(mode!==state) {
        mode=state;
        const btn=get('[data-reel=hold]');
        btn.hidden=api.still && !['trip','home'].includes(route.kind) && !route.to.schoolId;
        btn.textContent=({pause:tr('Ⅱ Pause','Ⅱ 暂停'),play:tr('▷ Resume','▷ 播放'),
          replay:tr('↻ Again','↻ 重播'),city:tr('Postcard','明信片'),map:tr('Route','航线')})[mode];
      }
      d.style.setProperty('--elapsed',String(progress));
      card.draw(progress,api.still);
    },
  });
}

export function boardingPass(root,before,s,settings,done) {
  if(stillMode(settings) || !s?.program || !before?.program) return false;
  const next=newFlights(before,s);
  return next?fly(root,s,settings,next,null,done):false;
}

export function replayRoute(root,s,target,settings) {
  const log=footprint(s);
  const id=target.dataset.id;
  const flights=id==='all'?log.routes:[log.routes[Number(id)]].filter(Boolean);
  if(!flights.length) return;
  return fly(root,s,settings,{flights,log},target);
}
