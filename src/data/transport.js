// Fictional marginal costs. The ordinary student transit pass is already in
// the base budget. A shared rental lasts four months including its first bill.
export const carPrice=1400;
export const carMonthly=165;
export const rentalMonthly=295;
export const rentalMonths=4;

const rail=new Set(['columbiad','nyuniverse','newyikes','mitt','harvarsity','brrkeley','udub']);
const spread=new Set(['uclost','ucsandiego','uscry','solarstate','ricearoni','utawesome','twerk',
  'state','cornbelt','notreshame','purdont','buffalonely','losalamosly','umassive','uiucorn']);
export const busLoad=id=>rail.has(id)?0:spread.has(id)?2:1;

// Keep a commitment across mode changes. Older saves and the original
// one-off bus event never agreed to a recurring payment. A move leaves
// the campus rental scheme and the old bus route behind.
export function blockBudget(s) {
  const normal={mode:null,monthly:0,commute:0};
  const ride=s.journey?.pages?.findLast(p=>p.kind==='ride');
  if(!ride || ride.month>s.month) return normal;
  if(ride.choice==='buy') return {mode:'buy',monthly:carMonthly,commute:0};
  if(ride.ref!==s.program?.id || s.relocationHistory?.some(r=>r.status==='completed' && r.resolvedMonth>ride.month)) return normal;
  if(ride.choice==='rent' && s.month-ride.month<rentalMonths)
    return {mode:'rent',monthly:rentalMonthly,commute:0};
  if(ride.choice==='bus' || ride.choice==='rent')
    return {mode:'bus',monthly:0,commute:busLoad(ride.ref)};
  return normal;
}
