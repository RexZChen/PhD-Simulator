import test from 'node:test';
import assert from 'node:assert/strict';
import { readUntil, pick, start } from './reader-helpers.js';
import { transitionGallery } from '../src/ui/transitions.js';

const unlocks=s=>[...transitionGallery(s).matchAll(/data-id="(\w+)"/g)].map(m=>m[1]);

test('the journal unlocks a film for known decisions only and shows no previews of later milestones',()=>{
  const s=start(11,'quick');
  Object.assign(s.journey,{objectives:true,highlights:true});
  assert.equal(transitionGallery(s),'');
  const letter=readUntil(s,'paper');
  assert.equal(letter.counts.accepted,1);
  assert.deepEqual(unlocks(letter),['arrival']);
  const opened=pick(letter,'open');
  const copy=structuredClone(opened);
  assert.deepEqual(unlocks(opened),['arrival','night']);
  assert.deepEqual(opened,copy);
  const passed=readUntil(opened,'photoExit');
  assert.deepEqual(unlocks(passed),['arrival','night','plan','door']);
});

test('the gallery follows the actual proposal and vote, including a rejected-paper discussion and an extra commitment',()=>{
  const s={journey:{pages:[
    {kind:'offer',choice:'wait',ref:'undecided'},
    {kind:'prelimPrep',key:'rejected'},
    {kind:'exam',key:'proposal',ref:'fail',target:3},
    {kind:'exam',key:'proposal',ref:'pass',target:4},
    {kind:'exam',key:'defense',ref:'denied'},
  ]}};
  assert.deepEqual(unlocks(s),['huddle','encore']);
  s.journey.pages.push({kind:'corridor',ref:'pass'});
  assert.deepEqual(unlocks(s),['huddle','encore','door']);
  s.journey.pages.length=1;
  assert.equal(transitionGallery(s),'');
});
