import test from 'node:test';
import assert from 'node:assert/strict';
import { schools } from '../src/data/catalog.js';
import { drawWindow, drawWeather, snowyCampus, clipCampusSky } from '../src/ui/window-details.js';

const north={id:'northquay',country:'CA',climate:'cold'};
const programs=[...schools,north];
class Gradient {
  stops=[];
  addColorStop(at,color){this.stops.push([at,color]);}
}
function campus(id,calendarMonth) {
  const program=programs.find(p=>p.id===id);
  assert.ok(program,id);
  return Object.freeze({program:Object.freeze({...program}),month:(calendarMonth+3)%12});
}

function painter() {
  const shapes=[],panes=[];
  let depth=0,clipped=false;
  const ctx={
    save(){depth++;},restore(){depth--;assert.ok(depth>=0);},
    translate(){},scale(){},createLinearGradient(){return new Gradient();},
    beginPath(){panes.length=0;},rect(...args){panes.push(args);},clip(){clipped=true;},
  };
  const p={ctx,shapes,panes,grad:(y,h,colors)=>colors,n(){assert.fail('advanced the desk drawing stream');},
    get balanced(){return depth===0;}};
  for(const name of ['r','box','line','oval','slope','light']) {
    p[name]=(...args)=>shapes.push({name,args,clipped,depth});
  }
  return p;
}

function view(s,time='day') {
  const p=painter();
  drawWindow(p,s,time);
  assert.ok(p.balanced);
  return p.shapes;
}

test('the opening scene stays untouched and winter follows the current host',()=>{
  assert.deepEqual(view({}),[]);
  assert.equal(snowyCampus(null,'rain'),false);
  assert.equal(snowyCampus(campus('mitt',12),'day'),true);
  assert.equal(snowyCampus(campus('schoolofvibes',2),'day'),true);
  assert.equal(snowyCampus(campus('solarstate',12),'rain'),false);
  assert.equal(snowyCampus(campus('northquay',3),'rain'),true);
  assert.equal(snowyCampus(campus('northquay',3),'dawn'),false);
  const local=campus('northquay',12);
  const moved={...local,relocationHistory:[{status:'completed',schoolId:'northquay'}]};
  const visiting={...moved,program:{...north,visiting:{homeId:'mitt'}}};
  assert.equal(snowyCampus(visiting,'night'),true);
  const banners=s=>view(s).filter(({args:[x,y,w,h]})=>[205,229].includes(x)&&y===82&&w===6&&h===16);
  assert.deepEqual(banners(local),[]);
  const permanent=banners(moved),temporary=banners(visiting);
  assert.equal(permanent.length,2);
  assert.notDeepEqual(permanent[0],temporary[0]);
  assert.deepEqual(permanent[1],temporary[1]);
});

test('each campus renders in every season without consuming a random desk detail',()=>{
  for(const {id} of programs) for(const [month,time] of [[1,'rain'],[3,'dawn'],[4,'day'],[7,'night'],[10,'evening']]) {
    const shapes=view(campus(id,month),time);
    assert.ok(shapes.length>10,id);
    assert.ok(shapes.every(({args})=>args.every(v=>v!=null&&(typeof v!=='number'||Number.isFinite(v)))),id);
  }
  const s=campus('brrkeley',11);
  assert.deepEqual(view(s,'night'),view(s,'night'));
});

test('warm campuses retain distinct seasonal palettes and recognizable local landmarks',()=>{
  for(const id of ['solarstate','alohastate','uclost','utawesome','stanfurd']) {
    const colors=month=>new Set(view(campus(id,month)).map(({args})=>args.find(a=>typeof a==='string')));
    const spring=id==='utawesome'||id==='stanfurd'?2:4;
    const seasons=[1,spring,7,10].map(colors);
    for(let i=0;i<4;i++)assert.notDeepEqual(seasons[i],seasons[(i+1)%4],id);
  }
  const has=(id,name,x,y)=>view(campus(id,7)).some(q=>q.name===name&&q.args[0]===x&&q.args[1]===y);
  assert.ok(has('uiucorn','oval',161,56));     // water tower
  assert.ok(has('purdont','slope',165,34));    // grain elevator
  assert.ok(has('solarstate','box',299,42));   // tall saguaro
  assert.ok(has('losalamosly','oval',163,49)); // observatory
  assert.ok(has('ucsandiego','r',162,57));     // mast
  assert.ok(has('stanfurd','r',137,46));       // bridge pier
});

const scenes=['home','lab','chat','report','file','letter','offer','lunch','photo','campus','rain','grad','future'];
test('weather and sky motion stop before the clock, furniture, lamps and faces',()=>{
  for(const scene of scenes) {
    const {ctx,panes}=painter();
    clipCampusSky(ctx,scene);
    const clear=(x,y)=>panes.some(([u,v,w,h])=>x>=u&&x<u+w&&y>=v&&y<v+h);
    assert.ok(clear(151,-54)&&clear(159,22),scene);
    const blocked=[[220,64],[160,167]];
    if(['home','lab','chat'].includes(scene)) blocked.push([95,59],[159,82],[260,74],[93,119]);
    if(scene==='chat') blocked.push([122,55],[169,85],[240,95]);
    if(['lunch','photo'].includes(scene)) blocked.push([49,-35],[311,21],[59,58],[315,56],[109,96],[255,91]);
    if(scene==='photo') blocked.push([180,72],[180,99]);
    if(['report','file','letter','offer'].includes(scene)) blocked.push([118,55],[180,98],[61,82],[344,73]);
    if(['campus','rain','grad','future'].includes(scene)) blocked.push([42,57],[121,114],[247,123],[290,87]);
    if(['grad','future'].includes(scene)) blocked.push([179,86],[141,104]);
    for(const [x,y] of blocked) assert.ok(!clear(x,y),[scene,x,y].join(' '));
  }
});

test('animation is clipped, bounded and deterministic between frames',()=>{
  function motion(id,month,time,frame,scene) {
    const p=painter();
    drawWeather(p,campus(id,month),time,frame,scene);
    assert.ok(p.balanced);
    assert.ok(p.shapes.every(a=>a.clipped&&a.depth>0));
    assert.ok(p.shapes.length<150);
    return p.shapes;
  }
  for(const scene of scenes) {
    for(const month of [1,6]) {
      const first=motion('mitt',month,'rain',0,scene);
      assert.ok(first.length);
      assert.deepEqual(motion('mitt',month,'rain',0,scene),first);
      assert.notDeepEqual(motion('mitt',month,'rain',3,scene),first);
    }
  }
  assert.equal(motion('solarstate',7,'night',0).length,0);
  assert.equal(motion('alohastate',1,'day',0).length,0);
  assert.ok(motion('alohastate',4,'day',0).length);
  assert.ok(motion('uiucorn',7,'night',0).length);
  assert.ok(motion('ucsandiego',7,'day',0,'lunch').length);
});
