import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, start } from './reader-helpers.js';
import { tables, tableKeys } from '../src/data/roots.js';
import { tableScene, playTable, holidayPlan, localBreak, attendOnline } from '../src/engine/roots.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { tableView, homecomingView, tableMemory } from '../src/ui/roots.js';

const template=readUntil(start(1,'quick'),'lab1');
function student(key) {
  const s=structuredClone(template);
  Object.assign(s.journey,{objectives:true,highlights:true,replayable:false});
  Object.assign(s,{month:13,seed:key==='moon'?2:1});
  Object.assign(s.player.profile,{tradition:['moon','reunion'].includes(key)?'lunar':key,international:false,household:'alone'});
  assert.equal(tableScene(s).key,key);
  return s;
}
function play(s,choice) {
  const {kind,key}=tableScene(s);
  const p={kind,key,choice,month:s.month};
  playTable(s,p);
  s.journey.pages.push(p);
  return p;
}

test('every keepsake has distinct bilingual receipts for the first choice, the return and both kinds of call',()=>{
  const text=[new Set(),new Set()];
  for(const key of tableKeys) {
    for(const choice of ['share','save','send','visit','short','video','farVideo']) {
      const s=student(key);
      const first=play(s,['share','save'].includes(choice)?choice:'send');
      const p=['share','save','send'].includes(choice)?first:{kind:'holiday',choice};
      if(first!==p) {
        s.month=28;
        s.player.profile.international=choice==='farVideo';
        const plan=holidayPlan(s);
        if(['video','farVideo'].includes(choice)) {
          p.choice='video';
          attendOnline(s,p,plan);
        } else localBreak(s,p,plan);
        s.journey.pages.push(p);
      }
      const pair=s.history[p.note].i18n.pair;
      assert.match(pair[0],/[A-Za-z]/);
      assert.match(pair[1],/[\u4e00-\u9fff]/);
      for(const [i,t] of pair.entries()) {
        assert.doesNotMatch(t,/[{}]|undefined|NaN|学长姐/);
        assert.ok(t.length<=[132,54][i],'Receipt clipped before the punch line: '+t);
        assert.ok(!text[i].has(t),key+' '+choice+' '+t);
        text[i].add(t);
      }
      for(const [i,lang] of ['en','zh'].entries()) {
        setAppLanguage(lang);
        if(first===p) {
          assert.equal(tableMemory(s),undefined);
          s.journey.phone.actions.push({id:'keepsake'});
          assert.equal(tableMemory(s).body,tables[key].letter[i]);
          s.journey.phone.actions.pop();
        } else assert.equal(tableMemory(s).body,tables[key][p.choice==='video'?'screen':'finish'][i]);
      }
    }
    const alone=student(key);
    alone.peers=[];
    const share=play(alone,'share');
    assert.match(alone.history[share.note].i18n.pair[1],/邻居/);
  }
  setAppLanguage('en');
});

test('the first invitation previews only the available draft, readiness, health and energy points',()=>{
  setAppLanguage('en');
  const hint=(s,id='save')=>tableView(s,tableScene(s)).labels[id][1];
  const write=student('potluck');
  write.activeProjectId='draft';
  const project={id:'draft',kind:'main',status:'Drafting',draft:98.1};
  write.projects.push(project);
  write.player.stats.energy=2.2;
  assert.equal(hint(write),'Draft +2 · Energy −2');
  play(write,'save');
  assert.equal(project.draft,100);
  assert.equal(write.player.stats.energy,0);
  const prep=student('call');
  prep.readiness=96;
  prep.player.stats.energy=6;
  assert.equal(hint(prep),'Readiness +4 · Energy −5');
  play(prep,'save');
  assert.equal(prep.readiness,100);
  for(const key of ['choir','shabbat','solo']) {
    const s=student(key);
    Object.assign(s.player.stats,{health:99,energy:97});
    assert.equal(hint(s),'Health +1 · Energy +3');
    setAppLanguage('zh');
    assert.equal(hint(s),'健康 +1 · 精力 +3');
    s.player.stats.health=100;
    assert.equal(hint(s),'精力 +3');
    s.player.stats.energy=100;
    assert.doesNotMatch(hint(s),/[+−]/);
    play(s,'save');
    setAppLanguage('en');
  }
});

test('cash, a shift, calendar prep and a trip on credit all match the price quoted',()=>{
  setAppLanguage('en');
  for(const [cash,prep,expected,energy] of [[17,false,16,4],[12,false,0,10],[0,true,0,4]]) {
    const s=student('iftar');
    Object.assign(s.player.stats,{money:cash,energy:30});
    if(prep) s.journey.agenda=[{id:'iftar',result:'done'}];
    const hint=tableView(s,tableScene(s)).labels.share[1];
    assert.ok(hint.includes((expected || prep)?'$'+expected:tables.iftar.trade[0]));
    assert.ok(hint.includes('Energy −'+energy));
    const first=play(s,'share');
    assert.equal(first.paid,expected);
    assert.equal(s.player.stats.money,cash-expected);
    assert.equal(s.player.stats.energy,30-energy);
    const plan=holidayPlan(s);
    s.player.stats.energy=99;
    s.readiness=98;
    const {labels}=homecomingView(s,{plan});
    const shortfall=plan.cost-s.player.stats.money;
    assert.ok(labels.visit[1].includes('$'+shortfall+' on credit'));
    assert.ok(labels.visit[1].includes('Energy +1'));
    assert.equal(labels.stay[1],'Readiness +2 · Energy −5');
    const before=s.debt || 0;
    localBreak(s,{choice:'visit'},plan);
    assert.equal(s.debt-before,shortfall);
    assert.equal(s.player.stats.energy,100);
  }
});
