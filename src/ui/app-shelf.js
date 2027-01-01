import { hasErrands } from '../data/errands.js';
import { dashView } from './dashbox.js';
import { sealedPaper } from '../data/story.js';
import { phoneFrame } from './phone-pages.js';
import { hasCar,carView } from './car-app.js';
import { hasPet,petView } from './pet-app.js';
import { hasLife,lifeView } from './life-app.js';
import { hasTrips,tripView,hasRejections,binView,hasPatent,patentView } from './story-apps.js';
import { local,tr } from './reader-text.js';

// Installation is a projection of this save, never a global achievement.
// Restoring, rewinding or switching lives also restores the right shortcuts.
const services=[
  ['car',['Car.app','Car.app'],['Car','爱车'],hasCar,carView],
  ['pet',['Pet.app','Pet.app'],['Pet','宠物'],hasPet,petView],
  ['life',['life.exe','life.exe'],['Vitals','健康'],hasLife,lifeView],
  ['trip',['Gate PhD','差旅票夹'],['Trips','差旅'],hasTrips,tripView],
  ['bin',['Reject Bin','拒信回收站'],['Bin','拒信'],hasRejections,binView],
  ['dash',['DashBox','DashBox'],['Dash','跑腿'],hasErrands,dashView],
  ['patent',['Patent Desk','专利进度'],['Patent','专利'],hasPatent,patentView],
];

export function shelfApps(s) {
  if(!s?.journey?.active || s.phase!=='playing' || !s.program) return [];
  return services.flatMap(([key,name,label,has,view])=>has(s)?[{key,name:local(name),label:local(label),view}]:[]);
}

// No popup for an install. Let the player finish watching the current
// day, then leave a single cue on the launcher until the next decision.
export function newApps(before,s,carry=[]) {
  if(s.phase!=='playing' || sealedPaper(s)) return [];
  const installed=shelfApps(s);
  if(!installed.length) return [];
  const old=shelfApps(before);
  return installed.filter(a=>carry.includes(a.key) || !old.some(b=>b.key===a.key)).map(a=>a.key);
}

export function appNotice(keys) {
  if(!keys?.length) return '';
  const row=services.find(([id])=>id===keys[0]);
  if(!row) return '';
  if(keys.length>1) return tr(keys.length+' new apps',keys.length+' 个新应用');
  return tr('New · ','新增 · ')+local(row[2]);
}

export function atlasScreen(s) {
  return phoneFrame('trip',tr('Travel log','足迹簿'),{fromBook:true,extra:true},tripView(s,true));
}

export function shelfScreen(s,ui) {
  const source=ui.extra==='dash' && ui.dashFrom;
  const app=source?{key:'dash',name:'DashBox',view:dashView}:shelfApps(s).find(a=>a.key===ui.extra);
  if(!app) return '';
  // A sealed letter may already have changed health or a paper's status.
  const body=sealedPaper(s)?
    `<p class="xa-sealed">${tr('Open the decision letter first.','先拆开论文决定信，再来查看。')}</p>`:app.key==='dash'?app.view(s,ui):app.view(s);
  return phoneFrame(app.key,app.name,{fromFan:true,extra:true,
    back:app.key==='dash' && (ui.dashIndex!=null?tr('Back to DashBox','返回 DashBox'):
      source==='agenda'?tr('Back to calendar','返回日历'):source==='wallet'?tr('Back to wallet','返回钱包'):null)},body);
}
