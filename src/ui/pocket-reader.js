// Fit each actual translation to the space left by the browser chrome.
// Never scale the document, lock scrolling or clip the answer list. Older
// phones and large-text users can still reach every control at full size.
const phone='(max-width:820px) and (orientation:portrait)';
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
  const levels=['trim','short','one','tiny','compact'];
  for(const level of levels) {
    if(page.scrollHeight<=page.clientHeight) break;
    page.dataset.fit=level;
  }
  const receipt=copy.querySelector('.j-receipt');
  if(slot && receipt && !receipt.offsetHeight && !page.querySelector('.j-pulse')) slot.append(receipt);
}

let watcher;
export function watchReader(root) {
  watcher?.disconnect();
  const page=root.querySelector('.reader.j-life');
  if(!page) return;
  fitReader(root);
  // Only watch the outer viewport. Expanding a disclosure should leave the
  // text and hit targets where the player just put them.
  let {clientWidth:w,clientHeight:h}=page;
  watcher=new ResizeObserver(()=>{
    if(w===page.clientWidth && h===page.clientHeight) return;
    w=page.clientWidth;
    h=page.clientHeight;
    fitReader(root);
  });
  watcher.observe(page);
}
