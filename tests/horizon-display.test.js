import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil } from './reader-helpers.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { finish } from '../src/engine/state.js';
import { dateLabel, shortLabel } from '../src/data/calendar.js';
import { venueById } from '../src/data/venues.js';
import { stamp } from '../src/ui/helpers.js';
import { agenda, selectDay } from '../src/ui/agenda.js';
import { journeyBar } from '../src/ui/apps/manager.js';
import { browserApp } from '../src/ui/apps/browser.js';
import { calendarApp } from '../src/ui/apps/calendar.js';
import { portalApp } from '../src/ui/apps/portal.js';
import { goalTrack, progressOf } from '../src/ui/reader-progress.js';
import { dossier } from '../src/ui/dossier.js';
import { monthlyStatement } from '../src/ui/monthly-statement.js';
import { souvenirDetails } from '../src/ui/souvenir.js';
import { submissionBody, venueHint } from '../src/ui/lab-scenes.js';

const enrolled=readUntil(1,'friday');
function late(month,extended=true) {
  const s=structuredClone(enrolled);
  Object.assign(s.journey,{objectives:true,highlights:true});
  if(extended) s.journey.extraYear=true;
  else delete s.journey.extraYear;
  Object.assign(s.milestones,{prelim:'pass',proposal:'pass',defenseMonth:null,
    scope:{month:44,need:3,baseline:3,pending:[]}});
  s.journey.pages.push({kind:'defenseTalk',key:'deal',result:'signed',value:2,target:3,note:0,month:47});
  s.month=month;
  s.week=0;
  s.ledger={month,stipend:2000,net:1900,rent:900,food:260};
  s.counts.accepted=4;
  return s;
}

test('the mobile planner, desktop timeline and wallet roll from August into year seven on new draws',()=>{
  const s=late(71);
  assert.equal(selectDay(s,72).month,72);
  assert.match(monthlyStatement(s),/Aug 2034[\s\S]*Sep 2034/);
  s.month=72;
  assert.equal(stamp(s),'September 2034');
  assert.equal(selectDay(s).month,72);
  assert.match(agenda(s,{calendar:{month:72,day:1}}),/September 2034/);
  assert.equal(journeyBar(s).match(/class="jb-year"/g).length,8);
  assert.match(browserApp(s,{browserTab:'deadlines'}),/<td>\w+ 203[45]<\/td>/);
  assert.match(portalApp(s,{}),/Enrolled through August 2036/);
  assert.doesNotMatch(goalTrack(s),/Enrollment|this month/);
  const old=late(71,false);
  assert.equal(selectDay(old,72).month,71);
  assert.equal(journeyBar(old).match(/class="jb-year"/g).length,6);
  assert.doesNotMatch(monthlyStatement(old),/Sep 2034/);
  assert.match(portalApp(old,{}),/by August 2034/);
  assert.match(venueHint(old,venueById.workshop),/after funding/);
});

test('enrollment, projected replies and printed dates use the last actual month, including reapplication',async()=>{
  await loadLanguage('zh');
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const s=late(95),zh=lang==='zh';
      s.flags.secondCycle=true;
      const end=zh?'2037年8月':'August 2037';
      const cutoff=zh?'学籍到期':'Enrollment ends';
      assert.equal(stamp(s),end);
      assert.equal(selectDay(s,96).month,95);
      assert.ok(agenda(s,{}).includes(cutoff));
      assert.ok(calendarApp(s,{}).includes(cutoff));
      assert.ok(journeyBar(s).includes(zh?'博八':'Y8'));
      assert.ok(portalApp(s,{}).includes(end));
      assert.ok(monthlyStatement(s).includes(shortLabel(95,s)));
      assert.ok(!monthlyStatement(s).includes(shortLabel(96,s)));
      assert.ok(submissionBody(s,'Paper',[venueById.workshop]).includes(cutoff));
      assert.ok(venueHint(s,venueById.workshop).includes(zh?'超过学籍期限':'after enrollment'));
      assert.equal(progressOf(s).date,null);
      assert.equal(progressOf(s).urgent,true);
      assert.match(goalTrack(s),/Enrollment · 1 mo left|学籍余 1 个月/);
      assert.ok(dossier(s).includes(shortLabel(95,s)));
      s.milestones.defenseMonth=95;
      assert.ok(goalTrack(s).includes(zh?'本月':'this month'));
      assert.ok(portalApp(s,{}).includes(dateLabel(95,s)));
      s.month++;
      finish(s,'master','Master','Done');
      const card=souvenirDetails(s);
      assert.equal(card.end,'2037.08');
      assert.equal(card.stats[0][0],96);
      assert.equal(stamp(s),end);
    }
  } finally {setAppLanguage('en');}
});

test('the signed addendum fills only missing slots, distinguishes review credit, and adds no publications',async()=>{
  await loadLanguage('zh');
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      const s=late(86),zh=lang==='zh';
      s.projects=[{id:'p',title:'Paper',kind:'main',status:'Submitted',timeline:{decision:88},
        submissionHistory:[{month:85,venue:'TestConf',outcome:'Under review'}]}];
      s.journey.pages.push({kind:'lastYear',key:'push',choice:'bind',month:83,note:0,result:'defense',value:1});
      assert.equal(progressOf(s).have,2);
      assert.doesNotMatch(goalTrack(s),/class="full chapter"/);
      s.journey.pages.push({kind:'lastYear',key:'appendix',choice:'limits',month:86,note:0,result:'defense',value:1});
      const before=structuredClone(s);
      const view=goalTrack(s);
      assert.match(view,/3\/3/);
      assert.ok(view.includes(zh?'含 1 章':'Includes 1 ch.'));
      assert.match(view,/class="full credit"/);
      assert.match(view,/class="full chapter"/);
      assert.ok(dossier(s).includes(zh?'计入 1 章':'1 counted'));
      assert.ok(portalApp(s,{}).includes(zh?'毕业论文抵 1 章':'1 dissertation chapter'));
      assert.doesNotMatch(dossier(s),/Accepted ≥|录用至少|null/);
      assert.deepEqual(s,before);
      s.counts.accepted++;
      assert.equal(progressOf(s).chapters,0);
      assert.doesNotMatch(goalTrack(s),/full chapter|含 0 章|Includes 0 ch/);
    }
  } finally {setAppLanguage('en');}
});
