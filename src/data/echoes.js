// The last run leaves a few checkmarks in the folder. No game state, private
// messages, player-entered names or previous echoes are carried forward.
import { semesters, weekends } from './degree.js';
import { firstNames, surnames, castSurnames } from './names.js';

const advisorChoices={
  fund:['apply','help','paper'],internSearch:['tell','private','pass'],
  rupture:['repair','file'],referral:['call','own'],
};
const choices={
  first:['topic','rent'],direction:['academic','industry','open'],
  photo:['eat','rest','list'],sunday:['walk','send','later'],
  degree:['phd','ms','exit','applicant'],
};
const code=x=>typeof x==='string' && /^[a-z0-9_-]{1,60}$/i.test(x);
const person=name=>{
  const [first,last,...extra]=typeof name==='string'?name.split(' '):[];
  return !extra.length && firstNames.includes(first) && (surnames.includes(last) || castSurnames.includes(last));
};
const allowed=(key,id)=>choices[key].includes(id)?id:null;
const keys=['again','april','advisor','school','changed','ending','region','peer','terms','meetings',...Object.keys(choices)];

export function validEchoFacts(f) {
  if(f===undefined) return true; // A v1 save has just the table and application choices.
  if(!f || typeof f!=='object' || Object.keys(f).some(k=>!keys.includes(k))) return false;
  return [f.again,f.april,f.changed].every(x=>typeof x==='boolean') &&
    [f.advisor,f.school,f.ending,f.region].every(x=>x===null || code(x)) &&
    (f.peer===null || person(f.peer)) &&
    Object.keys(choices).every(k=>f[k]===null || choices[k].includes(f[k])) &&
    Array.isArray(f.terms) && f.terms.length===semesters.length &&
    f.terms.every(x=>[null,'sprint','kept','lost','study'].includes(x)) &&
    !!f.meetings && typeof f.meetings==='object' && !Array.isArray(f.meetings) &&
    Object.entries(f.meetings).every(([kind,pair])=>Object.hasOwn(advisorChoices,kind) &&
      Array.isArray(pair) && pair.length===2 && code(pair[0]) && advisorChoices[kind].includes(pair[1]));
}

// A canceled outing isn't a day off. Use the same result as the desk ticket,
// including plans rescued a week later. Missing terms are never counted.
function weekend(pages,i) {
  const p=pages.find(p=>p.kind==='term' && p.key==='term'+i);
  if(!p) return null;
  if(p.choice==='sprint') return 'sprint';
  if(p.choice!==weekends[i]) return 'study';
  const result=pages.find(q=>q.kind==='interrupt' && q.key===p.key)?.result || p.result;
  return result==='kept'||result==='late'?'kept':result==='lost'?'lost':null;
}

export function echoFacts(s) {
  const pages=s.journey?.pages;
  if(!pages?.length) return;
  const last=kind=>pages.findLast(p=>p.kind===kind);
  const meetings={};
  for(const [kind,ids] of Object.entries(advisorChoices)) {
    const p=last(kind);
    // A replacement generated after a move can reuse an ID across two
    // different lives. Only the original faculty roster is fixed by seed.
    if(p && ids.includes(p.choice) && s.advisors.some(a=>a.id===p.ref) && code(p.ref))
      meetings[kind]=[p.ref,p.choice];
  }
  const peer=s.peers.find(p=>p.id===s.story.tablePeer)?.name;
  const advisor=s.story.joined?.advisorId;
  const ending=s.ending?.id;
  return {
    again:!!s.flags.secondCycle,april:!!s.april,
    first:allowed('first',pages.find(p=>p.kind==='route' && !p.again)?.choice),
    advisor:code(advisor)?advisor:null,
    changed:!!(advisor && s.advisor && s.advisor.id!==advisor),
    school:code(s.program?.id)?s.program.id:null,
    peer:person(peer)?peer:null,
    terms:semesters.map((_,i)=>weekend(pages,i)),
    meetings,
    direction:allowed('direction',last('direction')?.choice),
    photo:allowed('photo',last('photoExit')?.choice),
    sunday:allowed('sunday',last('sunday')?.choice),
    degree:!s.program?'applicant':s.milestones.graduated?'phd':['master','abd'].includes(ending)?'ms':'exit',
    ending:code(ending)?ending:null,
    region:code(s.jobs?.taken?.region)?s.jobs.taken.region:null,
  };
}
