import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick, scene } from './reader-helpers.js';
import { drawApplicant, entryText } from '../src/engine/state.js';
import { prepareRun, dispatch } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { validRun, emptyMeta, loadSave, saveRun } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { manuscripts } from '../src/data/manuscripts.js';
import { pitchCards, pitchStyles, pitchTitle, pitchGain, validPitch, topicsForPitch } from '../src/data/topic-cards.js';
import { pitchClaim, firstCheck } from '../src/data/pitch-scenes.js';
import { pitchHand, pitchCode, pitchLimit, askForPitch } from '../src/data/pitch.js';
import { editPitch, pitchTurn } from '../src/engine/pitch.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { paperTitle } from '../src/ui/reader-text.js';
import { chapterView, historyTitle, consequence } from '../src/ui/chapter.js';
import { researchRecord } from '../src/ui/reader-progress.js';
import { reportPanel } from '../src/ui/proof-copy.js';
import { clipFor } from '../src/ui/proof-film.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { scholarApp } from '../src/ui/apps/scholar.js';
import { chatphdApp } from '../src/ui/apps/chatphd.js';
import { browserApp } from '../src/ui/apps/browser.js';
import { managerApp } from '../src/ui/apps/manager.js';
import { sealedDesk, paperReceipt } from '../src/ui/paper-mail.js';
import { phonePage } from '../src/ui/phone.js';
import { forks, rewind } from '../src/ui/rewind.js';

const start=(seed,pace='quick')=>newJourney(prepareRun(drawApplicant(seed)),{readerPace:pace,sceneSet:seed});
const lab=(seed=7)=>readUntil(start(seed),'labLoop');
const last=s=>s.journey.pages.at(-1);
const pencil=(s,mode,id,left)=>editPitch(s,{turn:scene(s).token,mode,id,left});
const submit=(s,id='check',settings={})=>pick(s,id,{paperWork:true,handMail:true,...settings});
function replay(s,index) {
  const gen=rewind(s,0,index);
  let result;
  do result=gen.next(); while(!result.done);
  return result.value;
}

test('all six fields have a playable opening clue and 64 different suggested trios, in three voices each',()=>{
  const all=[new Set(),new Set()];
  for(const [topic,data] of Object.entries(topicsForPitch)) {
    const suggestions=new Set();
    for(let number=1;number<=64;number++) {
      const s={seed:772+topic.length},desk={number,deal:0};
      const words=[0,1,2].map(stage=>{
        const faces=pitchHand(s,desk,stage);
        assert.equal(new Set(faces).size,3);
        if(number===1) assert.equal(faces[0],0);
        const next=pitchHand(s,{...desk,deal:1},stage);
        assert.equal(new Set([...faces,...next]).size,4);
        return faces[0];
      }).join('');
      suggestions.add(words);
      for(const i of pitchStyles.keys()) {
        const pitch=words+i;
        const [o,issue,m]=pitchCards(topic,words);
        const names=pitchTitle(topic,pitch);
        assert.ok(validPitch(pitch) && data.problems.includes(issue));
        assert.match(pitchClaim({topic,pitch})[1],/一定/);
        assert.ok(issue.doubt.every(Boolean) && firstCheck({topic,pitch}).every(Boolean));
        for(const [n,title] of names.entries()) {
          assert.doesNotMatch(title,/undefined|null|\[object|\{\w+\}/);
          assert.ok(title.includes(o.name[n]) && title.includes(m.name[n]));
          assert.ok(title.includes(n===0?issue.when:issue.context));
          assert.ok(title.length<100);
          all[n].add(title);
        }
        const gain=pitchGain(topic,pitch);
        assert.ok(gain[m.gain]>=4);
        assert.equal(gain.hype||0,i===2?3:0);
      }
    }
    assert.equal(suggestions.size,64);
  }
  assert.deepEqual(all.map(set=>set.size),[1152,1152]);
  try {
    setAppLanguage('zh');
    const zh=[...all[1]];
    let i=0;
    for(const name of all[0]) assert.equal(paperTitle(name),zh[i++]);
    assert.equal(paperTitle('From a different project'),'From a different project');
  } finally {setAppLanguage('en');}
});

test('clock, redeals and editing change only a draft, timeout keeps the player’s words and never signs',()=>{
  const s=lab(),turn=pitchTurn(s);
  const a=editPitch(s,{turn,mode:'open'});
  assert.equal(a.topicDesk.left,pitchLimit);
  assert.throws(()=>editPitch(a,{turn:turn+'stale',mode:'fill'}));
  assert.throws(()=>pencil(a,'sign'));
  assert.throws(()=>pencil(a,'pick',9));
  assert.throws(()=>pencil(a,'pick',[0,1,2,3].find(i=>!pitchHand(a,a.topicDesk).includes(i))));
  const b=pencil(a,'deal',undefined,18000);
  const id=pitchHand(b,b.topicDesk)[1];
  const c=pencil(b,'pick',id,9000);
  assert.equal(c.topicDesk.words,id+'--');
  const storage=trialStorage();
  assert.ok(!saveRun(storage,c,emptyMeta()).error);
  const loaded=loadSave(storage).run;
  assert.deepEqual(loaded.topicDesk,c.topicDesk);
  const d=pencil(loaded,'pause',undefined,0);
  assert.equal(d.topicDesk.words[0],String(id));
  assert.equal(d.topicDesk.filled,'time');
  assert.equal(d.topicDesk.signed,undefined);
  assert.ok(validRun(d) && validPitch(pitchCode(d.topicDesk)));
  const e=pencil(d,'swap',2);
  assert.equal(e.topicDesk.timed,false);
  const f=pencil(e,'pick',pitchHand(e,e.topicDesk)[2],0);
  assert.equal(f.topicDesk.words.slice(0,2),d.topicDesk.words.slice(0,2));
  assert.equal(f.topicDesk.filled,'');
  const g=pencil(pencil(f,'style',2),'sign');
  assert.ok(askForPitch(g,{}) && !askForPitch(g,{pitchPapers:false}));
  assert.equal(g.topicDesk.signed,pitchCode(g.topicDesk));
  assert.deepEqual(pencil(g,'drop'),pencil(loaded,'drop'));
  assert.deepEqual(pencil(pencil(pencil(a,'pick',0),'fill'),'drop'),s);
  assert.deepEqual(submit(d),submit(pencil(loaded,'drop')));
  assert.equal(s.topicDesk,undefined);
});

test('the method and title change the new project exactly once without spending another draw or week',()=>{
  const s=lab();
  const plain=dispatch(s,{type:'START_PROJECT'});
  const book=plain.projects.at(-1);
  for(const code of ['0000','0011','0022','0032']) {
    const pitched=dispatch(s,{type:'START_PROJECT',pitch:code});
    const p=pitched.projects.at(-1);
    assert.equal(p.title,pitchTitle('robotics',code)[0]);
    assert.equal(p.pitch,code);
    assert.equal(pitched.rng,plain.rng);
    assert.equal(pitched.month,plain.month);
    assert.equal(pitched.week,plain.week);
    assert.ok(pitched.history.at(-1).text.includes(p.title));
    for(const [metric,n] of Object.entries(pitchGain(p.topic,code))) assert.equal(p[metric],book[metric]+n);
    p.status='Abandoned';
    const again=dispatch(pitched,{type:'START_PROJECT',pitch:code});
    assert.equal(again.projects.at(-1).title,p.title+' · Study '+again.projects.length);
    assert.ok(validRun(again));
  }
  const quick=pencil(s,'suggest');
  const signed=submit(quick);
  assert.equal(signed.topicDesk,undefined);
  const p=signed.projects.find(x=>x.id===last(signed).ref);
  assert.equal(p.pitch,quick.topicDesk.signed);
  assert.equal(last(signed).pitch,p.pitch);
  assert.ok(consequence(signed,last(signed)).includes(firstCheck(p)[0]));
  assert.ok(historyTitle(signed,last(signed)).includes(p.title));
  const next=readUntil(signed,'labLoop');
  assert.notEqual(pitchTurn(next),pitchTurn(s));
  assert.ok(chapterView(next,scene(next)).body.includes(pitchCards(p.topic,p.pitch)[0].name[0]));
  const off=readUntil(submit(quick,'check',{pitchPapers:false}),'end');
  assert.equal(off.journey.pages.filter(p=>p.kind==='labLoop').length,1);
});

test('bad codes, edited manuscript titles, mismatched bookmarks and stray pitches cannot enter a save',()=>{
  const s=lab();
  for(const pitch of ['012','0003','00001','-122','title',{},[0,0,0,0],1234,null]) {
    assert.equal(validPitch(pitch),false);
    assert.throws(()=>submit(s,'check',{pitch}));
  }
  const desk=pencil(s,'suggest');
  for(const bad of [{words:'---1'},{signed:'0040'},{left:-2},{deal:10},{timed:1},{number:37},{text:'injected'}])
    assert.equal(validRun({...desk,topicDesk:{...desk.topicDesk,...bad}}),false);
  const run=submit(desk);
  assert.throws(()=>submit(run,scene(run).options[0].id,{pitch:'0000'}));
  for(const mutate of [
    x=>{last(x).pitch='0010';},x=>{x.projects.at(-1).title='Some other draft';},
    x=>{x.journey.pages[0].pitch='0001';},x=>{x.projects.at(-1).pitch='9999';},
    x=>{last(x).ref='missing';},x=>{last(x).pitchPapers='yes';},
  ]) {
    const bad=structuredClone(run);
    mutate(bad);
    assert.equal(validRun(bad),false);
  }
  assert.ok(validRun(run));
});
test('one title follows the real edits, reviews, decision, two Scholar pages and a rewind, in either language',()=>{
  let s=readUntil(newJourney(prepareRun(drawApplicant(4))),'labLoop');
  let checked=false,reviewed=false,indexed=false;
  const signed=pencil(pencil(s,'suggest'),'style',2);
  s=submit(pencil(signed,'sign'));
  const opened=last(s);
  const title=pitchTitle('nlp','0002');
  const issue=pitchCards('nlp','0002')[1];
  while(s.phase!=='ending' && s.journey.pages.length<350) {
    const m=scene(s);
    const p=s.projects.find(x=>x.id===opened.ref);
    assert.equal(p.title,title[0]);
    if(['proof','review'].includes(m.kind) || last(s).kind==='paper') try {
      for(const [i,lang] of ['en','zh'].entries()) {
        setAppLanguage(lang);
        assert.ok(entryText(s,s.history[opened.start]).includes(title[i]));
        if(m.kind==='proof' && m.info.id===p.id && m.key==='abstract') {
          checked=true;
          assert.ok(chapterView(s,m).body.includes(pitchClaim(p)[i]));
        }
        if(m.kind==='review' && m.info.id===p.id && p.submissionHistory.length===1) {
          reviewed=true;
          assert.ok(reportPanel(s,p).includes(issue.doubt[i]));
          assert.ok(clipFor(s,'reviews',null,{project:p}).second.includes(issue.doubt[i]));
          assert.ok(chapterView(s,m).body.includes(title[i]));
        }
        if(last(s).kind==='paper' && p.status==='Accepted' && !indexed) {
          assert.ok(clipFor(s,'result',last(s)).p.title===title[0]);
          assert.ok(researchRecord(s).includes(title[i]));
          assert.ok(phonePage(s,{phoneFocus:'openreview'}).includes(title[i]));
          const notebook=phonePage(s,{phoneFocus:'openreview',phoneTab:'private'});
          assert.ok(notebook.includes('pitch-notebook'));
          for(const card of pitchCards(p.topic,p.pitch)) assert.ok(notebook.includes(card.name[i]));
          const profile=phonePage(s,{phoneFocus:'scholar'});
          assert.ok(profile.includes(title[i]) && !profile.includes('pitch-notebook'));
          assert.ok(scholarApp(s,{}).includes(title[i]));
          if(i===1) indexed=true;
        }
      }
    } finally {setAppLanguage('en');}
    const o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    s=submit(s,o.id);
  }
  assert.deepEqual({checked,reviewed,indexed},{checked:true,reviewed:true,indexed:true});
  assert.ok(validRun(s));
  assert.ok(bookPages(s).find(x=>x.kind==='work').body.includes('Sentiment Models'));
  const at=s.journey.pages.findIndex(p=>p.kind==='labLoop' && p.ref!==opened.ref);
  assert.ok(forks(s).includes(at));
  const rerun=replay(s,at);
  assert.equal(scene(rerun).kind,'labLoop');
  assert.equal(rerun.projects.find(x=>x.id===opened.ref).title,title[0]);
  assert.equal(rerun.rng,s.journey.pages[at].rng);
  assert.equal(rerun.topicDesk,undefined);
  assert.ok(validRun(submit(pencil(rerun,'suggest'),'pair')));
});

test('the classic desktop, envelope and receipt switch languages without changing the manuscript',()=>{
  const first=readUntil(newJourney(prepareRun(drawApplicant(7))),'labLoop');
  const study=submit(first,'check',{pitch:'0002',pitchPapers:true});
  const notice=readUntil(study,'paper');
  const opened=submit(notice,scene(notice).options[0].id);
  const titles=pitchTitle('robotics','0002');
  const original=structuredClone(study.projects);
  try {
    for(const i of [1,0]) {
      setAppLanguage(i?'zh':'en');
      for(const html of [chatphdApp(study),managerApp(study,{}),browserApp(study,{}),
        sealedDesk(notice,true),paperReceipt(opened)]) {
        assert.ok(html.includes(titles[i]));
        assert.ok(!html.includes(titles[1-i]));
      }
      assert.equal(paperReceipt(notice),'');
      assert.deepEqual(study.projects,original);
    }
  } finally {setAppLanguage('en');}
});

test('a concurrent side deadline keeps the planner but cannot take the main paper, collaborator or pitch',()=>{
  let s=start(10,'story');
  // Reproduce a live side-project deadline on the third folder.
  for(let n=0;n<150;n++) {
    const m=scene(s);
    if(m.kind==='labLoop' && m.info.no===3) break;
    const o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    s=submit(s,o.id,m.kind==='labLoop'?{pitch:'2101'}:{});
  }
  assert.equal(scene(s).key,'lab3');
  const partner=scene(s).info.partner.name;
  assert.equal(dispatch(s,{type:'START_PROJECT',pitch:'2132'}).activeProjectId,manuscripts(s)[1].id);
  for(const plan of ['check','rush','pair']) {
    const next=submit(s,plan,{pitch:'2132'});
    const side=manuscripts(next)[1],p=manuscripts(next)[2];
    assert.equal(p.kind,'main');
    assert.equal(side.kind,'side');
    if(plan!=='rush') assert.equal(next.activeProjectId,side.id);
    assert.equal(last(next).ref,p.id);
    assert.equal(p.pitch,'2132');
    assert.equal(side.pitch,undefined);
    assert.equal(p.collaborators.includes(partner),plan==='pair');
    assert.equal(p.progress>=16,plan==='rush');
    assert.ok(validRun(next));
  }
});
