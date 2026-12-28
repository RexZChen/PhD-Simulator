import { tr } from './reader-text.js';

// Excerpts are written at the same register as the sealed assessment. The
// letter writer can refer to their own earlier meetings, never the reader's
// private phone or events that occurred after the reference was submitted.
export function excerpt(s,w,seat) {
  if(s.phase!=='ending' || w.status!=='yes') return '';
  const pages=Number.isInteger(w.pageCount)?(s.journey?.pages||[]).slice(0,w.pageCount):[];
  const witnessed=(kind,choice)=>w.advisorId && pages.some(p=>p.kind===kind &&
    p.ref===w.advisorId && p.choice===choice);
  const reserved=w.quality<45 || w.darkHorse;
  const strong=w.quality>=65;
  if(w.kind==='advisor') {
    if(witnessed('fund','help')) return reserved?
      tr('They also assisted with the preparation of a grant document.',
         '在基金申请材料的整理过程中，该生也做了一些辅助工作。'):
      tr('The paragraph that explains why this project matters is theirs. I changed one comma.',
         '申请书里，解释这件事为什么值得做的那一段，是这位同学写的。我改了个逗号。');
    if(witnessed('key','open')) return reserved?
      tr('I could generally count on finding them in the building.',
         '在楼里找这位同学，通常都找得到。'):
      tr('At 11:47 one night I locked myself out. I mention the time because they were still there.',
         '有一晚我忘了带钥匙。之所以记得是十一点四十七分，是因为那时这位同学还在。');
    if(witnessed('sickDay','join') && !reserved) return tr(
      'I have seen them give a clear and concise progress report under very trying circumstances.',
      '即使在身体极不适的情况下，也能做出条理清晰的进展汇报。');
    if(witnessed('retention','stay') && !reserved) return tr(
      'I asked them to stay on an extra semester. I doubt I could pay a better compliment.',
      '我曾开口请这位同学多留一学期。我想，这已经是很高的评价。');
    if(reserved) return w.darkHorse?
      tr('With the right amount of supervision I am confident they can work independently.',
        '我相信，只要给予充分的指导，该生具备独立工作的能力。'):
      tr('Their work has met the requirements of our program.', '其工作达到了本项目的培养要求。');
    return strong?tr('When we disagree now, I check my notes first.',
      '现在我们意见不合，我会先翻一遍自己的笔记。'):
      tr('I would be happy to have them in my group again.', '如果再招一次学生，我仍然愿意招这位。');
  }

  const pick=seat && pages.find(p=>p.kind==='committee');
  if(pick?.choice==='reader') return reserved?
    tr('I read the draft closely. My copy still has a question in the margin of page twelve.',
       '我仔细读了初稿。手上这份，第十二页的页边还留着一个问号。'):
    tr('I queried a minus sign on page twelve. The sign was right. My notes were wrong.',
       '我问过第十二页的负号。负号是对的。错的是我的笔记。');
  if(pick?.choice==='star') return reserved?
    tr('I know the work primarily through the abstract, which is admirably concise.',
       '我主要通过摘要了解这项工作。摘要十分简练。'):
    tr('I put ten minutes aside to read the summary. I missed my next meeting.',
       '我原本留了十分钟读摘要。下一场会没赶上。');
  if(pick?.choice==='ally') return reserved?
    tr('Our conversations have always been lively.', '我们有过许多热烈的讨论。'):
    tr('The diagram has changed considerably since we first met. I still teach from the first version.',
       '和我们刚认识时相比，那张图改了很多。我上课还用第一版。');
  if(w.kind==='collaborator') {
    const paper=pages.find(p=>p.kind==='joint' && p.choice==='paper');
    if(!reserved && paper && (w.id==='net-'+paper.ref || w.id==='w-collab'))
      return tr('You’ll find their name in the middle of our paper. The reason the paper works is in the middle, too.',
        '在我们合写的论文里，这位同学的名字排在中间。文章最关键的部分也在中间。');
    if(reserved) return tr('For a fuller account of the research I defer to their advisor.',
      '至于研究本身，建议听取其导师更全面的介绍。');
    return strong?tr('I have a student I hope they’ll hire.', '我有个学生，很想推荐给这位将来的同行。'):
      tr('I saved their reply to a question of mine. I send it to new students every fall.',
        '有次我问了个问题。那封回信我留着，每年秋天都转给新生。');
  }
  if(w.kind==='mentor') return reserved?
    tr('Their internship report was filed on time.', '实习报告按时提交了。'):
    tr('Three months after the internship ended, a new hire thanked them in a code review.',
      '实习结束三个月后，一位新同事在代码评审里专门道了谢。');
  if(w.kind==='committee') {
    if(w.id==='w-comm-1') return reserved?
      tr('Their presentation kept to the allotted time.', '这位同学的报告严格遵守了时间限制。'):
      tr('I came in with a list of objections. They had a slide for the third one. Nobody has a slide for the third one.',
        '我列了一串反对意见。第三条也有备用幻灯片。一般人备不到第三条。');
    if(w.id==='w-comm-2') return reserved?
      tr('I refer the committee to the enclosed CV for details.', '具体情况请参阅随信附上的简历。'):
      tr('They said “I don’t know” and came back with a way to find out.',
        '那天说的是“我不知道”。下次来时，带了个能把这事弄明白的办法。');
    return reserved?tr('I can confirm that I served on this committee.', '本人确曾担任该生的学位委员。'):
      tr('I’ve kept a copy of the proposal for the next student who asks what one looks like.',
        '我留了一份开题报告。下次有学生问开题该怎么写，就给他们看这份。');
  }
  return '';
}
