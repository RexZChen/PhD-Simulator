import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, scene, start } from './reader-helpers.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { addCondition, clearCondition, visitClinic, openCrisis, arrangeMedicalRecovery } from '../src/engine/life.js';
import { hasLife, lifeView } from '../src/ui/life-app.js';
import { nextOpen } from '../src/ui/agenda.js';
import { planToken } from '../src/data/agenda.js';
import { setPlan } from '../src/engine/agenda.js';
import { purchase, shelf } from '../src/engine/pocket.js';

const applicant=start(1);
const enrolled=readUntil(applicant,'friday');
const fresh=()=>structuredClone(enrolled);

test('Life.exe needs a real incident, not low stats, insurance, a conference flight, or collections',()=>{
  const s=fresh();
  assert.equal(hasLife(applicant),false);
  assert.equal(hasLife(s),false);
  s.player.stats.health=18;
  s.player.hidden.stress=90;
  s.spend.care=520;
  s.inbox.push({kind:'surpriseBill',month:s.month});
  s.journey.pages.push(...['labmate_burnout','firstyear_life_finding_a_doctor','clinic','therapy']
    .map(key=>({month:s.month,kind:'event',key,choice:'later'})));
  s.event='therapy';
  s.bills=[{amount:580,due:s.month+1}];
  assert.equal(hasLife(s),false);
  assert.equal(lifeView(s),'');
  s.event='dental';
  assert.equal(hasLife(s),true);
  assert.match(lifeView(s),/Toothache/);
});

test('fever, counseling, medical leave, past visits and crises persist as separate unlocks',()=>{
  for(const record of [
    {lastCondition:0},{flags:{therapy:true}},{inbox:[{month:0,kind:'healthNudge'}]},
    {medicalLeave:{month:0,weeks:4}},{crisisHistory:[{id:'infection',month:0}]},
    {journey:{pages:[{kind:'sickDay',month:0}]}},{journey:{pages:[{kind:'illness',month:0}]}},
    {journey:{pages:[{kind:'event',key:'therapy',choice:'go',month:0}]}},
    {history:[{month:0,i18n:{ev:'flu',ch:'rest'}}]},
  ]) assert.equal(hasLife({...enrolled,...record}),true,JSON.stringify(record));
  const s=fresh();
  addCondition(s,'flu');
  clearCondition(s,'flu');
  s.inbox=[];
  assert.equal(hasLife(s),true);
  const c=fresh();
  visitClinic(c,'campus');
  c.insurance.deductibleLeft=c.insurance.deductible;
  assert.equal(hasLife(c),true);
  assert.match(lifeView(c),/Campus health center/);
});

test('a current fever is visible before a reply, but the same numbers alone are not a diagnosis',()=>{
  const s=fresh();
  s.player.stats.health=26;
  s.crunch=true;
  assert.equal(scene(s).kind,'friday');
  assert.equal(hasLife(s),false);
  s.crunch=false;
  assert.equal(scene(s).kind,'illness');
  assert.equal(hasLife(s),true);
  assert.match(lifeView(s),/Fever/);
});

test('diagnostics use live clinic prices, insurance and affordable shortcuts without mutating state',async()=>{
  const s=fresh();
  addCondition(s,'flu');
  const before=structuredClone(s);
  const en=lifeView(s);
  assert.deepEqual(s,before);
  assert.match(en,/The department flu/);
  assert.match(en,/Campus health center · Estimated share \$60/);
  assert.match(en,/\$1,500 \/ \$1,500/);
  assert.match(en,/Noodles with an egg · \$14/);
  for(const id of ['health','energy','stress','agenda','wallet'])
    assert.ok(en.includes('data-action="journey-extra-link" data-id="'+id+'"'));
  s.insurance.deductibleLeft=0;
  s.player.stats.money=0;
  s.player.stats.energy=15;
  s.player.hidden.stress=85;
  const tired=lifeView(s);
  assert.match(tired,/Campus health center · Estimated share \$12/);
  assert.match(tired,/Catch up on sleep/);
  assert.match(tired,/data-id="stress" data-alert="true"/);
  assert.doesNotMatch(tired,/data-id="wallet"|undefined|NaN/);
  await loadLanguage('zh');
  try {
    setAppLanguage('zh');
    const zh=lifeView(s);
    assert.match(zh,/校医院 · 预计自付 \$12/);
    assert.match(zh,/补觉/);
    assert.match(zh,/剩余免赔额/);
    visitClinic(s,'campus');
    assert.match(lifeView(s),/近期健康记录/);
    assert.match(lifeView(s),/暂无持续性病症记录/);
  } finally {setAppLanguage('en');}
  const history=lifeView(s);
  assert.match(history,/Campus health center/);
  assert.doesNotMatch(history,/校医院/);
});

test('crisis and leave show the applicable quote and recorded bill without double-counting',()=>{
  const s=fresh();
  openCrisis(s,'infection');
  assert.equal(hasLife(s),true);
  const urgent=lifeView(s);
  assert.match(urgent,/Estimated share \$620/);
  assert.doesNotMatch(urgent,/data-id="(?:agenda|wallet)"/);
  arrangeMedicalRecovery(s);
  const recovery=lifeView(s);
  assert.match(recovery,/Leave remaining · 4 weeks/);
  assert.equal(recovery.match(/\$240/g)?.length,1);
  assert.doesNotMatch(recovery,/data-id="(?:agenda|wallet)"|Estimated share/);
  s.leaveWeeks=.6;
  assert.match(lifeView(s),/Leave remaining · 3 workdays/);
});

test('calendar and shop hints are valid choices on their original turns and disappear when unavailable',()=>{
  const s=fresh();
  addCondition(s,'flu');
  for(const [activity,health,energy,stress,item] of [
    ['break',34,35,45,'bowl'],['nap',55,18,40,'bowl'],['support',100,100,81,'pool'],
  ]) {
    Object.assign(s.player.stats,{health,energy});
    s.player.hidden.stress=stress;
    const page=lifeView(s);
    assert.ok(page.includes('data-id="agenda" data-suggestion="'+activity+'"'));
    assert.ok(page.includes('data-id="wallet" data-suggestion="'+item+'"'));
    const plan=setPlan(s,{...nextOpen(s,{soonest:true}),turn:planToken(s),id:activity});
    assert.equal(plan.journey.agenda.at(-1).id,activity);
    const paid=purchase(s,{turn:shelf(s).turn,id:item});
    assert.equal(paid.journey.purchases.at(-1).id,item);
    assert.doesNotMatch(lifeView(paid),/data-id="wallet"/);
  }
  s.milestones.defense='pass';
  assert.doesNotMatch(lifeView(s),/data-id="(?:agenda|wallet)"/);
});

test('unopened decision screens never leak diagnostics, pending costs or quick actions',()=>{
  const s=fresh();
  addCondition(s,'back');
  s.bills=[{amount:657,due:3}];
  assert.doesNotMatch(lifeView(s),/657/);
  s.story.mail={letters:[{id:'p',attempt:1}],open:false};
  const page=lifeView(s);
  assert.match(page,/Open the decision letter/);
  assert.doesNotMatch(page,/health|pain|journey-extra-link|\d/i);
  s.player.stats.health=1;
  s.projects=[{id:'p',status:'Accepted',title:'Private article'}];
  assert.equal(lifeView(s),page);
});
