// The last exchange about a favor matters more than the original errand.
// Only the page is shared by the illustration, the printed card and the copy.
export function kitchenMemory(s) {
  if(s.flags?.dog || s.flags?.cat) return;
  const pages=s.journey?.pages;
  if(!pages) return;
  const food=pages.findLast(p=>p.kind==='groceries');
  const flat=pages.findLast(p=>p.kind==='flatmate');
  if(flat?.key==='favor') return flat;
  if(food?.key==='return') return food;
  if(flat) return flat;
  if(food) return food;
  // Do not turn a threat or someone's call for help into a joke about bass.
  return pages.findLast(p=>p.kind==='neighbor' && p.key==='noise' && ['awake','quiet'].includes(p.result));
}
