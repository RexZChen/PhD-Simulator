// Preparation is recorded in the existing journal. A resumed desktop file
// can already contain a draft or requested letters, so do not ask twice.
const cvLead={undergrad:'lab',masters:'thesis',industry:'shipped',theory:'proof',changer:'switch'};
// Writer 0 is the closest contact. Other people can independently confirm
// a specific claim. Writers 1 and 2 supply the two standard letters.
const witnesses={
  undergrad:[[4,'lab'],[6,'portfolio']],
  masters:[[3,'record'],[5,'question']],
  industry:[[3,'question'],[5,'portfolio']],
  theory:[[3,'proof'],[4,'teach']],
  changer:[[3,'question'],[4,'switch']],
};
const step=(kind,ids,key=kind)=>({kind,key,info:null,options:ids.map(id=>({id,action:null}))});

export function corroboration(s,writer) {
  if(!writer) return;
  const pair=witnesses[s.player.profile.background].find(([i])=>s.prep.letters[i]?.id===writer.id);
  if(pair && s.journey.pages.some(p=>(p.kind==='cv' || p.kind==='motivation') && p.choice===pair[1]))
    return pair[1];
}

// A distinctive first line helps most when it answers this program's
// particular question. No choice changes the applicant's underlying skills.
export function fileEvidence(s,school,poi) {
  const choice=kind=>s.journey.pages.find(p=>p.kind===kind)?.choice;
  const project=school.structure==='project';
  const match=poi?.topic===s.player.profile.topic;
  const motivation={
    question:school.topic===s.player.profile.topic,
    build:project,
    teach:poi && poi.funding<=50,
  }[choice('motivation')];
  const lead={
    record:!project,
    portfolio:project,
    lab:match,
    thesis:match,
    shipped:['systems','robotics','ml'].includes(poi?.topic),
    proof:school.topics.includes('theory'),
    switch:['nlp','hci','ml'].includes(poi?.topic),
  }[choice('cv')];
  const pitch=choice('statement')==='reread' && s.prep.sopSteps.includes('reread');
  const selected=choice('writer');
  const writer=s.prep.letters.find(l=>l.id===selected);
  const backup=writer?.status==='on time' && corroboration(s,writer);
  const fit=(value,bonus,penalty)=>value==null?0:value?bonus:-penalty;
  return fit(motivation,.022,.012)+fit(lead,.032,.018)+(pitch ? .04 : 0)+(backup ? .045 : 0);
}

export function fileSteps(s) {
  const {background}=s.player.profile;
  const cycle=Number(!!s.flags.secondCycle);
  const done=key=>s.journey.pages.some(p=>p.key===key && p.phase==='prep');
  const steps=[];
  if(!cycle) {
    if(!done('motivation')) steps.push(step('motivation',['question','build','teach']));
    if(!done('cv')) steps.push(step('cv',['record','portfolio',cvLead[background]]));
    if(!done('statement') && !s.prep.sopSteps.length)
      steps.push(step('statement',['specific','friend','reread']));
    if(!done('writer') && !s.prep.letters.some(l=>l.asked)) {
      const options=[0,...witnesses[background].map(([i])=>i)].map(i=>s.prep.letters[i]).filter(Boolean)
        .map(detail=>({id:detail.id,detail,action:null}));
      if(options.length) steps.push({kind:'writer',key:'writer',options,info:null});
    }
  }
  if(!done('route'+cycle)) steps.push(step('route',['topic','rent'],'route'+cycle));
  if(!done('filing'+cycle)) steps.push(step('filing',['send'],'filing'+cycle));
  return steps;
}
