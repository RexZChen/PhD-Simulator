import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, finish } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { newAdvisor } from '../src/engine/advisor.js';
import { emptyMeta, loadSave, saveRun, validRun } from '../src/engine/save.js';
import { previousDraft } from '../src/data/story.js';
import { decisionEcho, endingEcho, wasMyOffer } from '../src/ui/echoes.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const start=(seed=1,echo)=>{
  const s=enterJourney(prepareRun(drawApplicant(seed)));
  if(echo) s.story.echo=echo;
  return s;
};
function reach(s,kind,choices={}) {
  for(let turn=0;turn<90;turn++) {
    const m=journeyMoment(s);
    if(m.kind===kind) return s;
    assert.ok(m.options.length,`Unexpected ${m.kind} before ${kind}`);
    s=choosePage(s,choices[m.key]??choices[m.kind]??m.options[0].id);
  }
  assert.fail('Never reached '+kind);
}
const echo=s=>decisionEcho(s,journeyMoment(s));
function close(s,id='master') {
  s.milestones.graduated=id.startsWith('phd_');
  finish(s,id,id==='master'?'Mastered Out':'Postdoctoral Researcher','');
  return previousDraft(s);
}

test('replay stores a small single generation with no personal text, and old echoes remain valid',()=>{
  const s=reach(start(),'fund');
  assert.equal(previousDraft(s),null);
  s.story.echo={route:'rent',choices:[1],schoolId:null,accepted:0,title:'Older ending'};
  s.chatMessages.push({sender:'You',body:'Private message'});
  s.player.name='Handwritten name';
  s.originalForm={name:'Handwritten name'};
  const previous=close(s);
  assert.doesNotMatch(JSON.stringify(previous),/Older ending|Private message|Handwritten name/);
  assert.ok(JSON.stringify(previous).length<900);
  const next=start(1,previous);
  assert.ok(validRun(next));
  const map=new Map();
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  assert.ok(!saveRun(storage,next,emptyMeta()).error);
  assert.deepEqual(loadSave(storage).run.story.echo,previous);
  const original=structuredClone(previous);
  for(const extra of [{terms:['sprint']},{meetings:{fund:['id','won']}},{echo:previous},{peer:'Handwritten name'}]) {
    next.story.echo={...previous,facts:{...previous.facts,...extra}};
    assert.equal(validRun(next),false);
  }
  assert.deepEqual(previous,original);
  delete previous.facts;
  next.story.echo=previous;
  assert.ok(validRun(next));
  assert.match(echo(next),/lab first/);
  assert.equal(endingEcho(next),'');
});

test('the first application, repeat application and actual offer all use the matching cycle',()=>{
  const first=reach(start(26),'again');
  const second=choosePage(first,'next');
  const newer=choosePage(second,'rent');
  const previous=close(newer);
  const next=start(26,previous);
  assert.match(echo(next),/lab first/);
  assert.match(echo(choosePage(reach(next,'again'),'next')),/rent first/);

  const prior=close(reach(start(),'friday'));
  const offered=reach(start(1,prior),'offer');
  const scene=journeyMoment(offered);
  assert.equal(decisionEcho(offered,scene),'');
  assert.ok(wasMyOffer(offered,scene,prior.schoolId));
  assert.equal(wasMyOffer(offered,scene,'wait'),false);
  assert.equal(wasMyOffer(offered,{...scene,options:[]},prior.schoolId),false);
  assert.equal(wasMyOffer(offered,{...scene,kind:'letters'},prior.schoolId),false);
  for(const changes of [{again:true},{april:true},{advisor:'different'}]) {
    offered.story.echo={...prior,facts:{...prior.facts,...changes}};
    assert.equal(wasMyOffer(offered,scene,prior.schoolId),false);
  }
});

test('only visible choices with the same cast have echoes, and no hints give away a result',()=>{
  const observed=choosePage(reach(start(),'fund'),'apply');
  const previous=close(observed);
  const initial=reach(start(1,previous),'friday');
  assert.match(echo(initial),/At one/);
  const other=structuredClone(initial);
  for(const peer of other.peers) peer.name='A different table';
  assert.equal(echo(other),'');
  const question=reach(initial,'fund');
  const before=structuredClone(question);
  assert.match(echo(question),/own name/);
  assert.doesNotMatch(echo(question),/won|lost|Mastered|funded/);
  assert.equal(endingEcho(question),'');
  assert.equal(decisionEcho(question,{kind:'paper',options:[]}), '');
  assert.equal(decisionEcho(question,{kind:'fund',options:[{id:'help'}]}),'');
  try {
    setAppLanguage('zh');
    assert.match(echo(question),/自己的奖学金/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(question,before);
  question.advisor.id='new-advisor';
  assert.equal(echo(question),'');
});

test('the same chosen film can be canceled or kept, with the difference revealed only in the ending',()=>{
  const last=reach(start(),'term');
  assert.equal(journeyMoment(last).key,'term0');
  last.journey.pages.push({kind:'term',key:'term0',choice:'movie',result:'clash'},
    {kind:'interrupt',key:'term0',choice:'cancel',result:'lost'});
  const previous=close(last);
  const current=reach(start(1,previous),'term');
  assert.match(echo(current),/plans to see the film/);
  assert.doesNotMatch(echo(current),/missed|lost|cancel/);
  current.journey.pages.push({kind:'term',key:'term0',choice:'movie',result:'clash'},
    {kind:'interrupt',key:'term0',choice:'delay',result:'late'});
  assert.equal(endingEcho(current),'');
  close(current);
  assert.match(endingEcho(current),/ticket stub/);
  assert.equal(previous.facts.terms[0],'lost');
  assert.equal(previousDraft(current).facts.terms[0],'kept');
});

test('a different advisor, a degree and a lunch decision each get one short translated line',()=>{
  const old=close(reach(start(),'fund'));
  const changed=reach(start(1,old),'fund',{friday0:'1'});
  newAdvisor(changed);
  close(changed,'phd_postdoc');
  const before=structuredClone(changed);
  const text=endingEcho(changed);
  assert.equal(text.split('\n').length,3);
  assert.match(text,/doctoral diploma/);
  assert.match(text,/advisors/);
  assert.match(text,/stairs/);
  assert.doesNotMatch(text,/because|thanks to|led to/);
  try {
    setAppLanguage('zh');
    assert.match(endingEcho(changed),/博士学位证[^]*换了导师[^]*拿起本子/);
  } finally {setAppLanguage('en');}
  assert.deepEqual(changed,before);
});

test('replaying the same person to another destination keeps only the previous outcome and a familiar lunch',()=>{
  const last=reach(start(),'fund');
  last.journey.pages.push({kind:'photoExit',choice:'eat'});
  const old=close(last,'phd_postdoc');
  const now=reach(start(1,old),'fund');
  const photo={kind:'photoExit',options:[{id:'eat'},{id:'rest'}]};
  assert.match(decisionEcho(now,photo),/last slice/);
  assert.doesNotMatch(decisionEcho(now,photo),/Postdoctoral/);
  close(now,'phd_tenure_track');
  const lines=endingEcho(now);
  assert.match(lines,/Postdoctoral Researcher/);
  assert.match(lines,/12:04/);
  assert.ok(lines.split('\n').length<=3);
  const newest=previousDraft(now);
  assert.equal(newest.facts.photo,null);
  assert.equal(newest.facts.ending,'phd_tenure_track');
  assert.equal(newest.echo,undefined);
});
