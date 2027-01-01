import test from 'node:test';
import assert from 'node:assert/strict';
import { setAppLanguage } from '../src/i18n/apply.js';
import { shortLabel } from '../src/data/calendar.js';
import { revealedPapers } from '../src/data/album.js';
import { validRun } from '../src/engine/save.js';
import { shelfApps,shelfScreen } from '../src/ui/app-shelf.js';
import { appFan } from '../src/ui/app-fan.js';
import { readUntil,pick } from './reader-helpers.js';
import { opening,sixApps } from './app-shelf-helpers.js';

const apps=s=>shelfApps(s).map(a=>a.key);
const view=(s,extra)=>shelfScreen(s,{extra});
const ids=['car','pet','life','trip','bin','patent'];

test('only the current life installs extra apps, including in an older save',()=>{
  const prep=opening(),enrolled=readUntil(prep,'lab1'),s=sixApps();
  const before=structuredClone(s);
  for(const sample of [undefined,prep,enrolled]) assert.deepEqual(apps(sample),[]);
  assert.equal(view(enrolled,'life'),'');
  assert.equal(view(enrolled,'trip'),'');
  assert.equal(view(s,'garbage'),'');
  assert.deepEqual(apps(s),ids);
  for(const key of ids) {
    const html=view(s,key);
    assert.ok(html.includes('class="modal j-phone-app j-extra-app" data-service="'+key+'"'));
    assert.match(html,/journey-phone-back/);
    assert.match(html,/journey-close/);
    assert.doesNotMatch(html,/undefined|NaN/);
  }
  assert.equal((appFan(s,{},{}).match(/class="f-launch"/g)||[]).length,11);
  assert.equal((appFan(enrolled,{},{}).match(/class="f-launch"/g)||[]).length,5);
  assert.deepEqual(s,before);
  assert.ok(validRun(s));
  assert.deepEqual(apps(enrolled),[]);
});

test('returning from travel creates ticket stubs, old trips never invent expenses',()=>{
  const s=sixApps();
  const html=view(s,'trip');
  assert.ok(html.indexOf('Seattle')<html.indexOf('Vancouver'));
  assert.ok(html.includes('$655') && html.includes('$366'));
  assert.equal((html.match(/data-visit=/g)||[]).length,2);
  delete s.citiesVisited;
  s.journey.trips=[{month:14,cityId:'rio',venue:'<Computing & Bugs>'}];
  const old=view(s,'trip');
  assert.match(old,/&lt;Computing &amp; Bugs&gt;/);
  assert.doesNotMatch(old,/Out of pocket|Conversations|Citations|NaN|undefined/);
  s.journey.trips=[];
  s.lastTrip={city:'Seattle',grade:'remote'};
  s.trip={cityId:'seattle',phase:'days'};
  assert.ok(!apps(s).includes('trip'));
});

test('the bin links to each attempt and counts rescued papers only once',()=>{
  const s=sixApps();
  const html=view(s,'bin');
  assert.match(html,/Papers rescued · 2/);
  assert.equal((html.match(/class="xa-letter"/g)||[]).length,3);
  assert.match(html,/data-record="project-1" data-attempt="2"/);
  assert.match(html,/data-record="project-1" data-attempt="1"/);
  assert.doesNotMatch(html,/data-record="project-1" data-attempt="3"/);
  const old=s.projects[0].submissionHistory[0];
  Object.assign(old,{outcome:'Desk Reject',reviewers:[]});
  assert.match(view(s,'bin'),/editor handled/);
  s.projects[0].submissionHistory[0].venue='</span><img src=x>';
  assert.ok(!view(s,'bin').includes('<img src=x>'));
});

test('hidden apps never spoil unopened paper results, including the first rejection',()=>{
  const before=readUntil(opening(),'paper',{ride:'buy',roommate:'cat'});
  const opened=pick(before,'open');
  assert.ok(!apps(before).includes('bin'));
  assert.ok(apps(opened).includes('bin'));
  const s=sixApps();
  s.story.mail={letters:[{id:'project-1',attempt:3}],open:false};
  assert.ok(revealedPapers(s).every(({project,attempt})=>project.id!=='project-1' || attempt!==3));
  assert.ok(apps(s).includes('bin'));
  for(const key of ids) {
    const html=view(s,key);
    assert.match(html,/Open the decision letter/);
    assert.doesNotMatch(html,/xa-jump|journey-extra-link|journey-pet-tap|journey-ticket|Papers rescued|accepted by/);
  }
});

test('patent progress never reveals the scheduled filing, a hidden decision or the confidential split',async()=>{
  const s=sixApps();
  const pt=s.patent;
  const filed=view(s,'patent');
  assert.match(filed,/data-record="patent"/);
  assert.ok(filed.includes(shortLabel(pt.filedMonth,s)));
  assert.match(filed,/Your share of inventor royalties · 30%/);
  assert.ok(!filed.includes(shortLabel(pt.actionMonth,s)));
  s.flags.ipInformed=false;
  pt.stage='drafting';
  const draft=view(s,'patent');
  assert.doesNotMatch(draft,/Your share|data-record="patent"/);
  assert.ok(!draft.includes(shortLabel(pt.filedMonth,s)));
  pt.stage='responded';
  pt.decidedMonth=s.month+8;
  pt.wonAction=true;
  const yes=view(s,'patent');
  pt.wonAction=false;
  assert.equal(yes,view(s,'patent'));
  assert.ok(!yes.includes(shortLabel(pt.decidedMonth,s)));
  await setAppLanguage('zh');
  try {
    assert.match(view(s,'patent'),/已提交答复/);
    assert.match(view(s,'bin'),/改投后录用 · 2/);
    assert.match(view(s,'trip'),/温哥华/);
  } finally {await setAppLanguage('en');}
  s.patent=null;
  s.flags.ipIgnored=true;
  assert.ok(!apps(s).includes('patent'));
})
