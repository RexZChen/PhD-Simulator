import test from 'node:test';
import assert from 'node:assert/strict';
import { familyName,givenName } from '../src/i18n/people.js';
import { pick, readUntil, scene, start } from './reader-helpers.js';
import { chapterView, consequence } from '../src/ui/chapter.js';
import { termView } from '../src/ui/term-scenes.js';
import { buddy, outingFor } from '../src/engine/buddy.js';
import { firstName } from '../src/engine/state.js';
import { invitations } from '../src/data/buddy.js';
import { fridays,fridayEnding,tableGuest } from '../src/data/story.js';
import { topics } from '../src/data/catalog.js';
import { loadLanguage } from '../src/i18n/index.js';
import { setAppLanguage } from '../src/i18n/apply.js';

await loadLanguage('zh');
const lunch=readUntil(start(1,'quick'),'friday0');

test('a chat can introduce a lunch partner, but the speaker must be on campus',()=>{
  const [a,b]=lunch.peers;
  const s={program:lunch.program,peers:[a,{...b}],chatMessages:[{senderId:b.id,buddy:{}}],story:{}};
  assert.equal(tableGuest(s).id,b.id);
  s.peers[1].schoolId='old campus';
  assert.equal(tableGuest(s).id,a.id);
  s.peers[1].schoolId=lunch.program.id;
  s.peers[1].status='remote';
  assert.equal(tableGuest(s).id,a.id);
  s.peers[1].status='active';
  s.story.tablePeer=a.id;
  assert.equal(tableGuest(s).id,a.id);
});

test('all twelve invitations have specific outcomes and keep their original price',()=>{
  const prices={walk:{energy:-2,health:2},talk:{energy:-1,hope:1},meal:{money:-8,energy:2},desk:{energy:-3,confidence:3}};
  const options=Object.keys(invitations);
  const actions=options.map(offer=>outingFor({buddy:{offer}}));
  for(const [i,offer] of options.entries()) assert.deepEqual(actions[i].effects,prices[invitations[offer][0]]);
  for(const lang of [0,1]) for(const key of ['label','stayed']) {
    const lines=actions.map(a=>a[key][lang]);
    assert.ok(lines.every(Boolean));
    assert.equal(new Set(lines).size,options.length);
  }
});

for(const lang of ['en','zh']) {
  test('the Friday lunch guest appears on both routes and follows up in the same DM in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const peer=buddy(lunch);
      for(const route of ['topic','rent']) {
        const s=structuredClone(lunch);
        s.story.route=route;
        const m=scene(s);
        const before=structuredClone(s);
        const view=chapterView(s,m);
        assert.ok(view.body.includes(givenName(peer)));
        assert.ok(view.body.includes(familyName(lunch.advisor)));
        assert.doesNotMatch(view.body,/someone|a chair|有人|椅子/i);
        assert.deepEqual(s,before);
        for(const choice of ['0','1']) {
          const next=pick(s,choice);
          assert.equal(next.story.tablePeer,peer.id);
          assert.equal(next.chatMessages.findLast(x=>x.friday).senderId,peer.id);
          assert.ok(fridays[1].text(next.story.choices,route==='rent',next)[lang==='zh'?1:0].includes(firstName(peer.name)));
        }
      }
      const endings=[0,1].map(last=>fridayEnding([0,0,0,0,last])[lang==='zh'?1:0]);
      assert.match(endings[0],/paycheck|工资/);
      assert.match(endings[1],/first-year|博一/);
    } finally {setAppLanguage('en');}
  });

  test('first lab meetings and their evidence differ by discipline, and the course choice explains GPA in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s=readUntil(lunch,'lab1');
      Object.assign(s.journey,{objectives:true,highlights:true,replayable:false});
      const course=()=>termView(s,{kind:'course'});
      assert.match(course().body,/3\.5/);
      assert.match(course().labels.class[1],/GPA/);
      assert.doesNotMatch(course().body,/\d+ points|修满/);
      const titles=new Set(),answers=new Set();
      for(const topic of Object.keys(topics)) {
        s.player.profile.topic=topic;
        const view=chapterView(s,scene(s));
        assert.match(view.body,/3\.5/);
        titles.add(view.title);
        const after=pick(s,'check');
        const note=consequence(after,after.journey.pages.find(x=>x.kind==='labLoop'));
        assert.ok(note);
        answers.add(note);
      }
      assert.equal(titles.size,Object.keys(topics).length);
      assert.equal(answers.size,titles.size);
      delete s.journey.objectives;
      assert.match(course().body,/points|修满/);
    } finally {setAppLanguage('en');}
  });
}
