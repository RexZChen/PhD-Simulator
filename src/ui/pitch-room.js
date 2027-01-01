import { tr, local, paperTitle, prof } from './reader-text.js';
import { esc } from './helpers.js';
import { avatar } from './avatars.js';
import { inviteFollow, motivation } from './future-work.js';
import { followGain } from '../data/future-work.js';
import { drawing, handIcon } from './pitch-art.js';
import { noClock } from './oral-view.js';
import { folio, manuscripts } from '../data/manuscripts.js';
import { askForPitch, pitchHand, pitchCode, pitchLimit, pitchStage, readyPitch } from '../data/pitch.js';
import { pitchCards, pitchStyles, proposedTitle, pitchGain, topicsForPitch } from '../data/topic-cards.js';

const labels=[['Subject','对象'],['Catch','难题'],['Method','方法']];
const gainNames={
  writingQuality:['Clarity','写作'],evidence:['Evidence','证据'],
  technicalDepth:['Depth','技术深度'],reproducibility:['Reproducibility','复现性'],
  novelty:['Novelty','新意'],hype:['Hype','夸大风险'],
};
const bonuses=(s,code,from)=>{
  const gains=pitchGain(s.player.profile.topic,code);
  for(const [k,n] of Object.entries(followGain(s,from,code.slice(0,3)))) gains[k]=(gains[k]||0)+n;
  return Object.entries(gains)
  .map(([k,n])=>`<span${k==='hype'?' class="pitch-risk"':''}>${local(gainNames[k])}&nbsp;+${n}</span>`).join(' · ');
};
const nextLabel=()=>tr('Ask me about each new paper in Quick','精简模式也让我给每篇新稿选题');
const nextCheck=(s,settings)=>`<label class="pitch-ask"><input type="checkbox" data-comfort="pitchPapers" ${askForPitch(s,settings)?'checked':''}>${nextLabel()}</label>`;
export const stopForTopics=(s,settings)=>[nextLabel(),askForPitch(s,settings)];
export const pitchTimed=settings=>!(settings.pitchUntimed??(noClock(settings) || settings.textSize>=3));
const button=(mode,text,attrs='')=>`<button type="button" data-action="pitch" data-mode="${mode}" ${attrs}>${text}</button>`;
const icon=(symbol,txt)=>`<span aria-hidden="true">${symbol}</span> ${txt}`;
const time=n=>tr(n+'s',n+' 秒');

export function pitchInvite(s,scene,settings,quick) {
  if(scene.kind!=='labLoop' || !Object.hasOwn(topicsForPitch,s.player.profile.topic)) return '';
  const d=s.topicDesk;
  const first=!scene.info.previous;
  const follow=inviteFollow(s,scene.token);
  const signed=d?.signed;
  const ask=quick?nextCheck(s,settings):'';
  const dirty=d && pitchCode(d)!==signed;
  const header=signed?tr('Working title','暂定题目'):d?tr('Finish my title','接着拟题'):
    first?tr('Pitch my first paper','第一篇写什么？'):tr('New topic','另起一篇');
  const sub=d?readyPitch(d)?tr('Try another phrasing','换个说法，或直接定题'):
      tr('Keep going · '+d.words.replaceAll('-','').length+'/3','已选 '+d.words.replaceAll('-','').length+'/3 个词'):
    pitchTimed(settings)?tr('Pick 3 cards · 20s','挑 3 张卡拼题 · 20 秒'):tr('Pick 3 cards · No timer','挑 3 张卡拼题 · 不限时');
  const edit=dirty?tr('Resume','接着改'):tr('Edit','改题');
  const turn='data-turn="'+esc(scene.token)+'"';
  return `<div class="pitch-invite${follow?' has-follow':''}" data-turn="${esc(scene.token)}">
    ${follow}
    ${signed?`<div class="pitch-pin">
      <div class="pitch-mini"><strong>${icon('✓',header)}</strong>
        ${button('open',edit,turn)}${button('drop',tr('Clear','撤掉'),turn)}
      </div>
      <b>${esc(paperTitle(proposedTitle(s,signed)))}</b>
      ${d.signedSource?'<small>'+esc(motivation(s,d.signedSource,signed.slice(0,3)))+'</small>':''}
      <small>${bonuses(s,signed,d.signedSource)}</small>
    </div>`:`<div class="pitch-call">
      ${button('open',handIcon+'<span><b>'+header+'</b><small>'+sub+'</small></span>',turn)}
      ${follow?'':button('suggest',d?tr('Use a draft','一键定题'):tr('PI picks','导师代拟'),turn)}
    </div>`}
    ${d && !signed?button('drop',tr('Discard draft & start over','放弃草稿，重新选题'),turn+' class="thread-drop"'):''}
    ${ask}
  </div>`;
}

const prompts=[
  [['What do you want to study?','你这篇想研究什么？'],['“You’re up next. Pick one. I’ll fill in any blanks.”','“下个就到你了。挑一张，来不及的我帮你补。”']],
  [['What could go wrong?','什么时候容易翻车？'],['“Pick a case we can actually test before the deadline.”','“挑个截稿之前能试出来的。”']],
  [['How will you test it?','你打算怎么验证？'],['“You put it on the slide, you get to do it.”','“写进幻灯片的实验，可真得做啊。”']],
];
const followUps=[
  [
    ['“You put ‘future work’ in the last paper. It’s the future.”','“上篇写的「未来工作」，现在可以开始了吧？”'],
    ['“The department needs a title for Friday. They’re printing the program today.”','“周五系里要听报告。今天印节目单，你先报个题。”'],
    ['“You have a blank slide and the rest of my coffee break.”','“我去倒杯咖啡。回来你把这页空白填上。”'],
    ['“We can still use the old poster. What goes over the title?”','“旧海报还能用。题目那行贴点什么？”'],
  ],
  [
    ['“What didn’t make it into the demo?”','“上次演示，哪一段你没敢放？”'],
    ['“Let’s give Reviewer 2 a day off. Find the flaw.”','“帮二号审稿人省点事。咱自己挑个毛病。”'],
    ['“The abstract says ‘robust.’ Under what conditions?”','“摘要里说「很稳」。怎么试才知道？”'],
    ['“Suppose the demo is live. What breaks first?”','“换成现场演示，哪儿会先出事？”'],
  ],
  [
    ['“What would you actually put in Figure 1?”','“图一打算画什么？先挑个做法。”'],
    ['“The new student gets to reproduce this next fall.”','“明年新生会照着做一遍的。你挑吧。”'],
    ['“Pick something you can explain at the poster.”','“挑个站海报时能讲明白的。”'],
    ['“The budget covers exactly one of these.”','“经费只够做一项。你定。”'],
  ],
];
const comments=[
  [
    ['“Nice. Now we only need the results.”','“好，现在就差结果了。”'],
    ['“That’s the Methods section. Can we get a verb in the abstract too?”','“方法写得挺清楚。谁来做，想好了吗？”'],
    ['“Great. Put that in the grant. Under work already in progress.”','“正好，基金申请里可以填‘已开展’了。”'],
  ],
  [
    ['“If the answer is no, put that in the paper too.”','“答案要是不行，也得写进论文里。”'],
    ['“Good question. It’s going to be the first one at your defense.”','“问得好。答辩的时候我就问你这个。”'],
    ['“I asked that in my dissertation. Let me know what you find.”','“我博士论文里也问过。等你做完，记得告诉我答案。”'],
  ],
  [
    ['“Keep the joke. We can remove it for the journal.”','“梗先留着。等投期刊再删。”'],
    ['“That got a laugh. Let’s see if it survives peer review.”','“组里都笑了。就看审稿人笑不笑了。”'],
    ['“Put my name last. Especially with that title.”','“我名字放最后。尤其是用这个题目的话。”'],
  ],
];

function slots(topic,d) {
  const picked=pitchCards(topic,d.words);
  const step=pitchStage(d);
  return `<div class="pitch-slots" aria-label="${tr('Your three keywords','你的三个关键词')}">${labels.map((pair,i)=>{
    const card=picked[i],label=local(pair);
    return card?button('swap',`<span>${label} ↺</span><b>${esc(local(card.name))}</b>`,
      `data-id="${i}" aria-label="${esc(tr('Replace ','换掉')+local(card.name))}"`):
      `<div class="${i===step?'pitch-here':''}"><span>0${i+1}</span><b>${label}</b></div>`;
  }).join('')}</div>`;
}

function deal(s,d,step) {
  const topic=s.player.profile.topic;
  const data=topicsForPitch[topic];
  const options=[data.objects,data.problems,data.methods][step];
  const prior=s.projects.findLast(p=>!p.prior && p.kind==='main' && p.topic===topic)?.pitch;
  return `<div class="pitch-hand" data-hand="${step}" role="group" aria-label="${local(labels[step])}">${pitchHand(s,d).map((id,i)=>{
    const card=options[id];
    const same=prior?.[step]===String(id);
    const hint=local(card.hint);
    return button('pick',`<kbd aria-hidden="true">${i+1}</kbd>${drawing(topic,step,id)}
      <span><b>${esc(local(card.name))}</b><small>${esc(hint)}</small>
        ${card.gain?'<em>'+local(gainNames[card.gain])+' +4</em>':''}
        ${same?'<em>↺ '+tr('Last paper','上篇选过')+'</em>':''}
      </span>`,
      `data-id="${id}" data-slot="${i}" data-step="${step}"`);
  }).join('')}</div>
  <div class="pitch-actions">
    ${button('deal',icon('↻',tr('New hand','换一组')))}
    ${button('fill',tr('Let my PI fill the gaps','让导师补齐剩下的词'))}
  </div>`;
}

function titleDraft(s,d) {
  const code=pitchCode(d);
  const title=paperTitle(proposedTitle(s,code));
  const remark=local(comments[d.style][(d.number-1)%3]);
  const note=d.filled==='time'?tr('Time’s up. Your PI filled in the blanks.','时间到，没选的词导师帮你补上了。'):
    d.filled==='help'?tr('Your PI filled in the blanks.','导师补齐了剩下的词。'):'';
  const source=d.source?`<p class="thread-origin">${esc(motivation(s,d.source,d.words))}</p>`:'';
  return `${source}<p class="pitch-hint">${note}${tr('Tap a word to swap it. Take your time.','点上面的词就能换。改题不限时。')}</p>
    <div class="pitch-paper" data-style="${d.style}">
      <small>main.tex &nbsp; / &nbsp; \\title</small>
      <h3 aria-live="polite">${esc(title)}</h3>
      <p>${bonuses(s,code,d.source)}</p>
    </div>
    <div class="pitch-styles" role="group" aria-label="${tr('Rephrase the title','改写标题')}">
      ${pitchStyles.map((v,i)=>button('style',local(v.label),`data-id="${i}" aria-pressed="${d.style===i}"`)).join('')}
    </div>
    <div class="pitch-says">${avatar(s.advisor.name,33,{bg:'#ffca85'})}<span><b>${esc(prof(s.advisor))}</b> ${remark}</span></div>
    ${button('sign',tr('Use this title','就写这篇')+' ›','class="pitch-sign"')}`;
}

export function pitchRoom(s,turn,settings) {
  const d=s.topicDesk;
  const topic=s.player.profile.topic;
  const step=pitchStage(d),ready=step<0;
  const name=tr('Lab meeting · Paper ','组会 · 稿件 ')+folio(manuscripts(s).length+1);
  const remaining=Math.ceil(d.left/1000);
  const [title,line]=prompts[step]||[];
  const sub=!ready && d.number>1?local(followUps[step][(d.number-2)%4]):local(line);
  return `<div class="modal pitch-scrim${settings.quiet?' pitch-still':''}">
    <section class="pitch-board" data-turn="${esc(turn)}" data-pitch-stage="${step}" role="dialog" aria-modal="true" aria-labelledby="pitch-question">
      <header class="pitch-head">
        <b><i aria-hidden="true"></i>${name}</b>
        ${ready?'':button('clock',
          `<span role="timer" aria-live="off">${d.timed?time(remaining):tr('Untimed','不限时')}</span><i aria-hidden="true"></i>`,
          `role="switch" aria-checked="${d.timed}" aria-label="${tr('Pitch timer','选题限时')}"`)}
        ${button('close','×',`aria-label="${tr('Save draft and return','保存草稿，回组会')}"`)}
      </header>
      ${!ready && d.timed?`<div class="pitch-bar" aria-hidden="true"><i style="transform:scaleX(${d.left/pitchLimit})"></i></div>`:''}
      <div class="pitch-pad">
        <div class="pitch-prompt">
          ${ready?'':avatar(s.advisor.name,46,{bg:'#ffca85'})}
          <div><h2 id="pitch-question" tabindex="-1">${ready?tr('How should we phrase that?','这三个词，怎么写成题目？'):local(title)}</h2>
          ${ready?'':`<p>${sub}</p>`}</div>
        </div>
        ${slots(topic,d)}
        ${ready?titleDraft(s,d):deal(s,d,step)}
      </div>
    </section>
  </div>`;
}
// One shared budget for the three cards. No wall-clock deadline is written to
// a save. Background tabs, time on the title and time away from the table
// cost nothing. Only the small timer and its line change between taps.
export function pitchClock(root,d,onPause) {
  const panel=root.querySelector('.pitch-board');
  const bar=panel?.querySelector('.pitch-bar i');
  if(!bar) return;
  const label=panel.querySelector('[role=timer]');
  const quiet=panel.closest('.pitch-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let left=d.left,deadline,timer;
  const current=()=>deadline==null?left:Math.max(0,deadline-performance.now());
  function pause() {
    clearTimeout(timer);
    left=current();
    deadline=null;
  }
  function stop() {
    pause();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',visibility);
  }
  function tick() {
    if(!panel.isConnected) return stop();
    const ms=current(),n=Math.ceil(ms/1000);
    if(!ms) {
      stop();
      onPause(panel,0);
      return;
    }
    const text=time(n);
    if(label.textContent!==text) label.textContent=text;
    bar.style.transform='scaleX('+((quiet?n*1000:ms)/pitchLimit)+')';
    panel.classList.toggle('pitch-low',n<=5);
    timer=setTimeout(tick,Math.min(ms,quiet?ms-(n-1)*1000:80));
  }
  function hide() {
    if(deadline==null) return;
    pause();
    onPause(panel,left);
  }
  function visibility() {
    if(document.hidden) return hide();
    if(deadline!=null) return;
    deadline=performance.now()+left;
    tick();
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',visibility);
  visibility();
  return {current,stop};
}
