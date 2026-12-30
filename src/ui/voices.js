import { esc } from './helpers.js';
import { local,prof } from './reader-text.js';
import { eventById } from '../data/events.js';

// Keep each channel recognisable by the little glyph and its name as well
// as its ink. Never use a hidden PI attribute or an unopened decision here.
const channels={
  advisor:['labLoop','defenseTalk','request','negotiate','pushback','nextPaper','againPlease','key',
    'illness','sickDay','minutes','signature','approval','retention','meeting','rupture','refusal','letterHome'],
  friend:['friday','statement','circle','buddy','joint','groceries','ride','neighbor','flatmate','together',
    'confide','reachOut','mixer','byline','figure'],
  paper:['paper','review','revise','submit','deadline','trip','podium','sighting','floor'],
  home:['payday','boarding','holiday','returning','lease','visa','gap','sunday'],
  career:['career','target','zoom','visit','shortlist','direction','portfolio','internSearch','practice','internOffer',
    'summerTalk','package','region','referral','clock','job','after','alumni','otherLife','nextLife'],
  office:['route','writer','interview','reuse','letters','offer','correction','again','course','term','fund',
    'exam','committee','petition','audit','hearing','fileCheck','corridor','photoExit','defense','deposit'],
};
const label={
  advisor:['Advisor','导师'],friend:['Friends','朋友'],paper:['Research','科研'],
  home:['Life','生活'],career:['Career','去向'],office:['Campus','校园'],
};
const shapes={
  advisor:'M1 4h14v5h-1v2h-1v1H9v-1H8V8H7v3H6v1H2v-1H1V9H0V4zm1 2v3h1v1h2V6zm8 0v4h2V9h1V6z',
  friend:'M1 2h13v1h1v8h-1v1H8v1H6v1H4v-2H1v-1H0V3h1zm2 4v2h2V6zm4 0v2h2V6zm4 0v2h2V6z',
  paper:'M3 1h7v1h2v2h2v11H3zm6 2v3h3V5h-1V4h-1V3zM5 8v1h7V8zm0 3v1h5v-1z',
  home:'M2 3h4v1h1v1h2V4h1V3h4v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1H6v-1H5v-1H4v-1H3v-1H2V9H1V4h1z',
  career:'M5 2h6v3h4v9H1V5h4zm1 1v2h4V3zM2 8v1h5v1h2V9h5V8z',
  office:'M7 1h2v1h2v1h2v1h2v2H1V4h2V3h2V2h2zm-5 6h2v5H2zm5 0h2v5H7zm5 0h2v5h-2zM1 13h14v2H1z',
};
const eventRoles={
  advisor:'advisor', lab:'friend', peer:'friend', research:'paper', review:'paper', crunch:'paper',
  holiday:'home', life:'home', career:'career', divergence:'career', urgent:'office', application:'office', department:'office',
};
export function voice(scene) {
  if(scene?.kind==='event') {
    if(/^(peer|roommate|friend)/.test(scene.key)) return 'friend';
    const role=eventRoles[eventById[scene.key]?.category];
    if(role) return role;
  }
  return Object.keys(channels).find(k=>channels[k].includes(scene?.kind)) || '';
}

// Name tokens are compared as strings, never interpolated into a regular
// expression. A mixed scene can mention a PI and several different peers.
function namedText(s) {
  const person=s?.advisor?.name?prof(s.advisor):null;
  const names=new Set([...(s?.labmates||[]),...(s?.peers||[])].map(p=>p.name?.split(' ')[0]));
  const peersIn=part=>names.size?part.split(/([A-Za-zÀ-ž]+(?:[-’'][A-Za-zÀ-ž]+)*)/u)
    .map(word=>names.has(word) && word.length>1 && !['Hope','May','Will'].includes(word)?
      '<strong class="ink-friend">'+esc(word)+'</strong>':esc(word)).join(''):esc(part);
  return part=>person && part.includes(person)?
    part.split(person).map(peersIn).join('<strong class="ink-advisor">'+esc(person)+'</strong>'):peersIn(part);
}

export function kicker(scene,text) {
  const role=voice(scene);
  if(!role) return text?'<div class="j-kicker">'+esc(text)+'</div>':'';
  const name=local(label[role]);
  const icon=`<svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">
    <path d="${shapes[role]}" fill-rule="evenodd"/></svg>`;
  return `<div class="j-kicker j-sender"><span>${icon}${name}</span>${text && text!==name?`<b>${esc(text)}</b>`:''}</div>`;
}

const terms=/(?:[+−-]\s*)?\$[\d,]+(?:\.\d+)?[kK]?|(?:[+−-]\s*)\d+(?:\.\d+)?%?|\d+\s*(?:个?月|年|周|天|小时|分钟|篇|封|学分|点精力|(?:lead )?papers?\b|months?\b|weeks?\b|days?\b|hours?\b)|(?:\b(?:your advisor|advisor|labmate|friend|roommate)\b|导师|朋友|同门|室友|师兄|师姐)/giu;
const academic=/导师|advisor/i;
const peers=/朋友|同门|室友|师兄|师姐|friend|roommate|labmate/i;

// Mark spans in raw localized text, then escape each part separately. Never
// parse the HTML of a name, an email or a player-supplied response.
export function ink(text,s) {
  if(!text) return '';
  const source=String(text);
  let result='',start=0;
  const plain=namedText(s);
  for(const match of source.matchAll(terms)) {
    const [word]=match;
    if(/^[-+−]/.test(word) && /\d|[A-Za-z]/.test(source[match.index-1]||'')) continue;
    const prefix=source.slice(start,match.index);
    const negative=/^[-−]/.test(word);
    const inverse=/(?:stress|debt|loneliness|压力|欠款|孤独感)\s*$/i.test(prefix);
    const kind=academic.test(word)?'advisor':peers.test(word)?'friend':
      /^[-+−]/.test(word)?negative!==inverse?'cost':'gain':word.includes('$')?'money':'time';
    result+=plain(prefix)+'<strong class="ink-'+kind+'">'+esc(word)+'</strong>';
    start=match.index+word.length;
  }
  return result+plain(source.slice(start));
}

export function prose(text,s) {
  return text.split(/\n+/).filter(Boolean).map(p=>`<p>${ink(p,s)}</p>`).join('');
}
