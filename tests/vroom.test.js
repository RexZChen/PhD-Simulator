import test from 'node:test';
import assert from 'node:assert/strict';
import { paintVroom,animateVroom } from '../src/ui/vroom.js';

const applicant=Object.freeze({seed:13});
const candidate=Object.freeze({seed:17,program:Object.freeze({id:'mitt'})});

function studio() {
  const feeds=[],draws=[],stack=[];
  let x=0,y=0;
  const ctx={
    save(){stack.push([x,y]);},
    translate(dx,dy){x+=dx;y+=dy;},
    beginPath(){},
    rect(u,v,w,h){feeds.push({x:x+u+w/2,y:y+v+h/2,w,h});},
    clip(){},
    restore(){[x,y]=stack.pop();},
  };
  const p={ctx,feeds,draws,n:n=>Math.floor(n/3),grad:(y,h,colors)=>colors,
    done(){assert.equal(stack.length,0);return draws;}};
  for(const name of ['r','box','line','oval','slope','light','type']) {
    p[name]=(...args)=>{
      assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),name);
      draws.push([name,...args]);
    };
  }
  return p;
}

test('six feeds clear the phone controls and stay inside wide and tall crops',()=>{
  for(const [w,h,buttons] of [[320,109,54],[320,148,54],[390,188,54],[390,264,54],
    [688,836,206],[380,780,185]]) {
    const height=360*h/w,scale=Math.max(w/360,h/336);
    const top=height<240?(240-height)*.7:Math.max(-96,240-height);
    const base=studio();
    paintVroom(base,candidate,height);
    base.done();
    assert.equal(base.feeds.length,6);
    for(const {x,y} of base.feeds) {
      const px=w/2+(x-180)*scale,py=(y-top)*scale;
      assert.ok(px>=14*scale && px<=w-14*scale,`${w}×${h}, x=${px}`);
      assert.ok(py>=buttons+8*scale && py<=h-9*scale,`${w}×${h}, y=${py}`);
    }
  }
});

test('each visible feed has its own reduced-motion reply, even for an applicant',()=>{
  for(const height of [121,176,240,434,596]) {
    const base=studio(), replies=new Set();
    paintVroom(base,applicant,height);
    for(const feed of base.feeds) {
      const tap=Object.freeze({x:feed.x,y:feed.y,age:5,count:1,still:true});
      const a=studio(), b=studio();
      animateVroom(a,applicant,'vroom',0,tap,height);
      animateVroom(b,applicant,'vroom',57,tap,height);
      assert.deepEqual(a.feeds,[feed]);
      assert.deepEqual(a.done(),b.done());
      replies.add(JSON.stringify(a.draws));
    }
    assert.equal(replies.size,6);
  }
});

test('idle ticks stay sparse and a tap outside the screen still reaches the cat',()=>{
  const base=studio();
  paintVroom(base,candidate);
  const frames=new Set();
  for(let f=0;f<72;f++) {
    const p=studio();
    animateVroom(p,candidate,'vroom',f,null);
    assert.ok(p.done().length<24);
    frames.add(JSON.stringify(p.draws));
  }
  assert.ok(frames.size>1);
  for(let age=0;age<16;age++) {
    const p=studio();
    animateVroom(p,candidate,'vroom',age,{x:10,y:15,age,count:1,still:false});
    assert.deepEqual(p.feeds.at(-1),base.feeds[2]);
    assert.ok(p.done().length);
  }
});
