// By the middle of a PhD the local academic-capital meter can already be
// full. Reaching a new audience still matters. These appearances add no
// citations, coauthors, publications or imaginary conference attendance.
export const canReachOut=s=>s.player.stats.academicCapital>=95;
const appearance=(id,service,reach,effects,name,note)=>({id,service,reach,effects,name,note});
export const outreach=[
  appearance('libraryDemo','outlook',2,{energy:-5},['Run a demo at the public library','去市图书馆演示自己的研究'],
    ['A seventh grader asks about the failure case. The librarian gives you ten more minutes.',
      '初一学生问了个反例。图书管理员看你答不上来，给你加了十分钟。']),
  appearance('seminarSwap','scholar',2,{energy:-4,stress:2},['Trade seminar slots with another department','跟隔壁系互换一次报告名额'],
    ['You get a room full of new faces and one very familiar question about sample size.',
      '满屋都是新面孔。第一排举手，问的还是样本量。']),
  appearance('audioSummary','scholar',1,{energy:-2},['Record a one-minute research update','给校广播站录一分钟研究速报'],
    ['They cut the acronyms for time. You now have forty seconds to fill.',
      '导播帮你删完缩写，说还差四十秒。']),
  appearance('newsDesk','outlook',1,{stress:3},['Send a result to the student paper','把一条研究发现投给校报'],
    ['You send the reporter an error bar. The campus paper prints it. You buy a second copy.',
      '校报真的把误差棒印出来了。你多拿了一份，准备寄给审稿人。']),
  appearance('publicCaption','slack',1,{stress:2},['Caption the lab’s public demo','给组里的公开演示补字幕'],
    ['For the first time, viewers can tell which part is your algorithm and which part is buffering.',
      '加了字幕，观众终于分得清哪段是算法，哪段是网卡。']),
  appearance('outsideOffice','linkedin',1,{stress:2},['Answer questions on a public science forum','去科普论坛开一轮在线答疑'],
    ['The top question is about your results. The runner-up is about your rent.',
      '点赞第一的问题问实验结果，第二名问你房租怎么交。']),
];

const reachById=new Map(outreach.map(a=>[a.id,a.reach]));
// The same receipts power previews, reloads and yearbook rewinds.
export const publicReach=s=>s.journey?.boosts?.reduce((sum,a)=>
  sum+(a.stat==='visibility'?(reachById.get(a.id)||0):0),0)||0;
