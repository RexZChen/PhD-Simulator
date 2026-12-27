// The same window, seen at different points in an academic life. Draw only
// from public information already on the file. Painting never rolls the game.
import { monthOf } from '../data/calendar.js';
import { appearance } from './avatars.js';
import { activePeers } from '../engine/state.js';

const path = (fill,d,attrs='') => `<path fill="${fill}" d="${d}" ${attrs}/>`;
const dots = (n,place) => Array.from({length:n},(_,i)=>place(i)).join('');
const ink='#151932';

// Group little windows of one colour into a single path. Months and different
// seeds change which lab is working late, even when the skyline is familiar.
function quad(seed) {
  let on='', off='', glass='';
  const towers = [[56,59,45],[104,42,38],[146,52,30],[178,39,26],[207,52,36],[247,46,22],[271,36,37],[312,48,30]];
  for (const [x,y,w] of towers) {
    glass += `M${x} ${y}h${w}v56H${x}z`;
    for (let j=y+4; j<82; j+=6) for (let i=x+3; i<=x+w-5; i+=6) {
      const window=`M${i} ${j}h3v3h-3z`;
      if ((i*j+i+j*7+seed)%13 < 4) on+=window;
      else off+=window;
    }
  }
  return path('#3d4064',glass+'M186 39V35h7v4M253 46V30h1v16M276 36v-3h10v3')
    +path('#65678a',off)+path('#ffd091',on)
    +path('#282948','M0 81h117v-8h29V60h3v-4h3v-3h4v-3h5v-2h1v-5h1v5h2v2h5v3h4v3h3v4h3v13h11V57h3v-2h6v-2h7v2h6v2h3v12h104v35H0z')
    +path('#e59578','M152 62h2v6h-2zM157 62h2v6h-2zM162 62h2v6h-2zM167 62h2v6h-2zM172 62h2v6h-2z')
    +path('#1e2341','M90 73h34v-4h5v-5h3v-6h2v-7h2v7h2v6h4v5h4v6h31v-6h3v-4h2v-5h2v-6h2v6h2v5h2v4h7v7h13v-4h10v-4h8v4h9v16H90z');
}

function monitor(s) {
  if (!s || s.phase === 'prep' || s.phase === 'admissions' || (s.story?.mail && !s.story.mail.open)) {
    // No clue about the contents of the envelope before breaking the seal.
    return path('#65dbe1','M262 48h23v15h-23z') +
      path('#ffedbf','M263 49h21v12h-21z') +
      path('#c9866a','M263 49h2v1h2v1h2v1h2v1h5v-1h2v-1h2v-1h2v-1h2v2h-2v1h-2v1h-2v1h-2v1h-5v-1h-2v-1h-2v-1h-2v-1h-2z')+
      path('#ff835d','M281 45h7v7h-7z','class="crt-led"')+path('#fff0c1','M284 46h1v5h-1z');
  }
  if (s.phase === 'interviews') {
    return path('#acc6cd','M260 46h27v18h-27z')+path('#60474c','M269 48h9v2h2v7h-13v-7h2z')+
      path('#ffca8a','M269 52h9v5h-2v2h-5v-2h-2z')+path('#a54856','M268 59h11v1h4v4h-19v-4h4z');
  }
  const done=!!s.milestones?.thesisStarted;
  return path('#a3fbce','M260 47h14v1h-14zM260 50h20v1h-20zM263 53h10v1h-10zM263 56h15v1h-15zM260 59h9v1h-9z')+
    path('#f5e990','M271 59h3v2h-3z','class="crt-led"')+
    (done ? path('#fff3bc','M277 50h10v13h-10z')+path('#697a7a','M279 53h6v1h-6zM279 56h5v1h-5zM279 58h4v1h-4z')
      : path('#80dbe2','M276 62h3v-2h2v-2h2v-4h2v-2h2v3h-2v4h-2v2h-2v2h-5z'));
}

function desktop(s) {
  const papers=Math.min(6,1+(s?.counts?.accepted || 0)+(s?.counts?.rejected || 0)+Math.floor((s?.applications.length || 0)/3));
  return `
  <!-- sill and reflected light -->
  ${path('#151a35','M0 81h336v29H0zM223 0h5v81h-5zM330 0h6v81h-6zM0 28h336v3H0z')}
  ${path('#715064','M227 0h1v80h-1zM0 31h336v1H0zM0 80h336v1H0z')}
  ${path('#ae6c5a','M124 87h212v23H106z')}
  ${path('#df975f','M184 87h126v1H184zM197 96h81v1h-81zM192 101h55v1h-55zM255 108h28v1h-28z')}
  ${path('#643e4d','M188 88h38v3h-38zM238 103h81v4h-81zM249 90h58v6h-58zM311 87h25v7h-25zM151 93h27v3h-27z')}
  <!-- the lamp the moving allowance wouldn't cover -->
  ${path('#f7aa5d','M218 47h23l19 46h-66z','opacity=".23"')}
  ${path('#1c203c','M200 86v-5h6V60h-2V46h3V36h4v-3h12v3h5v5h-6v-4h-9v3h-2v12h2v9h-3v20h7v5z')}
  ${path('#cf8172','M208 47h2V36h3v-1h8v1h-8v2h-3v9h-2v35h-1V60h1zM201 82h14v1h-14z')}
  ${path('#50334b','M216 48v-5h2v-5h3v-3h4v-4h6v4h4v3h3v5h2v5h-7v3h-10v-3z')}
  ${path('#ec8461','M217 46v-3h2v-4h3v-3h11v3h3v4h2v3z')}
  ${path('#ffc479','M220 44v-4h3v-2h4v1h-3v5z')}
  ${path('#fff1aa','M217 46h22v2h-7v3h-8v-3h-7z')}
  <!-- CRT case, recessed glass, floppy drive and cooling vents -->
  ${path(ink,'M248 89V79h4v-4h-4V39h3v-3h44v2h8v38h-6v4h5v11h-54z')}
  ${path('#776072','M251 38h43v2h7v34h-50zM257 76h34v4h-34zM250 82h50v7h-50z')}
  ${path('#d19a81','M250 39h44v34h-44zM250 81h45v8h-45z')}
  ${path('#ffe0a4','M251 38h41v2h-40v31h-2V40h1zM251 81h41v1h-41zM250 83h2v5h-2z')}
  ${path('#ffd59d','M253 40h39v31h-39zM257 76h27v3h-27z')}
  ${path('#89636c','M254 42h35v24h-35zM255 68h5v1h-5zM261 68h3v1h-3z')}
  ${path('#193952','M256 44h32v21h-32z')}
  ${path('#236079','M258 45h29v19h-29z')}
  ${monitor(s)}
  ${path('#181c36','M295 45h4v1h-4zM295 48h4v1h-4zM295 51h4v1h-4zM295 54h4v1h-4zM276 84h15v2h-15zM255 84h5v3h-5z')}
  ${path('#68c972','M286 68h3v2h-3zM256 85h3v1h-3z')}
  ${path('#ffb948','M289 61h5v9h-5zM252 63h7v9h-7z')}
  <!-- jade plant -->
  ${path('#37565a','M317 80V52h2v28h-2zM314 65h4v4h-4zM319 70h5v3h-5z')}
  ${path('#436d65','M317 60h-4v-4h-3v-6h4v2h2v3h2v6h2v-5h3v-2h5v6h-2v2h-6v3h-3zM306 60h5v2h3v3h2v3h-7v-2h-2zM321 69v-3h3v-2h6v4h-4v2h-6z')}
  ${path('#82a46d','M310 50h4v2h-4zM306 60h6v2h-6zM321 57h2v-3h5v2h-4v2h-3zM324 64h6v2h-6z')}
  ${path('#743e4c','M308 72h20v5h-2v11h-16V77h-2z')}
  ${path('#dc7754','M308 72h16v4h-16zM311 78h12v9h-12z')}
  ${path('#ffbd79','M309 72h13v1h-13zM311 78h2v8h-2z')}
  <!-- keyboard and mouse -->
  ${path('#42334c','M242 105l7-12h43l4 12zM306 103v-7h3v-2h6v2h3v7z')}
  ${path('#ffdaa1','M244 102l6-9h41l3 9zM307 100v-4h2v-2h5v2h2v4z')}
  ${path('#986971','M250 95h40v1h-40zM248 98h43v1h-43zM250 100h8v1h-8zM281 100h9v1h-9zM311 94h1v4h-1z')}
  ${path('#da9669',dots(9,i=>`M${253+i*4} 94h1v4h-1z`))}
  <!-- paper stack, mug, pencil -->
  ${dots(papers,i=>`<g transform="translate(${(i%3)*2} ${i*-3})">${path('#51354f','M171 92h42v5h-42z')}${path(i%2?'#efa870':'#fbe1ae','M170 92h42v3h-42z')}${path('#ac7863','M176 93h22v1h-22z')}</g>`)}
  ${path('#30243d','M224 97v-3h-3v-8h-5v-9h7v-3h15v20h-3v3z')}
  ${path('#fecc81','M222 75h15v3h-15zM218 79h4v1h-3v3h3v1h-4z')}
  ${path('#ca5244','M223 79h14v14h-14z')}
  ${path('#ffb15e','M223 79h2v12h-2zM229 82h3v2h2v3h-2v2h-3v-2h-2v-3h2z')}
  ${path('#ffedb9','M227 72v-4h-2v-4h2v-4h1v5h-2v2h2v5zM232 72v-4h1v-3h-2v-4h1v3h2v5h-1v3z','class="mug-steam"')}
  ${path('#251f39','M198 105l26-6 3 3-27 6h-6z')}
  ${path('#ffcd6c','M197 105l26-6 2 2-26 5z')}`;
}

export function campusSky(s) {
  const seed = s ? s.seed+s.month : 9;
  const month=s?.phase==='playing' ? monthOf(s.month) : ({application:12,interviews:2,admissions:3}[s?.phase] || 10);
  const weather = s?.crunch ? 'late' : [12,1,2].includes(month) ? 'winter' : month<6 ? 'spring' : month<9 ? 'summer' : 'autumn';
  const stars=dots(24,i=>`M${(i*i*31+21)%329} ${(i*7+1)%35}h1v1h-1z`);
  return `<svg class="pocket-sky sky-${weather}" viewBox="0 0 336 110" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">
    ${path('#ffdb98',stars+'M249 10h1v7h-1zM246 13h7v1h-7zM316 24h1v5h-1zM314 26h5v1h-5z')}
    ${path('#ffe3a2','M285 4h11v2h4v3h2v4h2v7h-2v3h-3v2h-4v2h-10v-2h-4v-2h-2v-3h-2v-7h2V9h2V6h4z')}
    ${path('#f2c079','M294 9h3v4h-3zM290 10h3v2h-3zM282 18h4v3h-4zM288 22h3v2h-3z')}
    ${path('#f7aa8c','M240 22h45v1h-45zM203 20h36v1h-36zM160 35h53v2h-53zM185 32h20v2h-20zM297 18h29v2h-29zM302 16h16v2h-16z','opacity=".73"')}
    ${quad(seed)}
    ${weather==='winter' ? path('#f6f7ed',dots(50,i=>`M${123+(37*i+seed)%208} ${((i*3+9)*i+8)%72}h2v2h-2z`),'class="window-snow"') : ''}
    ${desktop(s)}
  </svg>`;
}

function seated(name,x,right) {
  const {h,skin,hair,shirt} = appearance(name);
  const style=(h>>>9)%6;
  const glasses=(h>>>12)%3===0;
  return `<g transform="translate(${x} 0) scale(${right?-1:1} 1)">
    ${path('#55384c','M-6 68v-5h-3V47h-2V35h7v10h2v15H9v8z')}
    ${path(skin,'M5 24h19v7h2v3h-2v5h-6v8H7V34H5z')}
    ${path('#874e42','M10 36h8v4h-5v-2h-3z','opacity=".6"')}
    ${style===4 ? path(hair,'M4 23h7v12H4z') :
      path(hair,'M4 19h4v-3h10v2h5v3h2v6h-6v-2h-4v4h-4v5H7v3H2V25H0v-4h4z')}
    ${[1,5].includes(style) ? path(hair,'M1 22h7v21H-2V31h3z') : ''}
    ${style===2 ? path(hair,'M0 13h8v2h2v7H-2v-7h2z') : ''}
    ${path(skin,'M8 30h5v5h-3v-1H8z')}
    ${glasses ? path('#1c2740','M13 29h14v5h-7v-4h-7z')+path('#e5d7af','M21 30h5v3h-5z') : ''}
    ${path(shirt,'M0 68V47h2v-4h4v-3h6v2h6v-2h2v4h3v7h5v4H11v13z')}
    ${path('#282441','M1 46h5v-3h3v4H5v10h7v4H7v7H1zM14 46h2v3h3v5h-3v-3h-2z','opacity=".44"')}
    ${path(skin,'M23 51h11v-2h5v2h2v3H23z')}
    ${path('#ffdb95','M6 17h3v2H6zM2 21h2v4H2zM1 44h3v3H1z','opacity=".6"')}
  </g>`;
}

function tree(x,y,green) {
  return `<g transform="translate(${x} ${y})">
    ${path('#96615c','M-2 0h4v28h-4z')}
    ${path(green,'M-13 0h4v-6h5v-3H6v3h6v6h4v9h-5v2H-9V9h-7V2h3z')}
    ${path('#fee482','M-9 0v-6h6v-3h6v5h-6v4zM-15 2h5v4h-5z','opacity=".6"')}
  </g>`;
}

export function fridayTable(s,closing=false) {
  const i=s.story.choices.length;
  const peers = activePeers(s);
  const first = peers.find(p=>p.id===s.story.tablePeer) || peers[0];
  const second = peers.find(p=>p!==first);
  const open = !closing || s.story.choices.at(-1)!==0;
  const green=['#bb674b','#597675','#77a461','#668247','#9d8b46','#bb6945'][i];
  return `<svg class="story-table" viewBox="0 0 260 68" preserveAspectRatio="xMidYMid slice" aria-hidden="true" shape-rendering="crispEdges">
    ${path('#ffedb9','M0 0h260v68H0z')}
    ${path('#95c8d3','M26 0h208v33H26z')}
    ${path('#ffedc8','M116 2h21v3h7v2h-37V5h9zM66 14h30v2H66zM177 4h15v3h11v2h-32V7h6z')}
    ${path('#db8659','M48 22h44v-4h8V5h2v13h9v4h32v-8h8V8h4V2h1v6h5v6h7v8h41v20H48z')}
    ${path('#ba6654','M49 24h160v2H49zM145 16h21v2h-21z')}
    ${path('#815663',dots(20,j=>`M${53+8*j} 28h4v8h-4z`))}
    ${path('#ffebbb','M152 19h7v2h2v6h-10v-6h1z')}
    ${path('#875049','M155 20h1v4h3v1h-4z')}
    ${tree(52,23,green)}${tree(89,26,green)}${tree(191,26,green)}${tree(218,22,green)}
    ${path('#523d50','M29 0h5v42h-5zM71 0h4v42h-4zM115 0h4v42h-4zM168 0h4v42h-4zM221 0h4v42h-4zM22 10h211v3H22zM23 38h210v4H23z')}
    ${path('#da9d72','M0 0h27v52H0zM227 0h33v52h-33zM0 42h260v10H0z')}
    ${path('#efbd83','M0 0h27v29H0zM227 0h33v29h-33zM0 43h232v3H0z')}
    ${path('#fff7d1','M5 8h16v16H5zM234 15h17v18h-17z')}
    ${path('#4b746c','M7 10h12v3H7zM8 16h9v1H8zM8 19h6v1H8zM237 18h10v2h-10zM237 23h11v1h-11zM237 27h6v1h-6z')}
    ${path('#ad4237','M16 18h9v12h-9zM241 4h13v13h-13z')}
    ${path('#784948','M0 49h260v19H0z')}
    ${path('#c98151','M40 48h178v6H40z')}
    ${path('#f4b65d','M52 53h153l19 8H38z')}
    ${path('#3e3147','M38 61h186v3H38z')}
    ${seated(first?.name || 'table',46,false)}
    ${seated(second?.name || 'Friday',218,true)}
    ${path('#fff1bc','M81 55h20v2H81zM155 55h22v2h-22zM88 46h6v7h-6zM165 46h6v7h-6z')}
    ${path('#bf493c','M87 45h8v2h-8zM164 45h8v2h-8zM89 49h4v3h-4zM166 49h4v3h-4z')}
    ${i>0 ? path('#eff0d0','M106 52h15l4 4h-20z')+path('#478293','M110 54h8v1h-8z') : ''}
    ${i>1 ? path('#faf0cb','M138 36h19v16h-19z')+path('#566e74','M140 47h4v-3h4v-3h3v-2h3v4h-5v3h-4v3h-5z') : ''}
    ${open ? path('#893937','M106 68V56h3v-2h26v2h3v12h-5v-4h-22v4z')+path('#e56740','M108 57h28v6h-28z')+path('#ffa564','M109 56h26v1h-26z') : seated(s.player.name,113,false)}
    ${tree(9,53,'#42665a')}${tree(253,52,'#486556')}
    ${path('#252e41','M0 62h20v6H0zM242 61h18v7h-18z')}
  </svg>`;
}
