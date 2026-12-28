import test from 'node:test';
import assert from 'node:assert/strict';
import { paintLabSlide,animateLabSlide } from '../src/ui/lab-slide.js';

const student={
  player:{name:'Mirembe Dunmore',profile:{topic:'ml'}},advisor:{name:'Prof. Maya Li'},
  labmates:[{id:'a',name:'Ada Bellingham',status:'active'}],month:1,
  counts:{accepted:0},projects:[],journey:{pages:[]},rng:3182,
};

function studio() {
  const commands=[],stack=[];
  let x=0,y=0,sign=1;
  const ctx={
    save(){stack.push([x,y,sign]);},restore(){[x,y,sign]=stack.pop();},
    translate(u,v){x+=u*sign;y+=v;},scale(k){sign*=k;},
  };
  const p={ctx,grad:(y,h,colors)=>colors,done(){
    assert.deepEqual(stack,[]);
    assert.deepEqual([x,y,sign],[0,0,1]);
    return commands;
  }};
  for(const name of ['type','light','slope','box','line','r','oval']) {
    p[name]=(u,v,...args)=>{
      assert.ok([u,v,...args].every(a=>typeof a!=='number' || Number.isFinite(a)));
      commands.push([name,x+u*sign,y+v,...args]);
    };
  }
  return p;
}
function paint(s=student,h=240) {
  const p=studio(),top=Math.max(0,Math.min(96,Math.round(h-240)));
  paintLabSlide(p,s,top,h);
  return p.done();
}
function tick(tap,height=240,f=0) {
  const p=studio();
  animateLabSlide(p,student,'labSlide',f,tap,height);
  return p.done();
}

test('the outlier clears phone controls and desktop records, including cropped art',()=>{
  for(const [w,h,buttons] of [[320,109,54],[320,148,54],[390,188,54],[390,264,54],
    [688,836,206],[380,780,185]]) {
    const height=360*h/w,scale=Math.max(w/360,h/336);
    const top=height<240?(240-height)*.7:Math.max(-96,240-height);
    const plate=paint(student,height);
    const [,x,y]=plate.find(q=>q[0]==='oval' && q[3]===5 && q[4]===5 && q[5]==='#a22449');
    const px=w/2+(x-180)*scale,py=(y-top)*scale;
    assert.ok(px>=24*scale && px<=w-24*scale);
    assert.ok(py>=buttons+8*scale && py<=h-12*scale,`${w}×${h}: y=${py}`);
    const tap=Object.freeze({x,y,age:5,count:1,still:true});
    const zoom=tick(tap,height);
    assert.deepEqual(tick(tap,height,52),zoom);
    assert.ok(zoom.some(q=>q[0]==='oval' && q[1]===x && q[2]===y && q[3]>=20));
    assert.notDeepEqual(tick({...tap,x:1},height),zoom);
  }
});

test('each manuscript gets one number through resubmissions, with no sealed acceptance on display',()=>{
  const project={id:'a',kind:'main',submissionHistory:[{outcome:'Reject'},{outcome:'Accept'}]};
  const s={...student,projects:[{kind:'main',prior:true},project,{kind:'side'},{kind:'thesis'}]};
  const previous=structuredClone(s);
  const plate=paint(s);
  assert.ok(plate.some(q=>q[0]==='type' && q[3]==='03'));
  const published={...s,counts:{accepted:1}};
  assert.notDeepEqual(paint(published),plate);
  const mail={open:false,letters:[{id:'a',attempt:2}]};
  assert.deepEqual(paint({...published,story:{mail}}),plate);
  assert.deepEqual(s,previous);
});

test('the same room ages with the group, the board and the projector',()=>{
  const base=paint();
  assert.notDeepEqual(paint({...student,month:31}),base);
  assert.notDeepEqual(paint({...student,flags:{remoteAdvisor:true}}),base);
  const former={id:'b',name:'Caspian Engelhardt',status:'departed'};
  assert.deepEqual(paint({...student,labmates:[...student.labmates,former]}),base);
  const pairing={kind:'labLoop',choice:'pair',result:'a'};
  const one=paint({...student,journey:{pages:[pairing]}});
  const three=paint({...student,journey:{pages:[pairing,pairing,pairing]}});
  assert.notDeepEqual(one,base);
  assert.notDeepEqual(one,three);
  const subjects=new Set();
  for(const topic of ['ml','nlp','hci','systems','robotics','theory']) {
    subjects.add(JSON.stringify(paint({...student,player:{profile:{topic}},journey:{pages:[pairing]}})));
  }
  assert.equal(subjects.size,6);
});

test('idle ticks stay sparse and taps anywhere call attention to the plot',()=>{
  for(let f=0;f<80;f++) assert.ok(tick(null,240,f).length<30);
  for(let age=0;age<16;age++) {
    const laser=tick({x:1,y:5,age,count:2,still:false},240,age);
    assert.ok(laser.some(q=>q[0]==='line'));
  }
});
