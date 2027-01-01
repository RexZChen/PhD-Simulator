// Fit each actual translation to the space left by the browser chrome.
// Never scale the document, lock scrolling or clip the answer list. Older
// phones and large-text users can still reach every control at full size.
const phone='(max-width:820px) and (orientation:portrait)';
// On wider screens the same wrapper uses display:contents for the desktop grid.
export function readingSurface(page) {
  return (matchMedia(phone).matches && page?.querySelector('.v-scroll')) || page;
}

export function fitReader(root) {
  const page=root.querySelector('.reader.j-life');
  if(!page) return;
  const copy=page.querySelector('.j-copy');
  const slot=page.querySelector('.pocket-slot');
  const note=slot?.querySelector('.j-receipt');
  if(note && copy) (copy.querySelector('.j-kicker') || copy.querySelector('h1')).before(note);
  if(slot?.classList.contains('in-copy')) {
    slot.classList.remove('in-copy');
    page.querySelector('.j-picture').after(slot);
  }
  delete page.dataset.fit;
  if(!matchMedia(phone).matches || !page.querySelector('.j-copy')) return;
  if(slot && page.querySelector('.j-phone-tour,.j-stat-guide')) {
    slot.classList.add('in-copy');
    copy.querySelector('h1').before(slot);
  }
  const surface=readingSurface(page);
  const levels=['trim','short','one','tiny','compact'];
  for(const level of levels) {
    if(surface.scrollHeight<=surface.clientHeight) break;
    page.dataset.fit=level;
  }
  const receipt=copy.querySelector('.j-receipt');
  if(slot && receipt && !receipt.offsetHeight && !page.querySelector('.j-pulse')) slot.append(receipt);
}

let watcher,fitFrame;
export function watchReader(root) {
  watcher?.disconnect();
  cancelAnimationFrame(fitFrame);
  const page=root.querySelector('.reader.j-life');
  if(!page) return;
  fitReader(root);
  // Watch available space, not the contents of a newly expanded disclosure.
  let {clientWidth:w,clientHeight:h}=readingSurface(page);
  watcher=new ResizeObserver(()=>{
    const surface=readingSurface(page);
    if(w===surface.clientWidth && h===surface.clientHeight) return;
    w=surface.clientWidth;
    h=surface.clientHeight;
    // Fitting can resize the observed artwork. Coalesce toolbar changes
    // outside WebKit's current ResizeObserver delivery.
    cancelAnimationFrame(fitFrame);
    fitFrame=requestAnimationFrame(()=>fitReader(root));
  });
  watcher.observe(page);
  const pane=page.querySelector('.v-scroll');
  if(pane) watcher.observe(pane);
}
