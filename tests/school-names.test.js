import test from 'node:test';
import assert from 'node:assert/strict';
import { schools } from '../src/data/catalog.js';
import { employers } from '../src/data/employers.js';
import { facultyTargets } from '../src/data/faculty.js';
import { destinations, placement, placementView } from '../src/data/placements.js';
import { offerView } from '../src/engine/epilogue.js';
import { hooks } from '../src/engine/events.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { postdocLeads } from '../src/engine/postdoc-search.js';
import { chatBody, drawApplicant, entryText, finish, mailBody, mailSender, mailSubject, say } from '../src/engine/state.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { companyText, schoolName } from '../src/i18n/companies.js';
import { provenanceOf } from '../src/i18n/index.js';
import { schoolsZh } from '../src/i18n/zh/schools.js';
import { prepare } from '../src/ui/apps/gradapply.js';
import { chapterView } from '../src/ui/chapter.js';
import { facultyView } from '../src/ui/faculty-scenes.js';
import { schoolPicker } from '../src/ui/school-list.js';
import { searchView } from '../src/ui/search-scenes.js';
import { souvenirDetails } from '../src/ui/souvenir.js';
import { bookPages } from '../src/ui/yearbook-copy.js';
import { readUntil, scene } from './reader-helpers.js';

test.afterEach(()=>setAppLanguage('en'));
const nameFor=id=>schoolName(schools.find(sc=>sc.id===id).name);

test('the mobile shortlist and desktop search share a short name per campus and keep canonical ids',()=>{
  const prep=prepareRun(drawApplicant(11));
  const filing=readUntil(newJourney(prep),'filing');
  const originals=schools.map(sc=>sc.name);
  setAppLanguage('zh');
  const html=schoolPicker(filing,scene(filing));
  const aliases=schools.map(sc=>schoolName(sc.name));
  assert.equal(new Set(aliases).size,schools.length);
  for(const [i,{id,name}] of schools.entries()) {
    assert.match(aliases[i],/^\p{Script=Han}{2,8}$/u,name);
    assert.ok(html.includes('value="'+id+'"') && html.includes(aliases[i]),id);
    assert.ok(!html.includes('>'+name+'<'),id);
  }
  assert.deepEqual(schools.map(sc=>sc.name),originals);
  for(const lang of ['zh','en']) {
    setAppLanguage(lang);
    for(const prepSearch of ['福报','sTANfurd']) {
      const results=prepare(prep,{prepSection:'advisors',prepTopic:'',prepSearch});
      assert.equal(results.match(/data-action="ga-school"/g)?.length,1);
      assert.ok(results.includes('data-id="stanfurd"'));
      assert.ok(results.includes('<b>'+nameFor('stanfurd')+'</b>'));
      assert.ok(results.includes(lang==='zh'?'斯坦福报大学校徽':'Stanfurd crest'));
    }
  }
});

test('one run re-reads interviews, offers, yearbook and printed diploma without changing the saved school or RNG',()=>{
  const interview=readUntil(newJourney(prepareRun(drawApplicant(11))),'interview');
  const offer=readUntil(interview,'offer');
  const s=readUntil(offer,'labLoop');
  finish(s,'phd_postdoc','Postdoctoral Researcher','A message');
  const saved=JSON.parse(JSON.stringify(s)),before=structuredClone(saved);
  for(const lang of ['zh','en','zh']) {
    setAppLanguage(lang);
    const question=scene(interview);
    assert.ok(chapterView(interview,question).kicker.includes(nameFor(question.info.app.schoolId)));
    const expected=nameFor(saved.program.id);
    assert.ok(chapterView(offer,scene(offer)).labels[saved.program.id][0].includes(expected));
    assert.equal(souvenirDetails(saved).place,expected);
    assert.ok(bookPages(saved).some(page=>page.kind==='timeline' && page.rows.some(row=>row.text===expected)));
    assert.deepEqual(saved,before);
  }
  saved.program={id:'northquay',name:'North Quay University'};
  assert.equal(souvenirDetails(saved).place,schoolName(saved.program.name));
});

test('academic job searches and postdocs use the same local names in every region',()=>{
  const s=readUntil(1,'labLoop');
  for(const region of Object.keys(destinations)) {
    s.journey.pages.push({kind:'region',choice:region});
    const targets=facultyTargets(s);
    const leads=postdocLeads(s);
    const o=placement(s,'postdoc');
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const {labels}=facultyView(s,{kind:'target',info:targets});
      for(const {level,org} of targets) {
        assert.ok(Object.hasOwn(schoolsZh,org),org);
        assert.equal(labels[level][0],schoolName(org));
      }
      const labs=searchView(s,{kind:'labList',info:{leads}});
      for(const lead of leads) {
        const name=schoolName(lead.org);
        assert.ok(labs.labels[lead.id][0].includes(name));
        const call=searchView(s,{kind:'labCall',info:{lead}});
        assert.ok(call.kicker.includes(name));
      }
      assert.deepEqual(facultyTargets(s),targets);
      assert.ok(Object.hasOwn(schoolsZh,o.orgName),o.orgName);
      const view=placementView(s,o);
      assert.equal(view.orgName,o.orgName);
      assert.ok(view.name.startsWith(schoolName(o.orgName)+' · '));
    }
  }
  for(const e of employers.filter(e=>['tenure_track','teaching_faculty','abroad','postdoc'].includes(e.track))) {
    assert.ok(Object.hasOwn(schoolsZh,e.name),e.name);
    assert.equal(offerView(s,{employerId:e.id}).name,schoolName(e.name));
  }
});

test('legacy mail, chat and history preserve titles, player names, email and web addresses',()=>{
  const s={player:{name:'Yail Chen'},projects:[{title:'MITT and the Generalization Gap'}]};
  const raw='Yail Chen · MITT and the Generalization Gap · student@Stanfurd.edu · https://MITT.edu · USCryology';
  const m={sender:'Stanfurd Admissions',subject:'★ Stanfurd',body:raw+' · Stanfurd'};
  for(const lang of ['zh','en']) {
    setAppLanguage(lang);
    const name=schoolName('Stanfurd');
    for(const [source,alias] of Object.entries(schoolsZh)) {
      assert.equal(companyText('“'+source+'”'),'“'+(lang==='zh'?alias:source)+'”');
    }
    assert.equal(mailSender(s,m),name+' Admissions');
    assert.equal(mailSubject(s,m),'★ '+name);
    assert.equal(mailBody(s,m),raw+' · '+name);
    assert.equal(chatBody(s,m),raw+' · '+name);
    assert.equal(entryText(s,{text:m.body}),raw+' · '+name);
    assert.equal(m.sender,'Stanfurd Admissions');
  }
});

test('the classic offers report and log can switch back to English after receiving two academic offers in Chinese',()=>{
  const s=readUntil(1,'labLoop');
  s.jobs.apps=['ashmont','alder_state'].map(employerId=>({employerId,stage:'offer'}));
  setAppLanguage('zh');
  const reply=hooks.jobOffers(s);
  const source=provenanceOf(reply);
  const saved=JSON.parse(JSON.stringify(s)),before=structuredClone(saved);
  const names=['Ashmont Institute of Technology','Alder State University'];
  assert.deepEqual(saved.jobs.market.map(o=>o.name),names);
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const list=names.map(name=>schoolName(name));
    const text=say(saved,reply,source);
    assert.ok(text.includes(list.join(lang==='zh'?' 和 ':' and ')),text);
    assert.ok(entryText(saved,saved.history.at(-1)).includes(list.join(', ')));
    assert.deepEqual(saved,before);
  }
});
