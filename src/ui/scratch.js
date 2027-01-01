import { tr } from './reader-text.js';
import { esc } from './helpers.js';
import { paperLetters,sealedPaper } from '../data/story.js';
import { stillMode } from './reel.js';
import { outcome } from './decision-reveal.js';
import { printTicket } from './scratch-art.js';
import { play } from './sound.js';
import { playCut,reactionCut } from './cut-ins.js';

const label=trials=>tr('Scratch to reveal the paper decision. Drag, tap, or press Enter.',
  '刮开论文结果。可以划动、点按，也可以按回车。')+(trials>1?tr(' One ticket per letter.','每封信一张。'):'');
const batch=(letters,i)=>letters.length>1?(i+1)+' / '+letters.length+' · '+letters[i].file.venue:'';
export const openNow=n=>n>1?tr('Open all','全部拆开'):tr('Open now','直接看');
export function scratchStrip(letters,button) {
  return `<div class="sc-slip">
    ${letters.length>1?`<div class="sc-batch" aria-live="polite">${esc(batch(letters,0))}</div>`:''}
    <div class="sc-foil">
      <button class="sc-face" type="button" aria-label="${esc(label(letters.length))}">
        <canvas aria-hidden="true" width="520" height="180"></canvas><i></i>
      </button>
      ${button}
      <span class="sc-announce" role="status"></span>
    </div>
  </div>`;
}

// Estimate uncovered area in logical coordinates, independent of screen
// scale. Repeatedly rubbing one spot can't fake a full swipe.
export function scratchArea() {
  const cols=48,rows=18;
  const cells=new Uint8Array(cols*rows);
  let uncovered=0;
  return (x,y,rx,ry)=>{
    const start=Math.max(0,Math.floor((x-rx)*cols)),end=Math.min(cols,(x+rx)*cols);
    for(let i=start;i<end;i++) for(let j=0;j<rows;j++){
      const index=i+j*cols;
      if(!cells[index] && (((i+.5)/cols-x)/rx)**2+(((j+.5)/rows-y)/ry)**2<=1) {
        cells[index]=1;uncovered++;
      }
    }
    return uncovered/cells.length;
  };
}

const enough=.365;
export function bindScratch(root,s,settings,commit) {
  const slip=root.querySelector('.sc-slip');
  if(!slip || !sealedPaper(s)) return;
  const letters=paperLetters(s);
  const surface=slip.querySelector('.sc-face');
  const canvas=surface.querySelector('canvas');
  const direct=slip.querySelector('[data-action]');
  const announce=slip.querySelector('.sc-announce');
  const counter=slip.querySelector('.sc-batch');
  const still=stillMode(settings);
  const strokes=[];
  let index=0,stamp,area,progress=0,active,prev,raf,lastSound=0,lastRub=0;
  let revealing=false,done=false,down=false,shown=0,lastPaint=0,dirty=false,taps=0,press;
  const available=()=>!done && slip.isConnected && !slip.closest('[inert],[aria-busy=true]');
  function resize() {
    if(!canvas.clientWidth || !canvas.clientHeight) return;
    stamp=printTicket(canvas,letters[index],still);
    if(!stamp) return;
    for(const point of strokes) stamp.rub(point,0,false);
    stamp.draw(performance.now(),revealing);
  }
  function prepare() {
    active=prev=null;
    strokes.length=0;
    revealing=false;progress=0;taps=0;
    area=scratchArea();
    announce.textContent='';
    if(counter) counter.textContent=batch(letters,index);
    slip.classList.remove('sc-touched','sc-done');
    delete slip.dataset.hit;
    slip.dataset.ticket=String(index+1);
    slip.style.setProperty('--peel',0);
    surface.setAttribute('aria-label',[batch(letters,index),label(letters.length)].filter(Boolean).join(' · '));
    resize();
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(frame);};
  function finish() {
    done=true;
    observer.disconnect();
    cancelAnimationFrame(raf);
    commit(direct);
  }
  function frame(now) {
    raf=0;
    if(!available()) return;
    // A backgrounded tab can miss minutes between frames. Count only
    // visible time, and let someone hold a finger down to keep reading.
    if(revealing) {
      if(!document.hidden && !down) shown+=Math.max(0,Math.min(110,now-lastPaint));
      lastPaint=now;
      if(shown>(still?390:1190)) {
        if(++index===letters.length) finish();
        else {
          prepare();
          if(!still) play('flip');
        }
        return;
      }
    }
    if(dirty || !still && now-lastRub<520) {
      stamp?.draw(now,revealing);
      dirty=false;
    }
    if(revealing || !still && now-lastRub<520) schedule();
  }
  function mark(x,y) {
    const point=[x,y];
    const next=area(x,y,stamp.rx,stamp.ry);
    // Keep distinct samples only. This bounds the replay list to the
    // resolution of the foil even for a long press at the same spot.
    if(next>progress) {
      strokes.push(point);
      stamp.rub(point,lastRub,true);
      progress=next;
    }
  }
  function scratch(x,y) {
    if(!stamp || revealing || !available()) return;
    lastRub=performance.now();
    const [u,v]=prev||[x,y];
    const n=Math.max(1,Math.ceil(Math.hypot((u-x)/stamp.rx,(v-y)/stamp.ry)*3));
    for(let i=1;i<=n;i++) mark(u+(x-u)*i/n,v+(y-v)*i/n);
    prev=[x,y];
    if(progress>0) {
      slip.classList.add('sc-touched');
      slip.style.setProperty('--peel',Math.min(1,progress/enough));
      if(!still && lastRub-lastSound>93) {play('scratch');lastSound=lastRub;}
      dirty=true;
      schedule();
    }
  }
  function show() {
    if(!available() || revealing || !stamp) return;
    if(!strokes.length) scratch(.5,.5);
    revealing=true;
    shown=0;lastPaint=performance.now();
    if(index===letters.length-1) direct.textContent=tr('Continue','继续');
    const {file}=letters[index];
    const hit=!file.outcome.endsWith('Reject');
    slip.dataset.hit=hit?'yes':'no';
    slip.classList.add('sc-done');
    announce.textContent=file.venue+' · '+outcome(file);
    surface.setAttribute('aria-label',announce.textContent);
    if(!still) {
      play(hit?'accept':'reject');
      playCut(root,s,reactionCut(file),settings,1140);
    }
    dirty=true;
    schedule();
  }
  function move(e) {
    const b=canvas.getBoundingClientRect();
    const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    if(!(x>=0 && x<=1 && y>=0 && y<=1)) {prev=null;return;}
    scratch(x,y);
  }
  surface.addEventListener('pointerdown',e=>{
    if(active!=null || !e.isPrimary || e.button!==0 || !available()) return;
    surface.setPointerCapture(e.pointerId);
    down=true;
    active=e.pointerId;
    press=[e.clientX,e.clientY];
    prev=null;
    if(!revealing) move(e);
  });
  surface.addEventListener('pointermove',e=>{
    if(active===e.pointerId) move(e);
  });
  function release(e) {
    if(active!==e.pointerId) return;
    if(e.type==='pointerup' && prev) move(e);
    active=prev=null;
    down=false;
    if(e.type==='pointerup' && !revealing) {
      // Repeated taps move the coin a strip at a time for players
      // who find swiping difficult. Drags follow only the finger.
      if(Math.hypot(e.clientX-press[0],e.clientY-press[1])<6) {
        const start=.06+(taps%3)*.295;
        scratch(start,.5);scratch(start+.25,.5);
        prev=null;
        taps++;
      }
      if(progress>=enough) show();
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) surface.addEventListener(name,release);
  surface.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.detail===0) show(); // keyboard / assistive activation
  });
  surface.addEventListener('contextmenu',e=>e.preventDefault());
  direct.addEventListener('click',e=>{
    if(!revealing || index!==letters.length-1 || !available()) return;
    // Skip the last few frames without playing the full reveal a second time.
    e.stopPropagation();
    finish();
  });
  const observer=new ResizeObserver(resize);
  prepare();observer.observe(canvas);
  return ()=>{
    done=true;
    observer.disconnect();cancelAnimationFrame(raf);
  };
}
