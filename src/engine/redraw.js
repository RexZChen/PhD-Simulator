import { drawApplicant,createRun } from './state.js';
import { prepareRun } from './game.js';
import { enterJourney,choosePage,journeyMoment } from './journey.js';
import { origins } from '../data/tradition.js';
import { traditions } from '../data/observances.js';
import { skillNames,topics,backgrounds } from '../data/catalog.js';
import { t } from '../i18n/index.js';

export const canDive=s=>!!(s?.journey?.active && s.phase==='prep' && !s.flags.secondCycle &&
  (s.drawn || s.originalForm?.diy==='yes') && !s.story.echo && !s.journey.prior &&
  s.journey.replayable && s.journey.pages.every(p=>p.kind==='gift') &&
  (!s.deskNote || s.journey.pages.some(p=>p.kind==='gift')));
const block=()=>{throw new Error(t('That action is unavailable.'));};

export const diyFields={
  background:Object.keys(backgrounds),topic:Object.keys(topics),strength:skillNames,
  origin:origins,means:['tight','ordinary','business'],household:['alone','partner','partnerFar','kids','parent'],
  tradition:traditions,publications:['none','yes'],firstGen:['yes','no'],ambition:['undecided','academic','industry'],
};
function setup(input) {
  const values={};
  for(const [key,list] of Object.entries(diyFields)) {
    if(!list.includes(input[key])) return block();
    values[key]=input[key];
  }
  values.name=String(input.name||'').trim().slice(0,40);
  values.international=values.origin!=='us';
  values.buffer={tight:'tight',ordinary:'regular',business:'comfortable'}[values.means];
  values.diy='yes';
  return values;
}

// A draw is still the same run until the first application decision.
// Preserve a previous graduate's note, including the decision to keep it.
// A chosen identity goes through createRun, just like a desktop applicant.
export function redraw(s,turn,input=null,seed=Date.now()>>>0) {
  if(!canDive(s) || turn!==journeyMoment(s).token || (input && s.journey.dives!==3)) return block();
  if(seed===s.seed) seed=(s.seed+1)>>>0;
  const form=input && setup(input);
  let draft=enterJourney(prepareRun(form?createRun(seed,form):drawApplicant(seed)),s.journey.pace);
  if(s.journey.highlights) draft.journey.highlights=true;
  if(s.journey.patentEdition) draft.journey.patentEdition=1;
  if(s.journey.sceneSet!=null) draft.journey.sceneSet=s.journey.sceneSet;
  if(s.journey.searchFrom===0) draft.journey.searchFrom=0;
  if(s.journey.extraYear) draft.journey.extraYear=true;
  if(s.journey.objectives) { draft.journey.objectives=true; draft.journey.interviewEdition=1; draft.milestones.proposalMonth=null; }
  if(s.journey.starterStamps) draft.journey.starterStamps=s.journey.starterStamps;
  if(form) draft.originalForm=form;
  draft.seenBefore={...s.seenBefore};
  draft.journey.phone.edition=s.journey.phone?.edition??0;
  if(s.deskNote) {
    draft.deskNote={...s.deskNote,kept:false};
    draft=choosePage(draft,s.journey.pages[0].choice);
  }
  draft.journey.dives=Math.min(3,(s.journey.dives||0)+1);
  return draft;
}
