import test from 'node:test';
import assert from 'node:assert/strict';
import { companies } from '../src/data/names.js';
import { internEmployers } from '../src/data/internships.js';
import { employers } from '../src/data/employers.js';
import { placementView } from '../src/data/placements.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { companyName, companyText } from '../src/i18n/companies.js';
import { entryText, mailBody, mailSender, mailSubject } from '../src/engine/state.js';
import { offerView, startEpilogue } from '../src/engine/epilogue.js';
import { careerView } from '../src/ui/career-scenes.js';
import { browserApp } from '../src/ui/apps/browser.js';
import { listingsFor } from '../src/engine/jobsearch.js';
import { readUntil } from './reader-helpers.js';

test('internship and employer cards use the same Chinese names as mail and archived prose',()=>{
  const commercial=employers.filter(e=>['industry_research','product_eng','quant','founder','national_lab'].includes(e.track));
  const names=new Set([...companies,...Object.values(internEmployers).flat(),...commercial.map(e=>e.name)]);
  const offers=[...names].map((employer,id)=>({id,employer,salary:5000,mentor:'Prof. Lee'}));
  const s={advisor:{name:'Avery North'}};
  const scene={kind:'internOffer',info:{offers}};
  try {
    for(const lang of ['zh','en']) {
      setAppLanguage(lang);
      const {labels}=careerView(s,scene);
      for(const {id,employer} of offers) {
        const name=companyName(employer);
        if(lang==='zh') assert.match(name,/\p{Script=Han}/u,employer);
        else assert.equal(name,employer);
        assert.equal(labels[id][0],name);
        assert.equal(mailSender(s,{sender:employer}),name);
        assert.equal(companyText('“'+employer+'”'), '“'+name+'”');
      }
      for(const e of commercial) assert.equal(offerView(s,{employerId:e.id}).name,companyName(e.name));
      const orgName='Civic Signal';
      const regional=placementView(s,{kind:'industry_research',orgName,region:'us'});
      assert.equal(regional.orgName,orgName);
      assert.ok(regional.name.startsWith(companyName(orgName)+' · '));
    }
  } finally {setAppLanguage('en');}
});

test('legacy prose matches the full division name and leaves user text, links and addresses alone',()=>{
  try {
    setAppLanguage('zh');
    const exact=['Cloudvale and the Generalization Gap','Cloudvale Scholar'];
    const untouched='a@Lexicon.ai https://Lexicon.ai/interns @Cloudvale Cloudvale.edu ACloudvale CloudvaleJS '+exact.join(' / ');
    assert.equal(companyText(untouched,exact),untouched);
    assert.equal(companyText('去Cloudvale Research实习，毕业后去Cloudvale Applied。'),
      '去'+companyName('Cloudvale Research')+'实习，毕业后去'+companyName('Cloudvale Applied')+'。');
    const s={player:{name:'Tesselate'},projects:[{title:exact[0]}]};
    const m={mine:true,sender:s.player.name,subject:'Cloudvale · offer',body:exact[0]+' · Cloudvale'};
    assert.equal(mailSender(s,m),s.player.name);
    assert.equal(mailSubject(s,m),companyName('Cloudvale')+' · offer');
    assert.equal(mailBody(s,m),exact[0]+' · '+companyName('Cloudvale'));
    for(const name of ['My Company','toString','Cloudvale.com','__proto__']) assert.equal(companyName(name),name);
  } finally {setAppLanguage('en');}
});

test('switching languages after accepting a job preserves the company, salary, and draw',()=>{
  const s=readUntil(1,'labLoop');
  s.month=36;
  const listings=listingsFor(s,'linkedout').slice(0,8);
  const employer=listings[0];
  const offer={kind:employer.track,employerId:employer.id,name:employer.name,salary:137500};
  s.jobs.market=[offer];
  try {
    setAppLanguage('zh');
    const html=browserApp(s,{browserTab:'jobs',jobPortal:'linkedout'});
    for(const e of listings) assert.ok(html.includes(companyName(e.name)),e.id);
    startEpilogue(s,employer.id);
    const saved=JSON.parse(JSON.stringify(s)),before=structuredClone(saved);
    for(const lang of ['en','zh','en']) {
      setAppLanguage(lang);
      assert.equal(saved.jobs.taken.name,employer.name);
      const current=offerView(saved,saved.jobs.taken);
      assert.equal(current.name,companyName(employer.name));
      assert.ok(entryText(saved,saved.history.at(-1)).includes(current.name));
      assert.equal(current.salary,offer.salary);
      assert.equal(current.employerId,employer.id);
    }
    assert.deepEqual(saved,before);
  } finally {setAppLanguage('en');}
});

test('a regional job keeps its employer and re-localizes the region and the old log',()=>{
  const s=readUntil(1,'labLoop');
  const company='Ferry Labs';
  const offer={kind:'product_eng',region:'canada',orgName:company,name:'Ferry Labs · Canada',
    employerId:'placement-canada-product_eng',salary:10000};
  s.jobs.market=[offer];
  try {
    setAppLanguage('zh');
    startEpilogue(s,offer.employerId);
    const saved=JSON.parse(JSON.stringify(s));
    for (const [lang,region] of [['zh','加拿大'],['en','Canada']]) {
      setAppLanguage(lang);
      assert.equal(saved.jobs.taken.name,company);
      assert.equal(offerView(saved,saved.jobs.taken).name,companyName(company)+' · '+region);
      assert.ok(entryText(saved,saved.history.at(-1)).includes(companyName(company)));
    }
  } finally {setAppLanguage('en');}
});
