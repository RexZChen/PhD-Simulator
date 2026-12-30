// The first page fixes the cast and the length. Changing pace, language or
// schools halfway through a story can't replace the people in its ending.
export const sideHistory=s=>s.journey?.pages?.filter(p=>p?.kind==='sideStory')||[];
export const chapters={
  bot:['botFold','botCredit','botMove','botShow'],
  tape:['tapeStop','tapeCut','tapeVote','tapeLast'],
};
export const thread=first=>first?.key==='botFold'?'bot':'tape';
export const sequence=(arc,length)=>chapters[arc].filter((_,i)=>i!==1 || length===4);
const options={
  botFold:['boots','nod','pass'], botCredit:['name','film','pull'], botMove:['mail','teach','keep'],
  tapeStop:['late','bell','pass'], tapeCut:['driver','dawn','stops'], tapeVote:['count','voices','taxi'],
};
const payoff={mail:'march',teach:'parade',keep:'loan',count:'announce',voices:'booth',taxi:'dispatch'};
export function sideChoices(key,prior) {
  if(key==='botShow' || key==='tapeLast') {
    const ending=payoff[prior.at(-1)?.choice];
    if(!ending) return [];
    return key==='botShow'?[ending,'fold']:[ending,'wait'];
  }
  return options[key]||[];
}

export function validSideStories(s) {
  const history=sideHistory(s);
  if(!history.length) return true;
  const first=history[0];
  if(!s.journey.objectives || ![3,4].includes(first.value) || history.length>first.value || !first.ref) return false;
  const plan=sequence(thread(first),first.value);
  return history.every((p,i)=>{
    const prior=history.slice(0,i);
    return p.key===plan[i] && p.value===first.value && p.ref===first.ref &&
      p.phase==='playing' && Number.isInteger(p.note) && p.note>=p.start && p.note<p.direct &&
      (!i || prior.at(-1).month<p.month && prior.at(-1).choice!=='pass') &&
      sideChoices(p.key,prior).includes(p.choice);
  });
}
