// Development-only bookmarks, built by playing from the first decision.
// Every offer, submission, pending grade and callback comes from the game.
import { drawApplicant } from '../engine/state.js';
import { prepareRun } from '../engine/game.js';
import { newJourney,journeyMoment,choosePage } from '../engine/journey.js';
import { emptyMeta,saveRun,validRun } from '../engine/save.js';

export const stops=[
  ['start',6,'motivation','ink','Dinner with a friend','和朋友吃晚饭','You mention the PhD over dinner','吃着吃着，聊到读博的事'],
  ['schools',6,'filing','ink','Pick a dream school','梦校和选校策略','Edit your list and check the bill','换学校、选梦校、算申请费'],
  ['interview',1,'pack','pi','The night before','初面前一晚','Prep, then a 30-second clock','选好准备方式，再开 30 秒倒计时'],
  ['student',6,'returnCall','peer','The lab calls back','复试 · 组里博士生','They have your first-round answers','听说导师把初面记录转给了同门'],
  ['faculty',18,'returnCall','pi','A second professor','复试 · 另一位教授','A second opinion on funding','这次得聊聊经费了'],
  ['campus',1,'course','peer','What can I do now?','课表、零钱和人情','Tap a stat, spend time, check your mail','点属性挑行动，排日程，回消息'],
  ['finals',1,'proof','ink','The missing proof','博一 · 期末撞车','Grade or research time?','保绩点，还是先交实验？'],
  ['midterm',1,'secondFall','ink','Before the prelim','博二 · 期中样卷','Look in your inbox before you sit down','动笔前，看看同学发来的样卷'],
  ['home',5,'roots','life','A sixth rice cooker','留校生聚餐','Six appliances. No one brought food.','一共六个锅，没一道菜'],
  ['bus',1,'tapeStop','life','The night bus','夜七路','The driver needs seven seconds','末班车司机想跟你借七秒钟'],
  ['bot',2,'botFold','peer','Paper jam','会走的废纸','The printer has a new labmate','打印机卡纸，卡出一个新同门'],
  ['paper',4,'paper','paper','Mail from the reviewers','第一次拆审稿信','Collect your first stamp','揭晓审稿结果，翻开集邮册'],
  ['prelim',1,'rejected','pi','Prelim after rejection','预考 · 被拒之后','Bring the reviews into the room','把拒信也带进考场'],
  ['proposal',6,'proposal','pi','The proposal','开题 · 现场问答','Ask for a live oral exam','选现场口试，试试怎么守住工作量'],
  ['deal',6,'deal','pi','What counts as done?','和导师谈答辩条件','Ask for credit for work in review','争取把在审稿算进来'],
  ['renewal',1,'renew','life','The keycard expires','博六 · 门禁卡失效','Negotiate a seventh year','导师有个秋季助教岗'],
  ['overtime',1,'push','pi','Seven years in','博七 · 导师催毕业','Trade papers for chapters or keep publishing','补写章节，还是继续投稿？'],
  ['defense',6,'defense','paper','The defense','走进答辩室','One acceptance, two pending reviews','一篇录用，两篇在审'],
];

export function previewRun(stop) {
  const [id,seed,key]=stop;
  // Take time off each term and defend a bold proposal. This student
  // reaches the extension without fabricating a single paper or exam.
  const extended=id==='renewal' || id==='overtime';
  let run=newJourney(prepareRun(drawApplicant(seed)));
  // Replay these two archived examples with the original 7th-year path.
  if(extended) {
    delete run.journey.sceneSet;
    delete run.journey.patentEdition;
    delete run.journey.searchFrom;
  }
  for(let turn=0;turn<180;turn++) {
    const scene=journeyMoment(run);
    if((scene.key===key || scene.kind===key) && (key!=='defense' || scene.kind==='exam')) {
      if(!validRun(run)) break;
      return run;
    }
    const option=extended && scene.kind==='term' && scene.options.at(-1) ||
      extended && scene.kind==='exam' && scene.key==='proposal' && scene.options.find(o=>o.id==='bold') ||
      !extended && scene.kind==='defenseTalk' && scene.key==='deal' && scene.options.find(o=>o.id==='cut') ||
      scene.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || scene.options[0];
    if(!option) break;
    run=choosePage(run,option.id,{replaying:extended});
  }
  throw Error('This story no longer reaches '+key);
}

// Never read or write the actual autosave, slot list or backup while a
// developer samples a scene. Reloading the URL starts the same branch over.
export function trialStorage() {
  const values=new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
export function loadTrial(id,storage,lang) {
  const stop=stops.find(row=>row[0]===id);
  if(!stop) return false;
  const meta=emptyMeta();
  meta.runs=1;
  meta.settings.lang=lang;
  const result=saveRun(storage,previewRun(stop),meta);
  if(result.error) throw Error(result.error);
  return true;
}
