import { measure, sampleRate } from './chiptune.js';

// One context, opened by the first deliberate gesture. Browsers without Web Audio
// can play the whole game. Audio never reads from or writes to the run's RNG.
let ctx,fx,active,queued;
let enabled=false,effects=true,music=true,theme=null,away=false;
const positions=new Map();
const available=()=>enabled && !away && !document.hidden;
const audible=()=>ctx && available();
const attempt=fn=>{try {fn()?.catch?.(()=>{});} catch { /* blocked or interrupted by the OS */ }};

function release(fade) {
  if(!active) return;
  const {bus,sources}=active;
  active=null;
  const time=ctx.currentTime;
  const value=bus.gain.value;
  bus.gain.cancelScheduledValues(time);
  bus.gain.setValueAtTime(value,time);
  bus.gain.linearRampToValueAtTime(0,time+fade);
  for(const node of sources) {
    node.onended=()=>{node.disconnect();sources.delete(node);if(!sources.size) bus.disconnect();};
    node.stop(time+fade+.005);
  }
}
function begin(track) {
  release(.32);
  const piece=active={id:track,bus:ctx.createGain(),sources:new Set()};
  piece.bus.connect(ctx.destination);
  let edge=ctx.currentTime+.02;
  piece.bus.gain.setValueAtTime(0,edge);
  const level=['night','wait','exam'].includes(track)?.187:track==='after'?.218:.277;
  piece.bus.gain.linearRampToValueAtTime(level,edge+.28);
  let index=positions.get(track)||0;
  function enqueue() {
    if(active!==piece) return;
    const bar=index++;
    const samples=measure(track,bar);
    const buffer=ctx.createBuffer(1,samples.length,sampleRate);
    buffer.getChannelData(0).set(samples);
    const node=ctx.createBufferSource();
    node.buffer=buffer;
    node.connect(piece.bus);
    piece.sources.add(node);
    node.onended=()=>{
      piece.sources.delete(node);
      node.disconnect();
      if(active!==piece) return;
      positions.set(track,bar+1);
      attempt(enqueue);
    };
    edge=Math.max(edge,ctx.currentTime);
    node.start(edge);
    edge+=buffer.duration;
  }
  enqueue();
  enqueue();
}
function score() {
  const wanted=music && audible()?theme:null;
  if(queued?.id===wanted) return;
  clearTimeout(queued?.ticket);
  queued=null;
  if(!wanted) {release(.02);return;}
  if(active?.id===wanted) return;
  // Do not chase all the intermediate screens when a player taps through mail.
  const ticket=setTimeout(()=>{
    queued=null;
    if(music && theme===wanted && audible()) attempt(()=>begin(wanted));
  },active?340:40);
  queued={ticket,id:wanted};
}
function stopEffects() {
  if(!fx) return;
  fx.disconnect();
  fx=null;
}
function suspend() {
  stopEffects();
  clearTimeout(queued?.ticket);
  queued=null;
  // Disconnect immediately. A browser may freeze its own audio clock before
  // a gain ramp can finish, which would otherwise replay old sounds on return.
  active?.bus.disconnect();
  release(0);
  if(ctx && ctx.state!=='closed') attempt(()=>ctx.suspend());
}
export function wake() {
  if(!available()) return;
  attempt(()=>{
    if(!ctx || ctx.state==='closed') ctx=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state!=='running') attempt(()=>ctx.resume());
    score();
  });
}
export function syncSound(settings,id) {
  const old=enabled;
  enabled=!!settings.sound;
  music=settings.music!==false;
  effects=settings.effects!==false;
  theme=id;
  if(!enabled && old) return suspend();
  if(!effects) stopEffects();
  if(enabled && ctx && !old) wake();
  score();
}
export function bindAudio(root) {
  const visibility=()=>{if(!available()) suspend();else if(ctx) wake();};
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>{away=true;visibility();});
  window.addEventListener('pageshow',()=>{away=false;visibility();});
  const unlock=e=>{
    if(e.target.closest?.('[data-action="journey-mute"],[data-action="sound"],[data-comfort]')) return;
    if(!ctx || ctx.state!=='running') wake();
  };
  root.addEventListener('click',unlock,true);
  root.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)) unlock(e);},true);
}
function tone(freq, start, length, type = 'square', gain = .04) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + .01);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + start + length);
  o.connect(g); g.connect(fx);
  o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + length + .05);
}
// Very short, non-pitched room noises. Nothing is scheduled past the cut.
function knock(hz,length=.11,gain=.085) {
  const o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;
  o.type='triangle';
  o.frequency.setValueAtTime(hz,now);
  o.frequency.exponentialRampToValueAtTime(hz*.56,now+length);
  g.gain.setValueAtTime(gain,now);
  g.gain.exponentialRampToValueAtTime(.0001,now+length);
  o.connect(g);g.connect(fx);
  o.start();o.stop(now+length);
}
const patterns = {
  draw:()=>{tone(466,0,.065,'triangle',.053);tone(740,.055,.12,'square',.018);},
  parcel:()=>{knock(203,.105,.093);tone(640,.067,.11,'triangle',.071);tone(1120,.13,.142,'square',.017);},
  scratch:()=>{knock(965,.03,.024);knock(1504,.047,.021);},
  pencil:()=>{knock(810,.038,.06);tone(440,.034,.062,'triangle',.045);},
  fill:()=>{[430,520,610,700].forEach((f,i)=>tone(f,.038*i,.06,'triangle',.052));},
  flip:()=>{knock(385,.065,.037);tone(247,.035,.053,'triangle',.05);},
  shutter:()=>{knock(945,.038,.04);knock(166,.134,.078);tone(280,.068,.04,'triangle',.058);},
  bus:()=>{tone(820,0,.51,'sine',.035);tone(1230,0,.29,'sine',.012);},
  tap:()=>{knock(420,.065,.046);knock(209,.086,.055);},
  bowl:()=>{tone(726,0,.18,'triangle',.038);tone(1024,.107,.26,'sine',.031);},
  rewind:()=>{[770,616,462,308].forEach((f,i)=>tone(f,.046*i,.114,'triangle',.045));},
  send:()=>{tone(621,0,.06,'triangle',.055);tone(950,.046,.094,'triangle',.052);},
  badge:()=>{tone(587,0,.09,'triangle',.06);tone(881,.08,.096,'square',.022);tone(1109,.16,.29,'triangle',.043);},
  voted:()=>{tone(370,0,.51,'triangle',.05);tone(440,.16,.52,'triangle',.04);tone(659,.35,.87,'sine',.03);},
  door:()=>knock(172),
  latch:()=>{knock(453,.06,.04);knock(107,.15,.06);},
  pen:()=>knock(862,.035,.027),
  stamp:()=>{knock(106,.23,.09);knock(310,.09,.04);},
  click: () => tone(1200, 0, .03, 'square', .02),
  notify: () => { tone(880, 0, .08); tone(1320, .09, .12); },
  error: () => { tone(220, 0, .18, 'sawtooth', .03); tone(180, .12, .2, 'sawtooth', .03); },
  submit: () => { tone(523, 0, .08); tone(659, .09, .08); tone(784, .18, .16); },
  accept: () => { tone(523, 0, .1); tone(659, .1, .1); tone(784, .2, .1); tone(1047, .3, .3, 'triangle', .05); },
  reject: () => { tone(494, 0, .12); tone(415, .13, .12); tone(330, .26, .3); },
  startup: () => { tone(392, 0, .2, 'triangle', .05); tone(523, .15, .2, 'triangle', .05); tone(659, .3, .2, 'triangle', .05); tone(784, .45, .5, 'triangle', .05); },
  ring: () => { tone(1000, 0, .08); tone(1000, .12, .08); tone(1000, .3, .08); tone(1000, .42, .08); },
  chime: () => { tone(1568, 0, .06, 'sine', .04); tone(2093, .07, .12, 'sine', .04); },
};
export function play(name) {
  if (!effects || !audible() || !Object.hasOwn(patterns,name)) return;
  attempt(()=>{
    if(!fx) {
      fx=ctx.createGain();
      fx.gain.value=.78;
      fx.connect(ctx.destination);
    }
    patterns[name]();
  });
}
