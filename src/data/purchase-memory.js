import { friendPage } from './household.js';

// One spread. Keep the big family purchase even if dinner was more recent.
export function purchaseMemory(s) {
  const orders=s.journey?.purchases;
  if(!orders?.length) return;
  const gift=orders.findLast(o=>o.id==='sofa'||o.id==='till');
  if(gift) return {id:gift.id};
  for(let i=orders.length-1;i>=0;i--) {
    const {id}=orders[i];
    if(id==='parcel') return {id};
    if(id==='dinner') {
      // The guest may have left campus by the time the book is printed.
      const soup=friendPage(s,'soup');
      const name=soup?.choice==='invite' && s.peers?.find(w=>w.id===soup.ref)?.name;
      if(name) return {id,name};
    }
  }
}
