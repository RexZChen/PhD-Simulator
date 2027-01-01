import { lastSpan } from '../data/journey-pages.js';
import { appearance } from './avatars.js';
import { sealedPaper,verdicts } from '../data/story.js';

// Use the same receipt the reader sees. The simulation has already applied
// a sealed decision to health, stress and hope. Even those are off limits.
export function studentMood(s) {
  const page=lastSpan(s);
  if(sealedPaper(s) || page?.kind==='exam' && page.ref==='waiting') return 'waiting';
  const {hope=60,health=75,energy=60}=s?.player?.stats||{};
  const stress=s?.player?.hidden?.stress||0;
  if(s?.stage==='crisis' || s?.event==='flu' || s?.crisis && !s.crisis.resolved) return 'sick';
  if(page?.kind==='paper') {
    const file=s.projects?.find(p=>p.id===page.ref)?.submissionHistory?.[page.value-1];
    if(verdicts.has(file?.outcome)) return file.outcome.endsWith('Reject')?'low':'happy';
  }
  if(page?.kind==='corridor' || page?.kind==='exam') {
    if(page.ref==='pass') return 'happy';
    if(page.ref==='conditional') return 'anxious';
    if(['retake','revisions','fail'].includes(page.ref)) return 'low';
  }
  if(health<38 || page?.kind==='illness' || page?.kind==='sickDay' && page.choice!=='rest') return 'sick';
  if(page?.accepted && !page.rejected) return 'happy';
  if(page?.rejected && !page.accepted || page?.result==='split') return 'low';
  const gain=hope-(page?.before?.hope??hope);
  const recovered=health-(page?.before?.health??health);
  if(hope<34 || gain<=-10) return 'low';
  if(stress>=60 || s?.pressure>=70 || page?.result==='clash') return 'anxious';
  if(energy<36 || s?.burnoutMonths>0 || page?.kind==='term' && page.choice==='sprint' ||
     page?.kind==='deadline' && page.choice==='work') return 'tired';
  if(gain>=8 || page?.result==='started') return 'happy';
  if(health<53 || recovered<=-8) return 'tired';
  if(stress>=48 || s?.stage==='milestone' || page?.kind==='refusal') return 'anxious';
  if(recovered>=5 || page?.result==='kept' || stress<18 && hope>=91 && energy>=58) return 'relaxed';
  return 'steady';
}

const ink='#20192f',eye='#151125',white='#fff3d4',gold='#ffd276',ice='#80eced';
const rim='#abd6ed',rose='#ff836f',lip='#60273a';

// Whole-pixel steps leave the HUD visible around the shoulders. The neck
// stays anchored as the student nods, swallows or nods off.
export function paintStudent(canvas,s,mood,frame=0,style='plain') {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,40,40);
  const {h,hair,skin,shirt}=appearance(s?.player?.name);
  const cut=(h>>>9)%6, glasses=(h>>>12)%3===0, beard=(h>>>14)%4===0 && cut!==4;
  const tired=mood==='tired', tense=mood==='anxious', sick=mood==='sick', smile=mood==='happy',
    sad=mood==='low', ease=mood==='relaxed', wait=mood==='waiting';
  const f=frame%80, breath=f%40, inhale=breath>=9 && breath<24;
  const yawn=tired && f>=27 && f<43, shiver=sick && (f===35 || f===38);
  const blink=f===15 || f===56 || tense && f===60 || yawn || sick && f>=34 && f<=39;
  const nod=tired && f>=53 && f<66;
  let dx=0,dy=0,paint;
  function r(x,y,w,b,c) {
    if(c!==paint) ctx.fillStyle=paint=c;
    ctx.fillRect(x+dx,y+dy,w,b);
  }
  function box(x,y,w,b,c,a=1) {
    for(let i=0;i<a;i++) {
      r(x+a-i,y+i,w-2*(a-i),1,c);
      r(x+a-i,y+b-1-i,w-2*(a-i),1,c);
    }
    r(x,y+a,w,b-a*2,c);
  }
  function tuft(x,y,c) {
    box(x-4,y-4,9,9,ink,3);box(x-3,y-3,7,7,c,2);
  }

  // Collar, hood and backpack straps.
  const up=inhale || tense ?1:0;
  r(4,36-up,32,4+up,ink);r(7,33-up,26,4,ink);r(11,31-up,18,4,ink);
  r(5,37-up,30,3+up,shirt);r(8,34-up,24,4,shirt);r(12,32-up,16,5,shirt);
  r(6,36-up,5,1,'#ffdea68c');r(9,34-up,5,2,'#ffdea865');r(29,35-up,3,5,'#14123288');
  r(15,30,10,7,ink);r(16,30,8,6,skin);r(16,30,8,5,'#73364d77');
  r(17,36,6,2,white);r(18,38,4,2,white);
  r(13,36-up,1,4,white);r(26,36-up,1,4,white);
  r(8,37-up,3,3+up,ink);r(8,37-up,1,3,'#9b7894');r(29,37-up,2,3+up,ink);

  dx=shiver?1:tense && f>=49 && f<54?-1:0;
  dy=nod?2:sad || tired && (f<9 || f>=49 && f<72) || shiver?1:smile && breath<5?-1:inhale && !wait?-1:0;

  // Same six silhouettes, glasses and jewelry as the desktop ID card.
  if(cut===1 || cut===2) {
    box(4,13,26,21,ink,3);box(5,13,23,20,hair,2);r(8,22,18,11,'#21152f77');
    r(5,18,1,11,'#ffd7a582');
    if(cut===2) {
      box(1,1,13,13,ink,4);box(2,2,11,11,hair,3);r(5,2,5,1,gold);r(2,5,1,4,rim);
      r(4,3,3,2,'#ffdea674');r(5,11,5,2,'#e47868');
    }
  }
  if(cut===1) {box(25,12,9,22,ink,2);r(28,14,5,18,hair);r(32,16,1,14,'#b8edf583');}
  // Ears, temple light and the deeper shadow under the jaw.
  box(5,18,30,8,ink,2);box(6,19,28,6,skin);
  r(7,21,2,3,'#8e374db2');r(32,21,1,3,'#8e374db2');
  if((h>>>16)%5===0) {r(7,25,2,3,gold);r(32,25,2,2,gold);}
  box(7,6,26,23,ink,4);box(10,19,21,12,ink,3);r(14,29,14,3,ink);
  box(8,7,24,21,skin,4);box(11,19,19,11,skin,3);r(14,27,13,4,skin);
  r(9,16,3,10,'#7c3d5559');r(11,25,3,3,'#70304a54');r(13,28,4,2,'#70304a54');
  r(30,14,1,10,'#ffebc06b');r(29,23,1,4,'#ffedca88');
  if(beard) {
    r(11,24,2,4,hair);r(28,24,2,4,hair);r(13,27,15,3,hair);r(15,30,12,1,hair);
    r(13,27,15,3,'#2d183751');r(16,29,4,1,'#ffe4be4a');r(16,27,10,1,skin);
  }

  if(cut===4) {
    box(9,5,22,13,ink,4);box(10,6,20,13,skin,4);r(9,10,22,9,skin);
    r(13,7,8,1,'#ffefbf91');r(12,8,3,2,'#ffefbf6d');
    r(8,13,2,7,hair);r(30,13,2,6,hair);
  } else {
    box(6,4,28,12,ink,4);r(12,3,15,4,ink);r(6,11,5,10,ink);r(31,12,3,8,ink);
    box(7,5,26,10,hair,3);r(12,4,14,3,hair);r(7,11,3,9,hair);r(31,11,2,8,hair);
    if(cut===3) {
      for(const [x,y] of [[8,12],[12,8],[18,6],[25,7],[30,10]]) tuft(x,y,hair);
      for(const [x,y] of [[7,9],[10,5],[16,3],[23,4],[28,7]]) r(x,y,4,1,'#fff0c69e');
      r(10,9,18,4,hair);r(11,12,5,3,hair);r(21,11,8,3,hair);
      r(9,6,1,2,rim);r(13,7,2,2,'#c7e9fb67');r(18,9,3,1,'#ffe4be50');
      r(30,8,2,1,rim);r(32,9,1,4,'#c7e9fb90');
    } else {
      r(8,11,6,6,hair);r(12,13,6,3,hair);r(21,13,5,3,hair);
      r(24,12,4,2,skin);r(26,14,3,2,skin);
      if(cut===5) {r(16,12,3,6,hair);r(10,13,2,8,hair);r(29,12,3,5,hair);}
      r(9,7,4,2,'#ffd69496');r(13,5,10,2,'#ffdfaa68');r(14,7,5,1,'#ffd6945c');
      r(28,6,2,1,rim);r(30,7,1,2,rim);r(32,10,1,4,'#c7e9fbb4');
    }
    r(7,12,2,7,'#26163166');
  }

  const look=tense?(f%26<10?1:-1):f>=63 && f<71?-1:0;
  for(const x of [15,26]) {
    const left=x===15, outer=left?x-3:x+1;
    const browY=wait || tense?15:16;
    r(x-2,browY,5,1,ink);
    if(sad || sick || tense) r(outer,browY+1,3,1,ink);
    else if(smile || ease || wait) r(x-1,browY-1,3,1,ink);
    const blush=sick?'#ec485da0':smile?'#f756608c':sad || tired?'#613d656e':'#f278695f';
    r(x-2,23,5,2,blush);
    if(glasses) {
      box(x-5,17,11,7,ink);r(x-4,18,9,5,skin);r(x-4,18,9,5,'#b2ebfb58');
      r(x-4,18,2,1,white);r(x-4,19,1,1,white);
      r(19,19,3,1,ink);
    }
    const closed=blink || nod || ease && f%40<24;
    if(closed || smile && f%40<15) {
      const curve=smile && !blink;
      r(x-2,curve?19:21,5,1,eye);r(x-3,20,2,1,eye);r(x+2,20,2,1,eye);
    } else if(tired || sick) {
      r(x-3,20,6,1,eye);r(x-1,20,3,2,eye);
    } else {
      const y=wait || tense?18:sad?20:19;
      r(x-2,y,6,22-y,'#fff3d5b3');
      r(x-1+look,y,3,23-y,eye);r(x-1+look,y,1,1,white);
      if(tense) r(x-3,y,6,1,eye);
    }
  }
  r(20,23,2,2,'#74304280');
  if(smile || yawn) {
    box(17,25,8,yawn?6:5,lip);r(18,25,6,1,white);
    r(19,28,4,1,rose);
  } else if(sick) {
    r(10,24,21,2,'#ecfbf2');box(13,23,16,9,'#94dae1',2);
    r(15,23,12,2,'#dcfff6');r(15,27,12,1,'#569aae');r(16,29,10,1,'#569aae');
    r(14,25,1,4,white);
  } else {
    if(tense) {
      r(17,26,2,1,eye);r(19,25,2,1,eye);r(21,26,2,1,eye);r(23,25,2,1,eye);
    } else {
      const w=wait?3:6;
      r(21-Math.floor(w/2),26,w,1,eye);
      if(sad || ease) {r(17,sad?27:25,2,1,eye);r(23,sad?27:25,2,1,eye);}
    }
  }
  // Keep the accessory on the moving head even while the student nods.
  if(style==='sprout') {
    r(19,5,3,6,ink);r(20,5,1,5,'#8dc94e');
    box(11,2,9,6,ink,2);box(12,3,7,4,'#70bc47');
    box(20,1,10,6,ink,2);box(21,2,8,4,'#b1e36c');
    r(22,3,4,1,'#e4f59b');r(16,6,3,2,'#90d45d');
  } else if(style==='ears') {
    for(const x of [6,25]) {
      box(x,2,9,12,ink,2);r(x+1,1,5,2,ink);box(x+1,4,7,8,'#f38946');
      r(x+2,5,4,6,'#ffb2a1');r(x+2,5,2,2,white);
    }
    r(11,8,18,3,ink);r(12,8,16,2,'#ffa759');r(15,8,2,2,lip);r(23,8,2,2,lip);
  } else if(style==='crown') {
    box(9,6,22,7,ink);r(10,6,20,5,'#e28d30');r(10,6,20,2,gold);
    for(const x of [9,18,27]) {box(x-1,2,6,6,ink);r(x,3,4,5,gold);r(x+1,3,2,2,white);}
    r(18,1,4,4,gold);box(18,6,4,5,'#ce5355');r(19,6,2,2,white);r(11,10,18,1,'#ffefa7');
  } else if(style==='halo') {
    box(5,2,30,7,'#ad6848',3);box(5,1,30,6,gold,2);box(8,3,24,2,ink);
    r(9,2,14,1,white);r(28,5,5,1,white);r(35,7,1,6,white);r(33,9,5,1,white);
  } else if(style==='cosmos') {
    box(9,2,22,11,ink,3);box(10,3,20,9,'#8761be',3);r(15,5,12,2,'#d796e9');
    for(let i=0;i<8;i++) {r(4+4*i,11-i,5,3,ink);r(4+4*i,11-i,5,2,ice);}
    r(7,2,1,5,gold);r(5,4,5,1,white);r(33,10,1,5,gold);r(31,12,5,1,white);
  }
  if(tense && breath<31) {
    const y=13+Math.floor(breath/3);
    r(33,y-2,1,3,ice);box(31,y,5,6,'#286d95');box(32,y,3,5,ice);r(32,y+2,1,2,white);
  }
  if(sad && f<11) {
    const y=24+Math.floor(f/2);
    r(27,y,2,3,ice);r(27,y,1,2,white);
  }
  if(smile) {
    for(const [x,y,t] of [[4,17,breath],[36,9,(breath+6)%20]]) {
      if(t>=16) continue;
      const b=t<10?2:1, k=y-Math.floor(t/3);
      r(x-b,k,b*2+1,1,gold);r(x,k-b,1,b*2+1,gold);r(x,k,1,1,white);
    }
  }
  if(sick && f>=35 && f<43) {
    const x=30+f-35;
    r(x,27,2,2,white);r(x,24,1,1,rim);
  }
  if(yawn) {
    const k=26+Math.max(0,Math.abs(35-f)-5);
    box(16,k,10,9,ink,2);box(17,k+1,8,7,skin);r(19,k+2,5,1,'#ffecbf75');
    r(18,k+3,4,1,'#70234878');r(18,k+5,3,1,'#70234878');
    r(18,k+7,7,4,shirt);r(18,k+7,7,1,white);
  } else if(wait) {
    const y=29-up;
    box(12,y,17,9,ink,3);box(13,y+1,15,7,skin,2);
    r(19,y+1,1,3,'#893e59a0');r(21,y+4,1,4,'#893e59a0');
    r(16,y+2,3,1,'#ffe9c2a8');r(22,y+2,3,1,'#ffe9c2a8');
    r(17,y+4,6,1,'#99294790');r(18,y+6,3,1,'#99294778');
  } else if(mood==='steady') {
    // A sip, then the familiar look back at the screen.
    const lift=Math.max(0,Math.min(6,f-23,42-f)), y=32-lift;
    const x=25-Math.floor(lift/2);
    box(x+6,y+1,7,6,white);r(x+8,y+2,3,3,shirt);
    box(x-1,y-1,11,9,ink);box(x,y,9,8,'#ed9165');
    r(x,y,9,2,white);r(x+2,y,6,1,lip);r(x+1,y+2,2,4,gold);
  }
}
