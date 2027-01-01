import { tr } from './reader-text.js';

// Keep the picture and the last reply in frame. A small screen can scroll
// directly to the decisions without committing to one or changing the save.
let observer,resize;
export function syncChoiceJump(root,enabled) {
  observer?.disconnect();
  resize?.disconnect();
  observer=null;
  if(!enabled || !window.IntersectionObserver) return;
  const reader=root.querySelector('.reader.j-life');
  const picture=reader?.querySelector('.j-picture');
  const choices=reader?.querySelector('.j-copy > .j-choices');
  if(!picture || !choices || reader.querySelector('[data-interview-clock="ask"],.conf-pass')) return;
  const count=choices.querySelectorAll('[data-action="journey-choose"]').length;
  if(count<2) return;

  const slot=document.createElement('div');
  slot.className='j-jump-slot';
  const jump=document.createElement('button');
  jump.type='button';
  jump.hidden=true;
  jump.setAttribute('aria-label',tr('Show all '+count+' choices','查看全部 '+count+' 个选项'));
  const text=document.createElement('span');
  text.textContent=tr(count+' choices ↓',count+' 个选项 ↓');
  jump.append(text);
  slot.append(jump);
  picture.after(slot);
  let full=false;
  const update=()=>{
    // On the smallest screens this also reveals the full choice hints.
    const short=(reader.dataset.fit || reader.classList.contains('v-campus')) && matchMedia('(max-height:620px) and (orientation:portrait)').matches;
    jump.hidden=full && !short;
  };
  resize=new ResizeObserver(()=>{ reader.classList.remove('j-inspect'); update(); });
  resize.observe(reader);
  observer=new IntersectionObserver(([entry])=>{
    full=entry.intersectionRatio>=.99;
    update();
  },{root:reader,threshold:.99});
  observer.observe(choices);
  jump.addEventListener('click',()=>{
    if(!choices.isConnected || reader.querySelector('[aria-busy=true]')) return;
    const more=choices.querySelector('details.j-more');
    if(more) more.open=true;
    if(['tiny','compact'].includes(reader.dataset.fit)) reader.classList.add('j-inspect');
    const first=reader.querySelector('.pitch-invite,.slide-invite')||choices;
    const available=reader.querySelector('.j-tools')?.getBoundingClientRect().top??reader.clientHeight;
    const fits=choices.getBoundingClientRect().bottom-first.getBoundingClientRect().top+24<=available;
    (fits?choices:first).scrollIntoView({block:fits?'end':'start'});
    first.querySelector('button')?.focus({preventScroll:true});
  });
}
