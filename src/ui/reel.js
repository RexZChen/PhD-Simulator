// A small presentation clock shared by the ID printer and boarding
// passes. It neither owns an engine turn nor writes a bookmark. All input
// stays in the native dialog until it is dismissed.
export const stillMode=settings=>!!settings.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function openReel(root,{kind,title,body,source,done,settings,frame,key,controls}) {
  const parent=source?.closest('[role=dialog]') || root.querySelector('.reader') || root;
  if(!parent?.isConnected || parent.querySelector('dialog.reel[open]')) return false;
  const dialog=document.createElement('dialog');
  dialog.className='reel reel-'+kind;
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=body;
  parent.append(dialog);
  // A native dialog makes everything behind it inert. Lend it the actual
  // speaker, keeping its current state, keyboard behavior and event handler.
  const speaker=root.querySelector('.reader .j-speaker');
  const spacer=document.createElement('span');
  if(speaker) {
    spacer.setAttribute('aria-hidden','true');
    spacer.style.width='44px';
    speaker.replaceWith(spacer);
    dialog.querySelector('.reel-close').before(speaker);
  }
  const still=stillMode(settings);
  dialog.classList.toggle('reel-still',still);
  let live=false,elapsed=0,last,raf;
  const paint=()=>frame(dialog,elapsed,api);
  const schedule=()=>{
    cancelAnimationFrame(raf);
    if(live && dialog.isConnected) raf=requestAnimationFrame(tick);
  };
  function tick(now) {
    if(!live || !dialog.isConnected) return;
    if(document.hidden) last=undefined;
    else if(last==null || now-last>=1000/30-1) {
      elapsed+=last==null?0:Math.min(110,now-last);
      last=now;
      paint();
    }
    schedule();
  }
  function close() {
    live=false;
    cancelAnimationFrame(raf);
    if(!dialog.isConnected) return;
    if(speaker && spacer.isConnected) spacer.replaceWith(speaker);
    dialog.close();
    dialog.remove();
    const back=source?.isConnected?source:root.querySelector('#j-title');
    back?.focus({preventScroll:true});
    done?.();
  }
  const api={
    still,close,
    get elapsed(){return elapsed;},
    get running(){return live;},
    seek(ms,run=live) {
      if(!dialog.isConnected) return;
      last=undefined;
      elapsed=ms;
      live=run && !still;
      paint();
      schedule();
    },
  };
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.repeat && ['Enter',' ','Escape'].includes(e.key)) { e.preventDefault();return; }
    if(e.key==='Escape') { e.preventDefault();close(); }
    else if(!e.altKey && !e.metaKey && !e.ctrlKey && key?.(e.key,api)) e.preventDefault();
  });
  dialog.addEventListener('cancel',e=>{ e.preventDefault();close(); });
  dialog.addEventListener('click',e=>{
    if(speaker?.contains(e.target)) return;
    e.stopPropagation();
    const button=e.target.closest('[data-reel]');
    if(!button || !dialog.isConnected) return;
    if(button.dataset.reel==='close') close();
    else controls(button.dataset.reel,api);
  });
  dialog.showModal();
  api.seek(0,true);
  return true;
}
