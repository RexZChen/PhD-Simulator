// The same geography as the faculty search, different PIs and budgets.
// A grant that was declined still counts as proposal-writing experience.
import { facultyTargets } from '../data/faculty.js';
import { took } from '../data/degree.js';
import { placement,hasReferral } from '../data/placements.js';
import { clamp } from './probability.js';

export function postdocRecord(s) {
  const funded=(s.funding?.records||[]).some(a=>['named','pi','fellowship'].includes(a.kind));
  const helped=!!s.funding?.helped || took(s,'fund','help') || (s.funding?.records||[]).some(a=>a.kind==='named');
  const drafted=helped || funded;
  const papers=s.counts.accepted||0;
  return {funded,helped,drafted,papers};
}
const answer=(id,label,detail,bonus,win,loss,cue)=>({id,label,detail,bonus,win,loss,cue});
const labs={
  research:{
    pi:['Prof. Grant','格兰特教授'],term:24,
    detail:['Two years funded · Write the renewal with the PI','经费已批两年 · 跟 PI 一起写续期申请'],
    question:['“Your salary’s covered for two years. We need the renewal for the next hire. Our pilot failed. What goes in the grant?”',
      '“你的工资够发两年。下一位能不能来，看这份续期申请。预实验刚失败，申请书怎么写？”'],
    answers:({drafted,helped,papers})=>[
      answer('aim',['Rewrite Aim 2 around the failure','按失败原因改写第二个研究目标'],
        ['Explain what you can still test','说清现有数据还能验证什么'],drafted?.19:.06,
        ['“Can I keep that paragraph?” Your first job here is to ask whose name goes on it.',
          '“这段我能直接用吗？”入职第一件事，先问署名。'],
        ['The panel needs a pilot result by Friday. You have a plan for getting one by June.',
          '评审周五要看数据。你有一份六月能拿到数据的计划。'],drafted&&(helped?
            ['You’ve written a grant','你写过基金申请']:['You won funding','你拿到过资助'])),
      answer('pilot',['Show a smaller test from my paper','拿论文里做过的小实验当例子'],
        ['Start with evidence you already have','先拿现成的证据说话'],papers>=3?.13:.01,
        ['The PI asks if the figure is yours. The slide after it is the Git history.',
          '教授问这张图是不是你做的。你翻到下一页，放着代码提交记录。'],
        ['They like the paper. Their dataset is missing the one variable you need.',
          '对方喜欢你的论文，可他们的数据里恰好缺了最关键的变量。'],papers>=3&&['You have published examples','有发表记录撑腰']),
    ],
  },
  frontier:{
    pi:['Prof. Park','朴教授'],term:36,
    detail:['Three-year fellowship · Lead your own project','三年独立课题 · 看重原创方向'],
    question:['“If I paid you for three years, what would you drop from your advisor’s research program?” The PI is on a paper with your advisor.',
      '“我出三年工资，你最想砍掉原导师的哪条研究路线？”这位教授刚和你导师合写过论文。'],
    answers:({papers})=>[
      answer('split',['Challenge an assumption in my last paper','质疑自己论文里的一个假设'],
        ['Propose a test my old lab hasn’t tried','设计一个原组没做过的实验'],papers>=4?.15:.04,
        ['They offer you the fellowship. Your first seminar here will be on why your best paper might be wrong.',
          '拿到了。新组第一次报告就讲你最好的那篇文章可能错在哪儿。'],
        ['The PI sends a preprint. Somebody tried that test on Monday.',
          '教授发来一篇预印本。周一刚有人做了这个实验。'],papers>=4&&['A strong publication record','论文积累够厚']),
      answer('replicate',['Test the result on a different population','换一批样本，检验结论是否成立'],
        ['Keep the method and change the data','方法不变，换数据'],.06,
        ['The center offers three years and access to a dataset your PhD lab spent four years requesting.',
          '对方给了三年合同，还给了你博士组申请了四年没拿到的数据。'],
        ['The fellowship panel calls it a good extension. Apparently “extension” was the problem.',
          '评委说这是很好的延伸工作。淘汰理由也写着“延伸工作”。']),
    ],
  },
  regional:{
    pi:['Prof. Rivera','里维拉教授'],term:12,
    detail:['One year funded · Mentor two new students','经费已批一年 · 带两名新生'],
    question:['“The student who wrote our code graduated. Nobody can reproduce Figure 3. What do you do your first week?”',
      '“写代码的学生毕业了，图三谁都复现不出来。你第一周做什么？”'],
    answers:({teaching})=>[
      answer('trace',['Rebuild the old environment with a student','带学生重建当时的运行环境'],
        ['Compare versions before rerunning','先核对版本，再跑实验'],teaching?.16:.09,
        ['It was a default setting. The PI sends an offer and asks if you can start before the next software update.',
          '问题出在一个默认参数。教授发了录用信，问你能不能赶在软件下次更新前入职。'],
        ['A lab down the hall offers to lend them a research engineer. The position goes on hold.',
          '隔壁组愿意借一位工程师。这个岗位暂缓招聘。'],teaching&&['You’ve taught before','带过课']),
      answer('audit',['Check the raw data against the published plot','拿原始数据核对发表的图'],
        ['Find where the two first disagree','找出最早对不上的一步'],.10,
        ['You find a missing column. The PI finds a salary line. Both are in spreadsheets called FINAL.',
          '你找到漏掉的一列，教授找到给你发工资的预算。两张表都叫“最终版”。'],
        ['The PI wants a mentor who can teach the lab to debug it themselves.',
          '教授更想招一个能带着全组排查问题的人。']),
    ],
  },
};
export function postdocLeads(s,booking) {
  const record=postdocRecord(s);
  const {funded,drafted,papers}=record;
  const strength=Math.min(papers,6)*.063+(drafted?.16:0)+(funded?.035:0)+
    (hasReferral(s)?.04:0)+Math.min(.04,(s.counts.collabPapers||0)*.02);
  const pay=placement(s,'postdoc').salary;
  return facultyTargets(s).map(target=>{
    const {level}=target;
    const booked=booking?.employerId==='pd-'+level;
    const {orgName:org,ally,prestige}=booked?booking:{...target,orgName:target.org};
    const {pi,term,detail,question,answers}=labs[level];
    const salary=booked?booking.salary:pay+({frontier:13000,research:4000,regional:0})[level];
    const base=({frontier:.14,research:.37,regional:.44})[level]+strength+(ally?.04:0);
    return {id:'pd-'+level,org,ally,prestige,term,salary,pi,label:[org+' · '+pi[0],org+' · '+pi[1]],
      detail:detail.map(t=>t+' · $'+salary/1000+'k'),question,
      answers:answers({...record,teaching:!!s.counts.taSemesters}).map(a=>({...a,odds:clamp(base+a.bonus,.18,level==='frontier'?.91:1)}))};
  });
}
