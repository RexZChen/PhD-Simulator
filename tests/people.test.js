import test from 'node:test';
import assert from 'node:assert/strict';
import { firstNames,surnames,castSurnames } from '../src/data/names.js';
import { keynotes } from '../src/i18n/zh/people.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { castHighlights,castText,castTranslator,givenName,familyName,personName,playerName } from '../src/i18n/people.js';
import { chapterView,consequence } from '../src/ui/chapter.js';
import { prof } from '../src/ui/reader-text.js';
import { ink } from '../src/ui/voices.js';
import { createRun,drawApplicant } from '../src/engine/state.js';
import { prepareRun } from '../src/engine/game.js';
import { newJourney } from '../src/engine/journey.js';
import { readUntil,scene,pick } from './reader-helpers.js';
import { tableGuest } from '../src/data/story.js';

const zh=fn=>()=>{
  try { setAppLanguage('zh');fn(); }
  finally { setAppLanguage('en'); }
};

test('every first name and both generations of surnames have distinct short Chinese readings',zh(()=>{
  const allLast=[...new Set([...surnames,...castSurnames])];
  for(const [pool,read] of [[firstNames,givenName],[allLast,familyName]]) {
    const labels=pool.map(read);
    for(const name of labels) assert.match(name,/^\p{Script=Han}{2,6}$/u,name);
    assert.equal(new Set(labels).size,pool.length);
  }
  for(const name of Object.keys(keynotes)) {
    assert.equal(personName(name),givenName(name)+'·'+familyName(name));
    assert.equal(personName('Prof. '+name),personName(name)+'教授');
  }
  assert.equal(personName('Anaïs Ibarra-Kane'),'安娜伊思·伊巴拉凯恩');
  assert.equal(personName({name:'Jasper Ravensworth'}),'贾思博·雷文思');
  assert.equal(personName('Prof. Featherstone'),'费思通教授');
  assert.equal(prof('Prof. Featherstone'),'费思通老师');
  assert.equal(personName('Avery Newname'),'Avery Newname');
  assert.equal(personName('toString'),'toString');
}));

test('ordinary words, an editable paper title, addresses and institutions are outside the cast',zh(()=>{
  const player={name:'Will'};
  const s={player,namesUsed:['Dev Bellhaven','Cosima Juniper','Jasper Granville','Anaïs Ibarra-Kane'],
    projects:[{title:'Cosima and Dev'}],contacts:[{name:'Jules Page'},{name:'June Sato'},{name:'Eden West'}]};
  const display=castTranslator(s);
  for(const text of ['Hope +20 · May · June · July · Will · Summer · Page 1 of 3 · West Campus','Prof. Unknown',
    'Juniper Bay University · First Juniper University · Juniper Valley College','Granville Island market',
    'Dev Tools · Dev Mode · Bellhaven Laboratories','Cosima and Dev','Cosima@test.edu · https://site.test/Jasper',
    'Jasper2 · Ada · https://Dev.io · @Cosima · #Jasper · DevOps · iJasper · Jasper_Cosima · Jasper.pdf']) {
    assert.equal(display(text),text);
  }
  assert.equal(display('问问 Cosima 能不能去？'), '问问柯思码能不能去？');
  assert.equal(display('Prof. Page 和 June Sato'), '佩几教授和朱恩·佐藤');
  assert.equal(display('Anaïs Ibarra-Kane，Ibarra-Kane 博士'), '安娜伊思·伊巴拉凯恩，伊巴拉凯恩博士');
  const label=display('Jasper Granville / Dev Bellhaven / Cosima Juniper / Anaïs');
  assert.doesNotMatch(label,/[A-Za-z]/);
  assert.equal(display(label),label);
  assert.equal(display(null),null);
}));

test('a typed name that looks like a generated name keeps its spelling and markup is escaped once',zh(()=>{
  for(const name of ['Cosima','Jasper Ravensworth','Anaïs Ibarra-Kane','Prof. Page','<img>Ada<img>','[Jasper].*?','马 Cosima 拉']) {
    const s=createRun(2,{name});
    s.peers=[{name:'Cosima Yarrow'},{name:'Jasper Ravensworth'},{name:'Ada Ibarra-Kane'}];
    assert.equal(playerName(s),name);
    assert.equal(castText(s,'学生：'+name+'。'),'学生：'+name+'。');
    s.originalForm={name};
    s.namesUsed.unshift(name);
    assert.equal(playerName(s),name);
    assert.equal(castText(s,name),name);
  }
  const s={player:{name:'学生'},peers:[{name:'Cosima Yarrow'}],advisor:{name:'Anwen Ravensworth'}};
  const html=ink('Cosima 问 Ravensworth 老师 <img>。',s);
  assert.match(html,/ink-friend">柯思码<\/strong>问/);
  assert.match(html,/ink-advisor">雷文思老师<\/strong>/);
  assert.match(html,/&lt;img&gt;/);
  assert.doesNotMatch(html,/<img>|&amp;lt;/);
}));

test('role colors follow a mixed conversation, never a substring, a title or a custom name',zh(()=>{
  const s={player:{name:'Hope Rice'},advisor:{name:'Ada Featherstone'},
    peers:[{name:'Cosima Yarrow'},{name:'Dev Bellhaven'}],committee:['Prof. Jasper Ravensworth'],
    contacts:[{name:'June Sato',kind:'prof'},{name:'Jules Page',kind:'prof'}],
    projects:[{title:'Cosima and Dev'}],journey:{objectives:true}};
  const example='Cosima 问 Prof. Featherstone，Jasper Ravensworth 给老莫回了信。';
  const html=ink(example,s);
  assert.match(html,/ink-friend">柯思码</);
  assert.match(html,/ink-advisor">费思通教授</);
  assert.match(html,/ink-office">贾思博·雷文思</);
  assert.match(html,/ink-home">老莫</);
  assert.equal((html.match(/<strong/g)||[]).length,4);
  assert.doesNotMatch(html,/<strong[^>]*>[^<]*<strong/);
  assert.match(ink('爸妈和委员会都在等。',s),/ink-home">爸妈<.*ink-office">委员会</);
  const text='Hope Rice · May · Summer · Page 1 · June · West · Dev Tools · #Cosima · Dev@uni.edu · Cosima and Dev';
  assert.equal(ink(text,s),text);
  setAppLanguage('en');
  const en='Cosima told Prof. Featherstone. Jasper Ravensworth told Mo.';
  const tags=castHighlights(s)(en);
  assert.deepEqual(tags.map(t=>t.role),['friend','advisor','office','home']);
  assert.deepEqual(tags.map(t=>en.slice(t.start,t.end)),['Cosima','Prof. Featherstone','Jasper Ravensworth','Mo']);
  assert.equal(ink(text,s),text);
  assert.match(ink('My family spoke to the committee.',s),/ink-home">family<.*ink-office">committee</);
  // A change of lab can update the roster on the same desktop object.
  s.advisor={name:'Jasper Ravensworth'};
  s.formerAdvisors=['Ada Featherstone'];
  assert.deepEqual(castHighlights(s)(en).map(t=>t.role),['friend','advisor','advisor','home']);
  assert.equal(ink('Visit https://lab.test/Cosima and ask DevOps.',s),'Visit https://lab.test/Cosima and ask DevOps.');
}));

test('the drawn applicant, referees, interview host, lunch friend and DM share the run’s identities',zh(()=>{
  const intro=newJourney(prepareRun(drawApplicant(1)));
  const writer=readUntil(intro,'writer');
  const trigger=scene(writer).options[0];
  const filed=pick(writer,trigger.id);
  const call=readUntil(filed,'interview');
  const lunch=readUntil(call,'friday0');
  const friend=tableGuest(lunch),advisor=lunch.advisor;
  const after=pick(lunch,'0');
  const dm=after.chatMessages.findLast(x=>x.friday);
  const states=[intro,writer,filed,call,lunch,after];
  const before=JSON.stringify(states);
  const view=s=>chapterView(s,scene(s));
  for(const lang of ['zh','en','zh']) {
    setAppLanguage(lang);
    assert.equal(view(intro).title,playerName(intro));
    assert.equal(view(intro).title===intro.player.name,lang==='en');
    assert.ok(view(writer).labels[trigger.id][0].includes(familyName(trigger.detail)));
    assert.ok(consequence(filed,filed.journey.pages.at(-1)).includes(familyName(trigger.detail)));
    const host=call.advisors.find(a=>a.id===scene(call).info.app.poiId);
    assert.ok(view(call).title.includes(personName(host)));
    const body=view(lunch).body;
    assert.ok(body.includes(givenName(friend)) && body.includes(familyName(advisor)));
    assert.equal(dm.senderId,friend.id);
    assert.equal(castText(after,dm.sender),personName(friend));
    assert.equal(JSON.stringify(states),before);
  }
}));
