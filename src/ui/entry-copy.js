import { bookingEntry,tripCity } from '../engine/trip.js';
import { countryNames } from '../data/tradition.js';
import { entryRule,passportOf } from '../data/entry.js';
import { t } from '../i18n/index.js';
import { money } from './helpers.js';
import { local,tr } from './reader-text.js';

const forms={
  schengen:['Schengen short-stay visa','申根短期签证'],
  canada:['Canadian visitor visa','加拿大访问签证'],
  uk:['UK Standard Visitor visa','英国访客签证'],
  evisa:['Electronic visa','电子签证'],
  brazil:['Brazil eVisa','巴西电子签证'],
  taiwan:['Entry permit for an academic visit','赴台学术交流许可'],
  hongkong:['Hong Kong entry permit','香港进入许可'],
  conference:['Conference paperwork','参会入境手续'],
  visitor:['Business visitor visa','商务访客签证'],
  aueta:['Australian ETA visa','澳大利亚电子旅行签证'],
  evisitor:['Australian eVisitor visa','澳大利亚电子访客签证'],
};
export function passportLine(s) {
  const code=passportOf(s);
  const name=local(countryNames[code]);
  return code==='other'?tr('Passport unspecified','护照未填写'):tr('Passport · '+name,name+'护照');
}

export function paperwork(s) {
  const entry=entryRule(s,tripCity(s));
  const k=entry.need?.kind;
  const title=local(forms[k])||tr('Short-stay visa','短期访问签证');
  const label=entry.reason==='permit'?tr('Request an entry permit','申请入境许可'):
    k==='conference'?tr('Apply with the invitation letter','凭邀请函办参会手续'):
    ['evisa','brazil','aueta','evisitor'].includes(k)?tr('File online','在线申办'):
    tr('Apply for a visa','申请签证');
  const note=k==='conference'?tr('A tourist waiver doesn’t cover this talk. The chair sends a signed invitation.','旅游免签不一定能上台讲论文。大会主席补发了邀请函。'):
    entry.reason==='permit'?tr('Your host needs your details for the entry permit.','主办方要你的资料，帮你办入境许可。'):
    tr('Paper accepted. Next upload, a passport photo under 200 KB.','论文过了。还差一张小于 200 KB 的证件照。');
  return {title,label,note,body:passportLine(s)+' · '+title+'\n'+note};
}

const packing={
  slides:['You still need slides.','幻灯片没能一起免掉。'],
  poster:['Your poster tube may need its own ticket.','海报筒可能还得单买一张票。'],
  plug:['The lab’s one travel adapter is missing.','实验室唯一的转换插头又丢了。'],
  coffee:['The chair has already sent the coffee schedule.','主席连茶歇时间表都发来了。'],
  date:['Your talk moved to 8 a.m. on Sunday.','你的报告改到了周日早上八点。'],
  phone:['The airline needs your phone number again.','航空公司第三次问你手机号。'],
};
export function departureCopy(s) {
  const e=bookingEntry(s), city=t(tripCity(s).name);
  const heading=passportLine(s);
  const approved=e.reason==='approved' || e.reason==='approvedPermit';
  const registration=e.code && !e.reuse;
  const title=(e.reason==='approved'?tr('Visa approved','签证批了'):
    e.reason==='approvedPermit'?tr('Entry permit approved','许可批了'):
    e.reason==='home'?tr('A conference back home','这场会开到了老家'):
    e.reason==='check'||e.reason==='return'||e.reason==='conferenceCheck'?tr('Travel check','核对证件'):
    e.code?(e.reuse?e.label+tr(' still valid',' 还有效'):tr('Online registration','出发前登记')):
    tr('Visa-free','免签'))+' · '+city;
  let note;
  if(e.reason==='home') note=tr('Your passport is enough. Your family wants to know which nights you’ll be home for dinner.','用本国护照就能回去。家里只问哪几天回来吃饭。');
  else if(e.reason==='usVisa' && !e.code) note=tr('Your valid U.S. visa covers this short visit. No separate Mexican visa.','美签还有效。这次短期参会免办墨西哥签证。');
  else if(e.reason==='conferenceCheck') note=tr('Send the invitation to the international office. They’ll check which rules cover your talk.','把邀请函给国际处，按短期参会核对入境手续。');
  else if(e.reason==='check') note=tr('The international office checks the invitation and your documents with the host.','国际处会和主办方核对邀请函和证件。');
  else if(e.reason==='return') note=tr('Ask the international office to check your documents before booking.','先请国际处确认入境和回校所需证件。');
  else if(e.reuse) note=tr('Your '+e.label+' from the last trip is still good. No second fee.','上次办的 '+e.label+' 这次还能用，省下一笔。');
  else if(e.code==='par') note=tr('For a short visit, complete free pre-arrival registration online.','短期访港，先在线做免费的入境前登记。');
  else if(e.code==='tac') note=tr('Your documents qualify for an online travel certificate in this run.','这局的证件符合条件，可以在线申请入台旅行授权。');
  else if(e.reason==='usVisa') note=tr('Flying to Canada with a valid U.S. visa, you qualify for an eTA this time.','这次搭飞机去加拿大。你有有效美签，可以走 eTA。');
  else if(e.code) note=tr('You don’t need a visitor visa. Get '+e.label+' approval online before flying.','免办访客签证。登机前还要办 '+e.label+' 电子旅行许可。');
  else if(approved) note=tr('Entry cleared. A labmate asks, “Can you get back?” The booking site has no box for that.','可以去了。同门问，“那回来呢？”订票网站没这一栏。');
  else note=tr('No consulate appointment for this short talk. ','短期参会免签。')+
    local(Object.hasOwn(packing,s.trip.packing)?packing[s.trip.packing]:packing.slides);
  const fly=registration?tr('Get '+e.label+' and fly','办 '+e.label+' 并订票')+' · '+(e.cost?money(e.cost):tr('no filing fee','登记免费')):
    tr('Book the flight and present in person','订票，出发参会');
  const video=tr('Present online and save the airfare','留校线上报告，省下机票');
  return {title,body:heading+'\n'+note,fly,video,approved};
}
