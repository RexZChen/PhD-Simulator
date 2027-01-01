// Daily repeats can add 4,000 receipts to a single run. Keep one copy of
// each repeated JSON fragment across the live run and the three save slots.
// The portable file stays under 5 MiB. Check the expanded length BEFORE
// joining, and only expand once. A reference never points at another table.
export const SAVE_MAX_BYTES=5*1024*1024;
const expandedLimit=4*SAVE_MAX_BYTES;
const separator=',"';
const legacy='phdsim.fields.1';
export const packedVersion='phdsim.fields.2';
export const packed=data=>data?.version===legacy || data?.version===packedVersion;
const invalid=()=>{throw new Error('Invalid save field table');};

export function packFields(raw) {
  if(raw.length>expandedLimit) return;
  const fields=new Map(),parts=[];
  let chunk='',start=0,steps=0;
  // A pair of bytes per field is cheaper than an array of decimal indices.
  // Limit both the number of fields and the cost of processing a bad file.
  while(true) {
    const end=raw.indexOf(separator,start);
    const key=end<0?raw.slice(start):raw.slice(start,end);
    let id=fields.get(key);
    if(id===undefined) {
      id=fields.size;
      if(id>=65536) return;
      fields.set(key,id);
    }
    if(++steps>1000000) return;
    chunk+=String.fromCharCode(id>>>8,id&255);
    if(chunk.length===16384) {parts.push(chunk);chunk='';}
    if(end<0) break;
    start=end+separator.length;
  }
  parts.push(chunk);
  return {version:packedVersion,length:raw.length,fields:[...fields.keys()],order:btoa(parts.join(''))};
}

export function unpackFields(data) {
  if(!packed(data)) return invalid();
  const {fields,order,length}=data;
  const old=data.version===legacy;
  if(!Array.isArray(fields) || !Number.isInteger(length) || length<1 ||
      length>(old?SAVE_MAX_BYTES:expandedLimit)) return invalid();
  if(old?!Array.isArray(order):typeof order!=='string' || fields.length>65536 ||
     order.length>2666668 || order.length%4) return invalid();
  const bytes=old?null:atob(order);
  const n=old?order.length:bytes.length/2;
  if(!Number.isInteger(n) || !n || !old && n>1000000 || n>length/2+1) return invalid();
  let size=(n-1)*separator.length;
  const parts=[];
  for(let i=0;i<n;i++) {
    const id=old?order[i]:bytes.charCodeAt(2*i)*256+bytes.charCodeAt(2*i+1);
    if(!Number.isInteger(id) || id<0 || id>=fields.length ||
       typeof fields[id]!=='string' || (size+=fields[id].length)>length) return invalid();
    parts.push(fields[id]);
  }
  if(size!==length) return invalid();
  const out=JSON.parse(parts.join(separator));
  if(packed(out)) return invalid();
  return out;
}
