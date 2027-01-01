import { tr } from './reader-text.js';

// Keep the picture and the last reply in frame. A small screen can scroll
// directly to the decisions without committing to one or changing the save.
let observer;
export function syncChoiceJump(root,enabled) {
  observer?.disconnect();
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
  observer=new IntersectionObserver(([entry])=>{
    jump.hidden=entry.intersectionRatio>=.99;
  },{root:reader,threshold:.99});
  observer.observe(choices);
  jump.addEventListener('click',()=>{
    if(!choices.isConnected || reader.querySelector('[aria-busy=true]')) return;
    const more=choices.querySelector('details.j-more');
    if(more) more.open=true;
    const pitch=reader.querySelector('.pitch-invite');
    const first=pitch||choices;
    const fits=choices.getBoundingClientRect().bottom-first.getBoundingClientRect().top+24<=reader.clientHeight;
    (fits?choices:first).scrollIntoView({block:fits?'end':'start'});
    first.querySelector('button')?.focus({preventScroll:true});
  });
}
