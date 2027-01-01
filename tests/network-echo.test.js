import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil,scene,pick } from './reader-helpers.js';
import { past } from '../src/data/degree.js';
import { firstName,lastName,entryText } from '../src/engine/state.js';
import { playTerm } from '../src/engine/terms.js';
import { playCareer } from '../src/engine/careers.js';
import { playFaculty } from '../src/engine/faculty.js';
import { introduction,slidesReader,localAlly } from '../src/engine/network-echo.js';
import { validRun } from '../src/engine/save.js';
import { careerView } from '../src/ui/career-scenes.js';
import { facultyView } from '../src/ui/faculty-scenes.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const industry={course:'office',joint:'intro',direction:'industry'};
const search={portfolio:'peer',package:'external'};
const receipt=(s,p)=>entryText(s,s.history[p.note]);
const view=s=>facultyView(s,scene(s));
const chinese=fn=>{
  try { setAppLanguage('zh');fn(); }
  finally { setAppLanguage('en'); }
};

// Receipts may differ. The action, random stream and journal offsets must
// stay identical when an old ending is being replayed into its bookmark.
function compare(s,play,kind,choice) {
  const turn=old=>{
    const draft=structuredClone(s),page={kind,choice};
    if(old) draft.journey.reconstructing=true;
    play(draft,page);
    const {rng,player,contacts,relationship,jobs,counts,letters}=draft;
    return {draft,page,state:{rng,player,contacts,relationship,jobs,counts,letters,
      history:draft.history.length,note:page.note}};
  };
  const now=turn(false),then=turn(true);
  assert.deepEqual(now.state,then.state);
  return {...now,then};
}

test('the first introduction and the résumé share a real email thread, including at the contact cap',()=>{
  for(const seed of [1,3]) {
    const initial=readUntil(seed,'joint',industry);
    const sponsor=scene(initial).info;
    const link=compare(initial,playTerm,'joint','intro');
    assert.equal(link.page.result,sponsor.id);
    assert.equal(link.then.page.result,undefined);
    assert.equal(link.page.ref,link.then.page.ref);
    const open=readUntil(pick(initial,'intro'),'package',industry);
    const {via,to}=introduction(open);
    assert.equal(via.id,sponsor.id);
    assert.equal(to.id,past(open,'joint').ref);
    assert.ok(careerView(open,scene(open)).labels.alumni.includes(firstName(to.name)));
    const {draft}=compare(open,playCareer,'package','alumni');
    assert.equal(draft.contacts.length-open.contacts.length,seed===1?0:1);
    const sent=pick(JSON.parse(JSON.stringify(open)),'alumni');
    const page=past(sent,'package');
    assert.equal(page.ref,'industry');
    assert.ok(validRun(sent));
    const participants=[lastName(via.name),firstName(to.name)];
    if(seed===3) participants.push(firstName(draft.contacts.at(-1).name));
    for(const name of participants) assert.ok(receipt(sent,page).includes(name));
    chinese(()=>{
      for(const name of participants) assert.ok(receipt(sent,page).includes(name));
      assert.match(receipt(sent,page),/校友/);
    });
    to.status='faded';
    assert.equal(introduction(open),undefined);
    assert.match(careerView(open,scene(open)).labels.alumni,/Ask an alum/);
    to.status='active';
    delete past(open,'joint').result;
    assert.equal(introduction(open),undefined);
    const generic=pick(open,'alumni');
    assert.match(receipt(generic,past(generic,'package')),/An alum forwards/);
  }
});

test('from coauthor to slides to letter, the portal only confirms a real filed reference',()=>{
  const slides=readUntil(23,'portfolio',search);
  const c=scene(slides).info;
  assert.equal(c.id,past(slides,'joint').ref);
  compare(slides,playCareer,'portfolio','peer');
  const open=readUntil(pick(slides,'peer'),'package');
  assert.match(receipt(open,past(open,'portfolio')),/our paper/);
  const {draft,page}=compare(open,playCareer,'package','external');
  assert.equal(page.result,'yes');
  assert.equal(page.ref,'academic');
  assert.match(receipt(draft,page),/revised slides/);
  assert.doesNotMatch(receipt(draft,page),/uploaded/);
  const interview=readUntil(pick(open,'external'),'zoom');
  const f=interview.jobs.faculty;
  const writer=interview.letters.asked.find(w=>w.id==='net-'+c.id);
  assert.equal(slidesReader(interview,f).id,c.id);
  const snapshot=structuredClone(interview);
  const en=view(interview).body;
  assert.ok(en.includes(lastName(c.name)));
  assert.match(en,/Letter uploaded/);
  chinese(()=>{
    assert.match(receipt(interview,past(interview,'portfolio')),/十六/);
    assert.match(receipt(interview,past(interview,'package')),/信我来写/);
    assert.match(view(interview).body,/信已上传/);
  });
  assert.deepEqual(interview,snapshot);
  Object.assign(writer,{darkHorse:true,quality:1});
  assert.equal(view(interview).body,en,'a sealed assessment must stay private');
  f.packet.ids=f.packet.ids.filter(id=>id!==writer.id);
  assert.doesNotMatch(view(interview).body,/Letter uploaded/);
  f.packet.ids.push(writer.id);
  writer.status='no';
  assert.equal(slidesReader(interview,f),undefined);
  writer.status='yes';
  writer.pageCount=interview.journey.pages.indexOf(past(interview,'portfolio'));
  assert.equal(slidesReader(interview,f),undefined,'a future meeting cannot become an earlier reference');
  delete writer.pageCount;
  assert.equal(slidesReader(interview,f),undefined);
});

test('a different professor cannot inherit the original slide conversation, a hedge stays a hedge',()=>{
  const s=readUntil(23,'package',search);
  const c=scene(s).info.contact;
  past(s,'portfolio').ref='a-different-person';
  for(const [letter,phrase] of [['yes',/agrees to write/],['lukewarm',/confirm/],['no',/knows your work better/]]) {
    c.letter=letter;
    const {draft,page}=compare(s,playCareer,'package','external');
    const text=receipt(draft,page);
    assert.ok(text.includes(lastName(c.name)));
    assert.equal(page.result,letter);
    assert.match(text,phrase);
    assert.doesNotMatch(text,/revised slides|uploaded/);
  }
});

test('a local ally can pass on a postdoc lead without guaranteeing funding or voting',()=>{
  for(const seed of [2,4]) {
    const s=readUntil(seed,'shortlist',search);
    const f=s.jobs.faculty;
    const ally=localAlly(s,f);
    assert.equal(ally.id,past(s,'target').ref);
    assert.ok(view(s).labels.lab.includes(lastName(ally.name)));
    assert.match(view(s).body,/Received/);
    const {draft,page,then}=compare(s,playFaculty,'shortlist','lab');
    assert.equal(page.ref,ally.id);
    assert.equal(then.page.ref,undefined);
    const line=receipt(draft,page);
    assert.ok(line.includes(lastName(ally.name)));
    assert.equal(draft.jobs.regional.stage,seed===2?'offer':'rejected');
    assert.match(line,seed===2?/postdoc offer/:/grant’s still pending/);
    chinese(()=>assert.match(receipt(draft,page),seed===2?/博士后录用信/:/经费还没批/));
    ally.status='faded';
    assert.equal(localAlly(s,f),undefined);
    assert.equal(view(s).labels.lab,'Ask about a funded postdoc');
    const fallback=compare(s,playFaculty,'shortlist','lab');
    assert.equal(fallback.page.ref,undefined);
    assert.equal(receipt(fallback.draft,fallback.page),receipt(fallback.then.draft,fallback.then.page));
  }
});
