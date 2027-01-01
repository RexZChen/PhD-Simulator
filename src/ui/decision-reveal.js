import { lastSpan } from '../data/journey-pages.js';
import { finding } from '../data/loose-ends.js';
import { labelOf, numberOf } from './future-work.js';
import { lastDecisions } from '../data/album.js';
import { tr, local } from './reader-text.js';
import { esc } from './helpers.js';
import { t } from '../i18n/index.js';

// A stamp slides out of the envelope. Keep the letter behind the front
// folds, so the final, still frame works without any motion or a canvas.
function stamp(tone) {
  const returned=tone==='returned', gold=tone==='gold';
  const face=returned?'M15 12h3v2h-3zm7 0h3v2h-3zm-4 4h4v1h-4z':
    'M15 13v-2h3v2h-1v-1h-1v1zm7 0v-2h3v2h-1v-1h-1v1zm-4 2h4v1h-1v1h-2v-1h-1z';
  const seal=returned?'M18 28h1v1h2v-1h1v1h-1v2h1v1h-1v-1h-2v1h-1v-1h1v-2h-1z':
    gold?'M19 26h2v2h3v1h-1v1h-1v3h-1v-1h-2v1h-1v-3h-1v-1h-1v-1h3z':
    'M17 29h2v1h1v-1h1v-1h2v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1z';
  return `<svg class="dp-stamp" viewBox="0 0 40 40" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#101426" d="M5 18h30v19H5z"/>
    <path fill="#ab544a" d="M5 18h30v16H5z"/>
    <svg width="40" height="35" overflow="hidden"><g class="dp-slip">
      <path fill="#fff3cd" d="M10 3h20v26H10z"/>
      <path fill="none" stroke="#fff3cd" stroke-width="2" stroke-dasharray="2 2" d="M10 3h20v26H10z"/>
      <path fill="var(--post)" d="M11 4h18v20H11z"/>
      <path fill="#9e553d" d="M13 6h2v1h2v2h6V7h2V6h2v11h-2v2H15v-2h-2z"/>
      <path fill="#ffb860" d="M14 8h2v2h8V8h2v9H14z"/>
      <path fill="#d77643" d="M17 10h1v1h-1zm2 0h2v2h-2zm3 0h1v1h-1z"/>
      <path fill="#fff4d4" d="M15 16h2v-2h6v2h2v2H15z"/>
      <path fill="#361f3f" d="${face}"/>
      <path fill="${returned?'#86eafb':'#f28372'}" d="M14 14h2v2h-2zm10 0h2v2h-2z"/>
    </g></svg>
    <path fill="#ffbd78" d="M5 18l15 10 15-10v17H5z"/>
    <path fill="#ffe4ae" d="M5 19l11 8L5 34zm30 0-11 8 11 7z"/>
    <path fill="#fff1d2" d="M6 35l12-9h4l12 9z"/>
    <path fill="#c17a5a" d="M5 35h30v1H5z"/>
    <g class="dp-seal">
      <path fill="#593246" d="M17 25h6v2h2v6h-2v2h-6v-2h-2v-6h2z"/>
      <path fill="var(--post)" d="M17 26h6v2h1v4h-1v2h-6v-2h-1v-4h1z"/>
      <path fill="#362541" d="${seal}"/>
    </g>
    <path class="dp-glint" fill="var(--post)" d="M3 8h2v2h2v2H5v2H3v-2H1v-2h2zm32-6h1v2h2v1h-2v2h-1V5h-2V4h2zM34 11h2v2h-2z"/>
  </svg>`;
}

const celebrations=[
  ['Another line on the CV. Fewer hairs.','简历多了一行，头发少了一排。'],
  ['You reread the verb. Twice.','你查了两遍，前面确实没加“不”。'],
  ['The lab website updates before you do.','你还没缓过来，组里主页已经挂上论文了。'],
  ['For once you like the sound of email.','今天听着邮件提示音怪好听的。'],
  ['You text home before the PI.','先发家庭群，再回导师。'],
  ['The lab chat finds its confetti button.','组里那个潜水三年的人发了个礼花。'],
  ['Your CV is open before the PDF.','附件还没下载，简历已经打开了。'],
  ['You give the lab plant the good news.','第一位听众是工位上的绿萝。'],
];
const returns=[
  ['The rejection was a prequel.','妈妈秒回，“那你是不是快毕业了？”'],
  ['You retire the resubmission calendar.','终于可以删掉下一场截稿提醒了。'],
  ['You change “under review” to “in press.”','把“在投”改成“录用”，这俩字真难敲。'],
  ['You close the tab for Plan B.','把备胎会议那一页，轻轻关掉。'],
];
const setbacks=[
  ['You mute the word “unfortunately.”','“很遗憾”已加入屏蔽词。'],
  ['The PDF has returned to its habitat.','PDF 又回到了“待修改”文件夹。'],
  ['They meant “Dear” at least, right?','至少“尊敬的”三个字是真的吧。'],
  ['You thank them. In a separate draft.','“感谢审稿人。”先存草稿。'],
  ['You name the next draft out of spite.','新文件夹命名为“走着瞧”。'],
  ['The attachment loads. You need a minute.','附件加载完了。你还在缓冲。'],
  ['You open a blank reply. Then a snack.','点开回复框，拆开一包薯片。'],
  ['The cursor hovers over “Reply all.”','鼠标移到“回复全部”。冷静。'],
];
function reaction({file,attempt},index) {
  switch(file.outcome) {
    case 'Desk Reject':return index%2?tr('Your PDF beat the reviewers home.','审稿人还没上班，稿子先下班了。'):
      tr('Peer review, minus the peers.','同行评议，省掉了同行。');
    case 'Phase-One Reject':return index%2?tr('A very short two-round process.','说好有两轮，你这边挺省事。'):
      tr('Round two is off your calendar.','第二轮的时间省下了。');
    case 'Award nomination':return tr('You rehearse looking surprised.','先练习一下获奖时怎么惊讶。');
    case 'Oral':return tr('Next up, stage fright.','恭喜，接下来该怯场了。');
    case 'Spotlight':return tr('The dot gets its own spotlight.','图二要上大屏了。还好昨天改了那个错字。');
    case 'Reject':return file.diamonds>=4 && index%2===0?
      tr(`${file.diamonds} diamonds. Still a no.`,`${file.diamonds} 钻的稿子，也吃闭门羹。`):local(setbacks[index%setbacks.length]);
    default:return attempt>1?local(returns[(attempt+index)%returns.length]):
      local(celebrations[index%celebrations.length]);
  }
}
export function outcome(file) {
  if(file.outcome==='Accept') return tr('Accepted!','录用了！');
  if(file.outcome==='Reject') return tr('Rejected','被拒了');
  if(file.outcome==='Oral') return tr('Accepted · Oral','录用 · 口头报告');
  if(file.outcome==='Spotlight') return tr('Accepted · Spotlight','录用 · 亮点报告');
  if(file.outcome==='Award nomination') return tr('Award nomination · Accepted','录用 · 最佳论文提名');
  return t(file.outcome);
}
function source({attempt,file}) {
  return esc(file.venue)+' · '+tr('Try '+attempt,'第 '+attempt+' 投');
}

export function newBest(prior,best) {
  if(!prior || !best) return '';
  if(best.first<prior.first) return 'first';
  if(best.streak>prior.streak) return 'streak';
  return best.wins>prior.wins?'wins':'';
}

function recordLine(key,best) {
  if(!key || !best) return '';
  const label=key==='first'?tr(`Fastest first paper · Month ${best.first}`,`首中最快 · 第 ${best.first} 个月`):
    key==='streak'?tr(`Best streak · ${best.streak} in a row`,`连中新纪录 · ${best.streak} 篇`):
    tr(`Personal best · ${best.wins} accepted`,`单局新纪录 · 录用 ${best.wins} 篇`);
  return `<span class="dp-record">★ ${esc(label)}</span>`;
}

export function decisionReceipt(s,fresh=0,record,best) {
  const results=lastDecisions(s);
  if(!results.length) return '';
  const album=Number.isInteger(fresh) && fresh>0?tr('Album +','集邮册 +')+fresh:tr('Paper album','论文集邮册');
  const count=results.length;
  const wins=results.filter(d=>!d.file.outcome.endsWith('Reject'));
  const missed=count-wins.length;
  const rare=wins.some(d=>d.file.outcome!=='Accept');
  const tone=!wins.length?'returned':missed?'mixed':rare?'gold':'mint';
  const header=count===1?outcome(results[0].file):
    [wins.length?tr(wins.length+' accepted',wins.length+' 篇录用'):'',
      missed?tr(missed+' rejected',missed+' 篇被拒'):''].filter(Boolean).join(' · ');
  const page=lastSpan(s);
  const index=wins.length?(page.papers??s.journey.pages.length):Math.max(0,s.journey.pages.filter(p=>p.rejected).length-1);
  const first=results[0].project;
  const figure=count===1 && first.pitch && results[0].attempt===1?
    `<span class="dp-figure">${first.fromPaper?labelOf(s,first.fromPaper)+' → ':''}${numberOf(s,first)} · ${esc(local(finding(s,first)))}</span>`:'';
  const details=count===1?`<span>${source(results[0])}</span>
      <span class="dp-quip">${esc(reaction(results[0],index))}</span>`:
    results.map(d=>`<span>${source(d)} · ${esc(outcome(d.file))}</span>`).join('');
  return `<button type="button" class="j-decision" data-tone="${tone}" data-action="journey-album" aria-haspopup="dialog">
    ${stamp(tone)}
    <span class="dp-copy">
      <span class="dp-head"><strong>${esc(header)}</strong>
        <span class="dp-action">${album} <b aria-hidden="true">›</b></span>
      </span>
      ${details}${figure}${wins.length?recordLine(record,best):''}
    </span>
  </button>`;
}

// Only the committed advance calls this. Opening a menu or restoring a save
// shows the final stamp, without replaying the animation or delaying input.
export function showDecision(root,before,s) {
  if(!before?.journey || !s?.journey || s.journey.pages.length<=before.journey.pages.length) return;
  const card=root.querySelector('.j-decision');
  if(!card || card.closest('.j-still') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  card.classList.add('dp-arrive');
}
