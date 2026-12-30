import test from 'node:test';
import assert from 'node:assert/strict';
import { events } from '../src/data/events.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { ink, kicker, voice } from '../src/ui/voices.js';

test('every event has a channel, a name and a non-colour indicator in each language',()=>{
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    for(const event of events) {
      const scene={kind:'event',key:event.id};
      const role=voice(scene);
      assert.ok(role,event.id);
      if(event.category==='advisor') assert.equal(role,'advisor',event.id);
      const label=kicker(scene,'');
      assert.match(label,/<svg/);
      assert.match(label,lang==='en'?/<\/svg>[A-Z]/u:/<\/svg>\p{Script=Han}/u);
    }
  }
  assert.equal(voice({kind:'labLoop'}),'advisor');
  assert.equal(voice({kind:'friday'}),'friend');
  assert.equal(voice({kind:'paper'}),'paper');
});

test('one line can pick out an advisor, a labmate, honest costs and inverted stats without interpreting HTML',()=>{
  const s={advisor:{name:'Prof. Smith'},labmates:[{name:'Ada Foxton'}],peers:[{name:'Hope Rice'}]};
  setAppLanguage('zh');
  const text=ink('Smith 老师请 Ada 吃饭，花了 $36。压力 −4，精力 −2。<img>',s);
  assert.match(text,/ink-advisor">Smith 老师</);
  assert.match(text,/ink-friend">Ada</);
  assert.match(text,/ink-money">\$36</);
  assert.match(text,/ink-gain">−4</);
  assert.match(text,/ink-cost">−2</);
  assert.doesNotMatch(text,/<img>/);
  assert.match(text,/&lt;img&gt;/);
  setAppLanguage('en');
  const en=ink('Ada called Prof. Smith. Hope +3, energy −2, rent −$55. 12 months.',s);
  assert.match(en,/ink-advisor">Prof\. Smith</);
  assert.match(en,/ink-cost">−\$55</);
  assert.match(en,/ink-time">12 months</);
  assert.doesNotMatch(en,/ink-friend">Hope</);
});
