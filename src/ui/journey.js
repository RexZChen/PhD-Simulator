import { thresholds } from '../data/state-choices.js';
import { stateScene,conditionClass,lockButton,specialLabel,stateButton } from './state-signals.js';
import { paperButtons } from './proof-film.js';
import { paperBeat } from './paper-beats.js';
import { slideInvite } from './thesis-slide.js';
import { pitchInvite, stopForTopics } from './pitch-room.js';
import { choiceCue, cueLabel } from './choice-cues.js';
import { temperBadge } from './temperament.js';
import { schoolPicker } from './school-list.js';
import { schoolMapButton } from './school-atlas.js';
import metadata from '../../package.json' with {type:'json'};
import { speaker as soundButton, soundtrack, trackName } from './soundtrack.js';
import { t } from '../i18n/index.js';
import { SHORT_DISCLAIMER } from '../data/names.js';
import { sealedPaper } from '../data/story.js';
import { yearbook } from './yearbook.js';
import { forkIndex,forks } from './rewind.js';
import { diveLink,customForm } from './redraw.js';
import { fileTitle,referenceReview } from './references.js';
import { lastPage,lastSpan,lastDecision } from '../data/journey.js';
import { deskNotes } from '../data/nightline.js';
import { schools } from '../data/catalog.js';
import { entryText, chatBody } from '../engine/state.js';
import { journeyMoment, pendingTransition, preparationSteps } from '../engine/journey.js';
import { offerView } from '../engine/epilogue.js';
import { delegationReceipt, filingFee } from './application-pass.js';
import { relocationQuote } from '../engine/relocation.js';
import { medicalRecoveryQuote } from '../engine/life.js';
import { ink, prose, voice, kicker } from './voices.js';
import { contactsBook,speaker } from './circle.js';
import { conferenceBadge, onSite, souvenirs } from './field-scenes.js';
import { distinctionShelf } from './distinctions.js';
import { registrarSlip } from './intervention-scenes.js';
import { chapterView, chapterDate, historyTitle, consequence, tr, lastTime } from './chapter.js';
import { endingEcho, wasMyOffer } from './echoes.js';
import { endingCopy } from './ending-copy.js';
import { searchTracker } from './search-tracker.js';
import { esc, money } from './helpers.js';
import { statementPages } from './statement.js';
import { proofStrip,reportPanel } from './proof-copy.js';
import { spanText,impactLine } from './passage.js';
import { instruments, dossier, drawer, statName } from './dossier.js';
import { sideStoryNotes, sideStoryAfterword } from './side-stories.js';
import { transitionGallery } from './transitions.js';
import { unlockedPhones } from '../data/phone.js';
import { dateButton, notifications, feedTitle, phoneTour, phonePage } from './phone.js';
import { dealReceipt } from './defense-talk.js';
import { decisionReceipt } from './decision-reveal.js';
import { scratchStrip,openNow } from './scratch.js';
import { album, albumTitle, albumLabel, stampTarget } from './album.js';
import { shortcuts,toolTabs } from './daily.js';
import { appFan } from './app-fan.js';
import { shelfScreen,atlasScreen } from './app-shelf.js';
import { daybook,termButton,speedPicker } from './campus-time.js';
import { schoolName } from '../i18n/companies.js';
import { degreeLine,degreeSheet } from './degree-line.js';
import { movieStage,movieClip } from './campus-movie.js';
import { agenda, agendaSwitch, panelName, planSummary } from './agenda.js';
import { pocket } from './student-store.js';
import { noClock, oralInvite, oralMinutes, oralOpening } from './oral-view.js';
import { interviewEntry } from '../engine/interview-story.js';
import { interviewClock } from './interview-clock.js';

const glyph=path=>`<svg role="presentation" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const chevron=glyph('<path d="M9 5l7 7-7 7"/>');
const arrow=glyph('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const speed=glyph('<path d="M4 5l7 7-7 7M13 5l7 7-7 7"/>');
const history=glyph('<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2"/>');
const dots=glyph('<path d="M4 12h.2M12 12h.2M20 12h.2" stroke-width="4"/>');
const close=glyph('<path d="M5 5l14 14m0-14L5 19"/>');
const cap=`<svg class="j-cap" viewBox="0 0 40 24" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges">
  <path d="M1 7h5V5h5V3h5V1h8v2h5v2h5v2h5v2h-5v2h-5v2h-5v2h-8v-2h-5v-2H6V9H1zM8 13h3v2h5v2h8v-2h5v-2h3v6h-4v2h-5v2h-7v-2h-5v-2H8z"/>
  <path fill="#ff9562" d="M34 10h2v8h2v5h-6v-5h2zM18 7h5v2h-5z"/></svg>`;
const action=(a,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${a}" ${attrs}>${text}</button>`;
const control=(a,label,icon,attrs='')=>action(a,icon,'j-icon',`aria-label="${esc(label)}" title="${esc(label)}" ${attrs}`);
const language=()=>action('language',tr('中文','English'),'j-lang',`data-id="${tr('zh','en')}" lang="${tr('zh','en')}"`);
const fold=(title,html)=>`<details class="j-fold"><summary>${esc(title)}</summary>${html}</details>`;
const yearText=()=>tr('U.S. · Computer Science','美国高校 · 计算机系');
const warning=(ui,notices)=>[...new Set([ui.readerError,ui.saveError,...notices].filter(Boolean))]
  .map(text=>`<p role="alert" class="j-alert">${esc(t(text))}</p>`).join('');
const lines=body=>body.split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');

function cover(s,ui,notices,meta) {
  const reading=s && s.phase!=='ending';
  const line=reading?
    `<strong>${esc(s.player.name)}</strong><small class="j-terms">${esc(chapterDate(s))}</small>`:
    tr('Appending “Ph.D.” to your name in five years<sup>*</sup>.','预计五年<sup>*</sup>拿到博士学位。')+
    `<small class="j-terms">* ${tr('According to the brochure. Your advisor has suggested one small change.','导师把「预计」改成了「争取」。')}</small>`;
  const label=reading?tr('Continue my story','继续这段人生'):tr('Draw a life','抽一份人生');
  const play='<svg viewBox="0 0 11 13" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h2v1h2v1h2v2h2v1h2v1h1v1h-1v1H8v1H6v2H4v1H2v1H0z"/></svg>';
  const save='<svg viewBox="0 0 14 14" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path fill-rule="evenodd" d="M1 0h10v1h1v1h1v1h1v10h-1v1H1v-1H0V1h1zm2 1v4h7V1zm0 7v5h8V8zM7 2h2v2H7zm-2 8h4v1H5z"/></svg>';
  return `<article class="j-copy j-intro">
    <div class="j-kicker">${cap} ${yearText()} <b class="j-version" lang="en">V3</b></div>
    <h1 id="j-title" lang="${tr('en','zh')}">${tr('<em>PhD</em> Simulator','<em>博士</em>模拟器')}</h1>
    <div class="j-tagline">${line}</div>
    ${warning(ui,notices)}
    ${action('journey-start',play+label,'j-go','data-default="1"')}
    ${meta.paperStamps?.length || meta.lifeStamps?.length?action('journey-album','✦ '+esc(albumLabel(meta))+chevron,'j-cover-album','aria-haspopup="dialog"'):''}
    ${s?.phase==='ending'?action('journey-last',tr('Read my last ending','回看上个结局'),'j-link'):
      `<small class="j-byline">${save} ${tr('Fictional lives · Autosaved on this device','虚构人生 · 进度自动保存到本机')}</small>`}
  </article>`;
}

function extraDetails(s,scene) {
  if(scene.kind==='reuse') return fold(tr('Check my previous answers','回看我上次的回答'),
    scene.info.repeated.map(({question,answer})=>`<p>${esc(question.them)}</p><blockquote>${esc(answer.label)}</blockquote>`).join(''));
  if (scene.kind==='job') return fold(tr('Read the fine print','查看合同细则'),scene.options.filter(o=>o.detail).map(({detail})=>{
    const o=offerView(s,detail);
    return `<h3>${esc(o.name)}</h3><p>${esc(o.catch||o.where||o.hook)}</p>`;
  }).join(''));
  if(scene.kind==='offer'||scene.kind==='letters') {
    const read=s.applications.filter(a=>a.opened);
    if(!read.length) return '';
    return fold(tr('Letters I’ve opened','已拆的信'),read.map(a=>`<p>${esc(schools.find(x=>x.id===a.schoolId)?.name)} · ${esc(t(a.status))}</p>`).join(''));
  }
  if(['review','revise'].includes(scene.kind)) {
    const p=scene.info;
    return reportPanel(s,p,scene.kind==='review');
  }
  if (scene.kind!=='event') return '';
  const c=scene.info.choices;
  if (c.some(o=>o.relocate)) {
    const q=relocationQuote(s);
    if(q) return `<small class="j-note">${esc(schoolName(q.schoolName||schools.find(x=>x.id===q.schoolId)?.name))} · ${tr('Moving deposit ','搬家押金 ')}${money(q.cost)} · ${tr('Monthly stipend ','月补助 ')}${money(q.stipend)}</small>`;
  }
  if(c.some(o=>o.medicalRecovery)) {
    const q=medicalRecoveryQuote(s);
    return `<small class="j-note">${tr(`${q.weeks} weeks of medical leave · ${money(q.bill)} in care costs`,`病假 ${q.weeks} 周 · 账单 ${money(q.bill)}`)}</small>`;
  }
  return '';
}

export function needsSignature(scene,id) {
  return id==='master' || (['petition','prelimPrep'].includes(scene.kind) && id==='fail') ||
    (scene.kind==='hearing' && ['credit','job','fail'].includes(id));
}

function signExit(s,ui) {
  const scene=journeyMoment(s);
  const {id,turn}=ui.exitChoice||{};
  if(!id || turn!==scene.token || !needsSignature(scene,id)) return '';
  const label=chapterView(s,scene).labels[id];
  const title=Array.isArray(label)?label[0]:label;
  const degree=id==='master' || (scene.kind==='hearing' && scene.info.degree);
  const closed=scene.kind==='hearing' && !scene.info.canContinue;
  const question=degree?tr('Sign for the MS?','签字，领硕士学位？'):tr('Close the file?','签字离校？');
  const course=degree?tr('MS','硕士'):tr('No degree','无学位');
  const text=closed?tr('The department has closed the PhD file. You can still change what you take with you.',
    '学院已经终止了你的博士学籍。交表之前，还能回去重选最后要办的那件事。'):
    tr('Signing ends this PhD. If you put the pen down, you’ll come back to this same decision.',
      '签字后，这一局的博士生涯就结束了。现在还可以返回，换个选择。');
  const file=esc(s.player.name)+' · '+esc(chapterDate(s));
  return '<div class="i-file"><small>'+file+'</small><p>Ph.D. → <b>'+course+'</b></p><strong>'+esc(title)+'</strong></div>'+
    '<p>'+text+'</p><div class="j-choices">'+
    action('journey-close',tr('Put the pen down','先不签，回去重选'),'j-choice')+
    action('journey-sign',question,'j-go','data-turn="'+esc(turn)+'" data-id="'+esc(id)+'"')+'</div>';
}

function choices(s,scene,view) {
  if (!scene.options.length) return action('journey-classic',tr('Go to the desk','回到桌面')+arrow,'j-go');
  const badge=scene.kind==='trip' && scene.options.some(o=>o.id==='enter');
  const options=badge?[...scene.options].sort((a,b)=>Number(b.id==='enter')-Number(a.id==='enter')):scene.options;
  const cue=choiceCue(s,scene);
  const visible=scene.locked?[...scene.base,...(scene.bonus?[scene.bonus]:[])]:options;
  const list=visible.map(({id},i)=>{
    const a=scene.kind==='paper'?openNow(scene.info.length):view.labels[id];
    const [label,hint]=Array.isArray(a)?a:[a];
    if(id===scene.locked?.id) return lockButton(scene,label,statName);
    const special=id===scene.bonus?.id;
    const selected=s.journey.prior?s.journey.prior.choice===id:wasMyOffer(s,scene,id);
    const cls=(scene.options.length===1 || badge && id==='enter'?'j-go':'j-choice')+(needsSignature(scene,id)?' i-exit':'')+(special?' j-special':'');
    return action('journey-choose',`<span>${ink(label,s)}${specialLabel(scene,id,statName)}${cueLabel(cue,id)}${selected?' · '+tr('Last time','上一次'):''}${hint?`<small>${ink(hint,s)}</small>`:''}</span>`+
      (scene.options.length===1?arrow:chevron),cls,
      `data-id="${esc(id)}" data-turn="${esc(scene.token)}" data-hotkey="${i+1}"`+(scene.options.length===1?' data-default="1"':''));
  });
  if(scene.kind==='paper') return `<div class="j-choices">${scratchStrip(scene.info,list[0])}</div>`;
  const primary=list.length>3 && !scene.bonus && !['searchPlan','labList','companyList','companyCall','startDate','job','review','revise','submit','interval','hearing','mixer','audit','payday','temper','labLoop','holiday'].includes(scene.kind)?2:list.length;
  const more=list.length-primary;
  const show=tr(`${more} other options`,`另外 ${more} 个选择`);
  return `<div class="j-choices">${list.slice(0,primary).join('')}
    ${more?`<details class="j-more"><summary>${show}</summary><div class="j-choices">${list.slice(primary).join('')}</div></details>`:''}</div>`;
}

function changes(p) {
  if(!p?.accepted && !p?.rejected) return '';
  if(p.kind==='paper' && (p.accepted||0)+(p.rejected||0)===1) return '';
  const results=[];
  if(p.accepted) results.push(tr(p.accepted+' accepted',p.accepted+' 篇录用'));
  if(p.rejected) results.push(tr(p.rejected+' rejected',p.rejected+' 篇被拒'));
  return results.join(' · ');
}

// The desktop can advance the same history between reader pages. Phone
// actions also live in those gaps, but have their own journal entries.
function deskEntries(s,start,end=s.history.length) {
  if(start>=end) return [];
  const actions=[...(s.journey.phone?.actions||[]),...(s.journey.purchases||[]),...(s.journey.errands||[]),...(s.journey.boosts||[]),
    ...(s.journey.phone?.applications||[]),...(s.journey.phone?.followups||[]),
    ...(s.journey.agenda||[]).filter(a=>a.liveAt!=null)];
  return s.history.slice(start,end).filter((_,i)=>!actions.some(a=>a.note===start+i));
}

// Keep the previous outcome on screen until the player chooses again.
// A long passage stays available verbatim in the journal.
function receipt(s,withMail=false) {
  const page=lastSpan(s);
  if (!page || deskEntries(s,page.end).length) return '';
  let note=delegationReceipt(s) || (page.aside!=null?entryText(s,s.history[page.aside]):consequence(s,page));
  const max=tr(132,54);
  if (note.length>max) {
    const first=note.split(/(?<=[。！？])|(?<=[.!?])\s/)[0];
    note=first.length<=max?first:note.slice(0,max-1).trimEnd()+'…';
  }
  const results=withMail?'':changes(page);
  const report=[planSummary(s),results].filter(Boolean).join(' · ');
  const impact=sealedPaper(s)?'':impactLine(s,page);
  if(!note && !report && !impact) return '';
  return action('journey-journal',`${history}<span>${esc(note)}${report?`<strong>${report}</strong>`:''}${impact}</span>`,'j-receipt',
    `data-voice="${voice(page)}" title="${tr('Story so far','回顾故事')}"`);
}



function reading(s,ui,scene,view,meta) {
  const firstLetter=scene.kind==='paper' && (ui.pace||s.journey.pace)==='quick' && !s.journey.pages.some(p=>p.kind==='paper');
  const mail=decisionReceipt(s,ui.newStamps?.length,ui.newBest,meta.paperBests);
  const keepNote=lastDecision(s)?.kind!=='paper' || !!planSummary(s);
  const photo=scene.kind==='photoExit' && ui.oralMode?.turn===scene.token && ui.oralMode.arrived;
  if(photo) view={...view,
    title:tr('“Once more, please.”','“麻烦再来一次。”'),
    body:tr('“The handshake. I missed it.” You put your hand back where it was.\nSomebody says you’re free to go. You reach for the laptop. What’s next?',
      '“再握一次手，刚才没拍到。”\n拍完合影，你习惯性地打开电脑。等一下，明天不用交东西了？')};
  const echo=lastTime(s,scene);
  const pending=s.phase==='prep' && preparationSteps(s);
  const filing=pending && pending.length<=1 && scene.kind===(pending[0]?.kind || 'resume');
  const advance=filing?tr('We’ll send the applications · ','自动递交申请 · ')+filingFee(s):'';
  return `<article class="j-copy" data-scene="${scene.kind}" data-key="${esc(scene.key)}" data-voice="${voice(scene)}">
    ${warning(ui,[])}
    ${scene.kind==='cv' && lastPage(s)?.kind==='temper'?temperBadge(s):
      photo || scene.kind==='temper'?'':mail+(dealReceipt(s)||(!mail || keepNote?receipt(s,!!mail):''))}
    ${speaker(s,scene,view.kicker)}
    ${scene.kind==='motivation'?`<div class="id-title"><h1 id="j-title" tabindex="-1">${esc(view.title)}</h1>
      ${action('journey-bio',tr('My file ›','看档案 ›'),'id-stub','aria-haspopup="dialog"')}</div>`:
      `<h1 id="j-title" tabindex="-1">${esc(view.title)}</h1>`}
    ${scene.kind==='proof'?proofStrip(s,scene.info):''}
    <div class="j-prose">${scene.kind==='filing'?schoolPicker(s,scene):prose(scene.kind==='motivation' && view.dinner?view.dinner:view.body,s)}</div>
    ${registrarSlip(s,scene)}
    ${advance?`<small class="j-note">${advance}</small>`:''}
    ${echo?`<small class="j-note">${tr('Last time','上一次')} · ${esc(echo)}</small>`:''}
    ${view.letter?fold(tr('Read the forwarded email','展开转发的原邮件'),lines(view.letter)):''}
    ${scene.kind==='pdSign'?fold(tr('LockedIn · My PhD job search','LockedIn · 回看毕业时的求职记录'),
      '<div class="j-search-history">'+searchTracker(s,scene)+'</div>'):''}
    ${extraDetails(s,scene)}
    ${slideInvite(s,scene)}
    ${oralInvite(scene,ui.oralMode?.turn!==scene.token)}
    ${stampTarget(scene,meta,s)}
    ${interviewClock(scene,meta.settings)}
    ${pitchInvite(s,scene,meta.settings,(ui.pace||s.journey.pace)==='quick')}
    ${scene.kind==='motivation'?`<small class="j-dinner-note" role="note"><span aria-hidden="true">✦</span>${tr('Your answers can shape the story.','你怎么答，可能会改变后面的故事。')}</small>`:''}
    ${choices(s,scene,view)}
    ${firstLetter?`<label class="j-open-mail"><input type="checkbox" data-comfort="handMail" ${meta.settings.handMail?'checked':''}>${tr('Pause for every paper decision','每次出结果，都停下来让我刮')}</label>`:''}
    ${diveLink(s,scene)}
  </article>`;
}

function recentDays(s) {
  const hidden=sealedPaper(s);
  const recent=s.journey.pages.filter(p=>p.phase==='playing' && p.kind!=='campus').slice(-3).reverse();
  if(!recent.length) return `<p>${tr('Your first day. Even the inbox has room to grow.','入学第一天，连收件箱都还很空。')}</p>`;
  return recent.map((p,i)=>{
    const text=hidden && i===0?'':consequence(s,p);
    const when=chapterDate(s,p,true);
    return `<div class="v-past" data-voice="${voice(p)}"><time>${esc(when)}</time>
      <b>${esc(historyTitle(s,p))}</b>${text?`<p>${esc(text)}</p>`:''}</div>`;
  }).join('');
}

function journal(s,meta) {
  const end=s.phase==='ending';
  const gift=meta.nextNote?.from===s.player.name?meta.nextNote.id:-1;
  const pages=s.journey.pages;
  const {actions=[],followups=[],applications=[]}=s.journey.phone||{};
  const extras=[...actions,...followups,...applications,...(s.journey.purchases||[]),...(s.journey.errands||[]),...(s.journey.boosts||[])].sort((a,b)=>a.note-b.note);
  const during=(s.journey.agenda||[]).filter(a=>a.liveAt!=null);
  const phone=page=>[...extras.filter(a=>a.page===page),...during.filter(a=>a.liveAt===page)]
    .sort((a,b)=>a.note-b.note).map(a=>
      `<blockquote>${esc(entryText(s,s.history[a.note]))}</blockquote>`).join('');
  const desktop=(start,finish,title)=>{
    if(sealedPaper(s)) return '';
    const records=deskEntries(s,start,finish).filter(e=>!e.routine).reverse();
    return records.length?fold(title,records.map(e=>`<p>${esc(entryText(s,e))}</p>`).join('')):'';
  };
  const rows=pages.map((p,i)=>{
    const text=consequence(s,p);
    const call=interviewEntry(s,p);
    const transcript=call?fold(call.byline+' · '+tr('My answer','我的回答'),
      prose(call.them,s)+'<blockquote>'+ink(call.you,s)+'</blockquote>'):'';
    const mail=changes(p);
    const span=spanText(p,true,pages[i+1]?.month??s.month);
    const records=s.history.slice(p.start,sealedPaper(s)&&i===pages.length-1?p.direct:p.end)
      .filter(e=>!e.routine).map(e=>entryText(s,e)).filter(x=>x && x!==text);
    const note=p.kind==='friday' && s.chatMessages.find(m=>m.friday && m.month===p.month);
    const gap=desktop(p.end,pages[i+1]?.start,tr('From the desktop','完整桌面的记录'));
    return `${gap?`<li>${gap}</li>`:''}<li data-voice="${voice(p)}">${kicker(p,chapterDate(s,p))}<h3>${esc(historyTitle(s,p))}</h3>
      ${p.nerves?'<small class="j-nerves">'+tr('Alone with my PI · Stress +3','单独见导师 · 压力 +3')+'</small>':''}
      ${text?prose(text,s):''}${mail?`<p>${mail}</p>`:''}
      ${transcript}
      ${paperButtons(p,i)}
      ${oralMinutes(s,p,i)}
      ${impactLine(s,p,true)}
      ${span?`<small class="j-elapsed">${esc(span)}</small>`:''}
      ${note?`<blockquote>${esc(note.sender)} · ${esc(chatBody(s,note))}</blockquote>`:''}
      ${phone(i+1)}
      ${records.length?fold(tr('What happened in between','展开这段时间的记录'),records.map(e=>`<p>${esc(e)}</p>`).join('')):''}
    </li>`;
  }).reverse();
  const stats=s.player.stats;
  const status=sealedPaper(s)?'':`<p class="j-note">${t('Hope')} ${Math.round(stats.hope)} · ${t('Energy')} ${Math.round(stats.energy)} · ${t('Health')} ${Math.round(stats.health)} · ${money(stats.money)}</p>`;
  const final=end && endingCopy(s);
  const memories=end?`<section class="j-last"><h3>${esc(final.title)}</h3>${lines(final.text)}
    ${lines(endingEcho(s))}
    ${lines(sideStoryAfterword(s))}
    ${action('keep-postcard',tr('Save my postcard','保存人生明信片')+arrow,'j-go')}
    ${fold(tr('My statement of purpose','我的个人陈述'),statementPages(s).map(p=>`<p><b>${esc(p.label)}</b><br>${esc(p.body)}</p>`).join('')+
      action('keep-statement',tr('Download a copy','下载个人陈述'),'j-item'))}
    ${s.letters?.asked?.length?fold(fileTitle(),referenceReview(s)):''}
    ${fold(tr('Leave something for the next applicant','给下一位申请者留件东西'),deskNotes.map((n,i)=>
      action('leave-note',esc(tr(...n.label))+(gift===i?' ✓':''),'j-item',`data-id="${i}" aria-pressed="${gift===i}"`)).join(''))}
    ${gift>=0?`<p>${esc(tr(...deskNotes[gift].body))}</p>`:''}
    ${drawer(s)}${contactsBook(s)}${souvenirs(s)}
    ${distinctionShelf(s)}
    </section>`:'';
  const fromDesk=desktop(0,pages[0]?.start,tr('Earlier records','更早的记录'));
  return `<h2>${esc(s.player.name)}</h2>${status}${memories}${transitionGallery(s)}${sideStoryNotes(s)}<ol class="j-journal">${rows.join('')}</ol>${phone(0)}${fromDesk}`;
}

const item=(a,text,attrs='')=>action(a,`<span>${esc(text)}</span>${chevron}`,'j-item',attrs);
function menu(s,ui,meta) {
  const {settings}=meta;
  const game=ui.screen==='game';
  const option=(id,label,checked)=>`<label class="j-item"><span>${esc(label)}</span><input type="checkbox" data-comfort="${id}" ${checked?'checked':''}></label>`;
  const size=settings.textSize;
  const song=trackName(soundtrack(s,game?journeyMoment(s).kind:null,ui.screen));
  return `${ui.trialMenu||''}${game?item('journey-journal',tr('Story so far','回顾故事')):''}
    ${item('journey-album',albumLabel(meta))}
    ${game && unlockedPhones(s).length?item('journey-feed',feedTitle()):''}
    ${game?speedPicker(meta.settings):''}
    ${game && s?.program?item('journey-file',tr('My file & keepsakes','档案和纪念品')):''}
    ${option('paperWork',tr('Edit papers & answer reviews · key rounds in Quick','亲自改稿和回复评审 · 精简模式只问关键几次'),settings.paperWork!==false)}
    ${option('pitchPapers',...stopForTopics(s,settings))}
    ${option('handMail',tr('Open every paper decision in Quick mode','精简模式也亲手拆每封论文回信'),settings.handMail)}
    ${option('handsOn',tr('Full mode · Choose my monthly focus','切到细玩，每月自己选主任务'),settings.handsOn)}
    ${item('saves',tr('Saved runs & backups','存档与备份'))}
    ${game?item('journey-home',tr('Title screen','回到标题画面')):''}
    ${s?item('journey-new',tr('Draw a new life','重新抽取人生')):''}
    ${game && pendingTransition(s)?`<p class="j-note">${tr('Finish this part of your story to return to the full desktop.','这段故事结束后，就能切换到完整桌面。')}</p>`:
      item('journey-classic',tr('Full desktop · Advanced','完整桌面 · 进阶玩法'))}
    <details class="j-options" data-disclosure="journey-options"><summary>${tr('Reading & sound','阅读与声音')}</summary>
      <div class="j-item"><span>${t('Text size')}</span>
        ${action('text-size','A−','j-lang',`data-id="down" aria-label="${t('Smaller')}" ${size<=0?'disabled':''}`)}
        ${action('text-size','A+','j-lang',`data-id="up" aria-label="${t('Bigger')}" ${size>=4?'disabled':''}`)}
      </div>
      ${option('sound',t('Sound'),settings.sound)}
      ${option('music',tr('Background music','背景音乐')+(settings.sound && settings.music!==false?' · '+song:''),settings.sound && settings.music!==false)}
      ${option('effects',tr('Sound effects','音效'),settings.sound && settings.effects!==false)}
      ${option('quiet',t('Reduce visual effects'),settings.quiet)}
      ${option('oralUntimed',tr('Untimed interviews & oral exams','面试和口试不限时'),noClock(settings))}
      ${option('buddy',tr('On-device LabChat replies','在本机生成同学的私信'),settings.buddy!==false)}
    </details>
    <div class="j-bottom">${language()}<small>v${metadata.version} · <span data-connection>${ui.cached?t('Offline ready'):tr('On this device','本机存档')}</span></small></div>
    <p class="j-note">${esc(t(SHORT_DISCLAIMER))}</p>
    ${ui.saveError?item('reset',t('Reset save')):''}`;
}

function otherDate(s,selected) {
  const list=forks(s);
  if(list.length<2) return '';
  const last=lastDecision(s);
  const exit=['master','abd','fail'].includes(s.ending?.id);
  const related=exit?list.slice(1).reverse().filter(i=>{
    const p=s.journey.pages[i];
    return p.kind==='audit' && (!last?.key || p.key.startsWith(last.key+'@'));
  }):[];
  const year=exit && list.slice(1).find(i=>{
    const p=s.journey.pages[i];
    return p.kind==='term' && p.key===(last?.key==='defense'?'term4':'term2') && p.month<s.month-4;
  });
  const bookmarks=[list[0],related[0],year].filter(Boolean);
  const picks=bookmarks.length<2?'':'<div class="j-revisit">'+bookmarks.map(i=>
    action('journey-bookmark',i===list[0]?tr('The fork','关键一步'):i===year?tr('Year '+(Math.floor(s.journey.pages[i].month/12)+1)+' begins','博'+(s.journey.pages[i].month>=48?'五':'三')+'开学'):tr('First warning','第一次预警'),
      '', 'data-id="'+i+'" aria-pressed="'+(i===selected)+'"')).join('')+'</div>';
  const row=at=>{
    const p=s.journey.pages[at];
    const label=chapterDate(s,p,true)+' · '+historyTitle(s,p);
    return '<option value="'+at+'"'+(at===selected?' selected':'')+'>'+esc(label)+'</option>';
  };
  return picks+'<label class="p-invite j-time-machine"><span>'+tr('Change date','换一天')+'</span>'+
    '<select data-fork aria-label="'+tr('Choose a different memory','选择另一段回忆')+'">'+
    '<optgroup label="'+tr('Highlighted choice','年鉴里的那一次')+'">'+row(list[0])+'</optgroup>'+
    (related.length?'<optgroup label="'+tr('Earlier warnings','更早的预警')+'">'+related.map(row).join('')+'</optgroup>':'')+
    '<optgroup label="'+tr('Other decisions','其他决定')+'">'+list.slice(1).filter(i=>!related.includes(i)).map(row).join('')+'</optgroup></select></label>';
}

function margin(s) {
  const scene=journeyMoment(s);
  const view=chapterView(s,scene);
  const context=scene.kind==='proof'?proofStrip(s,scene.info):'';
  const hints=scene.options.map(({id})=>{
    const item=view.labels[id];
    const [label,hint]=Array.isArray(item)?item:[item];
    return `<p><b>${ink(label,s)}</b>${hint?'<br>'+ink(hint,s):''}</p>`;
  }).join('');
  return `<div class="pocket-original">${speaker(s,scene,view.kicker)}
    <h3>${esc(view.title)}</h3>${context}
    ${['review','revise'].includes(scene.kind)?reportPanel(s,scene.info,scene.kind==='review','detail-',false):''}
    <div class="j-prose">${prose(view.body,s)}</div>
    <div class="pocket-options">${hints}</div>
    ${receipt(s)}${item('journey-journal',tr('Story so far','回顾故事'))}
  </div>`;
}

function sheet(s,ui,meta) {
  const id=ui.readerPanel;
  if (!id || id==='pitch' || id==='research') return '';
  if(id==='fan') return appFan(s,ui,meta.settings);
  if(id==='extra') return shelfScreen(s,ui);
  if(id==='atlas') return atlasScreen(s);
  if(id==='phone') return phonePage(s,ui,meta.settings.buddy!==false,warning(ui,[]));
  const at=id==='rewind' && (ui.rewindTo??forkIndex(s));
  const review=id==='journal',replay=id==='replay',fork=id==='rewind' && s.journey.pages[at];
  const tool=id==='agenda' || id==='wallet';
  const hub=(tool || id==='feed') && s?.phase==='playing' && s.program && !s.milestones.graduated && !onSite(s);
  const title=id==='timeline'?tr('My PhD timeline','读博时间轴'):id==='margin'?tr('Scene & choices','原文和选项说明'):id==='album'?albumTitle(ui.stampGroup):id==='custom'?tr('Customize applicant','自定义申请人'):id==='exit'?tr('Change of degree','学籍变更单'):tool?panelName(id):id==='letters'?fileTitle():id==='feed'?feedTitle():id==='file'?tr('My file & keepsakes','档案和纪念品'):review?tr('Story so far','回顾故事'):id==='menu'?tr('Menu','菜单'):
    fork?tr('Make that choice again?','从这一步重新选？'):replay?tr('Reopen the same file?','用同一个人从申请季重来？'):tr('Start a new life?','换个人重新开始？');
  const body=id==='timeline'?degreeSheet(s):id==='margin'?margin(s):id==='album'?album(s,meta,ui.newStamps,ui.stamp,ui.stampGroup,ui.newLife):id==='custom'?customForm(s,journeyMoment(s)):id==='exit'?signExit(s,ui):tool?warning(ui,[])+(id==='agenda'?agenda(s,ui,meta.settings):pocket(s)):
    id==='feed'?warning(ui,[])+notifications(s,meta.settings.buddy!==false,ui)+item('journey-journal',tr('Story so far','回顾故事')):
    id==='letters'?referenceReview(s):id==='file'?item('journey-album',albumLabel(meta))+dossier(s):review?journal(s,meta):id==='menu'?menu(s,ui,meta):
    `${fork?`${otherDate(s,at)||'<h3>'+esc(historyTitle(s,fork))+'</h3>'}<blockquote class="j-recall">${esc(consequence(s,fork)||historyTitle(s,fork))}</blockquote><p>${tr('Everything up to this moment stays the same.','这一步之前的进度都会保留。')}</p>
      <p class="j-replay-count">${tr('Last time, '+(s.journey.pages.length-at)+' pages remained.','上一次，从这里到结局还有 '+(s.journey.pages.length-at)+' 页。')}</p>`:''}
      <p>${replay?tr('Same applicant. You’ll see what you chose last time. ','用同一个人重来。碰上相同的事，会标出你上次的选择。'):''}
      ${tr('This replaces your autosave. Save this run in a slot to keep it.','这会覆盖自动存档。想留住这一局，可以先另存到存档位。')}</p>
      ${item('saves',t('Saved runs'))}
      ${action('journey-confirm',(fork?tr('Go back','回到这一天，重新选'):tr('Start again','确认重开'))+arrow,'j-go')}`;
  return `<div class="modal j-overlay${id==='feed'?' j-shade':tool?' j-organize':''}"><section class="j-sheet" role="dialog" aria-modal="true" aria-labelledby="j-panel-${id}">
    <header${hub?' class="v-tool-head"':''}><h2 id="j-panel-${id}">${title}</h2>${hub?toolTabs(s,id):''}${id==='agenda'?agendaSwitch(s,ui):''}${control('journey-close',t('Close'),close)}</header>
    <div class="j-sheet-body">${body}</div>
    ${id==='feed'?action('journey-fold','','j-grip',`aria-label="${tr('Dismiss notifications','收起通知')}"`):''}
  </section></div>`;
}

export function journeyScreen(s,ui,meta,notices) {
  const home=ui.screen==='home';
  const scene=home?null:stateScene(s,journeyMoment(s));
  if(scene?.kind==='end') return yearbook(s,ui,meta,warning(ui,notices),sheet(s,ui,meta));
  if(scene?.kind==='campus') {
    const {shot}=movieClip(s,ui);
    if(scene.body && shot?.id==='advisor' && scene.body.stats.advisor<thresholds.advisor) scene.body.tense=true;
    const last=lastSpan(s);
    const previous=last?.aside!=null?entryText(s,s.history[last.aside]):last?consequence(s,last):'';
    const data={icons:soundButton(meta.settings.sound)+control('journey-menu',tr('Menu','菜单'),dots),
      shot,signal:stateButton(s,scene,statName),alert:warning(ui,notices),hud:instruments(s,scene),dock:shortcuts(s,scene,ui,meta.settings),lastChoice:previous};
    return `<main class="reader j-life v-campus v-show${meta.settings.quiet?' j-still':''}"${conditionClass(scene)} aria-labelledby="j-title">
      ${movieStage(s,scene,ui,meta.settings,data)}${sheet(s,ui,meta)}
    </main>`;
  }
  const view=scene?chapterView(s,scene):null;
  const stage=scene?.kind;
  const art=stage==='event' && !['office','lunch','travel'].includes(view.art)?'lab':view?.art||'home';
  const pace=ui.pace || s?.journey?.pace;
  const quick=pace==='quick';
  const label=tr('Menu','菜单');
  const current=stage==='photoExit'?{phase:'playing',month:scene.info.month,again:!!s.flags.secondCycle}:
    s?.phase==='epilogue'?{phase:'epilogue',value:scene?.info?.when}:null;
  if((stage==='exam' || stage==='photoExit') && !ui.readerPanel && !ui.saves && !ui.confirm && !ui.readerError &&
    (ui.oralMode?.turn===scene.token?ui.oralMode.full:!quick))
    return oralOpening(s,scene,view,meta.settings,chapterDate(s,current,true),warning(ui,notices));
  const card=scene && paperBeat(s,scene,view);
  const light=card!==view;
  const campus=!home && s.phase==='playing' && !!s.program && !s.milestones.graduated && !onSite(s);
  const folded=campus && ui.campusTurn===scene.token;
  const head=home?language():(campus?termButton(s,folded)+degreeLine(s):dateButton(s,scene,ui,chapterDate(s,current,true),history))+
    (s.phase==='ending'?'':action('journey-pace',speed+tr(quick?'Quick':'Full',quick?'精简':'细玩'),'j-speed',
      `aria-label="${quick?tr('Quick mode · switch to Full','当前精简模式，切到细玩'):tr('Full mode · switch to Quick','当前细玩模式，切到精简')}" aria-pressed="${quick}" title="${quick?tr('Quick · Tap for every scene','精简模式 · 点此细玩日常'):tr('Full · Tap to skip routine work','细玩模式 · 点此略过重复日常')}"`));
  return `<main class="reader ${home?'j-home':'j-life'} ${meta.settings.quiet?'j-still':''}${campus?' v-campus':''}${folded?' v-folded':''}"${light && !folded?' data-light="paper"':''}${conditionClass(scene)} aria-labelledby="${folded?'v-day':'j-title'}">
    <div class="j-stage">
    ${campus?'<div class="v-scroll">':''}
    <header class="j-bar">${head}${soundButton(meta.settings.sound)}${control('journey-menu',label,dots)}</header>
    ${home?'':phoneTour(s,scene,ui,meta.settings.buddy!==false)}
    ${stage==='filing'?schoolMapButton(s):`<div class="j-picture" data-paint="${art}" data-subject="${stage||'home'}" data-person="${esc(scene?.info?.who?.name||scene?.info?.name||'')}" tabindex="0" role="button"
      aria-label="${art==='interviewDesk'?tr('Inspect the backup slide','检查备用幻灯片'):art==='interviewLive'?tr('Try the mute button in the illustration','试试插画里的静音键'):art==='secondLink'?tr('Test the microphone in the illustration','试试插画里的麦克风'):art==='courseDesk'?tr('Make a mark on the practice sheet','在样卷上做个记号'):art==='labSlide'?tr('Inspect the outlier','放大那个点'):['lastBus','transferBus','market'].includes(art)?tr('Ring the bus bell','按一下下车铃'):['lab','home','chat'].includes(art)?
        !home && s?.flags.dog?tr('Play with the dog or the desk','摸摸小狗，碰一碰书桌上的东西'):
        tr('Play with the cat or the desk','摸摸猫，碰一碰书桌上的东西'):tr('Play with the picture','戳一戳插画')}">
      <canvas width="360" height="240" aria-hidden="true"></canvas><canvas width="360" height="240" aria-hidden="true"></canvas>
    </div>`}
    ${home || ['interview','interviewPrep','filing','temper','motivation','cv'].includes(stage)?'':
      `<div class="pocket-slot">${action('journey-margin','<span>'+tr('Details','细看')+'</span>','pocket-details','aria-haspopup="dialog"')}</div>`}
    ${home?'':onSite(s)?conferenceBadge(s):instruments(s,scene)}
    <div class="j-content" aria-live="polite" aria-atomic="true">
      ${folded?daybook(s,scene,card,meta.settings,recentDays(s)):''}
      ${home?cover(s,ui,notices,meta):reading(s,ui,scene,card,meta)}
    </div>
    ${campus?'</div>'+shortcuts(s,scene,ui,meta.settings):''}
    </div>
    ${sheet(s,ui,meta)}
  </main>`;
}
