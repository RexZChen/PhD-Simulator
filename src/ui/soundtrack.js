import { sealedPaper } from '../data/story.js';
import { score } from '../data/score.js';
import { tr } from './reader-text.js';
import { studentMood } from './student-mood.js';

// Score only what the player can see. A decision is sometimes already in the
// saved simulation while the player is still looking at a closed envelope.
export function soundtrack(s,scene,screen='game') {
  if(screen==='shutdown') return null;
  if(screen!=='game' || !s) return 'cover';
  if(s.phase==='ending' || s.phase==='epilogue' || scene==='photoExit') return 'after';
  if(['letters','paper','corridor'].includes(scene) || sealedPaper(s)) return 'wait';
  if(scene==='exam' || s.stage==='milestone' && !scene) return 'exam';
  if(scene==='interview' || scene==='interviewPrep' || scene==='reuse') return 'desk';
  if(!s.program) return scene==='again'?'night':'cover';
  if(s.stage==='trip' || ['trip','sighting','mixer','floor','podium','boarding'].includes(scene)) return 'field';
  if(['hearing','audit','petition','signature'].includes(scene)) return 'exam';
  if(['deadline','deadlineMeeting','submit','review'].includes(scene) || s.tempo==='week') return 'crunch';
  if(['spare','soup','buddy','ride','market','friday','visit','pet','circle','lastBus'].includes(scene)) return 'friends';
  const mood=studentMood(s);
  if(mood==='waiting') return 'wait';
  if(mood==='sick' || mood==='tired' || mood==='low' || scene==='crisis') return 'night';
  if(mood==='anxious' && s.pressure>=70) return 'crunch';
  if(mood==='relaxed' || mood==='happy') return 'friends';
  return 'desk';
}
export const trackName=id=>score[id]?tr(...score[id].title):'';

// Keep the exam running and the active question focused when muting.
export const speakerLabel=on=>on?tr('Mute sound','静音'):tr('Turn sound on','开启声音');
export function speaker(on) {
  const title=speakerLabel(on);
  return '<button type="button" class="j-icon j-speaker" data-action="journey-mute" aria-label="'+title+
    '" title="'+title+'" aria-pressed="'+on+'"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
    '<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+'<path class="j-waves" d="M16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>'+
    '<path class="j-cross" d="m16 10 5 5m0-5-5 5"/>'+'</svg></button>';
}

export function changeAudio(settings,key,on) {
  settings[key]=on;
  if(key==='sound') {
    // When both channels were turned off individually the speaker is the way back.
    if(on && settings.music===false && settings.effects===false) settings.effects=settings.music=true;
  } else {
    if(on && !settings.sound) settings[key==='music'?'effects':'music']=false;
    settings.sound=settings.music!==false || settings.effects!==false;
  }
}
