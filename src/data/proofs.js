import { lateEdits } from './late-edits.js';

// One saved edit per submission, including a resubmission to the same venue.
// Each column is a reasonable use of the last hour, with a different cost.
export const edits = {
  ...Object.fromEntries(Object.entries(lateEdits).map(([key,{options}])=>[key,
    Object.fromEntries(Object.entries(options).map(([id,f])=>[id,[f.effects,...f.note]]))])),
  abstract: {
    trim: [{ writingQuality: 6, hype: -6 }, 'You delete “always.” The abstract gets shorter. The PDF stays a page too long.', '你删掉了“一定”。PDF 还是超了一页。'],
    range: [{ energy: -6, evidence: 7 }, 'You put the worst result next to the best. At 3 a.m. they finally fit on one line.', '最好和最差的结果并排放。凌晨三点，两组数终于挤进了同一行。'],
    lead: [{ novelty: 5, hype: 6 }, 'You move the surprise to the first line. Your advisor replies with a single question mark.', '你把最意外的发现挪到首句。导师秒回一个问号。'],
  },
  figure: {
    axes: [{ writingQuality: 6 }, 'You can read the labels at actual size. It took nine print jobs and the last of the department toner.', '按实际大小打印，坐着也能看清图例了。废纸攒了半抽屉。'],
    spread: [{ evidence: 7, energy: -6 }, 'You put the outliers back. So much for the line you were going to put on a poster.', '把偏得最远的几个点也画上了。好好一条直线，再见。'],
    script: [{ reproducibility: 9, energy: -4 }, 'One command redraws the plot. You try it twice more in case the first time was a fluke.', '一条命令就能重画这张图。你怕是巧合，又试了两回。'],
  },
  revision: {
    own: [{ hype: -8, writingQuality: 5 }, 'The first paragraph now admits what the last reviewer found on page nine.', '上次评审翻到第九页才发现的局限，这次写在了第一段。'],
    rerun: [{ evidence: 8, energy: -7 }, 'The new comparison goes into the paper. You close the rejection letter for the first time in weeks.', '新对照表放进了正文。开了几个星期的拒信，今天终于关了。'],
    recipe: [{ reproducibility: 8, energy: -4 }, 'You start with an empty folder and follow your own instructions. Step one was missing.', '你对着空文件夹照自己的说明做了一遍。好嘛，漏写了第一步。'],
  },
  cuts: {
    intro: [{ writingQuality: 6 }, 'You cut the history of the field. Page one now mentions your work.', '删掉半页学科发展史。第一页终于出现了你做的事。'],
    table: [{ evidence: 6, energy: -5 }, 'The table fits. You undo and redo the edit to watch the page count drop again.', '表格排了八版。差点被删的最后一行也塞进去了。'],
    proof: [{ technicalDepth: 8, energy: -4 }, 'You delete “clearly.” Explaining that step takes four lines.', '删掉“显然”。这一步到底怎么来的，写了四行。'],
  },
};
export const editFor=(s,id,n)=>s.journey?.pages.find(p=>p.kind==='proof' && p.ref===id && p.value===n);
export const responseFor=(s,id,n)=>s.journey?.pages.find(p=>p.kind==='review' && p.ref===id && p.value===n);

export function validEdits(s) {
  const seen=new Set();
  for(const p of s.journey.pages) {
    if(p.kind!=='proof') continue;
    const project=s.projects.find(x=>x.id===p.ref && !x.prior && x.kind!=='thesis');
    const key=p.ref+'/'+p.value;
    if(!project || !s.journey.objectives || p.phase!=='playing' ||
       !Number.isInteger(p.value) || p.value<1 || p.value>project.submissionHistory.length+1 ||
       !Object.hasOwn(edits,p.key) || !Object.hasOwn(edits[p.key],p.choice) ||
       !Number.isInteger(p.note) || p.note<p.start || p.note>=p.direct || seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}
