import { t } from '../i18n/index.js';
import { isReading } from '../data/journey.js';
import { pitchCode, pitchHand, pitchLimit, pitchNumber, pitchStage, readyPitch, validPitchDesk } from '../data/pitch.js';
import { topicsForPitch } from '../data/topic-cards.js';
import { validFollow } from '../data/future-work.js';
import { journeyMoment } from './journey.js';
import { canStartMain } from './paper.js';

const blocked=()=>{throw new Error(t('That action is unavailable.'));};

export function pitchTurn(s) {
  if(s?.phase!=='playing' || !Object.hasOwn(topicsForPitch,s.player.profile.topic) || !canStartMain(s)) return;
  if(!isReading(s)) return s.stage==='plan' && !s.event?s.seed+'.desk.'+pitchNumber(s):undefined;
  const scene=journeyMoment(s);
  if(scene.kind==='labLoop') return scene.token;
}

function complete(s,d,reason) {
  // If the PI is filling the silence, keep every word the student supplied.
  const cards=[...d.words];
  for(let i=0;i<3;i++) if(cards[i]==='-') {
    const hand=pitchHand(s,d,i);
    cards[i]=String(hand[0]);
    d.deal=0;
  }
  d.words=cards.join('');
  d.filled=reason;
}

// Only the final signed code reaches playPage. The working copy is saved too,
// so opening the menu or reloading never commits a half-finished title.
export function editPitch(state,{turn,mode,id,timed=true,left,from,words}) {
  if(!turn || turn!==pitchTurn(state)) return blocked();
  const s={...state};
  if(mode==='drop') {
    delete s.topicDesk;
    return s;
  }
  if(!s.topicDesk && !['open','suggest','follow'].includes(mode)) return blocked();
  const d=s.topicDesk=s.topicDesk?{...s.topicDesk}:{
    number:pitchNumber(s),words:'---',style:0,deal:0,left:pitchLimit,timed,filled:'',
  };
  const step=pitchStage(d);
  const sign=()=>{
    d.signed=pitchCode(d);
    if(validFollow(s,d.source,d.signed)) d.signedSource=d.source;
    else delete d.signedSource;
  };
  if(d.timed && step>=0 && left!==undefined) {
    if(!Number.isFinite(left) || left<0) return blocked();
    d.left=Math.min(d.left,Math.ceil(left));
    if(!d.left) {
      complete(s,d,'time');
      return s;
    }
  }
  switch(mode) {
    case 'open': case 'pause': break;
    case 'follow':
      if(state.topicDesk || typeof words!=='string' || !validFollow(s,from,words+'0')) return blocked();
      Object.assign(d,{words,source:from,timed:false});
      break;
    case 'suggest':
      if(step>=0) complete(s,d,'help');
      sign();
      break;
    case 'clock':
      if(step<0) return blocked();
      d.timed=!d.timed;
      break;
    case 'pick':
      if(step<0 || !pitchHand(s,d).includes(id)) return blocked();
      d.words=d.words.slice(0,step)+id+d.words.slice(step+1);
      d.deal=0;
      break;
    case 'deal':
      if(step<0) return blocked();
      d.deal=(d.deal+1)%4;
      break;
    case 'fill':
      if(step<0) return blocked();
      complete(s,d,'help');
      break;
    case 'swap':
      if(![0,1,2].includes(id) || d.words[id]==='-') return blocked();
      // Once the three words are on the slide, revisions are untimed.
      if(step<0) { d.timed=false; d.left=pitchLimit; }
      d.words=d.words.slice(0,id)+'-'+d.words.slice(id+1);
      d.filled='';
      d.deal=0;
      break;
    case 'style':
      if(step>=0 || ![0,1,2].includes(id)) return blocked();
      d.style=id;
      break;
    case 'sign':
      if(!readyPitch(d)) return blocked();
      sign();
      break;
    default: return blocked();
  }
  if(!validPitchDesk(s,d)) return blocked();
  return s;
}
