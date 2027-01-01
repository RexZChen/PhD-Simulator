import test from 'node:test';
import assert from 'node:assert/strict';
import { appearance } from '../src/ui/avatars.js';
import { paint } from '../src/ui/pixel-campus.js';
import { lifeFrame } from '../src/ui/movie-life.js';

const student={
  seed:372,player:{name:'Avery Chen'},flags:{},
  peers:[{id:'a',name:'Jay Miles',status:'active'},{id:'b',name:'Morgan Reed',status:'active'}],
  story:{tablePeer:'a'},
  journey:{pages:[{kind:'circle',key:'soup',ref:'b'}],purchases:[{id:'bowl',price:0},{id:'dinner',price:32}]},
};

// Keep the real pixel primitives. Capture the student's pose in canvas
// coordinates so moving the scenery alone cannot pass the animation check.
function draw(kind,id,shot={},s=student) {
  const {skin,shirt}=appearance(s.player.name);
  const pixels=[],body=[],labels=[],stack=[];
  let dx=0,dy=0,dir=1;
  const gradient=()=>({stops:[],addColorStop(...stop){this.stops.push(stop);}});
  const ctx={
    createLinearGradient:gradient,createRadialGradient:gradient,
    beginPath(){},clip(){},rect(){},
    save(){stack.push([dx,dy,dir]);},
    restore(){[dx,dy,dir]=stack.pop();},
    translate(x,y){dx+=dir*x;dy+=y;},scale(x){dir*=x;},
    fillRect(x,y,w,h) {
      if(![x,y,w,h].every(Number.isInteger) || w<0 || h<0) assert.fail(kind+' '+id+' invalid bounds '+[x,y,w,h]);
      const color=this.fillStyle;
      const rect=[dir*x+dx,y+dy,w*dir,h,typeof color==='string'?color:color.stops];
      pixels.push(rect);
      if(color===skin || color===shirt) body.push(rect);
    },
  };
  const p=paint({getContext:()=>ctx},student.seed),type=p.type;
  p.type=(x,y,label,...args)=>{labels.push(label);type(x,y,label,...args);};
  lifeFrame(p,s,{kind,id,variant:1,progress:.25,t:.4,...shot});
  assert.deepEqual(pixels[0].slice(0,4),[0,0,360,240]);
  assert.equal(stack.length,0);
  assert.ok(body.length,kind+' missing protagonist');
  return {pixels,body,labels};
}

test('life shots can be paused and sought without changing the run',()=>{
  const before=structuredClone(student);
  for(const kind of ['rest','meal','walk','shift','phone']) {
    const first=draw(kind);
    assert.notDeepEqual(draw(kind,undefined,{t:2.08}).body,first.body,kind);
    assert.notDeepEqual(draw(kind,undefined,{night:true,stress:true,tired:true,season:'winter'}).pixels,first.pixels);
    assert.notDeepEqual(draw(kind,undefined,{variant:2}).pixels,first.pixels);
    assert.deepEqual(draw(kind),first);
  }
  assert.deepEqual(student,before);
});

test('a specific plan or purchase determines the action even for identical scene variants',()=>{
  for(const [kind,ids] of Object.entries({
    meal:['bowl','dinner','coffee','games','mealprep'],rest:['wash','laundry','nap','sofa'],
    walk:['swim','groceries','carcare'],shift:['shift','pantry'],phone:['pin','parcel','till','exchange','friend'],
  })) {
    const seen=[];
    for(const id of ids) {
      const shot=draw(kind,id);
      for(const previous of seen) assert.notDeepEqual(shot.pixels,previous,id);
      seen.push(shot.pixels);
      assert.notDeepEqual(draw(kind,id,{t:2.7}).body,shot.body,id);
    }
  }
  assert.deepEqual(draw('walk','swim'),draw('walk','pool'));
  assert.ok(draw('meal','bowl').labels.includes('0'));
  assert.ok(draw('meal','dinner').labels.includes('32'));
  assert.ok(draw('meal','coffee').labels.includes('NO WIFI'));
  assert.ok(draw('rest','nap',{t:2.1,start:780}).labels.includes('13:09'));
});

test('the soup invitation and adopted pet are reflected onscreen',()=>{
  const otherGuest={...student,journey:{...student.journey,pages:[]}};
  assert.notDeepEqual(draw('meal','dinner').pixels,draw('meal','dinner',{},otherGuest).pixels);
  assert.deepEqual(draw('meal','bowl'),draw('meal','bowl',{},otherGuest));
  const pet=flags=>draw('rest','pet',{t:2.56},{...student,flags}).pixels;
  assert.notDeepEqual(pet({dog:true}),pet({cat:true}));
  assert.notDeepEqual(pet({}),pet({cat:true}));
});

test('family and cultural plans keep their own props when the scheduler groups them with meals',()=>{
  for(const [id,label] of Object.entries({
    film:'THE END',choir:'CHOIR',storytime:'THE END',moon:'TEA',hometown:'RECIPE',
    shabbat:'SHABBAT',reunion:'NEW YEAR',iftar:'IFTAR',potluck:'SALAD',
  })) {
    const frame=draw('meal',id,{t:4.15});
    assert.ok(frame.labels.includes(label),id);
    assert.notDeepEqual(frame.body,draw('meal',id).body,id);
  }
  assert.notDeepEqual(draw('meal','archive').pixels,draw('meal','call').pixels);
});

test('one-off actions stay complete through the result caption',()=>{
  const result={t:7.1,source:'result',progress:1};
  assert.ok(draw('rest','nap',{...result,start:780}).labels.includes('13:09'));
  assert.ok(draw('meal','film',result).labels.includes('THE END'));
  const shirt=shot=>draw('rest','laundry',shot).pixels.find(a=>a[4]==='#f77a69');
  assert.deepEqual(shirt(result),shirt({t:4.7}));
  const sleeves=shot=>draw('meal','games',shot).body.filter(a=>a[4]===appearance(student.player.name).shirt);
  assert.deepEqual(sleeves(result),sleeves({t:5.58}));
});

test('the booked friend walks or drinks coffee with the student and mail shows the named contact',()=>{
  const run={...student,contacts:[{id:'b',name:'Brittany Weiss'}]};
  const withPeer=ref=>draw('walk','friend',{ref},run).pixels;
  assert.notDeepEqual(withPeer('a'),withPeer('b'));
  assert.deepEqual(withPeer('missing'),draw('walk',undefined,{},run).pixels);
  const coffee=s=>draw('meal','coffee',{ref:'b'},s).pixels;
  const email=s=>draw('phone','exchange',{ref:'b'},s).pixels;
  assert.deepEqual(coffee(run),coffee(student));
  assert.notDeepEqual(email(run),email(student));
  assert.notDeepEqual(coffee(run),draw('meal','coffee',{},run).pixels);
  assert.ok(email(run).some(a=>a[4]===appearance(run.contacts[0].name).skin));
  assert.deepEqual(draw('phone','friend'),draw('phone','parentcall'));
  const update=name=>draw('phone','practice',{t:2},{...run,advisor:{name}});
  assert.notDeepEqual(update('Alice Lee').pixels,update('Brian Carter').pixels);
  assert.ok(update('Alice Lee').labels.includes('MAIL'));
});
