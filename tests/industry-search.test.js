import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate } from './timeline-fixtures.js';
import { industryLead, industryLeads } from '../src/engine/industry-search.js';
import { employers, employerById, gateFor } from '../src/engine/market.js';
import { sponsorPosture } from '../src/engine/jobsearch.js';
import { industryTracks } from '../src/data/placements.js';
import { companyName } from '../src/i18n/companies.js';
import { setAppLanguage } from '../src/i18n/apply.js';

const companies = employers.filter(e => industryTracks.includes(e.track));
function applicant() {
  const s = candidate(82);
  s.journey = { pages: [] };
  s.player.profile.international = false;
  Object.assign(s.jobs, { track: 'product_eng', market: [], apps: [] });
  return s;
}

function bilingual(pair) {
  assert.equal(pair.length, 2);
  assert.match(pair[0], /[a-z]/i);
  assert.match(pair[1], /[\u4e00-\u9fff]/);
}

test('reopening a shortlist is side effect free and covers both paths, with the current path first', () => {
  const s = applicant();
  for (const track of industryTracks) {
    s.jobs.track = track;
    const before = structuredClone(s);
    const leads = industryLeads(s);
    assert.deepEqual(leads, industryLeads(s));
    assert.deepEqual(s, before);
    assert.equal(new Set(leads.map(l => l.id)).size, 3);
    assert.equal(employerById(leads[0].id).track, track);
    assert.notEqual(employerById(leads[1].id).track, track);
  }
});

test('each employer has its own interview, catalog salary and localized outcomes', () => {
  const s = applicant();
  const questions = new Set();
  for (const employer of companies) {
    const lead = industryLead(s, employer.id);
    assert.equal(lead.id, employer.id);
    assert.equal(lead.salary, Math.round((employer.salary[0] + employer.salary[1]) / 2000) * 1000);
    for (const detail of lead.detail) assert.ok(detail.includes('$' + lead.salary.toLocaleString('en-US')));
    assert.ok(lead.label[0].includes(employer.name));
    assert.ok(lead.label[1].includes(companyName(employer.name, 'zh')));
    for (const pair of [lead.label, lead.detail, lead.question]) bilingual(pair);
    questions.add(lead.question[0]);
    assert.equal(lead.answers.length, 3);
    assert.equal(new Set(lead.answers.map(a => a.id)).size, 3);
    for (const a of lead.answers) {
      assert.ok(a.odds >= .6 && a.odds <= 1);
      for (const pair of [a.label, a.detail, a.win, a.loss]) bilingual(pair);
      if (a.cue) bilingual(a.cue);
    }
  }
  assert.equal(questions.size, companies.length);
  assert.equal(industryLead(s, 'pd_same_lab'), null);
  assert.equal(industryLead(s, 'missing'), null);
});

test('the board skips past applications and offers, while an interview can still reopen by ID months later', () => {
  const s = applicant();
  const [booked, closed, offered] = industryLeads(s);
  s.jobs.searches = [{ employerId: booked.id, stage: 'interview' }];
  assert.deepEqual(industryLeads(s)[0], booked, 'search-season filters its own bookings');
  s.jobs.apps.push({ employerId: closed.id, stage: 'rejected' });
  s.jobs.market.push({ employerId: offered.id });
  assert.equal(industryLeads(s).length, 3);
  assert.ok(industryLeads(s).every(l => l.id !== closed.id && l.id !== offered.id));
  s.jobs.apps = companies.map(e => ({ employerId: e.id }));
  s.month += 3;
  s.jobs.track = 'postdoc';
  assert.deepEqual(industryLeads(s), []);
  try {
    setAppLanguage('zh');
    assert.deepEqual(industryLead(s, booked.id), booked);
  } finally { setAppLanguage('en'); }
});

test('an accepted paper can open the frontier lab and exhausted listings are never padded', () => {
  const s = applicant();
  s.jobs.apps = companies.filter(e => e.id !== 'empyreal').map(e => ({ employerId: e.id }));
  assert.deepEqual(industryLeads(s), []);
  s.projects[0].status = 'Accepted';
  assert.deepEqual(industryLeads(s).map(l => l.id), ['empyreal']);
});

test('international leads use actual employer sponsorship, even if the player unchecked the visa box', () => {
  const s = applicant();
  s.player.profile.international = true;
  s.jobs.form = { sponsorship: 'no', touched: true };
  for (let seed = 0; seed < 80; seed++) {
    s.seed = seed;
    const eligible = companies.filter(e => !gateFor(s, e).blocked && sponsorPosture(s, e) === 'yes');
    const leads = industryLeads(s);
    assert.equal(leads.length, Math.min(eligible.length, 3));
    for (const lead of leads) {
      assert.ok(eligible.some(e => e.id === lead.id));
      assert.match(lead.detail[1], /签证担保/);
    }
  }
});

test('specific experience strengthens a relevant answer and the cue names that experience', () => {
  const s = applicant();
  s.career = 40;
  for (const k of Object.keys(s.player.skills)) s.player.skills[k] = 50;
  const interview = () => industryLead(s, 'eng_everquery').answers;
  const [code, ship] = interview();
  assert.equal(ship.odds, .67);
  assert.ok(!ship.cue && !code.cue);
  s.journey.pages.push({ kind: 'practice', choice: 'problems' });
  assert.ok(interview()[0].odds > code.odds);
  assert.deepEqual(interview()[1], ship);
  s.counts.internships++;
  s.flags.internCompany = 'Cloudvale';
  const handoff = interview()[1];
  assert.ok(handoff.odds > ship.odds);
  assert.ok(handoff.cue[1].includes(companyName('Cloudvale', 'zh')));
  s.player.skills.coding = 100;
  assert.equal(interview()[1].odds, 1);
});
test('overseas interviews reflect the selected office and regional pay instead of a US visa gate',()=>{
  const s=applicant();
  s.player.profile.international=true;
  const remote={...s,journey:{pages:[{kind:'region',choice:'canada'}]}};
  const leads=industryLeads(remote);
  assert.equal(leads.length,3);
  for(const a of leads) {
    assert.equal(a.region,'canada');
    assert.match(a.detail[0],/Canada/);
    assert.match(a.detail[1],/加拿大/);
    assert.doesNotMatch(a.detail[0],/US visa/);
    assert.ok(a.salary<industryLead(s,a.id).salary);
  }
});
