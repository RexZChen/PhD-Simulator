import { ticket } from './tickets.js';
import { avatar } from '../ui/avatars.js';
import { loadTrial,stops,trialStorage } from './chapters.js';
import './preview.css';

export function preview(params) {
  const language=params.get('lang')==='en'?'en':'zh';
  const zh=language==='zh',t=(en,cn)=>zh?cn:en;
  const url=code=>'?demo='+code+(zh?'':'&lang=en');
  const storage=trialStorage();
  const id=params.get('demo');
  let active=false,broken=false;
  try {active=loadTrial(id,storage,language);} catch(error) {
    console.error(error);
    broken=true;
  }
  const menu=`<aside class="sample-menu"><b>${t('Trying a scene · temporary save','片段试玩 · 临时存档')}</b>
    <a class="j-item" href="${url(1)}">${t('Try a different scene','换个片段试玩')} →</a>
    <a class="j-item" href="./">${t('Back to my saved game','回到正常游戏和存档')} →</a></aside>`;
  function gallery(root) {
    const people=['student-5','tenured-3','student-8','tenured-1','student-17'];
    const groups=[t('All','全部'),t('Apply','申请季'),t('Campus','在校生活'),t('Papers & exams','论文与考试')];
    const tiles=stops.map(([code,,,type,en,cn,detail,desc],i)=>`
      <a class="sample-${type}" data-group="${i<5?1:i<11?2:3}" href="${url(code)}">
        <b>${ticket(code)}</b>
        <span><strong>${t(en,cn)}</strong><small>${t(detail,desc)}</small></span>
        <i aria-hidden="true">›</i>
      </a>`).join('');
    root.innerHTML=`<main class="reader sample-index" lang="${language}">
      <div>
        <header><span>${t('PhD Simulator · Playtest','博士模拟器 · 开发试玩')}</span>
          <a href="?demo=1&lang=${zh?'en':'zh'}">${t('中文','English')}</a></header>
        <h1>${t('Where do we start?','想从哪儿开始？')}</h1>
        <section aria-hidden="true">${people.map((name,i)=>avatar(name,42,{bg:['#68566d','#40616b','#53577d','#754950','#22625b'][i]})).join('')}</section>
        <p>${t('Refresh to retry. Use … to switch scenes. Your regular save stays untouched.',
          '刷新重试，点右上角「…」换片段。可以一直玩到结局，不会覆盖正常存档。')}</p>
        <a class="sample-full" href="./">${t('Play the full game','正常开局或继续存档')} →</a>
        ${broken?'<p>'+t('This scene has changed. Please try another.','这段剧情有变动，先试试别的片段。')+'</p>':''}
        <div class="sample-filter" role="group" aria-label="${t('Choose a chapter','选择章节')}">
          ${groups.map((label,i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join('')}
        </div>
        <nav>${tiles}</nav>
      </div>
    </main>`;
    const filters=root.querySelectorAll('.sample-filter button');
    filters.forEach((button,index)=>button.addEventListener('click',()=>{
      for(const b of filters) b.setAttribute('aria-pressed',String(b===button));
      for(const a of root.querySelectorAll('.sample-index nav a')) a.hidden=!!index && Number(a.dataset.group)!==index;
    }));
  }
  return {storage,active,menu,gallery,language};
}
