import test from 'node:test';
import assert from 'node:assert/strict';
import { scratchArea,scratchStrip } from '../src/ui/scratch.js';
import { actionCut,pageCut,reactionCut } from '../src/ui/cut-ins.js';
import { cutIn } from '../src/ui/cut-in-art.js';
import { firstPaper } from './proof-path.js';
import { paint } from '../src/ui/pixel-campus.js';
import { setAppLanguage } from '../src/i18n/apply.js';

test('coverage follows the coin, so a held pointer cannot unlock a decision',()=>{
  const area=scratchArea();
  const dot=area(.3,.5,.1,.31);
  assert.ok(dot>0 && dot<.12);
  for(let i=0;i<60;i++) assert.equal(area(.3,.5,.1,.31),dot);
  let progress=dot;
  for(let i=20;i<=90;i+=2){
    const next=area(i/100,.5,.1,.31);
    assert.ok(next>=progress && next<=1);
    progress=next;
  }
  assert.ok(progress>.5);
  assert.equal(area(.3,.5,.1,.31),progress);
});

test('the sealed surface is the same for every verdict, even in another language',()=>{
  const yes={file:{venue:'<Demo>',outcome:'Award nomination'}};
  const no={file:{venue:'<Demo>',outcome:'Phase-One Reject'}};
  for(const lang of ['en','zh']) {
    setAppLanguage(lang);
    const html=scratchStrip([yes,no],'<button>↗</button>');
    assert.equal(html,scratchStrip([no,yes],'<button>↗</button>'));
    assert.equal(scratchStrip([no],''),scratchStrip([yes],''));
    assert.match(html,/1 \/ 2 · &lt;Demo&gt;/);
    assert.doesNotMatch(html,/Award|Reject|拒稿|录用|提名|<Demo>/);
    assert.match(html,lang==='en'?/Drag, tap, or press Enter/:/划动、点按，也可以按回车/);
  }
  setAppLanguage('en');
  for(const outcome of ['Reject','Phase-One Reject','Desk Reject']) assert.equal(reactionCut({outcome}),'reject');
  for(const outcome of ['Oral','Spotlight']) assert.equal(reactionCut({outcome}),'talk');
  assert.equal(reactionCut({outcome:'Accept'}),'accept');
  assert.equal(reactionCut(yes.file),'prize');
});

test('cutaways follow the receipts, not an unconfirmed venue, booking or interrupted shift',()=>{
  const {submit,proof,paper}=firstPaper();
  assert.equal(pageCut(proof.s,proof.next),undefined);
  assert.equal(pageCut(submit.s,submit.next),'submit');
  assert.equal(pageCut(submit.next,submit.next),undefined);
  assert.equal(pageCut(paper.s,paper.next),undefined);
  const event={id:'shift',source:'result',result:'done',changes:[{key:'money',n:40}]};
  assert.equal(actionCut(event),'pay');
  assert.equal(actionCut({...event,source:'plan'}),undefined);
  assert.equal(actionCut({...event,result:'lost'}),undefined);
  assert.equal(actionCut({...event,changes:[{key:'money',n:-60}]}),undefined);
  assert.equal(actionCut({source:'purchase',id:'bowl'}),'bowl');
  assert.equal(actionCut({source:'action',id:'coffee'}),'coffee');
  assert.equal(actionCut({source:'class',variant:6,tired:true}),'doze');
  assert.equal(actionCut({source:'class',variant:6,tired:false}),undefined);
  const meeting={source:'fixed',id:'advisor',variant:4};
  assert.equal(actionCut(meeting,{relationship:{trust:30,satisfaction:45}}),'nervous');
  assert.equal(actionCut(meeting,{relationship:{trust:80,satisfaction:76}}),undefined);
});

test('comic inserts stay deterministic and restore the camera transform',()=>{
  const s={player:{name:'Mina'},seed:892};
  const before=structuredClone(s);
  function frame(kind,t) {
    let count=0,hash=0,stack=0;
    const ctx={
      save:()=>stack++,restore:()=>stack--,
      fillRect(x,y,w,h){
        assert.ok([x,y,w,h].every(Number.isFinite));
        hash=(hash*31+x+y*179+w*271+h*2723)>>>0;
        count++;
      },
      translate(){},scale(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},clip(){},
      createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    };
    cutIn(paint({getContext:()=>ctx},s.seed),s,kind,t);
    assert.equal(stack,0);
    return {count,hash};
  }
  const styles=['stamp','submit','fees','pay','nap','bowl','coffee','compute','reject','accept','prize','talk','nervous','doze'];
  const frames=new Set();
  for(const kind of styles) {
    const peak=frame(kind,.57);
    assert.ok(peak.count>100);
    frames.add(peak.hash);
    assert.deepEqual(frame(kind,.57),peak);
    assert.notEqual(frame(kind,.38).hash,peak.hash);
    assert.equal(frame(kind,1).count,0);
  }
  assert.equal(frames.size,styles.length);
  assert.deepEqual(s,before);
});
