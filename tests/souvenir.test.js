import test from 'node:test';
import assert from 'node:assert/strict';
import { drawApplicant, finish } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { enterJourney, journeyMoment, choosePage } from '../src/engine/journey.js';
import { schools } from '../src/data/catalog.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { downloadSouvenir, souvenirCanvas, souvenirDetails } from '../src/ui/souvenir.js';

const start=seed=>enterJourney(prepareRun(drawApplicant(seed)));

test('a live game has no printable postcard and cannot trigger a download',()=>{
  const s=start(1);
  assert.equal(souvenirDetails(s),null);
  assert.equal(souvenirCanvas(s),null);
  assert.equal(downloadSouvenir(s),null);
});

test('the application postcard follows both admission cycles and remembers the waitlist reversal',()=>{
  let s=start(131);
  for(let i=0;i<40 && s.phase!=='ending';i++) s=choosePage(s,journeyMoment(s).options[0].id);
  const original=structuredClone(s);
  const card=souvenirDetails(s);
  assert.equal(card.name,s.player.name);
  assert.equal(card.title,s.ending.title);
  assert.equal(card.start,'2027.10');
  assert.equal(card.end,'2029.04');
  assert.deepEqual(card.stats.map(([value])=>value),[2,12,1]);
  assert.match(card.lines[0],/fourteen minutes/);
  try {
    setAppLanguage('zh');
    const zh=souvenirDetails(s);
    assert.equal(zh.title,s.ending.pairs.title[1]);
    assert.match(zh.lines[0],/十四分钟/);
    assert.equal(zh.seal,'存档');
  } finally {setAppLanguage('en');}
  assert.deepEqual(s,original);
});

test('defense memories, earned objects and the actual diploma print without custom names or private notes',()=>{
  const s=start(13);
  s.program=schools[0];
  s.month=56;
  s.milestones.graduated=true;
  s.drawn=false;
  s.player.name='Private Test Person';
  s.originalForm={name:s.player.name};
  s.journey.pages.push({kind:'term',choice:'movie',result:'clash',key:'term0'});
  s.history.push({text:'Private note from an imported run'});
  finish(s,'phd_postdoc','Postdoctoral Researcher','Private test epilogue');
  assert.doesNotMatch(souvenirDetails(s).trace,/Film/);
  s.journey.pages.push({kind:'interrupt',key:'term0',result:'kept'});
  for(const [choice,word] of [['eat',/cake/],['rest',/rest/],['list',/list/]]) {
    s.journey.pages.push({kind:'photoExit',choice});
    const card=souvenirDetails(s);
    assert.doesNotMatch(JSON.stringify(card),/Private/);
    assert.equal(card.seal,'Ph.D.');
    assert.match(card.trace,/Film stub/);
    assert.match(card.lines[0],word);
  }
  try {
    setAppLanguage('zh');
    assert.match(souvenirDetails(s).title,/博士后/);
  } finally {setAppLanguage('en');}
});
