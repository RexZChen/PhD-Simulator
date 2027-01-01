import { chapter, tr, local, paperTitle } from './reader-text.js';
import { manuscriptNo, folio } from '../data/manuscripts.js';
import { reviewView } from '../engine/paper.js';
import { esc } from './helpers.js';
import { editFor, responseFor } from '../data/proofs.js';
import { lateEdits } from '../data/late-edits.js';
import { pitchClaim } from '../data/pitch-scenes.js';
import { pitchCards } from '../data/topic-cards.js';
import { sourceOf, followAxis } from '../data/future-work.js';
import { finding } from '../data/loose-ends.js';
import { labelOf } from './future-work.js';

const claims={
  ml:['Our model always beats the previous best.', '我们的模型一定能打败目前最好的模型。'],
  nlp:['Our system always gets the tone right.', '我们的系统一定能听懂话里的语气。'],
  theory:['Our bound always holds.', '这个上界一定成立。'],
  hci:['People always finish faster with this interface.', '换用这个界面，用户一定能更快完成任务。'],
  systems:['The new scheduler always reduces latency.', '换了这套调度方案，等待时间一定更短。'],
  robotics:['The arm always gets a firm grip.', '机械臂一定能抓稳物体。'],
};
const brief={
  abstract:[['Would you bet on “always”?','这个“一定”，你敢写吗？'],['Twenty minutes on one word. Your coauthors can see your cursor. What should the abstract say?', '光标在这两个字后面闪了二十分钟。摘要第一句，怎么写？']],
  revision:[['One page to change their minds','上次被拒，这次先改哪儿？'],['Last round’s rejection is still open in the next tab. You can fit one more change.','左边是上次的拒信，右边是新稿。腾出一页，先补什么？']],
  figure:[['Figure 2, version 9','图二，重画第九版'],['You print in grayscale. Four curves, one shade of gray. What do you fix?', '打印机没彩墨了。四条线印出来一模一样。怎么让人看明白？']],
  cuts:[['One line over the page limit','超了一行，整篇都交不了'],['The conference checks font sizes. You’re out of tricks. What gets cut?', '你试过把字号调小。现在你自己也读不下去了。这一页怎么省？']],
};
const copy={
  trim:['Drop “always” and say when it works','删掉“一定”，写清适用条件','Clearer, narrower claim','更好读，少夸口'],
  range:['Report the best and worst results','把最好和最差的结果都写上','Better evidence · −6 energy','证据更扎实 · 精力 −6'],
  lead:['Put the surprise in sentence one','开头就讲最出人意料的发现','More novelty · more scrutiny','突出新意，可能被质疑夸大'],
  axes:['Put each label next to its line','在每条曲线旁直接写上名称','Easier to read','读者不用来回找图例'],
  spread:['Plot every data point','把每次的结果画成散点','Better evidence · −6 energy','证据更扎实 · 精力 −6'],
  script:['Include the script that draws the plot','附上画图代码，方便拆成四张图','Easier to reproduce · −4 energy','更容易复现 · 精力 −4'],
  own:['Admit the main limitation on page one','第一页就交代方法的局限','Clearer, narrower claim','缩小结论范围，少夸口'],
  rerun:['Add a head-to-head comparison','补上和前人方法的对比','Better evidence · −7 energy','证据更扎实 · 精力 −7'],
  recipe:['Add exact setup instructions','从第一步写起，教别人跑出同样的结果','Easier to reproduce · −4 energy','更容易复现 · 精力 −4'],
  intro:['Cut the field’s backstory','砍掉半页背景介绍','Get to the point sooner','更早讲到自己的工作'],
  table:['Turn two paragraphs into one table','把两段结果合成一张表','Easier comparisons · −5 energy','方便核对数据 · 精力 −5'],
  proof:['Cut the example. Keep the math.','删例子，留地方写推导','More depth · −4 energy','论证更严密 · 精力 −4'],
};
export function proofView(s,{key,info:p,options}) {
  const extra=lateEdits[key];
  const [title,body]=extra?[extra.title,extra.body]:brief[key];
  const n=p.submissionHistory.length+1;
  const file=folio(manuscriptNo(s,p));
  const lead=key==='abstract'?'“'+local(p.pitch?pitchClaim(p):claims[p.topic]||claims[s.player.profile.topic])+'”\n':'';
  const fig=p.pitch && n===1?((p.fromPaper?tr('Following ','接着做 ')+labelOf(s,p.fromPaper)+' · ':'')+
    tr('Fig. 2 · ','图二 · ')+local(finding(s,p))+'\n'):'';
  return chapter('report',local(title),lead+fig+local(body),
    Object.fromEntries(options.map(({id})=>{
      const row=extra?.options[id];
      return [id,row?[local(row.label),local(row.hint)]:[local(copy[id]),local(copy[id].slice(2))]];
    })),
    tr('Paper '+file+' · Draft for submission '+n,'稿件 '+file+' · 第 '+n+' 投前改稿'));
}
export function proofName(s,p) {
  const file=folio(manuscriptNo(s,p));
  return tr('Paper '+file,'稿件 '+file);
}
export function workTime(s,p,until=s.month) {
  const n=Math.max(1,until-(p.startedMonth??until)+1);
  return tr('Month '+n+' on this paper','动笔至今第 '+n+' 个月');
}
const memos={
  trim:['You cut “always.” Did you get the one in the conclusion?','“一定”早删了。会不会还有个“显然”没删干净？'],
  range:['You know the worst number in that table by heart.','那张表里最差的数，你倒着都能背。'],
  lead:['Should you have led with the safer result?', '摘要第一句要是再谦虚点，会不会好些？'],
  axes:['You zoom in on the labels. Still legible.','你又把图例放大了一遍。明明看得清。'],
  spread:['You count the outliers again. All present and accounted for.','你又把图上的点挨个数了一遍。'],
  script:['You ran the script three times. Four would’ve been better.', '已经跑通三次了。早知道再跑第四次。'],
  own:['Did the limitations on page one just talk them out of it?', '把局限写在第一页，是不是把自己劝退了？'],
  rerun:['That table cost a week of sleep. Did they even get to it?', '加那张表，一周没睡好。他们翻到那页了吗？'],
  recipe:['You check step one again. This time it’s there.', '步骤一写了“装好环境”。光这一步，我当初装了三天。'],
  intro:['Maybe they needed that half page of background.', '删掉的那半页背景，他们是不是正好需要？'],
  table:['You can still see the table when you close your eyes.', '闭上眼，脑子里还是那张表。'],
  proof:['What if they needed the example you cut?', '删掉的那个例子，会不会正好能解释清楚？'],
};
export function memory(s,p,n) {
  const edit=editFor(s,p.id,n);
  const started=s.journey.pages.find(x=>x.kind==='labLoop' && x.ref===p.id);
  if(edit) return local(lateEdits[edit.key]?.options[edit.choice].doubt||memos[edit.choice]);
  if(started?.choice==='pair') return tr('Your coauthor’s cursor hasn’t moved in ten minutes. Neither has yours.', '合作者的光标还停在文档里。你俩都在等。');
  if(started?.choice==='rush') return tr('You reread the paragraph you cut at 2 a.m. It’s getting better with age.', '你又翻出凌晨两点删掉的那段话。');
  return n>1?tr('You remember exactly how the last rejection started.', '上一封拒信的开头，你记得一字不差。'):'';
}
export const lowestIndex=rs=>rs.reduce((i,r,n)=>r.score<rs[i].score?n:i,0);
export const reportsOf=p=>p.reviewers?.length?p.reviewers:p.submissionHistory.at(-1)?.reviewers||[];
const doubts={
  repro:[['It ran on my laptop. I’m starting to think that’s the problem.', '在我电脑上明明能跑。等等，我上次是在哪台电脑跑的？'],
    ['Private window. Phone. Campus Wi-Fi off. Please work.', '用无痕窗口点开链接。又关掉 Wi-Fi，拿手机再点一次。']],
  empirical:[['Did I stop running seeds as soon as I got the answer I wanted?', '我是不是刚好跑到自己想看的结果就停了？'],
    ['I scroll past the good numbers and check the worst one again.', '好的结果我直接划过去。最差的那个又算了一遍。']],
  theory:[['I wrote “obvious.” I’ve spent forty minutes trying to prove it to myself.', '这行是我写的“显然”。我自己卡了四十分钟。'],
    ['If that one assumption does all the work, what have I been doing for a year?', '要真是靠这个假设就能得出结论，那我这几个月在干吗？']],
  mild:[['I type “As stated in Section 3.” I check Section 3. I delete that sentence.', '打出“正如文中所述”。删了。万一我真没写清楚呢。'],
    ['I search the PDF for “contribution.” First hit, page four.', '在自己的论文里搜“贡献”。怎么到第四页才有？']],
};
export function innerVoice(r,i,n,p,s) {
  if(p?.fromPaper && s && n===1) {
    const [object,issue,method]=pitchCards(p.topic,p.pitch);
    const lines=[
      [`Did I really use the same test for ${object.name[0].toLowerCase()}?`,`上次和这次测${object.name[1]}，条件真的一样吗？`],
      [`Was ${issue.name[0].toLowerCase()} the only thing I changed?`,`这回真就只改了「${issue.name[1]}」这一个条件吗？`],
      [`Did I choose ${method.name[0].toLowerCase()} before or after I saw the plot?`,`我是在看图之前决定用${method.name[1]}，还是之后？`],
    ];
    return local(lines[followAxis(s,sourceOf(s,p.fromPaper),p.pitch.slice(0,3))]);
  }
  if(p?.pitch && n===1) return local(pitchCards(p.topic,p.pitch)[1].doubt);
  const {concern}=reviewView(r,i);
  if(r.textSource?.includes('needs to exist')) return tr('Yesterday I could explain why this mattered. Today I’m googling my own title.', '昨晚还觉得这事值得做。现在我连为什么做都快说不出来了。');
  if(r.textSource?.includes('404')) return tr('I open the link in a private window. Please, please work.', '我开了个无痕窗口。求你了，这次一定要能打开。');
  if(r.textSource?.includes('whether this is a paper')) return tr('I check the paper ID. Right paper. Unfortunately.', '我退回去看稿号。没发错，骂的就是我。');
  if(r.score>=7) return (n+i)%2?tr('I take a screenshot before they can change their mind.', '先截图。怕他改主意。'):
    tr('I say “a nice result” out loud six ways. Five sound sarcastic.', '我念出声，听听这句夸奖像不像反话。');
  return local((doubts[concern]||doubts.mild)[(n+i)%2]);
}
export function unsent(s,p,n) {
  const answer=responseFor(s,p.id,n);
  if(!answer) return memory(s,p,n);
  if(answer.replyEdits===2) return tr('I apologized before I answered. Did I just admit they were right?', '开头就道了歉。他们会不会以为我承认做错了？');
  if(answer.replyEdits===1) return tr('I read “thank you” again. Does it sound passive-aggressive?', '开头那句“感谢”看着不会像在阴阳怪气吧？');
  return local({
    experiments:['I pasted that number at dawn. Please be the right column.', '天亮时粘进去的那个数，没贴错列吧？'],
    weakest:['I gave one reviewer all the space. The others got “Thank you.”', '只顾着回最低分，其他人就收到一句“感谢”。'],
    careful:['I thanked them by reviewer number. Did I swap two?', '按编号逐个谢了一遍。没把两个人的意见写反吧？'],
    note:['The note from Friday is still taped to the screen.', '回复时用的那张周五笔记，还粘在屏幕边上。'],
  }[answer.choice]);
}

// Reports are already public at this stage. The verdict never appears here.
export function reportPanel(s,p,reply=true,prefix='',editable=reply) {
  const rs=reportsOf(p);
  if(!rs.length) return '';
  const low=lowestIndex(rs), n=p.submissionHistory.length;
  const tabs=rs.map((r,i)=>`<button type="button" data-action="journey-report" data-id="${i}" aria-pressed="${i===low}" aria-controls="${prefix}report-${i}">
    R${i+1} <b class="${r.score<5?'low':r.score>=7?'high':''}">${Number(r.score)}</b></button>`).join('');
  const texts=rs.map((r,i)=>{
    const view=reviewView(r,i);
    const expand=prefix?'':`<button type="button" class="pf-full" data-action="journey-read-report"
        aria-haspopup="dialog" aria-label="${tr('Read full review','读完整评语')} · R${i+1}">${tr('Read','全文')} ›</button>`;
    return `<section id="${prefix}report-${i}" ${i===low?'':'hidden'}>
      <strong>${esc(view.name)} · ${Number(r.score)}/10</strong>
      <blockquote>${esc(view.text)}</blockquote>${expand}
      ${reply?'<p>'+esc(innerVoice(r,i,n,i===low?p:null,s))+'</p>':''}</section>`;
  }).join('');
  return `<div class="pf-reviews"><div class="pf-scores" role="group" aria-label="${tr('Read a review','点分数读评语')}">${tabs}</div>${texts}${editable?openingEditor():''}</div>`;
}
export function selectReport(button) {
  const box=button.closest('.pf-reviews');
  if(!box) return;
  for(const node of box.querySelectorAll('.pf-scores button')) node.setAttribute('aria-pressed',String(node===button));
  for(const node of box.querySelectorAll('section')) node.hidden=node.id!==button.getAttribute('aria-controls');
}
// Reader tools, the stat popover and the optional full text can all redraw
// a page. Keep the chosen review and edits local to this exact round.
export function readReply(root) {
  const box=root.querySelector('.pocket-original .pf-reviews') || root.querySelector('.j-copy .pf-reviews');
  if(!box) return;
  return {turn:root.querySelector('.j-copy [data-action=journey-choose]')?.dataset.turn,
    version:Number(root.querySelector('.j-copy .pf-opening')?.dataset.version)||0,
    id:box.querySelector('.pf-scores [aria-pressed=true]')?.dataset.id};
}
export function restoreReply(root,reply) {
  if(!reply || reply.turn!==root.querySelector('.j-copy [data-action=journey-choose]')?.dataset.turn) return;
  if(reply.version) for(const edit of root.querySelectorAll('.pf-opening')) setOpening(edit,reply.version);
  for(const scores of root.querySelectorAll('.j-copy .pf-scores,.pocket-original .pf-scores')) {
    const current=scores.querySelector('[data-id="'+reply.id+'"]');
    if(current) selectReport(current);
  }
}
export function proofStrip(s,p) {
  const drafts=p.draftsSent??p.reviewCycle;
  return `<div class="pf-manuscript"><b>${esc(paperTitle(p.title))}</b>
    <small>${workTime(s,p)} · ${drafts?tr('Sent to PI '+drafts+' times','交给导师 '+drafts+' 次'):tr('First draft','初稿')}</small></div>`;
}

// Only the line submitted with this particular round goes into the journal.
const openings=[
  ['“We address this point below.”','“这个问题，我们在下文回答。”'],
  ['“Thank you for flagging this. We’ll clarify the text.”','“感谢您指出我们没写清楚的地方。”'],
  ['“Our apologies. Thank you for your patience.”','“给您添麻烦了。非常感谢您耐心读到这里。”'],
];
export const openingLine=n=>local(openings[n]);
const nextEdit=n=>local([['Be nicer','再客气点'],['Even nicer','更卑微点'],['Undo both','改回去']][n]);
export function editOpening(target) {
  const box=target.closest('.pf-opening');
  if(!box) return;
  const n=(Number(box.dataset.version)+1)%openings.length;
  // The reader and OpenRegret are two views of the same draft.
  const copies=target.closest('.reader')?.querySelectorAll('.pf-opening') || [box];
  for(const copy of copies) setOpening(copy,n);
}
function setOpening(box,n) {
  box.dataset.version=String(n);
  box.querySelector('p').textContent=openingLine(n);
  box.querySelector('small').textContent=local([
    ['First line · Draft','开头 · 草稿'],
    ['Does “thank you” sound hostile?','会不会还是有点冲？'],
    ['Am I apologizing for doing the study?','我到底在为什么道歉？'],
  ][n]);
  box.querySelector('button').textContent=nextEdit(n);
}
export function openingEditor() {
  return `<div class="pf-opening" data-version="0">
    <div aria-live="polite"><small>${tr('First line · Draft','开头 · 草稿')}</small><p>${esc(openingLine(0))}</p></div>
    <button type="button" data-action="journey-soften">${nextEdit(0)}</button></div>`;
}
