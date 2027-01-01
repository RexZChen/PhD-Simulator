import { dashShortcut } from './dashbox.js';
import { hasMiniTote } from '../data/grocers.js';
import { groceryList } from './grocery-list.js';
import { counter } from '../data/pocket.js';
import { canPlan, plans } from '../data/agenda.js';
import { blockLimits } from '../engine/agenda.js';
import { shiftDay } from './agenda.js';
import { sealedPaper } from '../data/story.js';
import { shortLabel } from '../data/calendar.js';
import { spendable,shelf } from '../engine/pocket.js';
import { entryText } from '../engine/state.js';
import { esc,money } from './helpers.js';
import { local,tr } from './reader-text.js';
import { monthlyStatement } from './monthly-statement.js';
import { householdReceipt } from './support-scenes.js';

// A tiny counter display. Each row is one pixel high, including the steam.
const dyes={k:'#101329',a:'#b07861',r:'#ed6666',p:'#f197ad',w:'#ffebc5',l:'#ffe190',
  y:'#f4ab55',b:'#6085bd',t:'#72dbce',d:'#345677',m:'#c1a6fa',g:'#61847b',s:'#a8bad2'};
const icons={
  bowl:[
    '    a   a   a','   a   a   a','    w   w   w','       lll',
    '   gglwwwwll','  gtywwyywwwyg',' wwylwwyywwylaw','wwwwwwwwwwwwwww',
    ' rrrwwwwwwrrrr',' rrrrrrrrrrrra','  rrwrwrwrwra','   rrrrrrrra',
    '    wwwwwwa','     rrrra','    wwwwwwa',
  ],
  wash:[
    '  wwwwwwwwwww',' wwwwwwwwwwwws',' wbbbdwwwrrgws',' wssssssssssss',
    ' wwwddddddwwws',' wwdbbbbbbdwws',' wdbskkkkbbdws',' wdbwkkkkkbsws',
    ' wdbkkktttbdws',' wdbtttggtbdws',' wwdbttttbdwws',' wwwddddddwwws',
    ' wwwwwwwwwwwws',' sssssssssssss','  dd       dd',
  ],
  pool:[
    '       www  www','      w   ww','      w   ww','      wwwwsw','      s   ws',
    '      wwwwsw','  w   s   ws w','ttwwttwwttwwttw','bbttbbbttbbbttb','ddddbbdddbbdddd',
    '  lll    lll',' ldddlttldddl',' lwsdlyylwsdl','  lll    lll',
  ],
  compute:[
    '     wwwwww','   wwttttttw','  wtttttttttww',' wtttwwtttttttw',
    'wtttwtttttttttw','wtttttttttttttw',' ttttttttttttt','   kkwwwwkk',
    '  bbbbbbbbbbb','  dlydkkkktkd','  sssssssssss','  kkkkkkkkkkk','  bbbbbbbbbbb',
    '  dttdkkkktkd','  sssssssssss',
  ],
  mock:[
    '      www','     wmmmp','    wmmmmpm','    wmmdmmm','    wmmdmmm',
    '  w wmmmmpm w','  w wmmmmpm w','  s  mmmmp  s','  s   ppp   s','   s       s',
    '    wwwwwww','       w','       s','    wwwwwww','   sssssssss',
  ],
  pin:[
    '     yyyyy','   yylllllly','  ylwwwwwwlly',' ywlllllllrrly',' ywlllllllrrly',
    'ywlllllllllllla','ywlllllllkkklla','ylllllkkkllllla','ylllkklllllllla',' ylkllllllllla',
    ' yllllllllllla','  yylllllllaa','   yayyyyyaa','     aaaaa',
  ],
  print:[
    '   ssssssssss','   swwwwwwwwwd','  mmmmmmmmmmwd',' mmwwwwwwwwwmd',' mmwkkkkkkwwmd',
    ' mmwkkkkwwwwmd',' mmwwwwwwwwwmd',' mmwdddwdddwmd',' mmwdddwdddwmd',' mmwwwwwwwwwmd',
    ' mmwdddwdddwmd',' mmwwwwwwwwwmd',' mmwwwwrrwwwm',' mmmmmmmmmmmm','  ssssssssss',
  ],
  parcel:[
    '     lllwwlll','    lllwwllyy','   lllwwllyyy','  lllwwllyyya',' lllwwllyyyaa',
    'yyyywwyyyyyya','yyyywwyyyyyaa','yyyywwyyyyyaa','yyyyyyyyyyyaa','ywwwwwyyyryaa',
    'ywdwdwyyrrraa','ywwwwwyyyrya','yyyyyyyyyya','aaaaaaaaaa',
  ],
  sofa:[
    '   ppppppppp','  pwwwwwwwwwp','  prrprprrrra','  prrrrprggra',
    '  prrrrptttga',' ppprrrptttgpp','pwwpaaaaaggpwwp','prrpwwwwwwwprra',
    'prrprrrprrrprra','prraaaaaaaaarra',' prrrrrrrrrrra',' aaaaaaaaaaaaa','  aa       aa',
  ],
  till:[
    '   wwwwswww','   wwwwwwws','   wsrrwrrs','   wrrrrrrs','   wwrrrrws',
    '  bbwwrrwwsbb',' bbbwwwwwwsbbb','ddkkkkkkkkkkkdd','dsssssssssssssd',
    'dbbbbbbblbbggbd','dbbbbbbbbbbbbbd','ddddddddddddddd','dbbbbbbbbbbbbbd',' ddddddddddddd',
  ],
  dinner:[
    '   w      w','  s      s    l','   s      s  l','       a    l a','  lll a    l a',
    ' wlyllw   ylyll','wwwwwwww wyyywl',' rrlrrrawwwwwww',' rrrrrratttlltg',
    '  rrrra ttttttg','   aaa   gtttg','   www    ggg','  ddddd   www','         ddddd',
  ],
  tote:[
    '     rrrrr','    rp   pr','    r     r','   gr     rg','  gtg    gyyg',
    ' rrrrrrrrrrrrr',' awwrwwwwwrwwa',' awwrwwwwwrwwa',' awwrwrwrarwwa',
    ' awwrwrwrarwwa',' awwrwwrawrwwa',' awwrwwwwwrwwa',' rrrrrrrrrrrrr','  aaaaaaaaaaa',
  ],
  chair:[
    '   sssss','  stttttg','  sgggggg','  stttttg','  stttttg','  sgggggg',
    '  gtg    ssss','  gtg     d','   gtttttttttg','   dgggggggggg',
    '      ssd  y','      ssd','   ssssssssd','  dd   d   dd','  ss   s   ss',
  ],
};
function icon(id) {
  const paths={};
  icons[id].forEach((row,y)=>{
    for(const run of row.matchAll(/([a-z])\1*/g)) {
      paths[run[1]]=(paths[run[1]]||'')+`M${run.index} ${y}h${run[0].length}v1H${run.index}z`;
    }
  });
  return `<svg viewBox="0 0 15 15" width="32" height="32" aria-hidden="true" shape-rendering="crispEdges">
    ${Object.entries(paths).map(([k,d])=>`<path fill="${dyes[k]}" d="${d}"/>`).join('')}</svg>`;
}

// Pick from real, affordable offers. The outside price tag and the first
// row use the same quote, including cooldowns and diminishing returns.
const signs={
  bowl:['Noodles','热汤面'], wash:['Laundry','代洗衣服'], pool:['Swim','游泳'],
  compute:['Cloud','租服务器'], mock:['Mock','模拟面试'], pin:['Dot pin','红点徽章'],
  print:['Reprints','印论文'], parcel:['Parcel','寄包裹'], sofa:['Sofa','换沙发'],
  till:['Printer','小票机'], dinner:['Dinner','请客'], chair:['Chair','换椅子'],
};
export function walletPick(s,store=shelf(s)) {
  const available=store?.items.filter(o=>!o.reason);
  if(!available?.length) return;
  const {energy,health,hope}=s.player.stats;
  const {stress}=s.player.hidden;
  const wants=energy<28?['wash','bowl']:health<55 || stress>65?['pool','bowl']:
    hope<45?['print','pin','dinner']:s.month===0?['bowl']:[];
  const wanted=wants.map(id=>available.find(o=>o.item.id===id)).find(Boolean);
  const recent=s.journey.purchases?.slice(-2) || [];
  const other=available.filter(o=>!recent.some(r=>r.id===o.item.id));
  const picks=other.length?other:available;
  const offer=available.find(o=>!o.item.price) || wanted || picks[(s.month+s.seed)%picks.length];
  const {id,price}=offer.item;
  return {offer,label:local(signs[id])+' '+(price?money(price):tr('Free','免单'))};
}

const amounts=parts=>parts.map(value=>`<span>${esc(value)}</span>`).join(' · ');
function offerRow(s,{item,reason,hint,restock,occasion,order},turn,picked,balance) {
  const name=local(item.name),context=local(occasion);
  const cost=item.price?money(item.price):tr('Free','免单');
  const required=-(order.effects.energy||0);
  const messages={
    busy:tr('Finish this choice first','先做完眼前的选择'),
    later:reason==='later'?tr('Back in ','补货时间 · ')+shortLabel(restock,s):'',
    energy:tr(`Needs ${required} energy`,`需要 ${required} 点精力`),
    full:tr('Already at full strength','对应数值已满'),
  };
  const detail=messages[reason]||local(hint)||tr('Keepsake','留作纪念');
  const after=balance-item.price;
  const preview=reason==='funds'?tr('Short by ','还差 ')+money(-after):
    reason?'':tr(money(after)+' left','买完余 '+money(after));
  const tag=context || (picked?tr('Our pick','今日推荐'):'');
  const label=[tr('Buy ','购买')+name,context,cost,preview,detail].filter(Boolean).join(' · ');
  return `<li class="j-pocket-row${picked?' j-pocket-pick':''}${context?' j-pocket-special':''}" data-reason="${reason}">
    ${icon(item.id)}
    <div class="j-pocket-item">
      ${tag?`<span class="j-pocket-occasion">${esc(tag)}</span>`:''}
      <strong>${esc(name)}</strong>
      <small>${amounts(detail.split(' · '))}</small>
    </div>
    <div class="j-pocket-price">
      <button type="button" class="j-pocket-tag" data-action="journey-buy" data-turn="${esc(turn)}" data-id="${item.id}"
        aria-label="${esc(label)}"${reason?' disabled':''}>${esc(cost)}</button>
      ${preview?`<small>${esc(preview)}</small>`:''}
    </div>
  </li>`;
}

// Scheduling is a separate confirmation. Even a booked shift can be
// interrupted, so only the ledger balance is available at checkout.
function earn(s) {
  const offer=shiftDay(s);
  const {energy,health}=blockLimits('shift');
  const queued=plans(s).filter(a=>!a.result && a.id==='shift').length;
  const detail=offer?tr(`Energy −${energy} · Paid after work`,`精力 −${energy} · 完成后到账`):
    !canPlan(s)?tr('Scheduling paused','暂时不能排班'):
    s.player.stats.health<health?tr(`Needs ${health} health`,`健康恢复到 ${health} 才能排班`):
    s.player.stats.energy<energy?tr(`Needs ${energy} energy`,`精力恢复到 ${energy} 才能排班`):
    tr('No open time slots','日程排满了');
  const waiting=queued?tr(`${queued} shift${queued===1?'':'s'} booked · Pay pending`,`已排 ${queued} 班 · 工资未到账`):'';
  return `<button type="button" class="j-pocket-earn" data-action="journey-earn" aria-haspopup="dialog"${offer?'':' disabled'}>
    <strong>${tr('Book campus shift','排个校内班')} <b>+$44</b></strong>
    <small>${detail}</small>
    ${waiting?`<small>${waiting}</small>`:''}
  </button>`;
}

function ticket(s,o) {
  const [stamp,story]=entryText(s,s.history[o.note]).split('\n');
  const [name,price,...changes]=stamp.split(' · ');
  return `<article class="j-pocket-ticket">
    <div><strong>${esc(name)}</strong><b>${esc(price)}</b></div>
    <small>${amounts([shortLabel(o.month,s),...changes])}</small>
    <p>${esc(story)}</p>
  </article>`;
}

function stockList(s,store,balance) {
  if(!store) return `<p class="j-pocket-limit">${tr('Shop closed for now. Check back after this scene.','正赶上打烊。过完这段剧情再来。')}</p>`;
  if(!store.items.length) return `<p class="j-pocket-limit">${tr('Nothing left on the shelf today.','今天货架空了。')}</p>`;
  const first=walletPick(s,store)?.offer;
  const ready=store.items.filter(o=>!o.reason && o!==first);
  const blocked=store.items.filter(o=>o.reason);
  const items=first?[first,...ready,...blocked]:blocked;
  const hint=first?tr('Tap a price to buy','点价格付款'):
    blocked.some(o=>o.reason==='funds')?tr('Not enough cash','可花余额不够'):tr('Nothing available yet','暂时买不了');
  return `<p class="j-pocket-limit"><span>${tr('Counter · once a month','小店每月限一单')}</span><span>${hint}</span></p>
    ${groceryList(s,store)}
    <ul class="j-pocket-stock">${items.map(o=>offerRow(s,o,store.turn,o===first,balance)).join('')}</ul>`;
}

export function pocket(s) {
  // A sealed letter may already have changed the balance and the stock.
  if(sealedPaper(s)) return `<p>${tr('Open the envelope first.','先拆开论文决定信，才能买东西。')}</p>`;
  if(!s?.journey?.active || s.phase!=='playing' || !s.program || s.milestones.graduated)
    return `<p>${tr('The counter is closed.','小店打烊了。')}</p>`;
  const all=s.journey.purchases||[];
  const fresh=all.at(-1)?.month===s.month;
  const prior=fresh?all.slice(0,-1):all;
  const kept=counter.filter(item=>item.keep && all.some(o=>o.id===item.id));
  if(hasMiniTote(s)) kept.push({id:'tote',name:['Trader Jokes mini tote','Trader Jokes 迷你帆布袋']});
  const balance=spendable(s);
  const debt=s.debt>0?`<small>${esc(tr('Cash ','现金 ')+money(s.player.stats.money)+' − '+tr('debt ','欠款 ')+money(s.debt))}</small>`:'';
  const display=fresh?`<div role="status">
    <p class="j-pocket-limit"><strong>${tr('Paid ✓','已付款 ✓')}</strong><span>${tr('Counter reopens next month','小店下月再来')}</span></p>
    ${ticket(s,all.at(-1))}
  </div>`:stockList(s,shelf(s),balance);
  return `<div class="j-pocket">
    <div class="j-pocket-top">
      <div class="j-pocket-balance"><small>${tr('Available','可花余额')}</small><b>${esc(money(balance))}</b>${debt}</div>
      ${earn(s)}
    </div>
    ${dashShortcut(s)}
    ${display}
    ${kept.length?`<div class="j-pocket-kept"><small>${tr('Kept','留下的纪念')}</small>
      ${kept.map(item=>`<span>${icon(item.id)}${esc(local(item.name))}</span>`).join('')}</div>`:''}
    ${prior.length?`<details class="j-pocket-past"><summary>${tr('Previous receipts','以前的小票')} · ${prior.length}</summary>
      ${[...prior].reverse().map(o=>ticket(s,o)).join('')}</details>`:''}
    ${monthlyStatement(s)}${householdReceipt(s)}
  </div>`;
}
