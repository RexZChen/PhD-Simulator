import test from 'node:test';
import assert from 'node:assert/strict';
import { givenName } from '../src/i18n/people.js';
import { topics } from '../src/data/catalog.js';
import { extras,weekends } from '../src/data/degree.js';
import { interviewQuestions } from '../src/data/threads.js';
import { fridays } from '../src/data/story.js';
import { createProject, projectTitle } from '../src/engine/paper.js';
import { eventText, templateById } from '../src/engine/events.js';
import { firstName, fill } from '../src/engine/state.js';
import { setAppLanguage } from '../src/i18n/apply.js';
import { chapterView,historyTitle } from '../src/ui/chapter.js';
import { envelopeView,labView,openedMail,responseLine } from '../src/ui/lab-scenes.js';
import { paperTitle } from '../src/ui/reader-text.js';
import { money } from '../src/ui/helpers.js';
import { readUntil, start } from './reader-helpers.js';

const han=/[\u3400-\u9fff]/;

test('all generated papers and numbered sequels localize without renaming the stored manuscript',()=>{
  try {
    setAppLanguage('zh');
    const names=new Set();
    for(const topic of [...Object.keys(topics),'side']) {
      const state={rng:7,projects:[],degreeEdition:21};
      const next=()=>projectTitle(state,topic,topic==='side'?'side':'main');
      for(let i=0;i<(topic==='side'?7:8);i++) {
        const title=next();
        state.projects.push({title});
        assert.match(paperTitle(title),han,title);
        names.add(paperTitle(title));
      }
      const numbered=next();
      assert.match(numbered,/ · Study \d+$/);
      assert.match(paperTitle(numbered),/ · 研究 \d+$/);
      setAppLanguage('en');
      assert.equal(paperTitle(numbered),numbered);
      for(const {title} of state.projects) assert.equal(paperTitle(title),title);
      setAppLanguage('zh');
    }
    assert.equal(names.size,55);
    for(const custom of ['Save','Save · Study 9','toString','我的研究']) assert.equal(paperTitle(custom),custom);
  } finally {setAppLanguage('en');}
});

for(const lang of ['en','zh']) {
  test('a public acceptance names the right student and venue even after work has moved on in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s=readUntil(1,'labLoop');
      const p=createProject(s);
      s.activeProjectId=p.id;
      p.targetVenue='NextConf';
      s.lastAcceptVenue='FirstConf';
      s.event='group_praise_public';
      const e=templateById[s.event];
      for(let i=0;i<e.text.length;i++) {
        s.eventVariant=i;
        const desk=eventText(s,e);
        const reader=chapterView(s,{kind:'event',key:e.id,info:e,options:e.choices});
        assert.ok(desk.includes(firstName(s.player.name)));
        assert.ok(reader.body.includes(givenName(s.player)));
        for(const text of [desk,reader.body]) {
          assert.match(text,/FirstConf/);
          assert.doesNotMatch(text,/NextConf|\{\w+\}/);
        }
      }
      s.event='mid_expertise';
      s.eventVariant=1;
      assert.ok(eventText(s,templateById[s.event]).includes(firstName(s.player.name)));
      assert.equal(fill(s,'{venue}'),'NextConf');
    } finally {setAppLanguage('en');}
  });

  test('compact events preserve every choice, fee and ending warning in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s=readUntil(1,'labLoop');
      const events=[
        'cs_reviewer3','cs_two_seconds','cs_annual_review','fund_biosketch_reformat','fund_encouraged_to_resubmit',
        'cage_warlord_second_drawer','cage_warlord_memorial_lecture','cage_ghost_folder','cage_empire_cleared_desk',
        'advisor_industry','advisor_dies','next_project','fired_after','export_control','opt_countdown','removal_hearing','perpetual',
      ];
      for(const id of events) {
        const e=templateById[id];
        s.event=id;
        const variants=Array.isArray(e.text)?e.text.length:1;
        const bodies=new Set();
        for(let i=0;i<variants;i++) {
          s.eventVariant=i;
          const view=chapterView(s,{kind:'event',key:id,info:e,options:e.choices});
          assert.ok(view.body.length<=(lang==='zh'?100:200),id);
          assert.doesNotMatch(JSON.stringify(view),/undefined|NaN|\{\w+\}/,id);
          assert.deepEqual(Object.keys(view.labels).sort(),e.choices.map(c=>c.id).sort());
          bodies.add(view.body);
          for(const c of e.choices) {
            const [label,hint]=view.labels[c.id];
            assert.ok(label && label.length<=(lang==='zh'?22:48),id);
            if(c.effects?.money<0) assert.ok(hint.includes(money(c.effects.money)),id);
            if(c.ending || c.endingOnFail) assert.match(hint,lang==='zh'?han:/[A-Za-z]/,id);
          }
        }
        assert.equal(bodies.size,variants,id);
      }
    } finally {setAppLanguage('en');}
  });

  test('interview questions, choices and reactions fit a short exchange in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const zh=lang==='zh';
      const check=(text,limit)=>{
        assert.ok(text && text.length<=limit,text);
        if(zh) assert.match(text,han);
      };
      assert.equal(new Set(interviewQuestions.map(q=>q.them)).size,interviewQuestions.length);
      for(const q of interviewQuestions) {
        check(q.them,zh?40:100);
        assert.equal(new Set(q.options.map(o=>o.label)).size,q.options.length);
        for(const o of q.options) {
          check(o.label,zh?22:54);
          check(o.goodReply,zh?54:132);
          if(o.check) check(o.badReply,zh?54:132);
        }
      }
    } finally {setAppLanguage('en');}
  });

  test('sealed previews rotate on opening, never on a rerender or on the hidden result in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const state=start(1);
      const file={venue:'ICLeaRn',outcome:'Desk Reject'};
      const project={title:'One Step Per Charge'};
      const mail=()=>envelopeView(state,[{file,project,attempt:1}]);
      const rng=state.rng,titles=new Set();
      for(let i=0;i<12;i++) {
        const a=mail();
        file.outcome='Award nomination';
        assert.deepEqual(mail(),a);
        file.outcome='Desk Reject';
        assert.deepEqual(mail(),a);
        assert.doesNotMatch(a.body,/Reject|Award|Accept|拒稿|获奖|录用/);
        titles.add(a.title);
        state.journey.pages.push({kind:'paper'});
      }
      assert.equal(titles.size,12);
      assert.equal(state.rng,rng);
    } finally {setAppLanguage('en');}
  });

  test('an unsigned defense target stays out of lab scenes and paper receipts in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s=start(1);
      s.journey.highlights=true;
      const view=need=>labView(s,{gate:{have:0,need}});
      const mail=target=>openedMail(s,{papers:4,accepted:1,target,value:1},{outcome:'Accept',venue:'ICLeaRn'});
      assert.deepEqual(view(4),view(6));
      assert.equal(mail(5),mail(6));
      const first=mail(5);
      s.journey.pages.push({kind:'defenseTalk',key:'deal',result:'signed',choice:'agree',value:5});
      assert.equal(mail(5),first);
      assert.match(view(5).body,/5/);
    } finally {setAppLanguage('en');}
  });

  test('Friday headlines follow the previous lunch and keep the original time in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s={program:{name:'University'},story:{route:'topic',choices:[]}};
      const seen=new Set();
      for(const [i,info] of fridays.entries()) {
        const page={kind:'friday',key:'friday'+i};
        const draw=()=>chapterView(s,{...page,info,options:info.options.map((detail,id)=>({id,detail}))});
        const v=draw();
        assert.match(v.kicker,/12:04/);
        seen.add(v.title);
        if(i>0) {
          s.story.choices[i-1]=1;
          assert.notEqual(draw().title,v.title);
          s.story.choices[i-1]=0;
        }
        s.story.choices.push(0);
        assert.ok(historyTitle(s,page).includes(v.title));
      }
      assert.equal(seen.size,fridays.length);
    } finally {setAppLanguage('en');}
  });

  test('choosing the same review response still leaves distinct, stable journal lines in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const pages=[],s={journey:{pages}};
      const notes=[];
      for(let start=1;start<=3;start++) {
        const p={kind:'review',choice:'careful',start};
        pages.push(p);
        notes.push(responseLine(s,p));
      }
      assert.equal(new Set(notes).size,pages.length);
      assert.deepEqual(pages.map(p=>responseLine(s,p)),notes);
    } finally {setAppLanguage('en');}
  });

  test('each term has its own invitation, with consistent choices and a matching journal entry in '+lang,()=>{
    try {
      setAppLanguage(lang);
      const s=start(1);
      const before=structuredClone(s),titles=new Set(),prompts=new Set();
      for(const [i,activity] of extras.entries()) {
        const view=chapterView(s,{kind:'term',info:{i}});
        assert.equal(view.title,historyTitle(s,{kind:'term',value:i}));
        assert.deepEqual(Object.keys(view.labels),[activity,'sprint',weekends[i]]);
        for(const [action,hint] of Object.values(view.labels)) assert.ok(action && hint);
        assert.match(view.labels.sprint[1],/−9/);
        titles.add(view.title);
        prompts.add(view.body);
      }
      assert.equal(titles.size,extras.length);
      assert.equal(prompts.size,extras.length);
      assert.deepEqual(s,before);
    } finally {setAppLanguage('en');}
  });
}

test('all event variants name distinct actions and keep the same choices in both languages',()=>{
  const s=readUntil(1,'labLoop');
  const actions=()=>Object.values(templateById).map(e=>[e.id,e.choices.map(c=>c.id)]);
  const original=actions();
  try {
    for(const lang of ['en','zh']) {
      setAppLanguage(lang);
      assert.deepEqual(actions(),original);
      for(const e of Object.values(templateById)) {
        s.event=e.id;
        const cast=e.actor?.type==='peer'?s.peers:s.labmates;
        s.eventActor=e.actor?{type:e.actor.type,id:cast.at(-1)?.id}:null;
        const variants=Array.isArray(e.text)?e.text.length:1;
        for(let i=0;i<variants;i++) {
          s.eventVariant=i;
          const {title,body,labels}=chapterView(s,{kind:'event',key:e.id,info:e,options:e.choices});
          const ref=lang+'/'+e.id+'/'+i;
          assert.doesNotMatch(JSON.stringify([title,body,labels]),/undefined|NaN|\[object Object\]|\{\w+\}/,ref);
          const seen=new Set();
          for(const choice of e.choices) {
            const value=labels[choice.id];
            // Some buttons have a second line of detail. Read the entire
            // action in either form, including plain string labels.
            const label=Array.isArray(value)?value[0]:value;
            assert.match(label,lang==='zh'?han:/\S/,ref+'/'+choice.id);
            assert.ok(!seen.has(label.trim()),ref+' repeats '+label);
            seen.add(label.trim());
          }
        }
      }
    }
  } finally {setAppLanguage('en');}
  assert.deepEqual(actions(),original);
});
